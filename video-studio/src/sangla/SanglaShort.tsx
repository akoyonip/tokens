import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import { Scene } from "./ui/Scenes";
import { INK, YEL } from "../pnp/ui/kit";
import { pop, sceneAt, SceneData, TL } from "./util";

/** chapter progress bar + title label */
const Chrome: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => (
  <>
    <div style={{ position: "absolute", top: 70, left: 60, right: 60, display: "flex", gap: 10 }}>
      {TL.scenes.map((s) => {
        const f = s.id < scene.id ? 1 : s.id > scene.id ? 0 : Math.min(1, t / scene.duration);
        return <div key={s.id} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,.35)", overflow: "hidden" }}><div style={{ width: `${f * 100}%`, height: "100%", background: "#fff" }} /></div>;
      })}
    </div>
    <div style={{ position: "absolute", top: 104, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(12,16,28,.85)", borderRadius: 30, padding: "10px 30px", font: `800 34px ${DISPLAY}`, color: "#fff", border: "2px solid rgba(255,255,255,.2)" }}><span style={{ color: "#ef4444" }}>▶</span> Sangla-ATM</div>
    </div>
  </>
);
/** top captions: ≤3-word chunks, active word yellow */
const Captions: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  if (scene.id === 7 && t >= (TL.events.s7_card as number) + 0.3) return null;
  const s = scene.sentences.find((x, i) => t >= x.start - 0.05 && t < (scene.sentences[i + 1]?.start ?? scene.voEnd + 0.3) - 0.05);
  if (!s) return null;
  let wi = s.words.findIndex((w) => t < w.end + 0.05);
  if (wi < 0) wi = s.words.length - 1;
  const c0 = Math.floor(wi / 3) * 3, chunk = s.words.slice(c0, c0 + 3);
  return (
    <div style={{ position: "absolute", top: 210, left: 40, right: 40, textAlign: "center", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(t, chunk[0].start - 0.03, 16))})` }}>
      {chunk.map((w, i) => (
        <span key={i} style={{ font: `800 74px/1.15 ${DISPLAY}`, color: c0 + i === wi ? YEL : "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", marginRight: 18 }}>{w.text}</span>
      ))}
    </div>
  );
};

export const SanglaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const [ready, setReady] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  const fade = interpolate(t, [0, 0.12], [0.6, 0], { extrapolateRight: "clamp" });
  const end = interpolate(frame, [TL.totalFrames - 15, TL.totalFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0a1430" }}>
      {ready ? <Scene scene={scene} t={t} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 20%)" }} />
      {ready ? <Chrome scene={scene} t={t} /> : null}
      {ready ? <Captions scene={scene} t={t} /> : null}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(scene.id > 1 ? fade : 0, end) }} />
      <Audio src={staticFile("sangla/mix.wav")} />
    </AbsoluteFill>
  );
};
