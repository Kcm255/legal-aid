# Rural Legal Aid Summarizer ⚖️

An AI-powered web application that helps rural citizens in India understand legal documents (court summons, bank notices, land orders, government letters) by converting dense legalese into plain-language summaries in **English, Hindi, or Marathi** — with audio output.

> **Hackathon prototype** — all components are free/open-source. No credit card required.

---

## Features

- 📄 **Upload** PDF, JPG, or PNG legal documents
- 🔍 **OCR** — PyMuPDF for digital PDFs; OpenCV + Tesseract fallback for scanned docs
- 📚 **RAG** — Hybrid ChromaDB (vector) + BM25 (keyword) retrieval over your legal knowledge base
- 🤖 **Gemini AI** — Three-part plain-language summary: *what it is / what it means / what to do*
- 📅 **Extraction** — Dates and monetary amounts highlighted
- 🌐 **Multilingual** — English, हिन्दी, मराठी output
- 🔊 **Audio** — gTTS MP3 summary playback
- 💬 **Chat** — Follow-up Q&A grounded in document + legal context
- 🗄️ **No login** — Session-based, SQLite storage

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Python 3.13 + Flask |
| OCR | PyMuPDF, pdf2image, OpenCV, PyTesseract |
| Embeddings | fastembed (BAAI/bge-small-en-v1.5) |
| Vector DB | ChromaDB (local persistent) |
| Keyword search | rank_bm25 |
| LLM | Google Gemini (free tier via AI Studio) |
| Audio | gTTS |
| Database | SQLite (WAL mode) |

---

## Prerequisites

### 1. Tesseract OCR + Language Packs

**Linux / WSL:**
```bash
sudo apt install tesseract-ocr tesseract-ocr-hin tesseract-ocr-mar poppler-utils
```

**Windows (native):**
1. Download Tesseract installer from: https://github.com/UB-Mannheim/tesseract/wiki
2. During install, tick **Hindi** and **Marathi** language packs
3. Add Tesseract to PATH (e.g. `C:\Program Files\Tesseract-OCR`)
4. Download Poppler for Windows: https://github.com/oschwartz10612/poppler-windows/releases
5. Add Poppler `bin/` to PATH

**macOS:**
```bash
brew install tesseract tesseract-lang poppler
```

### 2. Free Gemini API Key

1. Go to https://aistudio.google.com/apikey
2. Click **Create API Key** (no credit card needed)
3. Copy the key

> ⚠️ **Privacy note:** Free-tier prompts may be used by Google to improve their models. Do not upload highly sensitive documents without upgrading to a paid tier. To swap model/tier, change `GEMINI_SUMMARY_MODEL` in `backend/config.py` only.

---

## Setup

### Clone / open the project
```
legal-aid/          ← you are here
├── backend/
├── frontend/
├── legal_documents/
├── venv/           ← already created
├── .env
└── .env.example
```

### Step 1 — Add your Gemini API key
Edit `.env`:
```env
GEMINI_API_KEY=paste_your_key_here
```

### Step 2 — Install Python dependencies
```bash
# Activate venv (Windows)
venv\Scripts\activate

# Install packages
pip install -r backend/requirements.txt
```

### Step 3 — Install frontend dependencies
```bash
cd frontend
npm install
cd ..
```

### Step 4 — Add legal documents to the knowledge base

Drop your PDF, JPG, PNG, or TXT files into the appropriate category folders:
```
legal_documents/
  acts/             ← RTI Act, Consumer Protection Act, etc.
  banking/          ← RBI circulars, loan notices
  circulars/        ← Government circulars
  court_notices/    ← Sample summons, orders
  land_records/     ← Land acquisition orders, pattas
```

Then run the ingestion script:
```bash
# From the legal-aid root, with venv active:
cd backend
python rag/ingest.py
cd ..
```

### Step 5 — Run the backend
```bash
# From legal-aid root, with venv active:
cd backend
python app.py
```
Backend runs at: http://localhost:5000

### Step 6 — Run the frontend (new terminal)
```bash
cd frontend
npm run dev
```
Frontend runs at: http://localhost:5173

