import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
type G = ThreeElements["group"];

export type JunPose = {
  sit?: number; // 0 stand, 1 sit (knees bent forward)
  armL?: [number, number, number]; // shoulder rotation (x fwd/back, y, z out/in)
  armR?: [number, number, number];
  elbowL?: number;
  elbowR?: number;
  elbowZL?: number; // elbow sideways bend (for hands-on-head)
  elbowZR?: number;
  head?: [number, number, number];
  tired?: number; // 0 bright … 1 exhausted (eyelids, bags, slump)
  mouth?: number; // -1 frown … 1 big smile
  helmet?: boolean; // helmet tucked under left arm
};

const SKIN = "#b97a56";
const HAIR = "#17110d";
const JACKET = "#ff6a13";
const PANTS = "#283246";

const Limb: React.FC<{ len: number; r: number; color: string }> = ({ len, r, color }) => (
  <mesh position={[0, -len / 2, 0]} castShadow>
    <capsuleGeometry args={[r, len - r * 2, 6, 14]} />
    <meshStandardMaterial color={color} roughness={0.8} />
  </mesh>
);

const Arm: React.FC<{ side: 1 | -1; rot: [number, number, number]; elbow: number; elbowZ?: number }> = ({ side, rot, elbow, elbowZ = 0 }) => (
  <group position={[0.27 * side, 0.5, 0]} rotation={rot}>
    <Limb len={0.3} r={0.075} color={JACKET} />
    <group position={[0, -0.3, 0]} rotation={[elbow, 0, elbowZ]}>
      <Limb len={0.26} r={0.065} color={JACKET} />
      <mesh position={[0, -0.3, 0]}>
        <sphereGeometry args={[0.065, 16, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.6} />
      </mesh>
    </group>
  </group>
);

const Leg: React.FC<{ side: 1 | -1; sit: number }> = ({ side, sit }) => (
  <group position={[0.11 * side, 0, 0]} rotation={[-1.45 * sit, 0, 0.04 * side]}>
    <Limb len={0.42} r={0.09} color={PANTS} />
    <group position={[0, -0.42, 0]} rotation={[1.45 * sit, 0, 0]}>
      <Limb len={0.4} r={0.08} color={PANTS} />
      <mesh position={[0, -0.42, 0.05]}>
        <boxGeometry args={[0.13, 0.08, 0.26]} />
        <meshStandardMaterial color="#f2f2f2" />
      </mesh>
    </group>
  </group>
);

const Eye: React.FC<{ side: 1 | -1; tired: number }> = ({ side, tired }) => (
  <group position={[0.095 * side, 0.02, 0.235]}>
    <mesh scale={[1, 1.15, 0.6]}>
      <sphereGeometry args={[0.055, 20, 16]} />
      <meshStandardMaterial color="#ffffff" roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.005, 0.03]}>
      <sphereGeometry args={[0.03, 16, 12]} />
      <meshStandardMaterial color="#120c08" roughness={0.2} />
    </mesh>
    <mesh position={[0.012, 0.012, 0.055]}>
      <sphereGeometry args={[0.008, 8, 8]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    {/* eyelid: skin cap closing from the top */}
    <mesh scale={[1.08, 1.2, 0.68]} rotation={[0.25, 0, 0]}>
      <sphereGeometry args={[0.058, 20, 16, 0, Math.PI * 2, 0, Math.PI * (0.12 + 0.36 * tired)]} />
      <meshStandardMaterial color={SKIN} roughness={0.7} />
    </mesh>
    {/* eye bags */}
    <mesh position={[0, -0.075, 0.01]} rotation={[0, 0, Math.PI]} scale={[1, 0.6, 1]}>
      <torusGeometry args={[0.04, 0.008, 6, 16, Math.PI * 0.8]} />
      <meshStandardMaterial color="#5a3324" transparent opacity={tired * 0.9} />
    </mesh>
    {/* brow */}
    <mesh position={[0, 0.1 + 0.01 * (1 - tired), 0.01]} rotation={[0, 0, side * (-0.05 - 0.3 * tired)]}>
      <boxGeometry args={[0.09, 0.018, 0.02]} />
      <meshStandardMaterial color={HAIR} />
    </mesh>
  </group>
);

