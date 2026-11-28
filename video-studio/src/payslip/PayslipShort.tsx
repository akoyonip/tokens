import { ThreeCanvas } from "@remotion/three";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../jun/fonts";
import { loadPayFonts } from "./fonts";
import { World } from "./three/World";
import { Overlays } from "./ui/Overlays";
import { sceneAt } from "./util";

export const PayslipShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  useEffect(() => { Promise.all([loadPayFonts(), loadFonts()]).then(() => setReady(true)); }, []);
  const { scene, t } = sceneAt(frame);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #121a28 0%, #06080d 70%)" }}>
      {ready ? (
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }}>
          <World scene={scene} t={t} />
        </ThreeCanvas>
      ) : null}
      {ready ? <Overlays scene={scene} t={t} frame={frame} /> : null}
      <Audio src={staticFile("payslip/mix.wav")} />
    </AbsoluteFill>
  );
};
