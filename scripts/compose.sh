#!/usr/bin/env bash
# compose.sh footage matte.mkv back front mix.wav out.mp4 [extra ffmpeg output args]
# Stack: footage < BACK doodles < people (matte) < FRONT doodles, at 1080p30.
# back/front: alpha .mov, or a png-sequence pattern such as back/frame_%06d.png
set -euo pipefail
v=$1 m=$2 b=$3 f=$4 a=$5 o=$6; shift 6
ffmpeg -v error -stats -y -i "$v" -i "$m" -framerate 30 -i "$b" -framerate 30 -i "$f" -i "$a" -filter_complex "
[0:v]fps=30,scale=1920:1080:flags=lanczos,format=gbrp,split[base][ppl];
[1:v]scale=1920:1080:flags=bicubic,format=gray[mt];
[ppl][mt]alphamerge[cut];
[base][2:v]overlay=format=gbrp:eof_action=pass[x];
[x][cut]overlay=format=gbrp:eof_action=pass[y];
[y][3:v]overlay=format=gbrp:eof_action=pass,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]" \
 -map "[out]" -map 4:a -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -c:a aac -b:a 256k -movflags +faststart -shortest "$@" "$o"
