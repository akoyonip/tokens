import { useMemo } from "react";
import * as THREE from "three";
import { FONT } from "../fonts";

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const cache = new Map<string, THREE.CanvasTexture>();

/** Canvas-drawn texture, cached by key (deterministic, no network). */
export const makeTex = (key: string, w: number, h: number, draw: Draw) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  if (cache.size > 300) cache.delete(cache.keys().next().value!);
  return t;
};
export const useTex = (key: string, w: number, h: number, draw: Draw) =>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useMemo(() => makeTex(key, w, h, draw), [key]);

export const font = (weight: number, px: number) => `${weight} ${px}px ${FONT}, Inter, sans-serif`;
export const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};
export const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, weight: number, px: number, color: string, align: CanvasTextAlign = "center") => {
  c.font = font(weight, px);
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, x, y);
};
