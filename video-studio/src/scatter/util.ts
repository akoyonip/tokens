import timeline from "./timeline.json";
export { clamp01, lerp, lerp3, peso, pop, prog, rand } from "../jun/util";

export const TL = timeline;
export type SceneData = (typeof timeline.scenes)[number];
export const EV = timeline.events;
export const FPS = timeline.fps;
export const sceneAt = (frame: number) => {
  const s = TL.scenes.findLast((sc) => frame >= sc.from) ?? TL.scenes[0];
  return { scene: s, t: (frame - s.from) / FPS };
};
