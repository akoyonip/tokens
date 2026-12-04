// All scenes of "Presidente". Each scene gets opts.beats = local start times of its
// narration sentences, so visual beats land on the words.
import { el, pen, shape, blot, limb, f, type Vec } from '../../lib/ink.ts';
import { smooth, ease, clamp, seeded, wobble, pendulum } from '../../lib/motion.ts';
import { SP, W, H, rect, tp, text, stamp, glowAt, awning, type SceneMaker } from '../commuter/kit.ts';
import { person, type Person } from '../commuter/person.ts';
import { classroom, desk, card, tricycle, bubble, heads } from './props.ts';

const beatsOf = (opts: Record<string, unknown> | undefined, n: number, dur: number) => {
  const b = (opts?.beats as number[]) ?? [];
  return Array.from({ length: n }, (_, i) => b[i] ?? (dur * i) / n);
};
const pop = (t: number, at: number, len = 99) => smooth(at, at + 0.18, t) * (1 - smooth(at + len, at + len + 0.25, t));
const kidSc = 1.9, adultSc = 2.4, STAGE_SC = 1.6;
const NENA = { shirt: '#c9744f', pants: '#5a4a6a', hair: 'bun' as const, skirt: true };
const JUN = { shirt: '#e0b13c', pants: '#2f4d6e', hair: 'short' as const };

// 1 ── hook: a card turns over in a hand
export const hook: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 4, dur);
  const R = seeded(4);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  const ghosts = Array.from({ length: 10 }, () => { const c = card(ink, 60, 80); c.g.setAttribute('opacity', '0.18'); return { c, x: R(20, 520), y: R(80, 900), r: R(-30, 30), v: R(8, 20) }; });
  const big = card(ink, 260, 350);
  big.word.textContent = '_ _ _ _ _';
  const s1 = stamp(top, W / 2, 790, 'ISANG SALITA LANG', 40, '#b3412d', -4);
  const s2 = stamp(top, W / 2, 230, 'WALANG PALIWANAG', 36, '#2f4d6e', 3);
  return {
    dur, sky: false, tau: () => 0.5, clock: () => '',
    draw(t) {
      ghosts.forEach((g, i) => g.c.set(g.x, ((g.y - t * g.v) % 980 + 980) % 980, i % 2, 1, g.r + t * 3));
      const flip = ease(clamp((t - b[1] + 0.3) / 0.7, 0, 1));
      const bob = Math.sin(t * 1.6) * 4;
      big.set(W / 2, 470 + bob, flip, 1 + 0.05 * smooth(b[2], b[2] + 0.4, t), -4 + 4 * flip);
      s1.setAttribute('opacity', f(pop(t, b[2]))); s2.setAttribute('opacity', f(pop(t, b[3])));
    },
  };
};

