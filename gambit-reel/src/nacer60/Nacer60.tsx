import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from "remotion";
import {Kart} from "../nacer/Sahneler";
import {ADIYLA} from "../nacer/veri";
import {gurultu, kirp} from "../zaman";
import {Acilis, Ayrinti, Dusunme, Hiz, Kapanis, Kategoriler, Siralama, Sinav, Zirve} from "./Sahneler60";
import {aralik, etki, flas, FPS, nabiz, o, SURE_SN, TOPLAM} from "./zaman";

// Bir dakikalık kurgu, ölçü ölçü (1 ölçü ≈ 2,86 sn):
//  0–2  açılış (kürsü)          2–4  39 görev, 9 kategori, "kim kazandı?"
//  4–7  #6 knight, #5 pawn, #4 bishop (yükseliş)       7  zirvedeki üç taş (kırılma)
//  8–14 drop: #3 rook, #2 queen, #1 king; her birinin ardından dokuz kategorisi
// 14–16 kategori kazananları   16  otomatik düşünme (ikinci kırılma)   17  hız mı, akıl mı (ikinci drop)
// 18    genel sıralama         19–21 kapanış
type Sahne = {a: number; z: number; ciz: (t: number, e: number) => React.ReactNode};
const kart = (ad: string, n: number, isinlar = false): Sahne => ({a: o(n), z: o(n + 1),
  ciz: (t, e) => <Kart m={ADIYLA[ad]} t0={o(n)} t={t} e={e} saySn={1.1} isinlar={isinlar} />});
const ayrinti = (ad: string, n: number): Sahne => ({a: o(n), z: o(n + 1), ciz: (t) => <Ayrinti m={ADIYLA[ad]} t0={o(n)} t={t} />});

const SAHNELER: Sahne[] = [
  {a: 0, z: o(2), ciz: (t) => <Acilis t={t} />},
  {a: o(2), z: o(4), ciz: (t) => <Sinav t={t} />},
  kart("knight", 4), kart("pawn", 5), kart("bishop", 6),
  {a: o(7), z: o(8), ciz: (t) => <Zirve t={t} />},
  kart("rook", 8), ayrinti("rook", 9),
  kart("queen", 10), ayrinti("queen", 11),
  kart("king", 12, true), ayrinti("king", 13),
  {a: o(14), z: o(16), ciz: (t) => <Kategoriler t={t} t0={o(14)} />},
  {a: o(16), z: o(17), ciz: (t) => <Dusunme t={t} t0={o(16)} />},
  {a: o(17), z: o(18), ciz: (t) => <Hiz t={t} t0={o(17)} />},
  {a: o(18), z: o(19), ciz: (t) => <Siralama t={t} t0={o(18)} />},
  {a: o(19), z: SURE_SN + 1, ciz: (t) => <Kapanis t={t} t0={o(19)} />},
];

const SON = SURE_SN - 0.6; // son 0,6 sn: ses ve görüntü kararır

export const Nacer60: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ham = etki(t);
  const e = ham + nabiz(t);
  const sx = gurultu(f, 1) * e * 14, sy = gurultu(f, 2) * e * 14;
  const zoom = 1 + e * 0.03;
  const rot = gurultu(f, 3) * e * 0.4;
  const fl = flas(t);
  const karar = kirp((t - SON) / (SURE_SN - SON));
  return (
    <AbsoluteFill style={{background: "#060608", overflow: "hidden"}}>
      <Audio src={staticFile("nacer-60.wav")}
        volume={(fr) => 0.8 * interpolate(fr, [SON * FPS, TOPLAM], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zoom}) rotate(${rot}deg)`}}>
        {SAHNELER.filter((s) => aralik(t, s.a, s.z)).map((s) => <AbsoluteFill key={s.a}>{s.ciz(t, ham)}</AbsoluteFill>)}
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: "none",
        background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.78) 100%)"}} />
      <AbsoluteFill style={{pointerEvents: "none", background: "#fff", opacity: Math.min(0.55, fl * 0.45), mixBlendMode: "screen"}} />
      <AbsoluteFill style={{pointerEvents: "none", background: "#000", opacity: karar}} />
    </AbsoluteFill>
  );
};
