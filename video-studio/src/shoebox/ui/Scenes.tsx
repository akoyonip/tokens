import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY } from "../../sale/fonts";
import { Human, HumanKind, INK, YEL } from "../../aspin/ui/kit";
import { EV, lerp, pop, prog, rand, SceneData } from "../util";

const G = 1420;
const RED = "#d7263d";
const GREEN = "#2e9e5e";
const Svg: React.FC<{ children: React.ReactNode; filter?: string }> = ({ children, filter }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", filter }}>{children}</svg>;
const at = (x: number, y: number, s: number, el: React.ReactNode, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{el}</g>;
const Tag: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; size?: number; until?: number }> = ({ t, at: a, text, style, bg = RED, color = "#fff", size = 44, until = 1e9 }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `rotate(-3deg) scale(${Math.min(1.08, pop(t, a, 12))})`, background: bg, color, border: `5px solid ${INK}`, borderRadius: 16, padding: "10px 26px", font: `800 ${size}px/1.1 ${DISPLAY}`, whiteSpace: "nowrap", ...style }}>{text}</div>;
const Bubble: React.FC<{ t: number; at: number; text: React.ReactNode; style?: React.CSSProperties; size?: number; until?: number; bg?: string }> = ({ t, at: a, text, style, size = 44, until = 1e9, bg = "#fff" }) =>
  t < a || t > until ? null : <div style={{ position: "absolute", transform: `scale(${Math.min(1.08, pop(t, a, 13))})`, background: bg, border: `5px solid ${INK}`, borderRadius: 30, padding: "12px 26px", font: `800 ${size}px/1.2 ${DISPLAY}`, color: INK, boxShadow: "0 6px 0 rgba(0,0,0,.2)", ...style }}>{text}</div>;
const Year: React.FC<{ t: number; text: string; at?: number }> = ({ t, text, at: a = 0.2 }) => <Tag t={t} at={a} text={text} bg="#3a7bd5" style={{ top: 470, left: 50 }} size={44} />;

/** the red Christmas shoebox */
const Shoebox: React.FC<{ open?: number; s?: number }> = ({ open = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-150} y={-160} width={300} height={160} fill={RED} stroke={INK} strokeWidth={7} />
    <rect x={-20} y={-160} width={40} height={160} fill={GREEN} />
    <g transform={`translate(${open * 340} ${-160 * (1 - open) - 4 * open})`}>
      <rect x={-162} y={-40} width={324} height={44} fill="#e8394f" stroke={INK} strokeWidth={7} />
      <rect x={-20} y={-40} width={40} height={44} fill={GREEN} />
      <path d="M 0 -40 C -60 -110 -110 -50 0 -40 C 110 -50 60 -110 0 -40 Z" fill={GREEN} stroke={INK} strokeWidth={5} />
    </g>
  </g>
);
/** the cowboy photo + address card (the continuity object) */
const Photo: React.FC<{ s?: number; rot?: number; old?: boolean }> = ({ s = 1, rot = 0, old }) => (
  <g transform={`rotate(${rot}) scale(${s})`} filter={old ? "url(#sepiaS)" : undefined}>
    <rect x={-110} y={-140} width={220} height={260} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={-92} y={-122} width={184} height={190} fill="#cfe6ef" />
    <clipPath id="phc"><rect x={-92} y={-122} width={184} height={190} /></clipPath>
    <g clipPath="url(#phc)"><g transform="translate(0 170) scale(0.42)"><Human kind="tyrel" face="happy" cowboy armUp={0.3} /></g></g>
    <text y={100} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={22} fill={INK}>TYREL · IDAHO</text>
  </g>
);
const Defs: React.FC = () => <defs><filter id="sepiaS"><feColorMatrix type="matrix" values="0.39 0.77 0.19 0 0 0.35 0.69 0.17 0 0 0.27 0.53 0.13 0 0 0 0 0 1 0" /></filter></defs>;

