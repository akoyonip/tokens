// "Ang Kampana" — every scene. opts.beats = local start time of each narration sentence.
import { el, pen, shape, blot, f, type Vec } from '../../lib/ink.ts';
import { smooth, ease, clamp, seeded, wobble, pendulum } from '../../lib/motion.ts';
import { SP, W, H, rect, tp, text, stamp, glowAt, awning, type SceneMaker } from '../commuter/kit.ts';
import { person, type Person } from '../commuter/person.ts';
import { bubble, heads } from '../presidente/props.ts';

const beatsOf = (opts: Record<string, unknown> | undefined, n: number, dur: number) => {
  const b = (opts?.beats as number[]) ?? [];
  return Array.from({ length: n }, (_, i) => b[i] ?? (dur * i) / n);
};
const pop = (t: number, at: number, len = 99) => smooth(at, at + 0.18, t) * (1 - smooth(at + len, at + len + 0.25, t));
const KID = 1.9, ADULT = 2.3;
const BRASS = '#d4a63c';
const ISKO = { shirt: '#f4ecd8', pants: '#3b3b3b', hair: 'short' as const };

/** A little brass bell. crack ∈ [0,1] splits it open; clapper shows the tongue (everyone's but Isko's). */
export function bell(parent: Element, clapper = true) {
  const g = el('g', {}, parent);
  const cord = pen(g, SP);
  const halves = [el('g', {}, g), el('g', {}, g)];
  const inside = blot(halves[0]); inside.setAttribute('fill', '#3a2a14');
  const tongue = clapper ? blot(g) : null;
  tp(halves[0], BRASS).setAttribute('d', 'M0 -22 Q-14 -22 -15 -2 L-18 12 L0 12Z');
  tp(halves[1], BRASS).setAttribute('d', 'M0 -22 Q14 -22 15 -2 L18 12 L0 12Z');
  pen(halves[0], SP * 0.6).setAttribute('d', 'M-14 4 L0 4 M-8 -18 Q-11 -8 -11 2');
  pen(halves[1], SP * 0.6).setAttribute('d', 'M0 4 L14 4');
  blot(g).setAttribute('d', 'M-3 -26 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0');
  return {
    g,
    set(x: number, y: number, s: number, ang: number, crack = 0, open = 0) {
      g.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(${f(ang)} 0 -26)`);
      cord.setAttribute('d', crack > 0 ? '' : 'M0 -26 L0 -60');
      halves[0].setAttribute('transform', `translate(${f(-crack * 16)} ${f(crack * 4)}) rotate(${f(-crack * 25)} 0 12)`);
      halves[1].setAttribute('transform', `translate(${f(crack * 16)} ${f(crack * 4)}) rotate(${f(crack * 25)} 0 12)`);
      inside.setAttribute('d', open > 0 ? 'M0 -18 Q-11 -18 -12 0 L-14 10 L14 10 L12 0 Q11 -18 0 -18Z' : '');
      tongue?.setAttribute('d', `M${f(Math.sin(ang * 0.1) * 3)} 0 a3 4 0 1 0 0.1 0 M0 -20 L${f(Math.sin(ang * 0.1) * 3)} 4`);
    },
  };
}
/** Bell hanging on a person's chest: figure-space (42, 50). */
const chest = (p: Person, y: number, sc: number): Vec => [p.x + p.dir * (42 - 40) * sc, y + (52 - 120) * sc];
const ringAng = (t: number, at: number, dur = 0.9) => (t > at && t < at + dur ? Math.sin((t - at) * 40) * 28 * (1 - (t - at) / dur) : 0);

function plaza(ink: Element, BASE: number) {
  // church facade with a bell tower
  shape(ink, SP).setAttribute('d', 'M300 BASEL300 330 L360 260 L420 330 L420 BASEZ'.replace(/BASE/g, String(BASE)));
  shape(ink, SP).setAttribute('d', `M330 260 L330 150 L390 150 L390 260`);
  shape(ink, SP).setAttribute('d', 'M322 150 L360 100 L398 150Z');
  pen(ink, SP).setAttribute('d', 'M360 100 L360 76 M352 86 L368 86');
  shape(ink, SP).setAttribute('d', 'M345 245 L345 195 Q360 178 375 195 L375 245Z');
  shape(ink, SP).setAttribute('d', `M340 ${BASE} L340 ${BASE - 90} Q360 ${BASE - 118} 380 ${BASE - 90} L380 ${BASE}Z`);
  const big = bell(ink, true); big.set(360, 232, 0.9, 0);
  shape(ink, SP).setAttribute('d', rect(-10, BASE, W + 10, H + 10));
  pen(ink, SP * 0.4).setAttribute('d', Array.from({ length: 10 }, (_, i) => `M${i * 60} ${BASE} l-30 ${H - BASE}`).join(' '));
  return big;
}

// 1 ── hook: a baby, a bell on a ribbon, the rule
export const hook: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 4, dur);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  // crib
  shape(ink, SP).setAttribute('d', rect(80, 640, 460, 660));
  pen(ink, SP).setAttribute('d', Array.from({ length: 11 }, (_, i) => `M${90 + i * 36} 560 L${90 + i * 36} 640`).join(' ') + ' M80 560 L460 560');
  tp(ink, '#c7d9e8').setAttribute('d', 'M140 640 Q150 590 230 586 L380 590 Q420 600 420 640Z');
  el('ellipse', { cx: 230, cy: 560, rx: 46, ry: 40, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP * 1.4 }, ink);
  pen(ink, SP).setAttribute('d', 'M206 548 q6 -4 12 0 M242 548 q6 -4 12 0 M222 574 q8 6 16 0 M218 522 q12 -16 26 -4');
  const ribbon = pen(ink, SP * 1.2); ribbon.setAttribute('stroke', '#b3412d');
  const B = bell(ink, true), sw = pendulum(9, 1.2);
  const kring = stamp(top, 340, 520, 'KRING!', 34, '#b3412d', 10);
  const s1 = stamp(top, 250, 700, 'WALANG MAKAKATAKAS', 22, '#2f4d6e', -3);
  return {
    dur, zoom: [1.6, 250, 600], sky: false, tau: () => 0.5, clock: () => '',
    draw(t, dt) {
      const zoom = 1 + 0.5 * ease(clamp((t - 0.5) / 2.5, 0, 1));
      const a = sw.step(Math.sin(t * 0.8) * 0.3, dt) * 20 + ringAng(t, b[1] + 1.6, 1.4);
      B.set(262, 612, 1.1, a); void zoom;
      ribbon.setAttribute('d', 'M206 592 Q236 600 262 586');
      kring.setAttribute('opacity', f(pop(t, b[1] + 1.6, 1.2)));
      s1.setAttribute('opacity', f(smooth(b[2], b[2] + 0.2, t)));
    },
  };
};

// 2 ── the town: three liars, three bells
export const town: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 4, dur);
  const BASE = 800;
  plaza(ink, BASE);
  const spec = [{ shirt: '#7a9a4e', hair: 'short' as const, kid: true }, { shirt: '#5d7fa3', hair: 'cap' as const }, { shirt: '#f4ecd8', hair: 'bun' as const, skirt: true, pants: '#2f4d6e', kid: true }];
  const ppl: Person[] = spec.map((s, i) => { const p = person(ink, { pants: '#3b3b3b', ...s }); p.x = 80 + i * 160; return p; });
  const bells = ppl.map(() => bell(ink, true));
  const bubs = [bubble(top, 140, 430, 'Busog pa ako, Nay.', 24, -40), bubble(top, 270, 380, 'Nasa biyahe na ako!', 24, 0), bubble(top, 380, 430, 'Kinain po ng aso...', 24, 40)];
  const krings = [stamp(top, 110, 520, 'KRING!', 40, '#b3412d', -8), stamp(top, 260, 470, 'KRING!', 40, '#b3412d', 6), stamp(top, 420, 520, 'KRING! KRING! KRING!', 30, '#b3412d', -6)];
  const phone = blot(ink);
  return {
    dur, zoom: [1.25, 270, 800], sky: true, tau: () => 0.45, clock: () => '',
    draw(t, dt, P) {
      ppl.forEach((p, i) => {
        const sc = spec[i].kid ? KID : ADULT, at = b[i] + 0.9, ring = (i === 2 ? ringAng(t, at, 0.7) + ringAng(t, at + 0.7, 0.7) + ringAng(t, at + 1.4, 0.7) : ringAng(t, at));
        p.draw({ y: BASE, scale: sc, P, dt, go: 0, t, near: i === 1 ? { mode: 'reach', to: [48, 30] } : undefined, lean: ring ? Math.sin(t * 30) * 2 : 0 });
        const c = chest(p, BASE, sc); bells[i].set(c[0], c[1] + 10, sc * 0.32, ring);
        bubs[i].setAttribute('opacity', f(pop(t, b[i] - 0.1, (b[i + 1] ?? dur) - b[i] - 0.1)));
        krings[i].setAttribute('opacity', f(pop(t, at, i === 2 ? 2.0 : 0.9)));
      });
      const p1 = ppl[1]; phone.setAttribute('d', `M${f(p1.x + 14)} ${f(BASE - 216)} l6 0 l0 14 l-6 0Z`);
    },
  };
};

// 3 ── young Isko: two lies, no sound
export const isko: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 5, dur);
  const BASE = 800, R = seeded(3);
  // mango tree + neighbour's fence
  shape(ink, SP).setAttribute('d', `M370 ${BASE} L380 520 L400 520 L410 ${BASE}Z`);
  tp(ink, '#5f8a4a').setAttribute('d', 'M250 540 Q240 380 390 360 Q540 380 520 540 Q390 590 250 540Z');
  const mangoes = Array.from({ length: 7 }, () => { const m = tp(ink, '#e0b13c'); const x = R(280, 500), y = R(420, 540); m.setAttribute('d', `M${f(x)} ${f(y)} a7 10 0 1 0 0.1 0Z`); return m; });
  void mangoes;
  pen(ink, SP).setAttribute('d', `M0 ${BASE - 100} L${W} ${BASE - 100} M0 ${BASE - 70} L${W} ${BASE - 70} ` + Array.from({ length: 12 }, (_, i) => `M${i * 48} ${BASE - 110} L${i * 48} ${BASE}`).join(' '));
  shape(ink, SP).setAttribute('d', rect(-10, BASE, W + 10, H + 10));
  const kid = person(ink, { ...ISKO, kid: true }); kid.x = 160;
  const nb = person(ink, { shirt: '#9a6a8a', hair: 'bun', skirt: true, pants: '#5a4a6a' }); nb.x = 400; nb.dir = -1;
  const B = bell(ink, false);
  const mango = tp(ink, '#e0b13c');
  const peel = pen(ink, SP); peel.setAttribute('stroke', '#e0b13c');
  const bubs = [bubble(top, 190, 450, 'Hindi po ako ang kumuha!', 24, -30), bubble(top, 190, 450, 'Nag-aral po ako buong gabi.', 24, -30)];
  const quiet = [stamp(top, 150, 560, '. . .', 44, 'currentColor', 0), stamp(top, 150, 560, '. . .', 44, 'currentColor', 0)];
  const huh = stamp(top, 420, 430, '?!', 50, '#b3412d', 8);
  return {
    dur, zoom: [1.2, 270, 800], sky: true, tau: () => 0.42, clock: () => '',
    draw(t, dt, P) {
      const hide = smooth(b[1] - 0.4, b[1], t);
      kid.draw({ y: BASE, scale: KID, P, dt, go: 0, t, near: { mode: 'reach', to: [34 - hide * 8, 82] }, far: { mode: 'reach', to: [30, 84] } });
      const hx = kid.x + (34 - hide * 8 - 40) * KID, hy = BASE + (82 - 120) * KID;
      mango.setAttribute('d', `M${f(hx)} ${f(hy)} a9 12 0 1 0 0.1 0Z`);
      peel.setAttribute('d', `M${f(kid.x + 20)} ${f(BASE + 4)} q6 -6 12 0 q4 6 10 0`);
      nb.draw({ y: BASE, scale: ADULT, P, dt, go: 0, t, near: { mode: 'reach', to: [50, 60] }, far: { mode: 'reach', to: [38, 60] } });
      const c = chest(kid, BASE, KID); B.set(c[0], c[1] + 10, KID * 0.32, 0);
      bubs[0].setAttribute('opacity', f(pop(t, b[1] - 0.1, b[2] - b[1] + 0.6)));
      bubs[1].setAttribute('opacity', f(pop(t, b[3] - 0.1, 9)));
      quiet[0].setAttribute('opacity', f(pop(t, b[2], b[3] - b[2] - 0.2)));
      quiet[1].setAttribute('opacity', f(pop(t, b[4], 9)));
      huh.setAttribute('opacity', f(pop(t, b[2] + 0.4, 9)));
    },
  };
};

// 4 ── fame: carried by the crowd; titles stack up as he grows
export const fame: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 5, dur);
  const BASE = 800;
  plaza(ink, BASE);
  pen(ink, SP).setAttribute('d', 'M-10 300 Q270 330 550 300');
  tp(ink, '#f4ecd8').setAttribute('d', 'M40 312 L500 312 L500 392 L40 392Z');
  text(ink, 270, 344, 'ANG PINAKATAPAT', 28, { 'font-weight': 700, fill: '#b3412d' });
  text(ink, 270, 378, 'NA TAO SA MUNDO', 24, { 'font-weight': 700, fill: '#2f4d6e' });
  const crowd = heads(ink, 7, 0, 540, BASE + 20, 20, 7);
  const isk = person(ink, { ...ISKO }); isk.x = 270;
  const sash = tp(ink, '#b3412d');
  const B = bell(ink, false);
  const titles = [stamp(top, W / 2, 470, 'INGAT-YAMAN', 40, '#2f6ea8', -5), stamp(top, W / 2, 470, 'KAPITAN', 48, '#2f8a55', 4), stamp(top, W / 2, 470, 'MAYOR', 64, '#b3412d', -6)];
  const confetti = Array.from({ length: 24 }, (_, i) => ({ x: (i * 97) % 540, y: (i * 53) % 400 - 300, n: tp(top, ['#c94f3a', '#e0b13c', '#2f6ea8'][i % 3], 0) }));
  return {
    dur, sky: true, tau: () => 0.5, clock: () => '',
    draw(t, dt, P) {
      const grow = ease(clamp((t - 0.2) / Math.max(1, b[1] - 0.4), 0, 1));
      const sc = KID + (ADULT - KID) * grow;
      const lift = 140 + Math.abs(Math.sin(t * 3)) * 18;
      isk.draw({ y: BASE + 40 - lift, scale: sc, P, dt, go: 0, t, near: { mode: 'reach', to: [56, 12] }, far: { mode: 'reach', to: [30, 14] } });
      const c = chest(isk, BASE + 40 - lift, sc); B.set(c[0], c[1] + 10, sc * 0.32, Math.sin(t * 3) * 8);
      const mayor = smooth(b[4], b[4] + 0.3, t);
      sash.setAttribute('d', mayor > 0.01 ? `M${f(isk.x - 8 * sc)} ${f(c[1] - 16 * sc)} L${f(isk.x - 4 * sc)} ${f(c[1] - 18 * sc)} L${f(isk.x + 8 * sc)} ${f(c[1] + 12 * sc)} L${f(isk.x + 4 * sc)} ${f(c[1] + 14 * sc)}Z` : '');
      sash.setAttribute('opacity', f(mayor));
      crowd.forEach((h, i) => h.setAttribute('transform', `translate(0 ${f(-Math.abs(Math.sin(t * 4 + i)) * 10)})`));
      titles.forEach((s, i) => { s.setAttribute('opacity', f(pop(t, b[2 + i], i < 2 ? b[3 + i] - b[2 + i] - 0.15 : 9))); });
      confetti.forEach((c2, i) => { const y = ((c2.y + t * 90) % 1000 + 1000) % 1000 - 60; c2.n.setAttribute('d', `M${f(c2.x + wobble(t + i) * 8)} ${f(y)} l6 2 l-2 6 l-6 -2Z`); });
    },
  };
};

// stage used by promise / fall / ending
function stageSet(ink: Element, BASE: number) {
  tp(ink, '#2f4d6e').setAttribute('d', rect(30, 200, 510, 330));
  text(ink, 270, 256, 'MAYOR ISKO', 40, { fill: '#f4ecd8', 'font-weight': 700, 'letter-spacing': 3 });
  text(ink, 270, 304, '“Tapat. Palagi.”', 26, { fill: '#e0b13c', 'font-style': 'italic' });
  pen(ink, SP).setAttribute('d', 'M40 200 L40 560 M500 200 L500 560');
  tp(ink, '#a8784e').setAttribute('d', rect(20, BASE - 40, 520, BASE));
  tp(ink, '#7a5236').setAttribute('d', `M230 ${BASE - 40} L240 ${BASE - 150} L320 ${BASE - 150} L330 ${BASE - 40}Z`);
  pen(ink, SP * 1.2).setAttribute('d', `M300 ${BASE - 150} L306 ${BASE - 190}`);
  blot(ink).setAttribute('d', `M302 ${BASE - 196} a5 8 0 1 0 10 0 a5 8 0 1 0 -10 0`);
  shape(ink, SP).setAttribute('d', rect(-10, BASE, W + 10, H + 10));
}

// 5 ── the promise
export const promise: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 5, dur);
  const BASE = 720;
  stageSet(ink, BASE);
  const isk = person(ink, { ...ISKO, shirt: '#f4ecd8' }); isk.x = 250;
  const B = bell(ink, false);
  const crowd = heads(ink, 9, 0, 540, BASE + 90, 18, 2);
  const bubs = [bubble(top, 260, 420, 'Wala akong nanakaw!', 28, 0), bubble(top, 260, 420, 'Pondo, nasa tamang lugar!', 26, 0)];
  const quiet = [stamp(top, 400, 560, '. . .', 44, 'currentColor', 0), stamp(top, 400, 560, '. . .', 44, 'currentColor', 0)];
  const clap = stamp(top, W / 2, 600, 'PALAKPAKAN!', 40, '#2f8a55', -4);
  return {
    dur, zoom: [1.3, 270, 640], sky: true, tau: () => 0.62, clock: () => '',
    draw(t, dt, P) {
      const fist = Math.sin(t * 5) * 4;
      isk.draw({ y: BASE - 40, scale: ADULT * 0.85, P, dt, go: 0, t, near: { mode: 'reach', to: [56, 10 + fist] } });
      const c = chest(isk, BASE - 40, ADULT * 0.85); B.set(c[0], c[1] + 10, ADULT * 0.85 * 0.32, 0);
      crowd.forEach((h, i) => h.setAttribute('transform', `translate(0 ${f(t > b[2] ? -Math.abs(Math.sin(t * 6 + i)) * 10 : 0)})`));
      bubs[0].setAttribute('opacity', f(pop(t, b[0], b[1] - b[0] + 0.5))); bubs[1].setAttribute('opacity', f(pop(t, b[3], 9)));
      quiet[0].setAttribute('opacity', f(pop(t, b[1], b[2] - b[1]))); quiet[1].setAttribute('opacity', f(pop(t, b[4], 9)));
      clap.setAttribute('opacity', f(pop(t, b[2], b[3] - b[2])));
    },
  };
};

// 6 ── something's off: potholes, a fallen bridge, a mansion with a helipad
export const strange: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 4, dur);
  // hill + mansion + helicopter
  tp(ink, '#a9c08a').setAttribute('d', 'M-10 420 Q200 180 560 330 L560 520 L-10 520Z');
  const mansion = el('g', { opacity: 0 }, ink);
  shape(mansion, SP).setAttribute('d', rect(250, 220, 430, 300)); shape(mansion, SP).setAttribute('d', 'M240 222 L340 176 L440 222Z');
  for (let i = 0; i < 5; i++) shape(mansion, SP * 0.8).setAttribute('d', rect(264 + i * 34, 240, 284 + i * 34, 270));
  tp(mansion, '#e0b13c').setAttribute('d', rect(300, 260, 380, 300));
  el('ellipse', { cx: 470, cy: 300, rx: 40, ry: 10, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP }, mansion);
  text(mansion, 470, 305, 'H', 14, { 'font-weight': 700 });
  const heli = el('g', {}, mansion);
  tp(heli, '#2f2f35').setAttribute('d', 'M-18 0 Q-18 -14 0 -14 Q16 -14 18 0Z M18 -6 L44 -8 L44 -4 L18 -2Z');
  const rotor = pen(heli, SP * 1.2);
  // river + bridge (falls at beat 2)
  tp(ink, '#8fb7d6').setAttribute('d', 'M-10 560 Q270 540 560 570 L560 640 Q270 610 -10 630Z');
  const bridgeL = tp(ink, '#a8784e'), bridgeR = tp(ink, '#a8784e');
  // road with potholes (beat 1)
  shape(ink, SP).setAttribute('d', rect(-10, 660, W + 10, H + 10));
  const holes = [90, 240, 380, 470].map((x, i) => { const n = el('ellipse', { cx: x, cy: 760 + (i % 2) * 70, rx: 34, ry: 10, fill: '#3a3a3a', opacity: 0 }, ink); return n; });
  const jeep = el('g', {}, ink);
  tp(jeep, '#c94f3a').setAttribute('d', 'M0 -14 L0 -60 L80 -60 L100 -36 L120 -34 L120 -14Z');
  shape(jeep, SP).setAttribute('d', rect(10, -54, 70, -36));
  [24, 96].forEach((wx) => el('circle', { cx: wx, cy: -10, r: 11, fill: '#26262a', stroke: 'currentColor', 'stroke-width': SP }, jeep));
  const stamps = [stamp(top, 150, 900, 'BUTAS!', 40, '#b3412d', -6), stamp(top, 400, 520, 'GUMUHO!', 40, '#b3412d', 6), stamp(top, 330, 150, 'HELIPAD?!', 40, '#b3412d', -4)];
  return {
    dur, sky: true, tau: () => 0.55, clock: () => '',
    draw(t) {
      holes.forEach((h, i) => h.setAttribute('opacity', f(smooth(b[1] + i * 0.15, b[1] + i * 0.15 + 0.2, t))));
      const jx = -140 + t * 70, bump = holes.some((h) => Math.abs(Number(h.getAttribute('cx')) - (jx + 60)) < 40 && Number(h.getAttribute('opacity')) > 0.5) ? Math.sin(t * 40) * 6 : 0;
      jeep.setAttribute('transform', `translate(${f(jx)} ${f(800 + bump)})`);
      const fall = ease(clamp((t - b[2]) / 0.8, 0, 1));
      bridgeL.setAttribute('d', `M60 560 L270 560 L270 572 L60 572Z`); bridgeL.setAttribute('transform', `rotate(${f(fall * 28)} 60 566)`);
      bridgeR.setAttribute('d', `M270 560 L480 560 L480 572 L270 572Z`); bridgeR.setAttribute('transform', `rotate(${f(-fall * 24)} 480 566)`);
      mansion.setAttribute('opacity', f(smooth(b[3] - 0.2, b[3] + 0.3, t)));
      const hy = 290 - 40 * smooth(b[3] + 1.0, b[3] + 2.5, t);
      heli.setAttribute('transform', `translate(470 ${f(hy)})`);
      const r = Math.cos(t * 30) * 34; rotor.setAttribute('d', `M${f(-r)} -18 L${f(r)} -18 M0 -14 L0 -18`);
      stamps.forEach((s, i) => s.setAttribute('opacity', f(pop(t, b[1 + i] + 0.2, i < 2 ? b[2 + i] - b[1 + i] - 0.3 : 9))));
    },
  };
};

// 7 ── the fall: he slips, the bell drops and cracks
export const fall: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 3, dur);
  const BASE = 720;
  stageSet(ink, BASE);
  const isk = person(ink, { ...ISKO }); isk.x = 250;
  const B = bell(ink, false);
  const crowd = heads(ink, 9, 0, 540, BASE + 90, 18, 4);
  const crack = stamp(top, 330, 640, 'KRAK!', 52, '#b3412d', -8);
  const peel = tp(ink, '#e0b13c');
  return {
    dur, zoom: [1.3, 270, 640], sky: true, tau: () => 0.64, clock: () => '',
    draw(t, dt, P) {
      const slip = ease(clamp((t - b[0] - 2.2) / 0.5, 0, 1));
      isk.draw({ y: BASE - 40 + slip * 30, scale: ADULT * 0.85, P, dt, go: 0, t, lean: -75 * slip, near: { mode: 'reach', to: [60 + slip * 10, 20 - slip * 20] }, far: { mode: 'reach', to: [26, 10] } });
      peel.setAttribute('d', `M${isk.x + 30} ${BASE - 44} q8 -8 16 0 q6 6 12 0`);
      // bell: falls on an arc and splits at beat 1
      const c = chest(isk, BASE - 40, ADULT * 0.85);
      const drop = clamp((t - b[1] + 0.6) / 0.6, 0, 1), dy = drop * drop;
      const bx = c[0] + drop * 80, by = c[1] + 10 + dy * (BASE - 50 - c[1]);
      const cr = ease(clamp((t - b[1]) / 0.4, 0, 1));
      B.set(bx, by, ADULT * 0.85 * 0.32 * (1 + cr * 0.4), drop * 160, cr * 0.5);
      crack.setAttribute('opacity', f(pop(t, b[1], 1.4)));
      crowd.forEach((h, i) => h.setAttribute('transform', `translate(0 ${f(-smooth(b[2], b[2] + 0.6, t) * 30)}) rotate(${f((i < 4 ? 8 : -8) * smooth(b[2], b[2] + 0.6, t))} ${30 + i * 60} ${BASE + 90})`));
    },
  };
};

// 8 ── the twist: the broken bell up close — nothing inside
export const twist: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 3, dur);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  tp(ink, '#a8784e').setAttribute('d', rect(-10, 620, W + 10, H + 10));
  pen(ink, SP * 0.5).setAttribute('d', Array.from({ length: 10 }, (_, i) => `M${i * 60} 620 l0 ${H - 620}`).join(' '));
  const B = bell(ink, false);
  const q = stamp(top, W / 2, 300, 'WALANG DILA', 54, '#b3412d', -4);
  const arrow = pen(top, SP * 2); arrow.setAttribute('stroke', '#b3412d');
  const ghost = el('g', { opacity: 0 }, top);
  pen(ghost, SP * 1.4).setAttribute('d', 'M270 520 L270 580');
  el('circle', { cx: 270, cy: 586, r: 10, fill: 'none', stroke: '#b3412d', 'stroke-width': 3, 'stroke-dasharray': '4 4' }, ghost);
  const x = stamp(top, 270, 600, '✕', 60, '#b3412d', 0);
  return {
    dur, sky: false, tau: () => 0.5, clock: () => '',
    draw(t) {
      const z = 7 + 0.6 * smooth(0, dur, t);
      B.set(W / 2, 640, z, 0, 0.55, 1);
      q.setAttribute('opacity', f(smooth(b[0], b[0] + 0.3, t)));
      ghost.setAttribute('opacity', f(pop(t, b[1], 9)));
      x.setAttribute('opacity', f(pop(t, b[1] + 0.6, 9)));
      arrow.setAttribute('d', t > b[1] ? 'M400 420 Q340 460 300 520 M300 520 l4 -18 M300 520 l16 -8' : '');
    },
  };
};

// 9 ── ending: the blacksmith grandmother; Isko picks up the bell
export const ending: SceneMaker = ({ ink, top, glow }, dur, opts) => {
  const b = beatsOf(opts, 5, dur);
  const BASE = 720;
  stageSet(ink, BASE);
  const isk = person(ink, { ...ISKO }); isk.x = 280;
  const B = bell(ink, false);
  const crowd = heads(ink, 9, 0, 540, BASE + 90, 18, 6);
  const lola = person(ink, { shirt: '#6b4a32', pants: '#4a3b30', hair: 'bun', skirt: true }); lola.x = 110;
  const hammer = el('g', {}, ink);
  pen(hammer, SP * 1.4).setAttribute('d', 'M0 0 L0 -40'); tp(hammer, '#555').setAttribute('d', 'M-10 -48 L10 -48 L10 -38 L-10 -38Z');
  const spot = glowAt(glow, 80, 640, 120);
  const bubs = [bubble(top, 150, 470, 'Apo ko siya.', 26, -40), bubble(top, 150, 470, 'Ayokong mapahiya.', 26, -40), bubble(top, 320, 390, 'Hindi naman ako nagsinungaling.', 22, -20), bubble(top, 320, 390, 'Hindi niyo lang tinanong kung may laman.', 20, -20)];
  return {
    dur, zoom: [1.2, 270, 700], sky: true, tau: () => 0.68, clock: () => '',
    draw(t, dt, P) {
      const pick = smooth(b[3] - 0.8, b[3] - 0.2, t);
      isk.draw({ y: BASE - 40, scale: ADULT * 0.85, P, dt, go: 0, t, lean: 30 * pick * (1 - smooth(b[3], b[3] + 0.4, t)), near: { mode: 'reach', to: [58, 40] } });
      const c = chest(isk, BASE - 40, ADULT * 0.85);
      B.set(c[0] + 34, c[1] - 6, ADULT * 0.85 * 0.32, 10, 0.5);
      lola.draw({ y: BASE + 190, scale: ADULT, P, dt, go: 0, t, lean: 10, near: { mode: 'reach', to: [56, 74] } });
      hammer.setAttribute('transform', `translate(${f(lola.x + 40)} ${f(BASE + 190 - 50)})`);
      spot.setAttribute('opacity', f(smooth(b[0] + 1, b[0] + 1.6, t) * 0.6));
      bubs.forEach((bb, i) => bb.setAttribute('opacity', f(pop(t, b[1 + i] - 0.1, (b[2 + i] ?? dur) - b[1 + i] - 0.1))));
    },
  };
};

// 10 ── end card
export const endCard: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 2, dur);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  const B = bell(ink, true);
  const l1 = text(top, W / 2, 230, 'Tutunog kaya ang', 34, { 'font-style': 'italic' });
  const l2 = text(top, W / 2, 276, 'kampanilya mo ngayon?', 38, { 'font-weight': 700 });
  const l3 = stamp(top, W / 2, 760, 'I-COMMENT MO ↓', 40, '#b3412d', -3);
  const brand = text(top, W / 2, 130, 'Ctrl Alt Delight', 20, { 'letter-spacing': 3 });
  return {
    dur, sky: false, tau: () => 0.5, clock: () => '',
    draw(t) {
      B.set(W / 2, 520, 4, Math.sin(t * 2) * 10 + ringAng(t, 0.6, 1.2));
      [l1, l2, brand].forEach((n) => n.setAttribute('opacity', f(smooth(0, 0.4, t))));
      l3.setAttribute('opacity', f(smooth(b[1] - 0.1, b[1] + 0.2, t)));
    },
  };
};
void awning;
