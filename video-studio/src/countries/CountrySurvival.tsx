import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";

type Sim = {
  fps: number; frames: number; cx: number; cy: number; R: number; br: number;
  balls: { code: string; name: string }[];
  tracks: number[][]; gapA: number[]; gapW: number[];
  events: { out: [number, number, number][]; bounce: [number, number][]; endFrame: number };
};

export const COUNTRY_FPS = 30;
export const COUNTRY_FRAMES = 80 * 30;
const YEL = "#ffd23f";
const HOT = "#ff4d6d";
const GOLD = "#ffc94a";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const flag = (c: string) => staticFile(`countries/flags/${c}.svg`);

const Ball: React.FC<{ code: string; x: number; y: number; r: number; o?: number }> = ({ code, x, y, r, o = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", opacity: o, boxShadow: `0 ${r * 0.18}px ${r * 0.4}px rgba(0,0,0,.45)` }}>
    <Img src={flag(code)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 34% 28%, rgba(255,255,255,.7) 0%, rgba(255,255,255,.15) 22%, rgba(255,255,255,0) 40%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,.38) 100%)", boxShadow: `inset 0 0 0 ${Math.max(1.5, r * 0.06)}px rgba(255,255,255,.35)` }} />
  </div>
);

/** where ball b is at frame f, or null if not on screen */
const at = (s: Sim, b: number, f: number): [number, number] | null => {
  const tr = s.tracks[b]; const i = 2 * f;
  if (i + 1 >= tr.length) return null;
  return [tr[i] / 2, tr[i + 1] / 2];
};

