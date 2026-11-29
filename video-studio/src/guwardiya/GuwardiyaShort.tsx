import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import { Scene } from "./ui/Scenes";
import { INK, YEL } from "../aspin/ui/kit";
import { pop, sceneAt, SceneData, TL } from "./util";

const Captions: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  if (scene.id === 7 && t >= (TL.events.s7_card as number) + 0.3) return null;
  const s = scene.sentences.find((x, i) => t >= x.start - 0.05 && t < (scene.sentences[i + 1]?.start ?? scene.voEnd + 0.3) - 0.05);
  if (!s) return null;
  let wi = s.words.findIndex((w) => t < w.end + 0.05);
  if (wi < 0) wi = s.words.length - 1;
  const c0 = Math.floor(wi / 3) * 3, chunk = s.words.slice(c0, c0 + 3);
  const nch = chunk.reduce((a, w) => a + w.text.length, 0) + chunk.length - 1, fs = Math.round(Math.min(74, 74 * 21 / nch));
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", whiteSpace: "nowrap", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(t, chunk[0].start - 0.03, 16))})` }}>
      {chunk.map((w, i) => <span key={i} style={{ font: `800 ${fs}px/1.15 ${DISPLAY}`, color: c0 + i === wi ? YEL : "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", marginRight: 18 }}>{w.text}</span>)}
    </div>
  );
};

export const GuwardiyaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const [ready, setReady] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  const fade = interpolate(t, [0, 0.15], [0.5, 0], { extrapolateRight: "clamp" });
  const end = interpolate(frame, [TL.totalFrames - 18, TL.totalFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#1a1430" }}>
      {ready ? <Scene scene={scene} t={t} /> : null}
      {ready ? <Captions scene={scene} t={t} /> : null}
      {ready ? <div style={{ position: "absolute", top: 80, left: 50, font: `700 26px ${DISPLAY}`, color: "rgba(255,255,255,.85)", textShadow: "0 2px 6px rgba(0,0,0,.5)" }}>Kathang-isip na kuwento</div> : null}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(scene.id > 1 ? fade : 0, end) }} />
      <Audio src={staticFile("guwardiya/mix.wav")} />
    </AbsoluteFill>
  );
};
