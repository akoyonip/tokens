import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, SceneData } from "../util";

const G = 1300;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{children}</svg>;

/** Kiko the parrot, origin at the feet on the perch */
export const Parrot: React.FC<{ t: number; talk?: boolean; flap?: number; tilt?: number }> = ({ t, talk, flap = 0, tilt = 0 }) => {
  const beak = talk ? Math.abs(Math.sin(t * 18)) * 10 : 0;
  const wing = flap > 0 ? Math.sin(t * 22) * 30 * flap : 0;
  return (
    <g transform={`rotate(${tilt})`}>
      <path d="M -20 -40 L -40 60 L 0 50 L 20 60 Z" fill="#3a7bd5" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-110} rx={62} ry={86} fill="#3fb950" stroke={INK} strokeWidth={7} />
      <g transform={`translate(-30 -110) rotate(${-wing})`}><ellipse cx={-10} cy={20} rx={30} ry={62} fill="#2e9e44" stroke={INK} strokeWidth={6} /><ellipse cx={-14} cy={66} rx={20} ry={18} fill="#3a7bd5" /></g>
      <circle cx={12} cy={-200} r={56} fill="#3fb950" stroke={INK} strokeWidth={7} />
      <path d="M -20 -250 Q 12 -268 46 -244 Q 30 -228 0 -232 Z" fill="#e5484d" />
      <ellipse cx={36} cy={-186} rx={18} ry={13} fill="#ffd23f" />
      <circle cx={26} cy={-208} r={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={29} cy={-208} r={7} fill={INK} /><circle cx={31} cy={-211} r={2.5} fill="#fff" />
      <path d={`M 58 -206 Q 92 -196 70 ${-170 + beak}`} fill="#f2c14e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 60 -186 Q 74 ${-176 + beak} 62 ${-168 + beak}`} fill="#d9a520" stroke={INK} strokeWidth={5} />
      {[-14, 14].map((x) => <path key={x} d={`M ${x} -26 L ${x - 12} 0 M ${x} -26 L ${x + 12} 0`} stroke="#f2a65a" strokeWidth={7} strokeLinecap="round" />)}
    </g>
  );
};
const Bubble: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; size?: number; until?: number }> = ({ t, at, text, style, size = 64, until = 1e9 }) =>
  t < at || t > until ? null : (
    <div style={{ position: "absolute", transform: `scale(${Math.min(1.1, pop(t, at, 13))}) rotate(-3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 40, padding: "16px 34px", font: `800 ${size}px/1.1 ${DISPLAY}`, color: INK, boxShadow: "0 8px 0 rgba(0,0,0,.2)", whiteSpace: "nowrap", ...style }}>{text}</div>
  );
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string }> = ({ t, at, text, style, bg = "#e5484d", color = "#fff" }) =>
  t < at ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, at, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 24px", font: `800 40px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;
const Notes: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => (t < at ? null : <g>{[0, 1, 2, 3].map((k) => { const p = ((t - at) * 0.7 + k * 0.25) % 1; return <text key={k} x={x + k * 40 + Math.sin((t + k) * 3) * 12} y={y - p * 220} fontSize={64} fontFamily={DISPLAY} fontWeight={800} fill="#e5484d" opacity={1 - p}>♪</text>; })}</g>);
const Clock: React.FC<{ x: number; y: number; night?: boolean }> = ({ x, y, night }) => (
  <g transform={`translate(${x} ${y})`}><circle r={62} fill={night ? "#d8dcef" : "#fffdf7"} stroke={INK} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-42} stroke={INK} strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={30} stroke="#e5484d" strokeWidth={9} strokeLinecap="round" /><circle r={7} fill={INK} /></g>
);
const Room: React.FC<{ wall: string; floor: string; children?: React.ReactNode; window?: string }> = ({ wall, floor, children, window }) => (
  <Svg>
    <rect width={1080} height={1920} fill={wall} />
    {window ? <g><rect x={640} y={420} width={330} height={360} fill={window} stroke={INK} strokeWidth={9} /><line x1={805} y1={420} x2={805} y2={780} stroke={INK} strokeWidth={8} /><line x1={640} y1={600} x2={970} y2={600} stroke={INK} strokeWidth={8} /></g> : null}
    <rect y={G} width={1080} height={620} fill={floor} />
    <rect y={G - 8} width={1080} height={16} fill="rgba(0,0,0,.15)" />
    {children}
  </Svg>
);
const Perch: React.FC<{ x: number; y: number; t: number; talk?: boolean; flap?: number; tilt?: number; cage?: boolean }> = ({ x, y, t, talk, flap, tilt, cage }) => (
  <g transform={`translate(${x} ${y})`}>
    {cage ? <g>{Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-150 + i * 37.5} y1={-330} x2={-150 + i * 37.5} y2={40} stroke="#8a8f99" strokeWidth={6} />)}<path d="M -160 -330 Q 0 -470 160 -330" fill="none" stroke="#8a8f99" strokeWidth={8} /><rect x={-170} y={30} width={340} height={30} rx={8} fill="#6b7280" stroke={INK} strokeWidth={5} /></g> : <g><line x1={-110} y1={0} x2={110} y2={0} stroke="#7a4f2a" strokeWidth={16} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={300} stroke="#7a4f2a" strokeWidth={14} /></g>}
    <Parrot t={t} talk={talk} flap={flap} tilt={tilt} />
  </g>
);

