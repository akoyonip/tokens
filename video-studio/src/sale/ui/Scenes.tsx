import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { DISPLAY } from "../fonts";
import { EV, lerp, pop, prog, SceneData } from "../util";
import { GRN, INK, Mall, Mia, NAVY, NameCard, RED, SaleTag, Stamp, Sticker, T, Wallet, YEL } from "./kit";

const Navy: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: NAVY }}>{children}</AbsoluteFill>;
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", ...style }}>{children}</svg>
);
const SHELF_TAG = { x: 840, y: 640, s: 0.32 };
const shake = (t: number, at: number, amt = 18) => (t > at ? Math.sin(t * 90) * amt * Math.exp(-(t - at) * 7) : 0);

// 1 ── the stamp that flattens a wallet
const S1: React.FC<{ t: number }> = ({ t }) => {
  const at = EV.s1_stamp;
  const fall = prog(t, 0, at, Easing.in(Easing.quad));
  const sq = prog(t, at, at + 0.1);
  const sx = shake(t, at);
  return (
    <Navy>
      <Svg style={{ transform: `translate(${sx}px, ${sx * 0.6}px)` }}>
        <g transform="translate(540 1120) scale(1.5)"><Wallet squash={sq} fat={1} /></g>
        {t > at ? [0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 5) * Math.PI + Math.PI, k = prog(t, at, at + 0.4), r0 = 260 + k * 120;
          return <line key={i} x1={540 + Math.cos(a) * r0} y1={1100 + Math.sin(a) * r0 * 0.3} x2={540 + Math.cos(a) * (r0 + 70)} y2={1100 + Math.sin(a) * (r0 + 70) * 0.3} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - k} />;
        }) : null}
        <g transform={`translate(540 ${lerp(-300, 880, fall) + (t > at ? Math.sin((t - at) * 30) * 10 * Math.exp(-(t - at) * 10) : 0)}) rotate(${-6 + fall * 4})`}><SaleTag scale={1.35} /></g>
      </Svg>
    </Navy>
  );
};

// 2 ── tag flips into the price card, camera pushes onto the struck price
const PriceCard: React.FC<{ strike: number }> = ({ strike }) => (
  <div style={{ width: 660, background: "#fbf7ee", border: `8px solid ${INK}`, borderRadius: 36, padding: "50px 0 60px", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
    <div style={{ position: "relative", display: "inline-block", font: `800 120px/1 ${DISPLAY}`, color: RED }}>
      ₱1,999
      <div style={{ position: "absolute", left: -10, top: "52%", height: 14, width: `${strike * 104}%`, background: RED, borderRadius: 7, transform: "rotate(-6deg)" }} />
    </div>
    <div style={{ font: `900 230px/1.05 ${DISPLAY}`, color: INK, marginTop: 20 }}>₱999</div>
  </div>
);
const S2: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, EV.s2_flip, EV.s2_flip + 0.35);
  const sx = Math.abs(Math.cos(Math.PI * k));
  const push = prog(t, EV.s2_push, EV.s2_push + 0.8, Easing.inOut(Easing.cubic));
  return (
    <Navy>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300, transform: `scale(${1 + push * 0.55})`, transformOrigin: "540px 640px" }}>
        {k < 0.5 ? (
          <svg width={700} height={460} viewBox="-350 -230 700 460" style={{ transform: `scaleX(${sx})` }}><SaleTag scale={1.35} /></svg>
        ) : (
          <div style={{ transform: `scaleX(${sx})` }}><PriceCard strike={prog(t, EV.s2_flip + 0.35, EV.s2_flip + 0.7)} /></div>
        )}
      </AbsoluteFill>
      <Sticker t={t} at={EV.s2_push + 0.35} text="↑ the number above" rot={-6} style={{ top: 330, left: 120 }} />
    </Navy>
  );
};

