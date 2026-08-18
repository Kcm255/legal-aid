// components/DatesAmountsTable.jsx — Extracted dates and monetary amounts
// PROPS: dates = [{ date: string, context: string }], amounts = [{ amount: string, context: string }]
// Shapes are untouched. Visual redesign only.

export default function DatesAmountsTable({ dates = [], amounts = [] }) {
  if (!dates.length && !amounts.length) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 animate-fade-in">

      {/* ── Important Dates ── */}
      <div className="glass-card-teal rounded-2xl p-5 border border-teal-brand/15">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-9 h-9 rounded-xl bg-teal-brand/20 border border-teal-brand/25
                           flex items-center justify-center text-lg">📅</span>
          <div>
            <h3 className="font-bold text-white text-sm">Important Dates</h3>
            <p className="text-white/35 text-xs">Deadlines &amp; court dates</p>
          </div>
        </div>

        {dates.length === 0 ? (
          <div className="py-6 text-center">
            <span className="text-3xl mb-2 block opacity-30">📅</span>
            <p className="text-white/30 text-xs italic">No specific dates found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {dates.map((d, i) => {
              const dateText = typeof d === 'string' ? d : d.date || "";
              const contextText = typeof d === 'string' ? "" : d.context || "";
              return (
              <div key={i}
                className="flex flex-col gap-1 pb-3 border-b border-white/6 last:border-0 last:pb-0">
                {/* Date in prominent style */}
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-light flex-shrink-0" />
                  <span className="text-teal-light font-bold text-sm font-mono tracking-wide">
                    {dateText}
                  </span>
                </div>
                {/* Context */}
                {contextText && (
                  <p className="text-white/55 text-xs leading-relaxed pl-3.5">
                    {contextText}
                  </p>
                )}
              </div>
            )})}
          </div>
        )}
      </div>

      {/* ── Monetary Amounts ── */}
      <div className="glass-card-warm rounded-2xl p-5 border border-saffron/12">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-9 h-9 rounded-xl bg-saffron/15 border border-saffron/25
                           flex items-center justify-center text-lg">💰</span>
          <div>
            <h3 className="font-bold text-white text-sm">Monetary Amounts</h3>
            <p className="text-white/35 text-xs">Fines, dues &amp; payments</p>
          </div>
        </div>

        {amounts.length === 0 ? (
          <div className="py-6 text-center">
            <span className="text-3xl mb-2 block opacity-30">💰</span>
            <p className="text-white/30 text-xs italic">No monetary amounts found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {amounts.map((a, i) => {
              const amountStr = typeof a === 'string' ? a : a.amount || "";
              const contextText = typeof a === 'string' ? "" : a.context || "";
              return (
              <div key={i}
                className="flex flex-col gap-1 pb-3 border-b border-white/6 last:border-0 last:pb-0">
                {/* Amount in prominent style */}
                <div className="flex items-center gap-2">
                  <span className="text-saffron-light font-bold text-sm">₹</span>
                  <span className="text-saffron-light font-bold text-sm font-mono tracking-wide">
                    {/* Strip leading ₹ if Gemini already included it */}
                    {amountStr.replace(/^₹\s*/, "")}
                  </span>
                </div>
                {/* Context */}
                {contextText && (
                  <p className="text-white/55 text-xs leading-relaxed pl-3.5">
                    {contextText}
                  </p>
                )}
              </div>
            )})}
          </div>
        )}
      </div>

    </div>
  );
}
