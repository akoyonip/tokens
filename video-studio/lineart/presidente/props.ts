// Props for "Presidente": classroom, the job card, tricycle, stage, banner, calendar.
import { el, pen, shape, blot, f } from '../../lib/ink.ts';
import { SP, W, H, rect, tp, text } from '../commuter/kit.ts';

export function classroom(ink: Element, floorY = 760) {
  shape(ink, SP).setAttribute('d', rect(-10, -10, W + 10, floorY));
  tp(ink, '#e7d9b8').setAttribute('d', rect(-10, floorY - 240, W + 10, floorY));       // wainscot
  pen(ink, SP * 0.5).setAttribute('d', Array.from({ length: 12 }, (_, i) => `M${i * 48} ${floorY - 240} L${i * 48} ${floorY}`).join(' '));
  tp(ink, '#2f4d3f').setAttribute('d', rect(70, 260, 470, 450));                          // chalkboard
  shape(ink, SP).setAttribute('d', rect(64, 450, 476, 460));
  const board = text(ink, 270, 320, 'GRADE 6 — SAMPAGUITA', 20, { fill: '#f1ecdc', 'letter-spacing': 2 });
  const board2 = text(ink, 270, 400, '', 26, { fill: '#f1ecdc', 'font-style': 'italic' });
  // flag + clock
  tp(ink, '#2f55a4').setAttribute('d', 'M20 300 L60 300 L60 312 L20 312Z'); tp(ink, '#c8402e').setAttribute('d', 'M20 312 L60 312 L60 324 L20 324Z');
  shape(ink, SP * 0.8).setAttribute('d', 'M20 300 L36 312 L20 324Z');
  el('circle', { cx: 500, cy: 200, r: 22, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP * 1.4 }, ink);
  pen(ink, SP).setAttribute('d', 'M500 200 L500 186 M500 200 L510 206');
  shape(ink, SP).setAttribute('d', rect(-10, floorY, W + 10, H + 10));
  pen(ink, SP * 0.4).setAttribute('d', Array.from({ length: 10 }, (_, i) => `M${i * 60} ${floorY} l-30 ${H - floorY}`).join(' '));
  return { board, board2 };
}

export function desk(ink: Element, x: number, y: number, w = 110) {
  const g = el('g', {}, ink);
  tp(g, '#a8784e').setAttribute('d', rect(x - w / 2, y - 6, x + w / 2, y + 4));
  pen(g, SP).setAttribute('d', `M${x - w / 2 + 8} ${y + 4} L${x - w / 2 + 8} ${y + 70} M${x + w / 2 - 8} ${y + 4} L${x + w / 2 - 8} ${y + 70}`);
  tp(g, '#a8784e').setAttribute('d', rect(x - w / 2 + 4, y + 4, x + w / 2 - 4, y + 34));
  return g;
}

/** The job card. flip ∈ [0,1]: 0 = back (pattern), 1 = front with the word. */
export function card(parent: Element, w = 120, h = 160) {
  const g = el('g', {}, parent);
  const inner = el('g', {}, g);
  const face = shape(inner, SP * 1.2); face.setAttribute('d', `M${-w / 2} ${-h / 2 + 8} Q${-w / 2} ${-h / 2} ${-w / 2 + 8} ${-h / 2} L${w / 2 - 8} ${-h / 2} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 8} L${w / 2} ${h / 2 - 8} Q${w / 2} ${h / 2} ${w / 2 - 8} ${h / 2} L${-w / 2 + 8} ${h / 2} Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 8}Z`);
  const back = el('g', {}, inner);
  tp(back, '#2f4d6e').setAttribute('d', rect(-w / 2 + 8, -h / 2 + 8, w / 2 - 8, h / 2 - 8));
  pen(back, SP * 0.5).setAttribute('d', Array.from({ length: 9 }, (_, i) => `M${-w / 2 + 8} ${-h / 2 + 18 + i * 17} L${w / 2 - 8} ${-h / 2 + 10 + i * 17}`).join(' '));
  text(back, 0, 8, '?', h * 0.3, { fill: '#f1ecdc', 'font-weight': 700 });
  const front = el('g', {}, inner);
  pen(front, SP * 0.6).setAttribute('d', `M${-w / 2 + 14} ${-h / 2 + 22} L${w / 2 - 14} ${-h / 2 + 22}`);
  text(front, 0, -h / 2 + 18, 'KINABUKASAN', Math.max(7, w * 0.075), { 'letter-spacing': 1.5 });
  const word = text(front, 0, h * 0.05, '', w * 0.16, { 'font-weight': 700 });
  pen(front, SP * 0.6).setAttribute('d', `M${-w / 2 + 14} ${h / 2 - 22} L${w / 2 - 14} ${h / 2 - 22}`);
  return {
    g, word,
    set(x: number, y: number, flip: number, s = 1, rot = 0) {
      const c = Math.cos(Math.PI * (1 - flip)); // 1→ front, -1 → back
      g.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
      inner.setAttribute('transform', `scale(${f(Math.max(0.02, Math.abs(c)))} 1)`);
      back.setAttribute('opacity', c < 0 ? '1' : '0'); front.setAttribute('opacity', c >= 0 ? '1' : '0');
    },
  };
}

