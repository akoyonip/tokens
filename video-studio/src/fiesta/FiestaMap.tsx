import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import MAP from "./map.json";
import TL from "./timeline.json";

type Prov = { i: number; prov: string; fest: string | null; town: string | null; d: string; c: number[]; bb: number[]; area: number };
const P = MAP.provinces as Prov[];
const ITEMS = TL.items;
export const FIESTA_FPS = 30;
export const FIESTA_FRAMES = Math.ceil(TL.duration * 30);

const W = 1080, H = 1920, CX = 540, CY = 930;
const PALETTE = ["#ffcf3a", "#ff5a5f", "#3fa9ff", "#ff8a2a", "#c25bff", "#2ed3a1", "#ff5fb0", "#9be22d"];
const INK = "#14121f";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const back = (x: number) => { const u = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

/** camera per province: centre on its label anchor, zoom to fit its box (smoothed with neighbours) */
type Cam = { x: number; y: number; s: number };
const fit = (p: Prov) => {
  const w = Math.max(60, p.bb[2] - p.bb[0]), h = Math.max(60, p.bb[3] - p.bb[1]);
  return clamp(Math.min((W * 0.5) / w, (H * 0.36) / h), 1.45, 3.1);
};
const raw = P.map((p) => ({ x: p.c[0], y: p.c[1], s: fit(p) }));
const CAMS: Cam[] = raw.map((c, i) => {
  const nb = [raw[i - 1], c, raw[i + 1]].filter(Boolean) as Cam[];
  return { x: c.x, y: c.y, s: Math.exp(nb.reduce((a, b) => a + Math.log(b.s), 0) / nb.length) };
});
const b = MAP.meta.bounds;
const FULL: Cam = { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 + 20, s: Math.min((W * 0.92) / (b[2] - b[0]), (H * 0.8) / (b[3] - b[1])) };
/** outro view: smaller and higher so the closing text sits on open sea */
const FULL_OUT: Cam = { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 + 95, s: (H * 0.66) / (b[3] - b[1]) };
const mix = (a: Cam, c: Cam, u: number): Cam => {
  // zoom out a little mid-flight on long hops so the trip reads on the map
  const dist = Math.hypot(c.x - a.x, c.y - a.y);
  const dip = 1 - Math.min(0.35, dist / 900) * Math.sin(Math.PI * u);
  return { x: a.x + (c.x - a.x) * u, y: a.y + (c.y - a.y) * u, s: Math.exp(Math.log(a.s) + (Math.log(c.s) - Math.log(a.s)) * u) * dip };
};

const camAt = (t: number): Cam => {
  if (t < ITEMS[0].start - 0.55) return FULL;
  if (t > TL.zoomout) return mix(CAMS[CAMS.length - 1], FULL_OUT, ease((t - TL.zoomout) / 1.3));
  let j = 0;
  while (j + 1 < ITEMS.length && ITEMS[j + 1].start - 0.32 <= t) j++;
  const prev = j === 0 ? FULL : CAMS[j - 1];
  const dur = j === 0 ? 0.9 : 0.42;
  const t0 = ITEMS[j].start - (j === 0 ? 0.55 : 0.32);
  return mix(prev, CAMS[j], ease((t - t0) / dur));
};

const Bunting: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={130} style={{ position: "absolute", top: 0, left: 0 }}>
    <path d={`M -10 18 Q ${W / 2} ${70 + 4 * Math.sin(t * 1.3)} ${W + 10} 18`} stroke="#f3e9d2" strokeWidth={3} fill="none" />
    {Array.from({ length: 15 }).map((_, i) => {
      const x = 20 + i * 74; const u = x / W; const y = 18 + (70 + 4 * Math.sin(t * 1.3) - 18) * 4 * u * (1 - u) * 1.0;
      const sw = 3 * Math.sin(t * 2.2 + i);
      return <path key={i} d={`M ${x - 26} ${y} L ${x + 26} ${y} L ${x + sw} ${y + 50} Z`} fill={PALETTE[i % PALETTE.length]} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
    })}
  </svg>
);

