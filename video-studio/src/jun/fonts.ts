import { continueRender, delayRender, staticFile } from "remotion";

export const FONT = "JunInter";
let loaded: Promise<void> | null = null;

/** Loads the bundled Inter weights once (needed before drawing canvas textures). */
export const loadFonts = () => {
  if (loaded) return loaded;
  const handle = delayRender("Loading fonts");
  const faces = [
    ["Inter-SemiBold.otf", "600"],
    ["Inter-ExtraBold.otf", "800"],
    ["Inter-Black.otf", "900"],
  ].map(([file, weight]) => new FontFace(FONT, `url(${staticFile("fonts/" + file)})`, { weight }));
  loaded = Promise.all(faces.map((f) => f.load())).then((fs) => {
    fs.forEach((f) => document.fonts.add(f));
    continueRender(handle);
  });
  return loaded;
};