// 3 ── the anchor seesaw
const S3: React.FC<{ t: number }> = ({ t }) => {
  const at = EV.s3_seesaw;
  const drop = prog(t, at - 0.35, at, Easing.in(Easing.quad));
  const ang = t < at ? 0 : -16 * Math.min(1.08, pop(t, at, 8));
  const rad = (ang * Math.PI) / 180, cx = 540, cy = 1060, L = 380;
  const end = (s: number): [number, number] => [cx + Math.cos(rad) * L * s, cy + Math.sin(rad) * L * s];
  const [lx, ly] = end(-0.82), [rx, ry] = end(0.82);
  return (
    <Navy>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}>
        <T size={70}>Your brain compares to <span style={{ color: YEL }}>₱1,999</span></T>
        {t >= EV.s3_gray ? <T size={52} color="#8b93a7" style={{ marginTop: 26, opacity: prog(t, EV.s3_gray, EV.s3_gray + 0.3) }}>not: "do I need this?"</T> : null}
      </div>
      <Svg>
        <path d={`M ${cx - 70} ${cy + 140} L ${cx} ${cy + 10} L ${cx + 70} ${cy + 140} Z`} fill="#5b6b8c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
          <rect x={-L} y={-14} width={L * 2} height={28} rx={12} fill="#c9a36b" stroke={INK} strokeWidth={7} />
        </g>
        <g transform={`translate(${rx} ${ry - 14}) rotate(${ang})`}>
          <rect x={-95} y={-120} width={190} height={120} rx={16} fill="#fbf7ee" stroke={INK} strokeWidth={7} />
          <text x={0} y={-42} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={60} fill={INK}>₱999</text>
        </g>
        <g transform={`translate(${t < at ? lx : lx} ${t < at ? lerp(200, ly - 14, drop) : ly - 14}) rotate(${ang})`}>
          <rect x={-150} y={-190} width={300} height={190} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
          <text x={0} y={-70} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={84} fill="#fff">₱1,999</text>
        </g>
      </Svg>
      <Sticker t={t} at={at + 0.3} text="⚓ anchor" size={64} rot={-8} style={{ top: 640, left: 110 }} />
    </Navy>
  );
};

// shared mall scene pieces
const tagOnShelf = (x = SHELF_TAG.x, y = SHELF_TAG.y, s = SHELF_TAG.s, r = 12) => <g transform={`translate(${x} ${y}) rotate(${r})`}><SaleTag scale={s} /></g>;

// 4 ── Mia walks in for socks
const S4: React.FC<{ t: number }> = ({ t }) => {
  const w = prog(t, 0, 1.5, Easing.out(Easing.quad));
  const walking = t < 1.5;
  const k = prog(t, EV.s4_tag - 0.35, EV.s4_tag + 0.3, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Mall>
        <g transform={`translate(${lerp(-160, 360, w)} 1300)`}><Mia walk={walking ? t * 9 : null} face="neutral" holding="list" /></g>
        {t > EV.s4_tag - 0.35 ? tagOnShelf(lerp(540, SHELF_TAG.x, k), lerp(330, SHELF_TAG.y, k), lerp(0.75, SHELF_TAG.s, k), lerp(-8, 12, k)) : null}
      </Mall>
      <NameCard t={t} at={EV.s4_card} name="MIA" sub="went out for socks" style={{ left: 60, top: 600 }} />
    </AbsoluteFill>
  );
};