// 2 ── three kids reveal their cards
export const kids: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 6, dur);
  const FLOOR = 800;
  classroom(ink, FLOOR);
  const spec = [{ shirt: '#f4ecd8', hair: 'long' as const, skirt: true, pants: '#2f4d6e', word: 'DOKTOR', col: '#2f8a55' },
                { shirt: '#f4ecd8', hair: 'short' as const, pants: '#2f4d6e', word: 'PILOTO', col: '#2f6ea8' },
                { shirt: '#f4ecd8', hair: 'bun' as const, skirt: true, pants: '#2f4d6e', word: 'ARTISTA', col: '#b3412d' }];
  const kidsP: Person[] = [], cards: ReturnType<typeof card>[] = [], words: SVGGElement[] = [];
  spec.forEach((s, i) => {
    const p = person(ink, { ...s, kid: true }); p.x = 130 + i * 150; kidsP.push(p);
    const c = card(ink, 46, 62); c.word.textContent = s.word; cards.push(c);
    words.push(stamp(top, 130 + i * 150, 520, s.word, 26, s.col, i % 2 ? 4 : -4));
  });
  // Carla's mum peeking in at the door, hands up
  const mum = person(ink, { shirt: '#9a6a8a', hair: 'bun', skirt: true }); mum.x = -20;
  const hearts = [0, 1, 2].map(() => pen(top, SP * 1.4));
  const scrib = pen(top, SP * 1.6);
  return {
    dur, zoom: [1.2, 270, 800], sky: false, tau: () => 0.5, clock: () => '',
    draw(t, dt, P) {
      const mumIn = smooth(b[1] - 0.6, b[1], t);
      mum.x = -90 + 80 * mumIn;
      mum.draw({ y: FLOOR, scale: adultSc, P, dt, go: 0, t, near: { mode: 'reach', to: [50, 6 + Math.sin(t * 12) * 3 * mumIn] }, far: { mode: 'reach', to: [34, 6] }, tears: smooth(b[1], b[1] + 0.3, t) });
      kidsP.forEach((p, i) => {
        const open = smooth(b[i * 2] - 0.3, b[i * 2] + 0.2, t);
        const hand: Vec = [60, 70 - open * 34];
        let near: Parameters<Person['draw']>[0]['near'] = { mode: 'reach', to: hand };
        if (i === 2 && t > b[5]) near = { mode: 'reach', to: [62 + Math.sin(t * 14) * 6, 46 + Math.cos(t * 9) * 4] };
        p.draw({ y: FLOOR, scale: kidSc, P, dt, go: 0, t, near, shades: i === 1 ? ease(clamp((t - b[3]) / 0.5, 0, 1)) : 0 });
        const cx = p.x + (hand[0] - 40) * kidSc, cy = FLOOR + (hand[1] - 120) * kidSc - 30;
        cards[i].set(cx, cy, open, 1.3, 0);
        words[i].setAttribute('opacity', f(smooth(b[i * 2], b[i * 2] + 0.2, t)));
        words[i].setAttribute('transform', `translate(${130 + i * 150} 520) rotate(${i % 2 ? 4 : -4}) scale(${f(1 + 0.3 * (1 - smooth(b[i * 2], b[i * 2] + 0.35, t)))})`);
      });
      hearts.forEach((h, i) => { const k = ((t - b[1]) * 0.6 + i / 3) % 1, on = t > b[1] && t < b[2] + 0.5 ? 1 : 0; const x = 60 + i * 18, y = 470 - k * 80; h.setAttribute('d', `M${x} ${f(y + 6)} C${x - 10} ${f(y - 2)} ${x - 6} ${f(y - 10)} ${x} ${f(y - 4)} C${x + 6} ${f(y - 10)} ${x + 10} ${f(y - 2)} ${x} ${f(y + 6)}`); h.setAttribute('stroke', '#d9572f'); h.setAttribute('opacity', f(on * Math.sin(Math.PI * k))); });
      // autograph scribble drawn in the air by Bea
      const sk = clamp((t - b[5]) / 1.4, 0, 1);
      const pts = Array.from({ length: Math.floor(sk * 40) }, (_, i) => `${f(360 + i * 4)} ${f(470 + Math.sin(i * 0.9) * 12 - i * 0.6)}`);
      scrib.setAttribute('d', pts.length > 1 ? 'M' + pts.join(' L') : '');
    },
  };
};

