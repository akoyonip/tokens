import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import TL from "./timeline.json";
import META from "./mapmeta.json";
import WORDS from "./words.json";

type Story = { id: string; pin: string; tag: string; card: [string, string]; stat: [string, string, string] | null; src: string; hague: boolean; weather: boolean; xy: number[]; paths: string[]; start: number; end: number; text: string };
const ST = TL.stories as Story[];
type Word = { line: string; word: string; start: number; end: number };
const WD = WORDS as Word[];
export const PH24_FPS = 30;
export const PH24_FRAMES = Math.ceil(99.0 * 30);

const W = 1080, H = 1920, FX = 540, FY = 600;
const RED = "#e5203a", INK = "#121216", CARD = "#ffffff", PINK = "#ffc2cc", YEL = "#f2c230";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const back = (x: number) => { const u = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

/** zoom per story (px per map unit): city stories closer, regional/national wider */
const ZOOM: Record<string, number> = { icc: 2.2, amihan: 1.6, pangasinan: 2.6, clark: 3.2, shear: 2.1, heroism: 4.2, protest: 4.6, fuel: 1.9, edsa: 4.4, qc: 4.4, senate: 4.4, russia: 3.6, tsunami: 1.25, heat: 2.0, cebu: 3.6, bohol: 3.0, agarwood: 2.8, freedom: 3.4, norally: 2.9, pasko: 3.2 };
type Cam = { x: number; y: number; s: number };
const FULL: Cam = { x: 30, y: 60, s: 1.05 };
const camOf = (s: Story): Cam => ({ x: s.xy[0], y: s.xy[1], s: ZOOM[s.id] ?? 2.5 });
const lerpCam = (a: Cam, b: Cam, u: number): Cam => {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const dip = 1 - Math.min(0.45, d / 1400) * Math.sin(Math.PI * u);           // pull out on long hops
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * u) * dip };
};
const camAt = (t: number): Cam => {
  const first = ST[0].start - 0.5;
  if (t < first) return { ...FULL, s: FULL.s * (1 + 0.04 * t) };
  if (t > TL.outro.start - 0.6) return lerpCam(camOf(ST[ST.length - 1]), { ...FULL, s: 0.95 }, ease((t - (TL.outro.start - 0.6)) / 1.2));
  let j = 0;
  while (j + 1 < ST.length && ST[j + 1].start - 0.5 <= t) j++;
  const prev = j === 0 ? FULL : camOf(ST[j - 1]);
  const cur = camOf(ST[j]);
  const c = lerpCam(prev, cur, ease((t - (ST[j].start - 0.5)) / 0.75));
  return { ...c, s: c.s * (1 + 0.018 * Math.max(0, t - ST[j].start)) };     // slow push while the story plays
};

const Pin: React.FC<{ x: number; y: number; label: string; tag: string; t: number }> = ({ x, y, label, tag, t }) => {
  const p = back(t / 0.3), q = back((t - 0.15) / 0.3);
  const right = x < 640;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: "50% 100%" }}>
      <svg width={64} height={84} viewBox="0 0 64 84" style={{ display: "block", filter: "drop-shadow(0 6px 8px rgba(0,0,0,.6))" }}>
        <path d="M32 82 C 18 58 4 46 4 30 A 28 28 0 1 1 60 30 C 60 46 46 58 32 82 Z" fill="#fff" />
        <circle cx={32} cy={30} r={12} fill={RED} />
      </svg>
      <div style={{ position: "absolute", top: 4, [right ? "left" : "right"]: 74, transform: `scale(${q})`, transformOrigin: right ? "0 50%" : "100% 50%", whiteSpace: "nowrap" } as React.CSSProperties}>
        <div style={{ background: INK, color: "#fff", font: `800 34px ${DISPLAY}`, letterSpacing: 2, padding: "6px 16px", borderRadius: 6, display: "inline-block" }}>{label}</div><br />
        <div style={{ background: RED, color: "#fff", font: `800 24px ${DISPLAY}`, letterSpacing: 2, padding: "4px 14px", borderRadius: 6, display: "inline-block", marginTop: 8 }}>{tag}</div>
      </div>
    </div>
  );
};

const rich = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map((p, i) => p.startsWith("**") ? <span key={i} style={{ background: PINK, color: RED, padding: "0 4px", borderRadius: 4 }}>{p.slice(2, -2)}</span> : <span key={i}>{p}</span>);