---

## Usage

1. Open http://localhost:5173 in your browser
2. Select your output language (English / Hindi / Marathi)
3. Upload a legal document (PDF, JPG, or PNG)
4. Wait 10–30 seconds for AI processing
5. Read the plain-language summary, key dates/amounts
6. Play the audio summary
7. Ask follow-up questions in the chat box

---

## Project Structure

```
legal-aid/
├── backend/
│   ├── app.py                  # Flask application factory
│   ├── config.py               # All configuration (models, paths, limits)
│   ├── requirements.txt
│   ├── routes/
│   │   ├── upload.py           # POST /api/upload
│   │   ├── status.py           # GET  /api/status/<job_id>
│   │   ├── chat.py             # POST /api/chat
│   │   ├── audio.py            # GET  /api/audio/<filename>
│   │   └── session.py          # POST /api/session
│   ├── extraction/
│   │   ├── pdf_extractor.py    # PyMuPDF text layer
│   │   ├── ocr_extractor.py    # OpenCV preprocessing + PyTesseract
│   │   └── extractor.py        # Orchestrator (PyMuPDF → OCR fallback)
│   ├── rag/
│   │   ├── embed.py            # fastembed (BAAI/bge-small-en-v1.5)
│   │   ├── ingest.py           # Chunk + embed + store in ChromaDB
│   │   └── retrieve.py         # Hybrid vector + BM25 + RRF merge
│   ├── ai/
│   │   ├── gemini.py           # Gemini API client + backoff + cache
│   │   ├── prompts.py          # All prompt templates
│   │   └── processor.py        # Full pipeline orchestrator
│   ├── audio/
│   │   └── tts.py              # gTTS MP3 generation
│   ├── database/
│   │   └── db.py               # SQLite (WAL mode) setup
│   ├── uploads/                # Uploaded files + audio/
│   └── chroma_db/              # ChromaDB vector store
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   └── SummaryPage.jsx
│       ├── components/
│       │   ├── UploadDropzone.jsx
│       │   ├── SummaryCard.jsx
│       │   ├── DatesAmountsTable.jsx
│       │   ├── AudioPlayer.jsx
│       │   ├── ChatBox.jsx
│       │   └── StatusPoller.jsx
│       └── services/
│           └── api.js
│
├── legal_documents/            # Your knowledge base (PDFs go here)
│   ├── acts/
│   ├── banking/
│   ├── circulars/
│   ├── court_notices/
│   └── land_records/
│
├── .env                        # Real secrets (never commit)
├── .env.example                # Template
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/session` | Create/resume session |
| POST | `/api/upload` | Upload document, start processing |
| GET | `/api/status/<job_id>` | Poll processing status |
| POST | `/api/chat` | Follow-up Q&A |
| GET | `/api/audio/<filename>` | Serve audio MP3 |
| GET | `/api/health` | Health check |

---

## Rate Limits (Gemini Free Tier)

| Model | Requests/min | Requests/day |
|-------|-------------|-------------|
| gemini-1.5-flash | ~15 RPM | ~1,500 RPD |

The app implements **exponential backoff** on 429 errors and **caches summaries** in SQLite so identical documents don't consume quota. If you hit limits, wait 1 minute and try again.

To upgrade to paid tier: change `GEMINI_SUMMARY_MODEL` and `GEMINI_REASONING_MODEL` in `backend/config.py`.

---

## Troubleshooting

**"Tesseract not found"**
→ Install Tesseract and add it to PATH. On Windows, also set `pytesseract.pytesseract.tesseract_cmd` in `config.py`.

**"poppler not installed" / pdf2image error**
→ Install Poppler and add its `bin/` folder to PATH.

**"GEMINI_API_KEY is not set"**
→ Edit `.env` and add your key from https://aistudio.google.com/apikey

**Audio not playing**
→ gTTS requires internet. Check your connection.

**ChromaDB errors on re-start**
→ Delete `backend/chroma_db/` and re-run `python rag/ingest.py`

---

## License

MIT — free for personal, educational, and non-commercial use.
