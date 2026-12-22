// npm run stills -- <t1,t2,…> [dossier] [échelle]   images fixes de « Montage » (temps en secondes)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [times, out = "out/stills", scale = "0.5"] = process.argv.slice(2);
if (!times) { console.error("usage : npm run stills -- 0.1,1.2,3 [dossier] [échelle]"); process.exit(1); }
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const b = await openBrowser("chrome", { browserExecutable: fs.existsSync(chrome) ? chrome : null, chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id: "Montage", puppeteerInstance: b });
for (const t of times.split(",")) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps)), output = path.join(out, `${Number(t).toFixed(2).padStart(6, "0")}s.png`);
  await renderStill({ composition, serveUrl, output, frame, scale: Number(scale), puppeteerInstance: b, overwrite: true });
  console.log(output);
}
await b.close({ silent: true });
