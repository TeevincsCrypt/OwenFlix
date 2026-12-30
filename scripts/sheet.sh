#!/bin/bash
# scripts/sheet.sh <name> <w> <h> <cols> t...  : contact sheet, split over two browsers
export NODE_PATH=$(npm root -g); n=$1 w=$2 h=$3 c=$4; shift 4; d=renders/$n; rm -rf "$d"; mkdir -p "$d"; a=(); b=(); i=0
for t in "$@"; do ((i++ % 2)) && b+=($t) || a+=($t); done
timeout 100 node scripts/shots.cjs $d $w $h ${a[@]} > $d/1.log 2>&1 & timeout 100 node scripts/shots.cjs $d $w $h ${b[@]} > $d/2.log 2>&1 & wait
cat $d/*.log | grep -v ReadPixels | cut -c1-600 | tail -30
ffmpeg -y -loglevel error -pattern_type glob -i "$d/*.jpg" -vf "tile=${c}x$(( ($#+c-1)/c )):padding=6" -frames:v 1 renders/$n.jpg
