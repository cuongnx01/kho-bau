# -*- coding: utf-8 -*-
"""Tải video / âm thanh từ YouTube, Shorts, TikTok, Facebook Reel... về máy.
Chạy trên máy của ông (127.0.0.1), dùng công cụ yt-dlp. Không gửi dữ liệu đi đâu."""
import json, mimetypes, os, re, secrets, shutil, subprocess, sys, threading, time, urllib.parse, urllib.request, uuid, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get('KB_PORT') or 8765)
TOKEN = secrets.token_hex(16)
APPDIR = os.path.dirname(os.path.abspath(__file__))
ORIGIN = (os.environ.get('KB_ORIGIN') or 'https://cuongnx01.github.io/kho-bau/').rstrip('/') + '/'
SITE = os.environ.get('KB_SITE') or os.path.join(APPDIR, 'du-lieu-trang')
DEFAULT_OUT = os.path.join(os.path.expanduser("~"), "Downloads", "Kho-bau-tai-video")
CFG = os.path.join(os.path.expanduser("~"), ".kho-bau-tai-video.json")

def load_out():
    try:
        with open(CFG, encoding="utf8") as f:
            d = json.load(f).get("dir")
        if d and os.path.isdir(d):
            return d
    except Exception:
        pass
    return DEFAULT_OUT

OUT = load_out()
try: os.makedirs(OUT, exist_ok=True)
except Exception: OUT = DEFAULT_OUT; os.makedirs(OUT, exist_ok=True)

def set_out(path):
    global OUT
    path = os.path.normpath(os.path.expanduser(str(path).strip().strip('"')))
    if not os.path.isabs(path):
        raise ValueError("Ông gõ đường dẫn đầy đủ, ví dụ D:\\Video")
    os.makedirs(path, exist_ok=True)
    t = os.path.join(path, ".kb-test")
    open(t, "w").close(); os.remove(t)
    OUT = path
    try:
        with open(CFG, "w", encoding="utf8") as f: json.dump({"dir": OUT}, f, ensure_ascii=False)
    except Exception:
        pass
    return OUT

def list_drives():
    if os.name != "nt": return []
    return [c + ":\\" for c in "CDEFGHIJKLMNOPQRSTUVWXYZ" if os.path.exists(c + ":\\")]

def pick_dir():
    code = ("import tkinter as tk\nfrom tkinter import filedialog\nr=tk.Tk();r.withdraw();r.attributes('-topmost',True)\n"
            "print(filedialog.askdirectory(initialdir=%r,title='Chọn thư mục lưu video',parent=r) or '')" % OUT)
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env)
    return os.path.normpath(r.stdout.strip()) if r.stdout.strip() else ""
JOBS = {}
LAST_GET = [0.0]

def ffmpeg_path():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        import shutil
        return shutil.which("ffmpeg")

def yt():
    import yt_dlp
    return yt_dlp

def base_opts(outdir=None):
    o = {"quiet": True, "no_warnings": True, "noplaylist": True, "windowsfilenames": True,
         "outtmpl": os.path.join(outdir or OUT, "%(title).100B [%(id)s].%(ext)s"), "retries": 5,
         "fragment_retries": 5, "socket_timeout": 30,
         "concurrent_fragment_downloads": 8, "http_chunk_size": 10485760,
         "buffersize": 1 << 16, "noprogress": True, "no_color": True, "updatetime": False}
    f = ffmpeg_path()
    if f:
        o["ffmpeg_location"] = f
    return o

INFO_CACHE = {}

def get_info(url):
    with yt().YoutubeDL(dict(base_opts(), skip_download=True)) as y:
        d = y.extract_info(url, download=False)
    if d.get("entries"):
        d = next(iter(d["entries"]))
    INFO_CACHE[url] = (time.time(), d)
    return {"title": d.get("title"), "thumb": d.get("thumbnail"), "duration": d.get("duration"),
            "uploader": d.get("uploader") or d.get("channel"), "site": d.get("extractor_key")}

def run_job(jid, url, mode, quality):
    J = JOBS[jid]
    outdir = OUT
    def hook(h):
        if h["status"] == "downloading":
            tot = h.get("total_bytes") or h.get("total_bytes_estimate") or 0
            J["pct"] = round(100 * h.get("downloaded_bytes", 0) / tot, 1) if tot else J.get("pct", 0)
            J["msg"] = "Đang tải… %s%% %s" % (J["pct"], (h.get("_speed_str") or "").strip())
        elif h["status"] == "finished":
            J["msg"] = "Đang ghép / chuyển định dạng…"; J["pct"] = 99
    o = base_opts(outdir); o["progress_hooks"] = [hook]
    if mode == "audio":
        o["format"] = "bestaudio/best"
        o["postprocessors"] = [{"key": "FFmpegExtractAudio", "preferredcodec": "mp3", "preferredquality": quality or "192"}]
    else:
        h = int(quality) if quality and quality != "best" else 4320
        # uu tien H.264 + AAC de Windows mo duoc ngay (HEVC/AV1/VP9 hay khong mo duoc)
        o["format"] = ("bv*[vcodec^=avc1][height<=%d]+ba[acodec^=mp4a]/bv*[vcodec^=avc1][height<=%d]+ba/b[vcodec^=avc1][height<=%d]/bv*[height<=%d]+ba/b[height<=%d]/best" % (h, h, h, h, h))
        o["format_sort"] = ["vcodec:h264", "res", "acodec:aac"]
        o["merge_output_format"] = "mp4"
    try:
        with yt().YoutubeDL(o) as y:
            d = None
            c = INFO_CACHE.pop(url, None)
            if c and time.time() - c[0] < 600:
                try:
                    d = y.process_ie_result(c[1], download=True)
                except Exception:
                    d = None
            if d is None:
                d = y.extract_info(url, download=True)
            if d.get("entries"):
                d = next(iter(d["entries"]))
            fn = y.prepare_filename(d)
            if mode == "audio":
                fn = os.path.splitext(fn)[0] + ".mp3"
            elif not os.path.exists(fn):
                fn = os.path.splitext(fn)[0] + ".mp4"
        note = ""
        if mode != "audio":
            try:
                note = make_playable(fn, J)
            except Exception as e:
                note = " (Chưa kiểm tra được định dạng: %s)" % clean_err(e)
        J.update(state="done", pct=100, file=fn, msg="Xong rồi." + note)
    except Exception as e:
        J.update(state="error", msg=clean_err(e))

def probe_streams(path):
    f = ffmpeg_path()
    if not f:
        return None, None
    r = subprocess.run([f, "-hide_banner", "-i", path], capture_output=True, text=True, errors="replace")
    t = r.stderr or ""
    mv = re.search(r"Video: (\w+)", t)
    return (mv.group(1).lower() if mv else None), ("Audio:" in t)

def make_playable(fn, J):
    """Neu video khong phai H.264 thi doi sang H.264 + AAC de Windows mo duoc. Tra ve ghi chu."""
    if not os.path.exists(fn):
        return ""
    vc, has_audio = probe_streams(fn)
    note = ""
    if vc and vc != "h264":
        J["msg"] = "Đang đổi sang định dạng Windows mở được (H.264)… có thể mất vài phút"; J["pct"] = 99
        f = ffmpeg_path()
        tmp = os.path.splitext(fn)[0] + ".h264.tmp.mp4"
        cmd = [f, "-y", "-hide_banner", "-loglevel", "error", "-i", fn, "-c:v", "libx264", "-preset", "veryfast",
               "-crf", "24", "-pix_fmt", "yuv420p"]
        cmd += (["-c:a", "aac", "-b:a", "192k"] if has_audio else ["-an"])
        cmd += ["-movflags", "+faststart", tmp]
        r = subprocess.run(cmd, capture_output=True, text=True, errors="replace")
        if r.returncode == 0 and os.path.exists(tmp) and os.path.getsize(tmp) > 0:
            os.replace(tmp, fn)
            note += " Đã đổi từ %s sang H.264 cho dễ mở." % vc.upper()
        else:
            try: os.remove(tmp)
            except Exception: pass
            note += " (Video dạng %s, chưa đổi được sang H.264.)" % vc.upper()
    if vc and not has_audio:
        note += " Lưu ý: video này nguồn không có tiếng."
    return note

def pick_files():
    code = ("import tkinter as tk\nfrom tkinter import filedialog\nr=tk.Tk();r.withdraw();r.attributes('-topmost',True)\n"
            "for p in filedialog.askopenfilenames(title='Chọn video cần nén',parent=r,"
            "filetypes=[('Video','*.mp4 *.mov *.mkv *.webm *.avi *.m4v *.flv *.wmv *.ts *.mpg'),('Tất cả','*.*')]): print(p)")
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env)
    return [os.path.normpath(x.strip()) for x in r.stdout.splitlines() if x.strip()]

