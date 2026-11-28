import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo } from "react";
import { coinFace, windowsTex } from "./screens";
import { rand } from "../util";

type V3 = [number, number, number];
const up = new THREE.Vector3(0, 1, 0);
/** quaternion that makes an object's +z face `target` from `pos` */
export const faceTo = (pos: V3, target: V3) =>
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...target), new THREE.Vector3(...pos), up));

/** Phone: screen faces +z. Screen texture is self-lit; optional glow light. */
export const Phone: React.FC<{ screen: THREE.Texture; glow?: string; glowI?: number; scale?: number } & ThreeElements["group"]> = ({
  screen, glow, glowI = 0, scale = 1, ...g
}) => (
  <group {...g} scale={scale}>
    <RoundedBox args={[0.086, 0.172, 0.012]} radius={0.006} smoothness={3}>
      <meshStandardMaterial color="#121418" metalness={0.5} roughness={0.35} />
    </RoundedBox>
    <mesh position={[0, 0, 0.0065]}>
      <planeGeometry args={[0.078, 0.158]} />
      <meshBasicMaterial map={screen} toneMapped={false} />
    </mesh>
    {glow && glowI > 0 ? <pointLight position={[0, 0, 0.12]} color={glow} intensity={glowI} distance={2.2} decay={1.6} /> : null}
  </group>
);

export const Coin: React.FC<{ r?: number } & ThreeElements["group"]> = ({ r = 0.05, ...g }) => {
  const face = coinFace();
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: "#d9a520", metalness: 0.9, roughness: 0.25 }),
      new THREE.MeshStandardMaterial({ map: face, metalness: 0.6, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: face, metalness: 0.6, roughness: 0.3 }),
    ],
    [face],
  );
  return (
    <group {...g}>
      <mesh material={mats}>
        <cylinderGeometry args={[r, r, r * 0.14, 40]} />
      </mesh>
    </group>
  );
};

/** Row of city buildings with lit windows (sunset backdrop) */
export const City: React.FC = () => (
  <group>
    {Array.from({ length: 11 }).map((_, i) => {
      const w = 1.8 + rand(i, 1) * 2, h = 4 + rand(i, 2) * 9, x = -12 + i * 2.4, z = -12 - rand(i, 3) * 5;
      const tex = windowsTex(i % 4);
      return (
        <mesh key={i} position={[x, h / 2, z]}>
          <boxGeometry args={[w, h, 1.5]} />
          <meshStandardMaterial color="#3a2b4d" map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.9} />
        </mesh>
      );
    })}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#3b3140" roughness={0.95} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 1.6]}>
      <planeGeometry args={[60, 0.12]} />
      <meshStandardMaterial color="#e8d9a8" emissive="#6b5a30" />
    </mesh>
    {/* street lamp */}
    <group position={[-1.6, 0, -1.4]}>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.04, 0.05, 3.2, 10]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.25, 3.2, 0]}><boxGeometry args={[0.5, 0.06, 0.12]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.45, 3.13, 0]}><sphereGeometry args={[0.08, 12, 10]} /><meshStandardMaterial color="#fff2c4" emissive="#ffd27a" emissiveIntensity={2} /></mesh>
    </group>
  </group>
);

export const Room: React.FC<{ dawn: number }> = ({ dawn }) => {
  const glass = new THREE.Color("#0b1630").lerp(new THREE.Color("#ffc27a"), dawn);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#2a2522" roughness={0.9} /></mesh>
      <mesh position={[0, 2, -1.6]}><planeGeometry args={[12, 4]} /><meshStandardMaterial color="#3a3f4a" roughness={0.95} /></mesh>
      <mesh position={[-2.2, 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[8, 4]} /><meshStandardMaterial color="#343843" /></mesh>
      {/* window */}
      <group position={[0.9, 1.75, -1.58]}>
        <mesh><planeGeometry args={[1.1, 1.3]} /><meshBasicMaterial color={glass} toneMapped={false} /></mesh>
        {[[-0.57, 0, 0.06, 1.42], [0.57, 0, 0.06, 1.42], [0, 0, 0.06, 1.42], [0, 0.68, 1.2, 0.06], [0, -0.68, 1.2, 0.06], [0, 0, 1.2, 0.05]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.02]}><boxGeometry args={[w, h, 0.05]} /><meshStandardMaterial color="#1b1b1f" /></mesh>
        ))}
      </group>
      {/* bed */}
      <RoundedBox args={[1.9, 0.5, 1.2]} radius={0.06} position={[0, 0.25, -0.45]}><meshStandardMaterial color="#47506a" roughness={0.9} /></RoundedBox>
      <RoundedBox args={[0.6, 0.14, 0.35]} radius={0.06} position={[-0.6, 0.56, -0.85]}><meshStandardMaterial color="#c9ccd6" /></RoundedBox>
    </group>
  );
};
