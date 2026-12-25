/** Gambar diam toko di hero (public/story/shop.webp, dipotret dari 3D), diganti kanvas begitu 3D siap. Langsung di HTML: di HP gambar ini lebih luas dari judul, jadi dialah yang dicatat sebagai LCP dan tidak boleh menunggu JavaScript. */
export function HeroShop() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/story/shop.webp" alt="" width={1050} height={800} />;
}
