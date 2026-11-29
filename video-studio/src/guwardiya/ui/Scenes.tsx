import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, HumanKind, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, SceneData } from "../util";

const G = 1400;
const RED = "#e5484d";
const GREEN = "#2e9e5e";
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{children}</svg>;
const Bubble: React.FC<{ t: number; at: number; text: React.ReactNode; style?: React.CSSProperties; size?: number; until?: number; bg?: string; color?: string }> = ({ t, at, text, style, size = 48, until = 1e9, bg = "#fff", color = INK }) =>
  t < at || t > until ? null : (
    <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, at, 13))}) rotate(-2deg)`, background: bg, border: `6px solid ${INK}`, borderRadius: 34, padding: "12px 28px", font: `800 ${size}px/1.15 ${DISPLAY}`, color, boxShadow: "0 8px 0 rgba(0,0,0,.2)", textAlign: "center", whiteSpace: "nowrap", ...style }}>{text}</div>
  );
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at, text, style, bg = RED, color = "#fff", size = 44, until = 1e9 }) =>
  t < at || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, at, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;
const Stamp: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; color?: string }> = ({ t, at, text, style, color = RED }) =>
  t < at ? null : <div style={{ position: "absolute", transform: `rotate(-8deg) scale(${lerp(2.2, 1, Math.min(1, (t - at) * 7))})`, opacity: Math.min(1, (t - at) * 7), border: `9px double ${color}`, color, borderRadius: 14, padding: "8px 26px", font: `800 70px/1 ${DISPLAY}`, background: "rgba(255,255,255,.85)", whiteSpace: "nowrap", ...style }}>{text}</div>;

/** the school gate set: sky, school building, gate arch, bell on the post */
const Gate: React.FC<{ t: number; night?: boolean; bell?: number; children?: React.ReactNode }> = ({ t, night, bell = -1, children }) => {
  const ring = bell >= 0 && t > bell && t < bell + 2.2;
  return (
    <Svg>
      <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? "#1d2650" : "#ffd9a8"} /><stop offset="1" stopColor={night ? "#3a3f73" : "#bfe3ff"} /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#skyg)" />
      {night ? <circle cx={860} cy={480} r={60} fill="#fff6d6" /> : <circle cx={850} cy={520} r={90} fill="#fff3c4" opacity={0.9} />}
      {/* school building */}
      <rect x={60} y={700} width={960} height={G - 700} fill={night ? "#4a4e78" : "#f3e3c3"} stroke={INK} strokeWidth={8} />
      <path d="M 40 710 L 540 560 L 1040 710 Z" fill={night ? "#5b3b3b" : "#c8553d"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={110 + (i % 4) * 230} y={780 + Math.floor(i / 4) * 200} width={140} height={120} fill={night ? (i === 6 ? "#ffe9a0" : "#2a2f55") : "#9fd0f0"} stroke={INK} strokeWidth={6} />)}
      {/* gate arch */}
      <rect x={60} y={1040} width={50} height={G - 1040} fill="#2f6f4f" stroke={INK} strokeWidth={6} />
      <rect x={970} y={1040} width={50} height={G - 1040} fill="#2f6f4f" stroke={INK} strokeWidth={6} />
      <rect x={40} y={1000} width={1000} height={70} rx={10} fill="#2f9e5e" stroke={INK} strokeWidth={7} />
      <text x={540} y={1048} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill="#fff">PAARALANG ELEMENTARYA NG SAN ISIDRO</text>
      {/* bell */}
      <g transform={`translate(85 1110) rotate(${ring ? Math.sin(t * 40) * 14 : 0})`}>
        <circle r={34} fill="#e5c04a" stroke={INK} strokeWidth={6} /><circle r={8} fill={INK} />
        {ring ? [0, 1, 2].map((k) => <path key={k} d={`M ${44 + k * 18} -20 Q ${54 + k * 18} 0 ${44 + k * 18} 20`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />) : null}
      </g>
      <rect y={G} width={1080} height={520} fill={night ? "#3b3b52" : "#cdbfa9"} />
      <rect y={G - 8} width={1080} height={16} fill="rgba(0,0,0,.15)" />
      {children}
    </Svg>
  );
};
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;

// 1 ── every student answers, except one
const S1: React.FC<{ t: number }> = ({ t }) => {
  const kids: HumanKind[] = ["kid1", "kid2", "ana", "tonton", "kid1", "kid2"];
  return (
    <AbsoluteFill>
      <Gate t={t}>
        {kids.map((k, i) => {
          const x = ((t * 230 + i * 260) % 1560) - 240;
          return <g key={i}>{at(x, 1560, 1.15, <Human kind={k} walk={t * 9 + i} face="happy" />)}{x > 380 && x < 760 ? <g transform={`translate(${x} 1140)`}><rect x={-95} y={-50} width={190} height={66} rx={30} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={INK}>Morning po!</text></g> : null}</g>;
        })}

        {at(850, 1700, 1.05, <Human kind="ernie" face="happy" armUp={0.6 + Math.sin(t * 7) * 0.15} />)}
        {at(lerp(-150, 440, prog(t, 0.2, 3.0)), 1820, 1.6, <Human kind="bea" walk={t < 3.0 ? t * 7 : null} face="neutral" pocket={t * 6} lookSide={-0.4} />)}
      </Gate>
      <Tag t={t} at={EV.s1_tag} text="3 TAON · 0 SAGOT" style={{ top: 1700, left: 270 }} size={64} />
    </AbsoluteFill>
  );
};

// 2 ── Bea: head down, hand in pocket, "suplada"; the bell (clue)
const S2: React.FC<{ t: number }> = ({ t }) => {
  const look = t > EV.s2_bell && t < EV.s2_bell + 0.9 ? -1 : -0.3;
  const days = t > EV.s2_counter ? ["ARAW 1", "ARAW 200", "ARAW 600"][Math.min(2, Math.floor((t - EV.s2_counter) / 0.5))] : "";
  return (
    <AbsoluteFill>
      <Gate t={t} bell={EV.s2_bell}>
        {t > EV.s2_supl ? <g>{at(780, 1500, 0.95, <Human kind="kid2" face="smile" />)}{at(960, 1500, 0.95, <Human kind="ana" face="smile" />, true)}</g> : null}
        {at(400, 1800, 1.75, <Human kind="bea" face="neutral" pocket={t * 6} lookSide={look} />)}
        {t > EV.s2_counter ? at(lerp(1300, 860, prog(t, EV.s2_counter, EV.s2_counter + 0.8)), 1820, 1.15, <Human kind="ernie" mirror face="happy" armUp={t > EV.s2_hi ? 0.6 + Math.sin(t * 7) * 0.15 : 0} />, true) : null}
      </Gate>
      <Tag t={t} at={EV.s2_name} until={EV.s2_supl} text="BEA · 10" bg={YEL} color={INK} style={{ top: 1640, left: 300 }} size={60} />
      {t > EV.s2_supl && t < EV.s2_counter ? ["SUPLADA", "suplada…"].map((s, i) => <Bubble key={i} t={t} at={EV.s2_supl + i * 0.4} text={s} size={34} style={{ top: 860 + i * 110, left: 640 + i * 60 }} />) : null}
      {days ? <Tag t={t} at={EV.s2_counter} text={days} bg="#3a7bd5" style={{ top: 1680, left: 90 }} size={52} /> : null}
      <Bubble t={t} at={EV.s2_hi} text="Magandang umaga, Bea!" size={44} style={{ top: 880, left: 360 }} />
    </AbsoluteFill>
  );
};

// 3 ── overheard: "she doesn't speak" → he assumes she is deaf
const S3: React.FC<{ t: number }> = ({ t }) => {
  const th = pop(t, EV.s3_thought, 8);
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#e8eef5" />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 200 - 40} y={560} width={120} height={600} fill="#d6e0ec" />)}
        <rect y={G} width={1080} height={520} fill="#b9c3cf" />
        {at(220, 1700, 1.05, <Human kind="mama" face="neutral" mouth={t < EV.s3_thought && Math.sin(t * 14) > 0} armUp={0.3} />)}
        {at(470, 1700, 1.0, <Human kind="nena" face="neutral" />, true)}
        {/* pillar + Ernie peeking */}
        {at(860, 1720, 1.05, <Human kind="ernie" mirror face={t > EV.s3_thought ? "sad" : t > EV.s3_stamp ? "shock" : "neutral"} lookSide={-0.6} />, true)}
        <rect x={700} y={500} width={110} height={G - 500 + 30} fill="#c9d2de" stroke={INK} strokeWidth={7} />
        {th > 0 ? (
          <g transform={`translate(620 700) scale(${Math.min(1.05, th)})`}>
            {[[150, 210, 14], [120, 170, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />)}
            <ellipse rx={230} ry={170} fill="#fff" stroke={INK} strokeWidth={6} strokeDasharray="14 10" />
            <g opacity={0.65}>
              <g transform="translate(-90 110) scale(0.42)"><Human kind="bea" face="neutral" /></g>
              <g transform="translate(110 -10)"><path d="M -30 -50 Q 30 -70 34 -10 Q 36 30 0 40 Q -10 60 -30 50" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><line x1={-60} y1={-70} x2={60} y2={70} stroke={RED} strokeWidth={12} strokeLinecap="round" /></g>
            </g>
            <text y={140} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill={RED}>AKALA NI MANG ERNIE</text>
          </g>
        ) : null}
      </Svg>
      <Stamp t={t} at={EV.s3_stamp} text="HINDI NAGSASALITA" style={{ top: 1560, left: 90 }} />
    </AbsoluteFill>
  );
};

/** a generic "good morning" sign: open hand moving out from the chin (not claimed as exact FSL) */
const SignHand: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => {
  const p = (t * 0.9) % 1;
  return (
    <g transform={`scale(${s})`}>
      <circle cy={-120} r={90} fill="#e2a878" stroke={INK} strokeWidth={6} />
      <circle cx={-30} cy={-130} r={9} fill={INK} /><circle cx={30} cy={-130} r={9} fill={INK} /><path d="M -22 -88 Q 0 -72 22 -88" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(${lerp(20, 120, p)} ${lerp(-60, 10, p)}) rotate(${lerp(-20, 20, p)})`}>
        <rect x={-34} y={-20} width={68} height={60} rx={16} fill="#e2a878" stroke={INK} strokeWidth={5} />
        {[-24, -8, 8, 24].map((x, k) => <rect key={k} x={x - 7} y={-72} width={14} height={56} rx={7} fill="#e2a878" stroke={INK} strokeWidth={4} />)}
        <rect x={-52} y={-10} width={20} height={44} rx={9} fill="#e2a878" stroke={INK} strokeWidth={4} transform="rotate(-35 -42 12)" />
      </g>
      {[0, 1].map((k) => <path key={k} d={`M ${150 + k * 24} -80 Q ${170 + k * 24} -40 ${150 + k * 24} 0`} fill="none" stroke="#3a7bd5" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
    </g>
  );
};

