/**
 * Ketajaman kanvas 3D: paling banyak sekitar 3,7 juta titik (2560 x 1440), dan tidak pernah di bawah satu titik per piksel CSS.
 * Tanpa batas ini, layar 4K menggambar lebih dari dua kali lipat tanpa terlihat bedanya.
 */
export const pixelRatio = (w: number, h: number) => Math.min(window.devicePixelRatio, w < 900 ? 1.75 : 2, Math.max(1, Math.sqrt(3.7e6 / (w * h))));
