#!/usr/bin/env python3
"""Music-video edit: cut list, reframes, stock clips, marker drawings and colour grade.
edit.py WORK stills out.jpg        one graded frame per shot
edit.py WORK render I/N OUTDIR H [--no-drawings]   render every Nth shot starting at I
edit.py WORK list OUTDIR           concat list
WORK holds src.mp4 matte.mkv back.mov tex.png clips/NN.mp4. Times are seconds in the source take;
every cut is a measured strum (see doodles/assets/js/beats.js)."""
import subprocess, sys, os
import cv2
import numpy as np
cv2.setNumThreads(1)
FPS = 30
# in, out, kind, options. W = both, S = singer, G = guitarist alone, R = both, favouring the wall: (zoom from, zoom to). clip: (id, first frame, zoom from, to)
SHOTS = [
 (1.97, 3.98, "04", (30, 1.10, 1.14)),
 (3.98, 8.90, "W", (1.00, 1.05)),
 (8.90, 10.26, "S", (1.36, 1.39)),
 (10.26, 12.33, "W", (1.03, 1.03)),
 (12.33, 14.38, "00", (84, 1.02, 1.06)),
 (14.38, 16.83, "S", (1.36, 1.40)),
 (16.83, 18.38, "03", (4, 1.02, 1.05)),
 (18.38, 20.41, "G", (1.68, 1.72)),
 (20.41, 23.95, "W", (1.00, 1.04)),
 (23.95, 25.01, "10", (60, 1.08, 1.11)),
 (25.01, 27.46, "W", (1.04, 1.04)),
 (27.46, 29.01, "33", (12, 1.02, 1.06)),
 (29.01, 32.08, "R", (1.12, 1.18)),
 (32.08, 33.57, "S", (1.40, 1.42)),
 (33.57, 35.07, "G", (1.70, 1.73)),
 (35.07, 36.22, "29", (60, 1.0, 1.0)),
 (36.22, 37.74, "34", (165, 1.0, 1.03)),
 (37.74, 38.73, "44", (60, 1.05, 1.08)),
 (38.73, 39.90, "W", (1.10, 1.12)),
 (39.90, 41.41, "40", (40, 1.0, 1.05)),
 (41.41, 44.49, "W", (1.00, 1.03)),
 (44.49, 45.84, "14", (30, 1.0, 1.0)),
 (45.84, 47.86, "S", (1.36, 1.39)),
 (47.86, 49.43, "16", (6, 1.0, 1.05)),
 (49.43, 52.19, "S", (1.40, 1.44)),
 (52.19, 53.72, "12", (30, 1.02, 1.05)),
 (53.72, 56.73, "W", (1.02, 1.08)),
 (56.73, 58.27, "G", (1.68, 1.71)),
 (58.27, 59.66, "37", (70, 1.05, 1.08)),
 (59.66, 63.74, "S", (1.36, 1.46)),
 (63.74, 65.10, "28", (270, 1.0, 1.0)),
 (65.10, 67.13, "W", (1.08, 1.04)),
 (67.13, 67.80, "18", (260, 1.0, 1.0)),
 (67.80, 68.81, "20", (240, 1.0, 1.0)),
 (68.81, 70.49, "S", (1.42, 1.45)),
 (70.49, 71.51, "25", (150, 1.05, 1.08)),
 (71.51, 72.51, "29", (700, 1.0, 1.0)),
 (72.51, 73.18, "34", (246, 1.05, 1.06)),
 (73.18, 75.24, "G", (1.74, 1.68)),
 (75.24, 80.91, "W", (1.06, 1.00)),
 (80.91, 82.96, "05", (30, 1.02, 1.06)),
 (82.96, 87.10, "W", (1.00, 1.00)),
]
DRAW = [(3.98, 8.90), (10.26, 12.33), (20.41, 23.95), (25.01, 32.08), (41.41, 44.49), (75.24, 87.1)]
# per-source correction before the shared look: exposure, red gain, blue gain, saturation, contrast
PRE = {"cam": (1.34, .985, 1.0, .84, .97), "00": (1.35, 1.0, 1.0, .85, 1.0), "03": (1.0, 1.0, 1.0, .85, 1.05), "04": (1.75, 1.0, 1.02, .8, 1.15), "05": (1.25, 1.05, .92, .6, 1.05),
 "10": (1.3, .98, 1.08, .8, 1.05), "12": (1.15, 1.0, 1.0, .85, 1.0), "14": (.88, 1.02, .98, .8, 1.0), "16": (1.15, 1.0, 1.0, .8, 1.0), "18": (1.0, 1.0, 1.05, .75, 1.0),
 "20": (.95, .94, 1.0, .7, 1.0), "25": (.8, 1.0, 1.03, .7, 1.08), "28": (.92, 1.0, 1.08, .8, 1.08), "29": (.9, 1.04, .88, .6, 1.0), "33": (1.05, 1.03, .95, .8, 1.0),
 "34": (1.15, 1.0, 1.0, .75, 1.0), "37": (.78, .98, 1.08, .62, 1.0), "40": (1.45, 1.02, 1.0, .85, 1.1), "44": (1.15, 1.0, .98, .75, 1.0)}
