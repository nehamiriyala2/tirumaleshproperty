/** Classic gold flourish divider. */
export default function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`rule-ornament ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 20" className="h-4 w-24 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M2 10h34M84 10h34" />
        <path d="M36 10c6-7 12-7 16 0-4 7-10 7-16 0zM84 10c-6-7-12-7-16 0 4 7 10 7 16 0z" />
        <path d="M60 3l7 7-7 7-7-7z" fill="currentColor" />
        <circle cx="45" cy="10" r="1.3" fill="currentColor" />
        <circle cx="75" cy="10" r="1.3" fill="currentColor" />
      </svg>
    </div>
  );
}
