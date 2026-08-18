// components/StatusPoller.jsx — Polls /api/status/:jobId with animated progress steps
// LOGIC: poll callback, useEffect timer loop, onDone/onError callbacks — ALL UNTOUCHED.
// Visual-only changes: shimmer skeleton header, colored step track, friendly text.

import { useEffect, useState, useCallback } from "react";
import { getJobStatus } from "../services/api";
import LoadingDots from "./LoadingDots";

const POLL_INTERVAL = 2000; // ms — untouched

const STEPS = [
  { key: "pending",            label: "Uploading document",       icon: "📤", color: "text-amber-400" },
  { key: "extracting",         label: "Extracting text (OCR)",    icon: "🔍", color: "text-blue-400"  },
  { key: "retrieving_context", label: "Retrieving legal context", icon: "📚", color: "text-purple-400"},
  { key: "generating_summary", label: "Generating AI summary",    icon: "🤖", color: "text-saffron"   },
  { key: "generating_audio",   label: "Creating audio narration", icon: "🔊", color: "text-teal-light"},
  { key: "done",               label: "Complete!",                icon: "✅", color: "text-emerald-400"},
];

function stepIndex(status) {
  return STEPS.findIndex((s) => s.key === status);
}

export default function StatusPoller({ jobId, onDone, onError }) {
  // ── State (untouched) ─────────────────────────────────────────────────────
  const [status, setStatus] = useState("pending");
  const [statusMessage, setStatusMessage] = useState("Uploading document…");
  const [error, setError] = useState("");

  // ── Poll callback (untouched) ─────────────────────────────────────────────
  const poll = useCallback(async () => {
    try {
      const data = await getJobStatus(jobId);
      setStatus(data.status);
      setStatusMessage(data.status_message || "");

      if (data.status === "done") {
        onDone && onDone(data.result);
        return true;
      }
      if (data.status === "error") {
        setError(data.error || "Processing failed.");
        onError && onError(data.error);
        return true;
      }
    } catch (e) {
      setError("Connection error. Retrying…");
    }
    return false;
  }, [jobId, onDone, onError]);

  // ── useEffect timer (untouched) ───────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let timer;

    const run = async () => {
      const done = await poll();
      if (!done && !cancelled) {
        timer = setTimeout(run, POLL_INTERVAL);
      }
    };

    run();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [poll]);

  const currentStep = stepIndex(status);
  const isError = status === "error";
  const activeStepData = STEPS[Math.max(0, currentStep)];

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="glass-card-warm rounded-3xl p-8 sm:p-10 animate-fade-in">

      {/* ── Top: animated icon + status text ── */}
      <div className="flex flex-col items-center gap-6 mb-8">

        {/* Icon box */}
        <div className={`relative w-20 h-20 rounded-3xl flex items-center justify-center text-4xl
          ${isError
            ? "bg-red-500/15 border border-red-500/25"
            : "bg-gradient-to-br from-saffron/20 to-amber-brand/10 border border-saffron/25"
          }`}>
          <span role="img" aria-label={activeStepData?.label}>
            {isError ? "❌" : activeStepData?.icon || "⏳"}
          </span>
          {/* Shimmer overlay when processing */}
          {!isError && (
            <div className="absolute inset-0 rounded-3xl animate-shimmer opacity-60 pointer-events-none" />
          )}
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-white font-bold text-xl leading-snug">
            {isError ? "Processing Failed" : "Analyzing Your Document"}
          </p>
          <p className={`text-sm leading-relaxed ${isError ? "text-red-300" : "text-white/60"}`}>
            {isError ? error : statusMessage}
          </p>
          {!isError && (
            <div className="flex items-center justify-center gap-2 pt-1">
              <LoadingDots color="bg-saffron/70" size="w-1.5 h-1.5" />
              <span className="text-xs text-white/35">This may take 10–30 seconds</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Step progress track ── */}
      {!isError && (
        <div className="space-y-3 max-w-sm mx-auto">
          {STEPS.filter((s) => s.key !== "pending").map((step, i) => {
            const realIdx = i + 1;
            const done    = currentStep > realIdx;
            const active  = currentStep === realIdx;

            return (
              <div key={step.key} className={`flex items-center gap-3.5 transition-all duration-400
                ${done || active ? "opacity-100" : "opacity-35"}`}>

                {/* Step dot */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 transition-all duration-300
                  ${done
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                    : active
                    ? "bg-saffron text-white shadow-md shadow-saffron/30 animate-pulse"
                    : "bg-white/8 border border-white/12 text-white/25"
                  }`}>
                  {done ? (
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                    </svg>
                  ) : active ? (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                  )}
                </div>

                {/* Step label + icon */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="text-base" role="img" aria-hidden="true">{step.icon}</span>
                  <span className={`text-sm font-medium transition-all duration-300 truncate
                    ${done ? "text-white/45 line-through" : active ? "text-white" : "text-white/30"}`}>
                    {step.label}
                  </span>
                  {active && (
                    <span className="ml-auto flex-shrink-0">
                      <LoadingDots color="bg-saffron/60" size="w-1 h-1" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Skeleton shimmer rows (decorative, shown while processing) ── */}
      {!isError && (
        <div className="mt-8 space-y-3 opacity-20">
          {[70, 90, 55].map((w, i) => (
            <div key={i} className="skeleton h-3 rounded-full" style={{ width: `${w}%`, margin: "0 auto" }} />
          ))}
        </div>
      )}
    </div>
  );
}
