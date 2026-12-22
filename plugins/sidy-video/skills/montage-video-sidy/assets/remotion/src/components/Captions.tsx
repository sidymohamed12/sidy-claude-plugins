// Sous-titres mot par mot, aux temps réels. Chaque mot garde sa place dès le départ : rien ne bouge ni ne se chevauche.
import React from "react";
import { KEYWORDS, seg } from "../timeline.ts";
import { WORDS_BY_SCENE, type Word } from "../words.ts";
import { ACCENT_FACE, STROKE, lerp, pr, useT } from "../lib";
import { SUB } from "../fonts";

type G = { at: number; to: number; words: Word[] };
const nz = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}'’]/gu, "");
const KW = new Set(KEYWORDS.map(nz));
const GROUPS: G[] = Object.entries(WORDS_BY_SCENE).flatMap(([id, sc]) => {
  const at = seg(id).at, out: G[] = []; let cur: Word[] = [];
  const pousse = () => { if (cur.length) out.push({ at: cur[0].t, to: cur[cur.length - 1].e + 0.35, words: cur }); cur = []; };
  for (const w of sc.words) {
    cur.push({ ...w, t: w.t + at, e: w.e + at });
    if (/[.,…:?!]$/.test(w.w) || cur.length >= 3 || cur.map((x) => x.w).join(" ").length > 20) pousse();
  }
  pousse(); return out;
}).sort((a, b) => a.at - b.at).map((g, i, a) => ({ ...g, to: Math.min(g.to, a[i + 1]?.at ?? Infinity) }));

/** y : 1500 par défaut ; remonte si une carte est en bas, sans toucher le visage. `fond` : pastille sombre sur décor clair. */
export const Captions: React.FC<{ y?: (t: number) => number; fond?: boolean }> = ({ y = () => 1500, fond }) => {
  const t = useT(), g = GROUPS.find((x) => t >= x.at && t < x.to);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 90, width: 850, top: y(t), transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px", fontFamily: SUB, fontWeight: 900, fontSize: 60, lineHeight: 1.2,
        ...(fond ? { background: "rgba(15,18,23,.82)", borderRadius: 22, padding: "10px 30px" } : {}) }}>
        {g.words.map((w, i) => {
          const p = pr(t, w.t, 0.14), kw = KW.has(nz(w.w));
          return <span key={i} style={{ color: kw ? ACCENT_FACE : "#fff", textShadow: fond ? undefined : STROKE(4), opacity: t < w.t ? 0 : 1,
            transform: `translateY(${lerp(10, 0, p)}px) scale(${lerp(0.86, 1, p)})` }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
