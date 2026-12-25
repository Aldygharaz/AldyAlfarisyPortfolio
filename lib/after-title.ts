/**
 * Menjalankan go setelah halaman selesai dimuat, font siap, dan browser mencatat gambar terbesar pertama (judul), paling lama 1,5 s.
 * Dipakai semua yang berat di beranda (3D, gambar toko, dinding hasil), supaya tidak menunda judul. Mengembalikan pembatal.
 */
export function afterTitle(go: () => void) {
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    go();
  };
  const wait = () => {
    document.fonts.ready.then(() => {
      if (!PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) return once();
      new PerformanceObserver((list, obs) => {
        if (list.getEntries().length) {
          obs.disconnect();
          once();
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(once, 1500);
    }, once);
  };
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait, { once: true });
  return () => {
    done = true;
    window.removeEventListener('load', wait);
  };
}
