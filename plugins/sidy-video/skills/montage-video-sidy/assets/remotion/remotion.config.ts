import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setChromiumOpenGlRenderer("angle");
// Une image à la fois : à 2 ou plus, le GPU a déjà rendu des images corrompues (bandes répétées) sur les scènes chargées.
Config.setConcurrency(1);
// Le Chrome headless téléchargé peut planter sur Mac : on utilise Google Chrome.
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (existsSync(CHROME)) Config.setBrowserExecutable(CHROME);
