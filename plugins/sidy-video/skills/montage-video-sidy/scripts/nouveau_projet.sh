#!/usr/bin/env bash
# Crée ~/Documents/video-<sujet>/ et y met un projet Remotion en place.
# Usage : bash nouveau_projet.sh <sujet> [dossier_montage_modele]
#   sans modèle : base neuve du skill (assets/remotion)
#   avec modèle : ex. ~/Documents/video-<autre>/montage (ses scènes vont dans src/_ref_<nom>/)
# RACINE=<dossier> pour créer ailleurs que dans ~/Documents. N'écrase jamais un montage existant.
set -euo pipefail
[ $# -ge 1 ] || { sed -n 2,7p "$0"; exit 1; }
ICI="$(cd "$(dirname "$0")/.." && pwd)"
SUJET="$1"; MODELE="${2:-}"; D="${RACINE:-$HOME/Documents}/video-$SUJET"
if [ -e "$D/montage" ]; then echo "Existe déjà : $D/montage (rien n'est écrasé)"; exit 1; fi
if [ -n "$MODELE" ] && [ ! -d "$MODELE/src" ]; then echo "Modèle introuvable : $MODELE/src"; exit 1; fi
mkdir -p "$D"/{00_docs/storyboards,01_prises/{rushes,mattes},voix/sources,03_images,05_sfx,montage_src/transcripts,export}
if [ -n "$MODELE" ]; then
  mkdir -p "$D/montage"
  (cd "$MODELE" && tar cf - --exclude ./node_modules --exclude ./out --exclude ./build --exclude ./public .) | tar xf - -C "$D/montage"
  nom=$(basename "$(dirname "$(cd "$MODELE" && pwd)")"); ref="$D/montage/src/_ref_${nom#video-}"
  mkdir -p "$ref"
  [ -d "$D/montage/src/scenes" ] && mv "$D/montage/src/scenes" "$ref/scenes"
  mkdir -p "$D/montage/src/scenes" "$D/montage/public"
  echo "Modèle copié. À refaire : timeline.ts, words.ts, composition ; exclure src/_ref_* de tsconfig.json."
else
  cp -R "$ICI/assets/remotion" "$D/montage"; mkdir -p "$D/montage/public"
fi
[ -f "$D/MANIFEST.md" ] || printf '# MANIFEST : video-%s\n\nCréé le %s.\n\n## État\n\n| Étape | État |\n|---|---|\n| Essais face validés par Sidy | à faire |\n| Storyboards validés | à faire |\n| Tableau de recalage validé | à faire |\n| Rendu final | à faire |\n\n## Décisions et versions\n' "$SUJET" "$(date +%F)" > "$D/MANIFEST.md"
[ -f "$D/05_sfx/CREDITS.md" ] || printf '# Crédits des sons\n\n| Fichier | Source | Extrait | Licence |\n|---|---|---|---|\n' > "$D/05_sfx/CREDITS.md"
echo "Prêt : $D"; echo "Ensuite : cd \"$D/montage\" && npm install && npm run studio"
