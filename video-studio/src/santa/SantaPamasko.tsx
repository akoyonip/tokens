import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import TL from "./timeline.json";

const INK = "#2b1d1d";
const YEL = "#ffd84d";
const FPS = TL.fps;
type Card = { x: number; y: number; d: number };
const CARDS = TL.cards as Card[];
const BILL: Record<number, string> = { 20: "#f28c28", 50: "#d9534f", 100: "#8e5bb5", 200: "#3f9e5a", 500: "#e2b21f", 1000: "#3b7fc4" };
const peso = (d: number) => "₱" + d.toLocaleString("en-US");
// orthographic camera: 1 world unit = 100 px, origin at the canvas centre
const W = (px: number, py: number): [number, number] => [(px - 540) / 100, (960 - py) / 100];
const SANTA: [number, number] = [0, -0.35];
const SHOULDER: [number, number] = [1.3, 0.55];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pop = (t: number, t0: number, k = 10) => { const x = t - t0; return x <= 0 ? 0 : 1 - Math.exp(-x * k) * Math.cos(x * k * 1.4); };

type Hop = { t0: number; from: number; to: number; via: number | null; line: string };
const HOPS = TL.hops as Hop[];
/** fast pointing loop: travel 0.1 s (or lunge at a big bill then swerve, 0.25 s), then rest on a ₱20 */
const armAt = (t: number) => {
  const C = (idx: number): [number, number] => W(CARDS[idx].x, CARDS[idx].y);
  const hi = Math.min(HOPS.length - 1, Math.floor(t / TL.hop));
  const h = HOPS[hi]; const u = t - h.t0;
  const mix = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  let p: [number, number]; let resting = false; let shocked = false; let missIdx = -1;
  if (h.via === null) {
    p = u < 0.1 ? mix(C(h.from), C(h.to), ease(u / 0.1)) : C(h.to); resting = u >= 0.1;
  } else {
    if (u < 0.12) p = mix(C(h.from), C(h.via), ease(u / 0.12));
    else if (u < 0.25) p = mix(C(h.via), C(h.to), ease((u - 0.12) / 0.13));
    else { p = C(h.to); resting = true; }
    shocked = u >= 0.08 && u < 0.25; missIdx = u >= 0.08 && u < 0.2 ? h.via : -1;
  }
  return { p, e: 1, shocked, missIdx, landed: resting ? h.to : -1, prevLanded: h.from, hop: hi, line: h.line };
};

// ---------- clay materials ----------
const Clay: React.FC<{ color: string }> = ({ color }) => <meshStandardMaterial color={color} roughness={0.95} metalness={0} />;
const RED = "#d8373a", WHITE = "#f7f3ea", SKIN = "#f0b48c", BLACK = "#2b2222", GOLD = "#e8b93a";

