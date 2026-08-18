// components/SummaryCard.jsx — Three-section "What it is / means / do" card
// PROPS: receives result with exact same shape — document_type, summary.{what_it_is,
// what_it_means, what_to_do}, urgency, key_parties, legal_sections_referenced.
// No prop changes. Visual redesign only.

// ── Urgency configuration ────────────────────────────────────────────────────
const URGENCY = {
  low:    { label: "Low Priority",   classes: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", dot: "bg-emerald-400" },
  medium: { label: "Action Needed",  classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",     dot: "bg-amber-400"   },
  high:   { label: "Urgent!",        classes: "bg-red-500/15 text-red-300 border-red-500/30",           dot: "bg-red-400"     },
};

// ── Document type icon map ────────────────────────────────────────────────────
function docIcon(type = "") {
  const t = type.toLowerCase();
  if (t.includes("court") || t.includes("summon"))  return "🏛️";
  if (t.includes("bank") || t.includes("loan"))      return "🏦";
  if (t.includes("land") || t.includes("property"))  return "🌾";
  if (t.includes("notice"))                          return "📋";
  if (t.includes("tax"))                             return "💰";
  if (t.includes("police") || t.includes("fir"))     return "🚔";
  return "📄";
}

// ── Summary section card ──────────────────────────────────────────────────────
function SummarySection({ icon, title, accentColor, borderColor, children }) {
  return (
    <div className={`rounded-2xl p-5 sm:p-6 border-l-4 ${borderColor} glass-card animate-fade-in`}>
      <div className="flex items-center gap-3 mb-3">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${accentColor}`}>
          {icon}
        </span>
        <h3 className="font-bold text-white text-base leading-snug">{title}</h3>
      </div>
      <div className="text-white/75 leading-relaxed text-sm whitespace-pre-line pl-[52px]">
        {children}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function SummaryCard({ result }) {
  if (!result) return null;

  const { document_type, summary, urgency, key_parties, legal_sections_referenced } = result;
  const urg = URGENCY[urgency] || URGENCY.medium;

  return (
    <div className="space-y-5">

      {/* ── Document header ── */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-3xl flex-shrink-0" role="img" aria-hidden="true">
            {docIcon(document_type)}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight truncate">
              {document_type || "Legal Document"}
            </h2>
            <p className="text-white/40 text-xs mt-0.5 font-medium uppercase tracking-wide">
              AI Summary
            </p>
          </div>
        </div>
        {urgency && (
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border ${urg.classes}`}>
            <span className={`w-2 h-2 rounded-full ${urg.dot} animate-pulse`} />
            {urg.label}
          </span>
        )}
      </div>

      {/* ── Three summary sections ── */}
      <div className="space-y-3">
        <SummarySection
          icon="📄"
          title="What is this document?"
          accentColor="bg-blue-500/15 text-blue-300"
          borderColor="border-blue-500/50"
        >
          {summary?.what_it_is || "—"}
        </SummarySection>

        <SummarySection
          icon="⚖️"
          title="What does it mean for you?"
          accentColor="bg-amber-500/15 text-amber-300"
          borderColor="border-amber-500/50"
        >
          {summary?.what_it_means || "—"}
        </SummarySection>

        <SummarySection
          icon="✅"
          title="What should you do?"
          accentColor="bg-emerald-500/15 text-emerald-300"
          borderColor="border-emerald-500/50"
        >
          {Array.isArray(summary?.what_to_do) ? (
            <ul className="list-disc pl-4 space-y-1">
              {summary.what_to_do.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            summary?.what_to_do || "—"
          )}
        </SummarySection>
      </div>

      {/* ── Key parties ── */}
      {key_parties?.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-sm">👥</span>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest">Key Parties Involved</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {key_parties.map((p, i) => {
              // Initials avatar
              const initials = p.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
              return (
                <span key={i}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                             bg-indigo-500/10 border border-indigo-500/20 text-white/80 text-xs font-medium">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center
                                   text-indigo-300 text-[9px] font-bold flex-shrink-0">
                    {initials}
                  </span>
                  {p}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Legal sections referenced ── */}
      {legal_sections_referenced?.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center text-sm">§</span>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest">Legal Sections Referenced</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {legal_sections_referenced.map((s, i) => (
              <span key={i}
                className="px-3 py-1.5 rounded-full bg-purple-500/12 border border-purple-500/25
                           text-purple-200 text-xs font-semibold font-mono tracking-wide">
                § {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
