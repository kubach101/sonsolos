#!/usr/bin/env bash
# Regenerates memes/memes.json from the images in memes/. Run after adding/removing pictures, then commit.
cd "$(dirname "$0")/memes" || exit 1
ls | grep -iE '\.(png|jpe?g|gif|webp|svg|avif)$' | sort \
  | python3 -c 'import sys,json; print(json.dumps([l.strip() for l in sys.stdin]))' > memes.json
echo "memes.json: $(python3 -c 'import json;print(len(json.load(open("memes.json"))))') images"