// 3 ── Junjun's card: PRESIDENTE; the teacher drops to her knees
export const junjun: SceneMaker = ({ ink, glow, top }, dur, opts) => {
  const b = beatsOf(opts, 3, dur);
  const FLOOR = 800;
  classroom(ink, FLOOR);
  const classmates = heads(ink, 6, 20, 520, 640, 13, 5);
  const jun = person(ink, { ...JUN, kid: true }); jun.x = 270;
  desk(ink, 270, 680, 190);
  const teacher = person(ink, { shirt: '#5d7fa3', pants: '#3b3b3b', hair: 'bun', skirt: true }); teacher.x = 470; teacher.dir = -1;
  const big = card(top, 300, 400); big.word.textContent = 'PRESIDENTE';
  const rays = pen(glow, 6); rays.setAttribute('stroke', '#ffd48a');
  const gl = glowAt(glow, W / 2, 470, 340);
  const gasp = stamp(top, 430, 470, 'HA?!', 40, '#b3412d', 8);
  return {
    dur, zoom: [1.2, 270, 800], sky: false, tau: () => 0.5, clock: () => '',
    draw(t, dt, P) {
      classmates.forEach((h, i) => h.setAttribute('transform', `translate(0 ${f(Math.sin(t * 2 + i) * 1.5)}) rotate(${f(t > b[1] ? (i < 3 ? 8 : -8) : 0)} ${40 + i * 85} 650)`));
      const open = smooth(b[0] + 0.4, b[0] + 1.0, t);
      jun.draw({ y: FLOOR - 40, scale: kidSc, P, dt, go: 0, t, near: { mode: 'reach', to: [58, 66 - open * 20] } });
      const zoom = ease(clamp((t - b[1] + 0.3) / 0.6, 0, 1)) * (1 - ease(clamp((t - b[2] + 0.1) / 0.4, 0, 1)));
      big.set(W / 2 + (1 - zoom) * 30, 470 + (1 - zoom) * 170, open, 0.18 + 0.82 * zoom, 0);
      gl.setAttribute('opacity', f(zoom * 0.9));
      rays.setAttribute('d', Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 + t * 0.3; return `M${f(W / 2 + Math.cos(a) * 220)} ${f(470 + Math.sin(a) * 220)} L${f(W / 2 + Math.cos(a) * 300)} ${f(470 + Math.sin(a) * 300)}`; }).join(' '));
      rays.setAttribute('opacity', f(zoom * 0.7));
      // teacher kneels: drops and leans forward, arms up
      const kneel = ease(clamp((t - b[2]) / 0.5, 0, 1));
      teacher.draw({ y: FLOOR + kneel * 55, scale: adultSc, P, dt, go: 0, t, lean: 18 * kneel, near: kneel > 0.05 ? { mode: 'reach', to: [52, 10] } : undefined, far: kneel > 0.05 ? { mode: 'reach', to: [36, 8] } : undefined, tears: kneel });
      gasp.setAttribute('opacity', f(pop(t, b[1] + 0.2, 1.2)));
    },
  };
};

// a little street with Aling Nena's store, for barangay / debt / ending
function storeStreet(ink: Element, BASE = 760) {
  shape(ink, SP).setAttribute('d', rect(10, 440, 300, BASE));
  awning(ink, 0, 312, 410, '#8a8f99');
  tp(ink, '#e9dcc0').setAttribute('d', rect(30, 460, 280, 498));
  text(ink, 155, 486, 'TINDAHAN NI ALING NENA', 15, { 'letter-spacing': 1.2 });
  el('path', { d: rect(40, 520, 270, 650), fill: '#ffd48a', 'fill-opacity': 0.5, stroke: 'currentColor', 'stroke-width': SP }, ink);
  pen(ink, SP * 1.1).setAttribute('d', Array.from({ length: 9 }, (_, i) => `M${40 + (i + 1) * 23} 520 L${40 + (i + 1) * 23} 650`).join(' '));
  shape(ink, SP).setAttribute('d', rect(32, 650, 278, 662));
  pen(ink, SP * 0.4).setAttribute('d', Array.from({ length: 6 }, (_, i) => `M10 ${BASE - 16 - i * 16} L300 ${BASE - 16 - i * 16}`).join(' '));
  shape(ink, SP).setAttribute('d', rect(-10, BASE, W + 10, H + 10));
  pen(ink, SP * 0.5).setAttribute('d', `M-10 ${BASE + 30} L${W + 10} ${BASE + 30}`);
}

