import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from "remotion";
import {gurultu, kirp} from "../zaman";
import {Final, Giris, Kartlar, Kategoriler, Kirilma} from "./Sahneler";
import {aralik, b, etki, flas, FPS, nabiz, o, S, SURE_SN, TOPLAM} from "./zaman";

// Geri sayım: altıncıdan dördüncüye yükselişte, ilk ikisi drop'ta. King, 19,48'deki bas vuruşunda gelir.
const SAYIM = [
  {ad: "knight", t0: o(4), hizli: true},
  {ad: "pawn", t0: o(4) + b(2), hizli: true},
  {ad: "bishop", t0: o(5)},
  {ad: "rook", t0: o(6)},
];
const ZIRVE = [
  {ad: "queen", t0: o(8)},
  {ad: "king", t0: 19.48, isinlar: true},
];

// Şarkının ilk 30 saniyesi (public/nacer-30.wav); son 0,4 saniyede ses ve görüntü kararır
const SON = SURE_SN - 0.4;

export const Nacer: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const e = etki(t) + nabiz(t);
  const sx = gurultu(f, 1) * e * 16, sy = gurultu(f, 2) * e * 16;
  const zoom = 1 + e * 0.035;
  const rot = gurultu(f, 3) * e * 0.5;
  const fl = flas(t);
  const karar = kirp((t - SON) / (SURE_SN - SON));
  return (
    <AbsoluteFill style={{background: "#060608", overflow: "hidden"}}>
      <Audio src={staticFile("nacer-30.wav")}
        volume={(fr) => 0.8 * interpolate(fr, [SON * FPS, TOPLAM], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zoom}) rotate(${rot}deg)`}}>
        {aralik(t, S.giris) && <Giris t={t} />}
        {aralik(t, S.sayim) && <Kartlar t={t} liste={SAYIM} />}
        {aralik(t, S.kirilma) && <Kirilma t={t} />}
        {aralik(t, S.zirve) && <Kartlar t={t} liste={ZIRVE} />}
        {aralik(t, S.kategori) && <Kategoriler t={t} />}
        {t >= S.final[0] && <Final t={t} />}
      </AbsoluteFill>
      {/* kenar kararması */}
      <AbsoluteFill style={{pointerEvents: "none",
        background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.78) 100%)"}} />
      {/* büyük vuruşlarda kısa beyaz flaş */}
      <AbsoluteFill style={{pointerEvents: "none", background: "#fff", opacity: Math.min(0.6, fl * 0.5), mixBlendMode: "screen"}} />
      <AbsoluteFill style={{pointerEvents: "none", background: "#000", opacity: karar}} />
    </AbsoluteFill>
  );
};
