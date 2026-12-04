// "Ang Kampana" — the whole film as one deterministic SVG timeline.
// ?debug → step with window.__step for capture. ?from=<sec> starts later (checks).
import { el, inkDefs, run, f } from '../../lib/ink.ts';
import { palette, applyPalette, rgb, type Palette } from '../../lib/daynight.ts';
import { smooth, clamp } from '../../lib/motion.ts';
import { W, H, tintAll, glowDef, type Scene, type SceneMaker } from '../commuter/kit.ts';
import { hook, town, isko, fame, promise, strange, fall, twist, ending, endCard } from './scenes.ts';
import TL from './timeline.json';

const MAKERS: Record<string, SceneMaker> = { hook, town, isko, fame, promise, strange, fall, twist, ending, endCard };

const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice' });
document.querySelector('#stage')!.appendChild(svg);
const { defs, filter } = inkDefs(svg, 'c');
glowDef(svg, 'warm', '#ffd48a'); glowDef(svg, 'red', '#ff4a3a'); glowDef(svg, 'green', '#5dff9a');
const grad = el('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
const g0 = el('stop', { offset: 0 }, grad), g1 = el('stop', { offset: 1 }, grad);
el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, fill: 'url(#sky)' }, svg);

interface Shot { scene: Scene; root: SVGGElement; start: number; dur: number; t0: number }
const shots: Shot[] = [];
let acc = 0;
for (const s of TL.shots as Array<{ scene: string; dur: number; opts?: Record<string, unknown>; t0?: number }>) {
  const root = el('g', { style: 'display:none' }, svg);
  const ink = el('g', { filter }, root);
  const glow = el('g', { style: 'mix-blend-mode:screen;pointer-events:none' }, root);
  const top = el('g', {}, root);
  const scene = MAKERS[s.scene]({ ink, glow, top, filter }, s.dur, s.opts ?? {});
  if (scene.zoom) { const [z, cx, cy] = scene.zoom; root.setAttribute('transform', `translate(${cx * (1 - z)} ${cy * (1 - z)}) scale(${z})`); }
  shots.push({ scene, root, start: acc, dur: s.dur, t0: s.t0 ?? 0 });
  acc += s.dur;
}
const TOTAL = acc;

// overlay: big word-by-word captions (current word pops, neighbours small)
const ov = el('g', {}, svg);
const capT = el('text', { x: W / 2, y: 880, 'text-anchor': 'middle', 'font-family': 'Georgia, serif', 'font-weight': 700, 'font-size': 46, fill: '#ffffff', stroke: '#141414', 'stroke-width': 9, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, ov);
const cues = TL.cues as Array<{ t0: number; t1: number; text: string }>;
const q = new URLSearchParams(location.search);
const FROM = Number(q.get('from') ?? 0);
let last = -1;
run((tRaw, dt) => {
  const t = Math.min(tRaw + FROM, TOTAL - 1e-3);
  let i = shots.findIndex((s) => t >= s.start && t < s.start + s.dur);
  if (i < 0) i = shots.length - 1;
  const cur = shots[i];
  const lt = t - cur.start;
  const FADE = 0.35;
  const prev = i > 0 && lt < FADE ? shots[i - 1] : null;
  shots.forEach((s, k) => { s.root.style.display = (k === i || s === prev) ? '' : 'none'; });
  const P: Palette = palette(cur.scene.tau(clamp(lt / cur.dur, 0, 1)));
  applyPalette(svg, P); tintAll(P);
  g0.setAttribute('stop-color', rgb(P.top)); g1.setAttribute('stop-color', rgb(P.bottom));
  if (prev) prev.scene.draw(prev.dur + lt + prev.t0, dt, P);
  cur.scene.draw(lt + cur.t0, i !== last ? dt : dt, P);
  cur.root.setAttribute('opacity', f(prev ? smooth(0, FADE, lt) : 1));
  last = i;
  const cue = cues.find((k) => t >= k.t0 && t < k.t1);
  capT.textContent = cue ? cue.text : '';
  if (cue) { const k = smooth(cue.t0, cue.t0 + 0.08, t); capT.setAttribute('transform', `translate(${W / 2} 880) scale(${f(0.85 + 0.15 * k)}) translate(${-W / 2} -880)`); }
});
(window as unknown as { __total: number }).__total = TOTAL;