// 1 ── "RAMON!" at 6 AM
const S1: React.FC<{ t: number }> = ({ t }) => {
  const shout = t >= EV.s1_shout;
  const fam = shout ? "shock" : "smile";
  return (
    <AbsoluteFill>
      <Room wall="#fdf3dc" floor="#d8b48a" window="#ffd9a0">
        <Clock x={160} y={520} />
        <g transform={`translate(260 ${G})`}><Human kind="papa" face={fam} /></g>
        <g transform={`translate(470 ${G})`}><Human kind="mama" face={fam} /></g>
        <g transform={`translate(640 ${G})`}><Human kind="ana" face={fam} /></g>
        <rect x={150} y={1060} width={620} height={34} rx={10} fill="#a46a3c" stroke={INK} strokeWidth={7} />
        <Perch x={880} y={1000} t={t} talk={shout && t < EV.s1_shout + 0.9} flap={shout ? Math.max(0, 1 - (t - EV.s1_shout)) : 0} />
      </Room>
      <Bubble t={t} at={EV.s1_shout} text="RAMON!" size={110} style={{ top: 520, left: 470 }} />
      <Tag t={t} at={0.3} text="6:00 AM" style={{ top: 640, left: 60 }} />
    </AbsoluteFill>
  );
};
// 2 ── adopted from the rescue center
const S2: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Room wall="#dff3e4" floor="#b9c6a8">
      <rect x={60} y={560} width={960} height={90} rx={12} fill="#2f9e5e" stroke={INK} strokeWidth={7} />
      <text x={540} y={620} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill="#fff">ANIMAL RESCUE CENTER</text>
      <rect x={520} y={1010} width={520} height={290} fill="#c8a27a" stroke={INK} strokeWidth={7} />
      <g transform={`translate(860 ${G})`}><Human kind="kuya" face="smile" /></g>
      <g transform={`translate(${lerp(820, 640, prog(t, EV.s2_cage, EV.s2_cage + 1))} 1000) scale(0.7)`}><Perch x={0} y={0} t={t} cage tilt={Math.sin(t * 2) * 4} /></g>
      <g transform={`translate(230 ${G})`}><Human kind="mama" face="happy" /></g>
      <g transform={`translate(400 ${G})`}><Human kind="ana" face="happy" armUp={0.6} /></g>
    </Room>
    <Tag t={t} at={EV.s2_bell + 0.2} text="INAMPON · 3 BUWAN NA" bg="#2f9e5e" style={{ top: 700, left: 80 }} />
    <Bubble t={t} at={EV.s2_cage + 1.6} text="Ramon?" size={56} style={{ top: 760, left: 520 }} />
  </AbsoluteFill>
);
// 3 ── the clues
const S3: React.FC<{ t: number }> = ({ t }) => {
  const night = t >= EV.s3_night;
  const door = t >= EV.s3_door && !night;
  const clues = ["♪ sumisipol ng lumang kanta ng pag-ibig", "“Ingat ka, Ramon”", "“Good night, mahal”"];
  const at = [EV.s3_whistle, EV.s3_door + 0.5, EV.s3_night + 0.5];
  return (
    <AbsoluteFill>
      <Room wall={night ? "#2b2f55" : door ? "#f6e3c4" : "#ffe3a8"} floor={night ? "#1d2040" : "#d8b48a"} window={night ? "#151933" : "#ffd27a"}>
        {door ? <g><rect x={80} y={640} width={260} height={660} fill="#8a5a33" stroke={INK} strokeWidth={8} /><circle cx={300} cy={980} r={14} fill="#f2c94c" /><g transform={`translate(${lerp(260, 120, prog(t, EV.s3_door, EV.s3_door + 1.5))} ${G})`}><Human kind="papa" walk={t * 6} /></g></g> : null}
        <Perch x={700} y={1000} t={t} talk={(t > EV.s3_door && t < EV.s3_door + 1) || (t > EV.s3_night && t < EV.s3_night + 1)} tilt={night ? 8 : 0} />
        {!night && !door ? <Notes t={t} at={EV.s3_whistle} x={760} y={760} /> : null}
        {night ? <g>{[0, 1, 2].map((k) => <text key={k} x={820 + k * 40} y={760 - k * 40} fontSize={50} fontFamily={DISPLAY} fontWeight={800} fill="#c7cbe8">z</text>)}</g> : null}
      </Room>
      <Bubble t={t} at={EV.s3_door + 0.2} until={EV.s3_night - 0.1} text="Ingat ka, Ramon!" size={56} style={{ top: 640, left: 420 }} />
      <Bubble t={t} at={EV.s3_night + 0.2} text="Good night, mahal." size={56} style={{ top: 640, left: 380 }} />
      {t >= EV.s3_whistle - 0.3 ? (
        <div style={{ position: "absolute", top: 1360, left: 70, right: 70, background: "#fff8c4", border: `6px solid ${INK}`, borderRadius: 18, padding: "16px 26px", transform: "rotate(-1.5deg)" }}>
          <div style={{ font: `800 34px ${DISPLAY}`, color: "#e5484d" }}>MGA CLUE NI ANA</div>
          {clues.map((c, i) => t >= at[i] ? <div key={c} style={{ font: `700 34px/1.4 ${DISPLAY}`, color: INK }}>{i + 1}. {c}</div> : null)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
// 4 ── the first owner
const S4: React.FC<{ t: number }> = ({ t }) => {
  const push = prog(t, EV.s4_photo, EV.s4_photo + 5, Easing.inOut(Easing.sin));
  const folder = t >= EV.s4_folder;
  return (
    <AbsoluteFill>
      <Room wall="#3a2f45" floor="#5a4636">
        <path d="M 120 500 L 260 500 L 330 760 L 50 760 Z" fill="#ffd27a" opacity={0.25} />
        <rect x={120} y={430} width={140} height={70} rx={10} fill="#f2c94c" stroke={INK} strokeWidth={6} />
        <rect x={60} y={1100} width={960} height={40} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={7} />
        <g transform={`translate(240 ${G})`}><Human kind="ana" face={folder ? "sad" : "neutral"} armUp={folder ? 0 : 0.9} /></g>
        {!folder ? <rect x={300} y={830} width={44} height={80} rx={8} fill="#1b1b22" /> : null}
      </Room>
      {folder ? (
        <div style={{ position: "absolute", left: 300, top: 500, width: 700, transform: `scale(${(1 + push * 0.25) * Math.min(1, pop(t, EV.s4_folder, 10))})`, transformOrigin: "50% 40%" }}>
          <div style={{ background: "#f3d27a", border: `6px solid ${INK}`, borderRadius: 16, padding: 26 }}>
            <div style={{ font: `800 30px ${DISPLAY}`, color: "#7a4f2a" }}>TALAAN NG PAG-AMPON · KIKO</div>
            <div style={{ display: "flex", gap: 20, marginTop: 14, alignItems: "center" }}>
              <svg width={300} height={250} viewBox="0 0 300 250" style={{ background: "#efe1c4", border: `6px solid #fff`, boxShadow: "0 4px 0 rgba(0,0,0,.25)", filter: "sepia(0.6)", transform: "rotate(-3deg)" }}>
                <g transform="translate(90 245) scale(0.38)"><Human kind="ben" face="happy" /></g>
                <g transform="translate(190 245) scale(0.38)"><Human kind="lola" face="happy" /></g>
                <g transform="translate(150 120) scale(0.28)"><Parrot t={0} /></g>
              </svg>
              <div style={{ font: `800 38px/1.2 ${DISPLAY}`, color: INK }}><span style={{ whiteSpace: "nowrap", fontSize: 32 }}>UNANG MAY-ARI:</span><br />LOLA CELIA, 82<br /><span style={{ font: `700 28px ${DISPLAY}`, color: "#7a4f2a" }}>&amp; RAMON</span></div>
            </div>
          </div>
        </div>
      ) : null}
      <Tag t={t} at={EV.s4_photo} text="30 TAON NG MAGANDANG UMAGA" bg="#f2c94c" color={INK} style={{ top: 1000, left: 160 }} />
    </AbsoluteFill>
  );
};
// 5 ── the reunion
const S5: React.FC<{ t: number }> = ({ t }) => {
  const open = prog(t, EV.s5_open, EV.s5_open + 0.8, Easing.out(Easing.cubic));
  const whistling = t >= EV.s5_whistle;
  return (
    <AbsoluteFill>
      <Room wall="#e6dcf5" floor="#b8a7d0">
        <rect x={560} y={560} width={360} height={740} fill="#3b2d55" stroke={INK} strokeWidth={8} />
        {open > 0 ? <g transform={`translate(740 ${G}) scale(${0.95})`} opacity={open}><Human kind="lola" face={whistling ? "happy" : "shock"} armUp={whistling ? 0.7 : 0} /></g> : null}
        <rect x={560 + 360 * open * 0.98} y={560} width={360 * (1 - open * 0.98)} height={740} fill="#8a5a33" stroke={INK} strokeWidth={8} />
        <g transform={`translate(280 ${G})`}><Human kind="ana" face="smile" /></g>
        <g transform={`translate(110 ${G})`}><Human kind="mama" face="smile" /></g>
        <g transform="translate(440 1040) scale(0.72)"><Perch x={0} y={0} t={t} cage flap={whistling ? 0.6 : 0} /></g>
        {whistling ? <Notes t={t} at={EV.s5_whistle} x={520} y={700} /> : null}
        {open > 0 ? <g transform="translate(900 450)"><rect x={-70} y={-60} width={140} height={120} fill="#efe1c4" stroke={INK} strokeWidth={6} /><g transform="translate(-20 55) scale(0.18)"><Human kind="ben" face="happy" /></g><g transform="translate(25 55) scale(0.18)"><Human kind="lola" face="happy" /></g></g> : null}
      </Room>
      <Tag t={t} at={0.3} text="LINGGO" bg="#8b5cf6" style={{ top: 470, left: 90 }} />
    </AbsoluteFill>
  );
};
// 6 ── every Sunday, every 6 AM
const S6: React.FC<{ t: number }> = ({ t }) => {
  const nFlip = EV.s6_flips.filter((f) => t >= f).length;
  const call = t >= EV.s6_call;
  const card = t >= EV.s6_card;
  return (
    <AbsoluteFill>
      <Room wall="#fdf3dc" floor="#d8b48a" window="#ffd9a0">
        <Clock x={160} y={520} />
        <Perch x={760} y={1000} t={t} talk={call && t < EV.s6_call + 1.2} flap={call ? 0.4 : 0} />
        <g transform={`translate(${call ? 140 : 330} ${G})`}><Human kind="ana" face="happy" armUp={call ? 0.8 : 0} /></g>
      </Room>
      {!call ? (
        <div style={{ position: "absolute", top: 560, left: 300, width: 240, border: `6px solid ${INK}`, borderRadius: 18, overflow: "hidden", background: "#fffdf7", transform: `rotate(-4deg)` }}>
          <div style={{ background: "#e5484d", height: 56, font: `800 30px/56px ${DISPLAY}`, color: "#fff", textAlign: "center" }}>LINGGO</div>
          <div style={{ font: `800 80px/1.4 ${DISPLAY}`, color: INK, textAlign: "center" }}>{["1", "8", "15", "22"][Math.max(0, nFlip - 1)]}</div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 520, left: 250, width: 330, height: 560, borderRadius: 40, background: "#11151d", border: `8px solid ${INK}`, padding: 14, transform: `scale(${Math.min(1, pop(t, EV.s6_call, 11))})` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 28, background: "#e6dcf5", overflow: "hidden", position: "relative" }}>
            <svg width={300} height={420} viewBox="0 0 300 420" style={{ position: "absolute", top: 40 }}><g transform="translate(150 640) scale(0.95)"><Human kind="lola" face="happy" /></g></svg>
            <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", font: `800 19px ${DISPLAY}`, color: INK, whiteSpace: "nowrap" }}>LOLA CELIA · VIDEO CALL</div>
          </div>
        </div>
      )}
      <Bubble t={t} at={EV.s6_call + 0.4} text="Magandang umaga, Kiko!" size={46} style={{ top: 1100, left: 120 }} />
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(40,30,70,${0.6 * Math.min(1, (t - EV.s6_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s6_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 64px/1.15 ${DISPLAY}`, color: INK }}>Sino ang tatawagin<br />ng alaga mo?</div>
            <div style={{ font: `800 50px ${DISPLAY}`, color: "#fff", marginTop: 26, textShadow: "0 4px 0 rgba(0,0,0,.4)" }}>I-comment sa ibaba.</div>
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
