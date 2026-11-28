import * as THREE from "three";
import { Easing } from "remotion";
import { Camera } from "../../jun/three/World";
import { Jun } from "../../jun/three/Jun";
import { Coin, faceTo, Phone, Room } from "../../jun/three/props";
import { EV, lerp, lerp3, pop, prog, SceneData } from "../util";
import { Brain } from "./Brain";
import { Machine, reelAt } from "./Machine";
import { badgeTex, cardTex, phoneSlot } from "./textures";

type V3 = [number, number, number];
const MISS = 0.6; // near-miss: scatter rests 0.6 of a symbol above the payline

const Casino: React.FC<{ dim?: number }> = ({ dim = 1 }) => (
  <>
    <ambientLight intensity={0.25 * dim + 0.03} />
    <spotLight position={[0, 4.5, 4]} angle={0.5} penumbra={0.7} intensity={45 * dim} color="#fff1d6" />
    <pointLight position={[-2.2, 2.2, 1.5]} intensity={10 * dim} color="#b04dff" />
    <pointLight position={[2.2, 1.6, 1.5]} intensity={8 * dim} color="#ff2fa8" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#14061f" metalness={0.3} roughness={0.4} />
    </mesh>
  </>
);

// ---------- 1: the near-miss ----------
const S1: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const [a, b, c] = EV.s1_stops;
  const reels = [reelAt(t, { ts: a, target: 30, Td: 0.35 }), reelAt(t, { ts: b, target: 40, Td: 0.4 }), reelAt(t, { ts: c, target: 50 - MISS, Td: c - EV.s1_slow })];
  const glow = t > b && t < c + 0.3 ? 0.55 + 0.45 * Math.sin(t * 18) : 0;
  return (
    <>
      <Camera t={t} pos={lerp3([0, 1.75, 4.9], [0, 1.75, 3.9], prog(t, 0, d))} target={[0, 1.6, 0]} shake={t > c ? 0.02 * Math.exp(-(t - c) * 5) : 0} />
      <Casino />
      <Machine reels={reels} t={t} glow3={glow} />
    </>
  );
};

// ---------- 2: Jun at night ----------
const ROOM_JUN: V3 = [0, 0.02, 0.05];
const S2: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const taps = EV.s2_taps.filter((x) => t >= x).length;
  const jig = EV.s2_taps.reduce((acc, x) => acc + (t > x ? Math.exp(-(t - x) * 25) : 0), 0);
  const phone: V3 = [0, 0.95 - jig * 0.01, 0.44];
  return (
    <>
      <Camera t={t} pos={lerp3([0.55, 1.55, 3.7], [0.3, 1.6, 3.0], prog(t, 0, d))} target={[0, 1.5, 0]} />
      <ambientLight intensity={0.07} />
      <directionalLight position={[1, 2.5, -3]} intensity={0.3} color="#5577aa" />
      <Room dawn={0} />
      <Jun position={ROOM_JUN} sit={1} armL={[-0.8, 0, -0.38]} armR={[-0.8, 0, 0.38]} elbowL={-1} elbowR={-1} mouth={-0.1} tired={0.7} head={[0.38, 0, 0]} />
      <Phone position={phone} quaternion={faceTo(phone, [0, 1.65, 0.05])} screen={phoneSlot(taps + Math.floor(t * 3), taps > 0)} glow="#b04dff" glowI={1.8} />
    </>
  );
};

// ---------- 3: slow-motion replay ----------
const S3: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const r3 = reelAt(t, { t0: 0.35, ts: EV.s3_stop, target: 50 - MISS, Td: EV.s3_stop - 0.35, v: 1.8 });
  return (
    <>
      <Camera t={t} pos={lerp3([1.5, 2.0, 2.6], [1.15, 1.95, 2.05], prog(t, 0, d))} target={[0.42, 1.82, 0]} />
      <Casino />
      <Machine reels={[30, 40, r3]} t={t * 0.25} glow3={0.7} outline3={Math.min(1, pop(t, EV.s3_stop + 0.15, 10))} />
    </>
  );
};

// ---------- 4: decided at the press ----------
const S4: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const P = EV.s4_press, S = EV.s4_stop;
  const reels = [reelAt(t, { t0: P, ts: S - 1.1, target: 70, Td: 0.4 }), reelAt(t, { t0: P, ts: S - 0.55, target: 80, Td: 0.4 }), reelAt(t, { t0: P, ts: S, target: 90 - MISS, Td: 0.9 })];
  const press = t > P ? Math.max(0, 1 - (t - P) * 4) : 0;
  const k = prog(t, EV.s4_card, EV.s4_card + 0.7, Easing.out(Easing.cubic));
  const cardPos = lerp3([0, 0.35, 0.6], [-0.05, 2.45, 2.3], k);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2 * (1 - k), (1 - k) * 6 + Math.sin(t * 1.5) * 0.08, (1 - k) * 0.5));
  return (
    <>
      <Camera t={t} pos={lerp3([0.25, 1.75, 5.1], [0, 1.8, 4.6], prog(t, 0, d))} target={[0, 1.85, 0]} />
      <Casino />
      <Machine reels={reels} t={t} press={press} />
      {t >= EV.s4_card ? (
        <mesh position={cardPos} quaternion={q} scale={lerp(0.2, 1, k)}>
          <planeGeometry args={[0.6, 0.82]} />
          <meshBasicMaterial map={cardTex()} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </>
  );
};

// ---------- 5: the brain ----------
const S5: React.FC<{ t: number }> = ({ t }) => {
  const g = t < EV.s5_glow ? 0 : Math.min(1, (t - EV.s5_glow) * 4) * (0.75 + 0.25 * Math.sin((t - EV.s5_glow) * 9));
  return (
    <>
      <Camera t={t} pos={[0, 1.55, 3.3 - prog(t, 0, 5) * 0.4]} target={[0, 1.75, 0]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[2, 3, 3]} intensity={1.6} color="#d6c8ff" />
      <pointLight position={[-2, 1, 1]} intensity={6} color="#7c3aed" />
      <Brain glow={g} rot={-0.5 + t * 0.35} position={[0, 1.55, 0]} />
    </>
  );
};

// ---------- 6: every near-miss costs ----------
export const spinsAt = (t: number) => {
  const [m0, m1, m2] = EV.s6_marks;
  if (t < m0) return 0;
  if (t < m1) return Math.round(lerp(1, 10, prog(t, m0, m1, (x) => x)));
  if (t < m2) return Math.round(lerp(10, 100, prog(t, m1, m2, (x) => x)));
  return Math.round(100 + (t - m2) * 12);
};
const S6: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const sp = spinsAt(t);
  const left = Math.max(0, Math.round(24 * (1 - sp / 130)));
  return (
    <>
      <Camera t={t} pos={lerp3([0, 1.75, 4.8], [0, 1.75, 4.1], prog(t, 0, d))} target={[0, 1.7, 0]} />
      <Casino />
      <Machine reels={[0, 1, 2].map((i) => t * (7 + 5 * t) * (1 + 0.12 * i) + i * 3)} t={t * 2} />
      {Array.from({ length: left }).map((_, i) => <Coin key={i} r={0.085} position={[-0.8, 1.11 + i * 0.013, 0.33]} rotation={[0, i, 0]} />)}
    </>
  );
};