/** snowy Idaho farmhouse interior at Christmas */
const Farm: React.FC<{ children?: React.ReactNode; t: number }> = ({ children, t }) => (
  <Svg>
    <Defs />
    <rect width={1080} height={1920} fill="#f3e0c4" />
    <g transform="translate(780 820)"><rect x={-200} y={-240} width={400} height={300} fill="#1f2a55" stroke="#8a5a36" strokeWidth={18} />{Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={-190 + rand(i) * 380} cy={-230 + ((rand(i, 1) * 280 + t * 40) % 280)} r={5} fill="#fff" />)}<path d="M -200 40 Q 0 -20 200 40 L 200 60 L -200 60 Z" fill="#fff" /></g>
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={80 + i * 85} cy={480 + Math.sin(i) * 18} r={13} fill={["#e5484d", "#ffd23f", "#2e9e5e", "#3a7bd5"][i % 4]} opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
    <path d="M 60 480 Q 540 540 1020 480" fill="none" stroke={INK} strokeWidth={4} />
    <rect y={G} width={1080} height={500} fill="#8a5a36" />
    <rect x={120} y={1230} width={840} height={36} rx={8} fill="#a77b4f" stroke={INK} strokeWidth={6} />
    {children}
  </Svg>
);
/** Quezon City church yard, VBS graduation */
const Church: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Svg>
    <Defs />
    <rect width={1080} height={1920} fill="#bfe3ff" />
    {[120, 960].map((x) => <g key={x} transform={`translate(${x} ${G})`}><rect x={-12} y={-420} width={24} height={420} fill="#8a6d4c" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={`M 0 -420 Q ${Math.cos((a * Math.PI) / 180) * 120} ${-460 + Math.sin((a * Math.PI) / 180) * 40} ${Math.cos((a * Math.PI) / 180) * 180} ${-380 + Math.sin((a * Math.PI) / 180) * 60}`} fill="none" stroke="#2e9e5e" strokeWidth={18} strokeLinecap="round" />)}</g>)}
    <rect x={260} y={760} width={560} height={G - 760} fill="#f3ead2" stroke={INK} strokeWidth={8} />
    <path d="M 240 770 L 540 600 L 840 770 Z" fill="#c8553d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={530} y={520} width={20} height={90} fill={INK} /><rect x={505} y={545} width={70} height={18} fill={INK} />
    <rect x={460} y={1100} width={160} height={G - 1100} fill="#7a4f2a" stroke={INK} strokeWidth={6} />
    <rect x={200} y={860} width={680} height={90} rx={10} fill={YEL} stroke={INK} strokeWidth={6} />
    <text x={540} y={918} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>VBS GRADUATION · 2000</text>
    <rect y={G} width={1080} height={500} fill="#cdbfa9" />
    {children}
  </Svg>
);
/** a generic social app phone (not branded) */
const Phone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g transform="translate(540 1080)">
    <rect x={-300} y={-520} width={600} height={1040} rx={60} fill={INK} />
    <rect x={-276} y={-490} width={552} height={980} rx={40} fill="#f4f6fb" />
    <rect x={-276} y={-490} width={552} height={110} rx={40} fill="#4a6fd1" />
    <text x={-240} y={-418} fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill="#fff">Hanapin</text>
    {children}
  </g>
);

// 1 ── 2000, Idaho: a 7-year-old packs a shoebox
const S1: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Farm t={t}>
      {at(260, 1600, 1.15, <Human kind="mama" face="smile" />)}
      {at(520, 1620, 1.35, <Human kind="tyrel" face="happy" armUp={0.3 + Math.sin(t * 3) * 0.05} />)}
      <g transform={`translate(760 1232) scale(${Math.min(1.05, pop(t, EV.s1_box, 9))})`}><Shoebox open={1} s={1.1} /></g>
    </Farm>
    <Year t={t} text="2000 · IDAHO, USA" />
    <Tag t={t} at={EV.s1_tag} text="PATUNGONG: PILIPINAS" bg={RED} style={{ top: 1640, left: 260 }} size={50} />
  </AbsoluteFill>
);

// 2 ── what went in: supplies, toiletries, toys, the cowboy photo + address
const S2: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, number][] = [["SCHOOL SUPPLIES", 0], ["TOILETRIES", 1], ["LARUAN", 2]];
  return (
    <AbsoluteFill>
      <Farm t={t}>
        <g transform="translate(540 1232)"><Shoebox open={1} s={1.5} /></g>
        {items.map(([l, i]) => { const a = EV.s2_items + i * 0.5; if (t < a) return null; const p = Math.min(1, (t - a) * 2.5); return <g key={l} transform={`translate(${lerp(200 + i * 300, 420 + i * 120, p)} ${lerp(800, 1160 - i * 65, p)})`}><rect x={-110} y={-34} width={220} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={8} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={26} fill={INK}>{l}</text></g>; })}
        {t > EV.s2_photo ? <g transform={`translate(${lerp(820, 600, prog(t, EV.s2_photo + 1.5, EV.s2_photo + 2.5))} ${lerp(820, 1080, prog(t, EV.s2_photo + 1.5, EV.s2_photo + 2.5))}) scale(${Math.min(1.05, pop(t, EV.s2_photo, 10))})`}><Photo s={1.3} rot={-6} /><g transform="translate(120 120) rotate(8)"><rect x={-110} y={-40} width={220} height={80} fill="#fffbe6" stroke={INK} strokeWidth={4} /><text y={-6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={20} fill={INK}>ADDRESS:</text><text y={22} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={18} fill="#555">Midvale, Idaho</text></g></g> : null}
      </Farm>
      <Year t={t} text="TYREL WOLFE · 7" />
    </AbsoluteFill>
  );
};

