import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, SceneData } from "../util";

const G = 1420;
const RED = "#e5484d";
const SEPIA = "sepia(0.85) saturate(0.8) brightness(0.95)";
const Svg: React.FC<{ children: React.ReactNode; filter?: string }> = ({ children, filter }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", filter }}>{children}</svg>;
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at: a, text, style, bg = RED, color = "#fff", size = 44, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, a, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;
const Bubble: React.FC<{ t: number; at: number; text: React.ReactNode; style?: React.CSSProperties; size?: number; until?: number }> = ({ t, at: a, text, style, size = 48, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, a, 13))}) rotate(-2deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 34, padding: "12px 28px", font: `800 ${size}px/1.15 ${DISPLAY}`, color: INK, boxShadow: "0 8px 0 rgba(0,0,0,.2)", textAlign: "center", whiteSpace: "nowrap", ...style }}>{text}</div>;

/** a flip-flop seen from above; origin centre; side L/R mirrors it; faded = 60 years old */
export const Slipper: React.FC<{ side?: "L" | "R"; faded?: boolean; s?: number; rot?: number }> = ({ side = "L", faded, s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${side === "R" ? -s : s} ${s})`}>
    <path d="M -38 -110 Q 10 -130 34 -96 Q 52 -40 40 40 Q 30 112 -6 118 Q -44 112 -46 40 Q -54 -40 -38 -110 Z" fill={faded ? "#9fb6c9" : "#3a7bd5"} stroke={INK} strokeWidth={7} />
    <path d="M -2 -78 L -40 -10 M -2 -78 L 34 -6" stroke={faded ? "#d9cfa8" : "#f2f2f2"} strokeWidth={12} strokeLinecap="round" />
    <circle cx={-2} cy={-78} r={7} fill={INK} />
    <g transform="translate(6 60)">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 13} cy={Math.sin((a * Math.PI) / 180) * 13} r={10} fill={faded ? "#e6d98a" : "#ffd23f"} stroke={INK} strokeWidth={2} />)}<circle r={7} fill="#f2994a" /></g>
  </g>
);
/** the little box with the hand-drawn yellow flower (the clue) */
const FlowerBox: React.FC<{ open?: number; s?: number }> = ({ open = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-70} y={-60} width={140} height={60} fill="#b07a45" stroke={INK} strokeWidth={5} />
    <g transform={`translate(-70 -60) rotate(${-open * 70})`}><rect x={0} y={-16} width={140} height={18} fill="#c58a52" stroke={INK} strokeWidth={5} /></g>
    <g transform="translate(0 -30)">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r={7} fill="#ffd23f" stroke={INK} strokeWidth={2} />)}</g>
    <path d="M 40 -60 l 14 -14 l 4 18 Z" fill="#ffd23f" stroke={INK} strokeWidth={3} />
  </g>
);
/** Aling Coring's front porch; the window shows the shelf with the flower box */
const Porch: React.FC<{ t: number; dawn?: boolean; door?: number; inWindow?: React.ReactNode; children?: React.ReactNode }> = ({ dawn = true, door = 0, inWindow, children }) => (
  <Svg>
    <defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dawn ? "#f7c59f" : "#bfe3ff"} /><stop offset="1" stopColor={dawn ? "#fde6c8" : "#fff2c8"} /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#dawn)" />
    <rect x={40} y={520} width={1000} height={G - 520} fill="#f3e3c3" stroke={INK} strokeWidth={8} />
    <path d="M 0 540 L 540 380 L 1080 540 Z" fill="#c8553d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {/* window with shelf + flower box */}
    <g transform="translate(250 820)">
      <defs><clipPath id="winc"><rect x={-170} y={-170} width={340} height={300} /></clipPath></defs>
      <rect x={-170} y={-170} width={340} height={300} fill="#fdf3e1" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={40} width={300} height={16} fill="#a77b4f" stroke={INK} strokeWidth={4} />
      <g transform="translate(70 40)"><FlowerBox s={0.8} /></g>
      <g clipPath="url(#winc)">{inWindow}</g>
      <path d="M -170 -170 Q -120 -20 -170 130 Z" fill="#e8a0bf" opacity={0.9} /><path d="M 170 -170 Q 120 -20 170 130 Z" fill="#e8a0bf" opacity={0.9} />
      <line x1={0} y1={-170} x2={0} y2={130} stroke={INK} strokeWidth={6} />
    </g>
    {/* door */}
    <rect x={600} y={760} width={300} height={G - 760} fill="#5a3f28" stroke={INK} strokeWidth={8} />
    <g transform={`translate(600 760) scale(${1 - door * 0.85} 1)`}><rect x={0} y={0} width={300} height={G - 760} fill="#8a5a36" stroke={INK} strokeWidth={8} /><circle cx={260} cy={(G - 760) / 2} r={12} fill="#e5c04a" /></g>
    <rect y={G} width={1080} height={500} fill="#cdbfa9" />
    <rect x={560} y={G + 10} width={380} height={70} rx={10} fill="#8a6d4c" stroke={INK} strokeWidth={6} />
    {children}
  </Svg>
);
/** Mang Islaw's room at night: lamp, table */
const Room: React.FC<{ children?: React.ReactNode; night?: boolean }> = ({ children, night = true }) => (
  <Svg>
    <rect width={1080} height={1920} fill={night ? "#3b3550" : "#e8dccb"} />
    <circle cx={540} cy={640} r={420} fill="#ffe6a8" opacity={night ? 0.25 : 0} />
    <rect y={G} width={1080} height={500} fill={night ? "#4a3b30" : "#a77b4f"} />
    <rect x={160} y={1180} width={760} height={40} rx={8} fill="#8a5a36" stroke={INK} strokeWidth={7} />
    {[200, 880].map((x) => <rect key={x} x={x - 10} y={1220} width={20} height={G - 1220} fill="#6b4529" stroke={INK} strokeWidth={4} />)}
    <g transform="translate(820 1180)"><rect x={-10} y={-200} width={20} height={200} fill="#555" /><path d="M -80 -200 L 80 -200 L 50 -280 L -50 -280 Z" fill="#e5c04a" stroke={INK} strokeWidth={6} /></g>
    {children}
  </Svg>
);
const Gate: React.FC<{ children?: React.ReactNode; sign?: number }> = ({ children, sign = 0 }) => (
  <Svg filter={SEPIA}>
    <rect width={1080} height={1920} fill="#dbe8f2" />
    <rect x={60} y={760} width={960} height={G - 760} fill="#eadfc8" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={120 + i * 230} y={820} width={150} height={120} fill="#b9d3e6" stroke={INK} strokeWidth={6} />)}
    <rect x={60} y={1000} width={60} height={G - 1000} fill="#5b6f5a" stroke={INK} strokeWidth={6} />
    <rect x={960} y={1000} width={60} height={G - 1000} fill="#5b6f5a" stroke={INK} strokeWidth={6} />
    <rect x={40} y={960} width={1000} height={70} rx={10} fill="#3f6b4a" stroke={INK} strokeWidth={7} />
    <text x={540} y={1008} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill="#fff">PAARALANG ELEMENTARYA</text>
    {sign > 0 ? <g transform={`translate(800 1240) scale(${Math.min(1.05, sign)})`}><rect x={-10} y={0} width={20} height={180} fill="#6b4529" /><rect x={-170} y={-120} width={340} height={130} rx={8} fill="#fff" stroke={INK} strokeWidth={6} /><text y={-62} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={32} fill={RED}>BAWAL ANG</text><text y={-20} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={32} fill={RED}>WALANG SAPIN</text></g> : null}
    <rect y={G} width={1080} height={500} fill="#cbb89a" />
    {children}
  </Svg>
);
const Counter: React.FC<{ t: number; n: number; at?: number }> = ({ t, n, at: a = 0.2 }) => t < a ? null : <div style={{ position: "absolute", top: 470, left: 50, background: "#fff", border: `5px solid ${INK}`, borderRadius: 14, padding: "8px 20px", font: `800 40px ${DISPLAY}`, color: INK, transform: `scale(${Math.min(1.06, pop(t, a, 12))})` }}>TSINELAS #{n.toLocaleString("en-US")} <span style={{ color: "#888" }}>/ 1,000</span></div>;

// 1 ── one left slipper every morning
const S1: React.FC<{ t: number }> = ({ t }) => {
  const drop = prog(t, EV.s1_drop, EV.s1_drop + 0.45);
  const zoom = lerp(1, 1.45, prog(t, EV.s1_flower - 0.3, EV.s1_flower + 1.0));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "750px 1460px" }}>
        <Porch t={t}>
          <g transform={`translate(750 ${lerp(900, 1455, drop)})`}><Slipper rot={-80} s={1.0} /></g>
        </Porch>
      </div>
      <Counter t={t} n={990} />
    </AbsoluteFill>
  );
};

// 2 ── Coring peeks; Nonoy places it and runs
const S2: React.FC<{ t: number }> = ({ t }) => {
  const walk = prog(t, EV.tw[0][1] - 1.2, EV.s2_run);
  const run = prog(t, EV.s2_run + 0.3, EV.s2_run + 2.0);
  const nx = t < EV.s2_run + 0.3 ? lerp(-150, 640, walk) : lerp(640, -250, run);
  const placed = t > EV.s2_run;
  return (
    <AbsoluteFill>
      <Porch t={t} inWindow={t > EV.s2_peek ? <g transform="translate(-80 330) scale(0.55)"><Human kind="coring" face={t > EV.tw[0][1] ? "shock" : "neutral"} /></g> : null}>
        {placed ? <g transform="translate(750 1455)"><Slipper rot={-80} /></g> : null}
        {t > EV.tw[0][1] - 1.2 ? at(nx, 1620, 1.2, <Human kind="nonoy" walk={t * (placed ? 14 : 6)} face={placed ? "happy" : "neutral"} armUp={!placed && walk > 0.9 ? 0.3 : 0} />, placed) : null}
      </Porch>
      <Counter t={t} n={995} />
    </AbsoluteFill>
  );
};

// 3 ── Lolo Islaw paints a flower each night
const S3: React.FC<{ t: number }> = ({ t }) => {
  const n = t > EV.s3_stack ? Math.min(12, 3 + Math.floor((t - EV.s3_stack) * 6)) : 3;
  return (
    <AbsoluteFill>
      <Room>
        {at(680, 1560, 1.15, <Human kind="islaw" mirror face="smile" glasses armUp={t > EV.s3_paint ? 0.35 + Math.sin(t * 9) * 0.08 : 0} />, true)}
        {at(260, 1640, 1.05, <Human kind="nonoy" face="happy" />)}
        <g transform="translate(470 1168)"><Slipper rot={-90} s={0.55} /></g>
        {Array.from({ length: n }).map((_, i) => <g key={i} transform={`translate(${320 - (i % 4) * 30} ${1160 - Math.floor(i / 4) * 24 - (i % 4) * 6})`}><Slipper rot={-90} s={0.55} /></g>)}
      </Room>
      <Counter t={t} n={998} />
    </AbsoluteFill>
  );
};

// 4 ── Coring storms over; the notebook of 1,000 boxes
const S4: React.FC<{ t: number }> = ({ t }) => {
  if (t >= EV.s4_book) {
    const ticks = Math.round(lerp(940, 999, prog(t, EV.s4_ticks - 1.2, EV.s4_ticks + 1.6)));
    return (
      <AbsoluteFill>
        <Room>
          <g transform={`translate(540 1000) scale(${Math.min(1.04, pop(t, EV.s4_book, 10))})`}>
            <rect x={-440} y={-430} width={880} height={720} rx={18} fill="#fffbe6" stroke={INK} strokeWidth={8} />
            <text x={0} y={-370} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>ISAULI: 1,000 ARAW</text>
            {Array.from({ length: 1000 }).map((_, i) => { const c = i % 40, r = Math.floor(i / 40); const x = -400 + c * 20, y = -330 + r * 24; const done = i < ticks; return <rect key={i} x={x} y={y} width={16} height={18} fill={done ? "#2e9e5e" : i === 999 ? YEL : "#fff"} stroke={i === 999 ? RED : "#999"} strokeWidth={i === 999 ? 3 : 1} />; })}
          </g>
        </Room>
        <Counter t={t} n={999} at={EV.s4_book} />
      </AbsoluteFill>
    );
  }
  const storm = prog(t, EV.s4_storm, EV.s4_book);
  return (
    <AbsoluteFill>
      <Porch t={t} dawn={false} door={t > EV.s4_storm ? 1 : 0}>
        <g transform="translate(750 1455)"><Slipper rot={-80} /></g>
        {at(lerp(750, 1250, storm), 1640, 1.2, <Human kind="coring" walk={t > EV.s4_storm ? t * 9 : null} face="shock" armUp={t < EV.s4_storm ? 0.45 : 0} />)}
      </Porch>
      <Bubble t={t} at={EV.s4_angry} until={EV.s4_storm + 0.4} size={46} text={<>"Isang tsinelas?<br />Biro ba 'to?"</>} style={{ top: 520, left: 380 }} />
    </AbsoluteFill>
  );
};

// 5 ── Islaw's confession: the barefoot boy, the sign, the one slipper, 1,000 days
const S5: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s5_flash) {
    return <AbsoluteFill><Room>{at(540, 1600, 1.2, <Human kind="islaw" face="sad" glasses />)}</Room></AbsoluteFill>;
  }
  if (t >= EV.s5_now) {
    return (
      <AbsoluteFill>
        <Room>{at(680, 1560, 1.15, <Human kind="islaw" mirror face="smile" glasses armUp={0.35 + Math.sin(t * 9) * 0.08} />, true)}<g transform="translate(470 1168)"><Slipper rot={-90} s={0.55} /></g></Room>
        <Tag t={t} at={EV.s5_now + 0.3} text="ISA BAWAT ARAW" bg="#3a7bd5" style={{ top: 520, left: 290 }} size={56} />
      </AbsoluteFill>
    );
  }
  const has = t > EV.s5_take + 1.0;
  const limp = has ? Math.abs(Math.sin(t * 5)) * 10 : 0;
  const day = t > EV.s5_days ? Math.min(1000, Math.round(1 + 999 * prog(t, EV.s5_days, EV.s5_now - 0.3))) : 0;
  return (
    <AbsoluteFill>
      <Gate sign={pop(t, EV.s5_sign, 10)}>
        {!has && t > EV.s5_take - 0.5 ? <g transform="translate(150 1480)"><Slipper rot={-70} s={0.8} /></g> : null}
        {at(has ? lerp(300, 620, prog(t, EV.s5_take + 1.0, EV.s5_days)) : 400, 1640 - limp, 1.25, <Human kind="yislaw" feet={has ? "left" : "bare"} walk={has ? t * 5 : null} face={has ? "smile" : "sad"} />)}
        {t > EV.s5_flower && t < EV.s5_days ? <g transform="translate(540 760) scale(1.4)"><circle r={110} fill="#fff" stroke={INK} strokeWidth={6} /><Slipper rot={-30} s={0.9} /></g> : null}
      </Gate>
      {day > 0 ? <div style={{ position: "absolute", top: 480, left: 330, background: "#fff", border: `6px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 56px ${DISPLAY}`, color: INK, filter: SEPIA }}>ARAW {day}</div> : null}
    </AbsoluteFill>
  );
};

// 6 ── "Hindi mo 'yon ninakaw." The girl, the gift, the box
const S6: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s6_girl) {
    return (
      <AbsoluteFill>
        <Room>
          {at(330, 1600, 1.15, <Human kind="coring" face="neutral" lookSide={Math.sin(t * 8) * 0.4} />)}
          {at(760, 1600, 1.15, <Human kind="islaw" face="shock" glasses />, true)}
        </Room>
        <Bubble t={t} at={EV.tw[5][1] - 1.9} size={50} text={`"Hindi mo 'yon ninakaw."`} style={{ top: 540, left: 150 }} />
      </AbsoluteFill>
    );
  }
  if (t < EV.s6_box) {
    const given = t > EV.s6_give;
    const walk = prog(t, EV.s6_walk, EV.s6_box);
    return (
      <AbsoluteFill>
        <Gate>
          {at(820, 1640, 1.2, <Human kind="yislaw" feet="bare" face="sad" />, true)}
          {given ? <g transform="translate(560 1560)"><Slipper rot={-70} s={0.8} /></g> : null}
          {at(lerp(480, -150, walk), 1660, 1.25, <Human kind="ycoring" back feet={given ? "right" : "shoes"} walk={walk > 0 ? t * 6 : null} />)}
        </Gate>
        <Tag t={t} at={EV.s6_girl} text="ANG BATANG BABAE · IBANG ANGGULO" bg="#7a4f2a" style={{ top: 500, left: 120 }} size={40} />
      </AbsoluteFill>
    );
  }
  const open = prog(t, EV.s6_box + 0.2, EV.s6_box + 1.2);
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#fdf3e1" />
        <rect y={1300} width={1080} height={620} fill="#a77b4f" />
        <g transform="translate(540 1300)"><FlowerBox open={open} s={3.2} /></g>
        {open > 0.6 ? <g transform={`translate(540 ${lerp(1250, 900, prog(t, EV.s6_box + 1.0, EV.s6_box + 2.2))})`}><Slipper side="R" faded rot={-15} s={1.8} /></g> : null}
      </Svg>
      <Tag t={t} at={EV.s6_box + 2.2} text="ANG KANAN · 60 TAON" bg={YEL} color={INK} style={{ top: 520, left: 290 }} size={56} />
    </AbsoluteFill>
  );
};

// 7 ── the knock; the original left; a pair again
const S7: React.FC<{ t: number }> = ({ t }) => {
  const card = t >= EV.s7_card;
  if (t >= EV.s7_pair) {
    return (
      <AbsoluteFill>
        <Porch t={t}>
          <g transform="translate(680 1440)"><Slipper faded rot={-8} s={1.4} /></g>
          <g transform="translate(820 1440)"><Slipper side="R" faded rot={8} s={1.4} /></g>
          {at(330, 1700, 1.15, <Human kind="coring" face="happy" />)}
        </Porch>
        <Counter t={t} n={1000} at={EV.s7_pair} />
        {card ? (
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(40,20,30,${0.62 * Math.min(1, (t - EV.s7_card) * 3)})` }}>
            <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s7_card, 11))})`, textAlign: "center" }}>
              <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 58px/1.15 ${DISPLAY}`, color: INK }}>May naibigay ka na bang<br />hindi mo inasahang<br />babalik?</div>
              <div style={{ font: `800 50px ${DISPLAY}`, color: "#fff", marginTop: 26 }}>I-comment sa ibaba. ♥</div>
            </div>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
    );
  }
  const open = prog(t, EV.s7_knock + 0.9, EV.s7_knock + 1.6);
  return (
    <AbsoluteFill>
      <Porch t={t} door={open}>
        {open > 0.3 ? at(760, 1700, 1.15, <Human kind="islaw" mirror face="smile" glasses armUp={0.4} />, true) : null}
        {open > 0.3 ? <g transform="translate(600 1300)"><Slipper faded rot={-30} s={0.8} /></g> : null}
        {at(330, 1700, 1.15, <Human kind="coring" face={open > 0.5 ? "happy" : "neutral"} />)}
      </Porch>
      {t > EV.s7_knock && t < EV.s7_knock + 1.0 ? <div style={{ position: "absolute", top: 900, left: 700, font: `800 60px ${DISPLAY}`, color: INK }}>tok tok tok</div> : null}
    </AbsoluteFill>
  );
};

