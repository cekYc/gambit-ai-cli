// "AL NACER! (Extra Slowed)" ilk ~60 saniyesi; ~83,8 BPM (vuruş 0,7158 sn). Izgara şarkının analizinden
// (ffmpeg + numpy, bas bandı onset'lerine oturan vuruş ve faz): ölçü n'nin başı 0,044 + n × 2,863 sn.
// Yapı: giriş 0–11,5 · yükseliş 11,5–20,1 · kırılma 20,1–22,95 · drop 22,95–45,9 · ikinci kırılma 45,9–48,7 ·
// ikinci drop 48,7'den sona. 21 ölçü 60,17 saniyede biter.
export const FPS = 60;
export const VURUS = 0.7158;
export const FAZ = 0.044;
export const OLCU = 4 * VURUS;
/** n. ölçünün başı (mutlak sn) */
export const o = (n: number) => FAZ + n * OLCU;
/** n vuruşluk süre (sn) */
export const v = (n: number) => n * VURUS;
export const SURE_SN = o(21);
export const TOPLAM = Math.round(SURE_SN * FPS);

export const DROP1: [number, number] = [o(8), o(16)];
export const DROP2: [number, number] = [o(17), SURE_SN];

// Bas vuruşları (sn) ve gücü; ölçü başları en az 0,5. Analizden çıkarıldı, drop'lar elle güçlendirildi.
export const VURUSLAR: [number, number][] = [
  [0.04, 1.1], [1.11, 1.08], [2.9, 0.87], [3.98, 0.62], [5.17, 0.64], [5.77, 0.87], [6.84, 0.82], [8.63, 0.5], [10.43, 0.75],
  [11.15, 0.82], [11.49, 1.1], [12.57, 0.64], [12.92, 1.08], [13.29, 0.62], [13.64, 1.04], [14.35, 1.1], [15.07, 0.86],
  [15.79, 0.94], [16.51, 0.7], [17.22, 0.88], [18.66, 0.75], [19.37, 1.01], [19.74, 0.77], [20.09, 0.83], [22.95, 1.2],
  [24.02, 0.69], [25.81, 0.5], [26.89, 0.6], [28.33, 0.64], [28.68, 0.68], [29.74, 0.69], [30.48, 0.82], [31.2, 0.64],
  [31.54, 0.5], [34.05, 0.85], [34.4, 0.5], [36.55, 0.57], [37.27, 0.7], [37.57, 0.57], [38.35, 0.58], [38.68, 0.58],
  [39.79, 0.69], [40.13, 0.5], [41.22, 0.62], [41.92, 0.68], [42.64, 0.92], [42.99, 0.5], [44.06, 0.9], [45.5, 0.84],
  [45.86, 0.5], [46.39, 0.89], [46.93, 0.88], [47.46, 0.58], [48.0, 1.1], [48.36, 0.91], [48.72, 1.1], [49.8, 0.6],
  [50.16, 0.62], [51.22, 0.58], [51.58, 0.64], [52.65, 0.79], [53.38, 0.65], [54.1, 0.59], [54.44, 0.8], [56.96, 0.75],
  [57.31, 0.5], [58.39, 0.63], [60.17, 0.69],
];

/** Kare anındaki toplam vuruş etkisi (üstel sönümlü) */
export const etki = (t: number, sonum = 0.2) =>
  VURUSLAR.reduce((s, [at, guc]) => (t < at ? s : s + guc * Math.exp(-(t - at) / sonum)), 0);

/** Yalnızca büyük vuruşların (güç ≥ 0,85) kısa flaşı */
export const flas = (t: number) =>
  VURUSLAR.filter(([, g]) => g >= 0.85).reduce((m, [at, g]) => (t < at ? m : Math.max(m, g * Math.exp(-(t - at) / 0.08))), 0);

/** Drop'larda her vuruşta hafif nabız */
export const nabiz = (t: number) => {
  const icinde = (t >= DROP1[0] && t < DROP1[1]) || t >= DROP2[0];
  if (!icinde) return 0;
  const bas = t >= DROP2[0] ? DROP2[0] : DROP1[0];
  return 0.14 * Math.exp(-((t - bas) % VURUS) / 0.09);
};

export const aralik = (t: number, a: number, z: number) => t >= a && t < z;