// 3 ── the flight; Quezon City; Joana; the letter that never arrived; she keeps the photo
const S3: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s3_girl - 0.8) {
    const p = prog(t, 0.3, EV.s3_girl - 1.2);
    const x = lerp(280, 820, p), y = 960 - Math.sin(p * Math.PI) * 260;
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#9fd3f0" />
          <path d="M 120 760 Q 200 640 360 700 Q 420 820 320 900 Q 200 940 140 880 Z" fill="#8fbf7a" stroke={INK} strokeWidth={6} />
          <text x={250} y={1000} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>USA</text>
          {[[800, 900, 40], [840, 980, 30], [870, 1060, 34], [830, 1100, 22]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 1.6} fill="#8fbf7a" stroke={INK} strokeWidth={5} />)}
          <text x={850} y={1220} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={INK}>PILIPINAS</text>
          <path d={`M 280 960 Q 550 ${700 - 200} 820 960`} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="20 14" />
          <g transform={`translate(${x} ${y})`}><Shoebox s={0.35} /></g>
        </Svg>
      </AbsoluteFill>
    );
  }
  const letter = t > EV.s3_letter;
  const lost = prog(t, EV.s3_lost, EV.s3_lost + 1.5);
  return (
    <AbsoluteFill>
      <Church>
        {(["kid1", "kid2", "nonoy"] as HumanKind[]).map((k, i) => at(160 + i * 130, 1540, 0.85, <Human kind={k} face="happy" />))}
        {at(640, 1700, 1.3, <Human kind="joana" face="happy" armUp={t > EV.s3_keep ? 0.35 : 0} />)}
        <g transform="translate(880 1600)"><Shoebox open={1} s={0.75} /></g>
        {t > EV.s3_keep ? <g transform={`translate(760 1080) scale(${Math.min(1.05, pop(t, EV.s3_keep, 10))})`}><Photo s={1.0} rot={8} /></g> : null}
        {letter && lost < 1 ? <g transform={`translate(${lerp(560, 1000, lost)} ${lerp(1150, 600, lost)}) rotate(${lost * 40})`} opacity={1 - lost}><rect x={-70} y={-48} width={140} height={96} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M -70 -48 L 0 10 L 70 -48" fill="none" stroke={INK} strokeWidth={4} /></g> : null}
      </Church>
      <Year t={t} text="2000 · QUEZON CITY" at={EV.s3_girl - 0.6} />
      <Tag t={t} at={EV.s3_name} until={EV.s3_letter} text="JOANA MARCHAN" bg={YEL} color={INK} style={{ top: 1720, left: 330 }} size={54} />
    </AbsoluteFill>
  );
};

// 4 ── her father becomes a pastor
const S4: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Church>
      {t > EV.s4_dad ? <g transform="translate(540 1440)"><rect x={-120} y={-180} width={240} height={180} fill="#8a5a36" stroke={INK} strokeWidth={6} /></g> : null}
      {at(t > EV.s4_dad ? 540 : 760, t > EV.s4_dad ? 1380 : 1700, 1.15, <Human kind="kuya" face="happy" armUp={t > EV.s4_dad ? 0.6 : 0} book={t > EV.s4_dad} />)}
      {t < EV.s4_dad ? at(560, 1700, 1.3, <Human kind="joana" face="happy" />) : null}
    </Church>
  </AbsoluteFill>
);

