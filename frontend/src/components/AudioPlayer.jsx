// components/AudioPlayer.jsx — Custom audio player for gTTS-generated MP3
// LOGIC: all refs, event handlers (togglePlay, onTimeUpdate, onLoadedMetadata,
// onEnded, onSeek, formatTime), state (playing, currentTime, duration, loading,
// error), useEffect for audio reset — ALL UNTOUCHED.
// Visual redesign only.

import { useState, useRef, useEffect } from "react";
import { getAudioUrl } from "../services/api";

const LANG_CONFIG = {
  en: { label: "English",  color: "text-saffron-light", bg: "bg-saffron/15 border-saffron/25",    badge: "bg-saffron/20 border-saffron/30 text-saffron-light" },
  hi: { label: "हिन्दी",  color: "text-amber-300",     bg: "bg-amber-500/15 border-amber-500/25", badge: "bg-amber-500/15 border-amber-500/25 text-amber-300"  },
  mr: { label: "मराठी",   color: "text-teal-light",    bg: "bg-teal-brand/12 border-teal-brand/20", badge: "bg-teal-brand/15 border-teal-brand/25 text-teal-light" },
};

export default function AudioPlayer({ audioFilename, language = "en" }) {
  // ── State (untouched) ─────────────────────────────────────────────────────
  const [playing, setPlaying]         = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration]       = useState(0);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");
  const audioRef = useRef(null);

  // ── Audio reset (untouched) ───────────────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  }, [audioFilename]);

  // ── Handlers (untouched) ──────────────────────────────────────────────────
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      setLoading(true);
      audioRef.current.play()
        .then(() => { setPlaying(true); setLoading(false); })
        .catch(() => { setError("Could not play audio."); setLoading(false); });
    }
  };

  const onTimeUpdate      = () => setCurrentTime(audioRef.current?.currentTime || 0);
  const onLoadedMetadata  = () => setDuration(audioRef.current?.duration || 0);
  const onEnded           = () => { setPlaying(false); setCurrentTime(0); };

  const onSeek = (e) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) audioRef.current.currentTime = val;
    setCurrentTime(val);
  };

  const formatTime = (s) => {
    if (!s || isNaN(s)) return "0:00";
    const m   = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (!audioFilename) return null;

  const audioUrl  = getAudioUrl(audioFilename);
  const langConf  = LANG_CONFIG[language] || LANG_CONFIG.en;
  const progress  = duration > 0 ? (currentTime / duration) * 100 : 0;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="glass-card-teal rounded-2xl overflow-hidden animate-fade-in border border-teal-brand/15">

      {/* ── Gradient header strip ── */}
      <div className="px-5 py-4 bg-gradient-to-r from-teal-brand/20 to-emerald-brand/10
                      border-b border-teal-brand/15 flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-teal-brand/20 border border-teal-brand/25
                         flex items-center justify-center text-xl">🔊</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-sm">Audio Summary</h3>
          <p className="text-white/40 text-xs">Listen to your document summary</p>
        </div>
        {/* Language badge */}
        <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${langConf.badge}`}>
          {langConf.label}
        </span>
      </div>

      {/* ── Player body ── */}
      <div className="px-5 py-5">
        {/* Hidden audio element */}
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={onLoadedMetadata}
          onEnded={onEnded}
          onError={() => setError("Audio file could not be loaded.")}
          preload="metadata"
        />

        {error && (
          <p className="text-red-400 text-xs mb-4 flex items-center gap-2">
            <span>⚠️</span> {error}
          </p>
        )}

        <div className="flex items-center gap-5">
          {/* ── Play / Pause button ── */}
          <button
            onClick={togglePlay}
            disabled={loading}
            aria-label={playing ? "Pause audio" : "Play audio summary"}
            className="relative w-16 h-16 rounded-full flex-shrink-0 flex items-center justify-center
                       bg-gradient-to-br from-teal-brand to-emerald-brand
                       shadow-xl shadow-teal-brand/30
                       hover:scale-105 active:scale-95
                       transition-all duration-200 disabled:opacity-50"
          >
            {/* Pulse ring when playing */}
            {playing && (
              <span className="absolute inset-0 rounded-full bg-teal-brand/40 animate-ping opacity-60" />
            )}

            {loading ? (
              <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : playing ? (
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* ── Progress track ── */}
          <div className="flex-1 space-y-2">
            {/* Visual progress bar (decorative, overlaid on range input) */}
            <div className="relative">
              <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-brand to-emerald-brand transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime}
                onChange={onSeek}
                aria-label="Audio seek"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {/* Time display */}
            <div className="flex justify-between text-xs font-mono">
              <span className="text-teal-light font-semibold">{formatTime(currentTime)}</span>
              <span className="text-white/35">{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-white/25 text-xs mt-4 text-center">
          Audio generated by gTTS · {langConf.label} pronunciation
        </p>
      </div>
    </div>
  );
}
