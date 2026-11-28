import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { SpinningShape } from "./components/SpinningShape";
import { Captions } from "./components/Captions";

export const scene3DSchema = z.object({
  title: z.string(),
  color: zColor(),
  captionsFile: z.string(), // JSON file in /public (Caption[] from @remotion/captions)
  audioFile: z.string(), // audio file in /public ("" to disable)
});

export const Scene3D: React.FC<z.infer<typeof scene3DSchema>> = ({
  title,
  color,
  captionsFile,
  audioFile,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const titleIn = spring({ frame, fps, config: { damping: 200 } });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 40%, #1d1b3a 0%, #07060f 70%)",
        opacity: fadeOut,
      }}
    >
      {/* 3D layer. IMPORTANT: always drive animation from useCurrentFrame(),
          never from useFrame()/clock time, so renders are deterministic. */}
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.6} />
        <pointLight position={[-4, -2, 3]} intensity={30} color={color} />
        <SpinningShape color={color} />
      </ThreeCanvas>

      {/* 2D overlay: title */}
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: height * 0.08 }}>
        <h1
          style={{
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: Math.round(width * 0.045),
            color: "white",
            margin: 0,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * -40}px)`,
            textShadow: "0 8px 30px rgba(0,0,0,0.6)",
          }}
        >
          {title}
        </h1>
      </AbsoluteFill>

      {/* Captions (word-highlighted, TikTok style) */}
      <Captions file={captionsFile} highlightColor={color} />

      {/* Audio: music / voice-over from /public */}
      {audioFile ? (
        <Audio
          src={staticFile(audioFile)}
          volume={(f) =>
            interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, 0.8, 0.8, 0], {
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
