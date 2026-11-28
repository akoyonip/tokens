import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { MONO, SERIF } from "../fonts";
import { abs, EV, lerp, peso, prog, SceneData, TL } from "../util";

const OR = "#ff6a1a";
const shadow = "0 4px 18px rgba(0,0,0,.75)";

const TitleBlock: React.FC<{ cta?: boolean }> = ({ cta }) => (
  <div style={{ textShadow: shadow }}>
    <div style={{ font: `700 30px ${MONO}`, color: OR, letterSpacing: 9 }}>INSIDE THE MACHINE</div>
    <div style={{ font: `700 104px/1.02 ${SERIF}`, color: "#fff", marginTop: 14 }}>How Your Payslip<br /><span style={{ color: OR }}>Actually</span> Works<span style={{ color: OR }}>.</span></div>
    <div style={{ font: `700 46px ${SERIF}`, color: "#d9dde4", marginTop: 16 }}>Mostly, it's subtraction.</div>
    {cta ? <div style={{ font: `700 48px ${SERIF}`, color: "#fff", marginTop: 56 }}>Follow for the next machine <span style={{ color: OR }}>→</span></div> : null}
  </div>
);

/** live gauge (top-right), values in absolute time */
const STAGES = () => [
  { at: abs(2, EV.s2_gauge), v: 30000, sub: "BEFORE DEDUCTIONS" },
  { at: abs(3, EV.s3_cut), v: 28500, sub: "− SSS ₱1,500" },
  { at: abs(4, EV.s4_cut), v: 27750, sub: "− PHILHEALTH ₱750" },
  { at: abs(5, EV.s5_cut), v: 27550, sub: "− PAG-IBIG ₱200" },
  { at: abs(6, EV.s6_press), v: 26542.45, sub: "− INCOME TAX ₱1,008" },
  { at: abs(7, EV.s7_pct), v: 26542.45, sub: "≈ 88% OF GROSS" },
];
const Gauge: React.FC<{ T: number }> = ({ T }) => {
  const st = STAGES();
  if (T < st[0].at) return null;
  const costAt = abs(8, EV.s8_cost);
  const cost = T >= costAt;
  let i = st.findLastIndex((s) => T >= s.at);
  const prev = st[Math.max(0, i - 1)], cur = st[i];
  let v = lerp(prev.v, cur.v, prog(T, cur.at, cur.at + 0.7, Easing.out(Easing.cubic)));
  let label = "TAKE-HOME", sub = cur.sub, frac = v / 30000;
  if (cost) { v = lerp(30000, 33980, prog(T, costAt, costAt + 0.9, Easing.out(Easing.cubic))); label = "COST TO EMPLOYER"; sub = "+ ₱3,980 EMPLOYER SHARE"; frac = v / 34000; }
  const appear = prog(T, st[0].at, st[0].at + 0.4);
  return (
    <div style={{ position: "absolute", top: 210, right: 60, width: 380, padding: "22px 26px", background: "rgba(6,8,12,.82)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 12, opacity: appear }}>
      <div style={{ font: `500 22px ${MONO}`, color: "#c4cad4", letterSpacing: 4 }}>{label}</div>
      <div style={{ font: `700 76px/1.1 ${SERIF}`, color: "#fff", marginTop: 6, fontVariantNumeric: "tabular-nums" }}>{peso(v)}</div>
      <div style={{ height: 6, background: "rgba(255,255,255,.12)", borderRadius: 3, marginTop: 10 }}><div style={{ width: `${Math.min(1, frac) * 100}%`, height: "100%", background: OR, borderRadius: 3 }} /></div>
      <div style={{ font: `500 20px ${MONO}`, color: cost ? "#2fd6ff" : OR, letterSpacing: 2, marginTop: 12 }}>{sub}</div>
      {i < 0 ? null : null}
    </div>
  );
};

/** captions: 1–3 word chunks, current word in an orange box */
const Captions: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const s = scene.sentences.find((x, i) => t >= x.start - 0.05 && t < (scene.sentences[i + 1]?.start ?? scene.voEnd + 0.3) - 0.05);
  if (!s) return null;
  let wi = s.words.findIndex((w) => t < w.end + 0.05);
  if (wi < 0) wi = s.words.length - 1;
  const c0 = Math.floor(wi / 3) * 3, chunk = s.words.slice(c0, c0 + 3);
  return (
    <div style={{ position: "absolute", top: 1290, width: "100%", display: "flex", justifyContent: "center", gap: 18, textShadow: shadow }}>
      {chunk.map((w, i) => {
        const on = c0 + i === wi && t >= w.start - 0.03;
        return (
          <span key={i} style={{ font: `700 72px/1.15 ${SERIF}`, color: "#fff", padding: "0 12px", borderRadius: 6, background: on ? OR : "transparent", textShadow: on ? "none" : shadow }}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const Overlays: React.FC<{ scene: SceneData; t: number; frame: number }> = ({ scene, t, frame }) => {
  const T = scene.start + t;
  const titleOut = scene.id === 1 ? 1 - prog(t, EV.s1_title_out, EV.s1_title_out + 0.5) : 0;
  const endAt = abs(9, EV.s9_end);
  const endK = prog(T, endAt, endAt + 0.6);
  const fadeEnd = prog(frame, TL.totalFrames - 20, TL.totalFrames - 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.6) 100%)" }} />
      {titleOut > 0 ? <div style={{ position: "absolute", top: 250, left: 64, right: 40, opacity: titleOut }}><TitleBlock /></div> : null}
      {T < endAt + 0.2 ? <div style={{ opacity: 1 - endK }}><Gauge T={T} /></div> : null}
      {endK > 0 ? (
        <AbsoluteFill style={{ background: `rgba(4,6,10,${0.7 * endK})` }}>
          <div style={{ position: "absolute", top: 640, left: 64, right: 40, opacity: endK, transform: `translateY(${(1 - endK) * 24}px)` }}><TitleBlock cta /></div>
        </AbsoluteFill>
      ) : null}
      {T < endAt ? <Captions scene={scene} t={t} /> : null}
      {scene.id >= 2 && T < endAt ? <div style={{ position: "absolute", bottom: 300, width: "100%", textAlign: "center", font: `500 22px ${MONO}`, color: "rgba(220,225,235,.55)", letterSpacing: 2 }}>EXAMPLE: ₱30,000/MO BASIC · 2026 RATES · SIMPLIFIED</div> : null}
      <AbsoluteFill style={{ background: "#000", opacity: fadeEnd }} />
    </AbsoluteFill>
  );
};
