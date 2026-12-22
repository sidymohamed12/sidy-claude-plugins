// Raccourcis communs. Courbes lentes-rapides-lentes seulement.
import { Easing, getStaticFiles, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "./timeline.ts";

export const C = {
  bg: "#0F1217", card: "#161B22", orange: "#E8803A", yellow: "#FFD84A", red: "#FF3B30", green: "#34C759",
  blue: "#5AA9FF", text: "#E6EDF3", muted: "#8B949E", ink: "#0B0D10",
};
/** Accent sur les prises face : passe à C.yellow si Sidy porte de l'orange. */
export const ACCENT_FACE = C.orange;

export const EZ = Easing.bezier(0.65, 0, 0.35, 1); // défaut
export const EZS = Easing.bezier(0.83, 0, 0.17, 1); // caméra, raccords
export const EZO = Easing.bezier(0.22, 0.61, 0.36, 1); // arrivée d'un objet déjà lancé

/** Temps GLOBAL en secondes. Les scènes ne sont pas dans des <Sequence>, donc tout partage ce temps. */
export const useT = () => useCurrentFrame() / FPS;
export const fr = (s: number) => Math.round(s * FPS);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ip = (t: number, inp: number[], out: number[], easing = EZ) =>
  interpolate(t, inp, out, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
/** Progression 0 → 1 à partir de `at`, en `dur` secondes. */
export const pr = (t: number, at: number, dur: number, easing = EZ) => ip(t, [at, at + dur], [0, 1], easing);
/** Apparition 0 → 108 → 100 % en 9 images. */
export const pop = (t: number, at: number) => (t < at + 0.2 ? 1.08 * pr(t, at, 0.2) : lerp(1.08, 1, pr(t, at + 0.2, 0.1)));
/** Flou de mouvement (px) d'après une vitesse en px/s. */
export const mblur = (pxs: number, k = 0.012, max = 28) => Math.min(max, Math.abs(pxs) * k);
export const rnd = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
/** Un texte devient un autre, de gauche à droite. */
export const scramble = (from: string, to: string, t: number, at: number, dur = 0.45) => {
  const p = pr(t, at, dur);
  if (p <= 0) return from;
  if (p >= 1) return to;
  const n = Math.round(p * to.length);
  return to.slice(0, n) + from.slice(n);
};
/** Position de la main à l'instant t, d'après les relevés de GESTURES. */
export const mainAt = (k: readonly { t: number; x: number; y: number }[], t: number) => {
  if (k.length === 1) return { x: k[0].x, y: k[0].y };
  const ts = k.map((q) => q.t);
  return { x: ip(t, ts, k.map((q) => q.x)), y: ip(t, ts, k.map((q) => q.y)) };
};
/** Contour noir des textes posés sur une prise. */
export const STROKE = (w = 4) => [[1, 1], [-1, -1], [1, -1], [-1, 1]].map(([x, y]) => `${x * w}px ${y * w}px 0 #000`).join(", ") + `, 0 ${w * 2}px ${w * 5}px rgba(0,0,0,.5)`;
/** Le média est-il dans public/ ? Sinon : silhouette ou silence, jamais un plantage. */
export const existe = (p: string) => getStaticFiles().some((f) => f.name === p);
