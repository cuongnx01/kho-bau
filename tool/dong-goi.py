# Dong goi bo cai cho Windows: python3 tool/dong-goi.py
import os, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = os.path.join(R, "tool", "win"); T = "Kho-Bau-Cua-Cuong/"
with zipfile.ZipFile(os.path.join(R, "tai-video", "Tai-Video-Kho-Bau.zip"), "w", zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(R, "tool", "tai-video.py"), T + "tai-video.py")
    for n in sorted(os.listdir(W)):
        i = zipfile.ZipInfo.from_file(os.path.join(W, n), T + n); i.compress_type = zipfile.ZIP_DEFLATED
        if n.endswith(".command"): i.external_attr = 0o100755 << 16
        with open(os.path.join(W, n), "rb") as f: z.writestr(i, f.read())
