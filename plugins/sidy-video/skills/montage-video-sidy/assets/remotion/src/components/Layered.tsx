// Prise face en couches : décor → derrière → Sidy détouré → devant. Prise et détourage partagent la même Sequence.
import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile } from "remotion";
import { CLIPS, OV, seg } from "../timeline.ts";
import { C, existe, fr } from "../lib";
import { SUB } from "../fonts";

const Video: React.FC<{ id: string; matte?: boolean }> = ({ id, matte }) => {
  const c = CLIPS.find((x) => x.id === id), s = seg(id), src = matte ? c?.matte : c?.src;
  if (!src) return null;
  const from = Math.max(0, fr(s.at - OV)), gel = fr(s.at) - from; // pendant le raccord d'entrée : première image tenue
  const V = <OffthreadVideo src={staticFile(src)} muted transparent={!!matte} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <>
      {gel > 0 && <Sequence from={from} durationInFrames={gel}><Figee>{V}</Figee></Sequence>}
      <Sequence from={fr(s.at)}>{V}</Sequence>
    </>
  );
};
const Figee: React.FC<{ children: React.ReactNode }> = ({ children }) => <Freeze frame={0}><AbsoluteFill>{children}</AbsoluteFill></Freeze>;

const Silhouette: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <circle cx={540} cy={860} r={130} fill="#4A5566" /><path d="M250 1920 Q250 1040 540 1040 Q830 1040 830 1920Z" fill="#4A5566" />
    <text x={540} y={1300} fill={C.text} fontSize={54} fontFamily={SUB} fontWeight={900} textAnchor="middle">{`PRISE ${id}`}</text>
  </svg>
);

export const Layered: React.FC<{ id: string; behind?: React.ReactNode; front?: React.ReactNode; dim?: number }> = ({ id, behind, front, dim = 0.1 }) => {
  const c = CLIPS.find((x) => x.id === id);
  const ok = !!c && existe(c.src), okM = !!c?.matte && existe(c.matte);
  return (
    <AbsoluteFill style={{ background: "#2A313C" }}>
      {ok && <Video id={id} />}
      <AbsoluteFill style={{ background: `rgba(10,12,16,${dim})` }} />
      {behind}
      {ok ? okM && <Video id={id} matte /> : <Silhouette id={id} />}
      {front}
    </AbsoluteFill>
  );
};
