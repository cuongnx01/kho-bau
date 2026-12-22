# -*- coding: utf-8 -*-
"""Tải video / âm thanh từ YouTube, Shorts, TikTok, Facebook Reel... về máy.
Chạy trên máy của ông (127.0.0.1), dùng công cụ yt-dlp. Không gửi dữ liệu đi đâu."""
import hashlib, importlib, json, mimetypes, os, re, secrets, shutil, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request, uuid, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get('KB_PORT') or 8765)
TOKEN = os.environ.get('KB_TOKEN') or secrets.token_hex(16)      # khoi dong lai van giu ma cu de trang dang mo khong bi loi
APPDIR = os.path.dirname(os.path.abspath(__file__))
ORIGIN = (os.environ.get('KB_ORIGIN') or 'https://cuongnx01.github.io/kho-bau/').rstrip('/') + '/'
SITE = os.environ.get('KB_SITE') or os.path.join(APPDIR, 'du-lieu-trang')
DEFAULT_OUT = os.path.join(os.path.expanduser("~"), "Downloads", "Kho-bau-tai-video")
CFG = os.path.join(os.path.expanduser("~"), ".kho-bau-tai-video.json")
WEB_ORIGIN = "/".join(ORIGIN.split("/")[:3])                     # trang web Kho bau, trang duy nhat ben ngoai duoc dung chung du lieu
NOWIN = 0x08000000 if os.name == "nt" else 0                     # khong nhay cua so den
KHO = os.environ.get("KB_KHO") or os.path.join(APPDIR, "du-lieu-cua-ong")
MODELS = os.environ.get("KB_MODELS") or os.path.join(APPDIR, "mo-hinh")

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
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env, creationflags=NOWIN)
    return os.path.normpath(r.stdout.strip()) if r.stdout.strip() else ""
JOBS = {}
LAST_GET = [0.0]

def new_job(kind, title):
    jid = uuid.uuid4().hex[:8]
    for k in [k for k, j in list(JOBS.items()) if j.get("state") != "run" and time.time() - j.get("t", 0) > 6 * 3600]: JOBS.pop(k, None)
    JOBS[jid] = {"state": "run", "pct": 0, "msg": "Bắt đầu…", "kind": kind, "title": str(title)[:200], "t": time.time()}
    return jid

def working():
    """Con viec dang chay (tai, nen, tach nhac, tai du lieu) thi tool khong duoc tu tat hay tu khoi dong lai."""
    return any(j.get("state") == "run" for j in list(JOBS.values())) or SEP["busy"] > 0 or PIP_LOCK.locked()

def beep():
    if os.name == "nt":
        try:
            import winsound; winsound.MessageBeep()
        except Exception: pass

# ---------------- thu vien Python: tu cai va tu cap nhat ----------------
PIP_LOCK = threading.Lock()
STAMP = os.path.join(APPDIR, ".thu-vien.json")
DEPS = {"msg": ""}
def stamp_get():
    try:
        with open(STAMP, encoding="utf8") as f: return json.load(f)
    except Exception: return {}
def stamp_set(**kw):
    d = stamp_get(); d.update(kw)
    try:
        with open(STAMP + ".tmp", "w", encoding="utf8") as f: json.dump(d, f)
        os.replace(STAMP + ".tmp", STAMP)
    except Exception: pass
def pip_install(*pk):
    if os.environ.get("KB_NOPIP"): return False, "tat"
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "-U"] + list(pk),
                           capture_output=True, text=True, errors="replace", timeout=1800, creationflags=NOWIN)
        return r.returncode == 0, (r.stderr or r.stdout or "")[-300:]
    except Exception as e:
        return False, str(e)[-300:]
def forget_ytdlp():
    for m in [m for m in sys.modules if m.split(".")[0] in ("yt_dlp", "yt_dlp_ejs")]: sys.modules.pop(m, None)
    importlib.invalidate_caches()
def update_ytdlp(force=False):
    """Bo tai video hong la do YouTube, TikTok doi cach chan: moi ngay tu lay ban moi mot lan.
    Kem Deno (mien phi) de YouTube cho du cac muc net."""
    if not force and time.time() - stamp_get().get("ytdlp", 0) < 20 * 3600: return True, ""
    with PIP_LOCK:
        DEPS["msg"] = "Đang cập nhật bộ tải video…"
        ok, err = pip_install("yt-dlp[default]", "deno", "imageio-ffmpeg")
        if not ok: ok, err = pip_install("yt-dlp")
        if ok:
            stamp_set(ytdlp=time.time())
            if not any(j.get("state") == "run" and j.get("kind") == "tai" for j in list(JOBS.values())): forget_ytdlp()
        DEPS["msg"] = "" if ok else "Chưa cập nhật được bộ tải video (cần mạng)."
        return ok, err
def find_deno():
    import sysconfig
    ext = ".exe" if os.name == "nt" else ""
    for sch in (None, "nt_user" if os.name == "nt" else "posix_user"):
        try: d = sysconfig.get_path("scripts") if sch is None else sysconfig.get_path("scripts", sch)
        except Exception: continue
        f = os.path.join(d or "", "deno" + ext)
        if os.path.isfile(f): return f
    return shutil.which("deno")

def ffmpeg_path():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        import shutil
        return shutil.which("ffmpeg")

def yt():
    if PIP_LOCK.locked():
        with PIP_LOCK: pass                                     # doi cap nhat xong roi moi tai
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
    d = find_deno()
    if d: o["js_runtimes"] = {"deno": {"path": d}}
    return o

def video_opts(quality):
    """Chon hinh: dung do phan giai ong chon (tinh theo canh ngan, video doc cung dung), uu tien H.264 + AAC de may nao cung mo duoc."""
    q = str(quality or "1080")
    if q == "best": sort = ["res", "fps", "vcodec:h264", "acodec:aac"]
    else: sort = ["res:%d" % int(q), "vcodec:h264", "fps", "acodec:aac"]
    return {"format": "bv*+ba/b", "format_sort": sort, "merge_output_format": "mp4"}

INFO_CACHE = {}

def get_info(url):
    with yt().YoutubeDL(dict(base_opts(), skip_download=True)) as y:
        d = y.extract_info(url, download=False)
    if d.get("entries"):
        d = next(iter(d["entries"]))
    INFO_CACHE[url] = (time.time(), d)
    return {"title": d.get("title"), "thumb": d.get("thumbnail"), "duration": d.get("duration"),
            "uploader": d.get("uploader") or d.get("channel"), "site": d.get("extractor_key")}

TAI_CUNG = threading.Semaphore(2)
def run_job(jid, url, mode, quality):
    J = JOBS[jid]; J["msg"] = "Đang chờ tới lượt…"
    with TAI_CUNG:
        if J.get("cancel"): J.update(state="error", msg="Đã hủy."); return
        keep_awake(True)
        try: tai_mot(jid, url, mode, quality)
        finally: keep_awake(False)