// 4 ── nights of practice on the phone
const S4: React.FC<{ t: number }> = ({ t }) => {
  const marks: [number, boolean][] = [[EV.s4_x1, false], [EV.s4_x2, false], [EV.s4_ok, true]];
  const last = marks.filter(([m]) => t > m).pop();
  return (
    <AbsoluteFill>
      <Gate t={t} night>
        {/* guard booth */}
        <rect x={620} y={1080} width={360} height={G - 1080} fill="#2b3f6b" stroke={INK} strokeWidth={7} />
        <rect x={660} y={1120} width={280} height={150} fill="#ffe9a0" stroke={INK} strokeWidth={6} />
        {at(560, 1760, 1.15, <Human kind="ernie" face={last && !last[1] ? "sad" : last ? "happy" : "neutral"} sign={t * 3} />)}
        {/* the phone */}
        <g transform="translate(250 1080) rotate(-4)">
          <rect x={-170} y={-280} width={340} height={560} rx={36} fill={INK} />
          <rect x={-150} y={-250} width={300} height={500} rx={20} fill="#dfe9f7" />
          <g transform="translate(-30 60)"><SignHand t={t} s={0.95} /></g>
          <rect x={-120} y={170} width={240} height={50} rx={10} fill="#fff" /><text y={204} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill={INK}>MAGANDANG UMAGA</text>
        </g>
        {last ? <text x={760} y={900} fontSize={170} fontFamily={DISPLAY} fontWeight={800} fill={last[1] ? GREEN : RED} transform={`translate(760 850) scale(${Math.min(1.1, pop(t, last[0], 12))}) translate(-760 -850)`}>{last[1] ? "✓" : "✗"}</text> : null}
      </Gate>
      <Tag t={t} at={EV.s4_cal} text="1 BUWAN NG PAG-AARAL" bg={YEL} color={INK} style={{ top: 1640, left: 170 }} size={52} />
    </AbsoluteFill>
  );
};

