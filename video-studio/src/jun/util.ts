import { Easing, interpolate } from "remotion";
import timeline from "./timeline.json";

export const TL = timeline;
export type SceneData = (typeof timeline.scenes)[number];
export const EV = timeline.events;
export const FPS = timeline.fps;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** 0→1 between t0 and t1 seconds, eased */
export const prog = (t: number, t0: number, t1: number, ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [t0, t1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: number[], b: number[], k: number): [number, number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** damped spring pop 0→1 starting at t0 (seconds) */
export const pop = (t: number, t0: number, speed = 9) => {
  const x = t - t0;
  if (x <= 0) return 0;
  return 1 - Math.exp(-x * speed) * Math.cos(x * speed * 1.4);
};
/** deterministic pseudo-random */
export const rand = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const sceneAt = (frame: number) => {
  const s = TL.scenes.findLast((sc) => frame >= sc.from) ?? TL.scenes[0];
  return { scene: s, t: (frame - s.from) / FPS };
};
export const peso = (n: number) => "₱" + Math.round(n).toLocaleString("en-US");