def tai_mot(jid, url, mode, quality):
    J = JOBS[jid]
    outdir = OUT
    def hook(h):
        if J.get("cancel"): raise RuntimeError("Đã hủy theo yêu cầu.")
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
        o.update(video_opts(quality))
    try:
        if PIP_LOCK.locked(): J["msg"] = "Đang cập nhật bộ tải, xong sẽ tự tải tiếp…"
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
            J["title"] = str(d.get("title") or J.get("title") or "")[:200]
            fn = y.prepare_filename(d)
            if mode == "audio":
                fn = os.path.splitext(fn)[0] + ".mp3"
            elif not os.path.exists(fn):
                fn = os.path.splitext(fn)[0] + ".mp4"
        note = ""
        if mode != "audio":
            try:
                note, fn = make_playable(fn, J, jid)
            except Exception as e:
                note = " (Chưa kiểm tra được định dạng: %s)" % clean_err(e)
        wh = ""
        if mode != "audio":
            i = probe_info(fn) if os.path.isfile(fn) and ffmpeg_path() else {}
            if i.get("h"): wh = " Độ nét %dp." % min(i["w"], i["h"])
        J.update(state="done", pct=100, file=fn, msg="Xong rồi." + wh + note); beep()
    except Exception as e:
        J.update(state="error", msg="Đã hủy." if J.get("cancel") else clean_err(e))

def probe_streams(path):
    f = ffmpeg_path()
    if not f:
        return None, None
    r = subprocess.run([f, "-hide_banner", "-i", path], capture_output=True, text=True, encoding="utf-8", errors="replace", creationflags=NOWIN)
    t = r.stderr or ""
    mv = re.search(r"Video: (\w+)", t)
    return (mv.group(1).lower() if mv else None), ("Audio:" in t)

HW = {"enc": None}
def hw_encoder():
    """Card do hoa co bo nen H.264 thi dung cho nhanh (thu that mot doan ngan, chay duoc moi dung)."""
    if HW["enc"] is None:
        HW["enc"] = ""
        if os.name == "nt":
            for e in ("h264_nvenc", "h264_qsv", "h264_amf"):
                try:
                    r = subprocess.run([ffmpeg_path(), "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=1",
                                        "-c:v", e, "-pix_fmt", "yuv420p" if e != "h264_qsv" else "nv12", "-f", "null", "-"], capture_output=True, timeout=40, creationflags=NOWIN)
                    if r.returncode == 0: HW["enc"] = e; break
                except Exception: pass
    return HW["enc"]
def enc_args(e):
    if e == "h264_nvenc": return ["-c:v", e, "-preset", "p5", "-rc", "vbr", "-cq", "21", "-b:v", "0", "-pix_fmt", "yuv420p"]
    if e == "h264_qsv": return ["-c:v", e, "-global_quality", "21", "-pix_fmt", "nv12"]
    if e == "h264_amf": return ["-c:v", e, "-quality", "quality", "-rc", "cqp", "-qp_i", "20", "-qp_p", "22", "-pix_fmt", "yuv420p"]
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p"]

def ff_progress(cmd, J, dur, label, jid=None):
    """Chay ffmpeg, bao phan tram va thoi gian con lai. Tra ve (ma loi, loi)."""
    flags = (0x08000000 | 0x00004000) if os.name == "nt" else 0
    p = subprocess.Popen(cmd[:1] + ["-y", "-hide_banner", "-loglevel", "error", "-progress", "pipe:1", "-nostats"] + cmd[1:],
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace", creationflags=flags)
    if jid: PROCS[jid] = p
    err = []; th = threading.Thread(target=lambda: err.append(p.stderr.read()), daemon=True); th.start(); t0 = time.time()
    for line in p.stdout:
        m = re.match(r"out_time_(?:us|ms)=(\d+)", line)
        if m and dur > 0:
            f = min(0.99, int(m.group(1)) / 1e6 / dur); J["pct"] = int(f * 100)
            J["msg"] = "%s %d%%%s" % (label, J["pct"], " · còn " + fmt_eta((1 - f) * (time.time() - t0) / f) if f > .02 else "")
    p.wait(); th.join(5)
    if jid: PROCS.pop(jid, None)
    return p.returncode, (err[0] if err else "").strip()[-250:]

def make_playable(fn, J, jid=None):
    """Neu video khong phai H.264 thi doi sang H.264 + AAC de Windows mo duoc. Tra ve (ghi chu, duong dan file)."""
    if not os.path.exists(fn):
        return "", fn
    vc, has_audio = probe_streams(fn)
    note = ""
    if vc and vc != "h264":
        dur = probe_info(fn)["dur"]
        tmp = os.path.splitext(fn)[0] + ".h264.tmp.mp4"
        ok = False
        for e in ([hw_encoder()] if hw_encoder() else []) + [""]:
            J["msg"] = "Đang đổi sang định dạng máy nào cũng mở được…"
            rc, _ = ff_progress([ffmpeg_path(), "-i", fn] + enc_args(e) + (["-c:a", "aac", "-b:a", "192k"] if has_audio else ["-an"]) +
                                ["-movflags", "+faststart", tmp], J, dur, "Đang đổi sang định dạng máy nào cũng mở được…", jid)
            if J.get("cancel"): break
            if rc == 0 and os.path.exists(tmp) and os.path.getsize(tmp) > 0: ok = True; break
        if ok:
            new = fn if fn.lower().endswith(".mp4") else unique_path(os.path.splitext(fn)[0] + ".mp4")
            os.replace(tmp, new)
            if new != fn: os.remove(fn); fn = new
            note += " Đã đổi từ %s sang H.264 cho dễ mở." % vc.upper()
        else:
            try: os.remove(tmp)
            except Exception: pass
            note += " (Giữ nguyên dạng %s.)" % vc.upper()
    if vc and not has_audio:
        note += " Lưu ý: video này nguồn không có tiếng."
    return note, fn

def pick_files():
    code = ("import tkinter as tk\nfrom tkinter import filedialog\nr=tk.Tk();r.withdraw();r.attributes('-topmost',True)\n"
            "for p in filedialog.askopenfilenames(title='Chọn video cần nén',parent=r,"
            "filetypes=[('Video','*.mp4 *.mov *.mkv *.webm *.avi *.m4v *.flv *.wmv *.ts *.mpg'),('Tất cả','*.*')]): print(p)")
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env, creationflags=NOWIN)
    return [os.path.normpath(x.strip()) for x in r.stdout.splitlines() if x.strip()]

