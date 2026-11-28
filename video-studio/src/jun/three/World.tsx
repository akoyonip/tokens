import { PerspectiveCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Easing } from "remotion";
import { EV, lerp, lerp3, pop, prog, rand, SceneData } from "../util";
import { Jun, Motorbike } from "./Jun";
import { City, Coin, faceTo, Phone, Room } from "./props";
import { callScreen, chatScreen, helpScreen, loanCard, offScreen, payslipTex, signTex, slotScreen } from "./screens";

type V3 = [number, number, number];
// Camera quaternion: cameras look down -z, so use Matrix4.lookAt(eye, target) directly.
const camQ = (pos: V3, target: V3) =>
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...target), new THREE.Vector3(0, 1, 0)));
export const Camera: React.FC<{ pos: V3; target: V3; fov?: number; shake?: number; t: number }> = ({ pos, target, fov = 40, shake = 0, t }) => {
  const p: V3 = [pos[0] + Math.sin(t * 53) * shake, pos[1] + Math.cos(t * 41) * shake, pos[2]];
  return <PerspectiveCamera makeDefault position={p} quaternion={camQ(p, target)} fov={fov} near={0.05} far={80} />;
};

const HOLD = { armL: [-0.95, 0, -0.38] as V3, armR: [-0.95, 0, 0.38] as V3, elbowL: -1.0, elbowR: -1.0 };

// ---------------- Scene 1: the ₱50 coin ----------------
const S1: React.FC<{ t: number }> = ({ t }) => {
  const fall = prog(t, 1.25, 1.55, Easing.in(Easing.quad));
  const spin = 18 * (1 - Math.exp(-t * 0.9)) + fall * 0.4;
  const bounce = t > 1.55 ? Math.abs(Math.sin((t - 1.55) * 18)) * Math.exp(-(t - 1.55) * 7) * 0.08 : 0;
  const slam = t >= EV.s1_slam;
  return (
    <>
      <Camera t={t} pos={lerp3([0, 0.75, 2.6], [0, 2.3, 2.0], prog(t, 0, EV.s1_slam))} target={[0, 0.25, 0]} fov={38} shake={slam ? 0.06 * Math.exp(-(t - EV.s1_slam) * 4) : 0} />
      <ambientLight intensity={0.15} />
      <spotLight position={[0.6, 3, 1.2]} angle={0.45} penumbra={0.6} intensity={60} color={slam ? "#ff4040" : "#ffe2a8"} />
      <pointLight position={[-1, 0.6, 1]} intensity={slam ? 8 : 2} color={slam ? "#ff2020" : "#ffb347"} />
      <group rotation={[0, spin, 0]} position={[0, 0.03 + 0.47 * (1 - fall) + bounce, 0]}>
        <Coin r={0.5} rotation={[(Math.PI / 2) * (1 - fall), 0, 0]} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0c0a08" metalness={0.4} roughness={0.35} />
      </mesh>
    </>
  );
};

