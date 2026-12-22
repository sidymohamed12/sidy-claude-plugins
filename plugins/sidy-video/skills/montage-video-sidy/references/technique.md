# Technique

## Sommaire
1. Dossier · 2. Projet Remotion · 3. Source de vérité · 4. Prises et voix · 5. Détourage · 6. Transcription et alignement · 7. Voix réenregistrée et silences · 8. Rendu · 9. Pièges

## 1. Dossier `~/Documents/video-<sujet>/`

`00_docs/` documents et storyboards · `01_prises/rushes/<PRISE>/` tous les essais (copies) · `01_prises/<ID>.mp4` prises préparées · `01_prises/mattes/` détourages · `voix/sources/`, `voix/vo_<ID>.wav` · `03_images/` · `05_sfx/` + `CREDITS.md` · `montage/` projet Remotion · `montage_src/` scripts, transcriptions · `export/` · `MANIFEST.md` état, décisions, versions.

## 2. Projet Remotion

- Copie `montage/` d'un projet existant **sans** `node_modules`, `out`, `build`, `public`. Déplace ses anciennes scènes dans `src/_ref_<sujet>/`, hors compilation.
- Sinon `assets/remotion/` : base neuve et compilable (caméra, couches, sous-titres, raccords, sons, contrôle).
- Versions épinglées : Remotion 4.0.541, React 19.1.0. Garde tous les paquets `@remotion/*` à la même version.
- `npm run studio` aperçu · `draft` demi-taille · `verifie` contrôle · `final` rendu · `stills -- 0.1,1.2` images fixes · `sfx` piste d'effets.

## 3. Source de vérité : `src/timeline.ts`

`SEGMENTS`, `CLIPS`, `VOICES`, `WORDS`, `GESTURES`, `ENTREES`, `RACCORDS`, `CAMERA`, `SFX`, `ESTIMATED`. Aucun temps en dur dans une scène : utilise `W("P1", "adresse")`, qui échoue si le mot n'existe pas. Ainsi, changer une voix recale tout.

## 4. Prises et voix

- `prepare_prise.sh rush.MOV 01_prises/P1.mp4 2.25 8.60 [crop]` : 1080×1920, 30 i/s, HDR → SDR si besoin, son −16 LUFS. Garde ≈ 0,25 s avant la première syllabe, et coupe avant que la main parte vers le téléphone.
- `prepare_voix.sh source.m4a voix/vo_L1.wav 2.75 14.00`.
- Le recadrage dépend du rush : regarde une image avant. Le script ne recadre pas par défaut ; une source qui n'est pas en 9:16 est recadrée au centre.

## 5. Détourage

`detoure.sh 01_prises/P1.mp4` : Apple Vision, sans modèle à télécharger, Mac seulement (`swiftc` nécessaire). Sortie VP9 alpha + planche sur fond vert. Lis-la avec `<OffthreadVideo transparent>`, dans la **même Sequence** que la prise.

Si Vision garde un objet du décor : Robust Video Matting limité à la zone vue par Vision. Demande avant de télécharger un modèle.

Une coupe sur la prise se fait à l'identique sur son détourage.

## 6. Transcription et alignement

- faster-whisper : cherche d'abord un environnement déjà installé (notes perso), sinon `python3 -m venv .venv && .venv/bin/pip install faster-whisper`.
- `transcrit.py <dossier_ou_fichiers> --sortie montage_src/transcripts` : un JSON par fichier et `RESUME.md` (pauses, mots incertains).
- `aligne_mots.py scenes.json montage/src/words.ts` : pose le **texte exact** du script sur les temps entendus. Format en tête du script. Lis le taux de mots reconnus : sous 80 %, l'essai ou la fenêtre est mauvais.
- Whisper place parfois mal le premier mot ou un mot après une pause. Contrôle les mots qui déclenchent une animation sur l'enveloppe du son, et corrige-les dans `corrections`.

## 7. Voix réenregistrée et silences

- Insère ou retire du temps à un seul endroit, puis décale tout ce qui suit. Si beaucoup de temps sont déjà réglés à la main, écris une fonction qui convertit temps de montage → temps de vidéo au lieu de tout reprendre.
- Compare le timbre et le bruit de fond d'une voix off à la prise voisine : prends la plus proche.
- Un silence retiré : fondu son de 15 ms, légère poussée de caméra sur la jonction.

## 8. Rendu

1. `npm run final` → `out/final_brut.mp4`. Longue opération : contrôle d'abord sur des images fixes, rends une fois.
2. `master.sh out/final_brut.mp4 export/<nom>.mp4` : loudnorm en deux passes, image copiée.
3. `verifie_rendu.sh export/<nom>.mp4` : taille, cadence, loudness, crête, noir, images figées.
4. Piste d'effets : composition `PisteSFX`, avec le **même gain** que le mastering.

## 9. Pièges déjà rencontrés

- **`Config.setConcurrency(1)`** : à deux images ou plus, le GPU rend des images corrompues (bandes répétées) sur les scènes chargées. `draft` peut monter à 6, pas `final`.
- Le Chrome headless téléchargé peut planter sur Mac : `setBrowserExecutable` vers Google Chrome. Rendu avec `--gl=angle`.
- `backdropFilter` et `mix-blend-mode` font disparaître des éléments sur certaines images : fond opaque à la place.
- `swiftc` et ffmpeg dans une boucle `while read` avalent l'entrée standard : `</dev/null` ou `-nostdin`.
- Les captures d'écran contiennent des URL et des favoris : utilise les versions recadrées, vérifie 3 images par carte.
- Régénérer une timeline efface les retouches faites à la main : note dans `MANIFEST.md` quels scripts ne plus relancer.