// 5 ── nine years later: the search, one result, the request ignored
const S5: React.FC<{ t: number }> = ({ t }) => {
  const typed = "Tyrel Wolfe".slice(0, Math.max(0, Math.floor((t - EV.s5_search) * 8)));
  const ign = t > EV.s5_ignore;
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#2c2f5a" />
        <Phone>
          <rect x={-240} y={-350} width={480} height={70} rx={35} fill="#fff" stroke="#c9d2e3" strokeWidth={4} />
          <text x={-210} y={-304} fontFamily={DISPLAY} fontWeight={700} fontSize={32} fill={INK}>{t > EV.s5_search ? typed : "Maghanap…"}</text>
          {t > EV.s5_result ? (
            <g transform={`translate(0 -160) scale(${Math.min(1.04, pop(t, EV.s5_result, 10))})`}>
              <rect x={-240} y={-90} width={480} height={300} rx={20} fill="#fff" stroke="#c9d2e3" strokeWidth={4} />
              <circle cx={-160} cy={0} r={56} fill="#cfe6ef" /><g transform="translate(-160 70) scale(0.22)"><Human kind="tyrelman" face="smile" /></g>
              <text x={-80} y={-10} fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill={INK}>Tyrel Wolfe</text>
              <text x={-80} y={30} fontFamily={DISPLAY} fontWeight={700} fontSize={26} fill="#667">Idaho · 1 resulta</text>
              {t > EV.s5_req ? <g><rect x={-200} y={100} width={400} height={70} rx={14} fill={ign ? "#c9cdd6" : "#4a6fd1"} /><text y={146} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={30} fill="#fff">{ign ? "Walang sagot…" : "Request sent ✓"}</text></g> : null}
            </g>
          ) : null}
        </Phone>
      </Svg>
      <Year t={t} text="2009 · 9 TAON MAKALIPAS" />
    </AbsoluteFill>
  );
};

// 6 ── two years later: a second request; "paano mo ako nakilala?"; the old photo
const S6: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Svg>
      <rect width={1080} height={1920} fill="#2c2f5a" />
      <Phone>
        <text x={0} y={-310} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={34} fill={INK}>Tyrel Wolfe</text>
        {t > EV.s6_photo ? <g transform={`translate(80 230) scale(${Math.min(1.05, pop(t, EV.s6_photo, 10))})`}><Photo s={0.9} rot={-4} old /></g> : null}
      </Phone>
    </Svg>
    <Tag t={t} at={0.3} until={EV.s6_chat} text="2 TAON MAKALIPAS · REQUEST ULIT" bg="#3a7bd5" style={{ top: 470, left: 120 }} size={40} />
    <Bubble t={t} at={EV.s6_chat} size={40} text="Paano mo ako nakilala?" style={{ top: 820, left: 260 }} />
    <Bubble t={t} at={EV.s6_chat + 1.4} size={40} bg="#dbe7ff" text="Ako ang nakatanggap ng shoebox mo." style={{ top: 960, left: 160 }} />
  </AbsoluteFill>
);

// 7 ── 2013: he flies to Manila; asks her father
const S7: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.s7_ask) {
    const p = prog(t, 0.3, EV.s7_ask - 0.3);
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#9fd3f0" />
          {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={(i * 260 + t * 120) % 1300 - 100} cy={700 + (i % 3) * 300} rx={130} ry={40} fill="#fff" opacity={0.8} />)}
          <g transform={`translate(${lerp(-200, 1250, p)} ${1000 - p * 200}) rotate(-8)`}><path d="M -160 0 L 160 -10 Q 200 0 160 20 L -160 20 Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M -20 0 L -90 -110 L -40 -110 L 50 0 Z" fill="#3a7bd5" stroke={INK} strokeWidth={5} /><path d="M -140 0 L -180 -70 L -150 -70 L -110 0 Z" fill="#3a7bd5" stroke={INK} strokeWidth={5} /></g>
        </Svg>
        <Year t={t} text="2013 · PAPUNTANG MAYNILA" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#fbe6d6" />
        <rect y={G} width={1080} height={500} fill="#c9a27a" />
        {at(260, 1720, 1.1, <Human kind="joanaw" face="happy" />)}
        {at(560, 1740, 1.15, <Human kind="tyrelman" face="smile" />)}
        {at(840, 1720, 1.1, <Human kind="kuya" face="happy" />, true)}
      </Svg>
      <Bubble t={t} at={EV.s7_ask + 0.4} size={40} text={<>Puwede ko po bang<br />pakasalan si Joana?</>} style={{ top: 560, left: 300 }} />
    </AbsoluteFill>
  );
};