// 4 ── the barangay spoils him
export const barangay: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 7, dur);
  const BASE = 760;
  // tarpaulin across the street
  pen(ink, SP).setAttribute('d', 'M-10 300 Q270 330 550 300');
  const tarp = tp(ink, '#f4ecd8'); tarp.setAttribute('d', 'M70 312 L470 312 L470 392 L70 392Z');
  text(ink, 270, 344, 'FUTURE PRESIDENTE', 26, { 'font-weight': 700, fill: '#b3412d' });
  text(ink, 270, 378, '★ JUNJUN ★', 24, { 'font-weight': 700, fill: '#2f4d6e' });
  storeStreet(ink, BASE);
  shape(ink, SP).setAttribute('d', rect(330, 480, 540, BASE)); awning(ink, 320, 560, 452, '#7a9a4e');
  const nena = person(ink, NENA); nena.x = 170; nena.dir = 1;
  const jun = person(ink, { ...JUN, kid: true }); jun.x = -30;
  const tri = tricycle(ink, '#2f6ea8', 'TODA');
  const chips = tp(ink, '#c94f3a');
  const s1 = stamp(top, 330, 560, 'LIBRE!', 44, '#b3412d', -6);
  const s2 = stamp(top, 400, 640, 'LIBRE PASAHE!', 32, '#2f6ea8', 5);
  const bb = bubble(top, 260, 200, 'Sige lang, Junjun!', 30, -40);
  const bb2 = bubble(top, 270, 250, 'Bayaran mo pag presidente ka na!', 24, -60);
  return {
    dur, sky: true, tau: () => 0.42, clock: () => '',
    draw(t, dt, P) {
      // Nena stands at her window (behind the grille, upper body only shows above the ledge)
      const give = smooth(b[1] - 0.2, b[1] + 0.3, t) * (1 - smooth(b[3] - 0.5, b[3], t));
      nena.draw({ y: 700, scale: 1.3, P, dt, go: 0, t, near: give > 0.02 ? { mode: 'reach', to: [72, 64] } : undefined });
      // Junjun walks in, stops at the store, then the tricycle takes him
      const ride = t > b[3] + 0.8;
      const go = !ride && jun.x < 290 ? 1 : 0;
      jun.step(dt, go);
      jun.draw({ y: BASE + 12, scale: kidSc, P, dt, go, t, near: give > 0.5 ? { mode: 'reach', to: [56, 60] } : undefined });
      jun.g.setAttribute('opacity', ride ? '0' : '1');
      chips.setAttribute('d', give > 0.5 || (t > b[1] && !ride) ? `M${f(jun.x + 16)} ${BASE - 64} l14 0 l0 20 l-14 0Z` : '');
      const triT = t - (b[3] - 0.8);
      const tx = triT < 1.6 ? -140 + 470 * ease(clamp(triT / 1.6, 0, 1)) : 330 + Math.max(0, triT - 2.2) ** 2 * 200;
      tri.set(tx, BASE + 40, tx, 1);
      s1.setAttribute('opacity', f(pop(t, b[2], 1.4)));
      s2.setAttribute('opacity', f(pop(t, b[3] + 0.4, 1.6)));
      bb.setAttribute('opacity', f(pop(t, b[5], b[6] - b[5] - 0.2)));
      bb2.setAttribute('opacity', f(pop(t, b[6], 3)));
      void P; void wobble;
    },
  };
};

