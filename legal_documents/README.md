# Legal Documents Knowledge Base

Place your legal document files here in the appropriate category subfolders.

## Supported File Types
- `.pdf` — Digital PDFs (PyMuPDF) or scanned PDFs (OCR fallback)
- `.jpg` / `.jpeg` / `.png` — Images (OCR via Tesseract)
- `.txt` — Plain text files

## Folder Structure
```
legal_documents/
  acts/           ← RTI Act, Consumer Protection Act, IPC sections, etc.
  banking/        ← RBI circulars, loan default notices, bank recovery notices
  circulars/      ← Government circulars, ministry orders
  court_notices/  ← Court summons, contempt notices, hearing orders
  land_records/   ← Land acquisition orders, pattas, survey records
```

## How to Ingest
After adding files, run from the project root (with venv active):
```bash
cd backend
python rag/ingest.py
```

This is safe to re-run — it uses upsert so no duplicates are created.
