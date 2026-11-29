import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, HumanKind, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, SceneData } from "../util";

const G = 1420;
const RED = "#e5484d";
const Svg: React.FC<{ children: React.ReactNode; filter?: string }> = ({ children, filter }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", filter }}>{children}</svg>;
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at: a, text, style, bg = RED, color = "#fff", size = 44, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, a, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;

/** a glass of yelo (milk ice); origin at the bottom centre */
export const Cup: React.FC<{ empty?: boolean; glow?: number; s?: number }> = ({ empty, glow = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {glow > 0 ? <circle cy={-60} r={95} fill={YEL} opacity={0.45 * glow} /> : null}
    <path d="M -42 -130 L 42 -130 L 32 0 L -32 0 Z" fill="rgba(220,240,255,.55)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {!empty ? <g><path d="M -38 -100 L 38 -100 L 32 -4 L -32 -4 Z" fill="#fbf6ea" />{[[-14, -86], [12, -70], [-6, -50], [16, -30]].map(([x, y], i) => <rect key={i} x={x - 9} y={y - 9} width={18} height={18} rx={4} fill="#e6f4ff" stroke="#b9d7ee" strokeWidth={2} />)}</g> : null}
  </g>
);
/** the yelo stand: table, cardboard sign, two cups (the second is the clue) */
const Stand: React.FC<{ t: number; second?: "full" | "empty"; glow?: number; oldSign?: number; jar?: boolean }> = ({ second = "full", glow = 0, oldSign = 0, jar = true }) => (
  <g>
    <rect x={-190} y={-150} width={380} height={30} rx={6} fill="#a77b4f" stroke={INK} strokeWidth={6} />
    {[-160, 160].map((x) => <rect key={x} x={x - 8} y={-120} width={16} height={120} fill="#7a4f2a" stroke={INK} strokeWidth={4} />)}
    {/* old sign under the cardboard */}
    <g transform={`translate(0 -60)`}><rect x={-120} y={-36} width={240} height={72} fill="#f3e3c3" stroke={INK} strokeWidth={5} /><text y={10} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill="#7a4f2a">PAOLO · YELO ₱5</text></g>
    <g transform={`translate(${oldSign * 230} ${-60 - oldSign * 20}) rotate(${oldSign * 12})`}><rect x={-125} y={-40} width={250} height={80} fill="#c9a36b" stroke={INK} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={42} fill={INK}>YELO</text></g>
    <g transform="translate(-80 -150)"><Cup /></g>
    <g transform="translate(60 -150)"><Cup empty={second === "empty"} glow={glow} /></g>
    {jar ? <g transform="translate(150 -150)"><rect x={-26} y={-70} width={52} height={70} rx={10} fill="rgba(220,240,255,.6)" stroke={INK} strokeWidth={5} /><rect x={-28} y={-80} width={56} height={14} rx={4} fill="#7a4f2a" /></g> : null}
  </g>
);
/** cemetery gate set */
const Gate: React.FC<{ night?: boolean; present?: boolean; window?: React.ReactNode; children?: React.ReactNode }> = ({ night, present, window, children }) => (
  <Svg>
    <defs><linearGradient id={`sk${night ? "n" : present ? "p" : "d"}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#141a3a" : present ? "#ffcf9e" : "#9fd4ff"} /><stop offset="1" stopColor={night ? "#2c2f5a" : present ? "#f6a96b" : "#fff2c8"} /></linearGradient></defs>
    <rect width={1080} height={1920} fill={`url(#sk${night ? "n" : present ? "p" : "d"})`} />
    {night ? <circle cx={850} cy={480} r={56} fill="#fff6d6" /> : <circle cx={860} cy={500} r={85} fill="#fff8d8" opacity={0.85} />}
    {/* tombs + crosses behind the wall */}
    {[120, 300, 640, 820, 980].map((x, i) => <g key={i} transform={`translate(${x} ${900 + (i % 2) * 30})`}><rect x={-10} y={-120} width={20} height={120} fill={night ? "#6b6f8f" : "#e8e8e8"} stroke={INK} strokeWidth={4} /><rect x={-45} y={-90} width={90} height={18} fill={night ? "#6b6f8f" : "#e8e8e8"} stroke={INK} strokeWidth={4} /></g>)}
    {/* mausoleum (nitso) with a window */}
    <g transform="translate(860 1060)">
      <rect x={-130} y={-260} width={260} height={260} fill={night ? "#4a4e72" : "#d9d4c8"} stroke={INK} strokeWidth={7} />
      <path d="M -150 -250 L 0 -340 L 150 -250 Z" fill={night ? "#3a3d5c" : "#bdb6a6"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-50} y={-200} width={100} height={90} fill={night ? "#ffd27a" : "#3b3f4d"} stroke={INK} strokeWidth={6} />
      {window}
    </g>
    {/* wall + arch */}
    <rect x={0} y={1060} width={1080} height={G - 1060} fill={night ? "#3e4166" : "#f1ece0"} stroke={INK} strokeWidth={7} />
    <rect x={330} y={980} width={420} height={80} rx={12} fill={night ? "#2c3054" : "#5a6b7a"} stroke={INK} strokeWidth={7} />
    <text x={540} y={1033} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={38} fill="#fff">SEMENTERYO</text>
    <rect x={380} y={1060} width={320} height={G - 1060} fill={night ? "#1b1e38" : "#7a8794"} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={392 + i * 46} y={1070} width={10} height={G - 1070} fill={night ? "#2c3054" : "#4a5560"} />)}
    <rect y={G} width={1080} height={500} fill={night ? "#2a2c45" : "#cdbfa9"} />
    {children}
  </Svg>
);
const Flowers: React.FC = () => <g>{[-20, 0, 20].map((x, i) => <g key={i}><line x1={0} y1={0} x2={x} y2={-90} stroke="#2e7d32" strokeWidth={6} /><circle cx={x} cy={-96} r={16} fill={["#fff", "#ffd166", "#fff"][i]} stroke={INK} strokeWidth={4} /></g>)}</g>;

// 1 ── the boy who doesn't sell; two cups
const S1: React.FC<{ t: number }> = ({ t }) => {
  const zoom = lerp(1, 1.7, prog(t, EV.s1_cups - 0.3, EV.s1_cups + 1.2));
  const passers: HumanKind[] = ["papa", "nena", "mama"];
  return (
    <AbsoluteFill>
      <Gate>
        <g transform={`translate(540 1500) scale(${zoom}) translate(-540 -1500)`}>
          {passers.map((k, i) => { const x = ((t * 160 + i * 420) % 1500) - 200; return <g key={i}>{at(x, 1470, 0.75, <Human kind={k} walk={t * 7 + i} face="neutral" />)}</g>; })}
          {at(470, 1560, 1.25, <Human kind="toto" face="neutral" />)}
          <g transform="translate(470 1640)"><Stand t={t} glow={t > EV.s1_cups ? 0.6 : 0} /></g>
        </g>
      </Gate>
      <Tag t={t} at={0.3} until={EV.s1_cups} text="LINGGO · 12:00" bg="#3a7bd5" style={{ top: 1720, left: 330 }} size={50} />
    </AbsoluteFill>
  );
};

// 2 ── Mang Lando; the free yelo; ₱20; Lola waves from the nitso (unexplained)
const S2: React.FC<{ t: number }> = ({ t }) => {
  const lx = lerp(1250, 760, prog(t, EV.s2_lando - 1.2, EV.s2_lando + 0.8));
  const coin = prog(t, EV.s2_coin, EV.s2_coin + 0.7);
  return (
    <AbsoluteFill>
      <Gate window={<g transform="translate(0 -110) scale(0.22)"><Human kind="lola" face="smile" armUp={0.6 + Math.sin(t * 6) * 0.1} /></g>}>
        {at(380, 1560, 1.25, <Human kind="toto" face={t > EV.s2_lando ? "smile" : "neutral"} armUp={t > EV.s2_lando + 0.6 && t < EV.s2_coin ? 0.45 : 0} />)}
        <g transform="translate(380 1640)"><Stand t={t} /></g>
        {at(lx, 1720, 1.1, <Human kind="lando" walk={lx > 765 ? t * 6 : null} face="smile" armUp={t > EV.s2_coin - 0.3 && t < EV.s2_coin + 0.8 ? 0.5 : 0} />, true)}
        <g transform={`translate(${lx - 120} 1330)`}><Flowers /></g>
        {coin > 0 && coin < 1 ? <g transform={`translate(${lerp(lx - 120, 470, coin)} ${lerp(1320, 1360, coin) - Math.sin(coin * Math.PI) * 140})`}><circle r={24} fill="#e5c04a" stroke={INK} strokeWidth={4} /><text y={9} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={22} fill={INK}>20</text></g> : null}
      </Gate>
    </AbsoluteFill>
  );
};

// 3 ── the jar; Lando's blurry eyes; the tombstone
const S3: React.FC<{ t: number }> = ({ t }) => {
  if (t >= EV.s3_tomb) {
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#dfe8e0" />
          <rect y={1300} width={1080} height={620} fill="#8fbf7a" />
          <g transform={`translate(540 1320) scale(${Math.min(1.05, pop(t, EV.s3_tomb, 10))})`}>
            <path d="M -220 0 L -220 -420 Q 0 -560 220 -420 L 220 0 Z" fill="#c9ccd4" stroke={INK} strokeWidth={8} />
            <text y={-300} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={92} fill={INK}>PAOLO</text>
            <text y={-210} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill={INK}>2014 – 2026</text>
            <g transform="translate(-120 0)"><Flowers /></g>
          </g>
          {at(880, 1700, 1.1, <Human kind="lando" face="sad" />, true)}
        </Svg>
      </AbsoluteFill>
    );
  }
  const drop = prog(t, EV.s3_jar, EV.s3_jar + 0.6);
  const blur = t > EV.s3_blur ? 1 - prog(t, EV.s3_blur + 1.6, EV.s3_blur + 2.6) : 0;
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#f6ead2" />
        <rect y={1240} width={1080} height={680} fill="#a77b4f" />
        {/* big jar */}
        <g transform="translate(540 1240)">
          <rect x={-210} y={-560} width={420} height={560} rx={60} fill="rgba(220,240,255,.6)" stroke={INK} strokeWidth={9} />
          <rect x={-225} y={-610} width={450} height={70} rx={14} fill="#7a4f2a" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-150 + (i % 7) * 50} cy={-40 - Math.floor(i / 7) * 34} r={22} fill="#e5c04a" stroke={INK} strokeWidth={3} />)}
          {drop > 0 && drop < 1 ? <circle cx={0} cy={lerp(-700, -110, drop)} r={24} fill="#e5c04a" stroke={INK} strokeWidth={4} /> : null}
          <g filter={blur > 0 ? "url(#blur3)" : undefined}>
            <rect x={-170} y={-400} width={340} height={150} rx={14} fill="#fff" stroke={INK} strokeWidth={6} transform="rotate(-3)" />
            <text y={-340} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={44} fill={INK} transform="rotate(-3)">KAY KUYA</text>
            <text y={-285} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={58} fill={RED} transform="rotate(-3)">PAOLO</text>
          </g>
        </g>
        <defs><filter id="blur3"><feGaussianBlur stdDeviation={14 * blur} /></filter></defs>
        {t > EV.s3_blur ? <g transform={`translate(190 1560) scale(${Math.min(1.05, pop(t, EV.s3_blur, 10))})`}><defs><clipPath id="lcirc"><circle r={126} /></clipPath></defs><circle r={130} fill="#fff" stroke={INK} strokeWidth={7} /><g clipPath="url(#lcirc)"><g transform="translate(0 400) scale(0.75)"><Human kind="lando" face="neutral" /></g></g><circle r={130} fill="none" stroke={INK} strokeWidth={7} /></g> : null}
      </Svg>
      <Tag t={t} at={EV.s3_blur + 0.2} until={EV.s3_tomb} text="MALABO SA KANYA · MALINAW SA ATIN" bg="#3a7bd5" style={{ top: 520, left: 120 }} size={40} />
    </AbsoluteFill>
  );
};

