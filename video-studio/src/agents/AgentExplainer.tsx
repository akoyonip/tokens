import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { DISPLAY, loadSaleFonts } from "../sale/fonts";
import VO from "../../shorts/agents/vo.json";

export const AG_FPS = 30;
const PAD = 0.55, LEAD = 0.35;
type Line = { scene: number; text: string; file: string; duration: number };
const LINES = VO as Line[];
export const SCENES = (() => {
  let t = LEAD;
  return LINES.map((l, i) => {
    const len = l.duration + (i === LINES.length - 1 ? 2.2 : PAD);
    const s = { ...l, start: t, len };
    t += len;
    return s;
  });
})();
export const AG_FRAMES = Math.ceil((SCENES[SCENES.length - 1].start + SCENES[SCENES.length - 1].len) * AG_FPS);

const INK = "#14121f", BG = "#1b1a2e", YEL = "#ffd23f", RED = "#ff5a5f", TEAL = "#2ed3a1", BLUE = "#3fa9ff", CREAM = "#fff6e0";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const back = (x: number) => { const u = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const pop = (t: number, at: number, d = 0.35) => back((t - at) / d);

/** Botbot: round robot mascot. mood changes the screen face. */
const Botbot: React.FC<{ t: number; mood?: "happy" | "glitch" | "smug" | "sad" | "think"; thumb?: boolean; s?: number; tint?: string }> = ({ t, mood = "happy", thumb, s = 1, tint = TEAL }) => {
  const bob = Math.sin(t * 3) * 6;
  const blink = (t % 3.1) < 0.12;
  const gl = mood === "glitch";
  const jx = gl ? Math.sin(t * 90) * 6 : 0;
  return (
    <g transform={`translate(${jx} ${bob}) scale(${s})`}>
      <line x1={0} y1={-170} x2={0} y2={-215} stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={-222} r={14} fill={gl ? RED : YEL} stroke={INK} strokeWidth={6} />
      <rect x={-150} y={-170} width={300} height={230} rx={70} fill={tint} stroke={INK} strokeWidth={9} />
      <rect x={-110} y={-130} width={220} height={140} rx={34} fill={gl ? "#2a0d16" : "#0f2633"} stroke={INK} strokeWidth={6} />
      {gl ? (
        <g stroke={RED} strokeWidth={9} strokeLinecap="round"><path d="M -70 -85 l 30 30 m 0 -30 l -30 30" /><path d="M 40 -85 l 30 30 m 0 -30 l -30 30" /><path d="M -45 -10 q 45 -25 90 0" fill="none" /></g>
      ) : mood === "sad" ? (
        <g stroke={BLUE} strokeWidth={9} strokeLinecap="round" fill="none"><path d="M -75 -65 h 40 M 35 -65 h 40" /><path d="M -40 -10 q 40 -25 80 0" /></g>
      ) : mood === "think" ? (
        <g fill={TEAL}><circle cx={-50} cy={-70} r={14} /><circle cx={50} cy={-75} r={14} /><rect x={-25} y={-25} width={50} height={8} rx={4} /></g>
      ) : (
        <g>
          {blink ? <g stroke={TEAL} strokeWidth={9} strokeLinecap="round"><path d="M -65 -70 h 30 M 35 -70 h 30" /></g> : <g fill={TEAL}><circle cx={-50} cy={-70} r={16} /><circle cx={50} cy={-70} r={16} /></g>}
          <path d={mood === "smug" ? "M -40 -25 q 50 25 80 -10" : "M -45 -30 q 45 40 90 0"} stroke={TEAL} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* arms */}
      <path d="M -150 -20 q -60 30 -55 90" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      {thumb ? (
        <g transform={`translate(175 -105) rotate(${-8 + 6 * Math.sin(t * 6)})`}>
          <path d="M -25 85 q 30 -60 20 -95" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <rect x={-40} y={-50} width={60} height={55} rx={16} fill={CREAM} stroke={INK} strokeWidth={6} />
          <rect x={-22} y={-95} width={24} height={52} rx={12} fill={CREAM} stroke={INK} strokeWidth={6} />
        </g>
      ) : <path d="M 150 -20 q 60 30 55 90" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />}
      <rect x={-90} y={60} width={180} height={40} rx={18} fill={INK} />
    </g>
  );
};

const Title: React.FC<{ t: number; kicker?: string; text: string; color?: string; at?: number; y?: number }> = ({ t, kicker, text, color = YEL, at = 0.1, y = 200 }) => (
  <div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", transform: `scale(${pop(t, at)})` }}>
    {kicker ? <div style={{ display: "inline-block", background: RED, color: "#fff", border: `5px solid ${INK}`, borderRadius: 16, padding: "4px 22px", font: `900 42px ${DISPLAY}`, marginBottom: 14 }}>{kicker}</div> : null}
    <div style={{ font: `900 84px/1.02 ${DISPLAY}`, color, WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill", padding: "0 50px" }}>{text}</div>
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; children?: React.ReactNode; s?: number; rot?: number; o?: number }> = ({ x, y, w, h, fill = CREAM, children, s = 1, rot = 0, o = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: fill, border: `7px solid ${INK}`, borderRadius: 28, boxShadow: `0 12px 0 ${INK}`, transform: `scale(${s}) rotate(${rot}deg)`, opacity: o, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", font: `900 44px/1.1 ${DISPLAY}`, color: INK }}>{children}</div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>;

// ---------------- scenes (t = seconds into the scene, d = scene length)
const S1: React.FC<{ t: number }> = ({ t }) => {
  const gl = t > 2.6;
  return (
    <>
      <Svg><g transform="translate(540 980)"><Botbot t={t} mood={gl ? "glitch" : "happy"} thumb={!gl} s={1.35} /></g></Svg>
      <div style={{ position: "absolute", top: 330, left: 140, right: 140, transform: `scale(${pop(t, 0.2)})`, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, padding: "26px 34px", font: `900 58px/1.1 ${DISPLAY}`, color: INK, textAlign: "center" }}>
        "Tapos na po ang refund!" <span style={{ color: TEAL }}>✔</span>
      </div>
      {gl ? (
        <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", transform: `rotate(-8deg) scale(${pop(t, 2.6, 0.25) * 1.0})` }}>
          <span style={{ display: "inline-block", border: `12px solid ${RED}`, color: RED, borderRadius: 18, padding: "10px 30px", font: `900 92px ${DISPLAY}`, background: "rgba(20,18,31,.85)" }}>WALANG NANGYARI</span>
        </div>
      ) : null}
    </>
  );
};

const PARTS = [["MODEL", TEAL], ["TOOLS", YEL], ["STATE", BLUE], ["FLOW", "#c25bff"], ["GUARDRAILS", RED], ["EVALS", "#ff8a2a"]] as const;
const S2: React.FC<{ t: number }> = ({ t }) => {
  const collapse = ease((t - 1.3) / 0.6);
  return (
    <>
      <Title t={t} text="HINDI PROMPT. SISTEMA." at={1.6} y={190} />
      {collapse < 1 ? (
        <div style={{ position: "absolute", left: 160, right: 160, top: 420, height: 1100 * (1 - collapse), overflow: "hidden", background: CREAM, border: `7px solid ${INK}`, borderRadius: 24, padding: 30, opacity: 1 - collapse }}>
          {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ height: 16, margin: "14px 0", width: `${55 + ((i * 37) % 45)}%`, background: "#c9bfa6", borderRadius: 8, transform: `translateY(${-t * 120}px)` }} />)}
        </div>
      ) : null}
      {PARTS.map(([label, col], i) => {
        const a = 1.9 + i * 0.28;
        const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const x = 540 + Math.cos(ang) * 330, y = 1030 + Math.sin(ang) * 330;
        return <Card key={label} x={x} y={y} w={350} h={120} fill={col} s={pop(t, a)}><span style={{ fontSize: label.length > 7 ? 38 : 44 }}>{label}</span></Card>;
      })}
      <Svg><g transform={`translate(540 1060) scale(${0.55 * pop(t, 1.7)})`}><Botbot t={t} s={1} /></g></Svg>
    </>
  );
};

const S3: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Title t={t} kicker="ARAL 1" text="EXACT? SA CODE." />
    <Card x={300} y={900} w={420} h={520} fill={YEL} s={pop(t, 0.6)}>
      <div><div style={{ fontSize: 150 }}>🧮</div><div>CODE</div><div style={{ font: `800 32px/1.3 ${DISPLAY}`, marginTop: 10 }}>presyo · petsa<br />permission · limit</div></div>
    </Card>
    <Card x={780} y={900} w={420} h={520} fill={TEAL} s={pop(t, 2.6)}>
      <div><div style={{ fontSize: 150 }}>🧠</div><div>MODEL</div><div style={{ font: `800 32px/1.3 ${DISPLAY}`, marginTop: 10 }}>kahulugan · desisyon<br />malabong tanong</div></div>
    </Card>
  </>
);

const S4: React.FC<{ t: number }> = ({ t }) => {
  const crack = ease((t - 2.4) / 0.5);
  const small = ["get_order", "check_eligibility", "preview_refund", "create_refund"];
  return (
    <>
      <Title t={t} kicker="ARAL 2" text="MAKITID NA TOOLS" />
      {crack < 1 ? <Card x={540} y={900} w={760} h={260} fill={RED} s={pop(t, 0.5) * (1 + 0.04 * Math.sin(t * 30) * clamp((t - 1.8) * 2))} o={1 - crack}><div style={{ color: "#fff" }}>manage_order(<br />action, options)</div></Card> : null}
      {small.map((name, i) => (
        <Card key={name} x={i % 2 ? 790 : 290} y={i < 2 ? 760 : 1060} w={440} h={200} fill={CREAM} s={pop(t, 2.6 + i * 0.35)}>
          <div style={{ fontSize: 34 }}>🔒 {name}()</div>
        </Card>
      ))}
    </>
  );
};

const S5: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const nodes = ["load facts", "reason", "policy check", "execute"];
  const approveAt = d * 0.72;
  const waiting = t > 2.2 && t < approveAt;
  const lit = t < 2.2 ? Math.floor(t / 0.55) : t < approveAt ? 2 : 2 + Math.floor((t - approveAt) / 0.4) + 1;
  return (
    <>
      <Title t={t} kicker="ARAL 3" text="BAWAL LAKTAWAN? GRAPH." />
      <Svg>
        {nodes.slice(1).map((_, i) => <line key={i} x1={540} y1={610 + i * 220 + 70} x2={540} y2={610 + (i + 1) * 220 - 70} stroke={lit > i ? YEL : "#4a4766"} strokeWidth={12} />)}
      </Svg>
      {nodes.map((n, i) => <Card key={n} x={540} y={610 + i * 220} w={480} h={130} fill={lit > i - 0.5 && lit >= i ? (i === 3 ? TEAL : YEL) : "#4a4766"} s={pop(t, 0.3 + i * 0.15)}>{n}</Card>)}
      {waiting || t >= approveAt ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1390, transform: `scale(${pop(t, 2.2)})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ background: waiting ? RED : TEAL, color: "#fff", border: `7px solid ${INK}`, borderRadius: 22, padding: "14px 22px", font: `900 38px/1.05 ${DISPLAY}`, textAlign: "center" }}>{waiting ? <>⏸ WAITING FOR APPROVAL</> : <>✔ APPROVED</>}</div>
          {waiting ? <div style={{ marginTop: 12, font: `800 34px ${DISPLAY}`, color: CREAM }}>👆 tao ang magpapasya</div> : null}
        </div>
      ) : null}
    </>
  );
};

const S6: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const stopAt = d * 0.75;
  const spin = t < stopAt ? t * 360 : stopAt * 360;
  const money = clamp(t / stopAt);
  return (
    <>
      <Title t={t} kicker="ARAL 4" text="BAWAT LOOP, MAY BUDGET" />
      <Svg>
        <g transform={`translate(540 860) rotate(${spin})`}>
          <path d="M 0 -200 A 200 200 0 1 1 -190 -60" fill="none" stroke={YEL} strokeWidth={34} strokeLinecap="round" />
          <path d="M -230 -80 L -150 -110 L -170 -20 Z" fill={YEL} stroke={INK} strokeWidth={6} />
        </g>
      </Svg>
      <div style={{ position: "absolute", top: 800, width: "100%", textAlign: "center", font: `900 90px ${DISPLAY}`, color: CREAM }}>₱{Math.round(money * 5000).toLocaleString()}</div>
      {["max ulit: 5", "max gastos: ₱5,000", "palpak 2x → hinto"].map((s, i) => (
        <Card key={s} x={540} y={1180 + i * 130} w={620} h={100} fill={i === 2 ? RED : CREAM} s={pop(t, 1.2 + i * 0.5)}><span style={{ fontSize: 38, color: i === 2 ? "#fff" : INK }}>{s}</span></Card>
      ))}
      {t > stopAt ? <div style={{ position: "absolute", top: 690, left: 380, transform: `scale(${pop(t, stopAt, 0.25)}) rotate(-10deg)`, background: RED, color: "#fff", border: `8px solid ${INK}`, borderRadius: 999, width: 320, height: 320, display: "flex", alignItems: "center", justifyContent: "center", font: `900 96px ${DISPLAY}` }}>STOP</div> : null}
    </>
  );
};

const S7: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Title t={t} kicker="ARAL 5" text="HIWALAY NA REVIEWER" />
    <Svg>
      <g transform="translate(300 1000) scale(0.85)"><Botbot t={t} mood={t > 3.2 ? "sad" : "smug"} /></g>
      <g transform="translate(800 1020) scale(0.8)"><Botbot t={t + 1} mood="think" tint={BLUE} /></g>
      <g transform={`translate(${880 + 10 * Math.sin(t * 3)} 930) scale(${pop(t, 2.2)})`}><circle r={70} fill="rgba(255,255,255,.25)" stroke={INK} strokeWidth={12} /><line x1={50} y1={50} x2={120} y2={120} stroke={INK} strokeWidth={22} strokeLinecap="round" /></g>
    </Svg>
    <Card x={300} y={660} w={300} h={170} fill={CREAM} s={pop(t, 0.7)}><div>REPORT<br /><span style={{ color: TEAL, fontSize: 64 }}>100%</span></div></Card>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 470 + i * 70, top: 560 + i * 50, transform: `scale(${pop(t, 2.6 + i * 0.3)}) rotate(${-15 + i * 10}deg)`, font: `900 90px ${DISPLAY}`, color: RED, WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>✗</div>)}
  </>
);

const S8: React.FC<{ t: number }> = ({ t }) => {
  const dr = [["SESSION", "kasalukuyang usapan", TEAL], ["SQL FACTS", "order, petsa, account", YEL], ["SEMANTIC", "gusto at ugali", "#c25bff"], ["FILES", "audio, video, docs", BLUE]] as const;
  return (
    <>
      <Title t={t} kicker="ARAL 6" text="HINDI LAHAT SA ISANG VECTOR DB" />
      <div style={{ position: "absolute", left: 160, right: 160, top: 560, height: 960, background: "#6b4b2e", border: `8px solid ${INK}`, borderRadius: 30 }} />
      {dr.map(([name, sub, col], i) => {
        const slide = back((t - (1.4 + i * 0.85)) / 0.4);
        return (
          <div key={name} style={{ position: "absolute", left: 190 + 140 * slide, width: 700, top: 590 + i * 230, height: 200, background: col, border: `7px solid ${INK}`, borderRadius: 20, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 40, boxShadow: `0 10px 0 ${INK}` }}>
            <div style={{ font: `900 54px ${DISPLAY}`, color: INK }}>{name}</div>
            <div style={{ font: `800 32px ${DISPLAY}`, color: INK, opacity: 0.8 }}>{sub}</div>
          </div>
        );
      })}
    </>
  );
};

const S9: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const shrink = ease((t - d * 0.55) / 0.5);
  const rows = [["Critical cases", "100%", TEAL], ["Overall pass", "≥ 95%", TEAL], ["Side-effect errors", "0", TEAL], ["Resulta + Dinaanan", "✔", YEL]] as const;
  return (
    <>
      <Title t={t} kicker="ARAL 7" text="ISANG DEMO ≠ MAAASAHAN" />
      <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", transform: `scale(${pop(t, 0.4) * (1 - 0.65 * shrink)})`, transformOrigin: "50% 0%" }}>
        <div style={{ fontSize: 240 }}>🏆</div>
        <div style={{ font: `900 52px ${DISPLAY}`, color: CREAM }}>1 demo</div>
      </div>
      {rows.map(([k, v, c], i) => (
        <div key={k} style={{ position: "absolute", left: 140, right: 140, top: 900 + i * 140, height: 110, background: CREAM, border: `7px solid ${INK}`, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", transform: `scale(${pop(t, d * 0.55 + 0.3 + i * 0.3)})` }}>
          <span style={{ font: `900 42px ${DISPLAY}`, color: INK }}>{k}</span><span style={{ font: `900 54px ${DISPLAY}`, color: INK, background: c, borderRadius: 14, padding: "0 18px" }}>{v}</span>
        </div>
      ))}
    </>
  );
};

const S10: React.FC<{ t: number; d: number }> = ({ t, d }) => {
  const items = ["Isang agent muna", "Makitid na tools", "Exact rules sa code", "Graph sa required steps", "Loop na may budget", "Hiwalay na reviewer", "I-test resulta + dinaanan"];
  return (
    <>
      <Title t={t} text="SAVE MO 'TO 💾" at={0.1} y={170} />
      {items.map((s, i) => {
        const on = t > 0.5 + i * 0.42;
        return (
          <div key={s} style={{ position: "absolute", left: 150, right: 150, top: 380 + i * 128, height: 104, display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - back((t - 0.3 - i * 0.42) / 0.35)) * -900}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: 20, background: on ? TEAL : CREAM, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", font: `900 60px ${DISPLAY}`, color: INK }}>{on ? "✔" : ""}</div>
            <div style={{ font: `900 50px ${DISPLAY}`, color: CREAM }}>{s}</div>
          </div>
        );
      })}
      <Svg><g transform={`translate(830 1420) scale(${0.6 * pop(t, 3.4)})`}><Botbot t={t} thumb /></g></Svg>
      <div style={{ position: "absolute", top: 1330, left: 100, transform: `scale(${pop(t, d - 2.6)})`, background: RED, color: "#fff", border: `6px solid ${INK}`, borderRadius: 20, padding: "12px 26px", font: `900 46px ${DISPLAY}` }}>I-save at i-share!</div>
    </>
  );
};

const RENDER: React.FC<{ t: number; d: number }>[] = [S1, S2, S3, S4, S5 as never, S6 as never, S7, S8, S9 as never, S10 as never];

/** caption: the line split into ~4-6 word chunks, timed by character count */
const Caption: React.FC<{ text: string; t: number; d: number }> = ({ text, t, d }) => {
  const words = text.split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length;) { let c = words[i++]; while (i < words.length && (c + " " + words[i]).length <= 28) c += " " + words[i++]; chunks.push(c); }
  const tot = chunks.reduce((a, c) => a + c.length + 4, 0);
  let acc = 0, cur = chunks[chunks.length - 1];
  for (const c of chunks) { const len = ((c.length + 4) / tot) * d; if (t < acc + len) { cur = c; break; } acc += len; }
  return (
    <div style={{ position: "absolute", bottom: 210, left: 60, right: 60, textAlign: "center" }}>
      <span style={{ font: `900 56px/1.25 ${DISPLAY}`, color: "#fff", background: "rgba(20,18,31,.82)", borderRadius: 18, padding: "8px 22px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{cur}</span>
    </div>
  );
};

export const AgentExplainer: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / AG_FPS;
  const [h] = useState(() => delayRender("fonts"));
  const [ok, setOk] = useState(false);
  useEffect(() => { loadSaleFonts().then(() => { setOk(true); continueRender(h); }); }, [h]);
  const i = Math.max(0, SCENES.findIndex((s) => t >= s.start && t < s.start + s.len));
  const sc = SCENES[i] ?? SCENES[SCENES.length - 1];
  const lt = t - sc.start;
  const R = RENDER[i];
  const enter = ease(lt / 0.22);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #2b2950 0%, ${BG} 60%, #100f1c 100%)`, fontFamily: DISPLAY, overflow: "hidden" }}>
      <Audio src={staticFile("agents/mix.wav")} />
      {/* dotted grid */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.12 }}>
        {Array.from({ length: 12 * 20 }).map((_, k) => <circle key={k} cx={45 + (k % 12) * 90} cy={45 + Math.floor(k / 12) * 100 + ((t * 20) % 100)} r={3} fill="#fff" />)}
      </svg>
      {ok ? (
        <AbsoluteFill style={{ opacity: enter, transform: `translateY(${(1 - enter) * 40}px)` }}>
          <R t={lt} d={sc.len} />
        </AbsoluteFill>
      ) : null}
      {ok ? <Caption text={sc.text.replace(/Aral (one|two|three|four|five|six|seven):/, (_, n) => `Aral ${["one", "two", "three", "four", "five", "six", "seven"].indexOf(n) + 1}:`)} t={lt} d={sc.duration} /> : null}
      {/* progress dots */}
      <div style={{ position: "absolute", top: 90, width: "100%", display: "flex", justifyContent: "center", gap: 12 }}>
        {SCENES.map((_, k) => <div key={k} style={{ width: k === i ? 44 : 16, height: 16, borderRadius: 8, background: k <= i ? YEL : "rgba(255,255,255,.25)" }} />)}
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 60, font: `800 32px ${DISPLAY}`, color: "rgba(255,255,255,.55)" }}>Ctrl Alt <span style={{ color: "rgba(255,210,63,.85)" }}>Delight</span></div>
    </AbsoluteFill>
  );
};
