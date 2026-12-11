/** Wordmark LVL1000 monospace + badge AI (PLAN 4.2). Bos bisa mengganti public/logo.svg nanti. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 24" role="img" aria-label="LVL1000AI" className={className}>
      <text
        x="0"
        y="18"
        fill="var(--text)"
        fontFamily="var(--font-mono)"
        fontSize="18"
        fontWeight="700"
        letterSpacing="0.5"
      >
        LVL1000
      </text>
      <rect x="92" y="2" width="30" height="20" rx="4" fill="var(--primary)" />
      <text x="107" y="17" textAnchor="middle" fill="#fff" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">
        AI
      </text>
    </svg>
  );
}