export const CountrySurvival: React.FC = () => {
  const frame = useCurrentFrame();
  const [sim, setSim] = useState<Sim | null>(null);
  const [fontsOk, setFontsOk] = useState(false);
  const [h] = useState(() => delayRender("sim"));
  useEffect(() => {
    Promise.all([fetch(staticFile("countries/sim.json")).then((r) => r.json()), loadSaleFonts()]).then(([d]) => { setSim(d); setFontsOk(true); continueRender(h); });
  }, [h]);
  if (!sim || !fontsOk) return <AbsoluteFill style={{ background: "#120c2a" }} />;

  const s = sim;
  const end = s.events.endFrame;
  const W0 = end + 12;                      // winner sequence start
  const fSim = Math.min(frame, s.frames - 1);
  const outs = s.events.out.filter((e) => e[0] <= fSim);
  const left = s.balls.length - outs.length;
  const last = outs[outs.length - 1];
  const winner = s.tracks.findIndex((t) => t.length >= 2 * s.frames);
  const phase = left <= 2 ? 2 : left <= 10 ? 1 : 0;
  const ringCol = phase === 2 ? GOLD : phase === 1 ? HOT : "#fff3d6";
  const glowCol = phase === 2 ? "rgba(255,201,74,.75)" : phase === 1 ? "rgba(255,77,109,.8)" : "rgba(255,190,120,.7)";
  const wu = clamp((frame - W0) / 24);      // winner transition 0..1
  const wE = ease(wu);
  const hf = 1 - clamp((frame - W0) / 8);   // header/toast clear out fast so they never cross the winner titles

  // ring arc (gap centred at gapA, half-width gapW)
  const ga = s.gapA[fSim], gw = s.gapW[fSim];
  const a0 = ga + gw, a1 = ga - gw + 2 * Math.PI;
  const P = (a: number) => `${s.cx + s.R * Math.cos(a)} ${s.cy + s.R * Math.sin(a)}`;
  const arc = `M ${P(a0)} A ${s.R} ${s.R} 0 1 1 ${P(a1)}`;
  const hit = last && fSim - last[0] < 8 ? 1 - (fSim - last[0]) / 8 : 0; // flash on each elimination

  // toast for the latest elimination
  const toastPop = last ? ease((fSim - last[0]) / 5) : 0;
  const finalTwo = s.events.out.length ? s.balls.map((_, i) => i).filter((i) => { const o = s.events.out.find((e) => e[1] === i); return !o || o[2] < 2; }) : [];

  // winner ball: from its last sim position to centre
  const wp = at(s, winner, Math.min(W0, s.frames - 1)) ?? [s.cx, s.cy];
  const wx = interpolate(wE, [0, 1], [wp[0], 540]);
  const wy = interpolate(wE, [0, 1], [wp[1], 1000]);
  const wr = interpolate(wE, [0, 1], [s.br, 215]) * (1 + 0.025 * Math.sin((frame - W0) / 7) * wE);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, #2b1d5c 0%, #1a1238 45%, #0d0920 100%)", fontFamily: DISPLAY, overflow: "hidden" }}>
      <Audio src={staticFile("countries/mix.wav")} />
      {/* faint star field */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 70 }).map((_, i) => (
          <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 1920} r={1 + rnd(i + 7) * 1.8} fill="#fff" opacity={0.12 + 0.18 * (0.5 + 0.5 * Math.sin(frame / 20 + i))} />
        ))}
      </svg>

      {/* RING + BALLS (fades out into the winner stage) */}
      <AbsoluteFill style={{ opacity: 1 - wE }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={18} /></filter>
          </defs>
          <path d={arc} fill="none" stroke={glowCol} strokeWidth={34 + 18 * hit} strokeLinecap="round" filter="url(#glow)" />
          <path d={arc} fill="none" stroke={ringCol} strokeWidth={15} strokeLinecap="round" />
          <circle cx={s.cx + s.R * Math.cos(a0)} cy={s.cy + s.R * Math.sin(a0)} r={11} fill="#fff" />
          <circle cx={s.cx + s.R * Math.cos(a1)} cy={s.cy + s.R * Math.sin(a1)} r={11} fill="#fff" />
        </svg>
        {s.balls.map((b, i) => {
          if (i === winner && frame >= W0) return null;
          const q = at(s, i, fSim);
          if (!q) return null;
          return <Ball key={b.code} code={b.code} x={q[0]} y={q[1]} r={s.br} />;
        })}
      </AbsoluteFill>

      {/* HEADER */}
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", opacity: hf, transform: `translateY(${-30 * wE}px)` }}>
        <div style={{ font: `900 84px/1 ${DISPLAY}`, color: "#fff", letterSpacing: 1, textShadow: "0 6px 0 rgba(0,0,0,.35)" }}>ALING BANSA</div>
        <div style={{ font: `900 100px/1.05 ${DISPLAY}`, color: YEL, textShadow: "0 7px 0 rgba(0,0,0,.35)" }}>ANG MANANALO?</div>
        <div style={{ marginTop: 26, font: `800 52px/1 ${DISPLAY}`, color: phase ? (phase === 2 ? GOLD : HOT) : "#ffb27a", transform: `scale(${1 + 0.08 * hit})` }}>
          NATITIRA: {left}
        </div>
      </div>

      {/* BOTTOM: toast + phase label */}
      <div style={{ position: "absolute", top: 1575, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: hf }}>
        {last && (phase < 2 || left === 1) ? (
          <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(10,6,24,.92)", border: "3px solid rgba(255,255,255,.14)", borderRadius: 26, padding: "14px 34px 14px 18px", transform: `scale(${0.85 + 0.15 * toastPop})` }}>
            <div style={{ position: "relative", width: 72, height: 72 }}><Ball code={s.balls[last[1]].code} x={36} y={36} r={36} /></div>
            <div style={{ font: `800 50px/1 ${DISPLAY}`, color: "#fff", whiteSpace: "nowrap", maxWidth: 760, overflow: "hidden", fontSize: s.balls[last[1]].name.length > 16 ? 40 : 50 }}>
              {s.balls[last[1]].name}, <span style={{ color: HOT }}>LAGLAG!</span>
            </div>
          </div>
        ) : null}
        {phase === 1 ? <div style={{ marginTop: 22, font: `900 60px/1 ${DISPLAY}`, color: HOT, letterSpacing: 2 }}>HULING 10</div> : null}
        {phase === 2 && left === 2 ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ font: `900 62px/1 ${DISPLAY}`, color: GOLD, letterSpacing: 2 }}>HULING 2</div>
            <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 60, justifyContent: "center" }}>
              {finalTwo.map((i, k) => (
                <React.Fragment key={i}>
                  {k === 1 ? <div style={{ font: `900 54px ${DISPLAY}`, color: "#fff" }}>VS</div> : null}
                  <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ position: "relative", width: 96, height: 96 }}><Ball code={s.balls[i].code} x={48} y={48} r={48} /></div>
                    <div style={{ marginTop: 10, font: `800 36px ${DISPLAY}`, color: "#fff", whiteSpace: "nowrap" }}>{s.balls[i].name}</div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* WINNER STAGE */}
      {frame >= W0 ? (
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: "absolute", opacity: wE }}>
            <defs>
              <radialGradient id="rays" cx="0.5" cy="0.5" r="0.5"><stop offset="0.25" stopColor={GOLD} stopOpacity="0.55" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
              <filter id="g2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={22} /></filter>
            </defs>
            <g transform={`translate(540 1000) rotate(${(frame - W0) * 0.6})`}>
              {Array.from({ length: 18 }).map((_, i) => (
                <path key={i} d="M 0 0 L 470 -50 L 470 50 Z" transform={`rotate(${i * 20})`} fill="url(#rays)" />
              ))}
            </g>
            <circle cx={540} cy={1000} r={300} fill="none" stroke={GOLD} strokeWidth={40} opacity={0.6} filter="url(#g2)" />
            <circle cx={540} cy={1000} r={300} fill="none" stroke={GOLD} strokeWidth={10} />
          </svg>
          <Ball code={s.balls[winner].code} x={wx} y={wy} r={wr} />
          <div style={{ position: "absolute", top: 210, width: "100%", textAlign: "center" }}>
            <div style={{ font: `900 118px/1 ${DISPLAY}`, color: "#fff", textShadow: "0 7px 0 rgba(0,0,0,.35)", transform: `scale(${0.6 + 0.4 * ease((frame - W0 - 10) / 10)})`, opacity: clamp((frame - W0 - 10) / 6) }}>
              {s.balls[winner].name.toUpperCase()}
            </div>
            <div style={{ font: `900 150px/1.05 ${DISPLAY}`, color: YEL, textShadow: "0 8px 0 rgba(0,0,0,.35)", transform: `scale(${0.6 + 0.4 * ease((frame - W0 - 18) / 10)})`, opacity: clamp((frame - W0 - 18) / 6) }}>
              PANALO!
            </div>
          </div>
          <div style={{ position: "absolute", top: 1420, width: "100%", textAlign: "center", opacity: clamp((frame - W0 - 30) / 10) }}>
            <div style={{ font: `900 76px/1 ${DISPLAY}`, color: "#fff", letterSpacing: 4 }}>KAMPEON 🏆</div>
            <div style={{ marginTop: 18, font: `800 38px/1 ${DISPLAY}`, color: GOLD }}>ANG HULING BANSANG NATIRA</div>
            <div style={{ marginTop: 60, font: `800 38px/1.3 ${DISPLAY}`, color: "rgba(255,255,255,.85)" }}>Sino ang hula mo? Comment mo! 👇</div>
          </div>
          {/* confetti */}
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            {Array.from({ length: 140 }).map((_, i) => {
              const t0 = W0 + 8 + rnd(i + 3) * 40;
              const tt = (frame - t0) / 30;
              if (tt < 0) return null;
              const y = -40 + tt * (260 + rnd(i + 5) * 260);
              if (y > 1960) return null;
              const x = rnd(i) * 1080 + Math.sin(tt * 3 + i) * 40;
              const cols = ["#ffd23f", "#ff4d6d", "#4dd4ff", "#7cff8a", "#fff", "#b77cff"];
              return <rect key={i} x={x} y={y} width={14} height={8} fill={cols[i % cols.length]} transform={`rotate(${tt * 300 * (rnd(i + 9) - 0.5) * 2} ${x + 7} ${y + 4})`} />;
            })}
          </svg>
        </AbsoluteFill>
      ) : null}

      {/* hook line (first seconds) */}
      <div style={{ position: "absolute", top: 1760, width: "100%", textAlign: "center", opacity: clamp((90 - frame) / 15), font: `800 40px ${DISPLAY}`, color: "rgba(255,255,255,.9)" }}>
        Hintayin ang mananalo! 👀
      </div>
      {/* brand */}
      <div style={{ position: "absolute", right: 46, bottom: 52, font: `800 34px ${DISPLAY}`, color: "rgba(255,255,255,.55)" }}>Ctrl Alt <span style={{ color: "rgba(255,210,63,.75)" }}>Delight</span></div>
    </AbsoluteFill>
  );
};
