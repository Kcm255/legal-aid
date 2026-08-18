// pages/HomePage.jsx — Landing page with document upload, language selector
// STATE & LOGIC: 100% untouched (file, language, sessionId, uploading, uploadProgress,
// error, useEffect for session creation, handleSubmit, navigate). Visual-only changes.

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UploadDropzone from "../components/UploadDropzone";
import ErrorCard from "../components/ErrorCard";
import { createSession, uploadDocument } from "../services/api";

const SESSION_KEY = "legal_aid_session_id";

const LANGUAGES = [
  { code: "en", label: "English",  native: "English",  flag: "🇮🇳", activeClass: "active-en" },
  { code: "hi", label: "Hindi",    native: "हिन्दी",   flag: "🅗",   activeClass: "active-hi" },
  { code: "mr", label: "Marathi",  native: "मराठी",    flag: "🅜",   activeClass: "active-mr" },
];

const DOC_TYPES = [
  { icon: "🏛️", label: "Court Summons",   desc: "Nyayalay ke notice",  color: "border-amber-500/20 bg-amber-500/6" },
  { icon: "🏦", label: "Bank Notices",    desc: "Bank ke patra",       color: "border-blue-500/20 bg-blue-500/6" },
  { icon: "🌾", label: "Land Records",    desc: "Zameen ke kagaz",     color: "border-emerald-500/20 bg-emerald-500/6" },
  { icon: "📜", label: "Govt. Letters",   desc: "Sarkari patra",       color: "border-purple-500/20 bg-purple-500/6" },
];