// 5 ── lazy but always passing
export const lazy: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 8, dur);
  const FLOOR = 800;
  const { board, board2 } = classroom(ink, FLOOR);
  const jun = person(ink, { ...JUN, kid: true }); jun.x = 220;
  desk(ink, 270, 680, 200);
  const papers = [0, 1, 2].map((i) => { const g = el('g', { opacity: 0 }, top); shape(g, SP).setAttribute('d', rect(-36, -46, 36, 46)); pen(g, SP * 0.5).setAttribute('d', 'M-26 -30 L26 -30 M-26 -18 L20 -18 M-26 -6 L22 -6'); text(g, 8, 32, '0', 44, { fill: '#c8402e', 'font-weight': 700 }); return g; });
  const teacher = person(ink, { shirt: '#5d7fa3', pants: '#3b3b3b', hair: 'bun', skirt: true }); teacher.x = 480; teacher.dir = -1;
  const zz = [0, 1, 2].map(() => text(top, 0, 0, 'z', 22, { 'font-style': 'italic' }));
  const pasado = stamp(top, W / 2, 520, 'PASADO!', 64, '#2f8a55', -8);
  const think = bubble(top, 170, 520, 'Cebu?', 28, 30);
  return {
    dur, zoom: [1.2, 270, 800], sky: false, tau: () => 0.5, clock: () => '',
    draw(t, dt, P) {
      board2.textContent = t > b[7] - 0.2 ? 'Capital ng Pilipinas?' : '';
      board.textContent = t > b[7] - 0.2 ? 'QUIZ' : 'GRADE 6 — SAMPAGUITA';
      // Junjun asleep: torso folded onto the desk, gently breathing
      const br = Math.sin(t * 1.8);
      jun.draw({ y: FLOOR - 40, scale: kidSc, P, dt, go: 0, t, lean: 62 + br * 2, near: { mode: 'reach', to: [62, 60] }, far: { mode: 'reach', to: [60, 56] } });
      zz.forEach((z, i) => { const k = (t * 0.45 + i / 3) % 1; z.setAttribute('x', f(330 + k * 40)); z.setAttribute('y', f(560 - k * 90)); z.setAttribute('opacity', f(Math.sin(Math.PI * k))); });
      papers.forEach((p, i) => { const on = smooth(b[1 + i] - 0.1, b[1 + i] + 0.2, t) * (1 - smooth(b[4] - 0.3, b[4], t)); p.setAttribute('opacity', f(on)); p.setAttribute('transform', `translate(${100 + i * 170} ${f(250 + i * 30 - on * 20)}) rotate(${-10 + i * 10})`); });
      const shrug = smooth(b[4], b[4] + 0.4, t) * (1 - smooth(b[6] - 0.3, b[6], t));
      teacher.draw({ y: FLOOR, scale: adultSc, P, dt, go: 0, t, near: shrug > 0.05 ? { mode: 'reach', to: [56, 40 - shrug * 6] } : undefined, far: shrug > 0.05 ? { mode: 'reach', to: [28, 40 - shrug * 6] } : undefined });
      pasado.setAttribute('opacity', f(pop(t, b[6], b[7] - b[6] - 0.2)));
      pasado.setAttribute('transform', `translate(${W / 2} 520) rotate(-8) scale(${f(1 + 0.4 * (1 - smooth(b[6], b[6] + 0.3, t)))})`);
      think.setAttribute('opacity', f(pop(t, b[7] + 1.2, 9)));
    },
  };
};

// 6 ── he grows up; so does the list of debts
export const debt: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 7, dur);
  const BASE = 800;
  shape(ink, SP).setAttribute('d', rect(-10, -10, W + 10, BASE));
  pen(ink, SP * 0.4).setAttribute('d', Array.from({ length: 14 }, (_, i) => `M-10 ${200 + i * 44} L${W + 10} ${200 + i * 44}`).join(' '));
  shape(ink, SP).setAttribute('d', rect(-10, BASE, W + 10, H + 10));
  // the list, nailed at the top, unrolling down the wall
  const paper = shape(ink, SP);
  el('circle', { cx: 300, cy: 150, r: 5, fill: 'currentColor' }, ink);
  text(ink, 300, 196, 'LISTAHAN NG UTANG', 20, { 'font-weight': 700 });
  const ENTRIES = ['Junjun — ₱20', 'Junjun — ₱35', 'Junjun — ₱50', 'Junjun — ₱15', 'Junjun — ₱120', 'Junjun — ₱80', 'Junjun — ₱200', 'Junjun — ₱75', 'Junjun — ₱300', 'Junjun — ₱90', 'Junjun — ₱500', 'Junjun — ₱1,000'];
  const rows = ENTRIES.map((s, i) => text(ink, 300, 236 + i * 44, s, 20, { 'font-style': 'italic', opacity: 0 }));
  const who = [stamp(top, 130, 330, 'ALING NENA', 28, '#c9744f', -6), stamp(top, 130, 470, 'MANG TONYO', 28, '#2f6ea8', 5), stamp(top, 130, 610, 'BUONG BARANGAY', 26, '#b3412d', -4)];
  const jun = person(ink, { ...JUN }); jun.x = 95;
  return {
    dur, sky: false, tau: () => 0.55, clock: () => '',
    draw(t, dt, P) {
      const grow = ease(clamp((t - 0.1) / Math.max(0.8, b[1] - 0.2), 0, 1));
      jun.draw({ y: BASE, scale: kidSc + (adultSc - kidSc) * grow, P, dt, go: 0, t, near: { mode: 'hang', ang: 6 }, far: { mode: 'hang', ang: -4 } });
      const n = Math.floor(clamp((t - b[1]) / (dur - b[1] - 0.5), 0, 1) * ENTRIES.length + (t > b[1] ? 1 : 0));
      const len = 236 + Math.max(0, n) * 44;
      paper.setAttribute('d', `M190 150 L410 150 L410 ${f(len)} Q300 ${f(len + 16)} 190 ${f(len)}Z`);
      rows.forEach((r, i) => r.setAttribute('opacity', i < n ? '1' : '0'));
      who.forEach((s, i) => s.setAttribute('opacity', f(pop(t, b[2 + i], 9))));
    },
  };
};