AN = {"W": (.9, .42), "S": (.0, .18), "G": (1.0, .40), "R": (1.0, .0)}
fr = lambda t: int(round(t * FPS)); smooth = lambda x: x * x * (3 - 2 * x)

def look(c, key):
    """c: float RGB 0..1 (n,3)"""
    ex, r, b, sat, con = PRE[key]; lin = np.power(c, 2.2) * ex * np.array([r, 1, b]); x = np.power(np.maximum(lin, 0), 1 / 2.2)
    x = np.where(x > .8, .8 + .2 * np.tanh((x - .8) / .2), x)                        # highlight roll-off
    Y = x @ np.array([.2126, .7152, .0722]); x = Y[:, None] + (x - Y[:, None]) * sat
    hsv = cv2.cvtColor(np.clip(x, 0, 1).astype(np.float32).reshape(-1, 1, 3), cv2.COLOR_RGB2HSV).reshape(-1, 3)
    g = np.exp(-((hsv[:, 0] - 95) / 38) ** 2); hsv[:, 0] -= 14 * g; hsv[:, 1] *= 1 - .42 * g; hsv[:, 2] *= 1 - .10 * g * hsv[:, 1]   # greens: olive, quieter
    bl = np.exp(-((hsv[:, 0] - 225) / 40) ** 2); hsv[:, 0] -= 14 * bl; hsv[:, 1] *= 1 - .2 * bl                                      # blues: toward teal
    x = cv2.cvtColor(hsv.reshape(-1, 1, 3), cv2.COLOR_HSV2RGB).reshape(-1, 3)
    k = 5.2 * con; s = lambda v: 1 / (1 + np.exp(-k * (v - .47))); x = .42 * x + .58 * (s(x) - s(0)) / (s(1) - s(0))                # film S-curve
    Y = np.clip(x @ np.array([.2126, .7152, .0722]), 0, 1)[:, None]
    x = x + (1 - Y) ** 2.4 * np.array([-.018, .004, .022]) + Y ** 1.6 * np.array([.022, .006, -.030])                                # cool shadows, warm highlights
    return np.clip(.022 + x * .955, 0, 1)

def cube(key, path, n=33):
    v = np.linspace(0, 1, n); B, G, R = np.meshgrid(v, v, v, indexing="ij"); o = look(np.stack([R, G, B], -1).reshape(-1, 3), key)
    with open(path, "w") as f: f.write(f"LUT_3D_SIZE {n}\n" + "\n".join("%.6f %.6f %.6f" % tuple(q) for q in o) + "\n")

def reader(path, a, n, pf, ch, W, H, cam=True):
    vf = ("fps=30," if cam and path.endswith("src.mp4") else "") + f"trim=start_frame={a}:end_frame={a + n},scale={W}:{H}:flags=lanczos:in_color_matrix=bt709:force_original_aspect_ratio=increase,crop={W}:{H}"
    seek = []
    if cam and a > 90 and not path.endswith("src.mp4"): seek = ["-ss", f"{(a - .5) / FPS:.5f}"]; vf = vf.replace(f"start_frame={a}:end_frame={a + n}", f"end_frame={n}")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", "2", *seek, "-i", path, "-vf", vf, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", pf, "-"], stdout=subprocess.PIPE, bufsize=W * H * ch)
    return p, lambda: np.frombuffer(p.stdout.read(W * H * ch), np.uint8).reshape(H, W, ch)

