// node scripts/stills.mjs <compositionId> <frame,frame,...> <outDir>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [id, frames, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { chromiumOptions: { gl: process.env.GL ?? "swiftshader" }, browserExecutable: process.env.BROWSER || null };
const composition = await selectComposition({ serveUrl, id, ...opts });
for (const f of frames.split(",").map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: path.join(outDir, `f${String(f).padStart(4, "0")}.png`), scale: 0.5, ...opts });
  console.log("frame", f);
}