export default function HomePage() {
  // ── State (untouched) ─────────────────────────────────────────────────────
  const [file, setFile]             = useState(null);
  const [language, setLanguage]     = useState("en");
  const [sessionId, setSessionId]   = useState(null);
  const [uploading, setUploading]   = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError]           = useState("");
  const navigate = useNavigate();

  // ── Session creation (untouched) ──────────────────────────────────────────
  useEffect(() => {
    const existing = localStorage.getItem(SESSION_KEY);
    createSession(existing, language)
      .then((res) => {
        setSessionId(res.session_id);
        localStorage.setItem(SESSION_KEY, res.session_id);
      })
      .catch(() => {});
  }, []);

  // ── Submit handler (untouched) ────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!file)      { setError("Please select a document first."); return; }
    if (!sessionId) { setError("Session not ready. Please refresh."); return; }
    setError("");
    setUploading(true);
    setUploadProgress(0);

    try {
      const res = await uploadDocument(file, sessionId, language, setUploadProgress);
      navigate(`/summary/${res.job_id}`, { state: { language, sessionId, filename: res.filename } });
    } catch (e) {
      const msg = e.response?.data?.error || "Upload failed. Please try again.";
      setError(msg);
      setUploading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* ── Ambient gradient orbs ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-8%] left-[-8%] w-[520px] h-[520px] rounded-full
                        bg-saffron/12 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-8%] w-[450px] h-[450px] rounded-full
                        bg-teal-brand/12 blur-[120px]" />
        <div className="absolute top-[45%] left-[55%] w-[320px] h-[320px] rounded-full
                        bg-emerald-brand/8 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-12 flex flex-col min-h-screen">

        {/* ── Hero Header ── */}
        <header className="text-center mb-10 animate-fade-in-up">

          {/* Logo badge */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl
                          bg-gradient-to-br from-saffron/30 to-amber-brand/20
                          border border-saffron/30 mb-6
                          shadow-xl shadow-saffron/15 animate-float">
            <span className="text-4xl" role="img" aria-label="Scales of justice">⚖️</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            Rural Legal Aid
            <span className="block bg-gradient-to-r from-saffron to-amber-brand bg-clip-text text-transparent">
              Summarizer
            </span>
          </h1>

          <p className="mt-4 text-white/60 text-base leading-relaxed max-w-sm mx-auto">
            Upload any legal document — court notice, bank letter, land order — and get a
            simple explanation <span className="text-saffron-light font-medium">in your language</span>.
          </p>

          {/* Language support pills */}
          <div className="flex items-center justify-center gap-2 mt-5 flex-wrap">
            <span className="text-xs text-white/35 mr-1">Supports:</span>
            {LANGUAGES.map((l) => (
              <span key={l.code}
                className="px-3 py-1 rounded-full bg-white/8 border border-white/12 text-white/55 text-xs font-medium">
                {l.native}
              </span>
            ))}
          </div>
        </header>

        {/* ── Main Card ── */}
        <main className="glass-card-warm rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/40 space-y-8 animate-fade-in-up"
          style={{ animationDelay: "100ms" }}>

          {/* ── Language Selector ── */}
          <section aria-label="Output language selector">
            <label className="block text-white/70 text-sm font-semibold mb-4 tracking-wide uppercase text-xs">
              Choose output language
            </label>
            <div className="grid grid-cols-3 gap-3">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  aria-pressed={language === l.code}
                  aria-label={`${l.label} — ${l.native}`}
                  className={`lang-btn ${language === l.code ? l.activeClass : ""}`}
                >
                  <span className="text-2xl leading-none">{l.flag}</span>
                  <span className="text-base font-semibold leading-snug">{l.native}</span>
                  <span className="text-xs opacity-60">{l.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ── Upload Area ── */}
          <section aria-label="Document upload">
            <label className="block text-white/70 text-sm font-semibold mb-4 tracking-wide uppercase text-xs">
              Upload your legal document
            </label>
            <UploadDropzone onFileSelect={setFile} disabled={uploading} />
          </section>

          {/* ── Error ── */}
          {error && (
            <ErrorCard
              title="Upload Error"
              message={error}
              action={{ label: "Try again", onClick: () => setError("") }}
            />
          )}

          {/* ── Upload Progress ── */}
          {uploading && uploadProgress > 0 && uploadProgress < 100 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-white/50">
                <span>Uploading document…</span>
                <span className="text-saffron font-semibold">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-saffron to-amber-brand transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* ── Submit CTA ── */}
          <button
            onClick={handleSubmit}
            disabled={!file || uploading}
            aria-label="Analyze uploaded document"
            className="w-full py-5 rounded-2xl font-bold text-lg transition-all duration-200
              bg-gradient-to-r from-saffron to-amber-brand text-white
              shadow-xl shadow-saffron/30
              hover:shadow-2xl hover:shadow-saffron/45 hover:scale-[1.015]
              active:scale-[0.985]
              disabled:opacity-40 disabled:scale-100 disabled:shadow-none disabled:cursor-not-allowed"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {uploadProgress > 0 ? `Uploading… ${uploadProgress}%` : "Uploading…"}
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Analyze Document
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            )}
          </button>

          {/* ── Document Type Feature Cards ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DOC_TYPES.map((t) => (
              <div key={t.label}
                className={`flex flex-col items-center gap-2 py-4 px-3 rounded-2xl border transition-all duration-200
                  hover:scale-[1.03] ${t.color}`}>
                <span className="text-2xl" role="img" aria-hidden="true">{t.icon}</span>
                <span className="text-xs font-semibold text-white/80 text-center leading-tight">{t.label}</span>
                <span className="text-[10px] text-white/35 text-center leading-tight">{t.desc}</span>
              </div>
            ))}
          </div>
        </main>

        {/* ── Footer ── */}
        <footer className="mt-8 text-center text-white/25 text-xs space-y-1.5 animate-fade-in-up"
          style={{ animationDelay: "200ms" }}>
          <p className="flex items-center justify-center gap-3 flex-wrap">
            <span>🔓 Free & open-source</span>
            <span>•</span>
            <span>🔐 No login required</span>
            <span>•</span>
            <span>🛡️ 100% private processing</span>
          </p>
          <p>AI summaries are for information only — not legal advice.</p>
        </footer>

      </div>
    </div>
  );
}