def pick_any_dir(start=""):
    code = ("import tkinter as tk\nfrom tkinter import filedialog\nr=tk.Tk();r.withdraw();r.attributes('-topmost',True)\n"
            "print(filedialog.askdirectory(initialdir=%r,title='Chọn thư mục lưu video đã nén',parent=r) or '')" % (start or os.path.expanduser("~")))
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env)
    return os.path.normpath(r.stdout.strip()) if r.stdout.strip() else ""

def open_folder_of(path):
    path = os.path.normpath(path)
    if not os.path.exists(path): return False
    if os.name == "nt":
        subprocess.Popen(["explorer", "/select,", path] if os.path.isfile(path) else ["explorer", path])
    elif sys.platform == "darwin":
        subprocess.Popen(["open", "-R", path] if os.path.isfile(path) else ["open", path])
    else:
        subprocess.Popen(["xdg-open", os.path.dirname(path) if os.path.isfile(path) else path])
    return True

def keep_awake(on):
    """Windows: khong cho may ngu khi dang nen (chay trong chinh luong nen)."""
    if os.name != "nt": return
    try:
        import ctypes
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000001 if on else 0x80000000)
    except Exception:
        pass

def fmt_eta(sec):
    if sec < 60: return "dưới 1 phút"
    if sec < 3600: return "khoảng %d phút" % round(sec / 60)
    return "khoảng %d giờ %d phút" % (sec // 3600, round(sec % 3600 / 60))

def human(n):
    return ("%.2f MB" % (n / 1048576)) if n < 1073741824 else ("%.2f GB" % (n / 1073741824))

def probe_info(path):
    f = ffmpeg_path()
    r = subprocess.run([f, "-hide_banner", "-i", path], capture_output=True, text=True, errors="replace")
    t = r.stderr or ""
    d = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", t)
    dur = (int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3))) if d else 0
    mv = re.search(r"Video: (\w+)", t)
    wh = re.search(r", (\d{2,5})x(\d{2,5})", t)
    return {"dur": dur, "vc": mv.group(1).lower() if mv else None, "audio": "Audio:" in t,
            "w": int(wh.group(1)) if wh else 0, "h": int(wh.group(2)) if wh else 0}

def unique_path(p):
    if not os.path.exists(p): return p
    b, e = os.path.splitext(p); k = 2
    while os.path.exists("%s (%d)%s" % (b, k, e)): k += 1
    return "%s (%d)%s" % (b, k, e)

PROCS = {}

def suspend(pr, on):
    """Tam dung / tiep tuc mot tien trinh ffmpeg. Tra ve True neu duoc."""
    try:
        if os.name == "nt":
            import ctypes
            k = ctypes.windll.kernel32
            k.OpenProcess.restype = ctypes.c_void_p
            h = k.OpenProcess(0x800, False, pr.pid)
            if not h: return False
            (ctypes.windll.ntdll.NtSuspendProcess if on else ctypes.windll.ntdll.NtResumeProcess)(ctypes.c_void_p(h))
            k.CloseHandle(ctypes.c_void_p(h))
        else:
            import signal
            pr.send_signal(signal.SIGSTOP if on else signal.SIGCONT)
        return True
    except Exception:
        return False
CRF = {"hq": "20", "bal": "23", "small": "27"}

def run_compress(jid, src, pct, level, res, outdir=""):
    J = JOBS[jid]
    keep_awake(True)
    try:
        f = ffmpeg_path()
        if not f: raise RuntimeError("Chưa có ffmpeg. Ông đóng chương trình rồi mở lại để nó tự cài.")
        if not os.path.isfile(src): raise RuntimeError("Không thấy file này.")
        size = os.path.getsize(src); info = probe_info(src)
        if not info["vc"]: raise RuntimeError("File này không có hình video.")
        vf = []
        if res in ("1080", "720"):
            vf.append("scale='if(gt(ih,iw),min(%s,iw),-2)':'if(gt(ih,iw),-2,min(%s,ih))'" % (res, res))
        vf.append("scale=trunc(iw/2)*2:trunc(ih/2)*2")
        rate = ["-crf", CRF.get(level, "23")]
        if pct:
            if info["dur"] <= 0: raise RuntimeError("Không đọc được độ dài video để tính mức nén theo %.")
            vb = max(120000, int((size * (1 - pct / 100.0) * 8 * 0.94 - info["dur"] * 128000) / info["dur"]))
            rate = ["-b:v", str(vb), "-maxrate", str(int(vb * 1.6)), "-bufsize", str(vb * 2)]
        base = os.path.splitext(os.path.basename(src))[0] + "-nen.mp4"
        folder = os.path.dirname(src)
        if outdir:
            folder = os.path.normpath(os.path.expanduser(outdir.strip().strip('"')))
            if not os.path.isabs(folder): raise RuntimeError("Thư mục lưu phải là đường dẫn đầy đủ, ví dụ D:\\Video")
            os.makedirs(folder, exist_ok=True)
            tt = os.path.join(folder, ".kb-test"); open(tt, "w").close(); os.remove(tt)
        out = unique_path(os.path.join(folder, base))
        try:
            import shutil
            need = size * (1 - pct / 100.0) if pct else size * 0.8
            if shutil.disk_usage(folder).free < need * 1.15 + 50 * 1048576:
                raise RuntimeError("Ổ đĩa nơi lưu không đủ chỗ trống (cần khoảng %s). Ông chọn thư mục ở ổ khác." % human(int(need * 1.15)))
        except RuntimeError:
            raise
        except Exception:
            pass
        tmp = out + ".dang-nen.tmp"
        cmd = [f, "-y", "-hide_banner", "-loglevel", "error", "-i", src, "-map", "0:v:0", "-map", "0:a:0?",
               "-c:v", "libx264", "-preset", "veryfast"] + rate + ["-pix_fmt", "yuv420p", "-vf", ",".join(vf),
               "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-f", "mp4", "-progress", "pipe:1", "-nostats", tmp]
        J["msg"] = "Đang nén (%s)…" % (info["vc"] or "").upper()
        flags = (0x08000000 | 0x00004000) if os.name == "nt" else 0   # an cua so + uu tien thap de may van dung duoc
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace", creationflags=flags)
        PROCS[jid] = p
        errbuf = []
        threading.Thread(target=lambda: errbuf.append(p.stderr.read()), daemon=True).start()
        win = []
        for line in p.stdout:
            m = re.match(r"out_time_(?:us|ms)=(\d+)", line)
            if m and info["dur"] > 0:
                frac = min(0.99, int(m.group(1)) / 1e6 / info["dur"]); now = time.time()
                if win and now - win[-1][0] > 5: win.clear()
                win.append((now, frac)); win = win[-25:]
                J["pct"] = int(frac * 100); eta = ""
                if len(win) > 5 and frac > win[0][1] and now > win[0][0]:
                    eta = " · còn " + fmt_eta((1 - frac) * (now - win[0][0]) / (frac - win[0][1]))
                J["msg"] = "Đang nén… %d%%%s" % (J["pct"], eta)
        p.wait()
        PROCS.pop(jid, None)
        if J.get("cancel"):
            try: os.remove(tmp)
            except Exception: pass
            J.update(state="error", msg="Đã hủy bỏ. File gốc không bị đụng tới.")
            return
        if p.returncode != 0 or not os.path.exists(tmp) or os.path.getsize(tmp) == 0:
            try: os.remove(tmp)
            except Exception: pass
            raise RuntimeError("ffmpeg báo lỗi: " + (errbuf[0].strip()[-250:] if errbuf else "không rõ"))
        nsize = os.path.getsize(tmp)
        if nsize >= size:
            os.remove(tmp)
            J.update(state="done", pct=100, file=src, msg="Video này đã gọn sẵn, nén thêm không nhẹ hơn nên giữ nguyên bản gốc.")
            return
        os.replace(tmp, out)
        got = round((1 - nsize / size) * 100)
        J.update(state="done", pct=100, file=out, msg="%s → %s (giảm %d%%). Đã lưu: %s" % (human(size), human(nsize), got, out))
        if os.name == "nt":
            try:
                import winsound; winsound.MessageBeep()
            except Exception: pass
    except Exception as e:
        J.update(state="error", msg=clean_err(e))
    finally:
        keep_awake(False)

