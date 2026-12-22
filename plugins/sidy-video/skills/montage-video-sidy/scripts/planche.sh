#!/usr/bin/env bash
# Planche d'images clés, temps incrusté (si ffmpeg a drawtext). Sert aussi à relever un geste image par image.
# Usage : bash planche.sh <video> <sortie.jpg> [t1 t2 …]          sans temps : 24 images réparties
#         bash planche.sh <video> <sortie.jpg> --de 4.0 --a 5.0 --pas 0.0667   (geste, 15 i/s)
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2,4p "$0"; exit 1; }
IN="$1"; OUT="$2"; shift 2
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
if [ "${1:-}" = "--de" ]; then TS=$(python3 -c "a,b,p=$2,$4,$6
while a<=b+1e-6: print(round(a,3)); a+=p")
elif [ $# -gt 0 ]; then TS="$*"
else TS=$(python3 -c "[print(round(0.05+i*($D-0.2)/23,2)) for i in range(24)]"); fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; n=0
TXT=$(ffmpeg -hide_banner -filters 2>/dev/null | grep -c ' drawtext ' || true)
for t in $TS; do
  F="scale=270:-2"; [ "$TXT" -gt 0 ] && F="$F,drawtext=text='$t':x=6:y=6:fontsize=22:fontcolor=white:box=1:boxcolor=black"
  ffmpeg -nostdin -v error -y -ss "$t" -i "$IN" -frames:v 1 -vf "$F" "$T/$(printf %03d $n).png"; n=$((n+1))
done
C=$(( n < 8 ? n : 8 )); ffmpeg -nostdin -v error -y -i "$T/%03d.png" -vf "tile=${C}x$(( (n+C-1)/C )):padding=6:color=0x05070A" -frames:v 1 -update 1 -q:v 3 "$OUT"
echo "$OUT ($n images)"
