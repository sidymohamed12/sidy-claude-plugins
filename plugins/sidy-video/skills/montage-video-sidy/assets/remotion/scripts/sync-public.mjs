// Copie les médias du dossier vidéo dans public/ et liste ce qui manque. --strict : échoue s'il manque une prise ou une voix.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(".."), pub = path.resolve("public");
const SETS = [["01_prises", /\.(mp4|png|jpg)$/], ["01_prises/mattes", /_detoure\.webm$/], ["voix", /^vo_.*\.wav$/], ["03_images", /\.(svg|png|jpg)$/], ["05_sfx", /\.wav$/]];
let n = 0;
for (const [dir, re] of SETS) {
  const src = path.join(root, dir), dst = path.join(pub, dir);
  if (!fs.existsSync(src)) continue;
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src).filter((x) => re.test(x))) {
    const a = path.join(src, f), b = path.join(dst, f), s = fs.statSync(a);
    if (fs.existsSync(b) && fs.statSync(b).size === s.size && fs.statSync(b).mtimeMs >= s.mtimeMs) continue;
    fs.rmSync(b, { force: true }); fs.copyFileSync(a, b, fs.constants.COPYFILE_FICLONE); n++;
  }
}
fs.mkdirSync(pub, { recursive: true });
console.log(`public/ : ${n} fichier(s) copié(s)`);
const tl = fs.readFileSync("src/timeline.ts", "utf8");
const manque = (l) => [...new Set(l)].filter((p) => !fs.existsSync(path.join(pub, p)));
const media = manque([...tl.matchAll(/(?:src|matte): "([^"]+)"/g)].map((m) => m[1]));
const sons = manque([...tl.matchAll(/f: "(sfx_[^"]+)"/g)].map((m) => `05_sfx/${m[1]}.wav`));
if (media.length) console.log("Prises ou voix manquantes :", media.join(", "));
if (sons.length) console.log("Sons manquants (muets, à signaler à Sidy) :", sons.join(", "));
if (process.argv.includes("--strict") && media.length) process.exit(1);
