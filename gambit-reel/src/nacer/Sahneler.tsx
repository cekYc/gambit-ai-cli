import {useThree} from "@react-three/fiber";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, spring, useCurrentFrame} from "remotion";
import {Tas} from "../Taslar";
import {kirp} from "../zaman";
import {ADIYLA, KAZANANLAR, Model, MODELLER, SIRADA, virgul} from "./veri";
import {b, etki, FPS, o, S, VURUS} from "./zaman";

// Yazı aileleri: başlıklar Bahnschrift'in dar kesimi, ayrıntılar Consolas (gambit-cli'nin terminal yüzü), taşlar Segoe UI Symbol
export const BASLIK: React.CSSProperties = {
  fontFamily: "Bahnschrift, 'Arial Narrow', Arial, sans-serif",
  fontVariationSettings: "'wdth' 75, 'wght' 700",
  fontWeight: 700,
};
export const MONO = "Consolas, 'Cascadia Mono', monospace";
export const GLIF = "'Segoe UI Symbol', 'Noto Sans Symbols 2', serif";
export const SOLUK = "rgba(244,244,245,0.55)";

export type Yay = {damping?: number; stiffness?: number; mass?: number};
/** t saniye önce başlamış bir yay (spring); başlamadıysa 0 */
export const yay = (dt: number, config: Yay = {damping: 13, stiffness: 240}) => spring({frame: dt * FPS, fps: FPS, config});
export const disari = (x: number) => 1 - Math.pow(1 - kirp(x), 3);

export const Bak: React.FC<{p: [number, number, number]; h: [number, number, number]}> = ({p, h}) => {
  const {camera} = useThree();
  camera.position.set(...p);
  camera.lookAt(...h);
  return null;
};

export const Zemin: React.FC<{renk?: string; guc?: number; y?: number}> = ({renk = "#000000", guc = 0, y = 0}) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[40, 40]} />
    <meshStandardMaterial color="#09090c" metalness={0.7} roughness={0.32} emissive={renk} emissiveIntensity={guc} />
  </mesh>
);

// ---------------------------------------------------------------- giriş: altı taş kürsüde sırayla yanar
// Kürsü: önde knight, pawn (en kısası ortada), bishop; ortada rook ve queen; en arkada ve en yüksekte king
const GIRIS_SIRA = ["pawn", "knight", "bishop", "rook", "queen", "king"];
const GIRIS_AN = [0.82, 2.19, 2.84, 4.39, 5.21, 6.33];
const KURSU: [number, number, number][] = [[0, 1.6, 0.05], [-2.0, 1.6, 0.05], [2.0, 1.6, 0.05], [-1.05, 0, 0.4], [1.05, 0, 0.4],
  [0, -1.6, 0.85]]; // x, z, basamak yüksekliği
const GIRIS_SATIR = [{at: 0, metin: "6 YEREL MODEL"}, {at: o(1), metin: "39 GÖREV"}, {at: o(2), metin: "SIFIR İNTERNET"}];