// 8 ── wedding Oct 5, 2014; guests bring shoeboxes; they still pack one every Christmas
const S8: React.FC<{ t: number }> = ({ t }) => {
  const card = t >= EV.s8_card;
  if (t < EV.s8_today) {
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#cfe9f7" />
          <path d="M 0 1000 Q 300 900 600 980 T 1080 960 L 1080 1420 L 0 1420 Z" fill="#a5c98a" />
          <g transform="translate(880 1160)"><rect x={-120} y={-200} width={240} height={200} fill="#b5523b" stroke={INK} strokeWidth={6} /><path d="M -140 -190 L 0 -290 L 140 -190 Z" fill="#8a3a2a" stroke={INK} strokeWidth={6} /></g>
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 95} y={1300} width={14} height={120} fill="#8a5a36" />)}
          <rect x={0} y={1330} width={1080} height={12} fill="#8a5a36" />
          <rect y={G} width={1080} height={500} fill="#7fb36a" />
          {at(380, 1720, 1.15, <Human kind="joanaw" gown face="happy" />)}
          {at(640, 1740, 1.2, <Human kind="tyrelman" face="happy" cowboy />)}
          {t > EV.s8_boxes ? Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`translate(${120 + (i % 4) * 90} ${1560 - Math.floor(i / 4) * 80}) scale(${Math.min(1, pop(t, EV.s8_boxes + i * 0.15, 10)) * 0.3})`}><Shoebox /></g>) : null}
          {[0, 1, 2].map((i) => { const p = ((t * 0.4) + i * 0.33) % 1; return <text key={i} x={500 + i * 60} y={900 - p * 200} fontSize={60} fill={RED} opacity={1 - p} fontFamily={DISPLAY} fontWeight={800}>♥</text>; })}
        </Svg>
        <Year t={t} text="OKT 5, 2014 · IDAHO" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Farm t={t}>
        {at(300, 1620, 1.1, <Human kind="joanaw" face="happy" armUp={0.3} />)}
        {at(780, 1640, 1.15, <Human kind="tyrelman" face="happy" armUp={0.3} />, true)}
        <g transform="translate(540 1232)"><Shoebox open={1} s={1.1} /></g>
        <g transform="translate(560 1080) rotate(-6)"><rect x={-130} y={-60} width={260} height={120} fill="#fffbe6" stroke={INK} strokeWidth={4} /><text y={-12} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={22} fill={INK}>"Ito ang aming</text><text y={20} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={22} fill={INK}>kuwento…"</text></g>
      </Farm>
      <Year t={t} text="TUWING PASKO" at={EV.s8_today} />
      {card ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 470, background: `rgba(30,20,40,${0.62 * Math.min(1, (t - EV.s8_card) * 3)})` }}>
          <div style={{ transform: `scale(${Math.min(1.05, pop(t, EV.s8_card, 11))})`, textAlign: "center" }}>
            <div style={{ display: "inline-block", background: YEL, border: `6px solid ${INK}`, borderRadius: 24, padding: "14px 30px", font: `800 56px/1.15 ${DISPLAY}`, color: INK }}>Anong maliit na regalo<br />ang naibigay mo?</div>
            <div style={{ font: `800 46px ${DISPLAY}`, color: "#fff", marginTop: 26 }}>I-comment sa ibaba. ♥</div>
            <div style={{ font: `700 28px/1.3 ${DISPLAY}`, color: "rgba(255,255,255,.85)", marginTop: 26 }}>Hango sa totoong kuwento nina<br />Tyrel Wolfe at Joana Marchan (2000–2014)</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const BEATS = ["HINDI NAKARATING ANG SULAT", "NAGING PASTOR ANG TATAY", "HINDI PINANSIN ANG REQUEST", "SHOEBOX ANG REGALO SA KASAL"];
const Overlay: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const list = EV.beats as number[][];
  const cur = list.findIndex(([s, x]) => s === scene.id && t >= x && t < x + 2.2);
  if (scene.id === 8 && t >= (EV.s8_card as number)) return null;
  return (
    <>
      <div style={{ position: "absolute", top: 70, right: 40, background: GREEN, color: "#fff", border: `4px solid ${INK}`, borderRadius: 30, padding: "6px 20px", font: `800 30px ${DISPLAY}` }}>TOTOONG KUWENTO</div>
      {cur >= 0 ? (
        <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: "#111", color: YEL, border: `5px solid ${YEL}`, borderRadius: 14, padding: "12px 26px", font: `800 44px/1.1 ${DISPLAY}`, transform: `scale(${Math.min(1.08, pop(t, list[cur][1], 12))}) rotate(-2deg)` }}>
            <span style={{ color: "#fff" }}>TWIST #{cur + 1} </span>{BEATS[cur]}
          </div>
        </div>
      ) : null}
    </>
  );
};

export const Scene: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  const body = (() => {
    switch (scene.id) {
      case 1: return <S1 t={t} />;
      case 2: return <S2 t={t} />;
      case 3: return <S3 t={t} />;
      case 4: return <S4 t={t} />;
      case 5: return <S5 t={t} />;
      case 6: return <S6 t={t} />;
      case 7: return <S7 t={t} />;
      default: return <S8 t={t} />;
    }
  })();
  return <AbsoluteFill>{body}<Overlay scene={scene} t={t} /></AbsoluteFill>;
};
