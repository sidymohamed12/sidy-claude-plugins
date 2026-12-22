// Scènes d'EXEMPLE : un composant par scène, temps global (useT), repères pris avec W("scène", "mot").
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GESTURES, W, seg } from "../timeline.ts";
import { C, EZS, existe, lerp, mainAt, pop, pr, rnd, useT } from "../lib";
import { Layered } from "../components/Layered";
import { Definition, Mot } from "../components/kit";
import { HOOK, SUB } from "../fonts";

const MOIS = ["JAN", "FÉV", "MAR", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];
const Boite: React.FC<{ x: number; y: number; w: number; h: number; s?: string; on: number; gris: number }> = ({ x, y, w, h, s, on, gris }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", border: `5px solid ${C.ink}`, borderRadius: 8,
    background: on > 0.5 ? C.orange : "#fff", opacity: 1 - 0.45 * gris, color: C.ink, fontFamily: SUB, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{s}</div>
);

const P1: React.FC = () => {
  const t = useT(), g = GESTURES[0], m = mainAt(g.main, t), cut = pr(t, g.t, 0.5, EZS), un = pr(t, W("P1", "qu'une"), 0.3);
  return (
    <Layered id="P1" behind={<Mot s="12" y={130} size={300} />} front={MOIS.map((_, i) => {
      const c = i % 6, l = Math.floor(i / 6), e = EZS(Math.min(1, Math.max(0, cut * 1.15 - 0.15 * rnd(i)))); // les morceaux restent et s'écartent
      return <Boite key={i} x={lerp(m.x - 105 + c * 35, 120 + c * 135, e)} y={lerp(m.y - 60 + l * 60, 1080 + l * 150, e)} w={lerp(35, 115, e)} h={lerp(60, 130, e)} on={i === 10 ? un : 0} gris={i === 10 ? 0 : un} />;
    })} />
  );
};
const L1: React.FC = () => {
  const t = useT(), a = W("L1", "boîte"), o = pr(t, W("L1", "prends"), 0.4), d = W("L1", "bonne");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {MOIS.map((s, i) => <Boite key={s} s={s} x={150 + (i % 4) * 200} y={430 + Math.floor(i / 4) * 190 - (i === 10 ? 30 * o : 0)} w={170} h={150} on={i === 10 ? o : 0} gris={i === 10 ? 0 : Math.max(o, 0.6 * (1 - pr(t, a, 0.4)))} />)}
      {t >= d && <Definition x={90} y={1080} terme="TRIER" texte="ranger une fois, pour trouver vite ensuite." p={pr(t, d, 1.6)} k={pop(t, d)} />}
    </AbsoluteFill>
  );
};
/** Place du médaillon : la dernière prise rétrécit jusqu'à ce cercle (visage centré dedans, à régler selon le cadrage). */
export const MEDAILLON = { x: 540, y: 700, r: 215 };
/** Carte de fin. Dépose public/medaillon.jpg (image nette de la dernière prise). */
const Fin: React.FC = () => {
  const t = useT(), at = seg("FIN").at, { x, y, r } = MEDAILLON;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {t >= at + 0.5 && <div style={{ position: "absolute", top: 1010, width: 1080, textAlign: "center", fontFamily: HOOK, fontSize: 96, lineHeight: 1.1, color: C.orange, transform: `scale(${pop(t, at + 0.5)})` }}>ET TOI, TU TRIES ?<div style={{ fontSize: 62, color: C.text }}>DIS-LE EN COMMENTAIRE</div></div>}
      {t >= at + 1 && <div style={{ position: "absolute", top: 1330, width: 1080, textAlign: "center", fontFamily: SUB, fontWeight: 900, fontSize: 54, color: C.text, transform: `scale(${pop(t, at + 1)})` }}>@sidymohamed_12</div>}
      <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", boxSizing: "border-box", border: `12px solid ${C.orange}`, background: "#2A313C" }}>
        {existe("medaillon.jpg") && <Img src={staticFile("medaillon.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
    </AbsoluteFill>
  );
};
export const SCENES: Record<string, React.FC> = { P1, L1, FIN: Fin };
