#!/usr/bin/env python3
"""composite.py footage matte.mkv back.mov tex.png out.mp4 start end [height]
Marker drawings go on the wall: ink is multiplied by the wall's own texture, softened to match
the footage, and placed behind the people using the matte. Renders frames [start, end), no audio."""
import subprocess, sys
import cv2
import numpy as np
V, M, B, T, O = sys.argv[1:6]; a, b = int(sys.argv[6]), int(sys.argv[7]); H = int(sys.argv[8]) if len(sys.argv) > 8 else 1080; W = H * 16 // 9
cv2.setNumThreads(1)
def rd(f, pf, ch, pre=""):
    vf = f"{pre}trim=start_frame={a}:end_frame={b},scale={W}:{H}:flags=lanczos:in_color_matrix=bt709"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", "1", "-i", f, "-vf", vf, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", pf, "-"], stdout=subprocess.PIPE, bufsize=W * H * ch)
    return lambda: p.stdout.read(W * H * ch)
f, m, k = rd(V, "rgb24", 3, "fps=30,"), rd(M, "gray", 1), rd(B, "rgba", 4)
tex = cv2.resize(cv2.imread(T, 0), (W, H)).astype(np.float32)[..., None] / 128
crf, preset = ("18", "medium") if H >= 1080 else ("24", "veryfast")
out = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-threads", "2", "-preset", preset, "-crf", crf, "-g", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", O], stdin=subprocess.PIPE)
n = 0
while True:
    x, y, z = f(), m(), k()
    if len(x) < W * H * 3 or len(y) < W * H or len(z) < W * H * 4: break
    F = np.frombuffer(x, np.uint8).reshape(H, W, 3); K = np.frombuffer(z, np.uint8).reshape(H, W, 4)
    ys = np.flatnonzero(K[..., 3].any(1))
    if len(ys):
        s = slice(max(0, ys[0] - 4), ys[-1] + 5); R = F.copy(); q = K[s].astype(np.float32)
        al = q[..., 3:] / 255; pm = cv2.GaussianBlur(np.dstack([q[..., :3] * al, al]), (0, 0), 0.7 * H / 1080)
        al = pm[..., 3:]; ink = pm[..., :3] / np.maximum(al, 1e-3) * 0.88 + 22   # marker black is never pure black in daylight
        al = al * 0.93 * (1 - np.frombuffer(y, np.uint8).reshape(H, W)[s][..., None].astype(np.float32) / 255)
        R[s] = np.clip(F[s] * (1 - al) + ink * tex[s] * al + 0.5, 0, 255).astype(np.uint8); F = R
    out.stdin.write(F.tobytes()); n += 1
out.stdin.close(); out.wait(); print(a, n)
