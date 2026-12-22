// Assemblage : scènes + raccords + HUD + sous-titres + voix + sons.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { CLIPS, IRIS, OV, SEGMENTS, SFX, VOICES, W, seg, type Raccord } from "./timeline.ts";
import { C, EZS, existe, fr, ip, lerp, pr, useT } from "./lib";
import { CameraRig, Vignette } from "./components/CameraRig";
import { Captions } from "./components/Captions";
import { Hud } from "./components/kit";
import { MEDAILLON, SCENES } from "./scenes";

/** La scène entrante passe par-dessus la précédente pendant OV ; celle qui part continue de bouger dessous.
 *  p : 0 → 1 sur la durée du raccord. x / y / z = position et taille ; bx / by = flou dans le SENS du mouvement. */
type Fx = { x?: number; y?: number; z?: number; rot?: number; bx?: number; by?: number; o?: number; clip?: string; zi?: number };
const entree = (type: Raccord | undefined, p: number): Fx => {
  if (!type || p >= 1) return {};
  const f = Math.sin(p * Math.PI), o = Math.min(1, p * 1.8), cache = p < 0.5 ? 0 : 1, q = Math.max(0, p * 2 - 1);
  switch (type) {
    case "dollyThrough": case "zoomCut": return { o, z: lerp(0.72, 1, p), bx: 10 * f, by: 10 * f };
    case "dollyBack": return { o, z: lerp(1.3, 1, p), bx: 10 * f, by: 10 * f };
    case "whipPan": return { x: lerp(1080, 0, p), bx: 60 * f };
    case "whipUp": return { y: lerp(1920, 0, p), by: 60 * f };
    case "roll": return { o: cache, rot: lerp(-16, 0, p), z: lerp(1.55, 1, p), bx: 22 * f, by: 22 * f };
    case "iris": return { clip: `circle(${lerp(0, 1400, p)}px at ${IRIS.x}px ${IRIS.y}px)` };
    // la main remplit l'image au milieu du raccord : le changement de plan est caché derrière elle
    case "handCover": case "handReveal": return { o: cache, z: lerp(1.24, 1, q), bx: lerp(26, 0, q), by: lerp(26, 0, q) };
    case "shrinkToMedallion": return {}; // la carte est déjà dessous ; c'est la prise qui rétrécit (sortie)
    default: return { o }; // matchMorph, pageTurn… : la transformation est dessinée dans la scène
  }
};
const sortie = (type: Raccord | undefined, p: number): Fx => {
  if (!type || p <= 0) return {};
  const f = Math.sin(p * Math.PI), q = Math.min(1, p * 2);
  switch (type) {
    case "dollyThrough": case "zoomCut": return { z: lerp(1, 1.9, p), bx: 12 * p, by: 12 * p };
    case "dollyBack": return { z: lerp(1, 0.8, p) };
    case "whipPan": return { x: lerp(0, -1080, p), bx: 60 * f };
    case "whipUp": return { y: lerp(0, -1920, p), by: 60 * f };
    case "roll": return { rot: lerp(0, 16, p), z: lerp(1, 1.55, p), bx: 22 * f, by: 22 * f };
    case "handCover": case "handReveal": return { z: lerp(1, 1.14, q), y: lerp(0, -40, q), bx: 26 * q, by: 26 * q };
    case "shrinkToMedallion": return { zi: 2, clip: `circle(${lerp(1250, MEDAILLON.r, p)}px at ${MEDAILLON.x}px ${MEDAILLON.y}px)` };
    default: return {};
  }
};
const Passage: React.FC<{ id: string; fx: Fx; children: React.ReactNode }> = ({ id, fx, children }) => {
  const { x = 0, y = 0, z = 1, rot = 0, bx = 0, by = 0 } = fx, flou = bx > 0.3 || by > 0.3;
  return <AbsoluteFill style={{ zIndex: fx.zi, opacity: fx.o, clipPath: fx.clip, transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${z})`, filter: flou ? `url(#${id})` : undefined }}>
    {flou && <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} /></filter></svg>}
    {children}
  </AbsoluteFill>;
};
const Scenes: React.FC = () => {
  const t = useT();
  return <>{SEGMENTS.map((s, i) => {
    const S = SCENES[s.id], next = SEGMENTS[i + 1];
    if (!S) throw new Error(`scène sans composant : ${s.id}`);
    if ((i > 0 && t < s.at - OV) || (next && t >= next.at)) return null;
    const pi = i === 0 ? 1 : pr(t, s.at - OV, OV, EZS), po = next ? pr(t, next.at - OV, OV, EZS) : 0;
    return <Passage key={s.id} id={`s-${s.id}`} fx={sortie(next?.raccord, po)}><Passage id={`e-${s.id}`} fx={entree(s.raccord, pi)}><S /></Passage></Passage>;
  })}</>;
};
const Fil: React.FC = () => {
  const t = useT();
  if (t >= seg("FIN").at - OV) return null;
  const parts = Math.round(lerp(1, 12, pr(t, W("P1", "boîtes"), 0.5)));
  return <Hud infos={[{ nom: "BOÎTES", val: parts }, ...(t >= W("P1", "qu'une") ? [{ nom: "PRISES", val: 1 }] : [])]} />;
};
const Voix: React.FC = () => <>{[...CLIPS, ...VOICES].filter((c) => existe(c.src)).map((c) => {
  const s = seg(c.id), n = fr(s.dur);
  return <Sequence key={c.id} from={fr(s.at)} durationInFrames={n} layout="none"><Audio src={staticFile(c.src)} volume={(f) => Math.min(ip(f, [0, 2], [0, 1]), ip(f, [n - 2, n], [1, 0]))} /></Sequence>;
})}</>;
const Sons: React.FC = () => <>{SFX.filter((s) => existe(`05_sfx/${s.f}.wav`)).map((s, i) => (
  <Sequence key={i} from={fr(s.t)} layout="none" name={`${s.f} · ${s.pour}`}><Audio src={staticFile(`05_sfx/${s.f}.wav`)} volume={s.g} /></Sequence>
))}</>;

export const Montage: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <CameraRig><Scenes /></CameraRig>
    <Vignette /><Fil /><Captions /><Voix /><Sons />
  </AbsoluteFill>
);
export const PisteSFX: React.FC = () => <AbsoluteFill><Sons /></AbsoluteFill>;
