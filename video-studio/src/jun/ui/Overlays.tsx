import { AbsoluteFill, Easing, interpolate } from "remotion";
import { FONT } from "../fonts";
import { EV, FPS, peso, pop, prog, SceneData, TL } from "../util";

const F = `${FONT}, Inter, sans-serif`;
const MONTHS: Record<number, string> = { 2: "1", 3: "2", 4: "3", 5: "4", 6: "5–6", 7: "7", 8: "8", 9: "12" };

/** Debt total as a function of (scene, t) */
export const debtAt = (id: number, t: number) => {
  const p = (a: number, b: number) => prog(t, a, b, Easing.out(Easing.cubic));
  switch (id) {
    case 4: return 8000 * p(EV.s4_drain, EV.s4_payslip + 1.4);
    case 5: return 8000 + 10000 * p(EV.s5_sent, EV.s5_sent + 0.8);
    case 6: return 18000 + 102000 * prog(t, EV.s6_apps[0], EV.s6_apps[3] + 1.6, Easing.in(Easing.quad));
    case 7: return 120000 + 65000 * p(EV.s7_rings[0], EV.s7_rings[5] + 0.5);
    case 8: return 185000 + 55000 * p(EV.s8_keys, EV.s8_keys + 2);
    case 9: return 240000 + 260000 * p(EV.s9_slam - 0.4, EV.s9_slam + 0.25);
    default: return 0;
  }
};

const Calendar: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  if (!MONTHS[scene.id]) return null;
  let label = MONTHS[scene.id], prev = MONTHS[scene.id - 1];
  if (scene.id === 9) {
    const flips = EV.s9_flips, n = flips.filter((f) => t >= f).length;
    label = String(8 + Math.max(1, n));
    prev = String(8 + Math.max(0, n - 1));
    const last = flips[Math.max(0, n - 1)];
    return <Page label={label} prev={n ? prev : "8"} k={n ? prog(t, last, last + 0.18) : 0} />;
  }
  return <Page label={label} prev={prev} k={prog(t, 0, 0.45)} />;
};
const Page: React.FC<{ label: string; prev?: string; k: number }> = ({ label, prev, k }) => {
  const card = (txt: string, style: React.CSSProperties = {}) => (
    <div style={{ position: "absolute", left: 0, top: 0, width: 230, borderRadius: 18, overflow: "hidden", boxShadow: "0 12px 30px rgba(0,0,0,.45)", background: "#fffdf5", ...style }}>
      <div style={{ background: "#d62828", color: "#fff", font: `800 26px ${F}`, textAlign: "center", padding: "8px 0", letterSpacing: 4 }}>MONTH</div>
      <div style={{ color: "#1a1a1a", font: `900 ${txt.length > 2 ? 72 : 96}px ${F}`, textAlign: "center", lineHeight: "130px" }}>{txt}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 425, top: 150, width: 230, height: 180 }}>
      {card(label)}
      {prev && k < 1 ? card(prev, { transformOrigin: "50% 0%", transform: `translateY(${k * 700}px) rotate(${k * 38}deg)`, opacity: 1 - k * 0.6 }) : null}
    </div>
  );
};

const Counter: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  if (scene.id < 4 || scene.id > 9) return null;
  const v = debtAt(scene.id, t);
  const red = v >= 100000;
  const slam = scene.id === 9 && t > EV.s9_slam ? Math.exp(-(t - EV.s9_slam) * 5) : 0;
  const appear = scene.id === 4 ? prog(t, EV.s4_drain, EV.s4_drain + 0.4) : 1;
  return (
    <div style={{ position: "absolute", top: 360, width: "100%", textAlign: "center", opacity: appear, transform: `scale(${1 + slam * 0.35}) translateX(${Math.sin(t * 90) * slam * 14}px)` }}>
      <div style={{ font: `800 30px ${F}`, color: red ? "#ff8a8a" : "#e8e8e8", letterSpacing: 8 }}>UTANG</div>
      <div style={{ font: `900 ${scene.id === 9 && t > EV.s9_slam ? 128 : 104}px ${F}`, color: red ? "#ff3030" : "#ffffff", textShadow: "0 6px 0 rgba(0,0,0,.55), 0 0 40px rgba(0,0,0,.6)", fontVariantNumeric: "tabular-nums" }}>
        {peso(v)}
      </div>
    </div>
  );
};

