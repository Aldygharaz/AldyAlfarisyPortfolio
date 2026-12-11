/**
 * Siluet placeholder Bos (PLAN 6.5: "Sementara gambar Bos belum ada").
 * Ganti dengan foto atau urutan gambar asli di Fase 2b.
 */
export function Silhouette({ className, title }: { className?: string; title: string }) {
  return (
    <svg viewBox="0 0 400 560" role="img" aria-label={title} className={className}>
      <defs>
        <linearGradient id="sil-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2a4a" />
          <stop offset="1" stopColor="#0b1424" />
        </linearGradient>
        <linearGradient id="sil-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.9" />
          <stop offset="0.25" stopColor="var(--accent)" stopOpacity="0" />
          <stop offset="0.75" stopColor="var(--primary)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <path
        id="sil-shape"
        d="M200 40c40 0 68 32 68 76 0 30-12 54-30 66l-4 22c58 10 104 40 122 92 10 30 14 70 16 114l2 150H28l2-150c2-44 6-84 16-114 18-52 64-82 122-92l-4-22c-18-12-30-36-30-66 0-44 28-76 66-76z"
        fill="url(#sil-fill)"
      />
      <use href="#sil-shape" fill="none" stroke="url(#sil-rim)" strokeWidth="3" />
    </svg>
  );
}