const NewsCard: React.FC<{ s: Story; t: number; y: number }> = ({ s, t, y }) => {
  const u = back(t / 0.35);
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top: y, transform: `translateY(${(1 - u) * 60}px) scale(${0.94 + 0.06 * u})`, opacity: clamp(t / 0.2), background: CARD, borderRadius: 14, boxShadow: "0 18px 40px rgba(0,0,0,.5)", padding: "22px 30px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: `800 24px ${DISPLAY}`, letterSpacing: 2, color: INK }}>
        <span><span style={{ color: RED }}>● </span>{s.card[0]}</span><span style={{ color: "#8a8a92", fontWeight: 700 }}>{s.pin}</span>
      </div>
      <div style={{ marginTop: 12, font: `800 46px/1.18 ${DISPLAY}`, color: INK }}>{rich(s.card[1])}</div>
      <div style={{ marginTop: 10, font: `600 20px ${DISPLAY}`, color: "#9a9aa2" }}>Summary of reports · Nov 30–Dec 1, 2026</div>
    </div>
  );
};

const StatBox: React.FC<{ s: Story; t: number; y: number }> = ({ s, t, y }) => {
  if (!s.stat) return null;
  const u = back(t / 0.35);
  // count up numbers that are plain integers
  const num = s.stat[1].replace(/,/g, "");
  const isInt = /^\d+$/.test(num);
  const shown = isInt ? Math.round(Number(num) * ease(t / 0.8)).toLocaleString("en-US") : s.stat[1];
  return (
    <div style={{ position: "absolute", left: 150, width: 780, top: y, transform: `scale(${u})`, background: "rgba(14,14,18,.92)", borderRadius: 16, padding: "26px 20px 28px", textAlign: "center", boxShadow: "0 18px 40px rgba(0,0,0,.45)" }}>
      <div style={{ font: `700 26px ${DISPLAY}`, letterSpacing: 4, color: "#e8e8ec" }}>{s.stat[0]}</div>
      <div style={{ font: `900 150px/1.05 ${DISPLAY}`, color: RED, fontStyle: "italic", letterSpacing: -2 }}>{shown}</div>
      <div style={{ font: `800 42px ${DISPLAY}`, color: "#fff", letterSpacing: 1 }}>{s.stat[2]}</div>
      <div style={{ margin: "16px auto 0", width: 520, height: 5, background: RED, borderRadius: 3 }} />
    </div>
  );
};

/** top caption: the current 3-word group of the spoken line, the word being spoken in red */
const TopWords: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  for (let k = 0; k < WD.length; k++) if (WD[k].start <= t + 0.02) i = k;
  if (i < 0 || t > WD[i].end + 0.6) return null;
  const line = WD[i].line;
  const lw = WD.map((w, k) => ({ ...w, k })).filter((w) => w.line === line);
  const pos = lw.findIndex((w) => w.k === i);
  const g0 = Math.floor(pos / 3) * 3;
  const group = lw.slice(g0, g0 + 3);
  return (
    <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", font: `900 64px/1.1 ${DISPLAY}`, textShadow: "0 4px 14px rgba(0,0,0,.85), 0 0 2px #000", padding: "0 60px", boxSizing: "border-box" }}>
      {group.map((w) => <span key={w.k} style={{ color: w.k === i ? RED : "#fff", marginRight: 16 }}>{w.word}</span>)}
    </div>
  );
};

