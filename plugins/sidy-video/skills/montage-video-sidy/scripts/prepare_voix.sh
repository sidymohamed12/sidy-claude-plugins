#!/usr/bin/env bash
# Prépare une voix seule : coupe, nettoyage doux, -16 LUFS (même niveau que les prises). L'original n'est pas modifié.
# Usage : bash prepare_voix.sh <source.m4a> <voix/vo_L1.wav> <debut_s> <fin_s>
set -euo pipefail
[ $# -ge 4 ] || { sed -n 2,3p "$0"; exit 1; }
SRC="$1"; OUT="$2"; IN="$3"; END="$4"; TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$(dirname "$OUT")"
ffmpeg -nostdin -y -v error -ss "$IN" -to "$END" -i "$SRC" -vn -af "aformat=sample_rates=48000:channel_layouts=mono,highpass=f=80,afftdn=nr=10:nf=-55,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=120:makeup=2,afade=t=in:d=0.03" -c:a pcm_s24le "$TMP/raw.wav"
ST=$(ffmpeg -nostdin -hide_banner -nostats -i "$TMP/raw.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$ST" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -v error -i "$TMP/raw.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,areverse,afade=t=in:d=0.06,areverse" -c:a pcm_s24le "$OUT"
echo "OK -> $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"
