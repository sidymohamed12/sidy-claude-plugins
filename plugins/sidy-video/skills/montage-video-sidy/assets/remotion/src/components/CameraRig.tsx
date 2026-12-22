// Caméra jamais immobile : zoom de CAMERA lissé sur ±0,2 s, flottement continu, petit coup sur chaque geste.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CAMERA, FPS, GESTURES } from "../timeline.ts";
import { EZ, EZS, ip, rnd, useT } from "../lib";

const zoom = (t: number) => {
  let k = 0;
  for (let i = -6; i <= 6; i++) k += ip(t + i / FPS, CAMERA.map((c) => c[0]), CAMERA.map((c) => c[1]));
  return k / 13;
};
const coup = (t: number) => Math.min(0.08, GESTURES.reduce((s, g) => {
  const d = t - g.t;
  return d < 0 || d > 0.6 ? s : s + 0.035 * (d < 0.09 ? EZ(d / 0.09) : 1 - EZS((d - 0.09) / 0.51));
}, 0));

/** `chocs` : instants d'un vrai choc (objet lourd qui se pose). Tremblement amorti, 6 images. */
export const CameraRig: React.FC<{ chocs?: number[]; children: React.ReactNode }> = ({ chocs = [], children }) => {
  const t = useT();
  const c = chocs.find((x) => t >= x && t <= x + 0.2);
  const k = c === undefined ? 0 : (1 - (t - c) / 0.2) ** 2, n = Math.floor(t * FPS);
  const x = Math.sin(t * 0.7) * 5 + (rnd(n * 3.1) - 0.5) * 30 * k, y = Math.cos(t * 0.53) * 4 + (rnd(n * 7.7) - 0.5) * 24 * k;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${(1.012 + zoom(t) - 1) * (1 + coup(t))})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Vignette: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 240px rgba(0,0,0,.45)" }} />;