// 5 ── the bell: she hears
const S5: React.FC<{ t: number }> = ({ t }) => {
  const look = t > EV.s5_turn ? -1 : -0.3;
  const ears = t > EV.s5_ears && t < EV.s5_replay;
  const replay = t >= EV.s5_replay && t < EV.s5_q + 0.2;
  return (
    <AbsoluteFill>
      <Gate t={t} bell={EV.s5_bell}>
        {at(330, 1800, 1.4, <Human kind="ernie" face={t > EV.s5_stamp ? "shock" : "happy"} sign={t < EV.s5_bell ? t * 3 : 1.2} />)}
        {at(780, 1800, 1.6, <Human kind="bea" face={ears ? "shock" : "neutral"} pocket={t * 6} lookSide={look} ears={ears} />, true)}
        {t > EV.s5_q ? <text x={330} y={900} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={220} fill={YEL} stroke={INK} strokeWidth={8} transform={`translate(330 820) scale(${Math.min(1.1, pop(t, EV.s5_q, 10))}) translate(-330 -820)`}>?</text> : null}
      </Gate>
      <Stamp t={t} at={EV.s5_stamp} text="NARIRINIG NIYA!" style={{ top: 1600, left: 150 }} color={GREEN} />
      {replay ? (
        <div style={{ position: "absolute", top: 620, left: 130, width: 820, height: 640, background: "#000", border: `8px solid ${INK}`, borderRadius: 20, overflow: "hidden", transform: `scale(${Math.min(1.04, pop(t, EV.s5_replay, 10))})` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "translate(-64px, -679px) scale(0.76)", transformOrigin: "0 0" }}><S2 t={EV.s2_bell - 0.2 + ((t - EV.s5_replay) * 0.7) % 1.3} /></div>
          <div style={{ position: "absolute", left: 110, top: 120, width: 260, height: 260, border: `10px solid ${YEL}`, borderRadius: "50%" }} />
          <div style={{ position: "absolute", top: 14, left: 14, background: RED, color: "#fff", font: `800 32px ${DISPLAY}`, padding: "6px 16px", borderRadius: 8 }}>● REPLAY · ARAW 1</div>
          <div style={{ position: "absolute", bottom: 16, width: "100%", textAlign: "center", font: `800 46px ${DISPLAY}`, color: YEL, WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>NAPANSIN MO BA?</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 6 ── the hand in the pocket
const S6: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s6_strip) {
    const out = t > EV.s6_out;
    const zoom = lerp(1, 1.25, prog(t, 0, 2.5));
    return (
      <AbsoluteFill>
        <Gate t={t}>
          <g transform={`translate(540 1200) scale(${zoom}) translate(-540 -1200)`}>
            {at(560, 2080, 2.3, <Human kind="bea" face={out ? "smile" : "neutral"} pocket={out ? undefined : t * 9} sign={out ? (t - EV.s6_out) * 3 : undefined} lookSide={out ? 0 : -0.3} />)}
            {t > EV.s6_wiggle && !out ? <circle cx={740} cy={1530} r={130} fill="none" stroke={YEL} strokeWidth={14} strokeDasharray="30 16" /> : null}
          </g>
        </Gate>
        <Bubble t={t} at={EV.s6_bubble} size={48} bg="#e8f1ff" text={<>“Magandang umaga po,<br />Mang Ernie.”</>} style={{ top: 520, left: 150 }} />
      </AbsoluteFill>
    );
  }
  if (t < EV.s6_mom) {
    const labels = ["ARAW 1", "ARAW 87", "ARAW 365", "ARAW 640", "ARAW 1,000"];
    return (
      <AbsoluteFill style={{ background: "#1b1b22" }}>
        <Svg>
          {labels.map((l, i) => {
            const y = 420 + i * 270 - prog(t, EV.s6_strip, EV.s6_mom, (x) => x) * 120;
            return (
              <g key={i} opacity={Math.min(1, (t - EV.s6_strip - i * 0.25) * 4)}>
                <rect x={150} y={y} width={780} height={240} fill="#f3e3c3" stroke="#fff" strokeWidth={6} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={110} y={y + 10 + k * 30} width={22} height={16} rx={3} fill="#fff" />)}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={948} y={y + 10 + k * 30} width={22} height={16} rx={3} fill="#fff" />)}
                <g transform={`translate(330 ${y + 236}) scale(0.4)`}><Human kind="bea" face="neutral" pocket={t * 8 + i} /></g>
                <circle cx={360} cy={y + 170} r={36} fill="none" stroke={YEL} strokeWidth={6} />
                <g transform={`translate(720 ${y + 236}) scale(0.4) scale(-1 1)`}><Human kind="ernie" mirror face="happy" armUp={0.6} /></g>
                <text x={540} y={y + 50} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill={INK}>{l}</text>
              </g>
            );
          })}
        </Svg>
        <Tag t={t} at={EV.s6_strip + 0.3} text="3 TAONG SUMASAGOT" bg={GREEN} style={{ top: 1720, left: 230 }} size={52} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#fbe6d6" />
        <rect x={120} y={560} width={300} height={260} fill="#bfe3ff" stroke={INK} strokeWidth={7} />
        <rect y={G} width={1080} height={520} fill="#c9a27a" />
        {at(330, 1760, 1.2, <Human kind="mila" face="happy" sign={t * 3} />)}
        {at(760, 1760, 1.55, <Human kind="bea" face="happy" sign={t * 3 + 1} />, true)}
        {[0, 1, 2].map((i) => { const p = ((t - EV.s6_mom) * 0.5 + i * 0.33) % 1; return <text key={i} x={500 + i * 60} y={900 - p * 200} fontSize={60} fill={RED} opacity={1 - p} fontFamily={DISPLAY} fontWeight={800}>♥</text>; })}
      </Svg>
      <Tag t={t} at={EV.s6_mom} text="SI NANAY · ANG UNANG GURO" bg={YEL} color={INK} style={{ top: 1640, left: 150 }} size={48} />
    </AbsoluteFill>
  );
};

// 7 ── he signs back; she smiles; the whole gate signs
const S7: React.FC<{ t: number }> = ({ t }) => {
  const card = t >= EV.s7_card;
  const crowd: HumanKind[] = ["kid1", "kid2", "ana", "tonton", "kid1", "kid2"];
  const nKids = t < EV.s7_gate ? 0 : Math.min(crowd.length, 2 + Math.floor((t - EV.s7_gate) / 0.6));
  return (
    <AbsoluteFill>
      <Gate t={t}>
        {crowd.slice(0, nKids).map((k, i) => at(110 + i * 170, 1520, 0.95, <Human kind={k} face="happy" sign={t * 3 + i} />, i % 2 === 1))}
        {at(300, 1820, 1.35, <Human kind="ernie" face="happy" sign={t * 2.4} />)}
        {at(790, 1820, 1.6, <Human kind="bea" face={t > EV.s7_smile ? "happy" : "neutral"} sign={t > EV.s7_smile ? t * 3 : undefined} pocket={t > EV.s7_smile ? undefined : t * 6} />, true)}
        {t > EV.s7_smile ? [0, 1, 2].map((i) => { const p = ((t - EV.s7_smile) * 0.5 + i * 0.33) % 1; return <text key={i} x={560 + i * 60} y={900 - p * 200} fontSize={64} fill={RED} opacity={1 - p} fontFamily={DISPLAY} fontWeight={800}>♥</text>; }) : null}
      </Gate>
      <Tag t={t} at={EV.s7_tag} text="ARAW 1,001 · ♥ SAGOT" bg={GREEN} style={{ top: 1680, left: 220 }} size={56} />
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(20,30,60,${0.62 * Math.min(1, (t - EV.s7_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s7_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 62px/1.15 ${DISPLAY}`, color: INK }}>Sino ang tahimik na<br />bumabati sa'yo?</div>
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
    case 6: return <S6 t={t} />;
    default: return <S7 t={t} />;
  }
};
