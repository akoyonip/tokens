// Shared bits for the commuter film scenes.
import { el, pen, shape, blot, paint, f, PEN } from '../../lib/ink.ts';
import { nightTint, type Palette } from '../../lib/daynight.ts';
import { seeded } from '../../lib/motion.ts';

export const W = 540, H = 960;
export const SP = PEN * 0.85; // scene pen

export interface SceneCtx { ink: SVGGElement; glow: SVGGElement; top: SVGGElement; filter: string }
export interface Scene {
  dur: number;
  tau(u: number): number;
  /** draw at local time t (seconds since scene start) */
  draw(t: number, dt: number, P: Palette): void;
  clock?: (u: number) => string;
  sky?: boolean;
  /** scale about a point: [s, cx, cy] */
  zoom?: [number, number, number];
}
export type SceneMaker = (c: SceneCtx, dur: number, opts?: Record<string, unknown>) => Scene;

/** Paint that darkens at night: register once, retint every frame with tintAll(P). */
const tinted: Array<[Element, string]> = [];
export function tp(parent: Element, colour: string, w = SP): SVGPathElement {
  const p = paint(parent, colour, w); tinted.push([p, colour]); return p;
}
export function tintAll(P: Palette): void { for (const [n, c] of tinted) n.setAttribute('fill', nightTint(c, P)); }

export const glowDef = (svg: SVGSVGElement, id: string, colour: string) => {
  const defs = svg.querySelector('defs')!;
  const g = el('radialGradient', { id }, defs);
  el('stop', { offset: 0, 'stop-color': colour, 'stop-opacity': 0.9 }, g);
  el('stop', { offset: 1, 'stop-color': colour, 'stop-opacity': 0 }, g);
};
export const glowAt = (parent: Element, cx: number, cy: number, r: number, id = 'warm') =>
  el('ellipse', { cx, cy, rx: r, ry: r, fill: `url(#${id})`, opacity: 0 }, parent);

export const rect = (x0: number, y0: number, x1: number, y1: number) => `M${f(x0)} ${f(y0)} L${f(x1)} ${f(y0)} L${f(x1)} ${f(y1)} L${f(x0)} ${f(y1)}Z`;

export function text(parent: Element, x: number, y: number, s: string, size: number, extra: Record<string, string | number> = {}) {
  const t = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Georgia, serif', 'font-size': size, fill: 'currentColor', ...extra }, parent);
  t.textContent = s; return t;
}

/** A wall with a window, as seen from inside a room. Returns the window pane for lighting. */
export function roomWall(ink: Element, floorY: number) {
  shape(ink, SP).setAttribute('d', rect(-10, -10, W + 10, floorY));
  pen(ink, SP * 0.5).setAttribute('d', `M-10 ${floorY - 18} L${W + 10} ${floorY - 18}`); // skirting
  shape(ink, SP).setAttribute('d', rect(-10, floorY, W + 10, H + 10));
  const R = seeded(3);
  pen(ink, SP * 0.4).setAttribute('d', Array.from({ length: 9 }, (_, i) => `M${-10 + i * 70 + R(0, 20)} ${floorY} l${f(-30 + i * 6)} ${H - floorY}`).join(' '));
}

/** Corrugated-roof shed / awning between x0..x1 at height y. */
export function awning(ink: Element, x0: number, x1: number, y: number, colour?: string) {
  const p = colour ? tp(ink, colour, SP) : shape(ink, SP);
  p.setAttribute('d', `M${x0} ${y + 34} L${x0 + 10} ${y} L${x1 - 10} ${y} L${x1} ${y + 34}Z`);
  pen(ink, SP * 0.45).setAttribute('d', Array.from({ length: Math.floor((x1 - x0) / 9) }, (_, i) => `M${x0 + 8 + i * 9} ${y + 2} l${f((i - (x1 - x0) / 18) * 0.25)} 31`).join(' '));
}