/** Tricycle elevation (motorbike + sidecar), facing +x, wheels on y. */
export function tricycle(ink: Element, colour = '#2f6ea8', label = 'TODA') {
  const g = el('g', {}, ink);
  // sidecar cab
  tp(g, colour).setAttribute('d', 'M-70 -18 L-70 -86 Q-70 -100 -54 -100 L4 -100 Q16 -98 18 -86 L22 -40 L22 -18Z');
  shape(g, SP).setAttribute('d', 'M-60 -88 L-8 -88 L-8 -54 L-60 -54Z');
  tp(g, '#f4ecd8').setAttribute('d', rect(-58, -40, -10, -28));
  text(g, -34, -30.5, label, 10, { 'font-weight': 700 });
  pen(g, SP * 0.6).setAttribute('d', 'M-70 -62 L22 -62');
  // motorbike: seat, tank, handlebar, headlight
  shape(g, SP).setAttribute('d', 'M22 -46 L56 -50 Q66 -50 70 -44 L74 -30 L26 -30Z');
  pen(g, SP).setAttribute('d', 'M66 -48 L70 -70 L80 -72 M70 -60 L86 -40');
  tp(g, '#e0b13c').setAttribute('d', 'M78 -74 a5 5 0 1 0 0.1 0Z');
  const wheels = [-48, 0, 82].map((wx) => {
    el('circle', { cx: wx, cy: -12, r: 12, fill: '#26262a', stroke: 'currentColor', 'stroke-width': SP }, g);
    const spoke = pen(g, SP * 0.6); return { wx, spoke };
  });
  return {
    g,
    set(x: number, y: number, roll: number, dir: 1 | -1 = 1) {
      g.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${dir} 1)`);
      wheels.forEach((w) => { const a = roll / 12; w.spoke.setAttribute('d', `M${f(w.wx - 6 * Math.cos(a))} ${f(-12 - 6 * Math.sin(a))} L${f(w.wx + 6 * Math.cos(a))} ${f(-12 + 6 * Math.sin(a))}`); });
    },
  };
}

/** Speech bubble with text; returns setter for opacity. */
export function bubble(parent: Element, x: number, y: number, s: string, size = 22, tailX = 0) {
  const g = el('g', { opacity: 0 }, parent);
  const w = Math.max(80, s.length * size * 0.5 + 30), h = size * 2;
  shape(g, SP * 1.2).setAttribute('d', `M${x - w / 2} ${y - h / 2 + 14} Q${x - w / 2} ${y - h / 2} ${x - w / 2 + 14} ${y - h / 2} L${x + w / 2 - 14} ${y - h / 2} Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 2 + 14} L${x + w / 2} ${y + h / 2 - 14} Q${x + w / 2} ${y + h / 2} ${x + w / 2 - 14} ${y + h / 2} L${x + tailX + 14} ${y + h / 2} L${x + tailX} ${y + h / 2 + 18} L${x + tailX - 4} ${y + h / 2} L${x - w / 2 + 14} ${y + h / 2} Q${x - w / 2} ${y + h / 2} ${x - w / 2} ${y + h / 2 - 14}Z`);
  text(g, x, y + size * 0.35, s, size, { 'font-style': 'italic' });
  return g;
}

export const heads = (ink: Element, n: number, x0: number, x1: number, y: number, r: number, seed = 1) => {
  let s = seed;
  const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const cols = ['#c94f3a', '#7a9a4e', '#e0b13c', '#5d7fa3', '#9a6a8a', '#d9884f'];
  const out: SVGGElement[] = [];
  for (let i = 0; i < n; i++) {
    const g = el('g', {}, ink), x = x0 + (x1 - x0) * (i + 0.5) / n + (R() - 0.5) * 10, yy = y + (R() - 0.5) * 8;
    tp(g, cols[i % cols.length]).setAttribute('d', `M${x - r * 1.5} ${yy + r * 4} Q${x - r * 1.5} ${yy + r * 1.1} ${x} ${yy + r} Q${x + r * 1.5} ${yy + r * 1.1} ${x + r * 1.5} ${yy + r * 4}Z`);
    el('ellipse', { cx: x, cy: yy, rx: r * 0.85, ry: r, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP }, g);
    blot(g).setAttribute('d', `M${x - r * 0.85} ${yy} Q${x - r} ${yy - r * 1.2} ${x} ${yy - r * 1.05} Q${x + r} ${yy - r * 1.2} ${x + r * 0.85} ${yy} Q${x} ${yy - r * 0.5} ${x - r * 0.85} ${yy}Z`);
    out.push(g);
  }
  return out;
};
