import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "./fonts";
import { Scene } from "./ui/Scenes";
import { glow, YEL } from "./ui/kit";
import { pop, sceneAt, SceneData, TL } from "./util";

const NO_CAPTIONS = new Set([10, 11]);
const Captions: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  if (NO_CAPTIONS.has(scene.id)) return null;
  const s = scene.sentences.find((x, i) => t >= x.start - 0.05 && t < (scene.sentences[i + 1]?.start ?? scene.voEnd + 0.35) - 0.05);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", top: 1340, left: 70, right: 70, textAlign: "center", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(t, s.start - 0.05, 14))})` }}>
      <span style={{ font: `800 60px/1.2 ${DISPLAY}`, color: "#fff", textTransform: "uppercase", textShadow: `${glow}, 0 0 4px #000, 0 0 8px rgba(0,0,0,.9)` }}>
        {s.words.map((w, i) => <span key={i} style={{ color: t >= w.start && t < w.end + 0.08 ? YEL : "#fff" }}>{w.text} </span>)}
      </span>
    </div>
  );
};

export const SaleShort: React.FC = () => {
  const frame = useCurrentFrame();
  const [ready, setReady] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  const end = interpolate(frame, [TL.totalFrames - 15, TL.totalFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#05080f" }}>
      {ready ? <Scene scene={scene} t={t} /> : null}
      {ready ? <Captions scene={scene} t={t} /> : null}
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
      <Audio src={staticFile("sale/mix.wav")} />
    </AbsoluteFill>
  );
};
