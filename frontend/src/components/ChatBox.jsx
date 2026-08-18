// components/ChatBox.jsx — Follow-up Q&A input and message history
// LOGIC: send(), onKeyDown(), messages state, sendChatMessage Axios call,
//        bottomRef scroll, inputRef focus — ALL UNTOUCHED.
// Visual redesign only.

import { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../services/api";
import LoadingDots from "./LoadingDots";

// Suggestion chips shown in the empty state
const SUGGESTIONS = [
  "What is the deadline in this notice?",
  "What happens if I don't respond?",
  "Who is the opposing party?",
  "What legal section applies to me?",
];

export default function ChatBox({ jobId, sessionId, language }) {
  // ── State (untouched) ─────────────────────────────────────────────────────
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // ── Auto-scroll (untouched) ───────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── send() (untouched) ────────────────────────────────────────────────────
  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;

    setInput("");
    setError("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(q, jobId, sessionId, language);
      setMessages((prev) => [...prev, { role: "assistant", text: res.answer }]);
    } catch (e) {
      const msg = e.response?.data?.error || "Failed to get a response. Please try again.";
      setError(msg);
      setMessages((prev) => [...prev, { role: "error", text: msg }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // ── onKeyDown (untouched) ─────────────────────────────────────────────────
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="glass-card-warm rounded-2xl border border-white/10 flex flex-col overflow-hidden animate-fade-in">

      {/* ── Header ── */}
      <div className="px-5 py-4 bg-gradient-to-r from-indigo-500/15 to-purple-500/8
                      border-b border-white/8 flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/25
                         flex items-center justify-center text-xl flex-shrink-0">💬</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-sm">Ask Follow-up Questions</h3>
          <p className="text-white/40 text-xs">Answers grounded in your document</p>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"
              title="Ready to answer" aria-hidden="true" />
      </div>

      {/* ── Message list ── */}
      <div
        className="flex-1 overflow-y-auto px-5 py-5 space-y-5 min-h-[220px] max-h-[420px]"
        aria-live="polite"
        aria-label="Chat history"
      >
        {/* Empty state with suggestion chips */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-5 py-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/20
                            flex items-center justify-center text-2xl opacity-70">
              ⚖️
            </div>
            <div className="text-center">
              <p className="text-white/40 text-sm font-medium">Ask anything about this document</p>
              <p className="text-white/25 text-xs mt-1">I'll answer based only on what's in the file</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-xs">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl bg-white/6 border border-white/10 text-white/50
                             hover:bg-indigo-500/12 hover:border-indigo-500/25 hover:text-white/80
                             text-xs transition-all duration-200 text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <div key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-in-left`}>

            {/* AI avatar */}
            {msg.role !== "user" && (
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-1
                ${msg.role === "error"
                  ? "bg-red-500/20 border border-red-500/25"
                  : "bg-indigo-600/30 border border-indigo-500/30"
                }`}>
                {msg.role === "error" ? "⚠️" : "⚖️"}
              </div>
            )}

            {/* Bubble */}
            <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed
              ${msg.role === "user"
                ? "bg-gradient-to-br from-saffron/25 to-amber-brand/15 border border-saffron/25 text-white rounded-tr-sm"
                : msg.role === "error"
                ? "bg-red-500/10 border border-red-500/20 text-red-300 rounded-tl-sm"
                : "bg-white/8 border border-white/10 text-white/85 rounded-tl-sm"
              }`}>
              {msg.text}
            </div>

            {/* User avatar */}
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-saffron/20 border border-saffron/30
                              flex items-center justify-center text-sm flex-shrink-0 mt-1">
                👤
              </div>
            )}
          </div>
        ))}

        {/* Loading bubble */}
        {loading && (
          <div className="flex gap-3 justify-start animate-slide-in-left">
            <div className="w-8 h-8 rounded-full bg-indigo-600/30 border border-indigo-500/30
                            flex items-center justify-center text-sm flex-shrink-0 mt-1">
              ⚖️
            </div>
            <div className="bg-white/8 border border-white/10 rounded-2xl rounded-tl-sm px-5 py-3.5">
              <LoadingDots color="bg-teal-light/70" size="w-2 h-2" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input row ── */}
      <div className="px-4 py-4 border-t border-white/8 flex gap-3 bg-black/10">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask a question about your document…"
          rows={1}
          aria-label="Chat input"
          className="flex-1 bg-white/6 border border-white/12 rounded-2xl px-4 py-3
                     text-white text-sm placeholder-white/25 resize-none
                     focus:outline-none focus:border-saffron/50 focus:bg-white/8
                     transition-all duration-200 leading-snug"
          style={{ minHeight: "48px", maxHeight: "120px" }}
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          aria-label="Send message"
          className="w-12 h-12 rounded-2xl flex-shrink-0 self-end flex items-center justify-center
                     bg-gradient-to-br from-teal-brand to-emerald-brand
                     shadow-lg shadow-teal-brand/25
                     hover:scale-105 active:scale-95
                     transition-all duration-150
                     disabled:opacity-35 disabled:scale-100 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>

      {/* Shift+Enter hint */}
      <p className="px-5 pb-3 text-white/20 text-xs text-center">
        Press <kbd className="px-1 py-0.5 rounded bg-white/8 text-white/30 font-mono text-[10px]">Enter</kbd> to send
        &nbsp;·&nbsp;
        <kbd className="px-1 py-0.5 rounded bg-white/8 text-white/30 font-mono text-[10px]">Shift+Enter</kbd> for newline
      </p>
    </div>
  );
}
