// Dessins de la chaîne : aplats, contour noir épais, ombre orange décalée. Pilotés par des progressions, aucun temps en dur.
import React from "react";
import { C, STROKE } from "../lib";
import { HOOK, MONO, SUB } from "../fonts";

/** Mot énorme. À passer dans `behind` pour qu'il soit derrière la tête. */
export const Mot: React.FC<{ s: string; y: number; size?: number; color?: string; k?: number; blur?: number }> = ({ s, y, size = 260, color = C.orange, k = 1, blur = 0 }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", fontFamily: HOOK, fontSize: size, lineHeight: 1, color,
    textShadow: STROKE(6), transform: `scale(${k})`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, whiteSpace: "nowrap" }}>{s}</div>
);
export const Boite: React.FC<{ x: number; y: number; w: number; h?: number; k?: number; fond?: string; ombre?: string; children?: React.ReactNode }> = ({ x, y, w, h, k = 1, fond = C.card, ombre = C.orange, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", background: fond, border: `7px solid ${C.ink}`, borderRadius: 18,
    boxShadow: `14px 14px 0 ${ombre}`, padding: 26, color: C.text, transform: `scale(${k})` }}>{children}</div>
);
/** Définition : texte EXACT, révélé mot par mot (`p` de 0 à 1) ; la place est réservée dès le début. */
export const Definition: React.FC<{ x: number; y: number; w?: number; terme: string; texte: string; p: number; k?: number }> = ({ x, y, w = 860, terme, texte, p, k = 1 }) => {
  const m = texte.split(" "), n = Math.ceil(m.length * p);
  return (
    <Boite x={x} y={y} w={w} k={k}>
      <div style={{ fontFamily: HOOK, fontSize: 50, color: C.orange, lineHeight: 1.1 }}>{terme}</div>
      <div style={{ fontFamily: SUB, fontWeight: 800, fontSize: 36, lineHeight: 1.3 }}>{m.map((a, i) => <span key={i} style={{ opacity: i < n ? 1 : 0 }}>{a} </span>)}</div>
    </Boite>
  );
};
/** Extrait SQL / HTTP recopié tel quel. Refuse une ligne trop longue plutôt que de rapetisser le texte. */
export const Extrait: React.FC<{ x: number; y: number; w?: number; lignes: string[]; cles?: string[]; surligne?: string; k?: number }> = ({ x, y, w = 880, lignes, cles = [], surligne, k = 1 }) => {
  const long = lignes.find((l) => l.length > 38);
  if (long) throw new Error(`Extrait : plus de 38 caractères : ${long}`);
  return (
    <Boite x={x} y={y} w={w} k={k}>
      {lignes.map((l, i) => <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 35, lineHeight: 1.5, whiteSpace: "pre" }}>
        {l.split(/(\s+|[();])/).map((q, j) => <span key={j} style={{ color: q === surligne ? C.yellow : cles.includes(q) ? C.orange : C.text }}>{q}</span>)}</div>)}
    </Boite>
  );
};
export const Pastille: React.FC<{ x: number; y: number; s: string; allume?: boolean; k?: number }> = ({ x, y, s, allume, k = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, padding: "12px 30px", borderRadius: 60, border: `6px solid ${C.ink}`, background: allume ? C.orange : C.card,
    color: allume ? C.ink : C.text, fontFamily: SUB, fontWeight: 900, fontSize: 36, whiteSpace: "nowrap", transform: `scale(${k})` }}>{s}</div>
);
/** Fil permanent : trois informations au plus, texte ≥ 24 px. */
export const Hud: React.FC<{ infos: { nom: string; val: string | number }[] }> = ({ infos }) => {
  if (infos.length > 3) throw new Error("HUD : trois informations au plus");
  return (
    <div style={{ position: "absolute", left: 44, top: 136, padding: "14px 22px", background: C.card, border: `5px solid ${C.ink}`, borderRadius: 14, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.text }}>
      {infos.map((i) => <div key={i.nom}>{i.nom} <span style={{ color: C.orange }}>{i.val}</span></div>)}
    </div>
  );
};