export const Giris: React.FC<{t: number}> = ({t}) => {
  const e = etki(t);
  const p = t / S.giris[1];
  const soru = yay(t - o(3), {damping: 11, stiffness: 200});
  const cik = kirp((t - o(3)) / 0.1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{top: 640, height: 1180}}>
        <ThreeCanvas width={1080} height={1180} camera={{fov: 44, position: [0, 3.4, 10.4]}}>
          <Bak p={[Math.sin(t * 0.35) * 0.5, 3.5 - 0.4 * p, 10.6 - 0.9 * p]} h={[0, 1.1, 0]} />
          <ambientLight intensity={0.14} />
          <directionalLight position={[0, 8, 5]} intensity={0.55} />
          <Zemin />
          {GIRIS_SIRA.map((ad, i) => {
            const m = ADIYLA[ad];
            const [x, z, h] = KURSU[i];
            const a = yay(t - GIRIS_AN[i], {damping: 12, stiffness: 200});
            return (
              <group key={ad} position={[x, 0, z]}>
                <mesh position={[0, h / 2, 0]}>
                  <cylinderGeometry args={[0.62, 0.66, h, 48]} />
                  <meshStandardMaterial color="#0d0d12" metalness={0.6} roughness={0.35} emissive={m.renk}
                    emissiveIntensity={a * (0.12 + e * 0.3)} />
                </mesh>
                <group position={[0, h, 0]} scale={1.35 + a * 0.08} rotation={[0, (t - GIRIS_AN[i]) * 0.6 * kirp(a), 0]}>
                  <Tas tur={m.tur} beyaz isik={m.renk} isikGucu={a * (0.35 + e * 0.5)} />
                </group>
                <pointLight position={[0, h + 1.6, 1.4]} intensity={a * (8 + e * 18)} distance={5} color={m.renk} />
              </group>
            );
          })}
        </ThreeCanvas>
      </AbsoluteFill>

      <div style={{position: "absolute", top: 250, width: "100%", display: "flex", flexDirection: "column", alignItems: "center",
        gap: 6, opacity: 1 - cik}}>
        {GIRIS_SATIR.map((s) => {
          const g = yay(t - s.at, {damping: 12, stiffness: 260});
          return (
            <div key={s.metin} style={{...BASLIK, fontSize: 132, lineHeight: 1.02, color: "#f4f4f5", letterSpacing: 2,
              opacity: kirp(g * 2), transform: `scale(${1.5 - 0.5 * g})`}}>{s.metin}</div>
          );
        })}
      </div>
      {t >= o(3) && (
        <div style={{position: "absolute", top: 330, width: "100%", textAlign: "center", opacity: kirp(soru * 2),
          transform: `scale(${(1.6 - 0.6 * soru) * (1 + e * 0.04)})`}}>
          <div style={{...BASLIK, fontSize: 210, lineHeight: 1, color: "#f4f4f5", letterSpacing: 3}}>KİM</div>
          <div style={{...BASLIK, fontSize: 210, lineHeight: 1, color: "#f4f4f5", letterSpacing: 3}}>KAZANDI?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sıra kartı: bir taş, adı, puanı
// e: dışarıdan verilen vuruş etkisi (başka bir şarkı ızgarası için), saySn: puanın sayılma süresi
export const Kart: React.FC<{m: Model; t0: number; t: number; hizli?: boolean; isinlar?: boolean; e?: number; saySn?: number}> = (
  {m, t0, t, hizli, isinlar, e: eDis, saySn}) => {
  const f = useCurrentFrame();
  const d = t - t0;
  const g = yay(d);
  const e = eDis ?? etki(t);
  const say = disari(d / (saySn ?? (hizli ? 0.45 : 0.9)));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, ${m.renk}2e 0%, transparent 52%)`}}>
      {isinlar && (
        <AbsoluteFill style={{opacity: 0.9 * g,
          background: `repeating-conic-gradient(from ${f * 0.35}deg at 50% 30%, ${m.renk}30 0deg 5deg, transparent 5deg 15deg)`,
          WebkitMaskImage: "radial-gradient(circle at 50% 30%, #000 0%, transparent 62%)"}} />
      )}
      {/* arkada dev sıra numarası */}
      <div style={{...BASLIK, position: "absolute", top: 90, left: 30, fontSize: 600, lineHeight: 1, color: "transparent",
        WebkitTextStroke: `5px ${m.renk}`, opacity: 0.32 * g, transform: `translateX(${(1 - g) * -180}px)`}}>#{m.sira}</div>

      <AbsoluteFill style={{top: 190, height: 800}}>
        <ThreeCanvas width={1080} height={800} camera={{fov: 30, position: [0, 1.3, 8]}}>
          <Bak p={[Math.sin(d * 0.8) * 0.5, 1.25, 8 - disari(d / 2) * 0.7]} h={[0, 0.25, 0]} />
          <ambientLight intensity={0.25} />
          <directionalLight position={[2, 6, 5]} intensity={1.3} />
          <pointLight position={[-2.3, 1.6, 2]} intensity={26 + e * 70} color={m.renk} />
          <pointLight position={[2.4, 2.4, -1.6]} intensity={34} color={m.renk2} />
          <group position={[0, -1.38 + (1 - g) * 3, 0]} rotation={[0, d * 0.9 + (1 - g) * 2.5, 0]} scale={2.1 * (1 + e * 0.03)}>
            <Tas tur={m.tur} beyaz isik={m.renk} isikGucu={0.22 + e * 0.6} />
          </group>
          <mesh position={[0, -1.42, 0]}>
            <cylinderGeometry args={[1.45, 1.45, 0.06, 64]} />
            <meshStandardMaterial color="#0a0a0e" metalness={0.6} roughness={0.3} emissive={m.renk}
              emissiveIntensity={0.18 + e * 0.45} />
          </mesh>
        </ThreeCanvas>
      </AbsoluteFill>

      <div style={{position: "absolute", top: 965, width: "100%", textAlign: "center"}}>
        <div style={{...BASLIK, fontSize: 200, lineHeight: 1, color: "#f4f4f5", letterSpacing: 6,
          transform: `scale(${1.3 - 0.3 * g})`, textShadow: `0 0 50px ${m.renk}88`}}>{m.ad.toUpperCase()}</div>
      </div>
      <div style={{position: "absolute", top: 1165, width: "100%", display: "flex", justifyContent: "center", alignItems: "baseline",
        gap: 14}}>
        <div style={{...BASLIK, fontSize: 250, lineHeight: 1, color: m.renk, fontVariantNumeric: "tabular-nums",
          textShadow: `0 0 40px ${m.renk}66`, transform: `scale(${1 + e * 0.05})`}}>{virgul(m.genel * say)}</div>
        <div style={{...BASLIK, fontSize: 64, color: SOLUK}}>/100</div>
      </div>
      <div style={{position: "absolute", top: 1440, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 32,
        color: SOLUK, opacity: kirp((d - 0.15) / 0.2)}}>
        {m.mod} · {m.hiz} tok/s
      </div>
      <div style={{position: "absolute", top: 1500, width: "100%", display: "flex", justifyContent: "center",
        opacity: kirp((d - 0.25) / 0.15), transform: `translateY(${(1 - kirp((d - 0.25) / 0.15)) * 20}px)`}}>
        <div style={{...BASLIK, fontSize: 46, letterSpacing: 4, color: "#0b0b0e", background: m.renk, padding: "6px 22px",
          borderRadius: 4}}>{m.etiket}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Sıradaki kartı seçer: t0'ı geçmiş son kart görünür */
export const Kartlar: React.FC<{t: number; liste: {ad: string; t0: number; hizli?: boolean; isinlar?: boolean}[]}> = ({t, liste}) => {
  const k = [...liste].reverse().find((x) => t >= x.t0);
  return k ? <Kart key={k.ad} m={ADIYLA[k.ad]} t0={k.t0} t={t} hizli={k.hizli} isinlar={k.isinlar} /> : null;
};

// ---------------------------------------------------------------- kırılma: zirvedeki iki taş karşı karşıya
export const Kirilma: React.FC<{t: number}> = ({t}) => {
  const [a, z] = S.kirilma;
  const d = t - a;
  const p = kirp(d / (z - a));
  const e = etki(t, 0.22);
  const rook = SIRADA(2), king = SIRADA(1); // zirvedeki iki taş
  const g1 = yay(d, {damping: 14, stiffness: 160});
  const g2 = yay(t - 16.47, {damping: 12, stiffness: 220});
  const kapan = kirp((t - 17.29) / 0.28);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{top: 380, height: 1100}}>
        <ThreeCanvas width={1080} height={1100} camera={{fov: 34, position: [0, 1.2, 9]}}>
          <Bak p={[0, 1.1 + p * 0.2, 9.6 - p * 1.5]} h={[0, 0.75, 0]} />
          <ambientLight intensity={0.05} />
          <pointLight position={[-2.6, 2.6, -1.8]} intensity={45 * (0.5 + e * 1.6)} color={rook.renk} />
          <pointLight position={[2.6, 2.6, -1.8]} intensity={45 * (0.5 + e * 1.6)} color={king.renk} />
          <pointLight position={[0, 4, 3]} intensity={4} color="#ffffff" />
          <Zemin y={-0.25} />
          <group position={[-1.5, -0.25, 0]} rotation={[0, 0.7, 0]} scale={1.85}>
            <Tas tur={rook.tur} beyaz={false} isik={rook.renk} isikGucu={0.05 + e * 0.15} />
          </group>
          <group position={[1.5, -0.25, 0]} rotation={[0, -0.7, 0]} scale={1.85}>
            <Tas tur="k" beyaz={false} isik={king.renk} isikGucu={0.05 + e * 0.15} />
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <div style={{...BASLIK, position: "absolute", top: 230, width: "100%", textAlign: "center", fontSize: 116, color: "#f4f4f5",
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(g1 * 2), transform: `scale(${1.15 - 0.15 * g1})`}}>
        ZİRVEDE İKİ TAŞ</div>
      <div style={{position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "space-around",
        padding: "0 120px", opacity: kirp(g1 * 2)}}>
        {[rook, king].map((m) => (
          <div key={m.ad} style={{...BASLIK, fontSize: 64, letterSpacing: 6, color: m.renk}}>
            <span style={{fontFamily: GLIF}}>{m.glif}</span> {m.ad.toUpperCase()}</div>
        ))}
      </div>
      {t >= 16.47 && (
        <div style={{position: "absolute", top: 1420, width: "100%", textAlign: "center", whiteSpace: "nowrap",
          opacity: kirp(g2 * 2), transform: `scale(${1.15 - 0.15 * g2})`}}>
          <div style={{...BASLIK, fontSize: 120, color: "#f4f4f5", letterSpacing: 3}}>
            ARADA {virgul(king.genel - rook.genel)} PUAN</div>
        </div>
      )}
      <AbsoluteFill style={{background: "#000", opacity: kapan * 0.92}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- kategori kazananları: 3×3 karo, her vuruşta biri döner
const KARO_AN = KAZANANLAR.map((_, i) => S.kategori[0] + (i < 8 ? b(i) : b(7.5)));

export const Kategoriler: React.FC<{t: number}> = ({t}) => {
  const t0 = S.kategori[0];
  const e = etki(t);
  const bas = yay(t - t0);
  const sayac = new Map<string, number>();
  KAZANANLAR.forEach((k, i) => {
    if (t >= KARO_AN[i]) for (const m of k.taslar) sayac.set(m.ad, (sayac.get(m.ad) ?? 0) + 1);
  });
  const tablo = MODELLER.filter((m) => sayac.has(m.ad));
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 45%, #1a1a22 0%, transparent 60%)"}}>
      <div style={{...BASLIK, position: "absolute", top: 220, width: "100%", textAlign: "center", fontSize: 78, color: "#f4f4f5",
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(bas * 2), transform: `scale(${1.3 - 0.3 * bas})`}}>
        KATEGORİ KAZANANLARI</div>
      <div style={{position: "absolute", top: 340, left: 70, width: 940, display: "grid", gridTemplateColumns: "repeat(3, 300px)",
        gap: 20, perspective: 1000}}>
        {KAZANANLAR.map((k, i) => {
          const g = yay(t - KARO_AN[i], {damping: 14, stiffness: 230});
          const cok = k.taslar.length;
          const boy = cok === 1 ? 138 : cok === 2 ? 100 : 78;
          return (
            <div key={k.ad} style={{height: 320, background: "#111116", border: `2px solid ${k.taslar[0].renk}${g > 0 ? "aa" : "00"}`,
              borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between",
              padding: "18px 10px 14px", boxSizing: "border-box", opacity: kirp(g * 3),
              transform: `rotateX(${(1 - g) * 90}deg)`, boxShadow: `0 0 ${30 + e * 40}px ${k.taslar[0].renk}33`}}>
              <div style={{...BASLIK, fontSize: 32, letterSpacing: 1, whiteSpace: "nowrap", color: SOLUK}}>
                {k.ad.toLocaleUpperCase("tr")}</div>
              <div style={{display: "flex", gap: 4, fontFamily: GLIF, fontSize: boy, lineHeight: 1,
                transform: `scale(${1 + e * 0.06})`}}>
                {k.taslar.map((m) => <span key={m.ad} style={{color: m.renk, textShadow: `0 0 26px ${m.renk}99`}}>{m.glif}</span>)}
              </div>
              <div style={{fontFamily: MONO, fontSize: 22, color: SOLUK, letterSpacing: 1}}>
                {k.taslar.map((m) => m.ad.toUpperCase()).join(" · ")}</div>
              <div style={{...BASLIK, fontSize: 60, lineHeight: 1, color: "#f4f4f5"}}>{k.puan}</div>
            </div>
          );
        })}
      </div>
      {/* canlı sayaç: kim kaç kategoride birinci */}
      <div style={{position: "absolute", top: 1415, width: "100%", display: "flex", justifyContent: "center", gap: 70}}>
        {tablo.map((m) => (
          <div key={m.ad} style={{display: "flex", alignItems: "center", gap: 14}}>
            <span style={{fontFamily: GLIF, fontSize: 84, color: m.renk, textShadow: `0 0 24px ${m.renk}88`}}>{m.glif}</span>
            <span style={{...BASLIK, fontSize: 96, color: "#f4f4f5", fontVariantNumeric: "tabular-nums"}}>{sayac.get(m.ad)}</span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- final: genel sıralama ve logo
const LOGO_AN = 28.27;

export const Final: React.FC<{t: number}> = ({t}) => {
  const t0 = S.final[0];
  const e = etki(t);
  const lg = yay(t - LOGO_AN, {damping: 11, stiffness: 190});
  const slogan = yay(t - (LOGO_AN + b(1)), {damping: 12, stiffness: 220});
  const sirali = [...MODELLER].sort((x, y) => x.sira - y.sira);
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 20%, #d7af0022 0%, transparent 45%)"}}>
      {t >= LOGO_AN && (
        <div style={{position: "absolute", top: 150, width: "100%", textAlign: "center", opacity: kirp(lg * 2),
          transform: `scale(${(1.7 - 0.7 * lg) * (1 + e * 0.03)})`}}>
          <div style={{...BASLIK, fontSize: 230, lineHeight: 1, color: "#f4f4f5", letterSpacing: 18,
            textShadow: "0 0 60px #d7af0066"}}>GAMBIT</div>
        </div>
      )}
      <div style={{...BASLIK, position: "absolute", top: 440, width: "100%", textAlign: "center", fontSize: 44, letterSpacing: 10,
        color: SOLUK}}>GENEL SIRALAMA</div>
      <div style={{position: "absolute", top: 520, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 18}}>
        {sirali.map((m, i) => {
          const at = t0 + (sirali.length - 1 - i) * (VURUS / 2);
          const g = yay(t - at, {damping: 13, stiffness: 240});
          const dol = disari((t - at) / 0.55);
          const ilk = m.sira === 1;
          return (
            <div key={m.ad} style={{display: "flex", alignItems: "center", height: 122, padding: "0 18px", borderRadius: 10,
              background: ilk ? `${m.renk}1f` : "transparent", border: ilk ? `2px solid ${m.renk}88` : "2px solid transparent",
              opacity: kirp(g * 2), transform: `translateX(${(1 - g) * 120}px)`}}>
              <div style={{...BASLIK, width: 54, fontSize: 56, color: SOLUK}}>{m.sira}</div>
              <div style={{fontFamily: GLIF, width: 96, fontSize: 84, lineHeight: 1, color: m.renk, textAlign: "center",
                textShadow: `0 0 20px ${m.renk}88`}}>{m.glif}</div>
              <div style={{...BASLIK, width: 250, fontSize: 60, color: "#f4f4f5", letterSpacing: 2, paddingLeft: 12,
                whiteSpace: "nowrap"}}>{m.ad.toUpperCase()}</div>
              <div style={{flex: 1, height: 22, background: "rgba(255,255,255,0.08)", borderRadius: 11, overflow: "hidden"}}>
                <div style={{width: `${m.genel * dol}%`, height: "100%", background: m.renk, borderRadius: 11}} />
              </div>
              <div style={{...BASLIK, width: 150, textAlign: "right", fontSize: 70, color: m.renk,
                fontVariantNumeric: "tabular-nums"}}>{virgul(m.genel * dol)}</div>
            </div>
          );
        })}
      </div>
      {t >= LOGO_AN + b(1) && (
        <div style={{...BASLIK, position: "absolute", top: 1400, width: "100%", textAlign: "center", fontSize: 104,
          letterSpacing: 6, color: "#f4f4f5", opacity: kirp(slogan * 2), transform: `scale(${1.3 - 0.3 * slogan})`}}>
          TAHTA SENİN.</div>
      )}
      <div style={{position: "absolute", top: 1530, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 26,
        color: SOLUK, opacity: kirp(lg * 2)}}>
        gambit bench v2 · 39 görev · zorluk ağırlıklı · her taşın en iyi modu</div>
    </AbsoluteFill>
  );
};
