import timeline from "./timeline.json";
export { lerp, lerp3, pop, prog, rand } from "../jun/util";
export const TL = timeline;
export type SceneData = (typeof timeline.scenes)[number];
export const EV = timeline.events;
export const FPS = timeline.fps;
export const sceneAt = (frame: number) => {
  const s = TL.scenes.findLast((sc) => frame >= sc.from) ?? TL.scenes[0];
  return { scene: s, t: (frame - s.from) / FPS };
};
/** absolute time (s) of a scene-relative event */
export const abs = (sceneId: number, t: number) => TL.scenes[sceneId - 1].start + t;
export const peso = (n: number) => "₱" + Math.round(n).toLocaleString("en-US");
