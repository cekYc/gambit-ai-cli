// "AL NACER! (Slowed)" ilk 30 saniyesi; ~109,3 BPM (vuruş 0,549 sn). Izgara şarkının analizinden (ffmpeg + numpy,
// bas bandı ve spektral akı onset'leri): ölçü başları 0 / 2,20 / 4,39 / 6,59, yükseliş 8,79, kırılma 15,37, drop 17,57.
// Drop'ta bas vuruşları iki vuruşta bir gelir (18,39 / 19,48 / 20,58 ...).
export const FPS = 60;
export const SURE_SN = 30;
export const TOPLAM = SURE_SN * FPS;
export const VURUS = 0.54915;
export const OLCU = 4 * VURUS;
/** n. ölçünün başı (sn) */
export const o = (n: number) => n * OLCU;
/** n. vuruş (sn) */
export const b = (n: number) => n * VURUS;

export const S = {
  giris: [0, o(4)],
  sayim: [o(4), o(7)],
  kirilma: [o(7), o(8)],
  zirve: [o(8), o(10)],
  kategori: [o(10), o(12)],
  final: [o(12), SURE_SN],
} as const;

export const DROP = o(8);

// Şarkıdaki vuruşlar (sn) ve gücü: sarsıntı, yakınlaşma ve flaş bunlardan türer
export const VURUSLAR: {at: number; guc: number}[] = [
  // giriş
  {at: 0, guc: 1}, {at: 0.82, guc: 0.35}, {at: 2.19, guc: 0.45}, {at: 2.84, guc: 0.3}, {at: 4.39, guc: 0.8},
  {at: 5.21, guc: 0.35}, {at: 6.33, guc: 0.45}, {at: 7.42, guc: 0.3}, {at: 7.96, guc: 0.35}, {at: 8.51, guc: 0.4},
  // yükseliş
  {at: 8.78, guc: 0.85}, {at: 9.61, guc: 0.4}, {at: 9.88, guc: 0.6}, {at: 10.43, guc: 0.55}, {at: 10.97, guc: 0.85},
  {at: 11.53, guc: 0.4}, {at: 12.07, guc: 0.5}, {at: 12.62, guc: 0.55}, {at: 13.17, guc: 0.8}, {at: 14.0, guc: 0.35},
  {at: 14.27, guc: 0.55}, {at: 14.81, guc: 0.6}, {at: 15.36, guc: 0.6},
  // kırılma
  {at: 16.18, guc: 0.3}, {at: 16.47, guc: 0.35}, {at: 17.01, guc: 0.35}, {at: 17.29, guc: 0.45},
  // drop
  {at: 17.57, guc: 1.2}, {at: 18.39, guc: 0.9}, {at: 19.48, guc: 0.9}, {at: 20.58, guc: 1}, {at: 21.69, guc: 0.85},
  {at: 22.78, guc: 0.9}, {at: 23.88, guc: 0.85}, {at: 24.97, guc: 0.75}, {at: 26.08, guc: 0.85}, {at: 27.17, guc: 1},
  {at: 28.27, guc: 0.95}, {at: 29.37, guc: 0.7},
];

/** Kare anındaki toplam vuruş etkisi (üstel sönümlü) */
export const etki = (t: number, sonum = 0.16) =>
  VURUSLAR.reduce((s, h) => (t < h.at ? s : s + h.guc * Math.exp(-(t - h.at) / sonum)), 0);

/** Yalnızca büyük vuruşların (güç ≥ 0,8) çok kısa flaşı */
export const flas = (t: number) =>
  VURUSLAR.filter((h) => h.guc >= 0.8).reduce((m, h) => (t < h.at ? m : Math.max(m, h.guc * Math.exp(-(t - h.at) / 0.07))), 0);

/** Drop boyunca yarım vuruşlarda hafif nabız (hi-hat) */
export const nabiz = (t: number) => {
  if (t < DROP) return 0;
  const yarim = VURUS / 2;
  const d = (t - DROP) % yarim;
  return 0.12 * Math.exp(-d / 0.06);
};

export const aralik = (t: number, [a, z]: readonly [number, number]) => t >= a && t < z;
