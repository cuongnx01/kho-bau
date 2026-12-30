set -e
mkdir -p /root/lv /home/claude; cp -r "$1"/giong "$1"/web /root/lv/; cd /root/lv/giong; npm i --no-audit --no-fund onnxruntime-node sherpa-onnx-node >/dev/null 2>&1; pip install --break-system-packages -q numpy || true
T=/home/claude/kho-bau/tts/v3; mkdir -p $T m; B=https://cuongnx01.github.io/kho-bau/tts/v3
for f in v3core.js dec.js files.json tok.json meta.json voices.json dot.wasm g2p.wasm; do curl -sfL --retry 5 $B/$f -o $T/$f; done
python3 - <<'P'
import json,base64,gzip,urllib.request,os
T='/home/claude/kho-bau/tts/v3/';M='/root/lv/giong/m/';B='https://cuongnx01.github.io/kho-bau/tts/v3/'
for k,(ps,_) in json.load(open(T+'files.json')).items():
    b=b''
    for p in ps:
        for l in range(6):
            try:b+=base64.b64decode(urllib.request.urlopen(B+p,timeout=120).read());break
            except Exception as e:print(p,e)
    open(M+k,'wb').write(gzip.decompress(b))
os.link(M+'backbone',M+'vieneu_backbone_shared.data');os.link(M+'codecData',M+'moss_audio_tokenizer_decode_shared.data')
P
cd nghelai; R=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models
curl -sfL --retry 5 $R/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2 | tar xj; mkdir -p m2; curl -sfL --retry 5 $R/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09.tar.bz2 | tar xj -C m2
command -v ffmpeg >/dev/null || (apt-get update -qq; apt-get install -y -qq ffmpeg)