const SantaClay: React.FC<{ t: number }> = ({ t }) => {
  const arm = armAt(t);
  const final = false;
  const bob = Math.sin(2 * Math.PI * 0.5 * t) * 0.04;
  const intro = 1;
  // arm geometry
  const [sx, sy] = SHOULDER;
  const restLen = 0.9;
  const dx = arm.p[0] - sx, dy = arm.p[1] - sy;
  const ang = Math.atan2(dy, dx);
  const dist = Math.hypot(dx, dy) - 0.55;
  const len = lerp(restLen, Math.max(restLen, dist), arm.e);
  const segs = Math.max(2, Math.round(len / 0.22));
  const shock = arm.shocked;
  return (
    <group position={[SANTA[0], SANTA[1] + bob, 0]} scale={intro}>
      {/* legs + boots */}
      {[-0.5, 0.5].map((x) => <group key={x}><mesh position={[x, -1.95, 0]}><capsuleGeometry args={[0.32, 0.5, 12, 24]} /><Clay color="#3a3f5c" /></mesh><mesh position={[x + 0.05, -2.45, 0.15]} scale={[1.2, 0.7, 1.3]}><sphereGeometry args={[0.38, 32, 24]} /><Clay color={BLACK} /></mesh></group>)}
      {/* body */}
      <mesh scale={[1.05, 1.08, 0.9]}><sphereGeometry args={[1.55, 48, 40]} /><Clay color={RED} /></mesh>
      <mesh position={[0, -1.15, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.2, 1, 1]}><torusGeometry args={[1.0, 0.24, 20, 48]} /><Clay color={WHITE} /></mesh>
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 0.92, 1]}><cylinderGeometry args={[1.56, 1.56, 0.32, 48]} /><Clay color={BLACK} /></mesh>
      <mesh position={[0, -0.35, 1.42]}><boxGeometry args={[0.62, 0.42, 0.18]} /><Clay color={GOLD} /></mesh>
      <mesh position={[0, -0.35, 1.5]}><boxGeometry args={[0.32, 0.18, 0.08]} /><Clay color={BLACK} /></mesh>
      {[0.55, 0.15].map((y) => <mesh key={y} position={[0, y, 1.38]}><sphereGeometry args={[0.1, 16, 12]} /><Clay color={WHITE} /></mesh>)}
      {/* left arm resting */}
      <group position={[-1.35, 0.45, 0.2]} rotation={[0, 0, -2.3]}><mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.3, 0.7, 12, 24]} /><Clay color={RED} /></mesh><mesh position={[1.0, 0, 0]}><sphereGeometry args={[0.36, 24, 18]} /><Clay color={WHITE} /></mesh></group>
      {/* head */}
      <group position={[0, 2.05, 0.2]}>
        <mesh><sphereGeometry args={[0.85, 48, 40]} /><Clay color={SKIN} /></mesh>
        {/* beard blobs */}
        {[[-0.55, -0.45, 0.45], [0, -0.7, 0.55], [0.55, -0.45, 0.45], [-0.3, -0.85, 0.4], [0.3, -0.85, 0.4], [0, -1.05, 0.3], [-0.75, -0.1, 0.3], [0.75, -0.1, 0.3]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.42, 24, 18]} /><Clay color={WHITE} /></mesh>)}
        {/* mustache */}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.25, -0.25, 0.82]} rotation={[0, 0, s * 0.35]} scale={[1, 0.55, 0.6]}><sphereGeometry args={[0.3, 24, 18]} /><Clay color={WHITE} /></mesh>)}
        <mesh position={[0, -0.05, 0.88]}><sphereGeometry args={[0.17, 24, 18]} /><Clay color="#e8806a" /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.48, -0.1, 0.66]}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color="#f08a8a" roughness={1} transparent opacity={0.7} /></mesh>)}
        {/* eyes */}
        {shock ? [-1, 1].map((s) => <group key={s} position={[s * 0.3, 0.22, 0.74]}><mesh><sphereGeometry args={[0.16, 20, 16]} /><Clay color="#ffffff" /></mesh><mesh position={[0, 0, 0.12]}><sphereGeometry args={[0.07, 16, 12]} /><Clay color={BLACK} /></mesh></group>)
          : [-1, 1].map((s) => (final && s === 1 ? <mesh key={s} position={[s * 0.3, 0.22, 0.78]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.035, 0.18, 6, 12]} /><Clay color={BLACK} /></mesh>
            : <mesh key={s} position={[s * 0.3, 0.2, 0.76]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.035, 10, 20, Math.PI]} /><Clay color={BLACK} /></mesh>))}
        {shock ? <mesh position={[0, -0.48, 0.86]} scale={[1, 1.3, 0.5]}><sphereGeometry args={[0.12, 20, 16]} /><Clay color={BLACK} /></mesh> : null}
        {shock ? <mesh position={[0.72, 0.45, 0.5]} scale={[0.8, 1.2, 0.8]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#7fc6ff" roughness={0.4} /></mesh> : null}
        {/* hat */}
        <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.2, 20, 48]} /><Clay color={WHITE} /></mesh>
        <group position={[0, 0.7, 0]} rotation={[0, 0, -0.35 + Math.sin(2 * Math.PI * 0.6 * t) * 0.05]}>
          <mesh position={[0.15, 0.6, 0]}><coneGeometry args={[0.78, 1.4, 40]} /><Clay color={RED} /></mesh>
          <mesh position={[0.3, 1.35, 0]}><sphereGeometry args={[0.24, 24, 18]} /><Clay color={WHITE} /></mesh>
        </group>
      </group>
      {/* pointing arm: candy-cane stripes along +x of a group rotated toward the target */}
      <group position={[sx - SANTA[0], sy - SANTA[1], 1.2]} rotation={[0, 0, ang]}>
        {Array.from({ length: segs }).map((_, i) => (
          <mesh key={i} position={[(i + 0.5) * (len / segs), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, len / segs, 20]} /><Clay color={i % 2 === 0 ? RED : WHITE} />
          </mesh>
        ))}
        <group position={[len + 0.2, 0, 0]}>
          <mesh scale={[1.1, 0.9, 0.9]}><sphereGeometry args={[0.32, 24, 18]} /><Clay color={WHITE} /></mesh>
          <mesh position={[0.32, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.09, 0.28, 8, 12]} /><Clay color={WHITE} /></mesh>
        </group>
      </group>
    </group>
  );
};