// ---------------- Scenes 2–3: sunset street, on the motorbike ----------------
const JUN_ROOT: V3 = [0, 0.28, -0.15];
const PHONE_POS: V3 = [0, 1.2, 0.33];
const FACE: V3 = [0, 1.62, -0.1];
const Street: React.FC<{ t: number; win: boolean; tc: number; burst: number }> = ({ t, win, tc, burst }) => {
  const celebrate = win ? pop(tc, burst, 7) : 0;
  return (
    <>
      <hemisphereLight args={["#ffb08a", "#2c2038", 0.9]} />
      <directionalLight position={[-6, 3, -8]} intensity={2.4} color="#ff8a4c" />
      <directionalLight position={[4, 5, 6]} intensity={0.6} color="#9fb6ff" />
      <City />
      <Motorbike position={[0, 0, 0]} />
      <Jun position={JUN_ROOT} sit={1} mouth={win ? lerp(0.6, 1, celebrate) : 0.55}
        head={[lerp(0.38, -0.25, celebrate), 0, 0]}
        armL={win ? lerp3(HOLD.armL, [-0.3, 0, 2.6], celebrate) : HOLD.armL}
        armR={win ? lerp3(HOLD.armR, [-0.3, 0, -2.6], celebrate) : HOLD.armR}
        elbowL={win ? lerp(-1, -0.3, celebrate) : -1} elbowR={win ? lerp(-1, -0.3, celebrate) : -1} helmet />
      <Phone position={win ? lerp3(PHONE_POS, [-0.62, 2.35, 0.1], celebrate) : PHONE_POS}
        quaternion={win && celebrate > 0.5 ? faceTo([-0.62, 2.35, 0.1], [0, 2.2, 3]) : faceTo(PHONE_POS, FACE)}
        screen={slotScreen(Math.floor(tc * 6) % 8, win && tc >= burst - 0.3)} glow={win ? "#ffd23f" : "#ff5edb"} glowI={win ? 2 : 1.1} />
      {win ? <CoinBurst t={tc - burst} from={[-0.62, 2.35, 0.1]} /> : null}
    </>
  );
};
const CoinBurst: React.FC<{ t: number; from: V3 }> = ({ t, from }) => {
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: 46 }).map((_, i) => {
        const vx = (rand(i, 1) - 0.5) * 3.2, vy = 2.2 + rand(i, 2) * 3.2, vz = (rand(i, 3) - 0.2) * 2.4;
        const y = Math.max(0.02, from[1] + vy * t - 4.9 * t * t);
        return <Coin key={i} r={0.07} position={[from[0] + vx * t, y, from[2] + vz * t]} rotation={[t * (4 + i % 5), t * 3, i]} />;
      })}
    </>
  );
};
const S2: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const a = lerp(0.62, 0.36, prog(t, 0, d)), r = lerp(4.7, 4.2, prog(t, 0, d));
  return (
    <>
      <Camera t={t} pos={[Math.sin(a) * r, 1.7, Math.cos(a) * r]} target={[0, 1.4, 0]} />
      <Street t={t} tc={t} win={false} burst={0} />
    </>
  );
};
const S3: React.FC<{ t: number }> = ({ t }) => {
  const tc = Math.min(t, EV.s3_freeze);
  const k = prog(tc, 0, EV.s3_freeze);
  return (
    <>
      <Camera t={tc} pos={lerp3([1.2, 1.8, 4.6], [0.8, 1.95, 4.9], k)} target={[0, 1.75, 0]} shake={tc > EV.s3_burst ? 0.02 * Math.exp(-(tc - EV.s3_burst) * 3) : 0} />
      <Street t={t} tc={tc} win burst={EV.s3_burst} />
    </>
  );
};

