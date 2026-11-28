import { useMemo } from "react";
import * as THREE from "three";

/** Wrinkly stylised brain with a glowing reward centre. */
export const Brain: React.FC<{ glow: number; rot: number } & { position?: [number, number, number] }> = ({ glow, rot, position }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.62, 96, 64);
    const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = Math.sin(v.x * 22 + Math.sin(v.y * 9) * 2) * Math.sin(v.y * 19 + Math.cos(v.z * 11) * 2) * Math.sin(v.z * 17);
      v.multiplyScalar(1 + n * 0.045);
      v.x *= 0.82; v.y *= 0.78;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={position} rotation={[0.15, rot, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geo} position={[s * 0.27, 0, 0]} scale={[0.72, 1, 1.15]}>
          <meshStandardMaterial color="#f2a0b4" roughness={0.55} transparent opacity={0.92} />
        </mesh>
      ))}
      <mesh position={[0, -0.12, 0.25]}>
        <sphereGeometry args={[0.13, 24, 16]} />
        <meshStandardMaterial color="#ffd23f" emissive="#ffb300" emissiveIntensity={0.2 + glow * 4} toneMapped={false} />
      </mesh>
      <pointLight position={[0, -0.1, 0.6]} color="#ffb300" intensity={glow * 6} distance={2.5} />
      <mesh position={[0, -0.62, -0.1]}><cylinderGeometry args={[0.12, 0.08, 0.4, 16]} /><meshStandardMaterial color="#e48ea4" /></mesh>
    </group>
  );
};
