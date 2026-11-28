import * as THREE from "three";
import { Easing } from "remotion";
import { Camera } from "../../jun/three/World";
import { makeTex } from "../../jun/three/tex";
import { MONO } from "../fonts";
import { abs, EV, lerp, lerp3, prog, rand, SceneData } from "../util";

type V3 = [number, number, number];
const OR = "#ff5a1f", CY = "#2fd6ff";
const C = { sss: "#2fd6ff", ph: "#3ddc84", pag: "#a46bff", tax: "#ff3b2f", out: "#ffd23f" };
// flow runs along -z
const Z = { in: 12, sss: 6, ph: 1, pag: -4, tax: -9.5, out: -15.5 };
const TANK_X = 2.9, EMP_X = 5.4;

// ---------- small building blocks ----------
const Strip: React.FC<{ p: V3; s: V3; c: string; i?: number }> = ({ p, s, c, i = 2.2 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} toneMapped={false} /></mesh>
);
/** dark block with glowing top edges */
const Block: React.FC<{ p: V3; s: V3; c?: string; glow?: number }> = ({ p, s, c = OR, glow = 1 }) => {
  const [w, h, d] = s, y = p[1] + h / 2 + 0.01, e = 0.04;
  return (
    <group>
      <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color="#20242b" roughness={0.75} metalness={0.2} /></mesh>
      {glow > 0 ? (
        <>
          <Strip p={[p[0], y, p[2] + d / 2]} s={[w, e, e]} c={c} i={2.2 * glow} />
          <Strip p={[p[0], y, p[2] - d / 2]} s={[w, e, e]} c={c} i={2.2 * glow} />
          <Strip p={[p[0] + w / 2, y, p[2]]} s={[e, e, d]} c={c} i={2.2 * glow} />
          <Strip p={[p[0] - w / 2, y, p[2]]} s={[e, e, d]} c={c} i={2.2 * glow} />
        </>
      ) : null}
    </group>
  );
};
/** straight pipe between two z values at height y, along x */
const PipeZ: React.FC<{ x: number; y: number; z0: number; z1: number; r: number; c?: string; glass?: boolean }> = ({ x, y, z0, z1, r, c = OR, glass = true }) => {
  const len = Math.abs(z1 - z0);
  if (len < 0.001) return null;
  return (
    <group position={[x, y, (z0 + z1) / 2]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[r * 0.55, r * 0.55, len, 20]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.6} toneMapped={false} /></mesh>
      {glass ? <mesh><cylinderGeometry args={[r, r, len, 24, 1, true]} /><meshStandardMaterial color={c} transparent opacity={0.18} roughness={0.1} side={THREE.DoubleSide} /></mesh> : null}
    </group>
  );
};
const PipeX: React.FC<{ x0: number; x1: number; y: number; z: number; r: number; c: string }> = ({ x0, x1, y, z, r, c }) => (
  <group position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, Math.PI / 2]}>
    <mesh><cylinderGeometry args={[r * 0.55, r * 0.55, Math.abs(x1 - x0), 16]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.5} toneMapped={false} /></mesh>
    <mesh><cylinderGeometry args={[r, r, Math.abs(x1 - x0), 16, 1, true]} /><meshStandardMaterial color={c} transparent opacity={0.18} side={THREE.DoubleSide} /></mesh>
  </group>
);
const Tank: React.FC<{ z: number; c: string; level: number }> = ({ z, c, level }) => (
  <group position={[TANK_X, 0, z]}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.95, 1.0, 0.2, 32]} /><meshStandardMaterial color="#20242b" /></mesh>
    <mesh position={[0, 0.2 + 1.1 * level, 0]}><cylinderGeometry args={[0.82, 0.82, 2.2 * level, 32]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.1} toneMapped={false} transparent opacity={0.85} /></mesh>
    <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.88, 0.88, 2.2, 32, 1, true]} /><meshStandardMaterial color="#9fb8d0" transparent opacity={0.14} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.42, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.88, 0.035, 8, 48]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} toneMapped={false} /></mesh>
  </group>
);
/** billboard tag (black label, mono text) with a leader line to a target point */
const tagTex = (a: string, b: string) =>
  makeTex(`ptag-${a}-${b}`, 1024, 160, (c, w, h) => {
    c.fillStyle = "rgba(6,8,12,0.92)"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.textBaseline = "middle"; c.font = `700 64px ${MONO}`;
    c.fillStyle = "#ffffff"; c.fillText(a, 34, h / 2 + 2);
    const wa = c.measureText(a + "  ").width;
    c.fillStyle = OR; c.fillText(b, 34 + wa, h / 2 + 2);
  });