// ---------------- Neon void (scenes 4–6) ----------------
const Neon: React.FC<{ red?: number }> = ({ red = 0 }) => (
  <>
    <ambientLight intensity={0.35} />
    <pointLight position={[-2, 2.5, 1.5]} intensity={14} color={new THREE.Color("#b04dff").lerp(new THREE.Color("#ff2244"), red)} />
    <pointLight position={[2, 1.5, 1]} intensity={10} color={new THREE.Color("#27ffb0").lerp(new THREE.Color("#ff5a1f"), red)} />
    <pointLight position={[0, 3, -2]} intensity={8} color="#ff2fa8" />
    <gridHelper args={[30, 60, "#ff2fa8", "#4b1d8f"]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#0d0420" roughness={0.6} />
    </mesh>
  </>
);
const S4: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const phone: V3 = [0, 1.3, 0.42];
  const slipK = prog(t, EV.s4_payslip, EV.s4_payslip + 1.3, Easing.in(Easing.cubic));
  return (
    <>
      <Camera t={t} pos={lerp3([0.8, 1.75, 3.9], [0.5, 1.7, 3.3], prog(t, 0, d))} target={[0, 1.75, 0.2]} />
      <Neon />
      <Jun sit={0} {...HOLD} mouth={-0.45} tired={0.3} head={[0.3, 0, 0]} />
      <Phone position={phone} quaternion={faceTo(phone, [0, 1.75, 0.05])} screen={slotScreen(Math.floor(t * 4) % 8, false, "₱0")} glow="#27ffb0" glowI={2.5} />
      {Array.from({ length: 36 }).map((_, i) => {
        const t0 = EV.s4_drain + rand(i, 5) * 0.9;
        const k = prog(t, t0, t0 + 0.9, Easing.in(Easing.quad));
        if (k >= 1) return null;
        const ang = rand(i, 6) * Math.PI * 2 + k * 4, rad = (0.8 + rand(i, 7) * 1.3) * (1 - k);
        return <Coin key={i} r={0.07 * (1 - k * 0.7)} position={[phone[0] + Math.cos(ang) * rad, lerp(0.3 + rand(i, 8) * 2.2, phone[1], k), phone[2] + Math.sin(ang) * rad * 0.6]} rotation={[t * 5 + i, t * 3, 0]} />;
      })}
      {slipK < 1 ? (
        <mesh position={lerp3([1.1, 2.4, 0.4], phone, slipK)} rotation={[0.2, -0.4 + slipK * 6, slipK * 4]} scale={1 - slipK * 0.9}>
          <planeGeometry args={[0.5, 0.66]} />
          <meshBasicMaterial map={payslipTex()} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ) : null}
    </>
  );
};
const S5: React.FC<{ t: number }> = ({ t }) => {
  const stage = t < EV.s5_msg ? 0 : t < EV.s5_seen ? 1 : t < EV.s5_typing ? 2 : t < EV.s5_sent ? 3 : 4;
  return (
    <>
      <Camera t={t} pos={[0, 1.42, 2.5 - prog(t, 0, 4) * 0.15]} target={[0, 1.42, 0]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[1, 2, 2]} intensity={6} color="#b04dff" />
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[(rand(i, 1) - 0.5) * 3, 0.2 + rand(i, 2) * 2.2, -1.5 - rand(i, 3) * 2]}>
          <sphereGeometry args={[0.08 + rand(i, 4) * 0.2, 16, 12]} />
          <meshBasicMaterial color={i % 2 ? "#ff2fa8" : "#7c3aed"} transparent opacity={0.5} />
        </mesh>
      ))}
      <Phone position={[0, 1.05, 0]} rotation={[Math.sin(t * 0.8) * 0.06, Math.sin(t * 0.6) * 0.12 - 0.08, 0]} scale={6.1} screen={chatScreen(stage, Math.floor(t * 6))} />
    </>
  );
};
const S6: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const starts: number[] = [];
  const [a0, a1, a2, a3] = EV.s6_apps;
  starts.push(a0, a1, a2, a2 + 0.12, a3, a3 + 0.1, a3 + 0.2, a3 + 0.3);
  for (let i = 0; i < 8; i++) starts.push(a3 + 0.9 + i * 0.12);
  const ANG = [30, -30, 75, -75, 120, -120, 165, -165];
  const k = prog(t, 0.5, d, Easing.inOut(Easing.quad));
  return (
    <>
      <Camera t={t} pos={lerp3([0, 1.75, 4.4], [0, 4.6, 5.4], k)} target={lerp3([0, 1.55, 0], [0, 1.05, 0], k)} />
      <Neon red={prog(t, 0, d)} />
      <Jun mouth={-0.7} tired={0.45} head={[0.1, 0, 0]} armL={[-0.8, 0, 0.5]} armR={[-0.8, 0, -0.5]} elbowL={-1.6} elbowR={-1.6} />
      {starts.map((s, i) => {
        const sc = Math.max(0, pop(t, s, 10));
        if (sc <= 0) return null;
        const row = i < 8 ? 0 : 1, th = ((ANG[i % 8] + row * 15) * Math.PI) / 180, R = 1.35 + row * 0.15;
        return (
          <group key={i} position={[Math.sin(th) * R, 0.75 + row * 1.15, Math.cos(th) * R]} rotation={[0, th, 0]} scale={sc}>
            <mesh>
              <boxGeometry args={[0.8, 1.04, 0.03]} />
              <meshStandardMaterial color="#120c1c" />
            </mesh>
            <mesh position={[0, 0, 0.017]}>
              <planeGeometry args={[0.78, 1.02]} />
              <meshBasicMaterial map={loanCard(i)} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

// ---------------- Scene 7: everyone gets the call ----------------
const CONTACTS: { name: string; p: V3 }[] = [
  { name: "Mama", p: [-0.62, 2.45, 0.2] }, { name: "Boss", p: [0.62, 2.45, 0.2] }, { name: "Tita Baby", p: [-0.62, 3.2, 0] },
  { name: "Kuya Jay", p: [0.62, 3.2, 0] }, { name: "Ninang", p: [-0.21, 3.55, -0.2] }, { name: "Ex", p: [0.21, 3.55, -0.2] },
];
const S7: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const hands = prog(t, EV.s7_rings[0] - 0.3, EV.s7_rings[0] + 0.4);
  return (
    <>
      <Camera t={t} pos={lerp3([0, 2.0, 6.2], [0, 2.1, 5.4], prog(t, 0, d))} target={[0, 1.95, 0]} />
      <hemisphereLight args={["#7d95b8", "#10151f", 0.6]} />
      <directionalLight position={[2, 4, 3]} intensity={0.8} color="#a8c0ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#141b26" /></mesh>
      <Jun mouth={-0.8} tired={0.6} head={[0.15 - hands * 0.1, 0, 0]}
        armL={lerp3([0, 0, 0.12], [0, 0, 2.5], hands)} armR={lerp3([0, 0, -0.12], [0, 0, -2.5], hands)}
        elbowL={-0.1} elbowR={-0.1} elbowZL={lerp(0, 1.85, hands)} elbowZR={lerp(0, -1.85, hands)} />
      {CONTACTS.map((c, i) => {
        const r = EV.s7_rings[i], lit = t >= r;
        const shake = lit ? Math.sin(t * 70 + i) * 0.07 : 0;
        return (
          <Phone key={c.name} position={c.p} rotation={[0, 0, shake]} scale={2.7} screen={callScreen(c.name, lit)}
            glow="#6fa8ff" glowI={lit ? 1.2 : 0} />
        );
      })}
    </>
  );
};

// ---------------- Scene 8: the pawnshop ----------------
const S8: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const kk = prog(t, EV.s8_keys, EV.s8_keys + 0.8);
  const ride = prog(t, EV.s8_ride, d + 0.6, Easing.in(Easing.quad));
  return (
    <>
      <Camera t={t} pos={lerp3([2.7, 2.05, 4.6], [2.3, 1.95, 4.2], prog(t, 0, d))} target={[0, 1.5, -0.4]} />
      <fog attach="fog" args={["#141a24", 3.5, 9]} />
      <hemisphereLight args={["#8fa3c0", "#0f131a", 0.55]} />
      <pointLight position={[-0.4, 2.6, 0.6]} intensity={9} color="#d6e6ff" distance={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#1d232d" /></mesh>
      {/* counter + bars + sign */}
      <RoundedBox args={[0.55, 1.05, 1.6]} radius={0.03} position={[-0.6, 0.525, 0]}><meshStandardMaterial color="#5b4636" roughness={0.7} /></RoundedBox>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-0.78, 1.65, -0.7 + i * 0.175]}><cylinderGeometry args={[0.012, 0.012, 1.2, 8]} /><meshStandardMaterial color="#9aa4b1" metalness={0.8} roughness={0.3} /></mesh>
      ))}
      <mesh position={[-0.86, 2.3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 0.4]} />
        <meshBasicMaterial map={signTex("SANGLAAN", "#a51b1b", "#fff3c4")} toneMapped={false} />
      </mesh>
      <Jun position={[0.35, 0, 0.05]} rotation={[0, -Math.PI / 2, 0]} mouth={-0.55} tired={0.75} head={[0.25, 0, 0]}
        armL={lerp3([0, 0, 0.12], [-1.25, 0, 0.1], prog(t, EV.s8_keys - 0.5, EV.s8_keys))} elbowL={-0.2} />
      {/* keys */}
      <group position={lerp3([0.18, 1.1, 0.42], [-0.6, 1.075, 0.2], kk)} rotation={[Math.PI / 2 * kk, 0, t]}>
        <mesh><torusGeometry args={[0.035, 0.008, 8, 20]} /><meshStandardMaterial color="#c9c9c9" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[0, -0.07, 0]}><boxGeometry args={[0.02, 0.09, 0.006]} /><meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} /></mesh>
      </group>
      <Motorbike position={[1.45, 0, lerp(-1.5, -9, ride)]} rotation={[0, Math.PI, 0]} />
    </>
  );
};