def pick_any_dir(start=""):
    code = ("import tkinter as tk\nfrom tkinter import filedialog\nr=tk.Tk();r.withdraw();r.attributes('-topmost',True)\n"
            "print(filedialog.askdirectory(initialdir=%r,title='Chọn thư mục lưu video đã nén',parent=r) or '')" % (start or os.path.expanduser("~")))
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, encoding="utf-8", env=env, creationflags=NOWIN)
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
    r = subprocess.run([f, "-hide_banner", "-i", path], capture_output=True, text=True, encoding="utf-8", errors="replace", creationflags=NOWIN)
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
        beep()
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
<p class="small">Bộ tải tự cập nhật mỗi ngày. Khi YouTube, TikTok vừa đổi cách chặn mà tải bị lỗi, ông bấm nút này là lấy bản mới nhất ngay. Ông chọn thư mục lưu ở ô "Lưu vào thư mục" phía trên, chương trình nhớ lựa chọn cho lần sau.</p></div>
<script>
const T="__TOKEN__",$=i=>document.getElementById(i);
const api=async(p,b)=>{const r=await fetch(p,{method:'POST',headers:{'X-Token':T,'Content-Type':'application/json'},body:JSON.stringify(b||{})});return r.json()};
const Q={video:[['1080','1080p (Full HD, nhanh, nên dùng)'],['best','Cao nhất có (2K, 4K nếu video có, lâu hơn)'],['1440','2K (1440p)'],['720','720p'],['480','480p'],['360','360p']],audio:[['192','192 kbps'],['128','128 kbps'],['320','320 kbps']]};
const fillQ=()=>{$('q').innerHTML=Q[$('m').value].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')};$('m').onchange=fillQ;fillQ();
let timer=null;
const links=()=>[...new Set(($('u').value.match(/https?:\/\/[^\s"'<>]+/g)||[]))];
const short=u=>u.replace(/^https?:\/\/(www\.)?/,'').slice(0,70);
$('u').addEventListener('change',async()=>{const L=links();if(!L.length)return;
  if(L.length>1){$('info').textContent='Có '+L.length+' link. Bấm "Tải về máy" để tải lần lượt, mỗi lần 2 video. Đóng cửa sổ thì tool vẫn tải tiếp cho xong.';return}
  $('info').textContent='Đang xem link…';
  const d=await api('/api/info',{url:L[0]});if(d.error){$('info').textContent='Không đọc được link: '+d.error;return}
  const m=d.duration?Math.floor(d.duration/60)+':'+String(d.duration%60).padStart(2,'0'):'';
  $('info').innerHTML=(d.thumb?`<img src="${d.thumb}" alt="" style="max-height:160px"><br>`:'')+`<b></b> ${d.site||''} ${m?'· '+m:''}`;$('info').querySelector('b').textContent=d.title||''});
let running=false;
$('go').onclick=async()=>{const L=links();if(!L.length){$('st').textContent='Ông dán link đầy đủ nhé (mỗi dòng một link).';return}
  if(running)return;running=true;$('go').disabled=true;$('bar').hidden=true;$('list').innerHTML='';
  const mode=$('m').value,quality=$('q').value;
  $('st').textContent='Đang gửi '+L.length+' link…';
  const kq=await Promise.all(L.map(async u=>{const r=row(short(u));try{const d=await api('/api/start',{url:u,mode,quality});if(!d.id)throw new Error(d.error||'không bắt đầu được');return await track(r,d.id)}catch(e){r.querySelector('.s').textContent='❌ '+e.message;return false}}));
  const fail=kq.filter(x=>!x).length;running=false;$('go').disabled=false;
  $('st').textContent='Xong '+(L.length-fail)+'/'+L.length+' video'+(fail?' · lỗi '+fail+' (bấm "Cập nhật công cụ tải" rồi thử lại)':'')+'.'};
function row(t){const d=document.createElement('div');d.className='it';d.innerHTML='<div class="t"></div><progress max="100" value="0"></progress><div class="s small">Đang chờ…</div><button class="d x" type="button">✖ Hủy</button>';d.querySelector('.t').textContent=t;$('list').appendChild(d);return d}
function track(r,id){const bar=r.querySelector('progress'),s=r.querySelector('.s'),x=r.querySelector('.x');x.onclick=()=>api('/api/cancel',{id});
  return new Promise(res=>{const tm=setInterval(async()=>{let p;try{p=await api('/api/progress',{id})}catch(e){return}
    bar.value=p.pct||0;s.textContent=p.msg||'';if(p.title&&!/^https?:/.test(p.title))r.querySelector('.t').textContent=p.title;
    if(p.state==='run')return;clearInterval(tm);x.remove();
    if(p.state==='done'){bar.value=100;s.textContent='✅ '+(p.msg||'Xong rồi.')+' '+(p.file||'').split(/[\\/]/).pop();const b=document.createElement('button');b.type='button';b.className='d';b.textContent='📂 Mở chỗ lưu';b.onclick=()=>api('/api/openfolder',{path:p.file});r.appendChild(b)}
    else s.textContent='❌ '+p.msg;res(p.state==='done')},800)})}
(async()=>{try{const d=await (await fetch('/__jobs')).json(),L=d.jobs.filter(j=>j.kind==='tai'&&(j.state==='run'||Date.now()/1000-j.t<3600));L.forEach(j=>track(row(j.title),j.id));if(L.some(j=>j.state==='run'))$('st').textContent='Các video bấm tải lúc trước vẫn đang chạy tiếp.'}catch(e){}})();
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
    if have and (not text or rel in load_mani()): return dest      # da dong bo dung ban moi (kiem tra bang ma): dung luon, khong can mang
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
LAST_PING = [time.time() + 60]
WINDOW = {"p": None}
IDLE_EXIT = float(os.environ.get("KB_IDLE") or 150)
TOOL_REL = "tool/tai-video.py"
UPD = {"state": "idle", "pending": 0, "tool_new": False, "msg": ""}
MANI = os.path.join(SITE, ".manifest.json")
TOOLSHA = os.path.join(APPDIR, ".tool-sha")
REPO_API = os.environ.get("KB_API") or "https://api.github.com/repos/cuongnx01/kho-bau"
REPO_RAW = os.environ.get("KB_RAW") or "https://raw.githubusercontent.com/cuongnx01/kho-bau"
CHECK_EVERY = float(os.environ.get("KB_CHECK") or 600)
ETAG = {"tag": "", "sha": ""}
def api_get(url, accept, tag=""):
    h = {"User-Agent": "KhoBauTrenMay/2", "Accept": accept}
    if tag: h["If-None-Match"] = tag
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=30) as r: return r.read(), r.headers.get("ETag") or ""
def latest_commit():
    """Ma cua ban moi nhat. Hoi kieu 'co gi moi khong' nen khong ton luot hoi cua GitHub."""
    try:
        b, tag = api_get(REPO_API + "/commits/main", "application/vnd.github.sha", ETAG["tag"])
        ETAG.update(tag=tag, sha=b.decode("ascii", "replace").strip())
    except urllib.error.HTTPError as e:
        if e.code != 304 or not ETAG["sha"]: raise
    return ETAG["sha"]
def list_tree(commit):
    data = json.loads(api_get(REPO_API + "/git/trees/%s?recursive=1" % commit, "application/vnd.github+json")[0])
    out = {}
    for t in data.get("tree", []):
        p = t.get("path", "")
        if t.get("type") != "blob" or p.startswith(".") or "/." in p: continue
        if p.startswith("tool/") and p != TOOL_REL: continue
        if "/" not in p and p.endswith((".md", ".py", ".bat", ".yml", ".gitignore", ".whl")): continue
        out[p] = t.get("sha", "")
    return out
MANI_MEM = {"d": None}
def load_mani():
    if MANI_MEM["d"] is None:
        try:
            with open(MANI, encoding="utf8") as f: MANI_MEM["d"] = json.load(f)
        except Exception: MANI_MEM["d"] = {}
    return MANI_MEM["d"]
def save_mani(m):
    os.makedirs(SITE, exist_ok=True); MANI_MEM["d"] = m
    tmp = MANI + ".tmp"
    with open(tmp, "w", encoding="utf8") as f: json.dump(m, f)
    os.replace(tmp, MANI)
def read_text(p):
    try:
        with open(p, encoding="utf8") as f: return f.read().strip()
    except Exception: return ""
def gsha(fp):
    h = hashlib.sha1(b"blob %d\0" % os.path.getsize(fp))
    with open(fp, "rb") as f:
        for ch in iter(lambda: f.read(1 << 20), b""): h.update(ch)
    return h.hexdigest()
def fetch_exact(rel, sha, dest, commit):
    """Tai dung ban co ma sha. Trang web dang dung do (con ban cu) thi lay thang tu kho GitHub, khong bao gio ghi nham ban cu la ban moi."""
    q = urllib.parse.quote(rel); err = None
    for url in (ORIGIN + q + "?v=" + sha[:10], REPO_RAW + "/" + commit + "/" + q):
        try:
            fetch_to(url, dest, 600)
            if gsha(dest) == sha: return True
            err = "chưa đúng bản mới"
        except Exception as e: err = e
    try: os.remove(dest)
    except Exception: pass
    raise IOError(err)
SYNC_LOCK = threading.Lock()
def sync(apply_changes):
    if not SYNC_LOCK.acquire(False): return
    try: _sync(apply_changes)
    except Exception as e: PRE.update(state="error", msg="Cập nhật gặp lỗi: %s" % clean_err(e))
    finally: SYNC_LOCK.release()
def _sync(apply_changes):
    """apply_changes=False: chi dem xem co gi moi. True: tai file moi/sua, xoa file da bi go."""
    quiet = PRE["state"] in ("done", "idle") and PRE["msg"]
    if not quiet: PRE.update(state="running", done=0, total=0, bytes=0, fail=0, msg="Đang kiểm tra…")
    try:
        commit = latest_commit()
        mani = dict(load_mani())
        if commit and mani.get("//commit") == commit and UPD.get("checked"):
            PRE.update(state="done"); UPD.update(msg="Đã là bản mới nhất.", pending=0, tool_new=False); return
        tree = list_tree(commit)
    except Exception as e:
        have = os.path.isfile(os.path.join(SITE, ".day-du"))
        PRE.update(state="done" if have else "error", msg="Đang dùng bản đã lưu trên máy (không có mạng)." if have else "Không kiểm tra được (cần có mạng): %s" % e); UPD["msg"] = PRE["msg"]; return
    site = {p: h for p, h in tree.items() if p != TOOL_REL and safe_rel(p) == p}
    P = lambda rel: os.path.join(SITE, *rel.split("/"))
    first = not UPD.get("checked")
    for p, h in site.items():                      # file da co san: nhan neu dung noi dung; lan dau mo tool thi soat lai ca file chu
        fp = P(p)
        if os.path.isfile(fp) and (p not in mani or (first and os.path.splitext(p)[1].lower() in TEXT_EXT)):
            try: mani[p] = gsha(fp)
            except Exception: mani.pop(p, None)
    todo = [p for p, h in site.items() if mani.get(p) != h or not os.path.isfile(P(p))]
    gone = [p for p in mani if p not in site and not p.startswith("//")]
    tool_sha = tree.get(TOOL_REL, ""); me = os.path.abspath(__file__)
    tool_new = bool(tool_sha) and gsha(me) != tool_sha and not os.environ.get("KB_NOSELF")
    UPD.update(pending=len(todo) + len(gone), tool_new=tool_new)
    if not apply_changes:
        PRE.update(state="idle" if todo else "done", total=len(site), done=len(site) - len(todo))
        UPD["msg"] = "Có %d file mới hoặc đã sửa." % len(todo) if todo else ("Có bản tool mới." if tool_new else "Đã là bản mới nhất.")
        return
    PRE.update(state="running", total=len(todo), done=0, bytes=0, fail=0, msg="Đang tải bản mới…")
    TAM = os.path.join(SITE, ".tam"); staged = []
    for rel in todo:
        text = os.path.splitext(rel)[1].lower() in TEXT_EXT
        dest = os.path.join(TAM, *rel.split("/")) if text else P(rel)
        try:
            if not (text and os.path.isfile(dest) and gsha(dest) == site[rel]): fetch_exact(rel, site[rel], dest if text else dest + ".moi", commit)
            if text: staged.append(rel)
            else: os.replace(dest + ".moi", dest); mani[rel] = site[rel]
            PRE["bytes"] += os.path.getsize(dest)
        except Exception:
            PRE["fail"] += 1
        PRE["done"] += 1
        if PRE["done"] % 25 == 0: save_mani(mani)
    if not PRE["fail"] or not os.path.isfile(os.path.join(SITE, ".day-du")):   # cac trang va ma chay doi cung mot luc, khong lan ban cu voi ban moi
        for rel in staged:
            try:
                os.makedirs(os.path.dirname(P(rel)), exist_ok=True); os.replace(os.path.join(TAM, *rel.split("/")), P(rel)); mani[rel] = site[rel]; REFRESHED[rel] = time.time()
            except Exception: PRE["fail"] += 1
        for rel in gone:
            try: os.remove(P(rel))
            except Exception: pass
            mani.pop(rel, None)
        shutil.rmtree(TAM, ignore_errors=True)
    ok = PRE["fail"] == 0
    if tool_new:                                   # cap nhat chinh tool
        try:
            newp = os.path.join(APPDIR, "tai-video.py.moi")
            fetch_exact(TOOL_REL, tool_sha, newp, commit)
            with open(newp, "rb") as f: src = f.read()
            compile(src, "tai-video.py", "exec")           # chi nhan neu file hop le
            shutil.copyfile(me, me + ".cu")                 # giu ban cu phong khi hong
            os.replace(newp, me)
            with open(TOOLSHA, "w") as f: f.write(tool_sha)
            UPD["restart"] = True
        except Exception as e:
            ok = False; PRE["fail"] += 1; UPD["msg"] = "Chưa cập nhật được chính tool: %s" % e
    if ok: mani["//commit"] = commit
    else: mani.pop("//commit", None)
    save_mani(mani); UPD["checked"] = ok
    if ok:
        try:
            with open(os.path.join(SITE, ".day-du"), "w") as f: f.write(str(time.time()))
        except Exception: pass
    UPD.update(pending=PRE["fail"], tool_new=False)
    msg = ("Đã cập nhật xong (%d file mới/sửa, %d file bỏ)." % (len(todo), len(gone)) if todo or gone else "Đã là bản mới nhất.") if ok else "Còn %d file chưa tải được, tool sẽ tự thử lại." % PRE["fail"]
    if UPD.get("restart"): msg += " Tool có bản mới, sẽ tự khởi động lại khi rảnh."
    PRE.update(state="done" if ok else "partial", msg=msg); UPD["msg"] = msg
def prefetch_all(): sync(True)
def auto_update_loop():
    """Tu cap nhat: luc mo tool va moi 10 phut, co mang thi tu tai ban moi cua web (va cua chinh tool)."""
    time.sleep(2)
    while True:
        try:
            sync(True)
            if UPD.get("restart"):
                while working(): time.sleep(3)              # cho het viec dang chay roi moi khoi dong lai
                restart_self()
            update_ytdlp()
            prefetch_models()
            sep_setup()
        except Exception:
            pass
        time.sleep(CHECK_EVERY if PRE["state"] == "done" else min(CHECK_EVERY, 120))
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
            WINDOW["p"] = subprocess.Popen([b, "--app=" + url, "--user-data-dir=" + prof, "--window-size=1280,860", "--no-first-run", "--no-default-browser-check"])
            return
        except Exception:
            pass
    webbrowser.open(url)
def idle_watch():
    """Dong het cua so thi tool tu tat cho nhe may, nhung chi khi khong con viec nao dang chay."""
    while True:
        time.sleep(min(5, IDLE_EXIT / 4))
        if working():
            LAST_PING[0] = max(LAST_PING[0], time.time()); continue
        p = WINDOW["p"]; wait = IDLE_EXIT if p is None or p.poll() is not None else IDLE_EXIT * 48   # cua so con mo nhung trinh duyet cho ngu
        if time.time() - LAST_PING[0] > wait: os._exit(0)
def restart_self():
    time.sleep(0.8)
    env = dict(os.environ); env.update(KB_RESTART="1", KB_TOKEN=TOKEN)
    if APPMODE: env["KB_APP"] = "1"; env["KB_NOWINDOW"] = "1"
    flags = 0 if os.name != "nt" else (NOWIN if APPMODE else 0x00000010)       # che do phan mem: khong hien cua so den
    subprocess.Popen([sys.executable, os.path.abspath(__file__)], env=env, creationflags=flags, cwd=APPDIR)
    os._exit(0)

# ---------------- mo hinh AI luu tren may: dung khong can mang ----------------
HF = os.environ.get("KB_HF") or "https://huggingface.co"
HF_OK = re.compile(r"^(onnx-community/whisper-(?:base|small|large-v3-turbo)|Xenova/musicgen-small|aaatmy/uvr-mdx-net-onnx)/resolve/(main)/([\w][\w./-]*)$")
UVR = "aaatmy/uvr-mdx-net-onnx/resolve/main/UVR-MDX-NET-Voc_FT.onnx"
MODEL_LOCKS = {}
MOD = {"state": "", "done": 0, "total": 0, "gpu": None}
def model_path(rel):
    m = HF_OK.match(rel)
    if not m or ".." in rel: return None
    return os.path.join(MODELS, *m.group(1).split("/"), *m.group(3).split("/"))
def model_lock(rel):
    with FETCH_LOCKS_GUARD: return MODEL_LOCKS.setdefault(rel, threading.Lock())
def fetch_model(rel, sink=None, head=None):
    """Tai mo hinh, mang chap chon thi thu lai (tru khi trang da nhan mot phan hoac file that su khong co)."""
    st = {"head": False}
    def h(size): st["head"] = True; head and head(size)
    for i in range(4):
        try: return _fetch_model(rel, sink, h)
        except urllib.error.HTTPError as e:
            if e.code == 404 or i == 3: raise
        except Exception:
            if st["head"] and sink or i == 3: raise
        time.sleep(1 + 2 * i)
def _fetch_model(rel, sink, head):
    """Tai mo hinh ve may; vua tai vua dua cho trang (sink) neu trang dang cho."""
    dest = model_path(rel); os.makedirs(os.path.dirname(dest), exist_ok=True); tmp = dest + ".part"
    with urllib.request.urlopen(urllib.request.Request(HF + "/" + rel, headers={"User-Agent": "KhoBauTrenMay/2"}), timeout=60) as r:
        size = int(r.headers.get("Content-Length") or 0); got = 0
        if head: head(size)
        with open(tmp, "wb") as f:
            while True:
                ch = r.read(1 << 18)
                if not ch: break
                f.write(ch); got += len(ch); MOD["done"] += len(ch)
                if sink:
                    try: sink(ch)
                    except OSError: sink = None        # trang dong giua chung: van tai not de lan sau co san
    if size and got != size: raise IOError("tải dở dang")
    os.replace(tmp, dest); return dest
WH = ["config.json", "generation_config.json", "preprocessor_config.json", "tokenizer.json", "tokenizer_config.json"]
def model_list():
    a = "onnx-community/whisper-small/resolve/main/"
    big = ["onnx/encoder_model_fp16.onnx", "onnx/decoder_model_merged_q4.onnx"] if MOD["gpu"] else ["onnx/encoder_model_quantized.onnx", "onnx/decoder_model_merged_quantized.onnx"]
    return [UVR] + [a + x for x in WH + big]
def prefetch_models():
    if os.environ.get("KB_NOMODEL") or MOD["gpu"] is None: return     # doi trang bao may co card do hoa hay khong
    todo = [r for r in model_list() if not os.path.isfile(model_path(r))]
    if not todo: MOD.update(state="du"); return
    os.makedirs(MODELS, exist_ok=True)
    if shutil.disk_usage(MODELS).free < 3 << 30: MOD.update(state="Ổ đĩa còn dưới 3 GB nên chưa tải gói chạy không cần mạng."); return
    MOD.update(state="tai", done=0)
    try:
        for r in todo:
            with model_lock(r):
                if not os.path.isfile(model_path(r)): fetch_model(r)
        MOD.update(state="du")
    except Exception: MOD.update(state="Chưa tải xong gói chạy không cần mạng, tool sẽ tự thử lại.")

# ---------------- tach loi va nhac bang chinh may (nhanh hon trong trinh duyet nhieu lan) ----------------
SEP = {"busy": 0, "ready": False, "label": "", "sess": None, "lock": threading.Lock(), "tried": False}
NF, HOP, DIMF, DIMT = 7680, 1024, 3072, 256
CHUNK, TRIM = HOP * (DIMT - 1), NF // 2
GEN = CHUNK - 2 * TRIM
def sep_setup():
    """Cai thu vien chay mo hinh (mot lan), chon card do hoa hay CPU tuy cai nao chay dung va nhanh hon."""
    if SEP["ready"] or SEP["tried"] or os.environ.get("KB_NOSEP") or not os.path.isfile(model_path(UVR)): return
    try: import numpy, onnxruntime
    except Exception:
        if time.time() - stamp_get().get("ort", 0) < 20 * 3600: return
        with PIP_LOCK:
            ok = (os.name == "nt" and pip_install("numpy", "onnxruntime-directml")[0]) or pip_install("numpy", "onnxruntime")[0]
        stamp_set(ort=time.time()); importlib.invalidate_caches()
        if not ok: return
    SEP["tried"] = True
    try:
        import numpy as np, onnxruntime as ort
        x = np.random.default_rng(1).normal(0, 5, (1, 4, DIMF, DIMT)).astype("float32"); best = None; ref = None
        for prov, label in (("CPUExecutionProvider", "bộ xử lý của máy"), ("DmlExecutionProvider", "card đồ họa của máy")):
            if prov not in ort.get_available_providers(): continue
            try:
                so = ort.SessionOptions(); so.log_severity_level = 3
                if prov[0] == "D": so.enable_mem_pattern = False; so.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
                ss = ort.InferenceSession(model_path(UVR), so, providers=[prov]); nm = ss.get_inputs()[0].name
                y = ss.run(None, {nm: x})[0]; t = time.time(); y = ss.run(None, {nm: x})[0]; t = time.time() - t
                if not np.isfinite(y).all(): continue
                if ref is None: ref = y
                elif np.abs(y - ref).mean() > 0.02 * (np.abs(ref).mean() + 1e-6): continue     # card tinh sai thi khong dung
                if best is None or t < best[0]: best = (t, ss, nm, label)
            except Exception: continue
        if best: SEP.update(sess=best[1], name=best[2], label=best[3], ready=True)
    except Exception: pass
def sep_run(L, R, base, n, a, b):
    """Tach loi cho cac buoc a..b. L, R bat dau o mau thu `base` cua bai dai n mau."""
    import numpy as np
    win = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(NF) / NF); idx = np.arange(DIMT)[:, None] * HOP + np.arange(NF)
    env = np.zeros(CHUNK + NF); np.add.at(env, idx, np.broadcast_to(win * win, (DIMT, NF))); env = np.maximum(env[TRIM:TRIM + CHUNK], 1e-8)
    out = []
    for s in range(a, b):
        st = s * GEN - TRIM; seg = np.zeros((2, CHUNK))
        lo, hi = max(st, base, 0), min(st + CHUNK, base + len(L), n)
        if hi > lo: seg[0, lo - st:hi - st] = L[lo - base:hi - base]; seg[1, lo - st:hi - st] = R[lo - base:hi - base]
        sp = np.fft.rfft(np.pad(seg, ((0, 0), (TRIM, TRIM)), mode="reflect")[:, idx] * win, axis=-1)[:, :, :DIMF].transpose(0, 2, 1)
        x = np.stack([sp[0].real, sp[0].imag, sp[1].real, sp[1].imag]).astype("float32"); x[:, :3] = 0
        with SEP["lock"]: y = SEP["sess"].run(None, {SEP["name"]: x[None]})[0][0]
        full = np.zeros((2, DIMT, NF // 2 + 1), "complex128"); full[:, :, :DIMF] = np.stack([y[0] + 1j * y[1], y[2] + 1j * y[3]]).transpose(0, 2, 1)
        fr = np.fft.irfft(full, NF, axis=-1) * win; o = np.zeros((2, CHUNK + NF))
        for c in (0, 1): np.add.at(o[c], idx, fr[c])
        out.append((o[:, TRIM:TRIM + CHUNK] / env)[:, TRIM:TRIM + GEN])
    v = np.concatenate(out, 1)[:, :max(0, min(b * GEN, n) - a * GEN)].astype("float32")
    return v.tobytes()

# ---------------- kho du lieu dung chung: web va tool cung doc, cung ghi ----------------
KHO_LOCK = threading.Lock()
KHO_ID = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
def kho_file(col, i): return os.path.join(KHO, col, i + ".json")
def kho_read(col, i):
    try:
        with open(kho_file(col, i), encoding="utf8") as f: return json.load(f)
    except Exception: return None
def kho_list(col):
    out = []
    try: names = os.listdir(os.path.join(KHO, col))
    except Exception: names = []
    for n in names:
        if n.endswith(".json"):
            d = kho_read(col, n[:-5])
            if d: out.append({k: d.get(k) for k in ("id", "rev", "updated", "deleted", "name")})
    return out
def kho_write(col, i, body):
    """Ghi co kiem tra: ben kia vua sua thi tra ve ban moi de trang ghep lai, khong de len nhau. Giu 20 ban cu."""
    with KHO_LOCK:
        cur = kho_read(col, i); rev = cur["rev"] if cur else 0
        if int(body.get("base") or 0) != rev: return {"conflict": True, "item": cur or {"id": i, "rev": 0}}
        os.makedirs(os.path.join(KHO, col), exist_ok=True)
        if cur and not cur.get("deleted"):
            old = os.path.join(KHO, col, "ban-cu", i); os.makedirs(old, exist_ok=True); L = sorted(os.listdir(old))
            if body.get("deleted") or not L or time.time() - os.path.getmtime(os.path.join(old, L[-1])) > 300:
                shutil.copyfile(kho_file(col, i), os.path.join(old, time.strftime("%Y-%m-%d_%H-%M-%S") + ".json"))
                for x in L[:-19]: os.remove(os.path.join(old, x))
        d = {"id": i, "rev": rev + 1, "updated": int(time.time() * 1000), "deleted": bool(body.get("deleted")), "name": str(body.get("name") or "")[:200],
             "data": None if body.get("deleted") else body.get("data")}
        tmp = kho_file(col, i) + ".tmp"
        with open(tmp, "w", encoding="utf8") as f: json.dump(d, f, ensure_ascii=False)
        os.replace(tmp, kho_file(col, i))
        return {"ok": True, "rev": d["rev"]}

CSIZE = [0.0, 0]
def cache_size():
    if time.time() - CSIZE[0] < 60: return CSIZE[1]
    n = 0
    for r, _, fs in os.walk(SITE):
        for f in fs:
            try: n += os.path.getsize(os.path.join(r, f))
            except Exception: pass
    CSIZE[:] = [time.time(), n]
    return n

BADGE = r'''<style>#kbbadge{position:fixed;right:10px;bottom:10px;z-index:3000;background:#14232e;border:1px solid #7ee0c3;color:#e8f1f5;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
#kbpanel{position:fixed;right:10px;bottom:52px;z-index:3001;width:320px;max-width:calc(100vw - 20px);max-height:70vh;overflow:auto;box-sizing:border-box;background:#101c26;border:1px solid #7ee0c3;color:#e8f1f5;border-radius:14px;padding:14px;font:14px/1.5 system-ui,sans-serif}
#kbpanel[hidden]{display:none}#kbpanel button{font:inherit;padding:7px 11px;border-radius:9px;border:1px solid #46587d;background:#202d47;color:inherit;cursor:pointer;margin:6px 6px 0 0}#kbpanel progress{width:100%;height:10px}
#kbpanel .j{border-top:1px solid #2a4252;margin-top:8px;padding-top:6px;word-break:break-word}.present #kbbadge,.present #kbpanel{display:none}body.kbghichu #kbbadge{right:232px;bottom:18px}body.kbghichu #kbpanel{bottom:62px}@media(max-width:760px){body.kbghichu #kbbadge{right:10px;bottom:118px}}</style>
<div id="kbbadge">💻 Tool trên Win</div><div id="kbpanel" hidden><b>💻 Tool trên Win</b><div id="kbinfo" style="margin:6px 0;color:#b9cbd6"></div><div id="kbjobs"></div>
<button id="kbup" type="button">⬆️ Cập nhật ngay</button><button id="kbrs" type="button" hidden>🔄 Khởi động lại</button><button id="kbclr" type="button">🧹 Xóa bộ nhớ web</button><button id="kbquit" type="button">⏻ Tắt tool</button></div>
<script>(function(){var $=function(i){return document.getElementById(i)},H={"X-KB":"1"},t=0;
if(/bang-trang\.html$/.test(location.pathname))document.body.classList.add("kbghichu");
function post(p){return fetch(p,{method:"POST",headers:H}).then(function(r){return r.json()})}
function txt(tag,s,c){var e=document.createElement(tag);e.textContent=s;if(c)e.className=c;return e}
async function st(){clearTimeout(t);var next=15000;try{var s=await (await fetch("/__status")).json(),p=s.pre,u=s.upd,L=[];
if(p.state==="running"&&p.total){L.push("Đang tải bản mới: "+p.done+"/"+p.total+" file ("+Math.round(p.bytes/1048576)+" MB)");next=1500}else L.push(u.msg||p.msg||"");
if(s.deps)L.push(s.deps);var m=s.mod.state;if(m==="tai"){L.push("Đang tải gói chạy không cần mạng: "+Math.round(s.mod.done/1048576)+" MB");next=3000}else if(m==="du")L.push("Gói chạy không cần mạng: đã đủ.");else if(m)L.push(m);
if(s.sep)L.push("Tách nhạc bằng "+s.sep+".");L.push("Bộ nhớ: "+s.cache);L.push("Dữ liệu của ông: "+s.kho);
$("kbinfo").replaceChildren.apply($("kbinfo"),L.filter(Boolean).map(function(x){return txt("div",x)}));$("kbrs").hidden=!u.restart;$("kbup").disabled=p.state==="running";
$("kbbadge").textContent=s.run?"💻 "+s.run+" việc đang chạy":p.state==="running"&&p.total?"💻 Đang cập nhật "+p.done+"/"+p.total:"💻 Tool trên Win";if(s.run)next=2000;
if(!$("kbpanel").hidden){var d=await (await fetch("/__jobs")).json(),J=d.jobs.sort(function(a,b){return b.t-a.t}).slice(0,8);$("kbjobs").replaceChildren.apply($("kbjobs"),J.map(function(j){var e=document.createElement("div");e.className="j";e.appendChild(txt("div",(j.kind==="nen"?"🗜️ ":"⬇️ ")+j.title));
if(j.state==="run"){var g=document.createElement("progress");g.max=100;g.value=j.pct;e.appendChild(g)}e.appendChild(txt("div",(j.state==="done"?"✅ ":j.state==="error"?"❌ ":"")+j.msg));if(j.state==="run"){var b=txt("button","✖ Hủy");b.onclick=function(){post("/kb/huy?id="+j.id).then(st)};e.appendChild(b)}return e}))}
}catch(e){$("kbinfo").textContent="Mất kết nối với tool. Ông bấm lại biểu tượng Kho báu để mở.";$("kbbadge").textContent="💻 Tool đã tắt"}t=setTimeout(st,next)}
$("kbbadge").onclick=function(){$("kbpanel").hidden=!$("kbpanel").hidden;st()};
$("kbup").onclick=function(){post("/__update").then(function(){setTimeout(st,300)})};
$("kbrs").onclick=function(){post("/__restart").then(function(d){$("kbinfo").textContent=d.error||"Đang khởi động lại, vài giây nữa tải lại trang này."})};
$("kbquit").onclick=async function(){var s=await (await fetch("/__status")).json();if(confirm(s.run?"Đang có "+s.run+" việc chạy dở, tắt là dừng luôn. Vẫn tắt?":"Tắt tool? Lần sau bấm biểu tượng để mở lại.")){await post("/__quit");document.body.innerHTML="<p style='font:18px system-ui;padding:40px'>Đã tắt tool. Ông đóng cửa sổ này được rồi.</p>"}};
$("kbclr").onclick=function(){if(confirm("Xóa các file web đã lưu rồi tải lại từ đầu (cần mạng)? Ghi chú và dữ liệu của ông không bị đụng tới."))post("/__clear").then(function(){return post("/__update")}).then(st)};
setInterval(function(){fetch("/__ping").catch(function(){})},15000);fetch("/__ping").catch(function(){});st();
(async function(){var g=0;try{g=navigator.gpu&&await navigator.gpu.requestAdapter()?1:0}catch(e){}post("/kb/may?gpu="+g).catch(function(){})})();
})()</script>'''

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
    text = text.replace("<head>", "<head><script>window.KB_TOOL=1</script>", 1)
    j = text.rfind("</body>")
    return (text[:j] + BADGE + text[j:]) if j >= 0 else text + BADGE

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_json(self, d, code=200):
        b = json.dumps(d, ensure_ascii=False).encode("utf8")
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b))); self.cors(); self.end_headers(); self.wfile.write(b)
    def host_ok(self):
        """Dung dung ten may nay: chan trang la gia ten mien tro ve may (DNS rebinding)."""
        return self.headers.get("Host", "").lower() in ("127.0.0.1:%d" % PORT, "localhost:%d" % PORT)
    def origin_ok(self, web=False):
        """Lenh chi nhan tu chinh trang cua tool; rieng kho du lieu dung chung thi nhan them trang web Kho bau."""
        o = self.headers.get("Origin")
        return o is None or o in ("http://127.0.0.1:%d" % PORT, "http://localhost:%d" % PORT) or (web and o == WEB_ORIGIN)
    def cors(self):
        if self.path.split("?")[0].startswith("/kb/kho/") and self.headers.get("Origin") == WEB_ORIGIN:
            self.send_header("Access-Control-Allow-Origin", WEB_ORIGIN); self.send_header("Vary", "Origin")
        elif self.path == "/__recent": self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        self.send_header("Cache-Control", "no-store")
    def iso(self):
        """Cho trang chay nhieu nhan CPU va khong cho trang khac nhung vao."""
        self.send_header("Cross-Origin-Opener-Policy", "same-origin"); self.send_header("Cross-Origin-Embedder-Policy", "credentialless")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin"); self.send_header("X-Frame-Options", "SAMEORIGIN")
    def cancel(self, jid):
        j = JOBS.get(jid)
        if j is None: return
        j["cancel"] = True; pr = PROCS.get(jid)
        if pr is not None:
            if j.get("paused"): suspend(pr, False)
            try: pr.kill()
            except Exception: pass
    def do_OPTIONS(self):
        ok = self.host_ok() and self.path.startswith("/kb/kho/") and self.headers.get("Origin") == WEB_ORIGIN
        self.send_response(204 if ok else 403)
        if ok:
            for k, v in (("Access-Control-Allow-Origin", WEB_ORIGIN), ("Access-Control-Allow-Methods", "GET, POST"), ("Access-Control-Allow-Headers", "Content-Type"),
                         ("Access-Control-Allow-Private-Network", "true"), ("Access-Control-Max-Age", "600"), ("Vary", "Origin")): self.send_header(k, v)
        self.send_header("Content-Length", "0"); self.end_headers()
    def read_body(self, limit=1 << 28):
        n = int(self.headers.get("Content-Length") or 0)
        if n > limit: raise RuntimeError("dữ liệu quá lớn")
        buf = bytearray()
        while len(buf) < n:
            ch = self.rfile.read(min(1 << 20, n - len(buf)))
            if not ch: break
            buf += ch
        return bytes(buf)
    def kho(self, post):
        """/kb/kho/<nhom>[/<ma>[/anh/<ma anh>]]"""
        if not self.host_ok() or not self.origin_ok(True): return self.send_json({"error": "forbidden"}, 403)
        a = [x for x in self.path.split("?")[0].split("/") if x][2:]
        if not a or a[0] not in ("ghi-chu", "phim") or any(not KHO_ID.match(x) for x in a[1:]): return self.send_json({"error": "sai đường dẫn"}, 400)
        try:
            if len(a) == 1 and not post: return self.send_json({"items": kho_list(a[0])})
            if len(a) == 2:
                if post: return self.send_json(kho_write(a[0], a[1], json.loads(self.read_body())))
                return self.send_json({"item": kho_read(a[0], a[1])})
            if len(a) == 3 and a[2] == "anh" and not post:
                d = os.path.join(KHO, a[0], a[1] + ".anh"); return self.send_json({"keys": [x[:-4] for x in os.listdir(d) if x.endswith(".txt")] if os.path.isdir(d) else []})
            if len(a) == 4 and a[2] == "anh":
                d = os.path.join(KHO, a[0], a[1] + ".anh"); f = os.path.join(d, a[3] + ".txt")
                if post:
                    b = self.read_body()
                    if not b.startswith(b"data:image/"): return self.send_json({"error": "không phải ảnh"}, 400)
                    os.makedirs(d, exist_ok=True)
                    with open(f + ".tmp", "wb") as h: h.write(b)
                    os.replace(f + ".tmp", f); return self.send_json({"ok": True})
                if not os.path.isfile(f): return self.send_json({"error": "chưa có ảnh"}, 404)
                with open(f, encoding="utf8") as h: return self.send_json({"data": h.read()})
        except Exception as e: return self.send_json({"error": clean_err(e)}, 500)
        self.send_json({"error": "sai đường dẫn"}, 400)
    def hf(self, rel):
        f = model_path(rel)
        if not f: return self.send_msg(404, "không có")
        if not os.path.isfile(f):
            with model_lock(rel):
                if not os.path.isfile(f):
                    def head(size):
                        self.send_response(200); self.send_header("Content-Type", "application/octet-stream")
                        if size: self.send_header("Content-Length", str(size))
                        self.iso(); self.end_headers(); self.wrote = True
                    self.wrote = False
                    SEP["busy"] += 1
                    try: fetch_model(rel, self.wfile.write, head)
                    except Exception:
                        if not self.wrote: return self.send_msg(404, "Chưa có mô hình này trên máy và không tải được (cần mạng cho lần đầu).")
                        self.close_connection = True
                    finally: SEP["busy"] -= 1
                    return
        return self.send_file_range(f, "application/json" if f.endswith(".json") else "application/octet-stream")
    def send_page(self, text):
        b = text.encode("utf8")
        self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(b))); self.iso(); self.end_headers(); self.wfile.write(b)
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
        self.send_header("Accept-Ranges", "bytes"); self.send_header("Content-Length", str(end - start + 1)); self.send_header("Cache-Control", "no-store"); self.iso()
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
        if path.startswith("/kb/kho/"): return self.kho(False)
        if path.startswith("/__hf/"): return self.hf(urllib.parse.unquote(path[6:]))
        if path == "/__jobs":
            return self.send_json({"jobs": [dict(id=k, **{x: j.get(x) for x in ("state", "pct", "msg", "kind", "title", "file", "t")}) for k, j in list(JOBS.items())]})
        if path == "/__recent":
            return self.send_json({"recent": time.time() - LAST_GET[0] < 10})
        if path == "/__status":
            return self.send_json({"cache": human(cache_size()), "origin": ORIGIN, "dir": SITE, "pre": PRE, "upd": UPD, "deps": DEPS["msg"],
                                   "mod": MOD, "sep": SEP["label"], "run": sum(1 for j in list(JOBS.values()) if j.get("state") == "run"), "kho": KHO})
        if path == "/__ping":
            LAST_PING[0] = time.time(); return self.send_json({"ok": True})
        if path == "/tai-video.html":
            LAST_GET[0] = time.time()
            return self.send_page(inject_html(PAGE.replace("__TOKEN__", TOKEN), "tai-video.html"))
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
        self.iso(); self.end_headers()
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
        if self.path.startswith("/kb/kho/"): return self.kho(True)
        if not self.host_ok() or not self.origin_ok(): return self.send_json({"error": "forbidden"}, 403)
        if self.path.startswith("/kb/") and self.headers.get("X-KB") == "1":
            q = urllib.parse.parse_qs(self.path.split("?", 1)[1] if "?" in self.path else ""); pth = self.path.split("?")[0]
            try:
                if pth == "/kb/may":                          # trang bao may co card do hoa (WebGPU) hay khong
                    MOD["gpu"] = (q.get("gpu") or ["0"])[0] == "1"; return self.send_json({"ok": True})
                if pth == "/kb/huy":
                    self.cancel((q.get("id") or [""])[0]); return self.send_json({"ok": True})
                if pth == "/kb/tach/co": return self.send_json({"ready": SEP["ready"], "label": SEP["label"]})
                if pth == "/kb/tach":
                    import numpy as np
                    g = {k: int(q[k][0]) for k in ("base", "n", "a", "b")}; raw = np.frombuffer(self.read_body(), "<f4"); h = len(raw) // 2
                    if not SEP["ready"] or not 0 <= g["a"] < g["b"] <= g["a"] + 64: return self.send_json({"error": "chưa sẵn sàng"}, 400)
                    SEP["busy"] += 1
                    try: out = sep_run(raw[:h], raw[h:], **g)
                    finally: SEP["busy"] -= 1
                    self.send_response(200); self.send_header("Content-Type", "application/octet-stream"); self.send_header("Content-Length", str(len(out))); self.end_headers(); self.wfile.write(out); return
            except Exception as e: return self.send_json({"error": clean_err(e)}, 500)
        if self.path == "/__quit" and self.headers.get("X-KB") == "1" and self.host_ok():
            self.send_json({"ok": True}); threading.Timer(0.5, lambda: os._exit(0)).start(); return
        if self.path in ("/__update", "/__check", "/__restart") and self.headers.get("X-KB") == "1" and self.host_ok():
            if self.path == "/__restart":
                if working(): return self.send_json({"error": "Đang có việc chạy, xong tool sẽ tự khởi động lại."})
                threading.Thread(target=restart_self, daemon=True).start(); return self.send_json({"ok": True})
            threading.Thread(target=(prefetch_all if self.path == "/__update" else check_updates), daemon=True).start()
            return self.send_json({"ok": True})
        if self.path == "/__clear" and self.headers.get("X-KB") == "1" and self.host_ok():
            shutil.rmtree(SITE, ignore_errors=True); REFRESHED.clear(); MANI_MEM["d"] = {}; UPD["checked"] = False; PRE.update(state="idle", done=0, total=0, bytes=0, fail=0); UPD.update(pending=0, tool_new=False, msg="")
            return self.send_json({"ok": True})
        if self.headers.get("X-Token") != TOKEN or not (self.headers.get("Host", "").startswith(("127.0.0.1", "localhost"))):
            return self.send_json({"error": "forbidden"}, 403)
        n = int(self.headers.get("Content-Length") or 0)
        try: body = json.loads(self.rfile.read(n) or b"{}")
        except Exception: body = {}
        p = self.path
        try:
            if p == "/api/info":
                return self.send_json(get_info(body["url"]))
            if p == "/api/start":
                jid = new_job("tai", body["url"])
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
                jid = new_job("nen", os.path.basename(str(body.get("path", ""))))
                threading.Thread(target=run_compress, args=(jid, str(body.get("path", "")), int(body.get("pct") or 0), body.get("level", "bal"), body.get("res", "keep"), str(body.get("outdir") or "")), daemon=True).start()
                return self.send_json({"id": jid})
            if p == "/api/pause":
                j = JOBS.get(body.get("id")); pr = PROCS.get(body.get("id")); on = bool(body.get("on"))
                if j is None or pr is None or not suspend(pr, on):
                    return self.send_json({"ok": False})
                j["paused"] = on
                if on: j["msg"] = "⏸ Đã tạm dừng ở %d%%. Bấm Làm tiếp để chạy tiếp." % j.get("pct", 0)
                return self.send_json({"ok": True})
            if p == "/api/cancel":
                self.cancel(body.get("id")); return self.send_json({"ok": True})
            if p == "/api/progress":
                return self.send_json(JOBS.get(body.get("id"), {"state": "error", "msg": "không thấy tác vụ"}))
            if p == "/api/open":
                if os.name == "nt": os.startfile(OUT)
                elif sys.platform == "darwin": subprocess.Popen(["open", OUT])
                else: subprocess.Popen(["xdg-open", OUT])
                return self.send_json({"ok": True})
            if p == "/api/update":
                ok, err = update_ytdlp(True)
                return self.send_json({"msg": "Đã cập nhật xong bộ tải, dùng được ngay." if ok else "Cập nhật chưa được: " + err})
        except Exception as e:
            return self.send_json({"error": clean_err(e)})
        self.send_json({"error": "không rõ yêu cầu"}, 404)

def main():
    srv = None
    for _ in range(40 if os.environ.get("KB_RESTART") else 1):
        try: srv = ThreadingHTTPServer(("127.0.0.1", PORT), H); break
        except OSError: time.sleep(0.5)
    if srv is None and APPMODE:
        if not os.environ.get("KB_NOWINDOW"): open_ui("http://127.0.0.1:%d/" % PORT)
        sys.exit(0)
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
