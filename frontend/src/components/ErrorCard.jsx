// components/ErrorCard.jsx — Reusable friendly error display card

export default function ErrorCard({ title = "Something went wrong", message, action }) {
  return (
    <div className="glass-card-warm rounded-2xl p-6 border-l-4 border-red-500/70 animate-fade-in">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-11 h-11 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-red-300 text-base leading-snug">{title}</p>
          {message && (
            <p className="mt-1.5 text-white/60 text-sm leading-relaxed">{message}</p>
          )}

          {/* Optional CTA */}
          {action && (
            <button
              onClick={action.onClick}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/8 border border-white/15
                         hover:bg-white/14 text-white/80 hover:text-white text-sm font-medium transition-all duration-200"
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
