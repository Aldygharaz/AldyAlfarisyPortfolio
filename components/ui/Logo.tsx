/** Nama merek sebagai teks (PLAN 4.2). "1000" melebar, sama seperti di judul hero. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline text-[1.35rem] font-extrabold leading-none tracking-tight ${className}`}>
      <span className="w-narrow">LVL</span>
      <span className="w-wide">1000</span>
      <span className="w-narrow">AI</span>
    </span>
  );
}
