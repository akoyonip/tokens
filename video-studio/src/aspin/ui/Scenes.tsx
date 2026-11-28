import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { EV, lerp, pop, prog, SceneData } from "../util";
import { COLLAR, Dog, Human, INK, Jeepney, Stop, YEL } from "./kit";

const G = 1290; // ground line for characters
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; rot?: number }> = ({ t, at, text, style, bg = "#fffdf7", color = INK, rot = -4 }) =>
  t < at ? null : (
    <div style={{ position: "absolute", transform: `rotate(${rot}deg) scale(${Math.min(1.08, pop(t, at, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 18, padding: "10px 26px", font: `800 46px/1.1 ${DISPLAY}`, boxShadow: "0 8px 0 rgba(0,0,0,.25)", whiteSpace: "nowrap", ...style }}>{text}</div>
  );
const jeepX = (t: number, at: number, d = 2.4) => lerp(1600, -600, prog(t, at, at + d, (x) => x));
const ListCard: React.FC<{ rows: string[]; t: number; at: number[] }> = ({ rows, t, at }) => (
  <g transform="translate(40 -280)">
    <rect width={360} height={270} rx={10} fill="#fffdf7" stroke={INK} strokeWidth={6} />
    <text x={180} y={42} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={28} fill={COLLAR}>BANTAY'S 5 O'CLOCK</text>
    {rows.map((r, i) => t >= at[i] ? <text key={r} x={30} y={88 + i * 30} fontFamily={DISPLAY} fontWeight={700} fontSize={24} fill={INK}>{r}</text> : null)}
  </g>
);

// 1 ── the hook
const S1: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Stop sky="golden" clockPop={t > EV.s1_chime ? Math.exp(-(t - EV.s1_chime) * 3) : 0}>
      {EV.s1_jeep.map((j) => t > j && t < j + 2.5 ? <g key={j} transform={`translate(${jeepX(t, j)} 1300) scale(1.35)`}><Jeepney wheel={t * 400} /></g> : null)}
      <g transform={`translate(300 ${G})`}><Dog wag={t * 2} look={t > EV.s1_jeep[0] && t < EV.s1_jeep[0] + 2.5 ? -8 : 0} /></g>
    </Stop>
    <Tag t={t} at={EV.s1_chime + 0.2} text="5:00 PM" bg={COLLAR} color="#fff" style={{ top: 470, left: 360 }} />
  </AbsoluteFill>
);
// 2 ── flashback: six years of pandesal
const S2: React.FC<{ t: number }> = ({ t }) => {
  const arrive = prog(t, 0, 1.2, Easing.out(Easing.cubic));
  const step = prog(t, 1.2, 2.2);
  const walkTo = prog(t, 2.2, EV.s2_split - 0.3, Easing.inOut(Easing.quad));
  const split = prog(t, EV.s2_split, EV.s2_split + 0.6);
  const off = prog(t, EV.s2_walk, EV.s2_walk + 3, Easing.in(Easing.quad));
  const benX = lerp(lerp(700, 520, walkTo), 1400, off), dogX = lerp(300, 1300, off);
  return (
    <AbsoluteFill style={{ filter: "sepia(0.35) saturate(1.1)" }}>
      <Stop sky="flash">
        {off < 0.2 ? <g transform={`translate(${lerp(1500, 640, arrive)} 1300) scale(1.35)`}><Jeepney wheel={(1 - arrive) * 300} /></g> : null}
        {step > 0 ? <g transform={`translate(${benX} ${G}) scale(0.9)`} opacity={Math.min(1, step * 2)}><Human kind="ben" face="happy" walk={walkTo > 0 && walkTo < 1 || off > 0 ? t * 7 : null} armUp={split > 0 && split < 1 ? 0.5 : 0} /></g> : null}
        <g transform={`translate(${dogX} ${G})`}><Dog run={off > 0 ? t * 9 : null} wag={t * (split > 0 ? 8 : 3)} /></g>
        {split > 0 && split < 1 ? <g transform={`translate(${lerp(benX + 60, dogX + 70, split)} ${lerp(G - 330, G - 200, split)})`}><ellipse rx={34} ry={22} fill="#e9b872" stroke={INK} strokeWidth={5} /></g> : null}
      </Stop>
      <Tag t={t} at={EV.s2_split - 1.6} text="6 YEARS · EVERY 5 PM" style={{ top: 470, left: 170 }} />
    </AbsoluteFill>
  );
};
// 3 ── the waiting
const S3: React.FC<{ t: number }> = ({ t }) => {
  const rained = t >= EV.s3_rain;
  const wet = prog(t, EV.s3_rain, EV.s3_rain + 1.2);
  const labels = ["DAY 1", "DAY 2", "WEEK 1"];
  const n = EV.s3_days.filter((d) => t >= d).length;
  return (
    <AbsoluteFill>
      <Stop sky={rained ? "rain" : "golden"} rain={wet} t={t}>
        {EV.s3_days.map((d) => t > d && t < d + 1.6 ? <g key={d} transform={`translate(${jeepX(t, d, 1.6)} 1300) scale(1.35)`}><Jeepney wheel={t * 500} /></g> : null)}
        <g transform={`translate(300 ${G})`}><Dog wag={0.5} wet={wet} look={8 + wet * 10} /></g>
      </Stop>
      {n > 0 ? <Tag t={t} at={EV.s3_days[n - 1]} text={labels[n - 1]} style={{ top: 470, left: 400 }} /> : null}
      <Tag t={t} at={EV.s3_rain + 0.3} text="RAIN OR SHINE" bg="#3a7bd5" color="#fff" rot={3} style={{ top: 700, left: 120 }} />
    </AbsoluteFill>
  );
};
// 4 ── the barangay takes turns
const S4: React.FC<{ t: number }> = ({ t }) => {
  const [nena, tanod, tonton] = EV.s4_people;
  const rainK = t > tanod && t < tanod + 3 ? Math.min(1, (t - tanod) * 3, (tanod + 3 - t) * 3) : 0;
  const listAt = [EV.s4_list, EV.s4_list + 0.25, EV.s4_list + 0.5, EV.s4_turns, EV.s4_turns + 0.25, EV.s4_turns + 0.5];
  const appear = (at: number) => Math.min(1, pop(t, at, 10));
  return (
    <AbsoluteFill>
      <Stop sky={rainK > 0.3 ? "rain" : "golden"} rain={rainK} t={t}
        list={t >= EV.s4_list ? <ListCard t={t} at={listAt} rows={["MON · ALING NENA", "TUE · TANOD", "WED · TONTON", "THU · KUYA JUN", "FRI · LOLA REMY", "SAT–SUN · EVERYONE"]} /> : null}>
        {t >= nena ? <g transform={`translate(590 ${G}) scale(${0.85 * appear(nena)})`}><Human kind="nena" bag /></g> : null}
        {t >= nena + 0.6 ? <g transform={`translate(400 ${G - 20})`}><rect x={-36} y={-50} width={72} height={50} rx={6} fill="#e9d3a6" stroke={INK} strokeWidth={5} /></g> : null}
        {t >= tanod ? <g transform={`translate(140 ${G}) scale(${0.85 * appear(tanod)})`}><Human kind="tanod" umbrella={rainK > 0 ? 1 : 0} /></g> : null}
        {t >= tonton ? <g transform={`translate(470 ${G}) scale(${appear(tonton)})`}><Human kind="tonton" book face="happy" /></g> : null}
        <g transform={`translate(300 ${G})`}><Dog wag={t * (t > nena ? 5 : 1)} look={t > tonton ? -6 : 0} /></g>
      </Stop>
      {t >= EV.s4_list ? (
        <div style={{ position: "absolute", top: 440, left: 90, right: 90, background: "#fffdf7", border: `6px solid ${INK}`, borderRadius: 22, padding: "18px 28px", transform: `rotate(-2deg) scale(${Math.min(1, pop(t, EV.s4_list, 11))})`, boxShadow: "0 10px 0 rgba(0,0,0,.25)" }}>
          <div style={{ font: `800 44px ${DISPLAY}`, color: COLLAR, textAlign: "center" }}>BANTAY'S 5 O'CLOCK</div>
          {["MON · ALING NENA", "TUE · TANOD", "WED · TONTON", "THU · KUYA JUN", "FRI · LOLA REMY", "SAT–SUN · EVERYONE"].map((r, i) => t >= listAt[i] ? <div key={r} style={{ font: `700 34px/1.35 ${DISPLAY}`, color: INK }}>✓ {r}</div> : null)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
// 5 ── the return
const S5: React.FC<{ t: number }> = ({ t }) => {
  const arrive = prog(t, EV.s5_jeep - 1.3, EV.s5_jeep, Easing.out(Easing.cubic));
  const benIn = prog(t, EV.s5_step, EV.s5_step + 0.6);
  const benX = lerp(680, 600, prog(t, EV.s5_step, EV.s5_run + 1.5, (x) => x));
  const runK = prog(t, EV.s5_run, EV.s5_run + 0.9, Easing.inOut(Easing.quad));
  const hug = t > EV.s5_run + 0.9;
  return (
    <AbsoluteFill>
      <Stop sky="dusk" clockPop={t > EV.s5_chime ? Math.exp(-(t - EV.s5_chime) * 3) : 0}>
        {t > EV.s5_jeep - 1.3 ? <g transform={`translate(${lerp(1500, 760, arrive)} 1300) scale(1.35)`}><Jeepney wheel={(1 - arrive) * 400} /></g> : null}
        {benIn > 0 ? <g transform={`translate(${benX} ${G}) scale(0.9)`} opacity={benIn}><Human kind="ben" cane bracelet face={t > EV.s5_run ? "happy" : "smile"} walk={t < EV.s5_run + 1.5 ? t * 4 : null} /></g> : null}
        <g transform={`translate(${lerp(300, benX - 120, runK)} ${G})`}><Dog run={runK > 0 && !hug ? t * 12 : null} wag={t * (hug ? 12 : 2)} jump={hug ? Math.abs(Math.sin((t - EV.s5_run) * 6)) * 40 : 0} /></g>
      </Stop>
      <Tag t={t} at={EV.s5_chime + 0.2} text="3 MONTHS LATER · 5:00 PM" bg={COLLAR} color="#fff" style={{ top: 470, left: 120 }} />
      {t >= EV.s5_bracelet && t < EV.s5_run ? (
        <div style={{ position: "absolute", top: 620, right: 80, width: 300, height: 300, borderRadius: 150, background: "#fffdf7", border: `6px solid ${INK}`, overflow: "hidden", transform: `scale(${Math.min(1, pop(t, EV.s5_bracelet, 11))})` }}>
          <div style={{ position: "absolute", top: 90, left: -20, width: 340, height: 120, background: "#e2a878", borderTop: `5px solid ${INK}`, borderBottom: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", top: 118, left: 50, width: 200, height: 64, background: "#fff", border: `5px solid ${INK}`, borderRadius: 10, font: `800 24px/54px ${DISPLAY}`, textAlign: "center", color: "#2f6fd0" }}>HOSPITAL</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
// 6 ── a whole barangay
const S6: React.FC<{ t: number }> = ({ t }) => {
  const walk = prog(t, EV.s6_crowd + 0.6, EV.s6_crowd + 6, (x) => x);
  const dx = walk * 260, w = walk > 0 && walk < 1 ? t * 5 : null;
  const card = t >= EV.s6_card;
  return (
    <AbsoluteFill>
      <Stop sky="dusk">
        <g transform={`translate(${dx} 0)`}>
          <g transform={`translate(90 ${G}) scale(0.75)`}><Human kind="lola" walk={w} /></g>
          <g transform={`translate(230 ${G}) scale(0.78)`}><Human kind="tanod" walk={w} face="happy" /></g>
          <g transform={`translate(560 ${G}) scale(0.8)`}><Human kind="nena" walk={w} face="happy" /></g>
          <g transform={`translate(700 ${G}) scale(0.78)`}><Human kind="kuya" walk={w} face="happy" /></g>
          <g transform={`translate(420 ${G}) scale(0.85)`}><Human kind="ben" cane walk={w} face="happy" /></g>
          <g transform={`translate(330 ${G}) scale(1.1)`}><Human kind="tonton" walk={w} face="happy" /></g>
          <g transform={`translate(520 ${G}) scale(0.9)`}><Dog run={w} wag={t * 10} /></g>
        </g>
      </Stop>
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(30,20,60,${0.55 * Math.min(1, (t - EV.s6_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s6_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 34px", font: `800 72px/1.1 ${DISPLAY}`, color: INK }}>Who's your Bantay?</div>
            <div style={{ font: `800 52px ${DISPLAY}`, color: "#fff", marginTop: 26, textShadow: "0 4px 0 rgba(0,0,0,.4)" }}>Tag them.</div>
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
