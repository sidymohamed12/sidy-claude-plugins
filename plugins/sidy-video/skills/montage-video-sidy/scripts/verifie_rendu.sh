#!/usr/bin/env bash
# Contrôle un export : taille, cadence, loudness, crête, noir, images figées.
# Usage : bash verifie_rendu.sh export/<nom>.mp4        code retour 1 si un point échoue
set -euo pipefail
[ $# -eq 1 ] || { sed -n 2,3p "$0"; exit 1; }
V="$1"; KO=0
dit(){ if [ "$1" = ok ]; then echo "  OK  $2"; else echo "  KO  $2"; KO=1; fi; }
J(){ python3 -c "print('ok' if $1 else 'ko')"; }
P=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name -of default=nw=1:nk=1 "$V" | tr '\n' ' ')
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
echo "$V : $(python3 -c "print(round($D,1))") s"
[ "$P" = "h264 1080 1920 30/1 " ] && dit ok "h264 1080x1920 30 i/s" || dit ko "attendu h264 1080x1920 30 i/s, trouvé $P"
if [ -n "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$V")" ]; then
  E=$(ffmpeg -nostdin -hide_banner -nostats -i "$V" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p')
  I=$(echo "$E" | awk '/I:/{print $2; exit}'); K=$(echo "$E" | awk '/Peak:/{print $2; exit}')
  dit "$(J "abs(float('$I')+14)<=0.6")" "loudness $I LUFS (cible -14)"
  dit "$(J "float('$K')<=-1.0")" "crête $K dBTP (max -1)"
else dit ko "aucune piste son"; fi
L=$(ffmpeg -nostdin -hide_banner -nostats -i "$V" -an -vf "scale=270:-2,blackdetect=d=0.1:pic_th=0.98,freezedetect=n=0.0005:d=2" -f null - 2>&1)
N=$(echo "$L" | grep -o 'black_start:[0-9.]*' | cut -d: -f2 | tr '\n' ' ' || true)
F=$(echo "$L" | grep -o 'freeze_start: [0-9.]*' | cut -d' ' -f2 | tr '\n' ' ' || true)
[ -z "$N" ] && dit ok "aucun plan noir" || dit ko "noir à : $N"
[ -z "$F" ] && dit ok "aucune image figée de 2 s" || dit ko "image figée à partir de : $F"
echo "À regarder toi-même : zones de l'interface, visage dégagé, sous-titres, compteurs. À faire écouter à Sidy : 5 moments."
exit $KO