// 7 ── 20 years later: calendar pages fly off
export const years: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 2, dur);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  shape(ink, SP * 1.4).setAttribute('d', rect(150, 300, 390, 620));
  tp(ink, '#b3412d').setAttribute('d', rect(150, 300, 390, 360));
  const yr = text(ink, 270, 520, '2006', 76, { 'font-weight': 700 });
  const fly = Array.from({ length: 6 }, () => shape(top, SP));
  const title = stamp(top, W / 2, 760, '20 TAON ANG LUMIPAS', 38, '#2f4d6e', -2);
  return {
    dur, sky: false, tau: () => 0.5, clock: () => '',
    draw(t) {
      const k = clamp(t / (dur - 0.6), 0, 1), y = Math.round(2006 + 20 * ease(k));
      yr.textContent = String(y);
      fly.forEach((p, i) => { const a = ((t * 2.2 + i / 6) % 1); p.setAttribute('d', rect(150 + a * 300, 360 - a * 300 + Math.sin(a * 6 + i) * 30, 390 + a * 300, 620 - a * 300)); p.setAttribute('opacity', f(k < 1 ? (1 - a) * 0.8 : 0)); p.setAttribute('transform', `rotate(${f(a * 40)} 270 460)`); });
      title.setAttribute('opacity', f(smooth(b[1] - 0.2, b[1] + 0.2, t)));
    },
  };
};

