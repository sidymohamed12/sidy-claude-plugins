import React from "react";
import { Composition } from "remotion";
import { Montage, PisteSFX } from "./Montage";
import { DURATION_S, FPS, HEIGHT, WIDTH } from "./timeline";
const P = { durationInFrames: Math.round(DURATION_S * FPS), fps: FPS, width: WIDTH, height: HEIGHT };
export const Root: React.FC = () => (
  <>
    <Composition id="Montage" component={Montage} {...P} />
    <Composition id="PisteSFX" component={PisteSFX} {...P} />
  </>
);