const Tag: React.FC<{ at: V3; target: V3; a: string; b: string; q: THREE.Quaternion; show: number; w?: number }> = ({ at, target, a, b, q, show, w = 2.6 }) => {
  if (show <= 0) return null;
  const pts = new Float32Array([...at, ...lerp3(at, target, show)]);
  return (
    <group>
      <line>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[pts, 3]} /></bufferGeometry>
        <lineBasicMaterial color={OR} />
      </line>
      <mesh position={at} quaternion={q} scale={[show, show, show]}>
        <planeGeometry args={[w, w * (160 / 1024)]} />
        <meshBasicMaterial map={tagTex(a, b)} toneMapped={false} transparent depthTest={false} />
      </mesh>
      <mesh position={target}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color={OR} /></mesh>
    </group>
  );
};

// ---------- money flow ----------
const N = 90;
type Div = { z: number; tank: boolean; c: string; start: number; every: number; salt: number };
const Flow: React.FC<{ T: number; divs: Div[]; empT: number }> = ({ T, divs, empT }) => {
  const len = Z.in - Z.out;
  return (
    <>
      {Array.from({ length: N }).map((_, k) => {
        const u = ((k / N + T * 0.07) % 1 + 1) % 1;
        let z = Z.in - u * len, x = 0, y = 1.2, color = OR, visible = true, s = 1;
        for (const d of divs) {
          const diverted = T >= d.start && Math.floor(rand(k, d.salt) * d.every) === 0;
          if (diverted && z < d.z) {
            const over = (d.z - z) / 2.2; // progress along branch
            if (over >= 1) { visible = false; break; }
            if (d.tank) { x = lerp(0, TANK_X - 0.9, over); y = lerp(1.2, 2.3, Math.sin(over * Math.PI / 2)); z = d.z; }
            else { z = d.z; y = 1.2 + over * 0.2; s = 1 - over; }
            color = d.c; break;
          }
        }
        if (!visible) return null;
        return (
          <mesh key={k} position={[x, y, z]} rotation={[0.3, u * 20, 0]} scale={s}>
            <boxGeometry args={[0.26, 0.04, 0.14]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
        );
      })}
      {empT > 0 ? Array.from({ length: 26 }).map((_, k) => {
        const u = ((k / 26 + T * 0.09) % 1 + 1) % 1, z = Z.in - u * (Z.in - Z.pag);
        if (z > Z.in - empT * (Z.in - Z.pag)) return null;
        return <mesh key={`e${k}`} position={[EMP_X, 1.2, z]}><boxGeometry args={[0.24, 0.04, 0.14]} /><meshStandardMaterial color={CY} emissive={CY} emissiveIntensity={2.4} toneMapped={false} /></mesh>;
      }) : null}
    </>
  );
};

// ---------- camera path ----------
type Pose = { p: V3; t: V3 };
const POSE: Pose[] = [
  { p: [10, 17, 24], t: [0.5, 0, 1] },          // 1 establishing (title)
  { p: [7, 7.5, 21], t: [0.8, 1, 11] },         // 2 intake
  { p: [8.6, 7.4, 14.5], t: [1.4, 1.2, 5.6] },  // 3 SSS
  { p: [8.6, 7.4, 9.5], t: [1.4, 1.2, 0.6] },   // 4 PhilHealth
  { p: [8.6, 7.4, 4.5], t: [1.4, 1.2, -4.4] },  // 5 Pag-IBIG
  { p: [8.2, 7.6, -2], t: [0.8, 2.4, -9.5] },   // 6 tax press
  { p: [6.2, 6.6, -8], t: [0.5, 0.9, -15.2] },  // 7 output
  { p: [16, 20, 10], t: [2.8, 0.5, -1] },       // 8 employer reveal
  { p: [12, 24, 20], t: [1.5, 0, -2] },         // 9 pull back
];
const camAt = (id: number, t: number, d: number): Pose => {
  const prev = POSE[Math.max(0, id - 2)], cur = POSE[id - 1];
  const k = id === 1 ? 1 : prog(t, 0, 1.6, Easing.inOut(Easing.cubic));
  const base = { p: lerp3(prev.p, cur.p, k), t: lerp3(prev.t, cur.t, k) };
  const drift = prog(t, 0, d, (x) => x); // slow push-in after arriving
  const dir = [cur.t[0] - cur.p[0], cur.t[1] - cur.p[1], cur.t[2] - cur.p[2]];
  return { p: [base.p[0] + dir[0] * 0.08 * drift, base.p[1] + dir[1] * 0.08 * drift, base.p[2] + dir[2] * 0.08 * drift], t: base.t };
};
const camQ = (pos: V3, target: V3) =>
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...target), new THREE.Vector3(0, 1, 0)));

