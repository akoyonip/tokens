// A line-art person in figure space (feet on y 120, facing +x, hip above x 40).
// One factory for Migs and every commuter in the film: gait-driven legs, a shirt
// drawn around the hip, arms on springs or reaching for a target, optional
// backpack, coffee cup, cap or long hair. Upper body can lean (bowing, kissing).
import { el, pen, shape, blot, paint, limb, solid, shoe, place, f, PEN, type Vec } from '../../lib/ink.ts';
import { gait, type Gait, type Pose } from '../../lib/gait.ts';
import { spring, clamp, wobble } from '../../lib/motion.ts';
import { nightTint, type Palette } from '../../lib/daynight.ts';

export interface PersonOpts {
  shirt?: string; pants?: string; hair?: 'short' | 'long' | 'bun' | 'cap' | 'bald';
  bag?: string | null; cup?: boolean; kind?: 'walk' | 'run' | 'shuffle'; period?: number; skirt?: boolean; kid?: boolean;
}
export type ArmCtl = { mode: 'swing' } | { mode: 'reach'; to: Vec } | { mode: 'hang'; ang: number };

export interface DrawOpts { y: number; scale: number; P: Palette; dt: number; go?: number; lean?: number; near?: ArmCtl; far?: ArmCtl; t: number; shades?: number; tears?: number }
export interface Person {
  g: SVGGElement; x: number; dir: 1 | -1; phase: number; gait: Gait;
  /** advance walk by dt at go∈[0,1]; returns pose */
  step(dt: number, go: number): Pose;
  draw(o: DrawOpts): void;
}

