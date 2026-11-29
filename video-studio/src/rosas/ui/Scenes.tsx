import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, INK, Rose, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, rand, SceneData } from "../util";

const G = 1360;
const RED = "#d7263d";
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{children}</svg>;
const Bubble: React.FC<{ t: number; at: number; text: React.ReactNode; style?: React.CSSProperties; size?: number; until?: number; italic?: boolean }> = ({ t, at, text, style, size = 52, until = 1e9, italic }) =>
  t < at || t > until ? null : (
    <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, at, 13))}) rotate(-2deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 36, padding: "14px 30px", font: `${italic ? "italic " : ""}800 ${size}px/1.15 ${DISPLAY}`, color: INK, boxShadow: "0 8px 0 rgba(0,0,0,.2)", textAlign: "center", ...style }}>{text}</div>
  );
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at, text, style, bg = RED, color = "#fff", size = 42, until = 1e9 }) =>
  t < at || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, at, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;

/** the flower shop interior: wall, flower buckets, clock, tear-off calendar, counter */
const Shop: React.FC<{ t: number; cal?: string; flip?: number; clock?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ t, cal = "LINGGO", flip = 0, clock = 0, children, front }) => (
  <Svg>
    <rect width={1080} height={1920} fill="#e6f2e4" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 90} y={0} width={45} height={G} fill="#dcecd9" />)}
    {/* shelf of buckets */}
    <rect x={60} y={760} width={960} height={22} fill="#a77b4f" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${140 + i * 200} 760)`}>
        {[-40, -10, 20, 45].map((dx, k) => <circle key={k} cx={dx} cy={-120 - (k % 2) * 30} r={30} fill={["#ffd166", "#ef476f", "#f7a8c4", "#ffffff", "#c77dff"][(i + k) % 5]} stroke={INK} strokeWidth={4} />)}
        <path d="M -60 -90 L 60 -90 L 48 0 L -48 0 Z" fill="#7aa6c2" stroke={INK} strokeWidth={5} />
      </g>
    ))}
    {/* clock */}
    <g transform={`translate(180 470) scale(${1 + 0.25 * clock})`}>
      <circle r={70} fill="#fffdf7" stroke={INK} strokeWidth={8} />
      <line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={0} y1={0} x2={-30} y2={0} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <circle r={7} fill={INK} />
      <text y={110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill={INK}>8:00</text>
    </g>
    {/* tear-off calendar */}
    <g transform="translate(830 420)">
      <rect x={-110} y={0} width={220} height={230} rx={12} fill="#fff" stroke={INK} strokeWidth={7} />
      <rect x={-110} y={0} width={220} height={62} rx={12} fill={RED} stroke={INK} strokeWidth={7} />
      <text y={44} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill="#fff">{cal}</text>
      <text y={170} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={90} fill={INK}>♥</text>
      {flip > 0 && flip < 1 ? <g transform={`translate(0 0) rotate(${-flip * 70} -110 0)`} opacity={1 - flip}><rect x={-110} y={0} width={220} height={230} rx={12} fill="#fff" stroke={INK} strokeWidth={7} /></g> : null}
    </g>
    {children}
    {/* counter */}
    <rect x={0} y={G - 40} width={1080} height={70} fill="#b9895a" stroke={INK} strokeWidth={8} />
    <rect x={0} y={G + 30} width={1080} height={560} fill="#9c6f45" />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={i * 240 + 60} y1={G + 30} x2={i * 240 + 60} y2={1920} stroke="#86603b" strokeWidth={8} />)}
    {front}
  </Svg>
);

// 1 ── a single rose drops on the counter
const S1: React.FC<{ t: number }> = ({ t }) => {
  const drop = prog(t, EV.s1_drop, EV.s1_drop + 0.45);
  const y = lerp(-400, G - 40, drop) - (drop >= 1 ? Math.abs(Math.sin((t - EV.s1_drop - 0.45) * 9)) * 30 * Math.exp(-(t - EV.s1_drop - 0.45) * 5) : 0);
  const flips = EV.s1_flips as number[];
  const fi = flips.findLastIndex((f) => t >= f);
  const flip = fi >= 0 ? Math.min(1, (t - flips[fi]) / 0.22) : 0;
  const taken = t >= EV.s1_take;
  return (
    <AbsoluteFill>
      <Shop t={t} flip={flip} clock={Math.max(0, 1 - Math.abs(t - 0.9) * 2)}
        children={<g>
          <g transform="translate(260 1320)"><Human kind="liza" face="smile" /></g>
          <g transform={`translate(${lerp(1200, 820, prog(t, 1.2, 3.2))} 1360)`}><Human kind="lolo" walk={t < 3.2 ? t * 7 : null} face="smile" rose={taken} armUp={taken ? 0.25 : 0} /></g>
        </g>}
        front={!taken ? <g transform={`translate(560 ${y}) rotate(-80) scale(1.5)`}><Rose /></g> : null} />
      <Tag t={t} at={EV.s1_tag} text="ISANG ROSAS · TUWING LINGGO" style={{ top: 1560, left: 120 }} size={46} />
    </AbsoluteFill>
  );
};

// 2 ── Liza, five years, and her assumption
const S2: React.FC<{ t: number }> = ({ t }) => {
  const wrap = prog(t, EV.s2_wrap, EV.s2_wrap + 0.6);
  const th = pop(t, EV.s2_thought, 8);
  return (
    <AbsoluteFill>
      <Shop t={t}
        children={<g>
          <g transform="translate(330 1320)"><Human kind="liza" face={t > EV.s2_shh && t < EV.s2_thought ? "neutral" : "smile"} armUp={wrap > 0 ? 0.35 : 0} /></g>
          <g transform="translate(820 1360)"><Human kind="lolo" face="smile" /></g>
        </g>}
        front={<g transform="translate(560 1300)">
          <g transform="rotate(-80) scale(1.4)"><Rose />{wrap > 0 ? <path d={`M -16 -20 L 16 -20 L ${16 + 56 * wrap} -210 L ${-16 - 56 * wrap} -210 Z`} fill="#e9d3a6" stroke={INK} strokeWidth={5} opacity={Math.min(1, wrap * 2)} /> : null}</g>
        </g>} />
      <Tag t={t} at={EV.s2_sign} until={EV.s2_wrap - 0.1} text="LIZA'S FLOWERS" bg="#3f9c6b" style={{ top: 1500, left: 260 }} size={56} />
      <Tag t={t} at={EV.s2_wrap} text="5 TAON NA" bg={YEL} color={INK} style={{ top: 1520, left: 360 }} size={60} />
      {th > 0 ? (
        <Svg>
          <g transform={`translate(560 560) scale(${1.3 * Math.min(1.05, th)})`} opacity={0.95}>
            {[[-100, 172, 12], [-66, 142, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />)}
            <ellipse cx={20} cy={20} rx={250} ry={170} fill="#fff" stroke={INK} strokeWidth={6} strokeDasharray="14 10" />
            <g opacity={0.55}>
              <rect x={-160} y={110} width={360} height={30} fill="#8fbf7a" />
              <path d="M -50 110 L -50 -60 Q 20 -130 90 -60 L 90 110 Z" fill="#b8bcc6" stroke={INK} strokeWidth={6} />
              <text x={20} y={10} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={INK}>R.I.P.</text>
              <g transform="translate(110 115) rotate(-70) scale(0.6)"><Rose ribbon={false} /></g>
            </g>
            <text x={20} y={175} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={RED}>AKALA NI LIZA</text>
          </g>
        </Svg>
      ) : null}
    </AbsoluteFill>
  );
};

// 3 ── the clues: no candle, ironed, perfume, combed hair, the whispered line
const S3: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, number, boolean][] = [["Walang kandila", EV.s3_c1, false], ["Plantsado", EV.s3_c2, true], ["Mabango", EV.s3_c3, true], ["Suklay na suklay", EV.s3_c4, true]];
  const spray = t > EV.s3_c3 && t < EV.s3_c3 + 1.2;
  const rib = pop(t, EV.s3_ribbon, 9);
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#f6e7d4" />
        <rect y={G} width={1080} height={560} fill="#b58b62" />
        {/* mirror */}
        <g transform="translate(700 860)">
          <ellipse rx={230} ry={330} fill="#cfe6ef" stroke="#a77b4f" strokeWidth={22} />
          <ellipse rx={230} ry={330} fill="none" stroke={INK} strokeWidth={6} />
          <path d="M -120 -200 L -60 -260 M -150 -120 L -40 -230" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.7} />
          <g transform="translate(0 420) scale(0.82)" opacity={0.55}><Human kind="lolo" face="happy" armUp={0.55} /></g>
        </g>
        <g transform={`translate(380 1380)`}><Human kind="lolo" face={t > EV.s3_whisper ? "happy" : "smile"} armUp={t > EV.s3_c2 && t < EV.s3_ribbon ? 0.55 : 0.1} mouth={t > EV.s3_whisper && Math.sin(t * 16) > 0} /></g>
        {spray ? Array.from({ length: 14 }).map((_, i) => { const p = ((t - EV.s3_c3) * 1.2 + rand(i) * 0.6) % 1; return <circle key={i} cx={460 + p * 160 + rand(i, 1) * 60} cy={820 - p * 80 + rand(i, 2) * 120} r={6 + rand(i, 3) * 8} fill="#c9e7ff" opacity={1 - p} />; }) : null}
        {t > EV.s3_c4 ? [0, 1, 2].map((i) => <text key={i} x={300 + i * 70} y={830 - Math.sin(t * 5 + i) * 12} fontSize={44} fill={YEL} stroke={INK} strokeWidth={2}>✦</text>) : null}
        {/* clue card */}
        <g transform={`translate(70 ${lerp(1960, 1440, prog(t, EV.s3_card, EV.s3_card + 0.5))}) rotate(-2)`}>
          <rect width={600} height={360} rx={18} fill="#fffbe6" stroke={INK} strokeWidth={7} />
          <text x={30} y={60} fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill={RED}>MGA NAPANSIN NI LIZA</text>
          {items.map(([s, at, ok], i) => t < at ? null : (
            <g key={i} transform={`translate(30 ${120 + i * 62}) scale(${Math.min(1.05, pop(t, at, 12))})`}>
              <text fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={ok ? "#2e9e5e" : RED}>{ok ? "✓" : "✗"}</text>
              <text x={50} fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill={INK}>{s}</text>
            </g>
          ))}
        </g>
        {/* ribbon close-up inset */}
        {rib > 0 ? (
          <g transform={`translate(860 1530) scale(${Math.min(1.05, rib)})`}>
            <circle r={170} fill="#fff" stroke={INK} strokeWidth={8} />
            <g transform="translate(0 210) scale(1.6)"><Rose /></g>
            <circle r={170} fill="none" stroke={INK} strokeWidth={8} />
          </g>
        ) : null}
      </Svg>
      <Bubble t={t} at={EV.s3_whisper} italic size={40} text={<>“Magandang umaga, binibini.<br />Ako si Andres.”</>} style={{ top: 480, left: 90, opacity: 0.95 }} />
    </AbsoluteFill>
  );
};

// 4 ── the wallet, the chase, the wrong way, the house of roses
const S4: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s4_run) {
    return (
      <AbsoluteFill>
        <Shop t={t}
          children={<g>
            <g transform="translate(330 1320)"><Human kind="liza" face={t > EV.s4_wallet + 0.2 ? "shock" : "smile"} /></g>
            <g transform={`translate(${lerp(820, 1250, prog(t, 0.3, 2.6))} 1360)`}><Human kind="lolo" walk={t * 7} rose /></g>
          </g>}
          front={t > EV.s4_wallet ? <g transform={`translate(560 1290) scale(${Math.min(1.1, pop(t, EV.s4_wallet, 12))})`}><rect x={-70} y={-50} width={140} height={90} rx={12} fill="#6b4a2f" stroke={INK} strokeWidth={6} /><line x1={-70} y1={-10} x2={70} y2={-10} stroke={INK} strokeWidth={4} /></g> : null} />
      </AbsoluteFill>
    );
  }
  // street: camera pans right toward the house
  const pan = lerp(0, 900, prog(t, EV.s4_sign + 0.3, EV.s4_house + 0.4));
  const houseIn = t >= EV.s4_house;
  const count = Math.round(260 * prog(t, EV.s4_count, EV.s4_count + 1.4));
  return (
    <AbsoluteFill>
      <Svg>
        <defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3ff" /><stop offset="1" stopColor="#fff2d6" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#sky4)" />
        <g transform={`translate(${-pan} 0)`}>
          <rect x={-200} y={G} width={2600} height={600} fill="#cdbfa9" />
          <rect x={-200} y={G + 140} width={2600} height={460} fill="#6b6c74" />
          {/* shop front at left */}
          <rect x={-100} y={700} width={420} height={G - 700} fill="#e6f2e4" stroke={INK} strokeWidth={8} />
          <rect x={-120} y={660} width={460} height={80} fill="#3f9c6b" stroke={INK} strokeWidth={8} />
          <text x={110} y={714} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill="#fff">LIZA'S FLOWERS</text>
          {/* sign post */}
          <g transform="translate(560 1360)">
            <rect x={-10} y={-520} width={20} height={520} fill="#6b7280" stroke={INK} strokeWidth={4} />
            <path d="M 20 -500 L -260 -500 L -300 -460 L -260 -420 L 20 -420 Z" fill="#2f6fd0" stroke={INK} strokeWidth={6} />
            <text x={-130} y={-447} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill="#fff">← SEMENTERYO</text>
          </g>
          {/* the house with the rose fence */}
          <g transform="translate(1400 1360)">
            <rect x={-20} y={-560} width={520} height={560} fill="#f7d9b5" stroke={INK} strokeWidth={8} />
            <path d="M -60 -540 L 240 -780 L 540 -540 Z" fill="#c8553d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <rect x={300} y={-300} width={130} height={300} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
            <rect x={40} y={-420} width={200} height={170} fill="#cfe6ef" stroke={INK} strokeWidth={6} />
            {/* fence */}
            {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={-120 + i * 52} y={-200} width={22} height={200} fill="#fff" stroke={INK} strokeWidth={4} />)}
            <rect x={-130} y={-150} width={740} height={18} fill="#fff" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 48 }).map((_, i) => (t > EV.s4_count + i * 0.03 ? <circle key={i} cx={-110 + (i % 16) * 46 + rand(i) * 10} cy={-230 + Math.floor(i / 16) * 50 + rand(i, 1) * 20} r={18} fill={RED} stroke={INK} strokeWidth={3} /> : null))}
          </g>
        </g>
        {/* Lolo walks away (to the right, NOT the cemetery... the sign points right, he turns into the house) */}
        <g transform={`translate(${houseIn ? lerp(780, 980, prog(t, EV.s4_house, EV.s4_house + 2)) : lerp(560, 780, prog(t, EV.s4_run, EV.s4_house))} 1500)`} opacity={houseIn ? 1 - prog(t, EV.s4_house + 1.5, EV.s4_house + 2.2) : 1}>
          <Human kind="lolo" walk={t * 7} rose />
        </g>
        <g transform={`translate(${lerp(-150, 300, prog(t, EV.s4_run, EV.s4_house + 1))} 1560)`}><Human kind="liza" walk={t * 11} face="shock" armUp={0.3} /></g>
      </Svg>
      <Tag t={t} at={EV.s4_sign} until={EV.s4_house} text="HINDI SA SEMENTERYO" style={{ top: 520, left: 220 }} size={48} />
      {t > EV.s4_count ? <Tag t={t} at={EV.s4_count} text={`${count} ROSAS`} bg={YEL} color={INK} style={{ top: 480, left: 320 }} size={72} /> : null}
    </AbsoluteFill>
  );
};

// 5 ── the window: Lola Elena, the fog, the introduction, "Ikaw."
const S5: React.FC<{ t: number }> = ({ t }) => {
  const fog = t > EV.s5_fog ? Math.min(1, (t - EV.s5_fog) / 1.2) * (1 - 0.7 * prog(t, EV.s5_ikaw, EV.s5_ikaw + 1.5)) : 0;
  const bow = t > EV.s5_bow && t < EV.s5_smile ? Math.sin(Math.min(1, (t - EV.s5_bow) / 0.6) * Math.PI) * 14 : 0;
  const offer = t > EV.s5_bow + 0.5;
  const lolaFace = t > EV.s5_ikaw ? "happy" : t > EV.s5_smile ? "smile" : "neutral";
  const zoom = lerp(1, 1.12, prog(t, EV.s5_ikaw - 0.5, EV.s5_ikaw + 2));
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#f7d9b5" />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={0} y1={i * 220} x2={1080} y2={i * 220} stroke="#ecc79c" strokeWidth={6} />)}
        <g transform={`translate(540 980) scale(${zoom}) translate(-540 -980)`}>
          <defs><clipPath id="win"><rect x={110} y={430} width={860} height={860} rx={10} /></clipPath></defs>
          <rect x={110} y={430} width={860} height={860} fill="#fdf3e1" />
          <g clipPath="url(#win)">
            <rect x={110} y={430} width={860} height={860} fill="#efe1f5" />
            {[0, 1, 2].map((i) => <rect key={i} x={160 + i * 300} y={480} width={200} height={260} fill="#f7f0fb" stroke="#d8c6e6" strokeWidth={6} />)}
            {/* armchair */}
            <rect x={170} y={960} width={420} height={420} rx={60} fill="#b5654a" stroke={INK} strokeWidth={7} />
            <g transform="translate(380 1620) scale(1.2)"><Human kind="elena" face={lolaFace} mouth={(t > EV.s5_q && t < EV.s5_meron - 0.1) && Math.sin(t * 15) > 0} /></g>
            <rect x={150} y={1180} width={460} height={160} rx={40} fill="#c97a5e" stroke={INK} strokeWidth={7} />
            {t > EV.s5_smile + 0.4 ? <g transform="translate(430 1250) rotate(-95) scale(0.9)"><Rose /></g> : null}
            {/* fog around her head (memory) */}
            {fog > 0 ? Array.from({ length: 9 }).map((_, i) => { const a = i / 9 * Math.PI * 2 + t * 0.4; return <circle key={i} cx={380 + Math.cos(a) * 200} cy={1040 + Math.sin(a) * 140} r={48 + rand(i) * 22} fill="#ffffff" opacity={0.42 * fog} />; }) : null}
            <g transform={`translate(800 1660) scale(-1.2 1.2) rotate(${-bow} 0 -300)`}><Human kind="lolo" face={t > EV.s5_ikaw ? "happy" : "smile"} rose={offer && t < EV.s5_smile + 0.4} armUp={offer ? 0.6 : 0} mouth={((t > EV.s5_bow && t < EV.s5_smile) || (t > EV.s5_meron && t < EV.s5_ikaw + 0.6)) && Math.sin(t * 15) > 0} /></g>
            
          </g>
          {/* window frame */}
          <rect x={110} y={430} width={860} height={860} rx={10} fill="none" stroke="#7a4f2a" strokeWidth={30} />
          <line x1={540} y1={430} x2={540} y2={1290} stroke="#7a4f2a" strokeWidth={18} />
          <rect x={90} y={1280} width={900} height={60} rx={10} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
          {/* rose bushes under the window */}
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={100 + i * 58} cy={1380 + (i % 2) * 30} r={26} fill={RED} stroke={INK} strokeWidth={4} />)}
        </g>
        <rect y={1440} width={1080} height={480} fill="#8fbf7a" />
        {/* Liza outside, watching */}
        <g transform="translate(160 1900) scale(1.05)"><Human kind="liza" face={t > EV.s5_ikaw ? "happy" : t > EV.s5_alive ? "shock" : "neutral"} /></g>
        {t > EV.s5_ikaw + 0.2 ? [0, 1, 2].map((i) => { const p = ((t - EV.s5_ikaw) * 0.5 + i * 0.33) % 1; return <text key={i} x={560 + i * 70} y={760 - p * 200} fontSize={70} fill={RED} opacity={1 - p} fontFamily={DISPLAY} fontWeight={800}>♥</text>; }) : null}
      </Svg>
      <Tag t={t} at={EV.s5_alive} until={EV.s5_intro} text="BUHAY" bg="#2e9e5e" style={{ top: 360, left: 400 }} size={64} />
      <Bubble t={t} at={EV.s5_bow} until={EV.s5_smile + 0.2} size={40} text={<>Magandang umaga, binibini.<br />Ako si Andres. Para sa'yo ito.</>} style={{ top: 380, left: 160 }} />
      <Bubble t={t} at={EV.s5_q} until={EV.s5_meron} size={44} text={<>Ang guwapo mo naman.<br />May asawa ka na ba?</>} style={{ top: 380, left: 120 }} />
      <Bubble t={t} at={EV.s5_meron} until={EV.s5_ikaw - 0.05} size={60} text="Meron." style={{ top: 400, left: 640 }} />
      <Bubble t={t} at={EV.s5_ikaw} size={96} text="Ikaw. ♥" style={{ top: 360, left: 520, color: RED }} />
    </AbsoluteFill>
  );
};

// 6 ── 50 years, every Sunday "oo", the free rose, end card
const S6: React.FC<{ t: number }> = ({ t }) => {
  const counter = t >= EV.s6_counter;
  const card = t >= EV.s6_card;
  if (!counter) {
    const ooN = t > EV.s6_oo ? Math.min(5, Math.floor((t - EV.s6_oo) / 0.35) + 1) : 0;
    const photo = (x: number, y: number, rot: number, young: boolean, at: number, label: string) => t < at ? null : (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.min(1.05, pop(t, at, 10))})`}>
        <rect x={-230} y={-300} width={460} height={560} fill="#fff" stroke={INK} strokeWidth={8} />
        <rect x={-200} y={-270} width={400} height={420} fill={young ? "#d9d4c8" : "#f3e3c3"} />
        <clipPath id={`ph${label}`}><rect x={-200} y={-270} width={400} height={420} /></clipPath>
        <g clipPath={`url(#ph${label})`} filter={young ? "url(#sepia)" : undefined}>
          <g transform="translate(-80 260) scale(0.62)"><Human kind="lolo" young={young} face="happy" /></g>
          <g transform="translate(90 260) scale(0.62)"><Human kind="elena" young={young} veil={young} face="happy" /></g>
        </g>
        <text y={215} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={44} fill={INK}>{label}</text>
      </g>
    );
    return (
      <AbsoluteFill>
        <Svg>
          <defs><filter id="sepia"><feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0 0.35 0.69 0.17 0 0 0.27 0.53 0.13 0 0 0 0 0 1 0" /></filter></defs>
          <rect width={1080} height={1920} fill="#f3e6f0" />
          {Array.from({ length: 20 }).map((_, i) => <text key={i} x={rand(i) * 1080} y={(rand(i, 1) * 1920 + t * 40) % 1920} fontSize={40} fill="#e9c6dc" fontFamily={DISPLAY}>♥</text>)}
          {photo(310, 820, -5, true, 0.2, "1976")}
          {photo(770, 900, 4, false, 0.9, "NGAYON")}
          {/* calendar of Sundays with OO stamps */}
          {t > EV.s6_then ? (
            <g transform={`translate(540 1500) scale(${Math.min(1.05, pop(t, EV.s6_then, 10))})`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i} transform={`translate(${(i - 2) * 190} 0)`}>
                  <rect x={-85} y={-90} width={170} height={190} rx={12} fill="#fff" stroke={INK} strokeWidth={6} />
                  <rect x={-85} y={-90} width={170} height={48} rx={12} fill={RED} stroke={INK} strokeWidth={6} />
                  <text y={-56} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill="#fff">LINGGO</text>
                  {i < ooN ? <text y={60} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={64} fill="#2e9e5e" transform={`rotate(-12) scale(${Math.min(1.1, pop(t, EV.s6_oo + i * 0.35, 12))})`}>OO ♥</text> : <g transform="translate(0 80) rotate(-70) scale(0.5)"><Rose ribbon={false} /></g>}
                </g>
              ))}
            </g>
          ) : null}
        </Svg>
        <Tag t={t} at={0.5} text="50 TAON" bg={YEL} color={INK} style={{ top: 1180, left: 380 }} size={72} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Shop t={t}
        children={<g transform="translate(330 1320)"><Human kind="liza" face="happy" /></g>}
        front={<g transform="translate(620 1300)">
          <g transform="rotate(-80) scale(1.5)"><Rose /></g>
          {t > EV.s6_libre ? <g transform={`translate(60 60) scale(${Math.min(1.08, pop(t, EV.s6_libre, 12))}) rotate(-6)`}><rect x={-40} y={0} width={340} height={130} rx={14} fill="#fffbe6" stroke={INK} strokeWidth={6} /><text x={130} y={52} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={32} fill={INK}>PARA KAY LOLO</text><text x={130} y={104} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill={RED}>LIBRE ♥</text></g> : null}
        </g>} />
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(60,20,40,${0.62 * Math.min(1, (t - EV.s6_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s6_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 64px/1.15 ${DISPLAY}`, color: INK }}>Hanggang kailan mo<br />kayang manligaw?</div>
            <div style={{ font: `800 50px ${DISPLAY}`, color: "#fff", marginTop: 26, textShadow: "0 4px 0 rgba(0,0,0,.4)" }}>I-comment sa ibaba. ♥</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  switch (scene.id) {
    case 1: return <S1 t={t} />;
    case 2: return <S2 t={t} />;
    case 3: return <S3 t={t} />;
    case 4: return <S4 t={t} />;
    case 5: return <S5 t={t} />;
    default: return <S6 t={t} />;
  }
};
