import { loadFont as anton } from "@remotion/google-fonts/Anton";
import { loadFont as montserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as mono } from "@remotion/google-fonts/JetBrainsMono";
const o = { subsets: ["latin", "latin-ext"] as ("latin" | "latin-ext")[] };
export const HOOK = anton("normal", { weights: ["400"], ...o }).fontFamily;
export const SUB = montserrat("normal", { weights: ["700", "800", "900"], ...o }).fontFamily;
export const MONO = mono("normal", { weights: ["700"], ...o }).fontFamily;
