#!/usr/bin/env bash
# Détoure des prises préparées avec Apple Vision (Mac seulement, aucun modèle à télécharger).
# Usage : bash detoure.sh 01_prises/P1.mp4 [01_prises/V2.mp4 …]
# Sortie : <dossier>/mattes/<id>_detoure.webm (VP9 alpha) + controle_<id>.jpg (5 images sur vert) : REGARDE-LA.
set -euo pipefail
[ $# -ge 1 ] || { sed -n 2,4p "$0"; exit 1; }
[ "$(uname)" = Darwin ] || { echo "detoure.sh : il faut un Mac (framework Vision)."; exit 1; }
ICI="$(cd "$(dirname "$0")" && pwd)"; BIN="${TMPDIR:-/tmp}/detoure_vision"
[ "$BIN" -nt "$ICI/detoure/main.swift" ] || swiftc -O "$ICI/detoure/main.swift" -o "$BIN"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
for src in "$@"; do
  id=$(basename "$src" .mp4); M="$(dirname "$src")/mattes"; mkdir -p "$M"
  read -r W H N < <("$BIN" "$src" "$T/$id.raw" </dev/null)
  ffmpeg -nostdin -y -v error -i "$src" -f rawvideo -pix_fmt gray -s "${W}x${H}" -r 30 -i "$T/$id.raw" -filter_complex \
    "[1:v]scale=1080:1920:flags=bicubic,erosion,gblur=sigma=1.2,format=gray[m];[0:v][m]alphamerge,format=yuva420p[v]" \
    -map "[v]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24 -row-mt 1 -deadline good -cpu-used 4 -auto-alt-ref 0 -an "$M/${id}_detoure.webm"
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  sel=$(python3 -c "print('+'.join(f'eq(n,{int($D*30*k/6)})' for k in range(1,6)))")
  ffmpeg -nostdin -y -v error -c:v libvpx-vp9 -i "$M/${id}_detoure.webm" -filter_complex \
    "color=c=0x00FF66:s=1080x1920:r=30[bg];[bg][0:v]overlay=shortest=1,select='$sel',scale=360:-1,tile=5x1" -frames:v 1 "$M/controle_$id.jpg"
  echo "$id ok ($N images) -> $M/controle_$id.jpg"
done
