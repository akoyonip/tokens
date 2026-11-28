import { continueRender, delayRender, staticFile } from "remotion";
import { loadFonts as loadInter, FONT as INTER } from "../jun/fonts";

export const POP = "SalePoppins";
/** Display stack: Poppins (rounded heavy, like the reference) with Inter as fallback for ₱ */
export const DISPLAY = `${POP}, ${INTER}, Inter, sans-serif`;
let p: Promise<void> | null = null;
export const loadSaleFonts = () => {
  if (p) return p;
  const h = delayRender("sale fonts");
  const faces = ["700", "800", "900"].map((w) => new FontFace(POP, `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, { weight: w }));
  p = Promise.all([loadInter(), ...faces.map((f) => f.load().then((ff) => { document.fonts.add(ff); }))]).then(() => continueRender(h));
  return p;
};