export const Jun: React.FC<JunPose & G> = ({
  sit = 0, armL = [0, 0, 0.12], armR = [0, 0, -0.12], elbowL = -0.1, elbowR = -0.1, elbowZL = 0, elbowZR = 0,
  head = [0, 0, 0], tired = 0, mouth = 0.6, helmet = false, ...group
}) => {
  const slump = tired * 0.18;
  return (
    <group {...group}>
      <group position={[0, sit ? 0.86 - sit * 0.38 : 0.86, 0]}>
        <Leg side={1} sit={sit} />
        <Leg side={-1} sit={sit} />
        <group rotation={[slump, 0, 0]}>
          {/* torso + jacket */}
          <mesh position={[0, 0.3, 0]} castShadow>
            <capsuleGeometry args={[0.21, 0.32, 8, 18]} />
            <meshStandardMaterial color={JACKET} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.215, 0.215, 0.04, 24]} />
            <meshStandardMaterial color="#d9e0e6" metalness={0.6} roughness={0.25} emissive="#556" />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.12, 16]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
          <Arm side={1} rot={armL} elbow={elbowL} elbowZ={elbowZL} />
          <Arm side={-1} rot={armR} elbow={elbowR} elbowZ={elbowZR} />
          {helmet ? (
            <mesh position={[0.36, 0.22, 0.05]}>
              <sphereGeometry args={[0.17, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
              <meshStandardMaterial color="#f5f5f5" roughness={0.3} />
            </mesh>
          ) : null}
          {/* head */}
          <group position={[0, 0.88, 0]} rotation={head}>
            <mesh castShadow>
              <sphereGeometry args={[0.26, 32, 24]} />
              <meshStandardMaterial color={SKIN} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.06, -0.02]} scale={[1.06, 1, 1.06]} rotation={[-0.35, 0, 0]}>
              <sphereGeometry args={[0.26, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
            {[1, -1].map((s) => (
              <mesh key={s} position={[0.255 * s, 0, 0]} scale={[0.5, 1, 0.8]}>
                <sphereGeometry args={[0.06, 12, 10]} />
                <meshStandardMaterial color={SKIN} />
              </mesh>
            ))}
            <Eye side={1} tired={tired} />
            <Eye side={-1} tired={tired} />
            <mesh position={[0, -0.05, 0.255]}>
              <sphereGeometry args={[0.03, 12, 10]} />
              <meshStandardMaterial color="#a6664a" />
            </mesh>
            {/* mouth: arc flips between smile and frown */}
            <mesh position={[0, mouth >= 0 ? -0.105 : -0.15, 0.235]} rotation={[0.2, 0, mouth >= 0 ? Math.PI : 0]} scale={[1, 0.3 + Math.abs(mouth) * 0.7, 1]}>
              <torusGeometry args={[0.055, 0.013, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#5b2018" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

/** Delivery motorbike, facing +z */
export const Motorbike: React.FC<G> = (props) => (
  <group {...props}>
    {[0.62, -0.58].map((z) => (
      <group key={z} position={[0, 0.3, z]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <torusGeometry args={[0.24, 0.075, 12, 32]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.06, 20]} />
          <meshStandardMaterial color="#9aa3ad" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    ))}
    <RoundedBox args={[0.3, 0.28, 0.95]} radius={0.08} position={[0, 0.55, 0.05]}>
      <meshStandardMaterial color="#c81e2b" metalness={0.3} roughness={0.35} />
    </RoundedBox>
    <RoundedBox args={[0.28, 0.08, 0.55]} radius={0.04} position={[0, 0.72, -0.12]}>
      <meshStandardMaterial color="#151515" roughness={0.8} />
    </RoundedBox>
    <mesh position={[0, 0.72, 0.6]} rotation={[0.35, 0, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 0.6, 10]} />
      <meshStandardMaterial color="#666" metalness={0.8} />
    </mesh>
    <mesh position={[0, 1.0, 0.68]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.025, 0.025, 0.7, 10]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh position={[0, 0.86, 0.78]}>
      <sphereGeometry args={[0.09, 16, 12]} />
      <meshStandardMaterial color="#fff6cc" emissive="#ffe9a0" emissiveIntensity={1.5} />
    </mesh>
    <RoundedBox args={[0.5, 0.45, 0.45]} radius={0.04} position={[0, 1.0, -0.6]}>
      <meshStandardMaterial color="#ff7a1a" roughness={0.6} />
    </RoundedBox>
  </group>
);