def clean_err(e):
    s = re.sub(r"\x1b\[[0-9;]*m", "", str(e)).replace("ERROR: ", "")
    return s[:400]

PAGE = r'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tải video · Kho báu của Cường</title>
<style>:root{color-scheme:dark}body{margin:0;background:#101827;color:#eef2fb;font:16px/1.5 system-ui,sans-serif}main{max-width:720px;margin:auto;padding:20px}
h1{margin:.3em 0}.box{background:#18233a;border:1px solid #3a4a6b;border-radius:16px;padding:18px;margin-bottom:16px}
input[type=url],select,textarea{width:100%;box-sizing:border-box;background:#202d47;color:inherit;border:1px solid #46587d;border-radius:10px;padding:10px;font:inherit}
label{display:block;margin:12px 0 6px}button{font:inherit;padding:11px 18px;border-radius:10px;border:1px solid #9ee6d3;background:#1f4a47;color:inherit;cursor:pointer;margin:14px 8px 0 0}button:disabled{opacity:.5}
progress{width:100%;height:14px}.small{color:#aab6cf;font-size:14px}img{max-width:100%;border-radius:10px}.row{display:flex;gap:.8rem;flex-wrap:wrap}.row>div{flex:1 1 12rem}.d{padding:6px 12px;margin:0 6px 6px 0}.it{border:1px solid #3a4a6b;border-radius:10px;padding:8px 12px;margin-top:8px}.it .t{font-weight:600;word-break:break-all}.it .s{margin-top:4px;word-break:break-all}textarea{resize:vertical;min-height:5.5rem}</style></head><body><main>
<h1>⬇️ Tải video</h1>
<div class="box">
<label for="u">Dán link YouTube, TikTok, Facebook… (mỗi dòng một link, dán nhiều link được)</label>
<textarea id="u" rows="4" placeholder="https://...&#10;https://..." autofocus spellcheck="false"></textarea>
<div id="info" class="small" style="margin-top:12px"></div>
<div class="row"><div><label for="m">Tải về</label><select id="m"><option value="video">Video (mp4)</option><option value="audio">Chỉ âm thanh (mp3)</option></select></div>
<div><label for="q">Chất lượng</label><select id="q"></select></div></div>
<label for="dir">Lưu vào thư mục</label>
<input id="dir" type="text" spellcheck="false" style="width:100%;box-sizing:border-box;background:#202d47;color:inherit;border:1px solid #46587d;border-radius:10px;padding:10px;font:inherit">
<div id="drv" style="margin-top:8px"></div>
<button id="pick" type="button" style="margin-top:8px">📁 Chọn thư mục…</button><button id="setdir" type="button" style="margin-top:8px">✔ Dùng thư mục này</button>
<div style="border-top:1px solid #3a4a6b;margin-top:14px"></div>
<button id="go">Tải về máy</button><button id="open" type="button">📂 Mở thư mục đã tải</button>
<p id="st" class="small" role="status"></p><progress id="bar" max="100" value="0" hidden></progress><div id="list"></div>
</div>
<div class="box"><button id="up" type="button" style="margin-top:0">🔄 Cập nhật công cụ tải</button>
<p class="small">Khi YouTube đổi cách chặn và công cụ ngừng chạy, ông bấm nút này rồi mở lại chương trình. Ông chọn thư mục lưu ở ô "Lưu vào thư mục" phía trên, chương trình nhớ lựa chọn cho lần sau.</p></div>
<script>
const T="__TOKEN__",$=i=>document.getElementById(i);
const api=async(p,b)=>{const r=await fetch(p,{method:'POST',headers:{'X-Token':T,'Content-Type':'application/json'},body:JSON.stringify(b||{})});return r.json()};
const Q={video:[['best','Cao nhất'],['1080','1080p'],['720','720p'],['480','480p'],['360','360p']],audio:[['192','192 kbps'],['128','128 kbps'],['320','320 kbps']]};
const fillQ=()=>{$('q').innerHTML=Q[$('m').value].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')};$('m').onchange=fillQ;fillQ();
let timer=null;
const links=()=>[...new Set(($('u').value.match(/https?:\/\/[^\s"'<>]+/g)||[]))];
const short=u=>u.replace(/^https?:\/\/(www\.)?/,'').slice(0,70);
$('u').addEventListener('change',async()=>{const L=links();if(!L.length)return;
  if(L.length>1){$('info').textContent='Có '+L.length+' link. Bấm "Tải về máy" để tải lần lượt, mỗi lần 2 video.';return}
  $('info').textContent='Đang xem link…';
  const d=await api('/api/info',{url:L[0]});if(d.error){$('info').textContent='Không đọc được link: '+d.error;return}
  const m=d.duration?Math.floor(d.duration/60)+':'+String(d.duration%60).padStart(2,'0'):'';
  $('info').innerHTML=(d.thumb?`<img src="${d.thumb}" alt="" style="max-height:160px"><br>`:'')+`<b></b> ${d.site||''} ${m?'· '+m:''}`;$('info').querySelector('b').textContent=d.title||''});
let running=false;
$('go').onclick=async()=>{const L=links();if(!L.length){$('st').textContent='Ông dán link đầy đủ nhé (mỗi dòng một link).';return}
  if(running)return;running=true;$('go').disabled=true;$('bar').hidden=true;$('list').innerHTML='';
  const mode=$('m').value,quality=$('q').value;let done=0,fail=0,next=0;
  const rows=L.map(u=>{const d=document.createElement('div');d.className='it';d.innerHTML='<div class="t"></div><progress max="100" value="0"></progress><div class="s small">Đang chờ…</div>';d.querySelector('.t').textContent=short(u);$('list').appendChild(d);return d});
  const sum=()=>{$('st').textContent='Đã xong '+done+'/'+L.length+(fail?' · lỗi '+fail:'')+'…'};sum();
  const one=async i=>{const bar=rows[i].querySelector('progress'),s=rows[i].querySelector('.s');
    try{const d=await api('/api/start',{url:L[i],mode,quality});if(!d.id)throw new Error(d.error||'không bắt đầu được');
      await new Promise(res=>{const tm=setInterval(async()=>{let p;try{p=await api('/api/progress',{id:d.id})}catch(e){return}
        bar.value=p.pct||0;s.textContent=p.msg||'';
        if(p.state==='done'){clearInterval(tm);bar.value=100;s.textContent='✅ '+(p.file||'').split(/[\\/]/).pop()+(p.msg&&p.msg!=='Xong rồi.'?' — '+p.msg.replace('Xong rồi.','').trim():'');done++;sum();res()}
        else if(p.state==='error'){clearInterval(tm);s.textContent='❌ '+p.msg;fail++;done++;sum();res()}},800)})}
    catch(e){s.textContent='❌ '+e.message;fail++;done++;sum()}};
  const worker=async()=>{while(next<L.length){const i=next++;await one(i)}};
  await Promise.all([worker(),worker()]);
  running=false;$('go').disabled=false;
  $('st').textContent='Xong '+(L.length-fail)+'/'+L.length+' video'+(fail?' · lỗi '+fail+' (nếu là YouTube/TikTok vừa đổi thì bấm "Cập nhật công cụ tải")':'')+'.'};
$('open').onclick=()=>api('/api/open');
const showDir=d=>{if(d.dir)$('dir').value=d.dir;if(d.error)$('st').textContent='❌ '+d.error;else if(d.dir)$('st').textContent='📁 Sẽ lưu vào: '+d.dir};
const setDir=async p=>showDir(await api('/api/setdir',{path:p}));
$('setdir').onclick=()=>setDir($('dir').value);
$('dir').addEventListener('keydown',e=>{if(e.key==='Enter')setDir($('dir').value)});
$('pick').onclick=async()=>{$('st').textContent='Đang mở hộp chọn thư mục (xem cửa sổ nhỏ hiện lên)…';const d=await api('/api/pick');if(d.dir)showDir(d);else $('st').textContent=d.error||'Ông chưa chọn thư mục nào.'};
(async()=>{const d=await api('/api/getdir');$('dir').value=d.dir||'';(d.drives||[]).forEach(x=>{const b=document.createElement('button');b.type='button';b.className='d';b.textContent='Ổ '+x.replace('\\','');b.onclick=()=>setDir(x+'Kho-bau-tai-video');$('drv').appendChild(b)})})();
$('up').onclick=async()=>{$('up').disabled=true;$('st').textContent='Đang cập nhật công cụ tải…';const d=await api('/api/update');$('st').textContent=d.msg;$('up').disabled=false};
</script></main><script src="nav.js"></script></body></html>'''


# ======================= BAN SAO TRANG KHO BAU TREN MAY =======================
TEXT_EXT = {".html", ".js", ".css", ".json", ".txt", ".mjs", ".svg", ".webmanifest", ".md"}
MIME = {".js": "application/javascript; charset=utf-8", ".mjs": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".wasm": "application/wasm",
        ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".mp4": "video/mp4",
        ".webm": "video/webm", ".onnx": "application/octet-stream", ".txt": "text/plain; charset=utf-8"}
REFRESHED = {}
FETCH_LOCKS = {}
FETCH_LOCKS_GUARD = threading.Lock()

def safe_rel(path):
    rel = urllib.parse.unquote(path.split("?")[0].split("#")[0]).replace("\\", "/")
    parts = [x for x in rel.split("/") if x]
    if any(x in (".", "..") or ":" in x for x in parts): return None
    return "/".join(parts) or "index.html"

def fetch_to(url, dest, timeout):
    req = urllib.request.Request(url, headers={"User-Agent": "KhoBauTrenMay/1"})
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    tmp = dest + ".part"
    with urllib.request.urlopen(req, timeout=timeout) as r:
        if getattr(r, "status", 200) != 200: raise IOError("HTTP %s" % r.status)
        with open(tmp, "wb") as f: shutil.copyfileobj(r, f, 1 << 20)
    os.replace(tmp, dest)

def get_site_file(rel):
    """Tra ve duong dan file trong bo nho tren may. File chua co thi tai ve tu trang web (chi tai mot lan).
    File chu (html, js, css...) luon lay ban moi nhat khi co mang, mat mang thi dung ban da luu."""
    dest = os.path.join(SITE, *rel.split("/"))
    if os.path.commonpath([os.path.abspath(dest), os.path.abspath(SITE)]) != os.path.abspath(SITE): return None
    ext = os.path.splitext(rel)[1].lower(); text = ext in TEXT_EXT or ext == ""
    have = os.path.isfile(dest)
    if have and not text: return dest
    if have and time.time() - REFRESHED.get(rel, 0) < 60: return dest
    with FETCH_LOCKS_GUARD: lock = FETCH_LOCKS.setdefault(rel, threading.Lock())
    with lock:
        if os.path.isfile(dest) and (not text or time.time() - REFRESHED.get(rel, 0) < 60): return dest
        try:
            fetch_to(ORIGIN + urllib.parse.quote(rel), dest, 4 if have else 60 * 30)
            REFRESHED[rel] = time.time()
        except Exception:
            if not have:
                try: os.remove(dest + ".part")
                except Exception: pass
                return None
            REFRESHED[rel] = time.time() - 30   # mat mang: dung ban da luu, thu lai sau it giay
    return dest if os.path.isfile(dest) else None


# ---- tai san toan bo trang ve may (chay nen) ----
PRE = {"state": "idle", "done": 0, "total": 0, "bytes": 0, "fail": 0, "msg": ""}
APPMODE = "--app" in sys.argv or os.environ.get("KB_APP") == "1"
LAST_PING = [0.0]
IDLE_EXIT = float(os.environ.get("KB_IDLE") or 150)
TOOL_REL = "tool/tai-video.py"
UPD = {"state": "idle", "pending": 0, "tool_new": False, "msg": ""}
MANI = os.path.join(SITE, ".manifest.json")
TOOLSHA = os.path.join(APPDIR, ".tool-sha")
def list_tree():
    api = os.environ.get("KB_TREE") or "https://api.github.com/repos/cuongnx01/kho-bau/git/trees/main?recursive=1"
    req = urllib.request.Request(api, headers={"User-Agent": "KhoBauTrenMay/1", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r: data = json.load(r)
    out = {}
    for t in data.get("tree", []):
        p = t.get("path", "")
        if t.get("type") != "blob" or p.startswith(".") or "/." in p: continue
        if "/" not in p and p.endswith((".md", ".py", ".bat", ".yml", ".gitignore")): continue
        out[p] = t.get("sha", "")
    return out
def load_mani():
    try: return json.load(open(MANI, encoding="utf8"))
    except Exception: return {}
def save_mani(m):
    os.makedirs(SITE, exist_ok=True)
    tmp = MANI + ".tmp"; json.dump(m, open(tmp, "w", encoding="utf8")); os.replace(tmp, MANI)
def read_text(p):
    try: return open(p, encoding="utf8").read().strip()
    except Exception: return ""
def sync(apply_changes):
    """apply_changes=False: chi dem xem co gi moi. True: tai file moi/sua, xoa file da bi go."""
    if PRE["state"] == "running": return
    PRE.update(state="running", done=0, total=0, bytes=0, fail=0, msg="Đang kiểm tra…")
    try: tree = list_tree()
    except Exception as e:
        PRE.update(state="error", msg="Không kiểm tra được (cần có mạng): %s" % e); return
    mani = load_mani()
    site = {p: h for p, h in tree.items() if p != TOOL_REL and safe_rel(p) == p}
    import hashlib
    def gsha(fp):
        h = hashlib.sha1(b"blob %d\0" % os.path.getsize(fp))
        with open(fp, "rb") as f:
            for ch in iter(lambda: f.read(1 << 20), b""): h.update(ch)
        return h.hexdigest()
    for p, h in site.items():                      # file da co san (tai tu ban cu): nhan neu dung noi dung
        fp = os.path.join(SITE, *p.split("/"))
        if p not in mani and os.path.isfile(fp):
            try:
                if gsha(fp) == h: mani[p] = h
            except Exception: pass
    todo = [p for p, h in site.items() if mani.get(p) != h or not os.path.isfile(os.path.join(SITE, *p.split("/")))]
    gone = [p for p in mani if p not in site]
    tool_sha = tree.get(TOOL_REL, "")
    tool_new = bool(tool_sha) and read_text(TOOLSHA) != tool_sha
    UPD.update(pending=len(todo) + len(gone), tool_new=tool_new)
    if not apply_changes:
        PRE.update(state="done" if not todo else "idle", total=len(site), done=len(site) - len(todo))
        if not todo: UPD["msg"] = "Đã là bản mới nhất." if not tool_new else "Có bản tool mới."
        else: UPD["msg"] = "Có %d file mới hoặc đã sửa." % len(todo)
        if todo: PRE["state"] = "idle"
        return
    PRE["total"] = len(todo)
    for rel in todo:
        dest = os.path.join(SITE, *rel.split("/"))
        try:
            fetch_to(ORIGIN + urllib.parse.quote(rel), dest, 600)
            mani[rel] = site[rel]; PRE["bytes"] += os.path.getsize(dest); REFRESHED[rel] = time.time()
        except Exception:
            PRE["fail"] += 1
        PRE["done"] += 1
        if PRE["done"] % 25 == 0: save_mani(mani)
    for rel in gone:
        try: os.remove(os.path.join(SITE, *rel.split("/")))
        except Exception: pass
        mani.pop(rel, None)
    save_mani(mani)
    # cap nhat chinh tool
    if tool_new:
        try:
            newp = os.path.join(APPDIR, "tai-video.py.moi")
            fetch_to(ORIGIN + urllib.parse.quote(TOOL_REL), newp, 60)
            src = open(newp, "rb").read()
            compile(src, "tai-video.py", "exec")           # chi nhan neu file hop le
            cur = os.path.abspath(__file__)
            if src != open(cur, "rb").read():
                shutil.copyfile(cur, cur + ".cu")           # giu ban cu phong khi hong
                shutil.copyfile(newp, cur)
                UPD["restart"] = True
            open(TOOLSHA, "w").write(tool_sha)
            os.remove(newp)
        except Exception as e:
            PRE["fail"] += 1; UPD["msg"] = "Chưa cập nhật được chính tool: %s" % e
    ok = PRE["fail"] == 0
    if ok:
        try: open(os.path.join(SITE, ".day-du"), "w").write(str(time.time()))
        except Exception: pass
    UPD.update(pending=0, tool_new=False)
    msg = "Đã cập nhật xong (%d file mới/sửa, %d file bỏ)." % (len(todo), len(gone)) if ok else "Còn %d file chưa tải được, bấm cập nhật lại khi có mạng." % PRE["fail"]
    if UPD.get("restart"): msg += " Tool có bản mới, sẽ tự khởi động lại."
    PRE.update(state="done" if ok else "partial", msg=msg); UPD["msg"] = msg
def prefetch_all(): sync(True)
def auto_update_loop():
    """Tu cap nhat: luc mo tool va moi 30 phut, co mang thi tu tai ban moi cua web (va cua chinh tool)."""
    time.sleep(3)
    while True:
        try:
            if PRE["state"] != "running":
                sync(True)
                if UPD.get("restart"):
                    for _ in range(240):                      # cho het viec dang chay (tai/nen) roi moi khoi dong lai
                        if not any(j.get("state") == "run" for j in JOBS.values()): break
                        time.sleep(5)
                    restart_self()
        except Exception:
            pass
        time.sleep(1800)
def check_updates(): sync(False)
def find_browser():
    forced = os.environ.get("KB_BROWSER")
    if forced: return forced
    pf = [os.environ.get(k) for k in ("ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA")]
    for base in pf:
        if not base: continue
        for rel in (r"Microsoft\Edge\Application\msedge.exe", r"Google\Chrome\Application\chrome.exe"):
            p = os.path.join(base, rel)
            if os.path.isfile(p): return p
    return None
def open_ui(url):
    """Mo thanh cua so rieng nhu mot phan mem (khong thanh dia chi, khong tab). Khong co Edge/Chrome thi mo trinh duyet thuong."""
    b = find_browser()
    if b:
        try:
            prof = os.path.join(APPDIR, "cua-so-tool")
            subprocess.Popen([b, "--app=" + url, "--user-data-dir=" + prof, "--window-size=1280,860", "--no-first-run", "--no-default-browser-check"])
            return
        except Exception:
            pass
    webbrowser.open(url)
def idle_watch():
    while True:
        time.sleep(5)
        if LAST_PING[0] and time.time() - LAST_PING[0] > IDLE_EXIT:
            os._exit(0)
def restart_self():
    time.sleep(0.8)
    env = dict(os.environ); env["KB_RESTART"] = "1"
    if APPMODE: env["KB_APP"] = "1"; env["KB_NOWINDOW"] = "1"
    flags = 0x00000010 if os.name == "nt" else 0       # CREATE_NEW_CONSOLE
    subprocess.Popen([sys.executable, os.path.abspath(__file__)], env=env, creationflags=flags, cwd=APPDIR)
    os._exit(0)

def cache_size():
    n = 0
    for r, _, fs in os.walk(SITE):
        for f in fs:
            try: n += os.path.getsize(os.path.join(r, f))
            except Exception: pass
    return n

BADGE = ('<div id="kbbadge" style="position:fixed;right:10px;bottom:10px;z-index:3000;background:#14232e;border:1px solid #7ee0c3;color:#e8f1f5;border-radius:999px;'
         'padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer">💻 Tool trên Win</div>'
         '<div id="kbpanel" hidden style="position:fixed;right:10px;bottom:52px;z-index:3001;width:300px;background:#101c26;border:1px solid #7ee0c3;color:#e8f1f5;border-radius:14px;padding:14px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px #0008">'
         '<b>💻 Tool trên Win</b><div id="kbinfo" style="margin:8px 0;color:#b9cbd6"></div>'
         '<button id="kbup" style="font:inherit;padding:8px 12px;border-radius:9px;border:1px solid #7ee0c3;background:#1f4a47;color:inherit;cursor:pointer">⬆️ Cập nhật</button> '
         '<button id="kbrs" hidden style="font:inherit;padding:8px 12px;border-radius:9px;border:1px solid #ffd27e;background:#4a3a1f;color:inherit;cursor:pointer">🔄 Khởi động lại</button> '
         '<button id="kbquit" style="font:inherit;padding:8px 12px;border-radius:9px;border:1px solid #d77;background:#4a1f1f;color:inherit;cursor:pointer">⏻ Tắt tool</button> '
         '<button id="kbclr" style="font:inherit;padding:8px 12px;border-radius:9px;border:1px solid #46587d;background:#202d47;color:inherit;cursor:pointer">🧹 Xóa bộ nhớ</button></div>'
         '<script>(function(){var $=function(i){return document.getElementById(i)},H={"X-KB":"1"},busy=false;'
         'function post(p){return fetch(p,{method:"POST",headers:H})}'
         'async function st(){try{var s=await (await fetch("/__status")).json(),p=s.pre,u=s.upd,t="";'
         'if(p.state==="running"){t="Đang làm: "+p.done+"/"+p.total+" file ("+Math.round(p.bytes/1048576)+" MB)";$("kbbadge").textContent="💻 Đang cập nhật "+p.done+"/"+p.total;busy=true}'
         'else{busy=false;t=(u.msg||p.msg||"")+" · Bộ nhớ: "+s.cache;$("kbbadge").textContent=(u.pending>0||u.tool_new)?"💻 Có bản mới":(u.restart?"💻 Cần khởi động lại":"💻 Tool trên Win")}'
         '$("kbinfo").textContent=t;$("kbrs").hidden=!u.restart;$("kbup").disabled=busy;return busy}catch(e){$("kbinfo").textContent="Mất kết nối tool.";return false}}'
         'async function loop(){var b=await st();if(b)setTimeout(loop,1500)}'
         '$("kbbadge").onclick=function(){$("kbpanel").hidden=!$("kbpanel").hidden;st()};'
         '$("kbup").onclick=async function(){await post("/__update");setTimeout(loop,400)};'
         '$("kbrs").onclick=async function(){await post("/__restart");$("kbinfo").textContent="Đang khởi động lại… cửa sổ đen mới sẽ hiện, đợi vài giây rồi tải lại trang (F5).";setTimeout(function(){location.reload()},6000)};'
         '$("kbquit").onclick=async function(){if(confirm("Tắt tool? Lần sau bấm biểu tượng để mở lại.")){await post("/__quit");document.body.innerHTML="<p style=\'font:18px system-ui;padding:30px;color:#eee;background:#111\'>Đã tắt tool. Ông đóng cửa sổ này.</p>"}};'
         'setInterval(function(){fetch("/__ping").catch(function(){})},15000);fetch("/__ping").catch(function(){});'
         '$("kbclr").onclick=async function(){if(confirm("Xóa bộ nhớ các file đã tải? Sau đó bấm Cập nhật để tải lại (cần mạng).")){await post("/__clear");st()}};'
         'setTimeout(async function(){var s=await (await fetch("/__status")).json();if(s.pre.state==="running")loop();else{await post("/__check");setTimeout(st,2500)}},1200);'
         '})()</script>')

NEN_STYLE = ('<style>#nenbox{background:#18233a;border:1px solid #3a4a6b;border-radius:16px;padding:18px;margin:16px 0;color:#eef2fb}'
 '#nenbox label{display:block;margin:12px 0 6px}#nenbox select,#nenbox input[type=text]{width:100%;box-sizing:border-box;background:#202d47;color:inherit;border:1px solid #46587d;border-radius:10px;padding:10px;font:inherit}'
 '#nenbox button{font:inherit;padding:11px 18px;border-radius:10px;border:1px solid #9ee6d3;background:#1f4a47;color:inherit;cursor:pointer;margin:14px 8px 0 0}#nenbox button:disabled{opacity:.5}'
 '#nenbox .row{display:flex;gap:.8rem;flex-wrap:wrap}#nenbox .row>div{flex:1 1 12rem}#nenbox .it{border:1px solid #3a4a6b;border-radius:10px;padding:8px 12px;margin-top:8px}'
 '#nenbox .it .t{font-weight:600;word-break:break-all}#nenbox .small{color:#aab6cf;font-size:14px}#nenbox progress{width:100%;height:14px}</style>')
NEN_HTML = r'''<div class="box" id="nenbox"><h2 style="margin:.2em 0">🗜️ Nén video trên máy</h2>
<p class="small" style="margin-top:0">Nhanh hơn bản trên web nhiều lần, nén được video rất nặng và đọc được cả AV1. File gốc giữ nguyên, bản nén lưu cạnh file gốc (thêm "-nen").</p>
<div class="row"><div><label for="npct">Giảm dung lượng</label><select id="npct"><option value="0">Tự động (giữ chất lượng)</option><option value="25">Giảm 25%</option><option value="50">Giảm 50%</option><option value="75">Giảm 75%</option><option value="90">Giảm 90% (hình sẽ giảm chất lượng)</option></select></div>
<div><label for="nlv">Mức chất lượng (khi chọn Tự động)</label><select id="nlv"><option value="hq">Cao</option><option value="bal">Cân bằng</option><option value="small">Nhỏ nhất</option></select></div>
<div><label for="nres">Độ phân giải</label><select id="nres"><option value="keep">Giữ nguyên</option><option value="1080">Tối đa 1080p</option><option value="720">Tối đa 720p</option></select></div></div>
<label for="nout">Lưu bản nén vào thư mục (để trống = lưu cạnh file gốc)</label>
<input id="nout" type="text" spellcheck="false" placeholder="Ví dụ D:\\Video-da-nen" style="width:100%;box-sizing:border-box;background:#202d47;color:inherit;border:1px solid #46587d;border-radius:10px;padding:10px;font:inherit">
<button id="nfolder" type="button">📁 Chọn thư mục lưu…</button><button id="nsame" type="button">↩ Lưu cạnh file gốc</button><br>
<button id="npick" type="button">📂 Chọn video để nén…</button><button id="ngo" type="button" disabled>🗜️ Nén</button><button id="nstop" type="button" hidden>⏸ Tạm dừng</button><button id="nresume" type="button" hidden>▶ Làm tiếp</button><button id="ncancel" type="button" hidden>✖ Hủy bỏ</button>
<p id="nst" class="small" role="status"></p><div id="nlist"></div></div>
'''
NEN_JS = r'''let nfiles=[],ninfo=[],ncur=null,nstop=false;
const hum=n=>n>=1073741824?(n/1073741824).toFixed(2)+' GB':(n/1048576).toFixed(n>=10485760?0:1)+' MB';
const vbrFor=(size,p,dur)=>Math.max(120000,(size*(1-p/100)*8*.94-dur*128000)/dur);
function nest(i){const e=document.getElementById('ne'+i),f=ninfo[i],p=+$('npct').value;if(!e||!f)return;
  if(!p){e.textContent='Dung lượng gốc '+hum(f.size)+(f.vc?' · chuẩn '+f.vc.toUpperCase():'')+(f.dur?' · dài '+Math.round(f.dur/60)+' phút':'')+'. Chế độ tự động thường giảm khoảng 40–60%.';return}
  let t='Dự kiến: '+hum(f.size)+' → khoảng '+hum(f.size*(1-p/100));
  if(f.dur>0&&f.w){const r=$('nres').value,m=r==='keep'?1:Math.min(1,+r/Math.min(f.w,f.h));const w=f.w*m,h=f.h*m,bpp=vbrFor(f.size,p,f.dur)/(w*h*30);
    t+=bpp<.035?' · ⚠️ mức này sẽ thấy hình bị vỡ. Nên giảm ít hơn hoặc hạ độ phân giải.':bpp<.06?' · hơi mềm hơn bản gốc nhưng vẫn xem tốt.':' · chất lượng vẫn tốt.'}
  e.textContent=t}
const nestAll=()=>nfiles.forEach((_,i)=>nest(i));$('npct').addEventListener('change',nestAll);$('nres').addEventListener('change',nestAll);
window.addEventListener('beforeunload',e=>{if(!$('nstop').hidden||!$('nresume').hidden){e.preventDefault();e.returnValue=''}});
try{$('nout').value=localStorage.getItem('nen-out')||''}catch(_){}
$('nout').onchange=()=>{try{localStorage.setItem('nen-out',$('nout').value.trim())}catch(_){}};
$('nsame').onclick=()=>{$('nout').value='';$('nout').onchange()};
$('nfolder').onclick=async()=>{$('nst').textContent='Đang mở hộp chọn thư mục (xem cửa sổ nhỏ hiện lên)…';const d=await api('/api/pickdir',{start:$('nout').value});if(d.dir){$('nout').value=d.dir;$('nout').onchange();$('nst').textContent='Sẽ lưu bản nén vào: '+d.dir}else $('nst').textContent='Ông chưa chọn thư mục nào.'};
const nrow=(i)=>document.getElementById('nr'+i);
$('npick').onclick=async()=>{$('nst').textContent='Đang mở hộp chọn file (xem cửa sổ nhỏ hiện lên)…';const d=await api('/api/pickfiles');nfiles=d.files||[];
  $('nlist').innerHTML='';nfiles.forEach((p,i)=>{const e=document.createElement('div');e.className='it';e.id='nr'+i;e.innerHTML='<div class="t"></div><div class="small" id="ne'+i+'"></div><progress max="100" value="0"></progress><div class="s small">Chờ nén</div>';e.querySelector('.t').textContent=p;$('nlist').append(e)});
  ninfo=[];for(let i=0;i<nfiles.length;i++){try{ninfo[i]=await api('/api/fileinfo',{path:nfiles[i]})}catch(_){ninfo[i]=null}nest(i)}
  $('ngo').disabled=!nfiles.length;$('nst').textContent=nfiles.length?nfiles.length+' video đã chọn.':(d.error||'Ông chưa chọn file nào.')};
$('nstop').onclick=async()=>{if(!ncur)return;const d=await api('/api/pause',{id:ncur,on:true});if(d.ok){$('nstop').hidden=true;$('nresume').hidden=false}else $('nst').textContent='Chưa tạm dừng được, ông bấm Hủy bỏ rồi nén lại sau.'};
$('nresume').onclick=async()=>{if(!ncur)return;await api('/api/pause',{id:ncur,on:false});$('nresume').hidden=true;$('nstop').hidden=false};
$('ncancel').onclick=async()=>{nstop=true;$('nst').textContent='Đang hủy…';if(ncur)try{await api('/api/cancel',{id:ncur})}catch(_){}};
$('ngo').onclick=async()=>{if(!nfiles.length)return;nstop=false;$('ngo').disabled=true;$('npick').disabled=true;$('nstop').hidden=false;$('nresume').hidden=true;$('ncancel').hidden=false;let ok=0;
  for(let i=0;i<nfiles.length&&!nstop;i++){const e=nrow(i),bar=e.querySelector('progress'),s=e.querySelector('.s');
    try{const d=await api('/api/compress',{path:nfiles[i],pct:+$('npct').value,level:$('nlv').value,res:$('nres').value,outdir:$('nout').value.trim()});if(!d.id)throw new Error(d.error||'không bắt đầu được');ncur=d.id;
      await new Promise(res=>{const tm=setInterval(async()=>{let p;try{p=await api('/api/progress',{id:d.id})}catch(_){return}
        bar.value=p.pct||0;s.textContent=p.msg||'';
        if(p.state==='done'){clearInterval(tm);bar.value=100;s.textContent='✅ '+p.msg;ok++;if(p.file){const b=document.createElement('button');b.type='button';b.textContent='📂 Mở thư mục chứa file';b.style.margin='8px 0 0';b.onclick=()=>api('/api/openfolder',{path:p.file});e.append(b)}res()}
        else if(p.state==='error'){clearInterval(tm);s.textContent='❌ '+p.msg;res()}},700)})}
    catch(err){s.textContent='❌ '+err.message}}
  ncur=null;document.title=(nstop?'Đã hủy':'✅ Nén xong')+' · Tải video';$('nstop').hidden=true;$('nresume').hidden=true;$('ncancel').hidden=true;$('nst').textContent=nstop?'Đã hủy. Xong '+ok+'/'+nfiles.length+' video.':'Xong '+ok+'/'+nfiles.length+' video.';$('ngo').disabled=false;$('npick').disabled=false};
if(location.hash==='#nen')document.getElementById('nenbox').scrollIntoView();
'''

def inject_html(text, rel):
    if rel == "nen-file.html":
        js = ('<script>(function(){const T="%s",$=i=>document.getElementById(i);'
              'const api=async(p,b)=>{const r=await fetch(p,{method:"POST",headers:{"X-Token":T,"Content-Type":"application/json"},body:JSON.stringify(b||{})});return r.json()};'
              'const lb=document.getElementById("localbox");if(lb)lb.hidden=true;' % TOKEN) + NEN_JS + '})();</script>'
        i = text.find('<div class="box">')
        if i >= 0:
            text = text[:i] + NEN_STYLE + NEN_HTML + text[i:]
            j = text.rfind("</body>"); text = (text[:j] + js + text[j:]) if j >= 0 else text + js
    if rel == "chinh-sua-video.html":
        js = '<script>window.__KB={token:"%s"};(function(){var r=document.getElementById("localrow"),b=document.getElementById("localbtn");if(r){r.hidden=false;var c=document.getElementById("uselocal");if(c)c.checked=true}if(b)b.hidden=true})();</script>' % TOKEN
        j = text.rfind("</body>"); text = (text[:j] + js + text[j:]) if j >= 0 else text + js
    j = text.rfind("</body>")
    return (text[:j] + BADGE + text[j:]) if j >= 0 else text + BADGE

# ---- Trinh dung video: xuat bang ffmpeg tren may ----
import tempfile
EDIT_ROOT = os.path.join(tempfile.gettempdir(), "kho-bau-dung-video")
SAFE_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$")

def edit_dir(job, create=False):
    if not SAFE_NAME.match(job or ""): raise RuntimeError("Mã công việc không hợp lệ.")
    d = os.path.join(EDIT_ROOT, job)
    if create: os.makedirs(d, exist_ok=True)
    return d

def edit_cleanup_old():
    try:
        now = time.time()
        for n in os.listdir(EDIT_ROOT):
            p = os.path.join(EDIT_ROOT, n)
            if now - os.path.getmtime(p) > 6 * 3600: shutil.rmtree(p, ignore_errors=True)
    except Exception: pass

def edit_probe_audio(job, name):
    f = ffmpeg_path()
    if not f: raise RuntimeError("Chưa có ffmpeg.")
    if not SAFE_NAME.match(name or ""): raise RuntimeError("Tên tệp không hợp lệ.")
    p = os.path.join(edit_dir(job), name)
    r = subprocess.run([f, "-hide_banner", "-i", p], capture_output=True, text=True, errors="replace",
                       creationflags=0x08000000 if os.name == "nt" else 0)
    return bool(re.search(r"Stream #\d+:\d+.*Audio:", r.stderr or ""))

def run_edit_render(jid, args, total, name):
    J = JOBS[jid]
    keep_awake(True)
    try:
        f = ffmpeg_path()
        if not f: raise RuntimeError("Chưa có ffmpeg. Ông đóng chương trình rồi mở lại để nó tự cài.")
        d = edit_dir(jid)
        args = [str(a) for a in args]
        # chi cho phep tep nam trong thu muc cong viec (khong duong dan tuyet doi)
        for i, a in enumerate(args):
            if a == "-i" and (i + 1 >= len(args) or not SAFE_NAME.match(args[i + 1])):
                raise RuntimeError("Tham số xuất không hợp lệ.")
        if not args or args[-1] != "out.mp4": raise RuntimeError("Tham số xuất không hợp lệ.")
        cmd = [f, "-y", "-hide_banner", "-loglevel", "error", "-progress", "pipe:1", "-nostats"] + args
        flags = (0x08000000 | 0x00004000) if os.name == "nt" else 0
        J["msg"] = "bắt đầu…"
        p = subprocess.Popen(cmd, cwd=d, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace", creationflags=flags)
        PROCS[jid] = p
        errbuf = []
        threading.Thread(target=lambda: errbuf.append(p.stderr.read()), daemon=True).start()
        win = []
        for line in p.stdout:
            m = re.match(r"out_time_(?:us|ms)=(\d+)", line)
            if m and total > 0:
                frac = min(0.99, int(m.group(1)) / 1e6 / total); now = time.time()
                if win and now - win[-1][0] > 5: win.clear()
                win.append((now, frac)); win = win[-25:]
                J["pct"] = int(frac * 100); eta = ""
                if len(win) > 5 and frac > win[0][1] and now > win[0][0]:
                    eta = " · còn " + fmt_eta((1 - frac) * (now - win[0][0]) / (frac - win[0][1]))
                J["msg"] = "%d%%%s" % (J["pct"], eta)
        p.wait()
        PROCS.pop(jid, None)
        if J.get("cancel"):
            J.update(state="error", msg="Đã hủy xuất."); return
        out = os.path.join(d, "out.mp4")
        if p.returncode != 0 or not os.path.exists(out) or os.path.getsize(out) == 0:
            raise RuntimeError("ffmpeg báo lỗi: " + (errbuf[0].strip()[-300:] if errbuf else "không rõ"))
        os.makedirs(OUT, exist_ok=True)
        base = re.sub(r"[^A-Za-z0-9._-]", "_", name or "video-kho-bau.mp4")
        if not base.lower().endswith(".mp4"): base += ".mp4"
        dest = unique_path(os.path.join(OUT, base))
        shutil.move(out, dest)
        J.update(state="done", pct=100, file=dest, size=os.path.getsize(dest), msg="Đã lưu: " + dest)
        if os.name == "nt":
            try:
                import winsound; winsound.MessageBeep()
            except Exception: pass
    except Exception as e:
        J.update(state="error", msg=clean_err(e))
    finally:
        keep_awake(False)
        try:
            for fn in os.listdir(edit_dir(jid)):
                if fn != "out.mp4": os.remove(os.path.join(edit_dir(jid), fn))
        except Exception: pass

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_json(self, d, code=200):
        b = json.dumps(d, ensure_ascii=False).encode("utf8")
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def host_ok(self):
        return self.headers.get("Host", "").startswith(("127.0.0.1", "localhost"))
    def send_page(self, text):
        b = text.encode("utf8")
        self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def send_file_range(self, p, ctype):
        size = os.path.getsize(p); start, end, code = 0, size - 1, 200
        m = re.match(r"bytes=(\d*)-(\d*)", self.headers.get("Range") or "")
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = int(m.group(2)) if m.group(2) else size - 1
            else:
                start = max(0, size - int(m.group(2)))
            end = min(end, size - 1)
            if start > end:
                self.send_response(416); self.send_header("Content-Range", "bytes */%d" % size); self.end_headers(); return
            code = 206
        self.send_response(code); self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes"); self.send_header("Content-Length", str(end - start + 1)); self.send_header("Cache-Control", "no-store")
        if code == 206: self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.end_headers()
        try:
            with open(p, "rb") as f:
                f.seek(start); left = end - start + 1
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk: break
                    self.wfile.write(chunk); left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
    def send_msg(self, code, text):
        b = ("<!doctype html><meta charset=utf-8><body style='font:16px system-ui;background:#101827;color:#eef2fb;padding:30px'>" + text).encode("utf8")
        self.send_response(code); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if not self.host_ok(): return self.send_msg(403, "forbidden")
        path = self.path.split("?")[0]
        if path == "/__recent":
            return self.send_json({"recent": time.time() - LAST_GET[0] < 10})
        if path == "/__status":
            return self.send_json({"cache": human(cache_size()), "origin": ORIGIN, "dir": SITE, "pre": PRE, "upd": UPD})
        if path == "/__ping":
            LAST_PING[0] = time.time(); return self.send_json({"ok": True})
        if path == "/api/vget":
            q = urllib.parse.parse_qs(self.path.split("?", 1)[1] if "?" in self.path else "")
            if (q.get("t") or [""])[0] != TOKEN: return self.send_msg(403, "forbidden")
            job = (q.get("job") or [""])[0]
            try: fp = os.path.join(edit_dir(job), "out.mp4")
            except Exception: return self.send_msg(400, "bad job")
            if not os.path.isfile(fp):
                j = JOBS.get(job) or {}
                fp = j.get("file") or ""
                if not fp or not os.path.isfile(fp): return self.send_msg(404, "Chưa có file.")
            return self.send_file_range(fp, "video/mp4")
        if path == "/tai-video.html":
            LAST_GET[0] = time.time()
            return self.send_page(PAGE.replace("__TOKEN__", TOKEN))
        rel = safe_rel(path)
        if rel is None: return self.send_msg(400, "Đường dẫn không hợp lệ.")
        if rel.endswith("/") or "." not in rel.split("/")[-1]: rel = rel.rstrip("/") + "/index.html" if rel != "index.html" else rel
        p = get_site_file(rel)
        if not p:
            return self.send_msg(503, "<h2>Chưa có file này trên máy</h2><p>%s chưa được tải về máy và hiện không có mạng (hoặc trang web không có file này). Có mạng rồi ông mở lại trang, file sẽ tự tải về và lần sau dùng được cả khi mất mạng.</p>" % rel.replace("<", ""))
        ext = os.path.splitext(p)[1].lower()
        if ext == ".html":
            LAST_GET[0] = time.time()
            with open(p, "rb") as f: txt = f.read().decode("utf8", "replace")
            return self.send_page(inject_html(txt, rel))
        size = os.path.getsize(p); start, end, code = 0, size - 1, 200
        m = re.match(r"bytes=(\d*)-(\d*)", self.headers.get("Range") or "")
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = int(m.group(2)) if m.group(2) else size - 1
            else:
                start = max(0, size - int(m.group(2)))
            end = min(end, size - 1)
            if start > end: 
                self.send_response(416); self.send_header("Content-Range", "bytes */%d" % size); self.end_headers(); return
            code = 206
        self.send_response(code)
        self.send_header("Content-Type", MIME.get(ext) or mimetypes.guess_type(p)[0] or "application/octet-stream")
        self.send_header("Accept-Ranges", "bytes"); self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Cache-Control", "no-cache" if ext in TEXT_EXT else "public, max-age=86400")
        if code == 206: self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.end_headers()
        try:
            with open(p, "rb") as f:
                f.seek(start); left = end - start + 1
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk: break
                    self.wfile.write(chunk); left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
    def do_POST(self):
        if self.path == "/__quit" and self.headers.get("X-KB") == "1" and self.host_ok():
            self.send_json({"ok": True}); threading.Timer(0.5, lambda: os._exit(0)).start(); return
        if self.path in ("/__update", "/__check", "/__restart") and self.headers.get("X-KB") == "1" and self.host_ok():
            if self.path == "/__restart":
                threading.Thread(target=restart_self, daemon=True).start(); return self.send_json({"ok": True})
            threading.Thread(target=(prefetch_all if self.path == "/__update" else check_updates), daemon=True).start()
            return self.send_json({"ok": True})
        if self.path == "/__clear" and self.headers.get("X-KB") == "1" and self.host_ok():
            shutil.rmtree(SITE, ignore_errors=True); REFRESHED.clear(); PRE.update(state="idle", done=0, total=0, bytes=0, fail=0); UPD.update(pending=0, tool_new=False, msg="")
            return self.send_json({"ok": True})
        if self.headers.get("X-Token") != TOKEN or not (self.headers.get("Host", "").startswith(("127.0.0.1", "localhost"))):
            return self.send_json({"error": "forbidden"}, 403)
        if self.path.startswith("/api/vput"):
            try:
                q = urllib.parse.parse_qs(self.path.split("?", 1)[1] if "?" in self.path else "")
                job = (q.get("job") or [""])[0]; name = (q.get("name") or [""])[0]
                if not SAFE_NAME.match(name): raise RuntimeError("Tên tệp không hợp lệ.")
                edit_cleanup_old()
                d = edit_dir(job, True); n = int(self.headers.get("Content-Length") or 0)
                if shutil.disk_usage(d).free < n * 1.2 + 200 * 1048576: raise RuntimeError("Ổ đĩa tạm không đủ chỗ trống.")
                with open(os.path.join(d, name), "wb") as f:
                    left = n
                    while left > 0:
                        chunk = self.rfile.read(min(1 << 20, left))
                        if not chunk: break
                        f.write(chunk); left -= len(chunk)
                return self.send_json({"ok": True})
            except Exception as e:
                return self.send_json({"error": clean_err(e)})
        n = int(self.headers.get("Content-Length") or 0)
        try: body = json.loads(self.rfile.read(n) or b"{}")
        except Exception: body = {}
        p = self.path
        try:
            if p == "/api/info":
                return self.send_json(get_info(body["url"]))
            if p == "/api/start":
                jid = uuid.uuid4().hex[:8]; JOBS[jid] = {"state": "run", "pct": 0, "msg": "Bắt đầu…"}
                threading.Thread(target=run_job, args=(jid, body["url"], body.get("mode", "video"), body.get("quality")), daemon=True).start()
                return self.send_json({"id": jid})
            if p == "/api/getdir":
                return self.send_json({"dir": OUT, "drives": list_drives()})
            if p == "/api/setdir":
                return self.send_json({"dir": set_out(body.get("path", ""))})
            if p == "/api/pick":
                d = pick_dir()
                return self.send_json({"dir": set_out(d)} if d else {"dir": ""})
            if p == "/api/fileinfo":
                pth = str(body.get("path", ""))
                i = probe_info(pth) if os.path.isfile(pth) and ffmpeg_path() else {}
                i["size"] = os.path.getsize(pth) if os.path.isfile(pth) else 0
                return self.send_json(i)
            if p == "/api/openfolder":
                return self.send_json({"ok": open_folder_of(str(body.get("path", "")))})
            if p == "/api/pickdir":
                return self.send_json({"dir": pick_any_dir(str(body.get("start") or ""))})
            if p == "/api/pickfiles":
                return self.send_json({"files": pick_files()})
            if p == "/api/compress":
                jid = uuid.uuid4().hex[:8]; JOBS[jid] = {"state": "run", "pct": 0, "msg": "Bắt đầu…"}
                threading.Thread(target=run_compress, args=(jid, str(body.get("path", "")), int(body.get("pct") or 0), body.get("level", "bal"), body.get("res", "keep"), str(body.get("outdir") or "")), daemon=True).start()
                return self.send_json({"id": jid})
            if p == "/api/vprobe":
                return self.send_json({"audio": edit_probe_audio(str(body.get("job", "")), str(body.get("name", "")))})
            if p == "/api/vrender":
                jid = str(body.get("job", "")); edit_dir(jid)
                if not isinstance(body.get("args"), list): return self.send_json({"error": "Thiếu tham số xuất."})
                JOBS[jid] = {"state": "run", "pct": 0, "msg": "Bắt đầu…"}
                threading.Thread(target=run_edit_render, args=(jid, body["args"], float(body.get("total") or 0), str(body.get("name") or "")), daemon=True).start()
                return self.send_json({"ok": True})
            if p == "/api/pause":
                j = JOBS.get(body.get("id")); pr = PROCS.get(body.get("id")); on = bool(body.get("on"))
                if j is None or pr is None or not suspend(pr, on):
                    return self.send_json({"ok": False})
                j["paused"] = on
                if on: j["msg"] = "⏸ Đã tạm dừng ở %d%%. Bấm Làm tiếp để chạy tiếp." % j.get("pct", 0)
                return self.send_json({"ok": True})
            if p == "/api/cancel":
                j = JOBS.get(body.get("id"))
                if j is not None:
                    j["cancel"] = True
                    pr = PROCS.get(body.get("id"))
                    if pr is not None:
                        if j.get("paused"): suspend(pr, False)
                        try: pr.kill()
                        except Exception: pass
                return self.send_json({"ok": True})
            if p == "/api/progress":
                return self.send_json(JOBS.get(body.get("id"), {"state": "error", "msg": "không thấy tác vụ"}))
            if p == "/api/open":
                if os.name == "nt": os.startfile(OUT)
                elif sys.platform == "darwin": subprocess.Popen(["open", OUT])
                else: subprocess.Popen(["xdg-open", OUT])
                return self.send_json({"ok": True})
            if p == "/api/update":
                r = subprocess.run([sys.executable, "-m", "pip", "install", "-U", "yt-dlp"], capture_output=True, text=True)
                return self.send_json({"msg": "Đã cập nhật xong, ông đóng cửa sổ đen rồi mở lại chương trình." if r.returncode == 0 else "Cập nhật chưa được: " + (r.stderr or r.stdout)[-200:]})
        except Exception as e:
            return self.send_json({"error": clean_err(e)})
        self.send_json({"error": "không rõ yêu cầu"}, 404)

def main():
    srv = None
    for _ in range(40 if os.environ.get("KB_RESTART") else 1):
        try: srv = ThreadingHTTPServer(("127.0.0.1", PORT), H); break
        except OSError: time.sleep(0.5)
    if srv is None and APPMODE:
        open_ui("http://127.0.0.1:%d/" % PORT); sys.exit(0)
    if srv is None:
        print("Chương trình đang mở sẵn rồi, ông xem trình duyệt hoặc đóng cửa sổ cũ.")
        time.sleep(3)
        try:
            import urllib.request
            recent = json.load(urllib.request.urlopen("http://127.0.0.1:%d/__recent" % PORT, timeout=3)).get("recent")
        except Exception:
            recent = False
        if not recent:
            webbrowser.open("http://127.0.0.1:%d/" % PORT)
        time.sleep(1); sys.exit(3)
    print("Kho báu trên máy đang chạy. Ông giữ cửa sổ này mở khi dùng. Đóng cửa sổ này là tắt.")
    print("Trang web được lưu về:", SITE)
    threading.Thread(target=auto_update_loop, daemon=True).start()
    print("Tool tự cập nhật theo web (khi có mạng), ông không cần bấm gì.")
    print("Địa chỉ: http://127.0.0.1:%d/" % PORT)
    print("File tải về lưu ở:", OUT, "(đổi ngay trên trang web)")
    def open_if_unseen():
        if time.time() - LAST_GET[0] > 10:
            open_ui("http://127.0.0.1:%d/" % PORT) if APPMODE else webbrowser.open("http://127.0.0.1:%d/" % PORT)
    if APPMODE:
        threading.Thread(target=idle_watch, daemon=True).start()
        if not os.environ.get("KB_NOWINDOW"): open_ui("http://127.0.0.1:%d/" % PORT)
    else:
        threading.Timer(4.0, open_if_unseen).start()
    try: srv.serve_forever()
    except KeyboardInterrupt: pass

if __name__ == "__main__":
    main()
