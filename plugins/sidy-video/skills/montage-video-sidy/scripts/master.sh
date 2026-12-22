#!/usr/bin/env bash
# Mastering du son : loudnorm en deux passes → −14 LUFS intégrés, crêtes < −1 dBTP ; image copiée telle quelle.
# usage : scripts/master.sh entree.mp4 sortie.mp4
set -euo pipefail
in=$1; out=$2
json=$(ffmpeg -hide_banner -nostdin -i "$in" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$json" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
mkdir -p "$(dirname "$out")"
ffmpeg -hide_banner -nostdin -y -i "$in" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 320k -movflags +faststart "$out" 2>&1 | tail -1
echo "--- contrôle"
ffmpeg -hide_banner -nostdin -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2
