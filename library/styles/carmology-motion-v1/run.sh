set -eo pipefail
cd "$(dirname "$0")/../work"
export XDG_CACHE_HOME=$PWD/cache
mkdir -p cache
ffmpeg -y -loglevel error -f f32le -ar 48000 -ac 1 -i dry -f f32le -ar 48000 -ac 2 -i bed -filter_complex '[0]asplit[v][key];[1][key]sidechaincompress=threshold=0.045:ratio=3:attack=18:release=325[m];[m][v]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-2:LRA=9' -ar 48000 -ac 2 mix.wav
input=$(python3 -c 'import json;print(json.load(open("../src/edit.json"))["source"])')
video(){
 ffmpeg -loglevel error -i "../../../$input" -vf 'fps=30,scale=720:1280,eq=brightness=0.026:contrast=1.05:saturation=0.94' -frames:v "$((1+$(tail -1 timeline | cut -d" " -f1)))" -pix_fmt bgra -f rawvideo - | ./draw "$@"
}
if [ "$1" = check ];then
 video check | ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgra -s 1080x1920 -i - -vf 'scale=115:-2,tile=8x8' -frames:v 1 preview.jpg
else
 video | ffmpeg -n -loglevel error -f rawvideo -pix_fmt bgra -s 1080x1920 -r 30 -i - -i mix.wav -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -b:a 224k -movflags +faststart "../../../results/$1.mp4"
fi