export const Captions: React.FC<{ scene: SceneData; t: number; color: string }> = ({ scene, t, color }) => {
  const s = scene.sentences.find((x, i) => t >= x.start - 0.05 && t < (scene.sentences[i + 1]?.start ?? scene.voEnd + 0.4) - 0.05);
  if (!s) return null;
  const k = pop(t, s.start - 0.05, 14);
  return (
    <div style={{ position: "absolute", top: 1235, left: 70, right: 70, textAlign: "center", transform: `scale(${0.85 + 0.15 * Math.min(1, k)})` }}>
      <span style={{ font: `900 64px/1.18 ${F}`, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 24px rgba(0,0,0,.7)" }}>
        {s.words.map((w, i) => (
          <span key={i} style={{ color: t >= w.start && t < w.end + 0.08 ? color : "#ffffff" }}>{w.text} </span>
        ))}
      </span>
    </div>
  );
};

const CAPTION_COLOR: Record<number, string> = { 1: "#ffd23f", 2: "#ffb347", 3: "#ffd23f", 4: "#39ffb6", 5: "#ff5edb", 6: "#ff4d4d", 7: "#8ec5ff", 8: "#c7d3e3", 9: "#ff4d4d", 10: "#ffd08a" };

export const Overlays: React.FC<{ scene: SceneData; t: number; frame: number }> = ({ scene, t, frame }) => {
  const id = scene.id;
  const fadeIn = id > 1 && id !== 5 ? interpolate(t, [0, 0.18], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const cutBlack = id === 7 && t >= EV.s7_cut ? 1 : 0;
  const endFade = interpolate(frame, [TL.totalFrames - 18, TL.totalFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill>
      {/* readability gradients */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 58%, rgba(0,0,0,.55) 100%)" }} />
      {id === 1 && t >= EV.s1_slam ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 520 }}>
          <div style={{ font: `900 190px ${F}`, color: "#ff2b2b", textShadow: "0 10px 0 #3a0000, 0 0 60px rgba(255,0,0,.6)", transform: `scale(${1 + 1.8 * Math.exp(-(t - EV.s1_slam) * 14)}) rotate(-4deg)` }}>₱500,000</div>
          <div style={{ font: `900 52px ${F}`, color: "#fff", letterSpacing: 18, marginTop: 10, opacity: prog(t, EV.s1_slam + 0.2, EV.s1_slam + 0.5) }}>UTANG</div>
        </AbsoluteFill>
      ) : null}
      {id === 3 && t >= EV.s3_freeze ? (
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <ellipse cx={250} cy={640} rx={200} ry={190} fill="none" stroke="#ff2b2b" strokeWidth={14} strokeLinecap="round"
              strokeDasharray={1400} strokeDashoffset={1400 * (1 - prog(t, EV.s3_freeze + 0.05, EV.s3_freeze + 0.6))} transform="rotate(-8 250 640)" />
          </svg>
          <div style={{ position: "absolute", top: 860, left: 120, font: `900 58px ${F}`, color: "#ff2b2b", background: "#fff", padding: "6px 22px", transform: `rotate(-6deg) scale(${Math.min(1, pop(t, EV.s3_freeze + 0.5, 12))})` }}>DITO NAGSIMULA</div>
        </AbsoluteFill>
      ) : null}
      {id === 6 && t >= EV.s6_stamp && t < EV.s6_stamp + 2.4 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 300 }}>
          <div style={{ border: "12px solid #22e07a", color: "#22e07a", font: `900 92px/1 ${F}`, padding: "22px 34px", borderRadius: 22, textAlign: "center", background: "rgba(0,0,0,.35)",
            transform: `rotate(-10deg) scale(${1 + 2 * Math.exp(-(t - EV.s6_stamp) * 16)})`, opacity: prog(t, EV.s6_stamp + 2.0, EV.s6_stamp + 2.4) ? 1 - prog(t, EV.s6_stamp + 2.0, EV.s6_stamp + 2.4) : 1 }}>
            APPROVED<div style={{ font: `800 46px ${F}`, marginTop: 10 }}>in 5 mins!</div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Calendar scene={scene} t={t} />
      <Counter scene={scene} t={t} />
      {id === 10 && t >= EV.s10_card ? (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 240, opacity: prog(t, EV.s10_card, EV.s10_card + 0.6) }}>
          <div style={{ background: "rgba(10,12,16,.72)", borderRadius: 36, padding: "40px 60px", textAlign: "center", border: "3px solid rgba(255,208,138,.5)" }}>
            <div style={{ font: `900 76px ${F}`, color: "#fff" }}>Hindi ka nag-iisa.</div>
            <div style={{ font: `900 64px ${F}`, color: "#5be3a0", marginTop: 18 }}>Tumawag sa 1553</div>
            <div style={{ font: `600 34px ${F}`, color: "#d7dde6", marginTop: 14 }}>Crisis Hotline · Libre · 24/7</div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Captions scene={scene} t={t} color={CAPTION_COLOR[id]} />
      <div style={{ position: "absolute", top: 64, left: 48, font: `600 26px ${F}`, color: "rgba(255,255,255,.75)" }}>Dramatization · Composite story</div>
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, cutBlack, endFade) }} />
    </AbsoluteFill>
  );
};
void FPS;