// ---------- the machine ----------
export const World: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const id = scene.id, d = scene.duration, T = scene.start + t;
  const cam = camAt(id, t, d), q = camQ(cam.p, cam.t);
  const cut = { sss: abs(3, EV.s3_cut), ph: abs(4, EV.s4_cut), pag: abs(5, EV.s5_cut), tax: abs(6, EV.s6_press), pipe: abs(8, EV.s8_pipe), fill: abs(8, EV.s8_fill) };
  const rise = (at: number, a: number, b: number, dur = 1.4) => lerp(a, b, prog(T, at, at + dur, Easing.out(Easing.cubic)));
  const empGrow = prog(T, cut.pipe, cut.pipe + 1.3, Easing.inOut(Easing.cubic));
  const lv = {
    sss: rise(cut.fill, rise(cut.sss, 0.08, 0.45), 0.92, 1.8),
    ph: rise(cut.fill, rise(cut.ph, 0.08, 0.3), 0.6, 1.8),
    pag: rise(cut.fill, rise(cut.pag, 0.08, 0.16), 0.32, 1.8),
  };
  // tax press: slams at cut.tax
  const pt = T - cut.tax;
  const pressY = pt < -0.6 ? 3.9 : pt < 0 ? lerp(3.9, 4.3, prog(pt, -0.6, 0)) : pt < 0.12 ? lerp(4.3, 1.75, pt / 0.12) : lerp(1.75, 3.9, prog(pt, 0.4, 2.2, Easing.inOut(Easing.quad)));
  const squeeze = pt >= 0 && pt < 0.6 ? 1 - 0.35 * Math.exp(-pt * 6) : 1;
  const divs: Div[] = [
    { z: Z.sss, tank: true, c: C.sss, start: cut.sss, every: 6, salt: 1 },
    { z: Z.ph, tank: true, c: C.ph, start: cut.ph, every: 9, salt: 2 },
    { z: Z.pag, tank: true, c: C.pag, start: cut.pag, every: 18, salt: 3 },
    { z: Z.tax, tank: false, c: C.tax, start: cut.tax, every: 7, salt: 4 },
  ];
  const tagShow = (at: number) => Math.min(1, Math.max(0, (T - at) * 4));
  return (
    <>
      <Camera t={t} pos={cam.p} target={cam.t} fov={42} shake={pt > 0 && pt < 0.6 ? 0.06 * Math.exp(-pt * 7) : 0} />
      <fog attach="fog" args={["#06080d", 18, 46]} />
      <ambientLight intensity={0.28} />
      <hemisphereLight args={["#3b4d70", "#0a0b0f", 0.55]} />
      <directionalLight position={[8, 14, 6]} intensity={1.1} color="#cfe0ff" />
      <pointLight position={[0, 3, 0]} intensity={14} color={OR} distance={14} />
      <pointLight position={[0, 3, -12]} intensity={10} color={OR} distance={12} />
      {/* floor + platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#0d1015" roughness={0.9} /></mesh>
      <Block p={[1.2, 0.15, -1.8]} s={[7.6, 0.3, 32]} c={OR} />
      {/* cyan data lines on the floor */}
      {Array.from({ length: 22 }).map((_, i) => <Strip key={i} p={[-4.2, 0.02, 14 - i * 1.5]} s={[0.07, 0.02, 0.8]} c={CY} i={1.6} />)}
      {Array.from({ length: 22 }).map((_, i) => <Strip key={`b${i}`} p={[7.8, 0.02, 14 - i * 1.5]} s={[0.07, 0.02, 0.8]} c={CY} i={1.6} />)}
      {/* background "ledger" racks */}
      {Array.from({ length: 10 }).map((_, i) => (
        <group key={`r${i}`}>
          <Block p={[-7.5, 1.4, 12 - i * 3]} s={[1.6, 2.8, 2.4]} c={CY} glow={0.5} />
          {Array.from({ length: 5 }).map((__, j) => <Strip key={j} p={[-6.68, 0.6 + j * 0.45, 12 - i * 3 + (rand(i * 7 + j, 9) - 0.5)]} s={[0.02, 0.05, 0.4]} c={rand(i, j) > 0.3 ? "#3ddc84" : "#ffd23f"} i={1.4} />)}
        </group>
      ))}
      {/* intake */}
      <Block p={[0, 1.2, Z.in + 0.9]} s={[1.6, 1.6, 1.4]} c={OR} />
      {/* main pipe, thinning after every chamber */}
      <PipeZ x={0} y={1.2} z0={Z.in} z1={Z.sss} r={0.36} />
      <PipeZ x={0} y={1.2} z0={Z.sss} z1={Z.ph} r={0.33} />
      <PipeZ x={0} y={1.2} z0={Z.ph} z1={Z.pag} r={0.31} />
      <PipeZ x={0} y={1.2} z0={Z.pag} z1={Z.tax} r={0.3} />
      <group position={[0, 1.2, (Z.tax + Z.out) / 2]} scale={[1, squeeze, 1]}><PipeZ x={0} y={0} z0={Z.tax - (Z.tax + Z.out) / 2} z1={Z.out - (Z.tax + Z.out) / 2} r={0.27} /></group>
      {/* chambers, branch pipes and tanks */}
      {([["sss", C.sss], ["ph", C.ph], ["pag", C.pag]] as const).map(([k, c]) => (
        <group key={k}>
          <Block p={[0, 1.15, Z[k]]} s={[1.5, 1.5, 1.5]} c={c} glow={T >= cut[k] ? 1.4 : 0.6} />
          <PipeX x0={0.75} x1={TANK_X - 0.9} y={1.5} z={Z[k]} r={0.13} c={c} />
          <Tank z={Z[k]} c={c} level={lv[k]} />
        </group>
      ))}
      {/* tax press */}
      <group position={[0, 0, Z.tax]}>
        <Block p={[-1.15, 2.2, 0]} s={[0.35, 4.4, 0.6]} c={C.tax} glow={0.8} />
        <Block p={[1.15, 2.2, 0]} s={[0.35, 4.4, 0.6]} c={C.tax} glow={0.8} />
        <Block p={[0, 4.6, 0]} s={[2.7, 0.4, 0.8]} c={C.tax} />
        <mesh position={[0, pressY, 0]}><boxGeometry args={[1.8, 0.9, 1.3]} /><meshStandardMaterial color="#e8b923" roughness={0.5} metalness={0.3} /></mesh>
        <mesh position={[0, 4.45, 0]} scale={[1, Math.max(0.01, 4.45 - pressY - 0.45), 1]}><cylinderGeometry args={[0.12, 0.12, 1, 12]} /><meshStandardMaterial color="#8a919c" metalness={0.8} /></mesh>
        <Block p={[TANK_X, 0.9, 0]} s={[1.8, 1.8, 1.8]} c={C.tax} glow={T >= cut.tax ? 1.5 : 0.5} />
      </group>
      {/* output tray */}
      <group position={[0, 0, Z.out]}>
        <Block p={[0, 0.6, -0.9]} s={[2.4, 1.2, 1.4]} c={C.out} glow={T >= abs(7, EV.s7_out) ? 1.6 : 0.6} />
        <pointLight position={[0, 2, -0.5]} intensity={T >= abs(7, EV.s7_out) ? 8 : 0} color={C.out} distance={5} />
      </group>
      {/* hidden employer pipe */}
      {empGrow > 0 ? (
        <group>
          <PipeZ x={EMP_X} y={1.2} z0={Z.in} z1={lerp(Z.in, Z.pag, empGrow)} r={0.3} c={CY} />
          {([Z.sss, Z.ph, Z.pag] as const).map((z, i) => (T >= cut.pipe + 0.4 + i * 0.3 ? <PipeX key={z} x0={TANK_X + 0.9} x1={EMP_X} y={1.5} z={z} r={0.12} c={CY} /> : null))}
          <Block p={[EMP_X, 1.2, Z.in + 0.9]} s={[1.6, 1.6, 1.4]} c={CY} />
        </group>
      ) : null}
      <Flow T={T} divs={divs} empT={empGrow} />
      {/* callout tags */}
      <Tag q={q} at={[1.0, 3.7, Z.in + 0.6]} target={[0, 2.0, Z.in + 0.9]} a="GROSS" b="₱30,000" show={id <= 2 ? tagShow(abs(2, EV.s2_gauge)) : 0} />
      <Tag q={q} at={[1.3, 3.9, Z.sss + 0.2]} target={[0, 1.95, Z.sss]} a="SSS" b="5% · ₱1,500" show={id === 3 ? tagShow(abs(3, EV.s3_cut - 0.8)) : 0} />
      <Tag q={q} at={[1.3, 3.9, Z.ph + 0.2]} target={[0, 1.95, Z.ph]} a="PHILHEALTH" b="2.5% · ₱750" w={3.2} show={id === 4 ? tagShow(abs(4, EV.s4_cut - 0.8)) : 0} />
      <Tag q={q} at={[1.3, 3.9, Z.pag + 0.2]} target={[0, 1.95, Z.pag]} a="PAG-IBIG" b="2% · MAX ₱200" w={3.2} show={id === 5 ? tagShow(abs(5, EV.s5_cut - 0.8)) : 0} />
      <Tag q={q} at={[0.6, 5.5, Z.tax - 0.8]} target={[0, 4.85, Z.tax]} a="INCOME TAX" b="15% ABOVE ₱20,833" w={3.0} show={id === 6 ? tagShow(abs(6, 1.0)) : 0} />
      <Tag q={q} at={[0.7, 3.0, Z.out + 0.2]} target={[0, 1.25, Z.out - 0.9]} a="TAKE-HOME" b="₱26,542" w={2.9} show={id === 7 ? tagShow(abs(7, EV.s7_out)) : 0} />
      <Tag q={q} at={[EMP_X, 4.6, 2]} target={[EMP_X, 1.6, 2]} a="EMPLOYER" b="+₱3,980" w={5.2} show={id >= 8 ? tagShow(abs(8, EV.s8_pipe + 0.8)) : 0} />
    </>
  );
};
