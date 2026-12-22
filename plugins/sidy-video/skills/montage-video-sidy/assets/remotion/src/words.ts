// EXEMPLE. À régénérer avec scripts/aligne_mots.py du skill : texte exact, temps réels, LOCAUX à chaque scène (s).
export type Word = { w: string; t: number; e: number };
export const WORDS_BY_SCENE: Record<string, { dur: number; words: Word[] }> = {
  P1: { dur: 4, words: [
    { w: "Douze", t: 0.15, e: 0.4 }, { w: "petites", t: 0.42, e: 0.7 }, { w: "boîtes.", t: 0.9, e: 1.5 },
    { w: "Tu", t: 1.9, e: 2.0 }, { w: "n'en", t: 2.02, e: 2.2 }, { w: "veux", t: 2.22, e: 2.6 }, { w: "qu'une.", t: 2.7, e: 3.1 } ] },
  L1: { dur: 5, words: [
    { w: "Une", t: 0.3, e: 0.4 }, { w: "boîte", t: 0.42, e: 0.9 }, { w: "par", t: 0.92, e: 1.1 }, { w: "mois :", t: 1.12, e: 1.6 },
    { w: "tu", t: 2.2, e: 2.3 }, { w: "prends", t: 2.32, e: 2.7 }, { w: "la", t: 2.72, e: 2.8 }, { w: "bonne.", t: 2.85, e: 3.3 } ] },
};