export const PhNews24: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / PH24_FPS;
  const [h] = useState(() => delayRender("fonts"));
  const [ok, setOk] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => { setOk(true); continueRender(h); }); }, [h]);
  const cam = camAt(t);
  const sx = (x: number) => FX + (x - cam.x) * cam.s, sy = (y: number) => FY + (y - cam.y) * cam.s;
  let cur = -1;
  for (let k = 0; k < ST.length; k++) if (ST[k].start - 0.15 <= t) cur = k;
  const s = cur >= 0 && t < TL.outro.start - 0.3 ? ST[cur] : null;
  const lt = s ? t - s.start : 0;
  const intro = t < ST[0].start - 0.3;
  const outro = t > TL.outro.start - 0.4;
  const hl = s?.weather ? YEL : RED;

  return (
    <AbsoluteFill style={{ background: "#06122b", overflow: "hidden", fontFamily: DISPLAY }}>
      <Audio src={staticFile("ph24/mix.wav")} />
      {/* satellite-style map, moved by the camera */}
      <Img src={staticFile("ph24/map.jpg")} style={{ position: "absolute", left: sx(META.x0), top: sy(META.y0), width: (META.w / META.pxu) * cam.s, height: (META.h / META.pxu) * cam.s, maxWidth: "none" }} />
      {/* province highlight with diagonal stripes */}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <pattern id="stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="14" height="14" fill={hl} fillOpacity={0.42} /><rect width="5" height="14" fill="#000" fillOpacity={0.12} /></pattern>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {s ? (
          <g transform={`translate(${FX} ${FY}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`} opacity={clamp((lt + 0.15) / 0.35)}>
            {s.paths.map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke={hl} strokeWidth={10} vectorEffect="non-scaling-stroke" filter="url(#glow)" opacity={0.9} />)}
            {s.paths.map((d, i) => <path key={i} d={d} fill="url(#stripes)" stroke="#fff" strokeOpacity={0.9} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />)}
          </g>
        ) : null}
        {/* ICC story: the case travels from Davao to The Hague */}
        {s?.hague ? (() => {
          const ax = sx(s.xy[0]), ay = sy(s.xy[1]), bx = 150, by = 330;
          const u = clamp((lt - 0.3) / 1.2);
          return <path d={`M ${ax} ${ay} Q ${(ax + bx) / 2 + 120} ${Math.min(ay, by) - 260} ${bx} ${by}`} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" pathLength={1000} strokeDashoffset={0} style={{ strokeDasharray: `${1000 * u} 1000` }} />;
        })() : null}
      </svg>
      {s?.hague && lt > 1.2 ? (
        <div style={{ position: "absolute", left: 60, top: 300, transform: `scale(${back((lt - 1.2) / 0.3)})`, transformOrigin: "0 50%" }}>
          <div style={{ background: INK, color: "#fff", font: `800 34px ${DISPLAY}`, letterSpacing: 2, padding: "6px 16px", borderRadius: 6, display: "inline-block" }}>THE HAGUE</div><br />
          <div style={{ background: RED, color: "#fff", font: `800 24px ${DISPLAY}`, letterSpacing: 2, padding: "4px 14px", borderRadius: 6, display: "inline-block", marginTop: 8 }}>NETHERLANDS · ICC</div>
        </div>
      ) : null}
      {/* vignette for legibility */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)", pointerEvents: "none" }} />

      {ok && s && !outro ? <Pin x={sx(s.xy[0])} y={sy(s.xy[1])} label={s.pin} tag={s.tag} t={lt + 0.1} /> : null}
      {ok && s && !outro ? (
        s.stat ? (<><StatBox s={s} t={lt - 0.1} y={1010} /><NewsCard s={s} t={lt - 0.45} y={1380} /></>) : <NewsCard s={s} t={lt - 0.2} y={1180} />
      ) : null}
      {ok && !intro && !outro ? <TopWords t={t} /> : null}

      {/* story counter */}
      {ok && s && !outro ? (
        <div style={{ position: "absolute", top: 60, left: 0, width: "100%", textAlign: "center", font: `800 26px ${DISPLAY}`, letterSpacing: 4, color: "rgba(255,255,255,.75)" }}>
          PHILIPPINES · LAST 24 HOURS · <span style={{ color: RED }}>{String(cur + 1).padStart(2, "0")}</span>/20
        </div>
      ) : null}

      {/* intro title */}
      {ok && intro ? (
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", color: "#fff", transform: `scale(${back(t / 0.45)})` }}>
          <div style={{ font: `800 58px ${DISPLAY}`, letterSpacing: 2, textShadow: "0 4px 16px #000" }}>WHAT HAPPENED IN</div>
          <div style={{ font: `900 190px/1 ${DISPLAY}`, textShadow: "0 6px 20px #000" }}><span style={{ color: RED }}>24</span> HOURS</div>
          <div style={{ margin: "10px auto", width: 560, height: 6, background: RED, borderRadius: 3 }} />
          <div style={{ font: `800 54px ${DISPLAY}`, letterSpacing: 3, textShadow: "0 4px 16px #000" }}>ACROSS THE PHILIPPINES</div>
          <div style={{ marginTop: 18, display: "inline-block", background: RED, font: `800 34px ${DISPLAY}`, padding: "6px 20px", borderRadius: 8, opacity: clamp((t - 0.5) / 0.3) }}>NOV 30 – DEC 1, 2026</div>
        </div>
      ) : null}

      {/* outro */}
      {ok && outro ? (
        <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", color: "#fff", opacity: clamp((t - TL.outro.start + 0.4) / 0.5) }}>
          <div style={{ font: `900 84px/1 ${DISPLAY}`, textShadow: "0 6px 20px #000" }}>CTRL ALT <span style={{ color: RED }}>DELIGHT</span></div>
          <div style={{ margin: "16px auto", width: 520, height: 5, background: RED }} />
          <div style={{ font: `700 34px ${DISPLAY}`, letterSpacing: 6, textShadow: "0 4px 12px #000" }}>YOUR DAILY PH NEWS MAP</div>
          <div style={{ marginTop: 40, display: "inline-block", background: RED, font: `800 44px ${DISPLAY}`, padding: "12px 40px", borderRadius: 12 }}>Follow</div>
          <div style={{ marginTop: 60, font: `600 22px/1.5 ${DISPLAY}`, color: "rgba(255,255,255,.7)", padding: "0 80px" }}>Based on reports from Philstar, GMA, Inquirer, Manila Times, Manila Bulletin, Cebu Daily News, MindaNews, Mindanao Times, PIA and others</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
