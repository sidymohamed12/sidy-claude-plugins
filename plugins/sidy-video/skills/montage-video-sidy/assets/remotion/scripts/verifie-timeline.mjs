// Contrôle timeline.ts contre les règles de la chaîne. Erreur = code 1. --final : refuse aussi les temps estimés.
import * as T from "../src/timeline.ts";
const err = [], avis = [], s = (x) => x.toFixed(2) + " s", { MOTION: M } = T;
if (T.ESTIMATED) (process.argv.includes("--final") ? err : avis).push("ESTIMATED = true : temps estimés, pas de rendu final");
const E = [...T.ENTREES].sort((a, b) => a.t - b.t);
E.slice(1).forEach((e, i) => { const d = e.t - E[i].t;
  if (d < M.MIN_GAP_ENTRANCES_S - 1e-6) err.push(`${s(e.t)} « ${e.quoi} » entre ${s(d)} après « ${E[i].quoi} » (min ${s(M.MIN_GAP_ENTRANCES_S)})`);
  if (d > M.MAX_STILL_S) avis.push(`${s(E[i].t)} → ${s(e.t)} : ${s(d)} sans nouvelle entrée, l'image bouge-t-elle ?`); });
const proche = (t) => Math.min(...T.SFX.map((x) => Math.abs(x.t - t)));
for (const g of T.GESTURES) if (proche(g.t) > M.SOUND_TOL_S) err.push(`${s(g.t)} geste ${g.id} sans son à ±${M.SOUND_TOL_S} s`);
for (const r of T.RACCORDS) if (proche(r.t) > M.SOUND_TOL_S) avis.push(`${s(r.t)} raccord ${r.type} sans son`);
T.SEGMENTS.slice(1).forEach((x) => { if (!x.raccord) err.push(`entrée dans ${x.id} : coupe sèche, il faut un effet de transition`); else if (["persist", "morph"].includes(x.raccord)) avis.push(`entrée dans ${x.id} : ${x.raccord}, vérifie que l'objet qui se transforme est bien dessiné dans les deux scènes (sinon c'est un simple fondu)`); });
T.RACCORDS.slice(1).forEach((r, i) => { if (r.type === T.RACCORDS[i].type) err.push(`${s(r.t)} raccord ${r.type} deux fois de suite`); });
for (const k of ["splitMorph", "fillMorph", "stampMorph", "pageTurn"]) { const n = T.RACCORDS.filter((r) => r.type === k).length; if (n > 5) err.push(`${k} : ${n} fois (max 5)`); }
T.CAMERA.slice(1).forEach(([t, z], i) => { if (t <= T.CAMERA[i][0]) err.push(`caméra : clés dans le désordre à ${s(t)}`); if (z === T.CAMERA[i][1]) err.push(`caméra immobile avant ${s(t)}`); if (z > 1.12) avis.push(`caméra à ${z} à ${s(t)} (max 1,12)`); });
const F = [...T.SFX].sort((a, b) => a.t - b.t);
F.forEach((x, i) => F.slice(i + 1).forEach((y) => { if (x.f === y.f && y.t - x.t < 0.3) avis.push(`${s(y.t)} ${y.f} rejoué ${s(y.t - x.t)} après`); }));
for (const [n, l] of [["entrée", T.ENTREES], ["son", T.SFX], ["geste", T.GESTURES]]) for (const x of l) if (x.t < 0 || x.t > T.DURATION_S) err.push(`${n} hors de la vidéo : ${s(x.t)}`);
const face = T.SEGMENTS.filter((x) => x.kind === "face").reduce((a, x) => a + x.dur, 0);
console.log(`Durée ${s(T.DURATION_S)} · face ${Math.round((100 * face) / T.DURATION_S)} % · ${T.ENTREES.length} entrées · ${T.RACCORDS.length} raccords · ${T.SFX.length} sons`);
avis.forEach((a) => console.log("  à voir :", a)); err.forEach((a) => console.log("  ERREUR :", a));
console.log(err.length ? `${err.length} erreur(s)` : "Règles respectées"); process.exit(err.length ? 1 : 0);