// ---------- 7: same odds every spin ----------
const S7: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const R = EV.s7_reset;
  return (
    <>
      <Camera t={t} pos={lerp3([0, 1.35, 8.4], [0, 1.35, 7.6], prog(t, 0, d))} target={[0, 1.15, 0]} />
      <Casino />
      {[-1, 0, 1].map((k, i) => {
        const reels = [0, 1, 2].map((r) => (t < R ? [30, 40, 50 - MISS][r] : reelAt(t, { t0: R, ts: R + 0.9 + r * 0.25 + i * 0.1, target: 60 + 10 * r + [3, 5, 7, 2, 8, 4, 6, 1, 9][i * 3 + r], Td: 0.35 })));
        return (
          <group key={k} position={[k * 1.08, 0, 0]}>
            <Machine reels={reels} t={t + i} scale={0.48} />
            <mesh position={[0, 1.72, 0.3]} scale={Math.min(1, pop(t, 0.2 + i * 0.15, 10))}>
              <planeGeometry args={[0.8, 0.25]} />
              <meshBasicMaterial map={badgeTex(`SPIN #${i + 1}`, "#7c3aed")} toneMapped={false} transparent />
            </mesh>
            <mesh position={[0, 2.02, 0.3]} scale={Math.min(1, pop(t, EV.s7_badge + i * 0.12, 10))}>
              <planeGeometry args={[0.95, 0.3]} />
              <meshBasicMaterial map={badgeTex("PAREHO", "#16a34a")} toneMapped={false} transparent />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

// ---------- 8: lights out, morning ----------
const S8: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s8_room) {
    const P = EV.s8_power;
    const flick = t < P ? 1 : t < P + 0.35 ? (Math.floor((t - P) * 30) % 2) : 0;
    return (
      <>
        <Camera t={t} pos={lerp3([0, 1.75, 3.9], [0, 1.85, 5.2], prog(t, 0, EV.s8_room))} target={[0, 1.65, 0]} />
        <Casino dim={t < P ? 1 : lerp(1, 0.12, prog(t, P, P + 0.6))} />
        <Machine reels={[30, 40, 50 - MISS]} t={t} lights={flick} glow3={flick ? 0.6 + 0.4 * Math.sin(t * 18) : 0} />
      </>
    );
  }
  const tr = t - EV.s8_room, dawn = prog(tr, 0.2, 2.6), lift = prog(tr, 0.6, 2.4);
  return (
    <>
      <Camera t={t} pos={lerp3([0.6, 1.65, 3.4], [0.4, 1.62, 3.0], prog(tr, 0, 6))} target={[0, 1.55, 0]} />
      <ambientLight intensity={0.08 + dawn * 0.35} color="#ffd6a8" />
      <directionalLight position={[1, 2.5, -3]} intensity={0.3 + dawn * 3.5} color={new THREE.Color("#5577aa").lerp(new THREE.Color("#ffb46b"), dawn)} />
      <pointLight position={[0.9, 1.75, -1.2]} intensity={dawn * 6} color="#ffc27a" distance={4} />
      <Room dawn={dawn} />
      <Jun position={ROOM_JUN} sit={1} mouth={lerp(-0.4, 0.2, lift)} tired={lerp(0.8, 0.4, lift)} head={[lerp(0.35, 0.0, lift), 0, 0]}
        armL={[0.1, 0, 0.15]} armR={[0.1, 0, -0.15]} elbowL={-0.5} elbowR={-0.5} />
      <Phone position={[0.45, 0.52, 0.05]} rotation={[Math.PI / 2, 0, 0.3]} screen={phoneSlot(0, false)} />
    </>
  );
};

export const World: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const d = scene.duration;
  switch (scene.id) {
    case 1: return <S1 t={t} d={d} />;
    case 2: return <S2 t={t} d={d} />;
    case 3: return <S3 t={t} d={d} />;
    case 4: return <S4 t={t} d={d} />;
    case 5: return <S5 t={t} />;
    case 6: return <S6 t={t} d={d} />;
    case 7: return <S7 t={t} d={d} />;
    default: return <S8 t={t} />;
  }
};
