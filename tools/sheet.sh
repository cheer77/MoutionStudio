#!/bin/bash
# Contact sheet of a video for a quick visual check: 24 frames in a 12x2 grid.
# Usage: sheet.sh <video.mp4> [out.png]
set -e
IN="$1"; OUT="${2:-${1%.*}-sheet.png}"
[ -f "$IN" ] || { echo "usage: sheet.sh <video.mp4> [out.png]"; exit 1; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ffmpeg -v error -y -i "$IN" -vf "fps=24/${DUR},scale=170:-2,tile=12x2" -frames:v 1 "$OUT"
echo "$OUT"