export function person(parent: Element, opts: PersonOpts = {}): Person {
  const { shirt = '#3d6a8a', pants = '#2b2f3a', hair = 'short', bag = null, cup = false, kind = 'walk', skirt = false, kid = false } = opts;
  const g = el('g', {}, parent);
  const farArm = limb(g, 3.6), farSleeve = solid(limb(g, 4.6), shirt);
  const legs = [solid(limb(g, 4.4), pants), solid(limb(g, 4.4), pants)];
  const shoes = [blot(g), blot(g)];
  const up = el('g', {}, g);
  const bagP = bag ? paint(up, bag, PEN * 0.8) : null;
  const skirtP = skirt ? paint(g, pants, PEN) : null;
  const body = paint(up, shirt, PEN);
  const collar = pen(up, PEN * 0.7);
  const strap = bag ? pen(up, PEN * 1.1) : null;
  const longHair = hair === 'long' ? blot(up) : null;
  const HS = kid ? 1.45 : 1;
  const head = el('ellipse', { rx: 3.6 * HS, ry: 4.6 * HS, class: 'pp', fill: '#fdfdfc', stroke: 'currentColor', 'stroke-width': PEN }, up);
  const hairP = blot(up);
  const shadesP = blot(up), tearsP = el('path', { fill: '#8fc7ff', stroke: 'currentColor', 'stroke-width': PEN * 0.4 }, up);
  const nearArm = limb(up, 3.6), nearSleeve = solid(limb(up, 4.6), shirt);
  const cupP = cup ? shape(up, PEN * 0.8) : null, lid = cup ? blot(up) : null;
  const steam = cup ? [pen(up, PEN * 0.6), pen(up, PEN * 0.6)] : [];
  const gt = gait({ kind, ...(opts.period ? { period: opts.period } : {}) });
  const arms = [spring(60, 9), spring(60, 9)], bagS = spring(50, 6);
  if (skirtP) legs.forEach((l) => g.insertBefore(l.g, up));

  const P_ = {
    g, x: 0, dir: 1 as 1 | -1, phase: Math.random(), gait: gt,
    step(dt: number, go: number) { P_.phase += (dt / gt.period) * go; P_.x += P_.dir * gt.speed * dt * go * curScale; return gt.pose(P_.phase, go); },
    draw(o: DrawOpts) {
      curScale = o.scale;
      const go = o.go ?? 1, P = o.P, dt = o.dt;
      place(g, P_.x, o.y, P_.dir, o.scale);
      const p = gt.pose(P_.phase, go), b = p.bob;
      p.feet.forEach((fo, i) => { legs[i].draw([p.hip, fo.knee, fo.ankle], [0.3, 0.8]); shoe(shoes[i], fo.ankle, fo.pitch); });
      g.insertBefore(legs[p.front].g, skirtP ?? up); g.insertBefore(shoes[p.front], skirtP ?? up);
      for (const n of [body, farSleeve.g.querySelector('path'), nearSleeve.g.querySelector('path')]) n?.setAttribute('fill', nightTint(shirt, P));
      legs.forEach((l) => l.g.querySelector('path')?.setAttribute('fill', nightTint(pants, P)));
      const lean = o.lean ?? 0;
      up.setAttribute('transform', `rotate(${f(lean)} 40 ${f(p.hip[1])})`);
      const sh: Vec = [41, 41 + b];
      if (skirtP) {
        const kF = p.feet[p.front].knee, aF = p.feet[p.front].ankle, aB = p.feet[1 - p.front].ankle;
        skirtP.setAttribute('fill', nightTint(pants, P));
        skirtP.setAttribute('d', `M${f(33)} ${f(74 + b)} L${f(47)} ${f(74 + b)} Q${f(Math.max(kF[0] + 3, 48))} ${f(88 + b)} ${f(Math.max(aF[0] - 3, 46))} ${f(100)} L${f(Math.min(aB[0] + 2, 32))} ${f(101)} Q${f(31)} ${f(88 + b)} ${f(33)} ${f(74 + b)}Z`);
      }
      if (bagP && bag) {
        bagP.setAttribute('fill', nightTint(bag, P));
        const bl = bagS.step(b * 0.8, dt);
        bagP.setAttribute('d', `M31 ${f(44 + b)} Q25 ${f(46 + bl)} 25.5 ${f(60 + bl)} Q26 ${f(70 + bl)} 32 ${f(70 + bl)} L35 ${f(70 + b)} L35 ${f(44 + b)}Z`);
        strap!.setAttribute('d', `M${f(sh[0] - 3)} ${f(sh[1] + 0.4)} Q${f(sh[0] + 2)} ${f(sh[1] + 12)} ${f(sh[0] - 2)} ${f(sh[1] + 22)}`);
      }
      body.setAttribute('d', `M${f(sh[0] - 7)} ${f(sh[1] + 1.5)} Q${f(sh[0] - 1)} ${f(sh[1] - 2.2)} ${f(sh[0] + 5.5)} ${f(sh[1] + 1.5)} Q${f(sh[0] + 7.2)} ${f(60 + b)} ${f(sh[0] + 6.4)} ${f(79 + b)} L${f(sh[0] - 8.6)} ${f(79.6 + b)} Q${f(sh[0] - 8.6)} ${f(60 + b)} ${f(sh[0] - 7)} ${f(sh[1] + 1.5)}Z`);
      collar.setAttribute('d', `M${f(sh[0] - 2)} ${f(sh[1] - 0.6)} L${f(sh[0] + 1.6)} ${f(sh[1] + 4)} L${f(sh[0] + 4.6)} ${f(sh[1] + 0.4)}`);
      const hc: Vec = [42.4, 31.4 + b];
      head.setAttribute('cx', f(hc[0])); head.setAttribute('cy', f(hc[1]));
      const hc2: Vec = [hc[0], hc[1] - (HS - 1) * 4]; head.setAttribute('cy', f(hc2[1]));
      const H = (dx: number, dy: number) => `${f(hc2[0] + dx * HS)} ${f(hc2[1] + dy * HS)}`;
      const sh_ = o.shades ?? 0;
      shadesP.setAttribute('d', sh_ > 0.01 ? `M${H(-0.5, -2.2 + (1 - sh_) * -5)} L${H(5.2, -2.2 + (1 - sh_) * -5)} L${H(5, 0.6 + (1 - sh_) * -5)} Q${H(3.4, 1.6 + (1 - sh_) * -5)} ${H(2.4, 0.4 + (1 - sh_) * -5)} L${H(1.6, 0.4 + (1 - sh_) * -5)} Q${H(0.4, 1.4 + (1 - sh_) * -5)} ${H(-0.5, 0 + (1 - sh_) * -5)}Z M${H(-0.5, -1.6)} L${H(-3.4, -2.2)}` : '');
      const tr = o.tears ?? 0;
      tearsP.setAttribute('d', tr > 0.01 ? [0, 1].map((k) => { const ph = ((o.t * 1.3 + k * 0.5) % 1); return `M${H(2.6, 0.5 + ph * 7)} q-1 1.8 0 2.4 q1 -0.6 0 -2.4Z`; }).join(' ') : '');
      tearsP.setAttribute('opacity', f(tr));
      if (hair === 'short') hairP.setAttribute('d', `M${H(-4, -0.4)} Q${H(-4.6, -6.4)} ${H(0.4, -5.6)} Q${H(4.6, -5.4)} ${H(3.8, -2.4)} Q${H(0, -3.8)} ${H(-2.2, -1.6)} L${H(-2.8, 1.4)}Z`);
      else if (hair === 'cap') hairP.setAttribute('d', `M${H(-4.2, -1)} Q${H(-4, -6.6)} ${H(0.4, -6.4)} Q${H(4, -6.2)} ${H(4, -2.6)} L${H(8.6, -2.2)} L${H(8.4, -1.2)} L${H(-4.2, -1)}Z`);
      else if (hair === 'bun') hairP.setAttribute('d', `M${H(-4.2, 0)} Q${H(-4.6, -6.4)} ${H(0.4, -5.6)} Q${H(4.4, -5.2)} ${H(3.8, -2.2)} Q${H(0, -3.6)} ${H(-2.4, -1.4)} L${H(-3, 2)}Z M${H(-4.6, -6.6)} a2.6 2.6 0 1 0 0.1 0Z`);
      else if (hair === 'long') { hairP.setAttribute('d', `M${H(-4.2, 0)} Q${H(-4.6, -6.4)} ${H(0.4, -5.6)} Q${H(4.4, -5.2)} ${H(3.8, -2.2)} Q${H(0, -3.6)} ${H(-2.4, -1.4)}Z`); longHair!.setAttribute('d', `M${H(-4.4, -2)} Q${H(-6, 6)} ${H(-4.6, 12)} L${H(-1.4, 11)} Q${H(-1.6, 4)} ${H(-1, -1)}Z`); }
      else hairP.setAttribute('d', '');
      // arms
      const legSwing = (p.feet[0].ankle[0] - 40) / (gt.stride / 2);
      const shF: Vec = [sh[0] - 1, sh[1] + 2], shN: Vec = [sh[0] + 1.6, sh[1] + 2.4];
      const solveArm = (ctl: ArmCtl | undefined, s: Vec, sp: typeof arms[0], sign: number, amp: number) => {
        if (ctl && ctl.mode === 'reach') {
          const to = ctl.to, dx = to[0] - s[0], dy = to[1] - s[1], d = Math.min(Math.hypot(dx, dy), 32.5);
          const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
          const hand: Vec = [s[0] + ux * d, s[1] + uy * d];
          const bend = Math.sqrt(Math.max(0, 16.5 * 16.5 - (d / 2) * (d / 2)));
          const elb: Vec = [(s[0] + hand[0]) / 2 - uy * bend * -1 * 0.9, (s[1] + hand[1]) / 2 + ux * bend * -1 * 0.9 + bend * 0.4];
          sp.step(0, dt);
          return [s, elb, hand] as Vec[];
        }
        const target = ctl && ctl.mode === 'hang' ? ctl.ang : sign * legSwing * amp * go;
        const a = sp.step(target, dt) * Math.PI / 180;
        const elb: Vec = [s[0] + 17 * Math.sin(a), s[1] + 17 * Math.cos(a)];
        return [s, elb, [elb[0] + 16 * Math.sin(a + 0.2), elb[1] + 16 * Math.cos(a + 0.2)]] as Vec[];
      };
      const F = solveArm(o.far, shF, arms[0], -1, 16);
      farArm.draw(F, [0.2, 0.5]);
      farSleeve.draw([F[0], [F[0][0] + (F[1][0] - F[0][0]) * 0.42, F[0][1] + (F[1][1] - F[0][1]) * 0.42]], [0, 0]);
      let N: Vec[];
      if (cup && (!o.near || o.near.mode === 'swing')) {
        const a = arms[1].step(legSwing * 5 * go, dt) * Math.PI / 180;
        const elb: Vec = [shN[0] + 16 * Math.sin(a), shN[1] + 16 * Math.cos(a)];
        N = [shN, elb, [elb[0] + 14, elb[1] - 4]];
      } else N = solveArm(o.near, shN, arms[1], 1, 14);
      nearArm.draw(N, [0.2, 0.4]);
      nearSleeve.draw([N[0], [N[0][0] + (N[1][0] - N[0][0]) * 0.42, N[0][1] + (N[1][1] - N[0][1]) * 0.42]], [0, 0]);
      if (cupP && lid) {
        const hd = N[2];
        cupP.setAttribute('d', `M${f(hd[0] - 3)} ${f(hd[1] - 7)} L${f(hd[0] + 3)} ${f(hd[1] - 7)} L${f(hd[0] + 2.2)} ${f(hd[1] + 3)} L${f(hd[0] - 2.2)} ${f(hd[1] + 3)}Z`);
        lid.setAttribute('d', `M${f(hd[0] - 3.6)} ${f(hd[1] - 7)} L${f(hd[0] + 3.6)} ${f(hd[1] - 7)} L${f(hd[0] + 3)} ${f(hd[1] - 9)} L${f(hd[0] - 3)} ${f(hd[1] - 9)}Z`);
        steam.forEach((s, i) => {
          const s0 = (o.t * 0.8 + i * 0.5) % 1, sx = hd[0] - 1 + i * 2, sy = hd[1] - 10;
          s.setAttribute('d', `M${f(sx)} ${f(sy - s0 * 4)} q${f(-2 - wobble(o.t + i) * 2)} -3 0 -6 q${f(2 + wobble(o.t * 1.3 + i))} -3 0 -6`);
          s.setAttribute('opacity', f(0.7 * Math.sin(Math.PI * s0)));
        });
      }
      void clamp;
    },
  };
  let curScale = 1;
  return P_;
}