export const FiestaMap: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FIESTA_FPS;
  const [h] = useState(() => delayRender("fonts"));
  const [ok, setOk] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => { setOk(true); continueRender(h); }); }, [h]);

  const cam = camAt(t);
  const sx = (x: number) => CX + (x - cam.x) * cam.s;
  const sy = (y: number) => CY + (y - cam.y) * cam.s;
  let cur = -1;
  for (let i = 0; i < ITEMS.length; i++) if (ITEMS[i].start <= t) cur = i;
  const intro = t < ITEMS[0].start - 0.2;
  const outro = t > TL.zoomout + 0.3;
  const labelScale = clamp(cam.s / 2.6, 0.32, 1.15);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1d4f73 0%, #12324d 50%, #0a1c2e 100%)", overflow: "hidden", fontFamily: DISPLAY }}>
      <Audio src={staticFile("fiesta/mix.wav")} />
      {/* sea texture: drifting wave dashes, fixed to the map so they move with the camera */}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={0.16}>
          {Array.from({ length: 90 }).map((_, i) => {
            const mx = ((i * 137.5) % 1300) - 650, my = ((i * 251.3) % 2000) - 1000;
            const x = sx(mx), y = sy(my);
            if (x < -60 || x > W + 60 || y < -60 || y > H + 60) return null;
            const L = 14 * cam.s;
            return <path key={i} d={`M ${x - L} ${y} q ${L / 2} ${-L / 3} ${L} 0 t ${L} 0`} stroke="#bfe6ff" strokeWidth={2} fill="none" />;
          })}
        </g>
      </svg>
      {/* MAP */}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.45" /></filter>
        </defs>
        <g transform={`translate(${CX} ${CY}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          <g filter="url(#shadow)">
            {P.map((p) => <path key={p.i} d={p.d} fill="#3c5e47" stroke="#86a98f" strokeWidth={1.1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
          </g>
          {P.map((p) => {
            const it = ITEMS[p.i];
            if (t < it.start) return null;
            const u = (t - it.start) / 0.35;
            const col = p.fest ? PALETTE[p.i % PALETTE.length] : "#f5f1e6";
            return (
              <g key={`l${p.i}`}>
                <path d={p.d} fill={col} opacity={0.88} stroke="#fff" strokeWidth={p.i === cur ? 3 : 1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                {u < 1 ? <path d={p.d} fill="#fff" opacity={0.85 * (1 - clamp(u))} /> : null}
              </g>
            );
          })}
        </g>
      </svg>
      {/* LABELS (screen space so text stays crisp; size follows the zoom) */}
      {ok
        ? P.map((p) => {
            const it = ITEMS[p.i];
            if (t < it.start) return null;
            const x = sx(p.c[0]), y = sy(p.c[1]);
            if (x < -300 || x > W + 300 || y < -200 || y > H + 200) return null;
            const pop = back((t - it.start) / 0.32);
            const isCur = p.i === cur && !outro;
            const age = cur - p.i;
            const old = outro || age > 1 ? 1 : clamp((t - ITEMS[Math.min(ITEMS.length - 1, p.i + 2)].start) / 0.3);
            const s = labelScale * pop * (isCur ? 1.08 : 1) * (1 - 0.4 * old);
            const short = (p.fest ?? "").replace(/ Festival$/, "");
            return (
              <div key={`t${p.i}`} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, zIndex: isCur ? 5 : 1, textAlign: "center", width: 360, opacity: (1 - 0.2 * old) * clamp((y - 170) / 90) * (outro ? 1 - clamp((t - TL.zoomout - 0.3) / 0.5) : 1) }}>
                {p.fest ? (
                  <>
                    <div style={{ font: `900 38px/1.02 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", letterSpacing: 0.3 }}>{short}</div>
                    <div style={{ marginTop: 4, display: "inline-block", background: INK, color: "#ffe9a8", borderRadius: 10, padding: "2px 12px", font: `800 22px/1.3 ${DISPLAY}` }}>{p.town}</div>
                  </>
                ) : (
                  <div style={{ font: `900 34px/1.05 ${DISPLAY}`, color: "#ffd23f", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>Ano'ng fiesta rito? 🤔</div>
                )}
              </div>
            );
          })
        : null}

      <Bunting t={t} />

      {/* top: counter */}
      {ok && !intro ? (
        <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(20,18,31,.82)", border: "3px solid rgba(255,255,255,.18)", borderRadius: 40, padding: "10px 30px", font: `800 36px ${DISPLAY}`, color: "#fff" }}>
            🇵🇭 Fiesta ng Pilipinas · <span style={{ color: "#ffd23f" }}>{Math.max(0, cur + 1)}</span>/{P.length}
          </div>
        </div>
      ) : null}

      {/* intro title */}
      {ok && t < ITEMS[0].start + 0.2 ? (
        <div style={{ position: "absolute", top: 170, width: "100%", textAlign: "center", opacity: clamp((ITEMS[0].start + 0.2 - t) / 0.4) }}>
          <div style={{ font: `900 92px/0.98 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `scale(${back(t / 0.5)})` }}>ISANG FIESTA<br /><span style={{ color: "#ffd23f" }}>BAWAT PROBINSYA</span></div>
          <div style={{ marginTop: 18, display: "inline-block", background: "#ff5a5f", color: "#fff", borderRadius: 18, padding: "8px 26px", font: `900 46px ${DISPLAY}`, border: `5px solid ${INK}`, opacity: clamp((t - 0.6) / 0.3) }}>Batanes ➜ Sulu</div>
        </div>
      ) : null}

      {/* bottom caption: province + festival (like a subtitle) */}
      {ok && cur >= 0 && !outro ? (
        <div style={{ position: "absolute", top: 1560, width: "100%", textAlign: "center" }}>
          <div style={{ font: `800 40px ${DISPLAY}`, color: "#bfe6ff", letterSpacing: 3 }}>{P[cur].prov === "NCR" ? "METRO MANILA" : P[cur].prov.toUpperCase()}</div>
          <div style={{ marginTop: 6, font: `900 ${(P[cur].fest ?? "").length > 20 ? 62 : 74}px/1.05 ${DISPLAY}`, color: P[cur].fest ? "#fff" : "#ffd23f", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", padding: "0 40px", transform: `scale(${back((t - ITEMS[cur].start) / 0.25)})` }}>
            {P[cur].fest ?? "Ano'ng fiesta rito?"}
          </div>
        </div>
      ) : null}

      {/* outro */}
      {ok && outro ? (
        <>
          <div style={{ position: "absolute", top: 1540, width: "100%", textAlign: "center", opacity: clamp((t - TL.zoomout - 0.3) / 0.4) }}>
            <div style={{ font: `900 70px/1.02 ${DISPLAY}`, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>Ilan na ang<br /><span style={{ color: "#ffd23f" }}>napuntahan mo?</span></div>
            <div style={{ marginTop: 16, display: "inline-block", background: "#ff5a5f", color: "#fff", border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 24px", font: `900 38px ${DISPLAY}`, opacity: clamp((t - TL.outro.start - 1.6) / 0.3) }}>I-comment ang fiesta ng bayan mo! 👇</div>
          </div>
          <div style={{ position: "absolute", bottom: 26, left: 30, font: `700 20px ${DISPLAY}`, color: "rgba(255,255,255,.55)" }}>Map: PSGC boundaries via faeldon/philippines-json-maps (MIT)</div>
        </>
      ) : null}

      {/* brand */}
      <div style={{ position: "absolute", right: 40, bottom: outro ? 60 : 40, font: `800 32px ${DISPLAY}`, color: "rgba(255,255,255,.6)" }}>Ctrl Alt <span style={{ color: "rgba(255,210,63,.85)" }}>Delight</span></div>
    </AbsoluteFill>
  );
};
