// components/LoadingDots.jsx — Reusable staggered bounce dots for loading states

export default function LoadingDots({ color = "bg-teal-light", size = "w-2 h-2" }) {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label="Loading…" role="status">
      <span className={`${size} rounded-full ${color} dot-1`} />
      <span className={`${size} rounded-full ${color} dot-2`} />
      <span className={`${size} rounded-full ${color} dot-3`} />
    </span>
  );
}
