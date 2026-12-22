#!/usr/bin/env bash
# Prépare une prise face caméra : 1080x1920, 30 i/s, SDR, H.264, son nettoyé à -16 LUFS. L'original n'est pas modifié.
# Usage : bash prepare_prise.sh <rush.MOV> <sortie.mp4> <debut_s> <fin_s> [crop]
#   crop : filtre ffmpeg appliqué d'abord, ex. crop=2032:3612:64:0 (enlève le bas du bureau sur un rush 2160x3840)
set -euo pipefail
[ $# -ge 4 ] || { sed -n 2,5p "$0"; exit 1; }
SRC="$1"; OUT="$2"; IN="$3"; END="$4"; CROP="${5:-}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$(dirname "$OUT")"
TRC=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$SRC" | head -1 | tr -d ',')
if [ "$TRC" = "arib-std-b67" ] || [ "$TRC" = "smpte2084" ]; then
  TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
else TM="format=yuv420p"; fi
VF="${CROP:+$CROP,}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,$TM,setsar=1"
ffmpeg -nostdin -y -v error -ss "$IN" -to "$END" -i "$SRC" -map 0:v:0 -map 0:a:0 -vf "$VF" \
  -af "aformat=sample_rates=48000:channel_layouts=mono,highpass=f=80,afftdn=nr=10:nf=-55,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=120:makeup=2" \
  -c:v libx264 -preset veryfast -crf 18 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le "$TMP/raw.mov"
ST=$(ffmpeg -nostdin -hide_banner -nostats -i "$TMP/raw.mov" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$ST" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -v error -i "$TMP/raw.mov" -c:v copy \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ac 2 -movflags +faststart "$OUT"
echo "OK -> $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"
