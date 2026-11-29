import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, HumanKind, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, rand, SceneData } from "../util";

const G = 1420;
const RED = "#e5484d";
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{children}</svg>;
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at: a, text, style, bg = RED, color = "#fff", size = 44, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, a, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;
const Bubble: React.FC<{ t: number; at: number; text: React.ReactNode; style?: React.CSSProperties; size?: number; until?: number }> = ({ t, at: a, text, style, size = 46, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, a, 13))}) rotate(-2deg)`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 30, padding: "12px 26px", font: `800 ${size}px/1.15 ${DISPLAY}`, color: INK, boxShadow: "0 6px 0 rgba(0,0,0,.2)", whiteSpace: "nowrap", ...style }}>{text}</div>;
const Crow: React.FC<{ t: number; at: number; until?: number; style?: React.CSSProperties; size?: number }> = ({ t, at: a, until = 1e9, style, size = 110 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-8deg) scale(${Math.min(1.1, pop(t, a, 14))})`, font: `800 ${size}px ${DISPLAY}`, color: YEL, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", ...style }}>TIKILAOK!</div>;

/** Kulas the rooster, origin at the feet */
const Rooster: React.FC<{ t: number; crow?: boolean; bags?: boolean; tear?: number; s?: number }> = ({ t, crow, bags, tear = 0, s = 1 }) => {
  const beak = crow ? 16 + Math.abs(Math.sin(t * 20)) * 8 : 0;
  return (
    <g transform={`scale(${s})`}>
      {[-60, -20, 20].map((a, i) => <path key={i} d={`M -60 -110 Q ${-150 + i * 10} ${-220 + i * 30} ${-110 + i * 20} ${-120 + i * 10}`} fill="none" stroke={["#1f6b4a", "#2b2f45", "#7a3b1a"][i]} strokeWidth={24} strokeLinecap="round" />)}
      <ellipse cx={0} cy={-100} rx={80} ry={70} fill="#c0522e" stroke={INK} strokeWidth={7} />
      <ellipse cx={-10} cy={-95} rx={40} ry={44} fill="#e3a23b" stroke={INK} strokeWidth={5} />
      <rect x={30} y={-210} width={50} height={90} rx={24} fill="#e3a23b" stroke={INK} strokeWidth={6} />
      <g transform="translate(60 -230)">
        <circle r={48} fill="#f2c14e" stroke={INK} strokeWidth={6} />
        <path d="M -34 -36 Q -24 -76 -8 -44 Q 2 -84 16 -44 Q 30 -78 36 -34 Z" fill={RED} stroke={INK} strokeWidth={5} />
        <path d={`M 40 -6 L 78 ${-2} L 40 ${10 - beak * 0.2} Z`} fill="#f2994a" stroke={INK} strokeWidth={4} />
        {crow ? <path d={`M 40 12 L 74 ${16 + beak} L 40 ${20 + beak * 0.4} Z`} fill="#f2994a" stroke={INK} strokeWidth={4} /> : null}
        <path d="M 30 20 Q 36 52 22 56 Q 14 38 22 22 Z" fill={RED} stroke={INK} strokeWidth={4} />
        <circle cx={14} cy={-8} r={10} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={17} cy={-8} r={5} fill={INK} />
        {bags ? <g><path d="M 2 6 Q 14 16 26 6" fill="none" stroke="#6b4a8a" strokeWidth={5} /><path d="M 4 13 Q 14 21 24 13" fill="none" stroke="#6b4a8a" strokeWidth={4} /></g> : null}
        {tear > 0 ? <path d={`M 14 6 q -6 ${10 + tear * 40} 0 ${16 + tear * 40} q 6 -6 0 ${-16 - tear * 40} Z`} fill="#8fd0ff" stroke={INK} strokeWidth={2} /> : null}
      </g>
      {[-20, 20].map((x) => <path key={x} d={`M ${x} -34 L ${x} 0 M ${x} 0 l -14 6 M ${x} 0 l 14 6`} stroke="#f2994a" strokeWidth={8} strokeLinecap="round" />)}
    </g>
  );
};
/** the barangay street: Mang Ben's fence (left), Aling Mercy's house with the TV window (right) */
const Street: React.FC<{ night?: boolean; tv?: number; children?: React.ReactNode; t: number; inWindow?: React.ReactNode }> = ({ night, tv = 0.4, children, t, inWindow }) => (
  <Svg>
    <defs><linearGradient id={`st${night ? "n" : "d"}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#141a3a" : "#ffd9a0"} /><stop offset="1" stopColor={night ? "#2c2f5a" : "#bfe3ff"} /></linearGradient></defs>
    <rect width={1080} height={1920} fill={`url(#st${night ? "n" : "d"})`} />
    {night ? <circle cx={200} cy={520} r={50} fill="#fff6d6" /> : <circle cx={860} cy={520} r={80} fill="#fff3c4" />}
    {/* Mercy's house */}
    <g transform="translate(760 1420)">
      <rect x={-260} y={-620} width={520} height={620} fill={night ? "#4a4e72" : "#f7d9b5"} stroke={INK} strokeWidth={8} />
      <path d="M -290 -610 L 0 -800 L 290 -610 Z" fill={night ? "#3a3d5c" : "#2f6f9e"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <g transform="translate(-60 -400)">
        <defs><clipPath id="mwin"><rect x={-150} y={-120} width={300} height={220} /></clipPath></defs>
        <rect x={-150} y={-120} width={300} height={220} fill={night ? "#1b2040" : "#cfe6ef"} stroke={INK} strokeWidth={7} />
        <rect x={-150} y={-120} width={300} height={220} fill="#4aa8ff" opacity={tv * (0.5 + 0.5 * Math.abs(Math.sin(t * 7) * Math.sin(t * 3.1)))} />
        <g clipPath="url(#mwin)">{inWindow}</g>
        <line x1={0} y1={-120} x2={0} y2={100} stroke={INK} strokeWidth={6} />
      </g>
      <rect x={120} y={-300} width={110} height={300} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
    </g>
    {/* Mang Ben's fence + coop */}
    <g transform="translate(0 1420)">
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={20 + i * 60} y={-200} width={36} height={200} fill="#c9a36b" stroke={INK} strokeWidth={4} />)}
      <rect x={10} y={-160} width={440} height={20} fill="#c9a36b" stroke={INK} strokeWidth={4} />
      <g transform="translate(330 0)"><rect x={-90} y={-170} width={180} height={170} fill="#8a6d4c" stroke={INK} strokeWidth={6} /><path d="M -110 -160 L 0 -240 L 110 -160 Z" fill="#6b4529" stroke={INK} strokeWidth={6} /><rect x={-40} y={-110} width={80} height={110} fill="#2b1d12" /></g>
    </g>
    <rect y={G} width={1080} height={500} fill={night ? "#2a2c45" : "#cdbfa9"} />
    {children}
  </Svg>
);
const Clock: React.FC<{ x: number; y: number; h: number; m?: number; s?: number }> = ({ x, y, h, m = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill="#fffdf7" stroke={INK} strokeWidth={8} />
    <line x1={0} y1={0} x2={Math.sin(((h % 12) + m / 60) / 12 * Math.PI * 2) * 36} y2={-Math.cos(((h % 12) + m / 60) / 12 * Math.PI * 2) * 36} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin((m / 60) * Math.PI * 2) * 52} y2={-Math.cos((m / 60) * Math.PI * 2) * 52} stroke={RED} strokeWidth={7} strokeLinecap="round" />
    <circle r={7} fill={INK} />
  </g>
);

// 1 ── nobody wakes up: the barangay is late
const S1: React.FC<{ t: number }> = ({ t }) => {
  const runners: HumanKind[] = ["kid1", "kid2", "kuya", "ana", "papa"];
  return (
    <AbsoluteFill>
      <Street t={t} tv={0.15}>
        <g transform="translate(220 1220)"><Rooster t={t} bags s={0.9} /></g>
        {runners.map((k, i) => { const x = ((t * 420 + i * 300) % 1500) - 200; return <g key={i}>{at(x, 1700 - (i % 2) * 60, 1.05, <Human kind={k} walk={t * 14 + i} face="shock" bag={i < 2} />)}{k === "kuya" ? <rect x={x + 70} y={1700 - 540} width={60} height={10} fill="#3a7bd5" /> : null}</g>; })}
        <Clock x={130} y={560} h={7} m={30} />
      </Street>
      <Tag t={t} at={EV.s1_late} text="LATE!" style={{ top: 520, left: 220 }} size={80} />
    </AbsoluteFill>
  );
};

// 2 ── Kulas, the official alarm clock; eyebags
const S2: React.FC<{ t: number }> = ({ t }) => {
  const zoom = lerp(1, 1.5, prog(t, EV.s2_eyes - 0.6, EV.s2_eyes + 0.6));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "280px 1000px" }}>
        <Street t={t} tv={0.35}>
          <g transform="translate(220 1220)"><Rooster t={t} bags s={1.3} /></g>
          {at(560, 1720, 1.1, <Human kind="ben" face="sad" />)}
          {t > EV.s2_eyes ? <circle cx={300} cy={930} r={70} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray="20 12" /> : null}
        </Street>
      </div>
      <Tag t={t} at={EV.s2_card} until={EV.s2_eyes} text="KULAS · OPISYAL NA ALARM CLOCK" bg={YEL} color={INK} style={{ top: 1700, left: 90 }} size={44} />
    </AbsoluteFill>
  );
};

