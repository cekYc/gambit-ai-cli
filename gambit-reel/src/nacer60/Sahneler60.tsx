import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill} from "remotion";
import {BASLIK, Bak, disari, GLIF, MONO, SOLUK, yay, Zemin} from "../nacer/Sahneler";
import {GOREV_SAYISI, KATEGORILER, KAZANANLAR, Model, MODELLER, SIRADA, virgul} from "../nacer/veri";
import {Tas} from "../Taslar";
import {kirp} from "../zaman";
import {etki, o, v} from "./zaman";

const BEYAZ = "#f4f4f5";

// ---------------------------------------------------------------- kürsü: önde knight, pawn, bishop; ortada rook, queen; arkada king
const KURSU: Record<string, [number, number, number]> = {
  pawn: [0, 1.6, 0.05], knight: [-2.0, 1.6, 0.05], bishop: [2.0, 1.6, 0.05], rook: [-1.05, 0, 0.4], queen: [1.05, 0, 0.4],
  king: [0, -1.6, 0.85],
};

const Kursu: React.FC<{t: number; yanma: (ad: string) => number; kamera: [number, number, number]; don?: number}> = (
  {t, yanma, kamera, don = 0.6}) => {
  const e = etki(t);
  return (
    <ThreeCanvas width={1080} height={1180} camera={{fov: 44, position: kamera}}>
      <Bak p={kamera} h={[0, 1.1, 0]} />
      <ambientLight intensity={0.14} />
      <directionalLight position={[0, 8, 5]} intensity={0.55} />
      <Zemin />
      {MODELLER.map((m) => {
        const [x, z, h] = KURSU[m.ad];
        const a = yanma(m.ad);
        return (
          <group key={m.ad} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}>
              <cylinderGeometry args={[0.62, 0.66, h, 48]} />
              <meshStandardMaterial color="#0d0d12" metalness={0.6} roughness={0.35} emissive={m.renk}
                emissiveIntensity={a * (0.12 + e * 0.3)} />
            </mesh>
            <group position={[0, h, 0]} scale={1.35 + a * 0.08} rotation={[0, t * don * kirp(a) + x, 0]}>
              <Tas tur={m.tur} beyaz isik={m.renk} isikGucu={a * (0.35 + e * 0.5)} />
            </group>
            <pointLight position={[0, h + 1.6, 1.4]} intensity={a * (8 + e * 18)} distance={5} color={m.renk} />
          </group>
        );
      })}
    </ThreeCanvas>
  );
};

const Satir: React.FC<{at: number; t: number; boy: number; children: React.ReactNode; renk?: string}> = ({at, t, boy, children, renk}) => {
  const g = yay(t - at, {damping: 12, stiffness: 240});
  return (
    <div style={{...BASLIK, fontSize: boy, lineHeight: 1.04, color: renk ?? BEYAZ, letterSpacing: 2, whiteSpace: "nowrap",
      opacity: kirp(g * 2), transform: `scale(${1.2 - 0.2 * g})`}}>{children}</div>
  );
};

// ---------------------------------------------------------------- 1. açılış: taşlar kürsüde sırayla yanar
const YANMA: Record<string, number> = {pawn: 1.11, knight: 1.83, bishop: 2.9, rook: 3.98, queen: 4.7, king: 5.17};

export const Acilis: React.FC<{t: number}> = ({t}) => {
  const p = kirp(t / o(2));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{top: 640, height: 1180}}>
        <Kursu t={t} yanma={(ad) => yay(t - YANMA[ad], {damping: 12, stiffness: 200})}
          kamera={[Math.sin(t * 0.3) * 0.5, 3.6 - 0.4 * p, 11.2 - 1.2 * p]} />
      </AbsoluteFill>
      <div style={{position: "absolute", top: 260, width: "100%", display: "flex", flexDirection: "column", alignItems: "center",
        gap: 8}}>
        <Satir at={0.04} t={t} boy={140}>6 YEREL MODEL</Satir>
        <Satir at={o(1)} t={t} boy={140}>SIFIR İNTERNET</Satir>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. sınav: 39 görev, 9 kategori; sonra "kim kazandı?"