// 5 ── the countdown
const S5: React.FC<{ t: number }> = ({ t }) => {
  const at = EV.s5_timer;
  const secs = 10799 - Math.max(0, Math.floor((t - at) * 6));
  const hh = String(Math.floor(secs / 3600)).padStart(2, "0"), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const tempted = t >= EV.s5_eyes;
  return (
    <AbsoluteFill>
      <Mall>
        <g transform={`translate(${360 + (tempted ? Math.sin(t * 40) * 3 : 0)} 1300)`}><Mia face={tempted ? "tempted" : "neutral"} holding="list" /></g>
        {tagOnShelf()}
      </Mall>
      {t >= at ? (
        <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${Math.min(1.1, pop(t, at, 12))})` }}>
          <div style={{ background: RED, border: `8px solid ${INK}`, borderRadius: 30, padding: "18px 40px", textAlign: "center", boxShadow: "0 12px 0 rgba(0,0,0,.35)" }}>
            <div style={{ font: `800 40px/1 ${DISPLAY}`, color: "#fff", letterSpacing: 4 }}>ENDS IN</div>
            <div style={{ font: `900 120px/1.05 ${DISPLAY}`, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{hh}:{mm}:{ss}</div>
          </div>
        </div>
      ) : null}
      {t >= at + 0.4 ? (
        <div style={{ position: "absolute", top: 470, left: 40, width: 220, transform: `rotate(-4deg) scale(${Math.min(1, pop(t, at + 0.4, 12))})`, borderRadius: 20, overflow: "hidden", border: `6px solid ${INK}`, background: "#fbf7ee" }}>
          <div style={{ background: RED, height: 60, position: "relative" }}>{[50, 150].map((x) => <div key={x} style={{ position: "absolute", left: x, top: -12, width: 22, height: 22, borderRadius: 11, background: "#888", border: `4px solid ${INK}` }} />)}</div>
          <div style={{ font: `900 54px/1.1 ${DISPLAY}`, color: INK, textAlign: "center", padding: "18px 0" }}>LAST<br />DAY</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 6 ── the free-shipping bar
const S6: React.FC<{ t: number }> = ({ t }) => {
  const added = t >= EV.s6_add;
  const fill = lerp(0.33, 1, prog(t, EV.s6_fill, EV.s6_fill + 0.5));
  const fee = t >= EV.s6_fee;
  const row = (l: string, r: string, extra?: React.CSSProperties) => (
    <div style={{ display: "flex", justifyContent: "space-between", font: `700 40px/1 ${DISPLAY}`, color: INK, padding: "22px 0", borderBottom: "3px solid #e7e2d6", ...extra }}><span>{l}</span><span>{r}</span></div>
  );
  return (
    <Navy>
      <div style={{ position: "absolute", left: 250, top: 240, width: 580, height: 1000, borderRadius: 70, background: "#11151d", border: `10px solid ${INK}`, boxShadow: "0 30px 80px rgba(0,0,0,.6)", padding: 26 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 48, background: "#fbf7ee", padding: "50px 40px", overflow: "hidden" }}>
          <div style={{ font: `900 56px/1 ${DISPLAY}`, color: INK, marginBottom: 20 }}>Cart</div>
          {row("Socks", "₱149")}
          {added ? row("Organizer", "₱300", { transform: `translateX(${(1 - Math.min(1, pop(t, EV.s6_add, 12))) * 500}px)` }) : null}
          <div style={{ margin: "34px 0 10px", font: `700 32px/1.2 ${DISPLAY}`, color: fill >= 1 ? "#1f9d55" : "#555" }}>{fill >= 1 ? "FREE shipping unlocked!" : "Add ₱300 more for FREE shipping"}</div>
          <div style={{ height: 34, borderRadius: 17, background: "#e2ddd0", overflow: "hidden", border: `4px solid ${INK}` }}><div style={{ width: `${fill * 100}%`, height: "100%", background: fill >= 1 ? GRN : YEL }} /></div>
          {row("Shipping", fee ? "₱0" : "₱99", { marginTop: 30, color: fee ? "#1f9d55" : INK })}
          {row("Total", added ? (fee ? "₱449" : "₱548") : "₱248", { font: `900 48px/1 ${DISPLAY}`, borderBottom: "none" })}
        </div>
      </div>
      <Sticker t={t} at={EV.s6_sticker} text={'paid ₱201 to "save" ₱99'} size={52} rot={-5} style={{ top: 140, left: 80 }} />
    </Navy>
  );
};

// 7 ── the decoy size
const Cup: React.FC<{ x: number; s: number; price: string; label: string; t: number; at: number; dim: number }> = ({ x, s, price, label, t, at, dim }) => {
  const k = Math.min(1.08, pop(t, at, 11));
  return (
    <g transform={`translate(${x} 1080) scale(${s * k})`} opacity={1 - dim * 0.6}>
      <line x1={20} y1={-420} x2={50} y2={-520} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M -120 -380 L 120 -380 L 95 0 L -95 0 Z" fill="#f4ead8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -112 -260 L 112 -260 L 95 0 L -95 0 Z" fill="#c08a5b" />
      {[-60, -20, 25, 60, -40, 5, 45].map((px, i) => <circle key={i} cx={px} cy={-40 - (i % 3) * 30} r={14} fill="#3a2418" />)}
      <path d="M -120 -380 L 120 -380 L 95 0 L -95 0 Z" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -135 -380 Q 0 -470 135 -380 Z" fill="#fff" stroke={INK} strokeWidth={8} />
      <text x={0} y={90} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={70} fill="#fff">{price}</text>
      <text x={0} y={150} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={42} fill="#9aa4ba">{label}</text>
    </g>
  );
};
const S7: React.FC<{ t: number }> = ({ t }) => {
  const sp = prog(t, EV.s7_spot, EV.s7_spot + 0.25);
  const [a, b, c] = EV.s7_cups;
  return (
    <Navy>
      <Svg>
        <defs><radialGradient id="spot" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
        {sp > 0 ? <path d="M 820 0 L 1000 0 L 1080 1200 L 560 1200 Z" fill="url(#spot)" opacity={sp} /> : null}
        <Cup x={210} s={0.62} price="₱99" label="REGULAR" t={t} at={a} dim={sp} />
        <Cup x={500} s={0.8} price="₱139" label="LARGE" t={t} at={b} dim={sp} />
        <Cup x={820} s={0.95} price="₱149" label="JUMBO" t={t} at={c} dim={0} />
      </Svg>
      <Sticker t={t} at={EV.s7_decoy} text="decoy" size={76} rot={-10} style={{ top: 560, left: 410 }} />
      {sp > 0 ? <Sticker t={t} at={EV.s7_spot + 0.2} text="+₱10 = steal?" size={50} rot={6} style={{ top: 340, left: 600 }} /> : null}
    </Navy>
  );
};

// 8–9 ── the receipt
const ITEMS: [string, string][] = [["Socks", "₱149"], ["Organizer", "₱300"], ["Jumbo milk tea", "₱149"], ["Jacket −50%", "₱999"], ["Sneakers SALE", "₱1,263"]];
const Receipt: React.FC<{ shown: number; saved: boolean; t: number; circle: number }> = ({ shown, saved, t, circle }) => {
  const H = 960;
  return (
    <div style={{ position: "absolute", left: 190, top: 250, width: 700, height: H * shown, overflow: "hidden" }}>
      <div style={{ position: "absolute", bottom: 0, width: 700, height: H, background: "#fbf7ee", borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, padding: "40px 50px", font: `700 40px/1 ${DISPLAY}`, color: INK }}>
        <div style={{ textAlign: "center", font: `900 52px/1 ${DISPLAY}`, letterSpacing: 6, marginBottom: 30 }}>RECEIPT</div>
        {ITEMS.map(([l, r], i) => (
          <div key={l} style={{ position: "relative", display: "flex", justifyContent: "space-between", padding: "18px 0", borderBottom: "3px dashed #cfc8b8" }}>
            <span>{l}</span><span>{r}</span>
            {i === 0 && circle > 0 ? (
              <svg width={660} height={110} style={{ position: "absolute", left: -40, top: -18 }} viewBox="0 0 660 110">
                <ellipse cx={330} cy={55} rx={310} ry={46} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray={1500} strokeDashoffset={1500 * (1 - circle)} transform="rotate(-2 330 55)" />
              </svg>
            ) : null}
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "26px 0", font: `900 52px/1 ${DISPLAY}` }}><span>TOTAL</span><span>₱2,860</span></div>
        {saved ? <div style={{ textAlign: "center", marginTop: 10, font: `900 76px/1.05 ${DISPLAY}`, color: "#1f9d55", transform: `scale(${Math.min(1.1, pop(t, 0, 12))})` }}>YOU SAVED<br />₱1,240</div> : null}
      </div>
    </div>
  );
};
const S8: React.FC<{ t: number }> = ({ t }) => (
  <Navy>
    <div style={{ position: "absolute", left: 150, top: 220, width: 780, height: 50, borderRadius: 25, background: "#2a3346", border: `6px solid ${INK}` }} />
    <Receipt shown={prog(t, EV.s8_print, EV.s8_saved, Easing.inOut(Easing.quad))} saved={t >= EV.s8_saved} t={t - EV.s8_saved} circle={0} />
    <Svg><g transform="translate(930 1330) scale(0.55)"><Mia face={t >= EV.s8_saved ? "smile" : "neutral"} holding="none" /></g></Svg>
  </Navy>
);
const S9: React.FC<{ t: number }> = ({ t }) => {
  const def = prog(t, EV.s9_deflate, EV.s9_deflate + 1.0);
  return (
    <Navy>
      <div style={{ position: "absolute", left: 150, top: 220, width: 780, height: 50, borderRadius: 25, background: "#2a3346", border: `6px solid ${INK}` }} />
      <Receipt shown={1} saved t={10} circle={prog(t, EV.s9_circle, EV.s9_circle + 0.5)} />
      <Stamp t={t} at={EV.s9_stamp} text="you spent ₱2,860" size={78} rot={-12} style={{ top: 580, left: 90 }} />
      <Svg>
        <g transform="translate(930 1330) scale(0.55)"><Mia face={t >= EV.s9_stamp ? "shock" : "smile"} holding="none" /></g>
        {t >= EV.s9_deflate - 0.3 ? <g transform={`translate(200 1330) scale(${0.8 * Math.min(1, pop(t, EV.s9_deflate - 0.3, 12))})`}><Wallet fat={1 - def} squash={def * 0.5} /></g> : null}
      </Svg>
      <div style={{ position: "absolute", top: 1225, width: "100%", textAlign: "center", font: `700 28px ${DISPLAY}`, color: "#7d869b" }}>Example amounts · illustrative</div>
    </Navy>
  );
};

// 10 ── three rules
const S10: React.FC<{ t: number }> = ({ t }) => (
  <Navy>
    <div style={{ position: "absolute", top: 330, left: 80, right: 80 }}>
      {["List first", "Would I buy it at full price?", "Wait 24 hours"].map((r, i) => {
        const at = EV.s10_rules[i];
        if (t < at) return null;
        const k = Math.min(1, pop(t, at, 13));
        return (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 36, marginBottom: 80, transform: `translateX(${(1 - k) * -120}px)`, opacity: Math.min(1, (t - at) * 8) }}>
            <div style={{ flex: "0 0 150px", height: 150, borderRadius: 75, background: YEL, border: `8px solid ${INK}`, font: `900 96px/150px ${DISPLAY}`, textAlign: "center", color: INK }}>{i + 1}</div>
            <T size={i === 1 ? 70 : 84}>{r}</T>
          </div>
        );
      })}
    </div>
  </Navy>
);

// 11 ── the tag goes in the bin
const S11: React.FC<{ t: number }> = ({ t }) => {
  const reach = prog(t, EV.s11_peel - 0.3, EV.s11_peel);
  const fly = prog(t, EV.s11_peel, EV.s11_bin, Easing.inOut(Easing.quad));
  const out = prog(t, EV.s11_exit, EV.s11_exit + 1.8, Easing.in(Easing.quad));
  const tx = lerp(SHELF_TAG.x, 170, fly), ty = lerp(SHELF_TAG.y, 1080, fly) - Math.sin(fly * Math.PI) * 260;
  const txt = t >= EV.s11_text;
  return (
    <AbsoluteFill>
      <Mall>
        <g transform="translate(170 1270)">
          <path d="M -90 -190 L 90 -190 L 72 0 L -72 0 Z" fill="#7d8796" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-104} y={-214} width={208} height={30} rx={10} fill="#99a3b2" stroke={INK} strokeWidth={7} />
        </g>
        {t < EV.s11_bin ? <g transform={`translate(${tx} ${ty}) rotate(${12 + fly * 300})`}><SaleTag scale={lerp(SHELF_TAG.s, 0.18, fly)} /></g> : null}
        <g transform={`translate(${lerp(560, 1300, out)} 1300)`}><Mia face={t >= EV.s11_bin ? "smile" : "neutral"} holding={t >= EV.s11_bin ? "socks" : "none"} armUp={t < EV.s11_bin ? reach * (1 - fly) : 0} walk={out > 0 ? t * 9 : null} /></g>
      </Mall>
      {txt ? (
        <div style={{ position: "absolute", top: 260, left: 60, right: 60, textAlign: "center", opacity: prog(t, EV.s11_text, EV.s11_text + 0.25), transform: `translateY(${(1 - prog(t, EV.s11_text, EV.s11_text + 0.35, Easing.out(Easing.cubic))) * 30}px)` }}>
          <T size={74} style={{ background: "#0b1220", border: "4px solid #22324f", borderRadius: 30, padding: "26px 30px" }}>The best discount is the thing you <span style={{ color: YEL }}>never bought.</span></T>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{ scene: SceneData; t: number }> = ({ scene, t }) => {
  switch (scene.id) {
    case 1: return <S1 t={t} />;
    case 2: return <S2 t={t} />;
    case 3: return <S3 t={t} />;
    case 4: return <S4 t={t} />;
    case 5: return <S5 t={t} />;
    case 6: return <S6 t={t} />;
    case 7: return <S7 t={t} />;
    case 8: return <S8 t={t} />;
    case 9: return <S9 t={t} />;
    case 10: return <S10 t={t} />;
    default: return <S11 t={t} />;
  }
};
void interpolate;
