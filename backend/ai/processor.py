"""
ai/processor.py — Orchestrates the full document processing pipeline.

Pipeline:
  1. Extract text (PyMuPDF / OCR)
  2. Check SQLite cache (skip Gemini if already processed)
  3. RAG: retrieve relevant legal context
  4. Gemini: summarize + extract dates/amounts + translate
  5. gTTS: generate audio
  6. Store in SQLite, update job status
"""
import json
import traceback
from pathlib import Path
from database.db import (
    get_connection, compute_content_hash,
    get_cached_summary, cache_summary
)
from extraction.extractor import extract_text
from rag.retrieve import get_context_chunks
from ai.gemini import call_gemini_json, call_gemini
from ai.prompts import get_summary_prompt, get_followup_prompt, LEGAL_DISCLAIMER
from audio.tts import generate_audio, build_audio_text


def update_job(
    job_id: str,
    status: str,
    result: dict | None = None,
    error: str | None = None,
):
    conn = get_connection()
    if result is not None:
        conn.execute(
            """UPDATE jobs SET status=?, result_json=?, updated_at=datetime('now') WHERE id=?""",
            (status, json.dumps(result, ensure_ascii=False), job_id)
        )
    elif error is not None:
        conn.execute(
            """UPDATE jobs SET status=?, error_msg=?, updated_at=datetime('now') WHERE id=?""",
            (status, error, job_id)
        )
    else:
        conn.execute(
            """UPDATE jobs SET status=?, updated_at=datetime('now') WHERE id=?""",
            (status, job_id)
        )
    conn.commit()


def get_job(job_id: str) -> dict | None:
    conn = get_connection()
    row = conn.execute("SELECT * FROM jobs WHERE id=?", (job_id,)).fetchone()
    if row:
        return dict(row)
    return None


def process_document(job_id: str, file_path: str, language: str = "en"):
    """
    Full async pipeline. Called in a background thread.
    Updates job status in SQLite throughout.
    """
    try:
        update_job(job_id, "extracting")

        # ── Step 1: Extract text ──────────────────────────────────────────────
        extraction = extract_text(file_path)
        if extraction["error"]:
            update_job(job_id, "error", error=f"Text extraction failed: {extraction['error']}")
            return

        extracted_text = extraction["text"]
        if not extracted_text.strip():
            update_job(job_id, "error", error="Could not extract any text from this document. "
                       "Please ensure the document is legible.")
            return

        # ── Step 2: Check cache ───────────────────────────────────────────────
        content_hash = compute_content_hash(extracted_text, language)
        cached = get_cached_summary(content_hash)
        if cached:
            print(f"[processor] Cache hit for job {job_id}")
            update_job(job_id, "done", result=cached)
            return

        update_job(job_id, "retrieving_context")

        # ── Step 3: RAG retrieval ─────────────────────────────────────────────
        context_chunks = get_context_chunks(extracted_text[:1500])

        update_job(job_id, "generating_summary")

        # ── Step 4: Gemini summarization ──────────────────────────────────────
        summary_prompt = get_summary_prompt(extracted_text[:4000], context_chunks[:3], language)
        summary = call_gemini_json(summary_prompt, use_reasoning=False)

        # Add extraction metadata and store extracted text for follow-up Q&A
        summary["extraction_method"] = extraction["method"]
        summary["language"] = language
        summary["_extracted_text"] = extracted_text  # used by follow-up chat

        update_job(job_id, "generating_audio")

        # ── Step 5: gTTS audio ────────────────────────────────────────────────
        audio_text = build_audio_text(summary, language)
        try:
            audio_filename = generate_audio(audio_text, language)
            summary["audio_filename"] = audio_filename
        except Exception as e:
            print(f"[processor] Audio generation failed: {e}")
            summary["audio_filename"] = None
            summary["audio_error"] = str(e)

        # Add disclaimer
        summary["disclaimer"] = LEGAL_DISCLAIMER.strip()

        # ── Step 6: Cache and finish ──────────────────────────────────────────
        cache_summary(content_hash, language, summary)
        update_job(job_id, "done", result=summary)
        print(f"[processor] Job {job_id} completed successfully.")

    except Exception as e:
        error_msg = f"{type(e).__name__}: {str(e)}"
        print(f"[processor] Job {job_id} failed: {error_msg}")
        traceback.print_exc()
        update_job(job_id, "error", error=error_msg)


def answer_followup(question: str, job_id: str, session_id: str, language: str = "en") -> str:
    """
    Answer a follow-up question grounded in the original document and RAG context.
    Saves Q&A to chat_history table.
    """
    conn = get_connection()
    
    # Get original document text
    job = get_job(job_id)
    original_text = ""
    if job and job.get("result_json"):
        result = json.loads(job["result_json"])
        original_text = result.get("_extracted_text", "")

    # Get file path for re-extraction if needed
    if not original_text and job and job.get("file_path"):
        extraction = extract_text(job["file_path"])
        original_text = extraction.get("text", "")

    # RAG retrieval for the question
    context_chunks = get_context_chunks(question)

    # Chat history
    history_rows = conn.execute(
        """SELECT role, message FROM chat_history 
           WHERE session_id=? AND job_id=? ORDER BY id DESC LIMIT 10""",
        (session_id, job_id)
    ).fetchall()
    chat_history = [{"role": r["role"], "message": r["message"]} for r in reversed(history_rows)]

    # Gemini
    prompt = get_followup_prompt(question, context_chunks, original_text, chat_history, language)
    answer = call_gemini(prompt, use_reasoning=True)

    # Store in history
    conn.execute(
        "INSERT INTO chat_history (session_id, job_id, role, message) VALUES (?,?,?,?)",
        (session_id, job_id, "user", question)
    )
    conn.execute(
        "INSERT INTO chat_history (session_id, job_id, role, message) VALUES (?,?,?,?)",
        (session_id, job_id, "assistant", answer)
    )
    conn.commit()
    return answer
