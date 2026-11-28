import { ThreeCanvas } from "@remotion/three";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../jun/fonts";
import { World } from "./three/World";
import { Overlays } from "./ui/Overlays";
import { EV, prog, sceneAt } from "./util";

const CASINO = "radial-gradient(circle at 20% 15%, rgba(176,77,255,.35) 0, transparent 30%), radial-gradient(circle at 85% 25%, rgba(255,47,168,.3) 0, transparent 28%), radial-gradient(circle at 50% 40%, #2a0a4a 0%, #07010f 75%)";
const BG: Record<number, string> = { 1: CASINO, 2: "#05070c", 3: CASINO, 4: CASINO, 5: "radial-gradient(circle at 50% 40%, #1d1f4a 0%, #05050f 75%)", 6: CASINO, 7: CASINO, 8: CASINO };

export const ScatterShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  useEffect(() => { loadFonts().then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  const room = scene.id === 8 && t >= EV.s8_room;
  return (
    <AbsoluteFill style={{ background: room ? "#05070c" : BG[scene.id] }}>
      {room ? <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 30%, #6b4022 0%, #1a120c 70%)", opacity: prog(t - EV.s8_room, 0.2, 2.6) }} /> : null}
      {scene.id === 8 && !room && t > EV.s8_power ? <AbsoluteFill style={{ background: "#000", opacity: prog(t, EV.s8_power, EV.s8_power + 0.6) * 0.85 }} /> : null}
      {ready ? (
        <AbsoluteFill style={{ filter: scene.id === 3 ? "saturate(0.8) contrast(1.08)" : undefined }}>
          <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }}>
            <World scene={scene} t={t} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {ready ? <Overlays scene={scene} t={t} frame={frame} /> : null}
      <Audio src={staticFile("scatter/mix.wav")} />
    </AbsoluteFill>
  );
};
