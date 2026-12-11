#!/bin/bash
# Add the original music to each rendered ad; normalise to -14 LUFS, true peak -1.5 dB (social platform level).
set -e
mkdir -p final music
for v in out/0*.mp4; do
  id=$(basename $v .mp4); n=${id:0:2}
  case $n in 0[1-4]) mood=safari; endlen=4.2;; 0[5-7]) mood=partners; endlen=4.2;; *) mood=celebrate; endlen=4.4;; esac
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $v)
  python3 music.py $mood $dur music/$id.wav $endlen > /dev/null
  ffmpeg -v error -y -i $v -i music/$id.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart final/$id.mp4
  echo "$id $mood ${dur}s"
done
