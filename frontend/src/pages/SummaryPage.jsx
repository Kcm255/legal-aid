// pages/SummaryPage.jsx — Displays processing status, then full summary results
// LOGIC: result, processError state, StatusPoller onDone/onError callbacks,
//        useParams, useLocation, sessionId/language/filename derivation — ALL UNTOUCHED.
// Visual redesign only.

import { useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import StatusPoller from "../components/StatusPoller";
import SummaryCard from "../components/SummaryCard";
import DatesAmountsTable from "../components/DatesAmountsTable";
import AudioPlayer from "../components/AudioPlayer";
import ChatBox from "../components/ChatBox";
import ErrorCard from "../components/ErrorCard";

const SESSION_KEY = "legal_aid_session_id";

const EXTRACTION_LABELS = {
  pymupdf:   { label: "PyMuPDF",    desc: "Digital PDF",     icon: "📄" },
  ocr_pdf:   { label: "OCR",        desc: "Scanned PDF",     icon: "🔍" },
  ocr_image: { label: "OCR",        desc: "Image file",      icon: "🖼️" },
};

export default function SummaryPage() {
  // ── State & routing (untouched) ───────────────────────────────────────────
  const { jobId }   = useParams();
  const location    = useLocation();
  const [result, setResult]             = useState(null);
  const [processError, setProcessError] = useState("");

  const language  = location.state?.language  || "en";
  const sessionId = location.state?.sessionId || localStorage.getItem(SESSION_KEY) || "";
  const filename  = location.state?.filename  || "document";

  const langLabels = { en: "English", hi: "हिन्दी", mr: "मराठी" };
  const langColors  = { en: "text-saffron-light", hi: "text-amber-300", mr: "text-teal-light" };

  const ext = result?.extraction_method
    ? EXTRACTION_LABELS[result.extraction_method] || { label: result.extraction_method, desc: "", icon: "🔤" }
    : null;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* ── Ambient orbs ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-8%] left-[-5%] w-[480px] h-[480px] rounded-full
                        bg-saffron/10 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full
                        bg-teal-brand/10 blur-[110px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 py-8">

        {/* ── Top navigation bar ── */}
        <nav className="flex items-center gap-4 mb-8 max-w-3xl mx-auto">
          {/* Back button */}
          <Link
            to="/"
            aria-label="Go back to home"
            className="p-3 rounded-xl glass-card border border-white/12
                       hover:bg-white/10 hover:border-saffron/30
                       text-white/60 hover:text-white
                       transition-all duration-200 flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>

          {/* Document title */}
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-white truncate leading-snug">{filename}</h1>
            <p className="text-white/40 text-xs mt-0.5">
              Summary in{" "}
              <span className={`font-semibold ${langColors[language] || "text-white/60"}`}>
                {langLabels[language] || language}
              </span>
            </p>
          </div>

          {/* Brand badge */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass-card border border-saffron/15 flex-shrink-0">
            <span className="text-base" aria-hidden="true">⚖️</span>
            <span className="text-white/60 text-xs font-semibold hidden sm:block">AI Analysis</span>
          </div>
        </nav>

        {/* ── Processing state ── */}
        {!result && !processError && (
          <div className="max-w-3xl mx-auto">
            <StatusPoller
              jobId={jobId}
              onDone={setResult}
              onError={setProcessError}
            />
          </div>
        )}

        {/* ── Error state ── */}
        {processError && (
          <div className="space-y-4 animate-fade-in max-w-3xl mx-auto">
            <ErrorCard
              title="Processing Failed"
              message={processError}
              action={{
                label: "← Try Another Document",
                onClick: () => window.location.href = "/",
              }}
            />
            <div className="text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl glass-card
                           border border-white/12 hover:border-saffron/30
                           text-white/70 hover:text-white text-sm font-semibold
                           transition-all duration-200"
              >
                ← Upload a Different Document
              </Link>
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 xl:gap-10 animate-fade-in items-start">
            
            {/* Left Column: Summary, Dates, Audio */}
            <div className="space-y-6">
              {/* Main summary */}
              <section className="glass-card-warm rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/30"
                aria-label="Document summary">
                <SummaryCard result={result} />
              </section>

              {/* Dates & Amounts */}
              {(result.extracted_dates?.length > 0 || result.extracted_amounts?.length > 0) && (
                <DatesAmountsTable
                  dates={result.extracted_dates || []}
                  amounts={result.extracted_amounts || []}
                />
              )}

              {/* Audio player */}
              {result.audio_filename && (
                <AudioPlayer audioFilename={result.audio_filename} language={language} />
              )}
              {result.audio_error && (
                <p className="text-white/30 text-xs text-center flex items-center justify-center gap-2">
                  <span>⚠️</span> Audio unavailable: {result.audio_error}
                </p>
              )}
            </div>

            {/* Right Column: ChatBox & Footer Info */}
            <div className="space-y-6 lg:sticky lg:top-8">
              {/* Chat */}
              <ChatBox jobId={jobId} sessionId={sessionId} language={language} />

              {/* Disclaimer */}
              {result.disclaimer && (
                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/6 p-5">
                  <div className="flex items-start gap-3">
                    <span className="text-amber-400 text-xl flex-shrink-0 mt-0.5">⚠️</span>
                    <p className="text-amber-200/65 text-xs leading-relaxed">{result.disclaimer}</p>
                  </div>
                </div>
              )}

              {/* Extraction method badge */}
              {ext && (
                <div className="flex justify-center">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                                   glass-card border border-white/10 text-white/30 text-xs">
                    <span role="img" aria-label={ext.label}>{ext.icon}</span>
                    Text extracted via <strong className="text-white/50">{ext.label}</strong>
                    {ext.desc && <span>({ext.desc})</span>}
                  </span>
                </div>
              )}

              {/* Analyze another CTA */}
              <div className="text-center pt-2 pb-4 lg:pb-0">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl
                             bg-gradient-to-r from-saffron/15 to-amber-brand/10
                             border border-saffron/25 hover:border-saffron/45
                             text-saffron-light hover:text-saffron
                             text-sm font-semibold transition-all duration-200
                             hover:shadow-lg hover:shadow-saffron/10"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Analyze Another Document
                </Link>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