/** Car elevation facing +x, wheels on y. */
export function car(ink: Element, x: number, y: number, colour: string, len = 150) {
  const g = el('g', { transform: `translate(${x} ${y})` }, ink);
  const b = tp(g, colour, SP);
  b.setAttribute('d', `M0 -14 Q-2 -34 14 -36 L${len * 0.24} -38 Q${len * 0.32} -62 ${len * 0.48} -62 L${len * 0.7} -62 Q${len * 0.8} -60 ${len * 0.84} -40 L${len - 6} -36 Q${len + 2} -32 ${len} -14Z`);
  shape(g, SP * 0.8).setAttribute('d', `M${len * 0.3} -40 Q${len * 0.36} -57 ${len * 0.48} -57 L${len * 0.56} -57 L${len * 0.56} -40Z M${len * 0.6} -40 L${len * 0.6} -57 L${len * 0.69} -57 Q${len * 0.76} -55 ${len * 0.79} -40Z`);
  pen(g, SP * 0.5).setAttribute('d', `M${len * 0.58} -38 L${len * 0.58} -16 M${len * 0.36} -26 l8 0 M${len * 0.64} -26 l8 0`);
  const wheels = [len * 0.2, len * 0.8].map((wx) => { el('circle', { cx: wx, cy: -12, r: 13, fill: '#26262a', stroke: 'currentColor', 'stroke-width': SP }, g); return el('circle', { cx: wx, cy: -12, r: 6, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP * 0.8 }, g); });
  const tail = el('path', { d: `M-1 -32 L4 -32 L4 -24 L-1 -24Z`, fill: '#e2523c', stroke: 'currentColor', 'stroke-width': SP * 0.6 }, g);
  void wheels; void blot;
  return { g, tail, len };
}

/** Bus elevation facing +x with passenger heads. */
export function bus(ink: Element, x: number, y: number, colour: string, len = 330) {
  const g = el('g', { transform: `translate(${x} ${y})` }, ink);
  tp(g, colour, SP).setAttribute('d', `M0 -16 L0 -150 Q0 -158 10 -158 L${len - 20} -158 Q${len} -158 ${len} -138 L${len} -16Z`);
  for (let i = 0; i < 7; i++) {
    const wx = 14 + i * ((len - 40) / 7);
    shape(g, SP * 0.8).setAttribute('d', rect(wx, -142, wx + (len - 40) / 7 - 8, -96));
    for (let k = 0; k < 2; k++) {
      const hx = wx + 10 + k * 18;
      el('ellipse', { cx: hx, cy: -108, rx: 5, ry: 6.4, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP * 0.8 }, g);
      blot(g).setAttribute('d', `M${hx - 5} ${-109} Q${hx} ${-119} ${hx + 5} ${-109} Q${hx} ${-113} ${hx - 5} ${-109}Z`);
    }
  }
  pen(g, SP * 0.6).setAttribute('d', `M0 -80 L${len} -80 M0 -74 L${len} -74`);
  for (const wx of [len * 0.16, len * 0.82]) { el('circle', { cx: wx, cy: -14, r: 17, fill: '#26262a', stroke: 'currentColor', 'stroke-width': SP }, g); el('circle', { cx: wx, cy: -14, r: 7, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': SP * 0.8 }, g); }
  const tail = el('path', { d: `M-1 -60 L5 -60 L5 -44 L-1 -44Z`, fill: '#e2523c', stroke: 'currentColor', 'stroke-width': SP * 0.6 }, g);
  return { g, tail };
}

/** Comic lettering (sound effects, stamps): bold serif with a paper halo. */
export function stamp(parent: Element, x: number, y: number, s: string, size: number, colour = 'currentColor', rot = -6) {
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot})`, opacity: 0 }, parent);
  const t = el('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-family': 'Georgia, serif', 'font-weight': 700, 'font-size': size, fill: colour, stroke: 'var(--paper)', 'stroke-width': size * 0.14, 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'letter-spacing': 1 }, g);
  t.textContent = s;
  return g;
}
export const PEN_ = PEN;