// 8/9/10 ── the stage: tight on Junjun; the twist zooms out to the TODA banner + tricycles
export const stage: SceneMaker = ({ ink, glow, top }, dur, opts) => {
  const mode = (opts?.mode as string) ?? 'stage';
  const b = beatsOf(opts, mode === 'ending' ? 5 : mode === 'twist' ? 2 : 4, dur);
  const R = seeded(9), BASE = 720;
  const world = el('g', {}, ink);
  // backdrop: banner with two lines; the second line hides under a cloth flap until the twist
  pen(world, SP).setAttribute('d', 'M40 200 L40 600 M500 200 L500 600');
  tp(world, '#2f4d6e').setAttribute('d', rect(30, 210, 510, 380));
  text(world, 270, 270, 'BAGONG PRESIDENTE', 36, { fill: '#f4ecd8', 'font-weight': 700, 'letter-spacing': 2 });
  text(world, 270, 345, 'TODA NG KANTO', 42, { fill: '#e0b13c', 'font-weight': 700, 'letter-spacing': 3 });
  const flap = tp(world, '#2f4d6e', SP);
  // stage platform + mic
  tp(world, '#a8784e').setAttribute('d', rect(20, BASE - 40, 520, BASE));
  pen(world, SP * 0.5).setAttribute('d', Array.from({ length: 10 }, (_, i) => `M${20 + i * 50} ${BASE - 40} l0 40`).join(' '));
  pen(world, SP * 1.4).setAttribute('d', `M300 ${BASE - 40} L300 ${BASE - 150} M286 ${BASE - 40} L314 ${BASE - 40}`);
  blot(world).setAttribute('d', `M294 ${BASE - 150} a6 9 0 1 0 12 0 a6 9 0 1 0 -12 0`);
  // bunting
  pen(world, SP * 0.7).setAttribute('d', 'M-10 120 Q270 170 550 120');
  for (let i = 0; i < 14; i++) { const x = i * 40, y = 120 + 50 * Math.sin(Math.PI * (x + 10) / 560) * 0.6; tp(world, ['#c94f3a', '#e0b13c', '#2f6ea8'][i % 3]).setAttribute('d', `M${x} ${f(y)} l20 2 l-10 22Z`); }
  const jun = person(world, { ...JUN, shirt: '#f4ecd8' }); jun.x = 250;
  // crowd (backs of heads) in front
  shape(world, SP).setAttribute('d', rect(-300, BASE, W + 300, H + 300));
  // tricycles lined up both sides (seen in the wide shot)
  const crowd = heads(world, 9, 0, 540, BASE + 70, 16, 3);
  const nena = person(world, NENA); nena.x = 120; nena.dir = 1;
  const tris = [40, 150, 420, 530].map((x, i) => { const tr = tricycle(world, ['#2f6ea8', '#c94f3a', '#7a9a4e', '#e0b13c'][i]); tr.set(x, BASE + 210, 0, 1); return tr; });
  const list = shape(world, SP);
  const confetti = Array.from({ length: 30 }, () => ({ x: R(0, 540), y: R(-200, 0), v: R(60, 120), c: ['#c94f3a', '#e0b13c', '#2f6ea8', '#7a9a4e'][Math.floor(R(0, 4))], n: tp(top, '#c94f3a', 0) }));
  confetti.forEach((c) => c.n.setAttribute('fill', c.c));
  const spot = glowAt(glow, 270, 420, 260);
  const beeps = [stamp(top, 110, 640, 'BEEP!', 32, '#b3412d', -8), stamp(top, 440, 660, 'BEEP BEEP!', 30, '#b3412d', 6)];
  const bubs = mode === 'ending' ? [bubble(top, 230, 400, "Junjun... 'yung utang mo?", 28, -40), bubble(top, 300, 300, "Babayaran ko po 'yan...", 28, 20), bubble(top, 300, 300, '...pag presidente na ako.', 28, 20)] : [];
  const ngPil = stamp(top, W / 2, 470, 'NG PILIPINAS.', 54, '#b3412d', -6);
  return {
    dur, sky: true, tau: () => (mode === 'ending' ? 0.7 : 0.66), clock: () => '',
    draw(t, dt, P) {
      // camera
      let z = 1.55, cx = 280, cy = 480;
      if (mode === 'twist') { const k = ease(clamp((t - 0.2) / 1.3, 0, 1)); z = 1.55 - 0.65 * k; }
      if (mode === 'ending') { z = 1.15; cy = 520; }
      world.setAttribute('transform', `translate(${f(W / 2 - cx * z)} ${f(H * 0.5 - cy * z)}) scale(${f(z)})`);
      spot.setAttribute('transform', world.getAttribute('transform')!);
      // the flap: on in 'stage', blown away at the start of the twist
      const blow = mode === 'stage' ? 0 : mode === 'twist' ? ease(clamp(t / 0.6, 0, 1)) : 1;
      flap.setAttribute('d', `M${f(30 + blow * 520)} ${f(300 - blow * 200)} L${f(510 + blow * 600)} ${f(300 - blow * 260)} L${f(510 + blow * 600)} ${f(380 - blow * 240)} L${f(30 + blow * 520)} ${f(380 - blow * 180)}Z`);
      flap.setAttribute('transform', `rotate(${f(blow * 30)} 270 340)`);
      flap.setAttribute('opacity', f(1 - smooth(0.6, 0.9, blow)));
      tris.forEach((tr) => tr.g.setAttribute('opacity', mode === 'stage' ? '0' : '1'));
      tris.forEach((tr, i) => { const s = Math.sin(t * 30 + i) * 0.6; tr.g.setAttribute('transform', tr.g.getAttribute('transform')!.replace(/translate\(([-\d.]+) ([-\d.]+)\)/, (_m, x) => `translate(${x} ${f(BASE + 210 + s)})`)); });
      // Junjun at the mic; in the ending, shades on at beat 2
      const shades = mode === 'ending' ? ease(clamp((t - b[2] + 0.2) / 0.5, 0, 1)) : 0;
      const wave = mode !== 'ending' && t > (b[3] ?? 0) ? Math.sin(t * 6) : 0;
      jun.draw({ y: BASE - 40, scale: STAGE_SC, P, dt, go: 0, t, shades, near: { mode: 'reach', to: [58, 46] }, far: wave ? { mode: 'reach', to: [34 + wave * 4, 10] } : undefined });
      crowd.forEach((h, i) => h.setAttribute('transform', `translate(0 ${f(Math.abs(Math.sin(t * 5 + i)) * -6 * (mode === 'stage' ? 1 : 0.5))})`));
      // Aling Nena: cries in the stage shot; walks up with the list in the ending
      if (mode === 'ending') {
        const go = nena.x < 210 ? 1 : 0; nena.step(dt, go);
        const faint = ease(clamp((t - b[4] - 0.4) / 0.5, 0, 1));
        nena.draw({ y: BASE + 80 + faint * 10, scale: STAGE_SC, P, dt, go, t, lean: -70 * faint, near: { mode: 'reach', to: [62, 58] } });
        const hx = nena.x + 22 * STAGE_SC, hy = BASE + 80 - 62 * STAGE_SC;
        list.setAttribute('d', `M${f(hx)} ${f(hy)} L${f(hx + 30)} ${f(hy)} L${f(hx + 26)} ${f(BASE + 140)} Q${f(hx + 60)} ${f(BASE + 160)} ${f(hx + 120)} ${f(BASE + 150)} L${f(hx + 100)} ${f(BASE + 166)} Q${f(hx + 40)} ${f(BASE + 176)} ${f(hx - 4)} ${f(BASE + 150)}Z`);
        list.setAttribute('opacity', f(1 - faint));
      } else {
        nena.draw({ y: BASE + 80, scale: STAGE_SC, P, dt, go: 0, t, tears: mode === 'stage' ? smooth(b[2], b[2] + 0.3, t) : 1, near: { mode: 'reach', to: [50, 28] } });
        list.setAttribute('d', '');
      }
      const party = mode === 'stage' ? smooth(b[3], b[3] + 0.3, t) : mode === 'twist' ? 1 : 0;
      confetti.forEach((c, i) => { const y = ((c.y + t * c.v) % 1100 + 1100) % 1100 - 100; c.n.setAttribute('d', `M${f(c.x + wobble(t + i) * 10)} ${f(y)} l6 2 l-2 6 l-6 -2Z`); c.n.setAttribute('opacity', f(party)); });
      beeps.forEach((s, i) => s.setAttribute('opacity', f(mode === 'twist' ? pop(t, 1.2 + i * 0.6, 1.2) : 0)));
      bubs.forEach((bb, i) => bb.setAttribute('opacity', f(pop(t, b[1 + i] - 0.1, (i < 2 ? b[2 + i] : b[4]) - b[1 + i] - 0.1))));
      ngPil.setAttribute('opacity', f(mode === 'ending' ? pop(t, b[4], 9) : 0));
      ngPil.setAttribute('transform', `translate(${W / 2} 470) rotate(-6) scale(${f(1 + 0.4 * (1 - smooth(b[4], b[4] + 0.3, t)))})`);
      spot.setAttribute('opacity', f(0.5));
      void pendulum;
    },
  };
};

// 11 ── end card
export const endCard: SceneMaker = ({ ink, top }, dur, opts) => {
  const b = beatsOf(opts, 2, dur);
  el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, class: 'pp', fill: '#fdfdfc' }, ink);
  const c = card(ink, 200, 270); c.word.textContent = '???';
  const l1 = text(top, W / 2, 230, 'Ano kaya ang nakasulat', 34, { 'font-style': 'italic' });
  const l2 = text(top, W / 2, 274, 'sa card mo?', 40, { 'font-weight': 700 });
  const l3 = stamp(top, W / 2, 760, 'I-COMMENT MO ↓', 40, '#b3412d', -3);
  const brand = text(top, W / 2, 860, 'Ctrl Alt Delight', 20, { 'letter-spacing': 3 });
  return {
    dur, sky: false, tau: () => 0.5, clock: () => '',
    draw(t) {
      c.set(W / 2, 500 + Math.sin(t * 2) * 6, smooth(0.3, 1.0, t), 1, Math.sin(t * 1.3) * 3);
      [l1, l2, brand].forEach((n) => n.setAttribute('opacity', f(smooth(0, 0.4, t))));
      l3.setAttribute('opacity', f(smooth(b[1] - 0.1, b[1] + 0.2, t)));
    },
  };
};