/** river flashback (muted blue) */
const River: React.FC<{ t: number; showLando?: boolean; tone?: string }> = ({ t, showLando, tone = "saturate(0.55) hue-rotate(-10deg)" }) => {
  const splash = t > EV.s4_jump && t < EV.s4_jump + 1.2 ? prog(t, EV.s4_jump, EV.s4_jump + 1.2) : 0;
  const ashore = t > EV.s4_toto;
  return (
    <Svg filter={tone}>
      <rect width={1080} height={1920} fill="#bcd6e8" />
      <rect y={900} width={1080} height={300} fill="#7fb36a" />
      {[150, 380, 900].map((x, i) => <g key={i} transform={`translate(${x} 900)`}><rect x={-14} y={-200} width={28} height={200} fill="#7a4f2a" /><circle cy={-230} r={90} fill="#4f9a56" stroke={INK} strokeWidth={5} /></g>)}
      {showLando ? at(980, 1040, 0.45, <Human kind="lando" face="shock" />, true) : null}
      <rect y={1200} width={1080} height={420} fill="#3f7fb8" />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${(i * 140 + t * 60) % 1200 - 60} ${1260 + (i % 4) * 90} q 30 -14 60 0 t 60 0`} fill="none" stroke="#a9d0f0" strokeWidth={6} />)}
      <rect y={1620} width={1080} height={300} fill="#8fbf7a" />
      {!ashore ? <g>{at(560, 1400, 0.9, <g><circle cy={-500} r={86} fill="#e2a878" stroke={INK} strokeWidth={7} /><circle cx={-30} cy={-492} r={8} fill={INK} /><circle cx={30} cy={-492} r={8} fill={INK} /><ellipse cy={-448} rx={12} ry={16} fill={INK} /><path d="M -86 -506 Q -84 -594 0 -594 Q 84 -594 86 -506 Q 50 -560 0 -556 Q -50 -560 -86 -506 Z" fill="#1c1712" /><rect x={110} y={-640} width={34} height={150} rx={16} fill="#e2a878" stroke={INK} strokeWidth={6} /></g>)}</g> : at(300, 1800, 0.9, <Human kind="toto" face="sad" />)}
      {t < EV.s4_jump + 0.2 ? at(lerp(200, 520, prog(t, EV.s4_jump - 1.5, EV.s4_jump)), 1180, 0.95, <Human kind="paolo" walk={t * 9} face="shock" armUp={0.7} />) : null}
      {splash > 0 ? Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI; return <circle key={i} cx={520 + Math.cos(a) * 160 * splash} cy={1260 - Math.sin(a) * 200 * splash + 300 * splash * splash} r={14} fill="#e6f4ff" opacity={1 - splash} />; }) : null}
      {ashore ? [0, 1, 2].map((k) => { const r = ((t - EV.s4_toto) * 60 + k * 50) % 160; return <ellipse key={k} cx={620} cy={1380} rx={r * 1.6} ry={r * 0.4} fill="none" stroke="#e6f4ff" strokeWidth={5} opacity={1 - r / 160} />; }) : null}
    </Svg>
  );
};

// 4 ── the river: not alone; Paolo saved Toto; the secret
const S4: React.FC<{ t: number }> = ({ t }) => {
  const hide = t >= EV.s4_hide;
  const tw6 = EV.tw[5][1] as number;
  return (
    <AbsoluteFill>
      <River t={t} />
      {hide ? <AbsoluteFill><Svg filter="saturate(0.5)"><rect width={1080} height={1920} fill="#5b6f86" /><rect y={1500} width={1080} height={420} fill="#4f6e48" /><g transform="translate(540 1500)"><rect x={-40} y={-420} width={80} height={420} fill="#5a3f28" /><circle cy={-470} r={170} fill="#3c6b40" stroke={INK} strokeWidth={6} /></g>{at(660, 1540, 1.2, <Human kind="toto" face="sad" />)}</Svg></AbsoluteFill> : null}
      {t < EV.s4_jump ? (
        <div style={{ position: "absolute", top: 480, left: 150, width: 780, padding: "22px 30px", background: "#f4efe2", border: `6px solid ${INK}`, transform: `rotate(-2deg) scale(${Math.min(1.04, pop(t, 0.2, 10))})`, font: `800 46px/1.15 ${DISPLAY}`, color: INK, textAlign: "center" }}>
          BATA, NALUNOD SA ILOG<div style={{ font: `700 32px ${DISPLAY}`, marginTop: 10 }}>"Naglalaro raw nang mag-isa"</div>
          {t > tw6 ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `800 260px ${DISPLAY}`, color: RED }}>✗</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 5 ── recipe, old sign, savings bar, Lando pays for his own gift
const S5: React.FC<{ t: number }> = ({ t }) => {
  const bar = lerp(0.2, 0.83, prog(t, EV.s5_bar, EV.s5_bar + 2.5)) + (t > EV.s5_pay ? 0.17 * prog(t, EV.s5_pay, EV.s5_pay + 1.5) : 0);
  return (
    <AbsoluteFill>
      <Gate>
        {at(380, 1560, 1.25, <Human kind="toto" face="smile" />)}
        <g transform="translate(380 1640)"><Stand t={t} oldSign={prog(t, EV.s5_sign, EV.s5_sign + 0.8)} /></g>
        {t > EV.s5_pay ? at(880, 1720, 1.1, <Human kind="lando" face="smile" armUp={0.5} />, true) : null}
      </Gate>
      {t > EV.s5_recipe && t < EV.s5_sign ? (
        <div style={{ position: "absolute", top: 460, left: 170, width: 740, padding: "26px 34px", background: "#fffbe6", border: `6px solid ${INK}`, borderRadius: 14, transform: `rotate(2deg) scale(${Math.min(1.05, pop(t, EV.s5_recipe, 10))})`, font: `italic 700 46px/1.35 ${DISPLAY}`, color: INK }}>
          Yelo ni Paolo:<br />yelo + gatas + asukal ♥<div style={{ textAlign: "right", font: `italic 700 34px ${DISPLAY}`, color: "#7a4f2a" }}>— P.</div>
        </div>
      ) : null}
      {t > EV.s5_bar ? (
        <div style={{ position: "absolute", top: 460, left: 110, width: 860, padding: "22px 30px", background: "#fff", border: `6px solid ${INK}`, borderRadius: 20, transform: `scale(${Math.min(1.05, pop(t, EV.s5_bar, 10))})` }}>
          <div style={{ font: `800 40px ${DISPLAY}`, color: INK }}>SALAMIN PARA KAY TATAY</div>
          <div style={{ marginTop: 16, height: 56, border: `5px solid ${INK}`, borderRadius: 28, overflow: "hidden", background: "#eee" }}><div style={{ width: `${Math.min(100, bar * 100)}%`, height: "100%", background: "#2e9e5e" }} /></div>
          <div style={{ marginTop: 10, font: `800 36px ${DISPLAY}`, color: INK }}>₱{Math.round(bar * 1500).toLocaleString("en-US")} / ₱1,500</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 6 ── the jar breaks; Paolo's note; he knew; rewind: Lando on the far bank
const S6: React.FC<{ t: number }> = ({ t }) => {
  if (t >= EV.s6_rewind) {
    const rw = t < EV.s6_rewind + 0.9;
    return (
      <AbsoluteFill>
        <River t={rw ? EV.s4_jump + 1 - (t - EV.s6_rewind) : EV.s4_jump - 0.5} showLando tone={rw ? "saturate(0.3) contrast(1.2)" : "saturate(0.55)"} />
        {rw ? <div style={{ position: "absolute", top: 520, left: 60, font: `800 64px ${DISPLAY}`, color: "#fff", textShadow: "0 0 12px #000" }}>◀◀ REWIND</div> : <svg width={1080} height={1920} style={{ position: "absolute" }}><circle cx={980} cy={850} r={110} fill="none" stroke={YEL} strokeWidth={12} strokeDasharray="26 14" /></svg>}
      </AbsoluteFill>
    );
  }
  const sm = prog(t, EV.s6_smash, EV.s6_smash + 1.0);
  return (
    <AbsoluteFill>
      <Gate>
        {at(380, 1560, 1.25, <Human kind="toto" face={t > EV.s6_smile + 0.8 ? "happy" : t > EV.s6_note ? "sad" : "shock"} />)}
        <g transform="translate(380 1640)"><Stand t={t} jar={false} /></g>
        {at(800, 1720, 1.1, <Human kind="lando" face={t > EV.s6_smile ? "happy" : "neutral"} />, true)}
        {sm > 0 && sm < 1 ? Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <g key={i}><path d={`M 0 0 l 20 8 l -6 18 Z`} transform={`translate(${530 + Math.cos(a) * 260 * sm} ${1480 + Math.sin(a) * 160 * sm + 400 * sm * sm}) rotate(${i * 40 + sm * 300})`} fill="rgba(220,240,255,.8)" stroke={INK} strokeWidth={3} /><circle cx={530 + Math.cos(a + 0.3) * 200 * sm} cy={1480 + 380 * sm * sm} r={14} fill="#e5c04a" stroke={INK} strokeWidth={3} /></g>; }) : null}
      </Gate>
      {t > EV.s6_note ? (
        <div style={{ position: "absolute", top: 470, left: 150, width: 780, padding: "24px 30px", background: "#fffbe6", border: `6px solid ${INK}`, borderRadius: 12, transform: `rotate(-2deg) scale(${Math.min(1.05, pop(t, EV.s6_note, 10))})`, font: `italic 700 48px/1.3 ${DISPLAY}`, color: INK }}>
          "Pambili ng salamin ni Tatay."<div style={{ textAlign: "right", font: `italic 700 36px ${DISPLAY}`, color: "#7a4f2a" }}>— Paolo</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 7 ── night: Toto lives in the nitso; the route
const S7: React.FC<{ t: number }> = ({ t }) => {
  const walk = prog(t, EV.s7_night, EV.s7_home + 0.8);
  return (
    <AbsoluteFill>
      <Gate night window={t > EV.s7_home ? <g transform="translate(0 -110) scale(0.22)"><Human kind="lola" face="happy" armUp={0.6} /></g> : null}>
        {walk < 1 ? at(lerp(300, 820, walk), 1500, 1.0, <Human kind="toto" walk={t * 6} face="neutral" />) : null}
        {t > EV.s7_route ? (
          <g transform={`translate(0 0)`} opacity={Math.min(1, (t - EV.s7_route) * 3)}>
            <rect x={80} y={430} width={920} height={420} rx={24} fill="#f4efe2" stroke={INK} strokeWidth={6} />
            <path d={`M 220 700 Q 540 ${520} 860 700`} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 16" strokeDashoffset={-t * 60} />
            <g transform="translate(220 700)"><path d="M -60 0 L -60 -110 Q 0 -160 60 -110 L 60 0 Z" fill="#c9ccd4" stroke={INK} strokeWidth={5} /><text y={-50} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={24} fill={INK}>PAOLO</text></g>
            <g transform="translate(860 700)"><rect x={-70} y={-120} width={140} height={120} fill="#d9d4c8" stroke={INK} strokeWidth={5} /><text y={-50} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={24} fill={INK}>NITSO</text></g>
            <g transform={`translate(${lerp(220, 860, ((t - EV.s7_route) * 0.35) % 1)} 640)`}><rect x={-34} y={-40} width={68} height={60} rx={10} fill="#f3ead2" stroke={INK} strokeWidth={4} /><text y={0} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={18} fill={INK}>BIGAS</text></g>
            <text x={540} y={800} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill={INK}>BAGONG RUTA TUWING LINGGO</text>
          </g>
        ) : null}
      </Gate>
    </AbsoluteFill>
  );
};

// 8 ── 20 years later: the narrator is Toto; two graves; the montage; the empty second cup
const S8: React.FC<{ t: number }> = ({ t }) => {
  const empty = t >= EV.s8_empty;
  const card = t >= EV.s8_card;
  if (t >= EV.s8_montage && !empty) {
    const cells = [0, 1, 2, 3];
    return (
      <AbsoluteFill style={{ background: "#1b1b22" }}>
        <Svg>
          {cells.map((i) => (
            <g key={i} transform={`translate(${70 + (i % 2) * 480} ${480 + Math.floor(i / 2) * 560})`} opacity={Math.min(1, (t - EV.s8_montage - i * 0.3) * 4)}>
              <rect width={460} height={520} fill={["#bfe3ff", "#bfe3ff", "#f6ead2", "#2c2f5a"][i]} stroke="#fff" strokeWidth={6} />
              <g transform="translate(200 470) scale(0.55)">{at(0, 0, 1.25, <Human kind="toto" face={["neutral", "smile", "smile", "neutral"][i] as "neutral"} />)}<g transform="translate(0 80)"><Stand t={t} glow={1} /></g></g>
              <text x={20} y={46} fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={i === 3 ? "#fff" : INK}>{["CH1", "CH2", "CH5", "CH6"][i]}</text>
            </g>
          ))}
        </Svg>
        <Tag t={t} at={EV.s8_montage + 0.4} text="HINDI ITO PARA KAY LANDO" bg={YEL} color={INK} style={{ top: 1630, left: 180 }} size={50} />
      </AbsoluteFill>
    );
  }
  if (!empty) {
    return (
      <AbsoluteFill>
        <Gate present>
          {t > EV.s8_tombs ? [["PAOLO", 330], ["LANDO", 750]].map(([n, x], i) => <g key={i} transform={`translate(${x} 1300) scale(${Math.min(1.05, pop(t, EV.s8_tombs + i * 0.3, 10))})`}><path d="M -140 0 L -140 -260 Q 0 -350 140 -260 L 140 0 Z" fill="#c9ccd4" stroke={INK} strokeWidth={7} /><text y={-170} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={56} fill={INK}>{n}</text></g>) : null}
          {at(540, 1700, 1.3, <Human kind="totoman" face="neutral" glasses />)}
          {t > EV.s8_cups ? <g transform="translate(540 1820)"><Stand t={t} jar={false} /></g> : null}
        </Gate>
        <Tag t={t} at={0.4} until={EV.s8_glasses} text="20 TAON ANG LUMIPAS" bg="#3a7bd5" style={{ top: 480, left: 250 }} size={52} />
      </AbsoluteFill>
    );
  }
  // the final hold: the second cup is empty, a small wet handprint
  const hand = prog(t, EV.s8_empty + 0.8, EV.s8_empty + 2.2);
  return (
    <AbsoluteFill style={{ background: "#120f14" }}>
      <Svg>
        <rect width={1080} height={1920} fill="#120f14" />
        <ellipse cx={540} cy={1260} rx={520} ry={120} fill="#2b2218" />
        <g transform="translate(540 1300) scale(2.6)"><Stand t={t} second="empty" jar={false} /></g>
        <g transform="translate(780 900) scale(1.1)" opacity={0.9 * hand}>
          <ellipse cx={0} cy={0} rx={26} ry={32} fill="#cfe6fb" />
          {[-22, -8, 6, 20].map((x, k) => <ellipse key={k} cx={x} cy={-42 - (k % 2) * 6} rx={7} ry={13} fill="#cfe6fb" />)}
          <ellipse cx={-34} cy={-6} rx={7} ry={12} fill="#cfe6fb" transform="rotate(-35 -34 -6)" />
        </g>
      </Svg>
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 440, background: `rgba(10,8,12,${0.7 * Math.min(1, (t - EV.s8_card) * 2)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s8_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 56px/1.15 ${DISPLAY}`, color: INK }}>Nakita mo ba ang<br />pangalawang baso<br />sa simula?</div>
            <div style={{ font: `800 50px ${DISPLAY}`, color: "#fff", marginTop: 26 }}>Panoorin ulit. ↺</div>
            <div style={{ font: `700 36px/1.3 ${DISPLAY}`, color: "rgba(255,255,255,.85)", marginTop: 18 }}>I-comment: kanino mo itinatabi<br />ang pangalawang baso?</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const TWISTS = ["HINDI SIYA NAGTITINDA", "AKALA NI LANDO: NAMAMALIMOS", "HINDI NIYA GINAGASTOS", "MALABO ANG MATA NI LANDO", "PAOLO = ANAK NI LANDO", "HINDI SIYA NAG-IISA", "SI TOTO ANG INILIGTAS", "ITINAGO ANG TOTOO", "RECIPE NI PAOLO", "IPON PARA SA SALAMIN", "SI LANDO ANG NAGBABAYAD", "ALAM NA NIYA", "SIYA ANG NAGBABANTAY", "SA SEMENTERYO NAKATIRA", "ANG NAGKUKUWENTO = SI TOTO", "UBOS ANG PANGALAWANG BASO"];
/** twist counter (top-right) + a flash card for each twist */
const Twists: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const list = EV.tw as number[][];
  const passed = list.filter(([s, x]) => s < scene.id || (s === scene.id && t >= x));
  const n = passed.length;
  const cur = list.findIndex(([s, x]) => s === scene.id && t >= x && t < x + 2.2);
  if (scene.id === 8 && t >= (EV.s8_card as number)) return null;
  return (
    <>
      {n > 0 ? <div style={{ position: "absolute", top: 70, right: 40, background: RED, color: "#fff", border: `4px solid ${INK}`, borderRadius: 30, padding: "6px 20px", font: `800 32px ${DISPLAY}`, transform: `scale(${cur >= 0 ? Math.max(1, Math.min(1.15, 1 + 0.15 * (1 - (t - list[cur][1]) * 2))) : 1})` }}>TWIST {n}/16</div> : null}
      {cur >= 0 ? (
        <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: "#111", color: YEL, border: `5px solid ${YEL}`, borderRadius: 14, padding: "12px 26px", font: `800 46px/1.1 ${DISPLAY}`, transform: `scale(${Math.min(1.08, pop(t, list[cur][1], 12))}) rotate(-2deg)` }}>
            <span style={{ color: "#fff" }}>#{cur + 1} </span>{TWISTS[cur]}
          </div>
        </div>
      ) : null}
    </>
  );
};

export const Scene: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const body = (() => {
    switch (scene.id) {
      case 1: return <S1 t={t} />;
      case 2: return <S2 t={t} />;
      case 3: return <S3 t={t} />;
      case 4: return <S4 t={t} />;
      case 5: return <S5 t={t} />;
      case 6: return <S6 t={t} />;
      case 7: return <S7 t={t} />;
      default: return <S8 t={t} />;
    }
  })();
  return <AbsoluteFill>{body}<Twists scene={scene} t={t} /></AbsoluteFill>;
};
