import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { marqueeTex, N_SYM, reelTex } from "./textures";

export type ReelPlan = { ts: number; target: number; Td: number; v?: number; t0?: number };
/** Reel position in symbol units at time t: spins at v sym/s, decelerates over Td, lands on target at ts (with a small bounce). */
export const reelAt = (t: number, { ts, target, Td, v = 14, t0 = -Infinity }: ReelPlan): number => {
  const tt = Math.max(t, t0), tau = ts - tt;
  if (tau <= 0) return target + 0.1 * Math.sin(-tau * 22) * Math.exp(tau * 9);
  if (tau <= Td) return target - (v * tau * tau) / (2 * Td);
  return target - (v * Td) / 2 - v * (tau - Td);
};

const RX = [-0.54, 0, 0.54];
const Reel: React.FC<{ p: number; x: number }> = ({ p, x }) => {
  const tex = reelTex();
  const mats = useMemo(() => [
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ color: "#2a1a3a" }),
    new THREE.MeshStandardMaterial({ color: "#2a1a3a" }),
  ], [tex]);
  return (
    <group position={[x, 1.75, -0.09]} rotation={[((p + 0.5) * 2 * Math.PI) / N_SYM, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats}>
        <cylinderGeometry args={[0.55, 0.55, 0.46, 64, 1]} />
      </mesh>
    </group>
  );
};

export const Machine: React.FC<{ reels: number[]; lights?: number; t: number; glow3?: number; press?: number; outline3?: number } & ThreeElements["group"]> = ({
  reels, lights = 1, t, glow3 = 0, press = 0, outline3 = 0, ...g
}) => {
  const on = lights > 0.5;
  const metal = { metalness: 0.55, roughness: 0.35 };
  const bulbs = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 12; i++) pts.push([-0.95 + (i * 1.9) / 11, 3.0], [-0.95 + (i * 1.9) / 11, 2.5]);
    return pts;
  }, []);
  return (
    <group {...g}>
      {/* cabinet */}
      <RoundedBox args={[2.1, 1.1, 1.0]} radius={0.06} position={[0, 0.55, 0]}><meshStandardMaterial color="#4b1585" {...metal} /></RoundedBox>
      <RoundedBox args={[2.1, 1.35, 0.9]} radius={0.05} position={[0, 1.78, -0.05]}><meshStandardMaterial color="#26093f" {...metal} /></RoundedBox>
      <RoundedBox args={[2.1, 0.62, 0.9]} radius={0.06} position={[0, 2.76, -0.05]}><meshStandardMaterial color="#4b1585" {...metal} /></RoundedBox>
      <mesh position={[0, 2.76, 0.405]}><planeGeometry args={[1.9, 0.46]} /><meshBasicMaterial map={marqueeTex("SCATTER", on)} toneMapped={false} /></mesh>
      {bulbs.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.42]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color="#332200" emissive={on && (i + Math.floor(t * 8)) % 3 === 0 ? "#ffe066" : on ? "#b04dff" : "#000"} emissiveIntensity={on ? 2.2 : 0} />
        </mesh>
      ))}
      {/* reels + window frame */}
      {reels.map((p, i) => <Reel key={i} p={p} x={RX[i]} />)}
      <mesh position={[0, 2.33, 0.45]}><boxGeometry args={[2.1, 0.3, 0.1]} /><meshStandardMaterial color="#d4a017" {...metal} /></mesh>
      <mesh position={[0, 1.17, 0.45]}><boxGeometry args={[2.1, 0.3, 0.1]} /><meshStandardMaterial color="#d4a017" {...metal} /></mesh>
      {[-0.98, 0.98].map((x) => <mesh key={x} position={[x, 1.75, 0.45]}><boxGeometry args={[0.14, 0.9, 0.1]} /><meshStandardMaterial color="#d4a017" {...metal} /></mesh>)}
      {[-0.27, 0.27].map((x) => <mesh key={x} position={[x, 1.75, 0.44]}><boxGeometry args={[0.04, 0.9, 0.06]} /><meshStandardMaterial color="#1a0630" /></mesh>)}
      {/* payline */}
      <mesh position={[0, 1.75, 0.47]}><boxGeometry args={[1.8, 0.016, 0.01]} /><meshBasicMaterial color={on ? "#ff2b2b" : "#330000"} toneMapped={false} /></mesh>
      {/* reel-3 anticipation glow */}
      {glow3 > 0 ? (
        <group position={[0.54, 1.75, 0.48]}>
          {[[0, 0.43, 0.5, 0.03], [0, -0.43, 0.5, 0.03], [-0.25, 0, 0.03, 0.89], [0.25, 0, 0.03, 0.89]].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]}><boxGeometry args={[w, h, 0.02]} /><meshBasicMaterial color="#ffd23f" transparent opacity={glow3} toneMapped={false} /></mesh>
          ))}
          <pointLight position={[0, 0, 0.3]} color="#ffb300" intensity={glow3 * 3} distance={1.5} />
        </group>
      ) : null}
      {/* near-miss outline: the cell just above the payline */}
      {outline3 > 0 ? (
        <group position={[0.54, 1.75 + 0.55 * Math.sin((0.6 * 2 * Math.PI) / N_SYM), 0.52]} scale={outline3}>
          {[[0, 0.17, 0.5, 0.025], [0, -0.17, 0.5, 0.025], [-0.25, 0, 0.025, 0.36], [0.25, 0, 0.025, 0.36]].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]}><boxGeometry args={[w, h, 0.02]} /><meshBasicMaterial color="#ff2b2b" toneMapped={false} /></mesh>
          ))}
        </group>
      ) : null}
      {/* spin button + coin tray */}
      <mesh position={[0.6, 1.12 - press * 0.03, 0.25]}><cylinderGeometry args={[0.14, 0.14, 0.07, 32]} /><meshStandardMaterial color="#ff2b5e" emissive="#ff2b5e" emissiveIntensity={on ? 0.6 + press : 0.05} /></mesh>
      <mesh position={[-0.5, 1.12, 0.25]}><cylinderGeometry args={[0.09, 0.09, 0.05, 24]} /><meshStandardMaterial color="#2b8cff" emissive="#2b8cff" emissiveIntensity={on ? 0.4 : 0} /></mesh>
      <mesh position={[0, 0.32, 0.47]}><boxGeometry args={[1.1, 0.22, 0.12]} /><meshStandardMaterial color="#0f0418" /></mesh>
    </group>
  );
};
