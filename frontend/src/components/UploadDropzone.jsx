// components/UploadDropzone.jsx — Drag-and-drop file upload with preview
// Logic (validateFile, handleFile, onDrop, onInputChange, clear, refs) is untouched.

import { useState, useCallback, useRef } from "react";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_SIZE_MB = 16;

export default function UploadDropzone({ onFileSelect, disabled }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Only PDF, JPG, and PNG files are allowed.";
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File is too large. Maximum size is ${MAX_SIZE_MB} MB.`;
    }
    return null;
  };

  const handleFile = useCallback(
    (file) => {
      setError("");
      const err = validateFile(file);
      if (err) {
        setError(err);
        return;
      }
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview({ type: "image", src: e.target.result, name: file.name });
        reader.readAsDataURL(file);
      } else {
        setPreview({ type: "pdf", name: file.name });
      }
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [disabled, handleFile]
  );

  const onInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setPreview(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      {!preview ? (
        <div
          onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload legal document — drag and drop or click to browse"
          onKeyDown={(e) => e.key === "Enter" && !disabled && inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer
            transition-all duration-300 select-none
            ${dragOver
              ? "border-saffron bg-saffron/8 scale-[1.01] shadow-lg shadow-saffron/10"
              : "border-white/20 hover:border-saffron/50 hover:bg-saffron/4"
            }
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          {/* Subtle grid pattern overlay */}
          <div className="pointer-events-none absolute inset-0 rounded-3xl overflow-hidden opacity-30">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(249,115,22,0.12)" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="relative flex flex-col items-center gap-5">
            {/* Upload icon */}
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300
              ${dragOver ? "bg-saffron/20 shadow-lg shadow-saffron/20" : "bg-white/8 border border-white/10"}`}>
              <svg className={`w-10 h-10 transition-colors duration-300 ${dragOver ? "text-saffron" : "text-saffron/70"}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>

            <div>
              <p className="text-xl font-semibold text-white leading-snug">
                {dragOver ? "Drop your document here" : "Upload Legal Document"}
              </p>
              <p className="text-sm text-white/50 mt-2">
                Drag & drop your file or{" "}
                <span className="text-saffron-light font-medium">browse to upload</span>
              </p>
            </div>

            {/* File type badges */}
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {[
                { label: "PDF",  color: "bg-red-500/15 border-red-500/30 text-red-300",     icon: "📄" },
                { label: "JPG",  color: "bg-blue-500/15 border-blue-500/30 text-blue-300",   icon: "🖼️" },
                { label: "PNG",  color: "bg-purple-500/15 border-purple-500/30 text-purple-300", icon: "🖼️" },
              ].map((f) => (
                <span key={f.label}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-medium ${f.color}`}>
                  <span>{f.icon}</span> {f.label}
                </span>
              ))}
              <span className="text-white/30 text-xs">• Max 16 MB</span>
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={onInputChange}
            className="hidden"
            aria-hidden="true"
          />
        </div>
      ) : (
        /* ── File preview ── */
        <div className="relative rounded-2xl glass-card-warm p-5 flex items-center gap-4 animate-fade-in
                        border border-saffron/20 shadow-lg shadow-saffron/5">
          {/* File icon / thumbnail */}
          {preview.type === "image" ? (
            <img src={preview.src} alt="Document preview" className="w-16 h-16 object-cover rounded-xl border border-white/20 flex-shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30
                            flex flex-col items-center justify-center flex-shrink-0 shadow-inner">
              <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-red-400 text-xs font-bold mt-0.5">PDF</span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-base truncate">{preview.name}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-emerald-400 text-sm font-medium">
                {preview.type === "pdf" ? "PDF Document" : "Image File"} — Ready to analyze
              </p>
            </div>
          </div>

          {!disabled && (
            <button
              onClick={clear}
              aria-label="Remove file"
              className="p-2.5 rounded-xl hover:bg-white/10 text-white/40 hover:text-white
                         transition-all duration-200 flex-shrink-0 border border-transparent
                         hover:border-white/15"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Validation error */}
      {error && (
        <div className="mt-3 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
          </svg>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
