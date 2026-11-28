import { continueRender, delayRender, staticFile } from "remotion";
export const SERIF = "PayFreeSerif, 'Times New Roman', serif";
export const MONO = "PayMono, monospace";
let p: Promise<void> | null = null;
export const loadPayFonts = () => {
  if (p) return p;
  const h = delayRender("payslip fonts");
  const faces = [
    new FontFace("PayFreeSerif", `url(${staticFile("fonts/FreeSerifBold.ttf")})`, { weight: "700" }),
    new FontFace("PayFreeSerif", `url(${staticFile("fonts/FreeSerif.ttf")})`, { weight: "400" }),
    new FontFace("PayMono", `url(${staticFile("fonts/JetBrainsMono-Bold.ttf")})`, { weight: "700" }),
    new FontFace("PayMono", `url(${staticFile("fonts/JetBrainsMono-Medium.ttf")})`, { weight: "500" }),
  ];
  p = Promise.all(faces.map((f) => f.load().then((ff) => { document.fonts.add(ff); }))).then(() => continueRender(h));
  return p;
};