const Bill: React.FC<{ d: number; w?: number; h?: number }> = ({ d, w = 210, h = 112 }) => (
  <div style={{ width: w, height: h, background: BILL[d], border: `5px solid ${INK}`, borderRadius: 16, position: "relative", overflow: "hidden", boxShadow: "0 6px 0 rgba(0,0,0,.25)" }}>
    <div style={{ position: "absolute", inset: 6, border: "3px dashed rgba(255,255,255,.55)", borderRadius: 10 }} />
    <div style={{ position: "absolute", left: 12, top: h / 2 - 22, width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,.35)", border: "3px solid rgba(255,255,255,.8)" }} />
    <div style={{ position: "absolute", right: 14, top: h / 2 - 30, font: `800 ${d >= 1000 ? 40 : 46}px/1 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>{peso(d)}</div>
    <div style={{ position: "absolute", right: 16, bottom: 8, font: `800 14px ${DISPLAY}`, color: "rgba(255,255,255,.9)", letterSpacing: 2 }}>PAMASKO</div>
  </div>
);

export const SantaPamasko: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  const arm = armAt(t);
  const shown = arm.landed >= 0 ? arm.landed : arm.prevLanded;
  const fade = 0;
  const ringOn = arm.landed;
  const headPx = { x: 540, y: 960 - (SANTA[1] + 2.05) * 100 };
  return (
    <AbsoluteFill style={{ background: "#f6e7d0" }}>
      {/* background stripes + snow */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(135deg, #f6e7d0 0 60px, #f1dcc0 60px 120px)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 40 }).map((_, i) => { const x = (i * 263.7) % 1080; const y = ((i * 517.3) % 1920 + t * 96 * (1 + (i % 3))) % 1920; return <circle key={i} cx={x + Math.sin(2 * Math.PI * 0.1 * t + i) * 12} cy={y} r={4 + (i % 3) * 2} fill="#ffffff" opacity={0.8} />; })}
        <ellipse cx={540} cy={960 - (SANTA[1] - 2.65) * 100} rx={210} ry={34} fill="rgba(90,50,30,.18)" />
      </svg>
      {/* cards */}
      {CARDS.map((c, i) => {
        const on = i === ringOn, miss = i === arm.missIdx;
        const sc = on ? 1.08 + Math.sin(t * 8) * 0.03 : 1;
        return (
          <div key={i} style={{ position: "absolute", left: c.x - 105, top: c.y - 56, transform: `scale(${sc}) rotate(${miss ? Math.sin(t * 40) * 4 : 0}deg)` }}>
            {on ? <div style={{ position: "absolute", inset: -16, borderRadius: 26, border: `8px solid ${YEL}`, boxShadow: `0 0 30px ${YEL}` }} /> : null}
            <Bill d={c.d} />
            {miss ? <div style={{ position: "absolute", inset: -10, borderRadius: 24, border: "8px solid #e5484d" }} /> : null}
          </div>
        );
      })}
      {/* 3D clay Santa */}
      <ThreeCanvas width={width} height={height} orthographic camera={{ position: [0, 0, 20], zoom: 100, near: 0.1, far: 100 }}>
        <hemisphereLight args={["#fff6e8", "#c9a27a", 1.1]} />
        <directionalLight position={[-4, 6, 8]} intensity={1.7} />
        <directionalLight position={[5, -2, 6]} intensity={0.45} color="#ffd9c0" />
        <SantaClay t={t} />
      </ThreeCanvas>
      {ready ? (
        <>
          {/* header */}
          <div style={{ position: "absolute", top: 86, width: "100%", textAlign: "center" }}>
            <span style={{ background: "#d8373a", color: "#fff", border: `5px solid ${INK}`, borderRadius: 40, padding: "8px 26px", font: `800 40px ${DISPLAY}` }}>❚❚ I-PAUSE MO!</span>
            <div style={{ marginTop: 22, font: `800 40px ${DISPLAY}`, color: INK }}>Kung saan tumuro si Santa,</div>
            <div style={{ font: `800 66px/1 ${DISPLAY}`, color: YEL, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>'YAN ANG PAMASKO MO!</div>
          </div>
          {/* speech bubbles */}
          {arm.shocked ? <div style={{ position: "absolute", left: headPx.x - 330, top: headPx.y - 180, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, padding: "8px 20px", font: `800 40px ${DISPLAY}`, color: "#d8373a", transform: `rotate(-6deg) scale(${1 + Math.sin(t * 30) * 0.04})` }}>HALA, MALI!</div> : null}
          {arm.landed >= 0 && !arm.shocked ? <div style={{ position: "absolute", left: headPx.x - 300, top: headPx.y - 170, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, padding: "8px 20px", font: `800 38px ${DISPLAY}`, color: INK, transform: "rotate(-4deg)" }}>HEHE!</div> : null}
          {/* result panel */}
          <div style={{ position: "absolute", left: 60, right: 60, top: 1480, height: 200, background: "#fffaf0", border: `6px solid ${INK}`, borderRadius: 28, boxShadow: "0 8px 0 rgba(0,0,0,.2)" }}>
            <div style={{ position: "absolute", left: 24, top: -24, background: "#3f9e5a", color: "#fff", border: `4px solid ${INK}`, borderRadius: 14, padding: "2px 16px", font: `800 28px ${DISPLAY}` }}>PAMASKO MO:</div>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 30, paddingLeft: 36 }}>
              <Bill d={CARDS[shown].d} w={170} h={92} />
              <div>
                <div style={{ font: `800 78px/1 ${DISPLAY}`, color: "#d8373a" }}>{peso(CARDS[shown].d)}!</div>
                <div style={{ font: `800 36px ${DISPLAY}`, color: INK, marginTop: 6 }}>{HOPS[arm.landed >= 0 ? arm.hop : Math.max(0, arm.hop - 1)].line}</div>
              </div>
            </div>
          </div>
          {/* footer */}
          <div style={{ position: "absolute", top: 1730, width: "100%", textAlign: "center" }}>
            <span style={{ background: INK, color: "#fff", borderRadius: 30, padding: "10px 26px", font: `800 34px ${DISPLAY}` }}>Ano'ng nakuha mo? I-comment!</span>
          </div>
          <div style={{ position: "absolute", bottom: 40, right: 50, font: `700 24px ${DISPLAY}`, color: "rgba(43,29,29,.55)" }}>Ctrl Alt Delight</div>
        </>
      ) : null}
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("santa/mix.wav")} />
    </AbsoluteFill>
  );
};
