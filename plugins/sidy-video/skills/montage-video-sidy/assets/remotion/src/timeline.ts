// SOURCE DE VÉRITÉ du montage. Aucun temps en dur dans les scènes : tout part d'ici et de words.ts.
// Contenu d'EXEMPLE (rien à déposer pour le voir) : remplace-le par la vidéo.
import { WORDS_BY_SCENE } from "./words.ts";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** true tant que les temps ne viennent pas des voix finales : bloque `npm run final`. */
export const ESTIMATED = true;
export const MOTION = { MIN_GAP_ENTRANCES_S: 0.3, SOUND_TOL_S: 0.12, MAX_STILL_S: 3, READ_S_PER_WORD: 0.22 };
/** Recouvrement d'un raccord : la scène suivante entre PAR-DESSUS la précédente. */
export const OV = 0.4;

export type Raccord = "persist" | "morph" | "matchMorph" | "rotate" | "dollyThrough" | "dollyBack" | "whipPan" | "teleport"
  | "splitMorph" | "fillMorph" | "stampMorph" | "pageTurn" | "zoomCut" | "shrinkToMedallion"
  | "whipUp" | "roll" | "iris" | "handCover" | "handReveal";
/** Centre de l'iris (px) : la main, l'objet ou le visage d'où sort le plan suivant. */
export const IRIS = { x: 540, y: 900 };
export type Kind = "face" | "voix" | "carte";

/** Scènes bout à bout. `raccord` = comment on ENTRE dans la scène. */
const SCENES: { id: string; kind: Kind; dur: number; raccord?: Raccord }[] = [
  { id: "P1", kind: "face", dur: WORDS_BY_SCENE.P1.dur },
  { id: "L1", kind: "voix", dur: WORDS_BY_SCENE.L1.dur, raccord: "dollyThrough" },
  { id: "FIN", kind: "carte", dur: 3, raccord: "shrinkToMedallion" },
];
let acc = 0;
export const SEGMENTS = SCENES.map((s) => { const at = acc; acc += s.dur; return { ...s, at, end: acc }; });
export const DURATION_S = acc;
export const seg = (id: string) => { const s = SEGMENTS.find((x) => x.id === id); if (!s) throw new Error(`scène inconnue : ${id}`); return s; };

const nz = (x: string) => x.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const cherche = (id: string, mot: string, n: number) => {
  const w = WORDS_BY_SCENE[id]?.words.filter((x) => nz(x.w).startsWith(nz(mot)))[n];
  if (!w) throw new Error(`mot introuvable : ${id} « ${mot} » #${n}`);
  return w;
};
/** Temps GLOBAL du début / de la fin d'un mot (n-ième occurrence). Échoue si le mot n'existe pas. */
export const W = (id: string, mot: string, n = 0) => seg(id).at + cherche(id, mot, n).t;
export const WE = (id: string, mot: string, n = 0) => seg(id).at + cherche(id, mot, n).e;

/** Prises face caméra : la vidéo est lue depuis son début, au début de sa scène. Fichier absent = silhouette provisoire. */
export const CLIPS: { id: string; src: string; matte?: string }[] = [
  { id: "P1", src: "01_prises/P1.mp4", matte: "01_prises/mattes/P1_detoure.webm" },
];
export const VOICES: { id: string; src: string }[] = [{ id: "L1", src: "voix/vo_L1.wav" }];

/** Gestes FILMÉS : t = pose formée, vue à l'image ; main = position (px) à quelques instants. */
export const GESTURES: { t: number; id: string; main: { t: number; x: number; y: number }[] }[] = [
  { t: W("P1", "boîtes"), id: "poings_s_ecartent", main: [{ t: W("P1", "boîtes"), x: 540, y: 1090 }] },
];
/** Toute entrée d'un élément à l'écran (un geste et son animation = une entrée). Sert au contrôle des 0,30 s. */
export const ENTREES: { t: number; quoi: string }[] = [
  { t: 0, quoi: "12 énorme" },
  { t: W("P1", "boîtes"), quoi: "bloc tranché en boîtes" },
  { t: W("P1", "qu'une"), quoi: "une boîte s'allume" },
  { t: W("L1", "boîte"), quoi: "grille des mois" },
  { t: W("L1", "prends"), quoi: "NOV sort" },
  { t: W("L1", "bonne"), quoi: "définition" },
  { t: seg("FIN").at + 0.5, quoi: "question" },
  { t: seg("FIN").at + 1.0, quoi: "pseudo" },
];
/** Raccords À L'INTÉRIEUR des scènes ; ceux entre scènes viennent de SCENES. */
export const RACCORDS_INTERNES: { t: number; type: Raccord; survit: string }[] = [
  { t: W("P1", "boîtes"), type: "splitMorph", survit: "le bloc devient 12 boîtes" },
];
export const RACCORDS = [
  ...SEGMENTS.filter((s) => s.raccord).map((s) => ({ t: s.at, type: s.raccord as Raccord, survit: `entrée dans ${s.id}` })),
  ...RACCORDS_INTERNES,
].sort((a, b) => a.t - b.t);

/** Caméra : clés [temps, zoom]. Jamais deux clés de même zoom à la suite. */
export const CAMERA: [number, number][] = [
  [0, 1.0], [W("P1", "boîtes"), 1.03], [W("P1", "qu'une"), 1.1], [seg("L1").at, 1.0],
  [W("L1", "bonne"), 1.07], [seg("FIN").at, 1.0], [DURATION_S, 1.03],
];

/** Sons de Sidy (05_sfx/<f>.wav). t = instant de l'ATTAQUE ; g = gain. Fichier absent = muet, listé par sync. */
const G = 0.13;
export const SFX: { t: number; f: string; g: number; pour: string }[] = [
  { t: 0.05, f: "sfx_impact_basse", g: G, pour: "12" },
  { t: W("P1", "boîtes"), f: "sfx_coupe_nette", g: G, pour: "le bloc est tranché" },
  { t: W("P1", "qu'une"), f: "sfx_pop_a", g: G, pour: "une boîte s'allume" },
  { t: seg("L1").at, f: "sfx_whoosh_long", g: 0.18, pour: "raccord P1 → L1" },
  { t: W("L1", "boîte"), f: "sfx_pop_b", g: G, pour: "grille des mois" },
  { t: W("L1", "prends"), f: "sfx_glissement_papier", g: G, pour: "NOV sort" },
  { t: W("L1", "bonne"), f: "sfx_click_doux", g: G, pour: "définition" },
  { t: seg("FIN").at, f: "sfx_whoosh_long", g: 0.18, pour: "médaillon" },
  { t: seg("FIN").at + 0.5, f: "sfx_pop_c", g: G, pour: "question" },
  { t: seg("FIN").at + 1.0, f: "sfx_succes", g: G, pour: "pseudo" },
];
/** Mots clés des sous-titres (en accent). */
export const KEYWORDS = ["boîtes", "qu'une", "mois", "bonne"];
