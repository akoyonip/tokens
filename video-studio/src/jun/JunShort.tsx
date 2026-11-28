import { ThreeCanvas } from "@remotion/three";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "./fonts";
import { World } from "./three/World";
import { Overlays } from "./ui/Overlays";
import { EV, prog, sceneAt } from "./util";

const BG: Record<number, string> = {
  1: "radial-gradient(circle at 50% 45%, #1a1006 0%, #000 70%)",
  2: "linear-gradient(180deg, #2b1d4e 0%, #b2456e 38%, #ff7b54 62%, #ffb36b 80%)",
  3: "linear-gradient(180deg, #2b1d4e 0%, #b2456e 38%, #ff7b54 62%, #ffb36b 80%)",
  4: "radial-gradient(circle at 50% 40%, #3a0a66 0%, #0b0018 75%)",
  5: "radial-gradient(circle at 50% 40%, #4a0f5c 0%, #0b0018 75%)",
  6: "radial-gradient(circle at 50% 40%, #4a0a3a 0%, #12000c 75%)",
  7: "linear-gradient(180deg, #0b1220 0%, #1c2533 100%)",
  8: "linear-gradient(180deg, #141a24 0%, #232b38 100%)",
  9: "#05070c",
  10: "#05070c",
};

export const JunShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  useEffect(() => { loadFonts().then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  const freeze = scene.id === 3 && t >= EV.s3_freeze;
  return (
    <AbsoluteFill style={{ background: BG[scene.id] }}>
      {scene.id === 10 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 30%, #6b4022 0%, #1a120c 70%)", opacity: prog(t, EV.s10_light, EV.s10_light + 2.5) }} /> : null}
      {ready ? (
        <AbsoluteFill style={{ filter: freeze ? `grayscale(${prog(t, EV.s3_freeze, EV.s3_freeze + 0.15)}) contrast(1.1)` : undefined }}>
          <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }}>
            <World scene={scene} t={t} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {ready ? <Overlays scene={scene} t={t} frame={frame} /> : null}
      <Audio src={staticFile("jun/mix.wav")} />
    </AbsoluteFill>
  );
};