const TWISTS = ["HINDI NAIWAN: INIIWAN", "SI MANG ISLAW ANG PASIMUNO", "ISANG LIBONG ARAW", "NINAKAW DAW NIYA", "ISA BAWAT ARAW = BAYAD", "HINDI NINAKAW: IBINIGAY", "NASA KAHON ANG KANAN · 60 TAON", "ITINAGO RIN NIYA ANG KALIWA"];
const Twists: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const list = EV.tw as number[][];
  const n = list.filter(([s, x]) => s < scene.id || (s === scene.id && t >= x)).length;
  const cur = list.findIndex(([s, x]) => s === scene.id && t >= x && t < x + 2.2);
  if (scene.id === 7 && t >= (EV.s7_card as number)) return null;
  return (
    <>
      {n > 0 ? <div style={{ position: "absolute", top: 70, right: 40, background: RED, color: "#fff", border: `4px solid ${INK}`, borderRadius: 30, padding: "6px 20px", font: `800 32px ${DISPLAY}`, transform: `scale(${cur >= 0 ? Math.max(1, Math.min(1.15, 1 + 0.15 * (1 - (t - list[cur][1]) * 2))) : 1})` }}>TWIST {n}/8</div> : null}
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
      default: return <S7 t={t} />;
    }
  })();
  return <AbsoluteFill>{body}<Twists scene={scene} t={t} /></AbsoluteFill>;
};