export const Sinav: React.FC<{t: number}> = ({t}) => {
  const t0 = o(2);
  const soruAn = o(3) + v(2);
  const cik = kirp((t - soruAn) / 0.15);
  const soru = yay(t - soruAn, {damping: 11, stiffness: 200});
  const e = etki(t);
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 25%, #1a1a24 0%, transparent 55%)"}}>
      <div style={{position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center",
        opacity: 1 - cik}}>
        <Satir at={t0} t={t} boy={190}>39 GÖREV</Satir>
        <Satir at={t0 + v(1.5)} t={t} boy={92} renk={SOLUK}>9 KATEGORİ</Satir>
      </div>
      <div style={{position: "absolute", top: 560, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 10,
        opacity: 1 - cik}}>
        {KATEGORILER.map((ad, i) => {
          const g = yay(t - (t0 + v(2) + i * 0.33), {damping: 14, stiffness: 260});
          return (
            <div key={ad} style={{display: "flex", alignItems: "baseline", gap: 16, height: 76, opacity: kirp(g * 2),
              transform: `translateX(${(1 - g) * -80}px)`}}>
              <div style={{...BASLIK, fontSize: 60, color: BEYAZ, whiteSpace: "nowrap"}}>{ad.toLocaleUpperCase("tr")}</div>
              <div style={{flex: 1, borderBottom: "3px dotted rgba(244,244,245,0.25)", transform: "translateY(-12px)"}} />
              <div style={{fontFamily: MONO, fontSize: 40, color: SOLUK}}>{GOREV_SAYISI[i]} görev</div>
            </div>
          );
        })}
      </div>
      {t >= soruAn && (
        <div style={{position: "absolute", top: 640, width: "100%", textAlign: "center", opacity: kirp(soru * 2),
          transform: `scale(${(1.6 - 0.6 * soru) * (1 + e * 0.04)})`}}>
          <div style={{...BASLIK, fontSize: 240, lineHeight: 1, color: BEYAZ, letterSpacing: 3}}>KİM</div>
          <div style={{...BASLIK, fontSize: 240, lineHeight: 1, color: BEYAZ, letterSpacing: 3}}>KAZANDI?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. kırılma: zirvedeki üç taş
export const Zirve: React.FC<{t: number}> = ({t}) => {
  const a = o(7), z = o(8);
  const d = t - a;
  const p = kirp(d / (z - a));
  const e = etki(t, 0.26);
  const ilk = [SIRADA(3), SIRADA(1), SIRADA(2)]; // solda üçüncü, ortada birinci, sağda ikinci
  const yer: [number, number][] = [[-2.1, 0.4], [0, -1.0], [2.1, 0.4]];
  const g1 = yay(d, {damping: 14, stiffness: 160});
  const g2 = yay(t - (a + v(2)), {damping: 12, stiffness: 220});
  const kapan = kirp((t - (z - 0.4)) / 0.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{top: 400, height: 1080}}>
        <ThreeCanvas width={1080} height={1080} camera={{fov: 36, position: [0, 1.4, 10]}}>
          <Bak p={[Math.sin(d * 0.4) * 0.4, 1.5 + p * 0.2, 10.4 - p * 1.4]} h={[0, 0.9, 0]} />
          <ambientLight intensity={0.05} />
          <pointLight position={[0, 4, 3]} intensity={4} color="#ffffff" />
          <Zemin y={-0.25} />
          {ilk.map((m, i) => (
            <group key={m.ad}>
              <group position={[yer[i][0], -0.25, yer[i][1]]} rotation={[0, -yer[i][0] * 0.3, 0]} scale={i === 1 ? 2.0 : 1.75}>
                <Tas tur={m.tur} beyaz={false} isik={m.renk} isikGucu={0.05 + e * 0.15} />
              </group>
              <pointLight position={[yer[i][0] * 1.3, 2.8, yer[i][1] - 1.8]} intensity={40 * (0.5 + e * 1.5)} color={m.renk} />
            </group>
          ))}
        </ThreeCanvas>
      </AbsoluteFill>
      <div style={{...BASLIK, position: "absolute", top: 230, width: "100%", textAlign: "center", fontSize: 128, color: BEYAZ,
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(g1 * 2), transform: `scale(${1.15 - 0.15 * g1})`}}>
        ZİRVEDE ÜÇ TAŞ</div>
      <div style={{position: "absolute", top: 1300, left: 60, right: 60, display: "flex", justifyContent: "space-between",
        opacity: kirp(g1 * 2)}}>
        {ilk.map((m) => (
          <div key={m.ad} style={{...BASLIK, fontSize: 56, letterSpacing: 5, color: m.renk, width: 300, textAlign: "center"}}>
            <span style={{fontFamily: GLIF}}>{m.glif}</span> {m.ad.toUpperCase()}</div>
        ))}
      </div>
      {t >= a + v(2) && (
        <div style={{...BASLIK, position: "absolute", top: 1420, width: "100%", textAlign: "center", fontSize: 120, color: BEYAZ,
          letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(g2 * 2), transform: `scale(${1.15 - 0.15 * g2})`}}>
          ARADA {virgul(SIRADA(1).genel - SIRADA(3).genel)} PUAN</div>
      )}
      <AbsoluteFill style={{background: "#000", opacity: kapan * 0.92}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. ayrıntı: bir taşın dokuz kategorisi
export const Ayrinti: React.FC<{m: Model; t0: number; t: number}> = ({m, t0, t}) => {
  const d = t - t0;
  const e = etki(t);
  const bas = yay(d, {damping: 13, stiffness: 220});
  const alt = yay(d - 1.95, {damping: 12, stiffness: 220});
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 80% 15%, ${m.renk}26 0%, transparent 50%)`}}>
      {/* sağ üstte dev, soluk taş */}
      <div style={{position: "absolute", top: 40, right: -40, fontFamily: GLIF, fontSize: 560, lineHeight: 1, color: m.renk,
        opacity: 0.12 + 0.05 * e, transform: `rotate(${(1 - bas) * 12}deg)`}}>{m.glif}</div>
      <div style={{position: "absolute", top: 200, left: 80, display: "flex", alignItems: "center", gap: 26, opacity: kirp(bas * 2),
        transform: `translateX(${(1 - bas) * -100}px)`}}>
        <span style={{fontFamily: GLIF, fontSize: 150, lineHeight: 1, color: m.renk, textShadow: `0 0 30px ${m.renk}88`}}>{m.glif}</span>
        <div>
          <div style={{...BASLIK, fontSize: 120, lineHeight: 1, color: BEYAZ, letterSpacing: 4}}>{m.ad.toUpperCase()}</div>
          <div style={{fontFamily: MONO, fontSize: 32, color: SOLUK, marginTop: 6}}>#{m.sira} · genel {virgul(m.genel)}</div>
        </div>
      </div>
      <div style={{position: "absolute", top: 480, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 14}}>
        {KATEGORILER.map((ad, i) => {
          const at = 0.2 + i * 0.19;
          const g = yay(d - at, {damping: 14, stiffness: 240});
          const dol = disari((d - at) / 0.6);
          const x = m.kategoriler[i];
          const tam = x >= 100;
          return (
            <div key={ad} style={{display: "flex", alignItems: "center", gap: 20, height: 80, opacity: kirp(g * 2),
              transform: `translateX(${(1 - g) * 60}px)`}}>
              <div style={{...BASLIK, width: 300, fontSize: 46, color: SOLUK, whiteSpace: "nowrap"}}>{ad.toLocaleUpperCase("tr")}</div>
              <div style={{flex: 1, height: 26, background: "rgba(255,255,255,0.08)", borderRadius: 13, overflow: "hidden"}}>
                <div style={{width: `${x * dol}%`, height: "100%", background: m.renk, borderRadius: 13,
                  boxShadow: tam ? `0 0 ${18 + e * 20}px ${m.renk}` : undefined}} />
              </div>
              <div style={{...BASLIK, width: 110, textAlign: "right", fontSize: 64, color: tam ? m.renk : BEYAZ,
                fontVariantNumeric: "tabular-nums"}}>{Math.round(x * dol)}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: "absolute", top: 1420, width: "100%", display: "flex", justifyContent: "center", opacity: kirp(alt * 2),
        transform: `scale(${1.2 - 0.2 * alt})`}}>
        <div style={{...BASLIK, fontSize: 64, letterSpacing: 3, color: "#0b0b0e", background: m.renk, padding: "8px 28px",
          borderRadius: 6}}>TAM PUAN: {m.tam} / 39 GÖREV</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. kategori kazananları
export const Kategoriler: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const e = etki(t);
  const bas = yay(t - t0);
  const an = KAZANANLAR.map((_, i) => t0 + v(0.3 + i * 0.82));
  const sayac = new Map<string, number>();
  KAZANANLAR.forEach((k, i) => {
    if (t >= an[i]) for (const m of k.taslar) sayac.set(m.ad, (sayac.get(m.ad) ?? 0) + 1);
  });
  const tablo = MODELLER.filter((m) => sayac.has(m.ad));
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 45%, #1a1a22 0%, transparent 60%)"}}>
      <div style={{...BASLIK, position: "absolute", top: 220, width: "100%", textAlign: "center", fontSize: 78, color: BEYAZ,
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(bas * 2), transform: `scale(${1.3 - 0.3 * bas})`}}>
        KATEGORİ KAZANANLARI</div>
      <div style={{position: "absolute", top: 340, left: 70, width: 940, display: "grid", gridTemplateColumns: "repeat(3, 300px)",
        gap: 20, perspective: 1000}}>
        {KAZANANLAR.map((k, i) => {
          const g = yay(t - an[i], {damping: 14, stiffness: 200});
          const cok = k.taslar.length;
          const boy = cok === 1 ? 138 : cok === 2 ? 100 : 78;
          return (
            <div key={k.ad} style={{height: 320, background: "#111116", border: `2px solid ${k.taslar[0].renk}${g > 0 ? "aa" : "00"}`,
              borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between",
              padding: "18px 10px 14px", boxSizing: "border-box", opacity: kirp(g * 3),
              transform: `rotateX(${(1 - g) * 90}deg)`, boxShadow: `0 0 ${30 + e * 40}px ${k.taslar[0].renk}33`}}>
              <div style={{...BASLIK, fontSize: 32, letterSpacing: 1, whiteSpace: "nowrap", color: SOLUK}}>
                {k.ad.toLocaleUpperCase("tr")}</div>
              <div style={{display: "flex", gap: 4, fontFamily: GLIF, fontSize: boy, lineHeight: 1, transform: `scale(${1 + e * 0.06})`}}>
                {k.taslar.map((m) => <span key={m.ad} style={{color: m.renk, textShadow: `0 0 26px ${m.renk}99`}}>{m.glif}</span>)}
              </div>
              <div style={{fontFamily: MONO, fontSize: 22, color: SOLUK, letterSpacing: 1}}>
                {k.taslar.map((m) => m.ad.toUpperCase()).join(" · ")}</div>
              <div style={{...BASLIK, fontSize: 60, lineHeight: 1, color: BEYAZ}}>{k.puan}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: "absolute", top: 1415, width: "100%", display: "flex", justifyContent: "center", gap: 70}}>
        {tablo.map((m) => (
          <div key={m.ad} style={{display: "flex", alignItems: "center", gap: 14}}>
            <span style={{fontFamily: GLIF, fontSize: 84, color: m.renk, textShadow: `0 0 24px ${m.renk}88`}}>{m.glif}</span>
            <span style={{...BASLIK, fontSize: 96, color: BEYAZ, fontVariantNumeric: "tabular-nums"}}>{sayac.get(m.ad)}</span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. düşünme: kapalı → otomatik
export const Dusunme: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const bas = yay(t - t0, {damping: 13, stiffness: 200});
  const satirlar = MODELLER.filter((m) => m.kapali !== undefined).sort((x, y) => x.sira - y.sira);
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 30%, #15151d 0%, transparent 60%)"}}>
      <div style={{position: "absolute", top: 210, width: "100%", textAlign: "center", opacity: kirp(bas * 2),
        transform: `scale(${1.2 - 0.2 * bas})`}}>
        <div style={{...BASLIK, fontSize: 98, lineHeight: 1, color: BEYAZ, letterSpacing: 2, whiteSpace: "nowrap"}}>
          OTOMATİK DÜŞÜNME</div>
        <div style={{fontFamily: MONO, fontSize: 32, color: SOLUK, marginTop: 18}}>kapalı → otomatik</div>
        <div style={{fontFamily: MONO, fontSize: 32, color: SOLUK, marginTop: 4}}>ölçülen 4 taşın hepsinde puan arttı</div>
      </div>
      <div style={{position: "absolute", top: 520, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 44}}>
        {satirlar.map((m, i) => {
          const at = t0 + v(0.5 + i * 0.75);
          const g = yay(t - at, {damping: 14, stiffness: 220});
          const k = disari((t - at) / 0.5);
          const ot = disari((t - at - 0.45) / 0.6);
          const kapali = m.kapali!;
          const simdi = kapali + (m.genel - kapali) * ot;
          return (
            <div key={m.ad} style={{opacity: kirp(g * 2), transform: `translateY(${(1 - g) * 40}px)`}}>
              <div style={{display: "flex", alignItems: "baseline", gap: 18}}>
                <span style={{fontFamily: GLIF, fontSize: 64, color: m.renk}}>{m.glif}</span>
                <span style={{...BASLIK, fontSize: 60, color: BEYAZ, letterSpacing: 2, width: 220}}>{m.ad.toUpperCase()}</span>
                <span style={{...BASLIK, fontSize: 56, color: SOLUK, fontVariantNumeric: "tabular-nums"}}>{virgul(kapali)}</span>
                <span style={{...BASLIK, fontSize: 48, color: SOLUK}}>→</span>
                <span style={{...BASLIK, fontSize: 64, color: m.renk, fontVariantNumeric: "tabular-nums"}}>{virgul(simdi)}</span>
                <span style={{...BASLIK, marginLeft: "auto", fontSize: 50, color: "#0b0b0e", background: m.renk, padding: "2px 16px",
                  borderRadius: 6, opacity: kirp(ot * 2)}}>+{virgul(m.genel - kapali)}</span>
              </div>
              <div style={{position: "relative", height: 22, marginTop: 10, background: "rgba(255,255,255,0.06)", borderRadius: 11}}>
                <div style={{position: "absolute", left: 0, top: 0, bottom: 0, width: `${simdi}%`, background: m.renk,
                  borderRadius: 11, opacity: 0.9}} />
                <div style={{position: "absolute", left: 0, top: 0, bottom: 0, width: `${kapali * k}%`, background: "#6b6b75",
                  borderRadius: 11}} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. hız mı, akıl mı: tok/s (log) – puan
const X0 = 150, X1 = 990, Y0 = 500, Y1 = 1320;
const LOG_MIN = Math.log10(2), LOG_MAX = Math.log10(128);
const px = (hiz: number) => X0 + ((Math.log10(hiz) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (X1 - X0);
const py = (puan: number) => Y1 - (puan / 100) * (Y1 - Y0);
// etiket yeri: noktaya göre kaydırma ve hizalama (yakın noktalar çakışmasın)
const ETIKET: Record<string, {dx: number; dy: number; sag?: boolean}> = {
  king: {dx: 16, dy: 46}, queen: {dx: -40, dy: -112}, rook: {dx: 30, dy: 14}, bishop: {dx: 28, dy: -30},
  knight: {dx: -28, dy: -70, sag: true}, pawn: {dx: -28, dy: -112, sag: true},
};

export const Hiz: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const e = etki(t);
  const bas = yay(t - t0, {damping: 12, stiffness: 220});
  const sira = [...MODELLER].sort((x, y) => y.hizSayi - x.hizSayi); // hızlıdan yavaşa
  const son = yay(t - (t0 + v(3.3)), {damping: 12, stiffness: 220});
  const pawn = MODELLER.find((m) => m.sira === 5)!, king = SIRADA(1);
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 30% 30%, #1d1a10 0%, transparent 55%)"}}>
      <div style={{...BASLIK, position: "absolute", top: 230, width: "100%", textAlign: "center", fontSize: 120, color: BEYAZ,
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(bas * 2), transform: `scale(${1.15 - 0.15 * bas})`}}>
        HIZ MI, AKIL MI?</div>
      <svg width={1080} height={1920} style={{position: "absolute", inset: 0, opacity: kirp(bas * 2)}}>
        {[0, 25, 50, 75, 100].map((y) => (
          <g key={y}>
            <line x1={X0} x2={X1} y1={py(y)} y2={py(y)} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
            <text x={X0 - 18} y={py(y) + 12} fill={SOLUK} fontSize={32} textAnchor="end" fontFamily={MONO}>{y}</text>
          </g>
        ))}
        {[2, 5, 10, 20, 50, 100].map((x) => (
          <text key={x} x={px(x)} y={Y1 + 50} fill={SOLUK} fontSize={32} textAnchor="middle" fontFamily={MONO}>{x}</text>
        ))}
        <text x={(X0 + X1) / 2} y={Y1 + 100} fill={SOLUK} fontSize={30} textAnchor="middle" fontFamily={MONO}>
          hız (tok/s, log ölçek) →</text>
        <text x={X0 - 70} y={Y0 - 30} fill={SOLUK} fontSize={30} textAnchor="start" fontFamily={MONO}>puan</text>
      </svg>
      {sira.map((m, i) => {
        const g = yay(t - (t0 + v(0.4 + i * 0.45)), {damping: 10, stiffness: 260});
        const x = px(m.hizSayi), y = py(m.genel);
        const et = ETIKET[m.ad];
        return (
          <div key={m.ad} style={{opacity: kirp(g * 3)}}>
            <div style={{position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: 16, background: m.renk,
              boxShadow: `0 0 ${20 + e * 30}px ${m.renk}`, transform: `scale(${g * (1 + e * 0.15)})`}} />
            <div style={{position: "absolute", top: y + et.dy - 20, ...(et.sag ? {right: 1080 - x - et.dx} : {left: x + et.dx}),
              textAlign: et.sag ? "right" : "left", whiteSpace: "nowrap"}}>
              <div style={{...BASLIK, fontSize: 48, color: m.renk, letterSpacing: 2}}>
                <span style={{fontFamily: GLIF}}>{m.glif}</span> {m.ad.toUpperCase()}</div>
              <div style={{fontFamily: MONO, fontSize: 26, color: SOLUK}}>{m.hiz} tok/s · {virgul(m.genel)}</div>
            </div>
          </div>
        );
      })}
      <div style={{...BASLIK, position: "absolute", top: 1500, width: "100%", textAlign: "center", fontSize: 58, color: BEYAZ,
        letterSpacing: 2, whiteSpace: "nowrap", opacity: kirp(son * 2), transform: `scale(${1.2 - 0.2 * son})`}}>
        KING, PAWN'DAN ~{Math.round(pawn.hizSayi / king.hizSayi)} KAT YAVAŞ, ~{Math.round(king.genel / pawn.genel)} KAT İYİ</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. genel sıralama
export const Siralama: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const bas = yay(t - t0, {damping: 13, stiffness: 220});
  const sirali = [...MODELLER].sort((x, y) => x.sira - y.sira);
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 30%, #d7af0018 0%, transparent 50%)"}}>
      <div style={{...BASLIK, position: "absolute", top: 240, width: "100%", textAlign: "center", fontSize: 108, color: BEYAZ,
        letterSpacing: 3, whiteSpace: "nowrap", opacity: kirp(bas * 2), transform: `scale(${1.15 - 0.15 * bas})`}}>
        GENEL SIRALAMA</div>
      <div style={{position: "absolute", top: 470, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 22}}>
        {sirali.map((m, i) => {
          const at = t0 + v(0.25 + (sirali.length - 1 - i) * 0.5);
          const g = yay(t - at, {damping: 13, stiffness: 240});
          const dol = disari((t - at) / 0.6);
          const ilk = m.sira === 1;
          return (
            <div key={m.ad} style={{display: "flex", alignItems: "center", height: 128, padding: "0 18px", borderRadius: 10,
              background: ilk ? `${m.renk}1f` : "transparent", border: ilk ? `2px solid ${m.renk}88` : "2px solid transparent",
              opacity: kirp(g * 2), transform: `translateX(${(1 - g) * 120}px)`}}>
              <div style={{...BASLIK, width: 54, fontSize: 56, color: SOLUK}}>{m.sira}</div>
              <div style={{fontFamily: GLIF, width: 96, fontSize: 84, lineHeight: 1, color: m.renk, textAlign: "center",
                textShadow: `0 0 20px ${m.renk}88`}}>{m.glif}</div>
              <div style={{...BASLIK, width: 250, fontSize: 60, color: BEYAZ, letterSpacing: 2, paddingLeft: 12,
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
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. kapanış: logo, kürsü, slogan
export const Kapanis: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const e = etki(t);
  const d = t - t0;
  const lg = yay(d, {damping: 11, stiffness: 190});
  const slogan = yay(d - v(3.5), {damping: 12, stiffness: 220});
  const alt = yay(d - v(5), {damping: 12, stiffness: 220});
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 18%, #d7af0022 0%, transparent 45%)"}}>
      <div style={{position: "absolute", top: 170, width: "100%", textAlign: "center", opacity: kirp(lg * 2),
        transform: `scale(${(1.7 - 0.7 * lg) * (1 + e * 0.03)})`}}>
        <div style={{...BASLIK, fontSize: 240, lineHeight: 1, color: BEYAZ, letterSpacing: 18, textShadow: "0 0 60px #d7af0066"}}>
          GAMBIT</div>
        <div style={{...BASLIK, fontSize: 44, letterSpacing: 12, color: SOLUK, marginTop: 10}}>YEREL YAPAY ZEKÂ</div>
      </div>
      <AbsoluteFill style={{top: 470, height: 1180}}>
        <Kursu t={t} yanma={(ad) => yay(d - MODELLER.findIndex((m) => m.ad === ad) * 0.08, {damping: 12, stiffness: 200})}
          kamera={[Math.sin(d * 0.35) * 1.2, 3.4, 10.6 - kirp(d / 5) * 0.8]} don={0.35} />
      </AbsoluteFill>
      <div style={{...BASLIK, position: "absolute", top: 1390, width: "100%", textAlign: "center", fontSize: 120, letterSpacing: 6,
        color: BEYAZ, opacity: kirp(slogan * 2), transform: `scale(${1.3 - 0.3 * slogan})`}}>TAHTA SENİN.</div>
      <div style={{position: "absolute", top: 1540, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 28,
        color: SOLUK, opacity: kirp(alt * 2)}}>
        gambit bench v2 · 39 görev · zorluk ağırlıklı · her taşın en iyi modu</div>
    </AbsoluteFill>
  );
};
