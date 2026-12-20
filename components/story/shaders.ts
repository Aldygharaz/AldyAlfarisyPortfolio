import { CELL_W, ROW_COUNT } from './states';

/*
 * Semua keadaan dinding ada di satu tekstur data: kolom = sel, baris = keadaan x ROW_COUNT.
 * Perpindahan dihitung di sini, jadi CPU hanya mengirim beberapa angka per frame.
 */
export const vertexShader = /* glsl */ `
uniform highp sampler2D uData;
uniform int uA;
uniform int uB;
uniform float uT;
uniform float uFlip;
uniform float uArc;
uniform vec2 uUvA;
uniform vec2 uUvB;
uniform float uPulse;
uniform vec3 uHover;     // x, y, kuat
varying vec4 vColor;     // rgb, a = bayangan jatuh
varying vec3 vInfo;      // indeks teks, kuat teks, kuat garis
varying vec2 vLocal;
varying vec2 vUvApp;
varying float vTex;
varying float vFace;
varying vec3 vNormalW;
flat varying int vSlot;

vec4 row(int state, int r) { return texelFetch(uData, ivec2(gl_InstanceID, state * ${ROW_COUNT} + r), 0); }
mat3 euler(vec3 e) {
  vec3 c = cos(e), s = sin(e);
  return mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x)
       * mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y)
       * mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
}
void main() {
  vec4 p0 = row(uA, 0), p1 = row(uB, 0);
  vec4 r0 = row(uA, 1), r1 = row(uB, 1);
  vec4 c0 = row(uA, 2), c1 = row(uB, 2);
  vec4 i0 = row(uA, 3), i1 = row(uB, 3);
  vec4 u0 = row(uA, 4), u1 = row(uB, 4);

  // tiap sel berangkat pada waktunya sendiri (u1.w)
  float t = smoothstep(u1.w * 0.55, u1.w * 0.55 + 0.45, uT);
  bool late = t >= 0.5;
  float mid = sin(t * 3.14159265);

  vec4 p = mix(p0, p1, t);
  vec3 rot = mix(r0.xyz, r1.xyz, t);
  // berbalik: gambar ditukar saat sel tegak lurus, jadi pergantiannya tidak terlihat
  rot.x += uFlip * (late ? t - 1.0 : t) * 3.14159265;
  p.z += mid * uArc;

  // denyut sekali dari dada ke luar saat scene siap
  float beat = uPulse < 1.0 ? sin(clamp((uPulse * 2.1 - length(p.xy + vec2(0.0, 12.0)) / 36.0) / 0.7, 0.0, 1.0) * 3.14159265) : 0.0;
  p.z *= 1.0 + beat * 0.28;
  vec2 g = p.xy - uHover.xy;
  float near = uHover.z * exp(-dot(g, g) / 14.0);
  p.z += near * 1.7;

  vec3 size = vec3(mix(i0.w, i1.w, t), mix(u0.z, u1.z, t), p.w);
  mat3 m = euler(rot);
  vec3 world = p.xyz + m * (position * size) - vec3(0.0, 0.0, size.z * 0.5);
  vNormalW = m * normal;
  vFace = normal.z;
  vLocal = position.xy / vec2(${CELL_W.toFixed(5)}, 1.0);

  vColor = uFlip > 0.5 ? (late ? c1 : c0) : mix(c0, c1, t);
  if (vColor.r < 0.1) vColor.rgb = mix(vColor.rgb, vec3(1.0), near * 0.3);
  // teks hanya ada saat sel diam: hilang di awal gerak, muncul lagi setelah sel tiba
  float still = max(1.0 - smoothstep(0.0, 0.1, t), smoothstep(0.9, 1.0, t));
  float ink = (late ? i1.y : i0.y) * still;
  vInfo = vec3(late ? i1.x : i0.x, ink, mix(i0.z, i1.z, t));
  vTex = uFlip > 0.5 ? (late ? r1.w : r0.w) : mix(r0.w, r1.w, t);
  vSlot = late ? 1 : 0;
  if (uFlip < 0.5 && r0.w < 0.5) vSlot = 1;
  if (uFlip < 0.5 && r1.w < 0.5) vSlot = 0;
  vUvApp = (vSlot == 1 ? u1.xy : u0.xy) + vLocal * (vSlot == 1 ? uUvB : uUvA);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

export const fragmentShader = /* glsl */ `
precision highp float;
uniform sampler2D uLabels;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec3 uInk;
uniform vec4 uCard;      // kotak kalimat di layar, piksel: pusat dan setengah ukuran
uniform float uCardGap;
varying vec4 vColor;
varying vec3 vInfo;
varying vec2 vLocal;
varying vec2 vUvApp;
varying float vTex;
varying float vFace;
varying vec3 vNormalW;
flat varying int vSlot;
const vec3 L = vec3(-0.42, 0.66, 0.62);
void main() {
  float light = clamp(dot(normalize(vNormalW), L) / 0.62, 0.0, 1.0);
  bool isBlue = vColor.r < 0.3;
  vec3 app = vSlot == 1 ? texture2D(uTexB, vUvApp).rgb : texture2D(uTexA, vUvApp).rgb;
  vec3 col;
  if (vFace > 0.5) {
    col = vColor.rgb;
    float idx = floor(vInfo.x + 0.5);
    vec2 box = vec2(mod(idx, 8.0), floor(idx / 8.0));
    // teks tetap proporsional: kotak atlas persegi, sel 4:3
    vec2 uv = vec2(vLocal.x + 0.5, vLocal.y * 0.75 + 0.5);
    float a = texture2D(uLabels, (vec2(box.x, 7.0 - box.y) + uv) / 8.0).a;
    // di sekitar kalimat, sel dikosongkan
    vec2 away = max(abs(gl_FragCoord.xy - uCard.xy) - uCard.zw, 0.0);
    float clear = smoothstep(uCardGap * 0.4, uCardGap, length(away));
    col = mix(col, uInk, a * vInfo.y * clear);
    vec2 d = (0.5 - abs(vLocal)) * vec2(${CELL_W.toFixed(5)}, 1.0);
    float w = 0.035 + fwidth(vLocal.y) * 0.5;
    float line = 1.0 - smoothstep(w * 0.5, w, min(d.x, d.y));
    vec3 lineCol = isBlue ? vec3(0.27, 0.43, 0.98) : col * vec3(0.78, 0.83, 0.95);
    col = mix(col, lineCol, line * vInfo.z);
    col *= mix(vec3(1.0), isBlue ? vec3(0.55, 0.62, 0.74) : vec3(0.62, 0.71, 0.95), vColor.a);
    col = mix(col, app, vTex);
    col *= mix(vec3(0.60, 0.69, 0.95), vec3(1.0), light);
  } else {
    bool isMark = vColor.b < 0.6 && vColor.r > 0.6;
    vec3 dark = isMark ? vec3(0.74, 0.66, 0.5) : vec3(0.30, 0.43, 0.86);
    col = vColor.rgb * mix(dark, vec3(0.76, 0.83, 1.0), light);
    // tepi luar dinding menyatu dengan biru halaman
    if (isBlue) col = mix(vColor.rgb, col, smoothstep(0.0, 0.1, vInfo.z));
    col = mix(col, app * mix(0.62, 1.0, light), vTex);
  }
  gl_FragColor = vec4(col, 1.0);
}`;
