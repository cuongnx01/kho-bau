#!/bin/bash
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null; then echo "Chua cai Python. Ong lam theo HUONG-DAN.txt"; read -p "Bam Enter"; exit; fi
python3 -m pip install -q -U "yt-dlp[default]" deno imageio-ffmpeg --break-system-packages 2>/dev/null || python3 -m pip install -q -U "yt-dlp[default]" deno imageio-ffmpeg
python3 tai-video.py
