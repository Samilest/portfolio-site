#!/bin/sh
# Pictures from render.mjs -> assets/video/sp-*.mp4.   sh tools/styloplan/encode.sh <folder> <ffmpeg>
# wide and phone only play forward, so they stay small. The others must jump to any moment
# (scrolling, turning), so they hold a full picture every few frames. No B-frames anywhere:
# the page feeds the pictures to the decoder in the order they stand in the file.
D=$1; F=$2
one() { [ -z "$ONLY" ] || [ "$ONLY" = "$2" ] || return 0
  "$F" -loglevel error -y -framerate 60 -i "$D/$1/%04d.png" -vf "scale=$5:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf $3 -g $4 -bf 0 -threads 4 -x264-params aq-mode=3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an "assets/video/sp-$2.mp4"; }
#   pictures  file  quality  full picture every  width
one wide wide 22 60 1760 &
one phone phone 22 60 1280 &
one wide wide-scroll 23 6 1760 &
one story story 24 6 1092 &
one turn-wide turn-wide 24 6 1760 &
one turn-phone turn-phone 24 6 1280 &
wait
