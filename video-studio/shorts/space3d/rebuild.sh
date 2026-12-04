#!/bin/sh
# Rebuild the whole episode from episode.json: narration → Blender scenes + render → mix, captions, final.mp4
set -e
cd "$(dirname "$0")"
PY=${PY:-/home/user/vb-venv/bin/python}
HF_HUB_OFFLINE=1 $PY tts.py
xvfb-run -a -s "-screen 0 1280x1024x24" blender -b -P build.py -- --section full --res 0.6667 --samples 8 --save episode.blend --render --out "$PWD/renders"
$PY compose.py full