// ---------------- Scenes 9–10: the dark room ----------------
const ROOM_JUN: V3 = [0, 0.02, 0.05];
const S9: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const k = prog(t, 0, d, Easing.inOut(Easing.sin));
  const phone: V3 = [0, 0.9, 0.44];
  return (
    <>
      <Camera t={t} pos={lerp3([0.5, 1.5, 3.9], [0.15, 1.6, 2.05], k)} target={lerp3([0, 1.4, 0], [0, 1.72, 0.1], k)}
        shake={t > EV.s9_slam ? 0.04 * Math.exp(-(t - EV.s9_slam) * 4) : 0} />
      <ambientLight intensity={0.06} />
      <directionalLight position={[1, 2.5, -3]} intensity={0.25} color="#5577aa" />
      <Room dawn={0} />
      <Jun position={ROOM_JUN} sit={1} {...HOLD} armL={[-0.75, 0, -0.38]} armR={[-0.75, 0, 0.38]} mouth={-0.75} tired={1} head={[0.42, 0, 0]} />
      <Phone position={phone} quaternion={faceTo(phone, [0, 1.65, 0.05])} screen={loanCard(3)} glow="#4f86ff" glowI={1.6} />
    </>
  );
};
const S10: React.FC<{ t: number }> = ({ t }) => {
  const down = prog(t, EV.s10_down, EV.s10_down + 0.6);
  const dawn = prog(t, EV.s10_light, EV.s10_light + 2.5);
  const lift = prog(t, EV.s10_light + 0.6, EV.s10_light + 2.2);
  const call = prog(t, EV.s10_call, EV.s10_call + 0.9);
  const held: V3 = [0, 0.9, 0.44], bed: V3 = [0.45, 0.52, 0.05], shown: V3 = [0.06, 1.28, 0.8];
  const pos = call > 0 ? lerp3(bed, shown, call) : lerp3(held, bed, down);
  const q = call > 0
    ? new THREE.Quaternion().slerpQuaternions(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), faceTo(shown, [0.3, 1.4, 3]), call)
    : new THREE.Quaternion().slerpQuaternions(faceTo(held, [0, 1.65, 0.05]), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), down);
  const cam1: V3 = [0.15, 1.6, 2.05], cam2: V3 = [0.6, 1.65, 3.3], cam3: V3 = [0.3, 1.6, 2.45];
  const camPos = call > 0 ? lerp3(cam2, cam3, call) : lerp3(cam1, cam2, prog(t, 0.5, EV.s10_light + 1.5));
  const armUp = Math.max(1 - down, call);
  return (
    <>
      <Camera t={t} pos={camPos} target={call > 0 ? lerp3([0, 1.6, 0], [0.02, 1.62, 0.3], call) : lerp3([0, 1.72, 0.1], [0, 1.6, 0], prog(t, 0.5, EV.s10_light + 1.5))} />
      <ambientLight intensity={0.06 + dawn * 0.35} color="#ffd6a8" />
      <directionalLight position={[1, 2.5, -3]} intensity={0.25 + dawn * 3.5} color={new THREE.Color("#5577aa").lerp(new THREE.Color("#ffb46b"), dawn)} />
      <pointLight position={[0.9, 1.75, -1.2]} intensity={dawn * 6} color="#ffc27a" distance={4} />
      <Room dawn={dawn} />
      <Jun position={ROOM_JUN} sit={1} mouth={lerp(-0.75, 0.15, lift)} tired={lerp(1, 0.5, lift)} head={[lerp(0.42, 0.02, lift), 0, 0]}
        armL={lerp3([0.1, 0, 0.15], [-0.75, 0, -0.38], armUp)} armR={lerp3([0.1, 0, -0.15], [-0.75, 0, 0.38], armUp)} elbowL={lerp(-0.5, -1, armUp)} elbowR={lerp(-0.5, -1, armUp)} />
      <Phone position={pos} quaternion={q} screen={call > 0 ? helpScreen() : down > 0.4 ? offScreen() : loanCard(3)}
        glow={call > 0 ? "#e8fff2" : "#4f86ff"} glowI={call > 0 ? 0.35 : 1.6 * (1 - down)} />
    </>
  );
};

export const World: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const d = scene.duration;
  switch (scene.id) {
    case 1: return <S1 t={t} />;
    case 2: return <S2 t={t} d={d} />;
    case 3: return <S3 t={t} />;
    case 4: return <S4 t={t} d={d} />;
    case 5: return <S5 t={t} />;
    case 6: return <S6 t={t} d={d} />;
    case 7: return <S7 t={t} d={d} />;
    case 8: return <S8 t={t} d={d} />;
    case 9: return <S9 t={t} d={d} />;
    default: return <S10 t={t} />;
  }
};
