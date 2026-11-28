import { AbsoluteFill, interpolate } from "remotion";
import { FONT } from "../../jun/fonts";
import { Captions } from "../../jun/ui/Overlays";
import { spinsAt } from "../three/World";
import { EV, peso, pop, prog, SceneData, TL } from "../util";

const F = `${FONT}, Inter, sans-serif`;
const COLOR: Record<number, string> = { 1: "#ffd23f", 2: "#c18bff", 3: "#ff5a5a", 4: "#ffd23f", 5: "#ffb300", 6: "#ff4d4d", 7: "#5be3a0", 8: "#ffd08a" };
const Pop: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({ t, at, children, style, rot = 0 }) =>
  t < at ? null : <div style={{ position: "absolute", width: "100%", textAlign: "center", transform: `rotate(${rot}deg) scale(${Math.min(1.15, pop(t, at, 12))})`, ...style }}>{children}</div>;

export const Overlays: React.FC<{ scene: SceneData; t: number; frame: number }> = ({ scene, t, frame }) => {
  const id = scene.id;
  const fadeIn = id > 1 ? interpolate(t, [0, 0.15], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const dip = id === 8 ? Math.max(0, 1 - Math.abs(t - EV.s8_room) / 0.3) : 0;
  const endFade = interpolate(frame, [TL.totalFrames - 18, TL.totalFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  const sp = id === 6 ? spinsAt(t) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.4) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 58%, rgba(0,0,0,.55) 100%)" }} />
      {id === 1 ? (
        <Pop t={t} at={EV.s1_stops[2] + 0.05} rot={-5} style={{ top: 300 }}>
          <span style={{ font: `900 150px ${F}`, background: "linear-gradient(180deg,#fff3a0,#ffb300 60%,#ff7a00)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "6px #5a1a00", filter: "drop-shadow(0 10px 0 #2a0a00)" }}>MUNTIK NA!</span>
        </Pop>
      ) : null}
      {id === 3 ? (
        <div style={{ position: "absolute", top: 230, left: 60, display: "flex", alignItems: "center", gap: 18, font: `900 52px ${F}`, color: "#fff" }}>
          <div style={{ width: 30, height: 30, borderRadius: 15, background: "#ff2b2b", opacity: Math.floor(t * 2) % 2 ? 1 : 0.3 }} />
          SLOW-MO ×0.25
        </div>
      ) : null}
      {id === 3 ? (
        <Pop t={t} at={EV.s3_stop + 0.3} style={{ top: 1080 }}>
          <span style={{ font: `900 54px ${F}`, color: "#fff", background: "#d62828", padding: "8px 24px", borderRadius: 12 }}>ISANG HAKBANG LANG SA TAAS</span>
        </Pop>
      ) : null}
      {id === 4 ? (
        <Pop t={t} at={EV.s4_stamp} rot={-10} style={{ top: 1000 }}>
          <span style={{ display: "inline-block", border: "12px solid #ff2b2b", color: "#ff2b2b", font: `900 104px/1 ${F}`, padding: "18px 30px", borderRadius: 20, background: "rgba(0,0,0,.45)" }}>DESIDIDO NA</span>
        </Pop>
      ) : null}
      {id === 5 && t >= EV.s5_glow - 0.6 ? (
        <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 26, font: `900 60px ${F}` }}>
          <span style={{ background: "#fff", color: "#1a1a1a", padding: "8px 22px", borderRadius: 14, transform: `scale(${Math.min(1, pop(t, EV.s5_glow - 0.6, 12))})` }}>MUNTIK NA</span>
          <span style={{ color: "#fff", opacity: prog(t, EV.s5_glow, EV.s5_glow + 0.3) }}>=</span>
          <span style={{ background: "#ffb300", color: "#3a1a00", padding: "8px 22px", borderRadius: 14, transform: `scale(${Math.min(1, pop(t, EV.s5_glow + 0.15, 12))})` }}>PANALO?</span>
        </div>
      ) : null}
      {id === 6 ? (
        <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", justifyContent: "center", gap: 40 }}>
          {[["SPINS", sp.toLocaleString("en-US"), "#fff"], ["GASTOS", peso(sp * 20), sp * 20 >= 1000 ? "#ff3030" : "#fff"]].map(([k, v, c]) => (
            <div key={k} style={{ textAlign: "center", background: "rgba(0,0,0,.55)", borderRadius: 24, padding: "14px 30px", minWidth: 330 }}>
              <div style={{ font: `800 30px ${F}`, color: "#ddd", letterSpacing: 6 }}>{k}</div>
              <div style={{ font: `900 92px ${F}`, color: c, fontVariantNumeric: "tabular-nums" }}>{v}</div>
            </div>
          ))}
        </div>
      ) : null}
      {id === 6 ? <div style={{ position: "absolute", top: 430, width: "100%", textAlign: "center", font: `700 30px ${F}`, color: "#ccc" }}>₱20 kada spin</div> : null}
      {id === 7 ? (
        <Pop t={t} at={EV.s7_badge} style={{ top: 330 }}>
          <span style={{ font: `900 96px ${F}`, color: "#5be3a0", WebkitTextStroke: "4px #052e1a", textShadow: "0 8px 0 #052e1a" }}>PAREHONG TSANSA</span>
        </Pop>
      ) : null}
      {id === 8 && t >= EV.s8_card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 230, opacity: prog(t, EV.s8_card, EV.s8_card + 0.6) }}>
          <div style={{ background: "rgba(10,12,16,.72)", borderRadius: 36, padding: "36px 56px", textAlign: "center", border: "3px solid rgba(255,208,138,.5)" }}>
            <div style={{ font: `900 62px ${F}`, color: "#fff" }}>Hirap nang tumigil?</div>
            <div style={{ font: `900 70px ${F}`, color: "#5be3a0", marginTop: 16 }}>Tumawag sa 1553</div>
            <div style={{ font: `600 34px ${F}`, color: "#d7dde6", marginTop: 12 }}>Crisis Hotline · Libre · 24/7</div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Captions scene={scene} t={t} color={COLOR[id]} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, dip, endFade) }} />
    </AbsoluteFill>
  );
};
