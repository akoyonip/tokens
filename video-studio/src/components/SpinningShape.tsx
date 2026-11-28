import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SpinningShape: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 12, mass: 0.6 } });
  const rotY = frame * 0.03;
  const rotX = Math.sin(frame / 40) * 0.4;
  const float = Math.sin(frame / 25) * 0.15;
  const ringTilt = interpolate(frame, [0, 300], [0.3, 1.2]);

  return (
    <group scale={pop} position={[0, float - 0.2, 0]}>
      <mesh rotation={[rotX, rotY, 0]}>
        <torusKnotGeometry args={[1, 0.32, 220, 32]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh rotation={[ringTilt, rotY * -0.5, 0]}>
        <torusGeometry args={[2, 0.02, 16, 120]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};