// 3 ── vet, albularyo, Father: nothing works
const S3: React.FC<{ t: number }> = ({ t }) => {
  const who: [HumanKind, number, number][] = [["vet", EV.s3_vet, EV.s3_alb], ["lola", EV.s3_alb, EV.s3_father], ["padre", EV.s3_father, 1e9]];
  const cur = who.find(([, a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill>
      <Street t={t} tv={0.35}>
        <g transform="translate(220 1220)"><Rooster t={t} bags s={1.0} /></g>
        {at(560, 1720, 1.1, <Human kind="ben" face="shock" armUp={0.5 + Math.sin(t * 10) * 0.2} />)}
        {cur ? at(860, 1720, 1.1, <Human kind={cur[0]} face="neutral" armUp={0.6} />, true) : null}
        {cur && cur[0] === "lola" ? Array.from({ length: 8 }).map((_, i) => { const p = ((t - cur[1]) * 0.8 + i * 0.12) % 1; return <circle key={i} cx={740 + Math.sin(i + t * 3) * 40} cy={1160 - p * 300} r={20 + p * 30} fill="#ddd" opacity={0.7 * (1 - p)} />; }) : null}
        {cur && cur[0] === "padre" ? Array.from({ length: 10 }).map((_, i) => { const p = ((t - cur[1]) * 1.5 + rand(i) ) % 1; return <circle key={i} cx={lerp(720, 300, p) + rand(i, 2) * 40} cy={1150 - Math.sin(p * Math.PI) * 120 + rand(i, 3) * 40} r={8} fill="#8fd0ff" />; }) : null}
      </Street>
      <Bubble t={t} at={EV.s3_vet + 0.3} until={EV.s3_alb} text={`"Normal po lahat."`} style={{ top: 1040, left: 560 }} />
      <Bubble t={t} at={EV.s3_alb + 0.3} until={EV.s3_father} text={`"Nausog 'yan."`} style={{ top: 1040, left: 600 }} />
      <Tag t={t} at={EV.s3_none} text="WALA PA RIN" style={{ top: 520, left: 300 }} size={70} />
    </AbsoluteFill>
  );
};

/** the TV inside Mercy's window */
const TV: React.FC<{ t: number; ep?: boolean }> = ({ t, ep }) => (
  <g transform="translate(-60 40)">
    <rect x={-70} y={-60} width={140} height={90} rx={8} fill="#222" stroke={INK} strokeWidth={4} />
    <rect x={-62} y={-52} width={124} height={74} fill="#6ab7ff" opacity={0.8 + 0.2 * Math.sin(t * 9)} />
    {ep ? <text y={-6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={22} fill="#fff">EP 14 ♥</text> : null}
  </g>
);
// 4 ── TWIST 1: the empty coop; Kulas at Mercy's window, watching a K-drama, crying
const S4: React.FC<{ t: number }> = ({ t }) => {
  const pan = prog(t, EV.tw[0][1] - 0.6, EV.tw[0][1] + 0.6);
  const tear = t > EV.s4_cry ? prog(t, EV.s4_cry, EV.s4_cry + 1.2) : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${lerp(0, -160, pan)}px, ${lerp(0, -80, pan)}px) scale(${lerp(1, 2.3, pan)})`, transformOrigin: "700px 1040px" }}>
        <Street t={t} night tv={0.9} inWindow={pan > 0.3 ? <g><TV t={t} ep={t > EV.s4_ep} /><g transform="translate(80 100)"><Rooster t={t} tear={tear} s={0.6} /></g></g> : null}>
          {pan < 0.5 ? at(560, 1720, 1.1, <Human kind="ben" face={t > EV.s4_empty ? "shock" : "neutral"} armUp={0.4} />) : null}
          <path d={`M 620 1270 L 380 1300 L 380 1380 Z`} fill="#fff6a8" opacity={0.45} />
        </Street>
      </div>
      <Tag t={t} at={EV.s4_empty} until={EV.tw[0][1]} text="WALANG LAMAN!" style={{ top: 520, left: 300 }} size={64} />
    </AbsoluteFill>
  );
};

// 5 ── TWIST 2: Mercy turns the TV on purpose; night shift; 4:00 AM "TIKILAOK!"
const S5: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s5_flash) {
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#3b3550" />
          <rect x={620} y={640} width={360} height={300} fill="#1b2040" stroke={INK} strokeWidth={8} />
          <g transform="translate(800 920)"><Rooster t={t} s={0.6} /></g>
          <rect y={G} width={1080} height={500} fill="#4a3b30" />
          <g transform={`translate(560 1240) rotate(${lerp(0, 35, prog(t, EV.s5_tv, EV.s5_tv + 1.2))})`}><rect x={-120} y={-90} width={240} height={150} rx={10} fill="#222" stroke={INK} strokeWidth={6} /><rect x={-108} y={-78} width={216} height={126} fill="#6ab7ff" /><text y={-6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#fff">K-DRAMA</text></g>
          {at(300, 1720, 1.15, <Human kind="mercy" face="smile" armUp={0.35} />)}
        </Svg>
        <Tag t={t} at={EV.s5_shift} text="NIGHT SHIFT · CALL CENTER" bg="#6c5ce7" style={{ top: 520, left: 160 }} size={48} />
      </AbsoluteFill>
    );
  }
  const woke = t > EV.s5_crow;
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#2c2f5a" />
        <rect x={120} y={1260} width={620} height={120} rx={20} fill="#f2e3c9" stroke={INK} strokeWidth={6} />
        <rect x={100} y={1230} width={160} height={90} rx={20} fill="#fff" stroke={INK} strokeWidth={5} />
        <Clock x={860} y={620} h={4} m={0} />
        {woke ? at(440, 1720 - Math.abs(Math.sin((t - EV.s5_crow) * 6)) * 60, 1.15, <Human kind="mercy" face="shock" armUp={0.9} />) : <g transform="translate(700 1300) rotate(-90)"><Human kind="mercy" face="neutral" /></g>}
        {!woke ? <text x={600} y={1100} fontFamily={DISPLAY} fontWeight={800} fontSize={60} fill="#fff">z z z</text> : null}
      </Svg>
      <Tag t={t} at={EV.s5_flash} text="4:00 AM · KAKATULOG PA LANG" bg="#3a7bd5" style={{ top: 480, left: 120 }} size={44} />
      <Crow t={t} at={EV.s5_crow} style={{ top: 780, left: 130 }} />
    </AbsoluteFill>
  );
};

// 6 ── the deal; alarm clocks; TWIST 3: 4 AM, Mang Ben crowing at the corner
const S6: React.FC<{ t: number }> = ({ t }) => {
  const card = t >= EV.s6_card;
  if (t < EV.s6_clocks) {
    return (
      <AbsoluteFill>
        <Street t={t} tv={0.1}>
          <g transform="translate(220 1220)"><Rooster t={t} crow={t > EV.s6_deal + 1.2} s={1.0} /></g>
          {at(470, 1720, 1.1, <Human kind="ben" face="happy" armUp={0.3} />)}
          {at(720, 1720, 1.1, <Human kind="mercy" face="happy" armUp={0.3} />, true)}
          <Clock x={130} y={560} h={7} m={0} />
        </Street>
        <Tag t={t} at={EV.s6_deal} text="KASUNDUAN: 7:00 AM" bg="#2e9e5e" style={{ top: 520, left: 300 }} size={56} />
      </AbsoluteFill>
    );
  }
  if (t < EV.s6_night) {
    const ppl: HumanKind[] = ["kid1", "kuya", "nena", "papa", "ana"];
    return (
      <AbsoluteFill>
        <Street t={t} tv={0.1}>
          {ppl.map((k, i) => <g key={i}>{at(130 + i * 200, 1720, 0.95, <Human kind={k} face="happy" armUp={0.6} />)}<g transform={`translate(${130 + i * 200 + 80} ${1720 - 470})`}><Clock x={0} y={0} h={7} s={0.45} /></g></g>)}
        </Street>
        <Tag t={t} at={EV.s6_clocks} text="BAGONG ALARM CLOCK!" bg={YEL} color={INK} style={{ top: 520, left: 240 }} size={52} />
      </AbsoluteFill>
    );
  }
  const reveal = t > EV.s6_ben;
  return (
    <AbsoluteFill>
      <Street t={t} night tv={0.2} inWindow={<g transform="translate(-60 110) scale(0.5)"><Human kind="mercy" face="neutral" /></g>}>
        <Clock x={880} y={560} h={4} m={0} />
        <g transform="translate(220 1220)"><Rooster t={t} s={1.0} /></g>
        <rect x={0} y={1520} width={1080} height={400} fill="#1b1d35" />
        {reveal ? at(560, 1780, 1.2, <Human kind="ben" face="happy" armUp={0.95} mouth />) : <g transform="translate(560 1780) scale(1.2)" opacity={0.95}><path d="M -110 0 L -100 -400 Q 0 -600 100 -400 L 110 0 Z" fill="#0d0f20" /></g>}
      </Street>
      <Crow t={t} at={EV.s6_ben - 0.2} until={EV.s6_card} style={{ top: 900, left: 140 }} />
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(20,20,40,${0.62 * Math.min(1, (t - EV.s6_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s6_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 60px/1.15 ${DISPLAY}`, color: INK }}>Sino ang alarm clock<br />sa bahay ninyo?</div>
            <div style={{ font: `800 50px ${DISPLAY}`, color: "#fff", marginTop: 26 }}>I-comment sa ibaba. ♥</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const TWISTS = ["NANONOOD NG K-DRAMA", "SINADYA NI ALING MERCY", "SI MANG BEN NA ANG TUMITILAOK"];
const Overlay: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const list = EV.tw as number[][];
  const n = list.filter(([s, x]) => s < scene.id || (s === scene.id && t >= x)).length;
  const cur = list.findIndex(([s, x]) => s === scene.id && t >= x && t < x + 2.2);
  if (scene.id === 6 && t >= (EV.s6_card as number)) return null;
  return (
    <>
      {n > 0 ? <div style={{ position: "absolute", top: 70, right: 40, background: RED, color: "#fff", border: `4px solid ${INK}`, borderRadius: 30, padding: "6px 20px", font: `800 32px ${DISPLAY}` }}>TWIST {n}/3</div> : null}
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
      default: return <S6 t={t} />;
    }
  })();
  return <AbsoluteFill>{body}<Overlay scene={scene} t={t} /></AbsoluteFill>;
};