def warp(F, z, ax, ay, W, H):
    if abs(z - 1) < 1e-4: return F
    M = np.float32([[z, 0, -(z - 1) * W * ax], [0, z, -(z - 1) * H * ay]]); return cv2.warpAffine(F, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def frames(work, i, W, H, draw=True, only=None):
    a, b, kind, o = SHOTS[i]; fa, fb = fr(a), min(fr(b), 2613); n = fb - fa; ps = []
    off = 0
    if only is not None: off, cnt = int(n * only), 1
    else: cnt = n
    if kind in AN:
        dr = draw and any(fa >= fr(p) and fb <= fr(q) for p, q in DRAW)
        p, f = reader(f"{work}/src.mp4", fa + off, cnt, "rgb24", 3, W, H); p2, m = reader(f"{work}/matte.mkv", fa + off, cnt, "gray", 1, W, H); ps = [p, p2]
        if dr:
            p3, k = reader(f"{work}/back.mov", fa + off, cnt, "rgba", 4, W, H); ps.append(p3); tex = cv2.resize(cv2.imread(f"{work}/tex.png", 0), (W, H)).astype(np.float32)[..., None] / 128
        for j in range(cnt):
            F = f(); mt = m()[..., 0].astype(np.float32) / 255; F = F.astype(np.float32)
            if dr:
                K = k(); ys = np.flatnonzero(K[..., 3].any(1))
                if len(ys):
                    s = slice(max(0, ys[0] - 4), ys[-1] + 5); q = K[s].astype(np.float32); al = q[..., 3:] / 255; pm = cv2.GaussianBlur(np.dstack([q[..., :3] * al, al]), (0, 0), .7 * H / 1080)
                    al = pm[..., 3:]; ink = pm[..., :3] / np.maximum(al, 1e-3) * .88 + 22; al = al * .93 * (1 - mt[s][..., None]); F[s] = F[s] * (1 - al) + ink * tex[s] * al
            # power window on the exact matte (no soft spill, so no glow on the wall): trees down, wall slightly down, right-hand player up
            x = np.arange(W, dtype=np.float32) / W; side = smooth(np.clip((x - .5) / .2, 0, 1))[None, :, None]; w = cv2.GaussianBlur(mt, (0, 0), .8 * H / 1080)[..., None]
            F = np.clip(F * ((.82 + .10 * side) * (1 - w) + (1 + .16 * side) * w), 0, 255).astype(np.uint8)
            e = smooth((j + off) / max(1, n - 1)); yield warp(F, o[0] + (o[1] - o[0]) * e, *AN[kind], W, H)
    else:
        p, f = reader(f"{work}/clips/{kind}.mp4", o[0] + off, cnt, "rgb24", 3, W, H, cam=False); ps = [p]   # one clip frame per output frame: always smooth
        for j in range(cnt): yield warp(f(), o[1] + (o[2] - o[1]) * (j + off) / max(1, n - 1), .5, .5, W, H)
    for p in ps: p.stdout.close(); p.wait()

def finish(H, i):
    a, b, kind, _ = SHOTS[i]; key = "cam" if kind in AN else kind; s = H / 1080
    fade = ("fade=t=in:st=0:d=0.9," if i == 0 else "") + ("fade=t=out:st=3.35:d=0.75," if i == len(SHOTS) - 1 else "")
    sharp = f"unsharp=5:5:0.45:5:5:0," if kind in AN else ""
    return f"lut3d=/tmp/luts/{key}.cube:interp=tetrahedral,format=gbrp,split[a][b];[b]scale={H*16//9//4}:{H//4},lutrgb=r='max(val-185,0)*2.2':g='max(val-190,0)*0.9':b='max(val-195,0)*0.5',gblur=sigma={9*s:.1f},scale={H*16//9}:{H}[h];[a][h]blend=all_mode=screen:all_opacity=0.35,vignette=angle=PI/7:eval=init,{sharp}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,noise=c0s=5:c0f=t,{fade}format=yuv420p"

if __name__ == "__main__":
    work, cmd = sys.argv[1:3]; os.makedirs("/tmp/luts", exist_ok=True)
    if cmd == "luts":
        for k in PRE: cube(k, f"/tmp/luts/{k}.cube")
    elif cmd == "stills":
        out = sys.argv[3]; W, H = 960, 540; ims = []; q = float(sys.argv[4]) if len(sys.argv) > 4 else .6
        from concurrent.futures import ThreadPoolExecutor
        def one(i):
            LP = finish(H, i if 0 < i < len(SHOTS) - 1 else 1).replace("/tmp/luts/cam.cube", f"/tmp/luts/{'cam' if SHOTS[i][2] in AN else SHOTS[i][2]}.cube")
            F = next(iter(frames(work, i, W, H, True, q))); r = subprocess.run(["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-i", "-", "-filter_complex", LP, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], input=F.tobytes(), capture_output=True)
            if r.returncode: raise SystemExit(r.stderr.decode()[-600:])
            im = np.frombuffer(r.stdout, np.uint8).reshape(H, W, 3).copy(); im = cv2.resize(im, (480, 270), interpolation=cv2.INTER_AREA); cv2.putText(im, f"{SHOTS[i][0]:.1f} {SHOTS[i][2]}", (6, 20), 0, .55, (0, 255, 255), 2); return im
        with ThreadPoolExecutor(4) as ex: ims = list(ex.map(one, range(len(SHOTS))))
        while len(ims) % 6: ims.append(ims[0] * 0)
        cv2.imwrite(out, np.vstack([np.hstack(ims[r:r + 6]) for r in range(0, len(ims), 6)]))
    elif cmd == "render":
        I, N = map(int, sys.argv[3].split("/")); od = sys.argv[4]; H = int(sys.argv[5]); W = H * 16 // 9; draw = "--no-drawings" not in sys.argv
        for i in sorted(range(len(SHOTS)), key=lambda i: SHOTS[i][0] - SHOTS[i][1])[I::N]:
            if not draw and (SHOTS[i][2] not in AN or not any(SHOTS[i][0] >= p and SHOTS[i][1] <= q for p, q in DRAW)): continue
            q = ["-preset", "medium", "-crf", "19", "-maxrate", "11M", "-bufsize", "16M"] if H >= 1080 else ["-preset", "veryfast", "-crf", "22"]
            e = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-filter_complex", finish(H, i), "-c:v", "libx264", "-threads", "2", *q, "-g", "60", "-bf", "2", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", "15360", f"{od}/{i:02d}.mp4"], stdin=subprocess.PIPE)
            for F in frames(work, i, W, H, draw): e.stdin.write(F.tobytes())
            e.stdin.close()
            if e.wait(): sys.exit(f"shot {i} failed")
    elif cmd == "list": print("\n".join(f"file {i:02d}.mp4" for i in range(len(SHOTS))))
