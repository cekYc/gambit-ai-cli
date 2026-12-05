import type {Tur} from "../Taslar";

// Panodaki güvenilir skorlar (benchmark/v2/inceleme_duzeltilmis.py YAPILANDIRMA eşlemesi), her taşın en iyi düşünme modu.
// Gambit Bench v2: 39 görev, zorluk ağırlıklı. 20 Kasım 2026'da results*.jsonl dosyalarından yeniden hesaplandı.
// Videoda gerçek model adları yazılmaz. Rook ile queen yer değiştirdi: queen artık 84,8 alan model (eski rook),
// rook 82,9 alan model (eski queen). Renk ve taş adı izler, puan ve hız modeli izler.
// Renkler ai-cli/ai.py PIECES ile aynı; hızlar ai-cli/README.md'den.
export const KATEGORILER = ["Kod yazma", "Hata ayıklama", "Kod okuma", "SQL", "Terminal", "Ajan", "Mantık", "Talimat",
  "Kod inceleme"] as const;
export const GOREV_SAYISI = [7, 4, 6, 5, 4, 5, 3, 3, 2];

export type Model = {
  ad: string;
  tur: Tur;
  glif: string;
  renk: string;
  renk2: string;
  mod: string;
  hiz: string;
  hizSayi: number; // tok/s, grafik için
  genel: number;
  kapali?: number; // düşünme kapalı genel puan (ölçüldüyse)
  kategoriler: number[];
  tam: number; // tam puan alınan görev sayısı
  sira: number;
  etiket: string;
};

// U+FE0E: glifler emoji olarak değil metin olarak çizilsin
const G = (c: string) => c + "︎";

export const MODELLER: Model[] = [
  {ad: "king", tur: "k", glif: G("♚"), renk: "#d7af00", renk2: "#d75f00", mod: "otomatik düşünme", hiz: "~2,5", hizSayi: 2.5,
    genel: 89.1, kapali: 84.3, kategoriler: [81, 91, 97, 79, 100, 87, 96, 100, 78], tam: 26, sira: 1,
    etiket: "EN YAVAŞI. EN İYİSİ."},
  {ad: "queen", tur: "q", glif: G("♛"), renk: "#af5fd7", renk2: "#5f87d7", mod: "otomatik düşünme", hiz: "~13", hizSayi: 13,
    genel: 84.8, kapali: 79.0, kategoriler: [70, 90, 81, 100, 100, 76, 100, 78, 75], tam: 19, sira: 2,
    etiket: "SQL'DE 100"},
  {ad: "rook", tur: "r", glif: G("♜"), renk: "#d78700", renk2: "#d75f5f", mod: "otomatik düşünme", hiz: "~17", hizSayi: 17,
    genel: 82.9, kapali: 79.5, kategoriler: [80, 81, 77, 75, 100, 71, 100, 97, 90], tam: 15, sira: 3,
    etiket: "KOD İNCELEMEDE ZİRVE"},
  {ad: "bishop", tur: "b", glif: G("♝"), renk: "#5faf5f", renk2: "#00afaf", mod: "otomatik düşünme", hiz: "~40", hizSayi: 40,
    genel: 58.0, kapali: 57.3, kategoriler: [23, 86, 55, 36, 94, 51, 85, 98, 58], tam: 10, sira: 4,
    etiket: "TALİMATTA 98"},
  {ad: "pawn", tur: "p", glif: G("♟"), renk: "#87afaf", renk2: "#5f8787", mod: "düşünme kapalı", hiz: "~100", hizSayi: 100,
    genel: 9.5, kategoriler: [6, 2, 9, 0, 0, 10, 23, 45, 21], tam: 0, sira: 5,
    etiket: "EN HIZLISI"},
  {ad: "knight", tur: "n", glif: G("♞"), renk: "#00afd7", renk2: "#5f5fd7", mod: "hep düşünür", hiz: "~50", hizSayi: 50,
    genel: 5.1, kategoriler: [0, 0, 0, 0, 0, 2, 8, 61, 10], tam: 0, sira: 6,
    etiket: "ARAÇSIZ · YALNIZ MANTIK"},
];

export const ADIYLA = Object.fromEntries(MODELLER.map((m) => [m.ad, m])) as Record<string, Model>;
/** Sıraya göre (1 = birinci) */
export const SIRADA = (n: number) => MODELLER.find((m) => m.sira === n)!;

/** Her kategorinin kazananı (eşitlikte hepsi) ve puanı */
export const KAZANANLAR = KATEGORILER.map((ad, k) => {
  const en = Math.max(...MODELLER.map((m) => m.kategoriler[k]));
  return {ad, puan: en, taslar: MODELLER.filter((m) => m.kategoriler[k] === en)};
});

export const virgul = (x: number, basamak = 1) => x.toFixed(basamak).replace(".", ",");
