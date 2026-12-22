/* marker.js: a fat chisel marker on a wall. Strokes only; no shapes, no tweens. */
(function () {
  const TAU = Math.PI * 2, C = { ink: "#17140f", ember: "#d8451d", indigo: "#2a3273" };
  const G = { ctx: null, v: 0, id: 0 }; /* v: which re-tracing of the drawing we are on */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 57.3), hash(i + 1 + s * 57.3), u) * 2 - 1; };

  function dense(pts, raw) {
    const out = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1], p0 = pts[Math.max(0, i - 1)], p3 = pts[Math.min(n - 1, i + 2)], k = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 5));
      for (let j = 0; j < k; j++) { const t = j / k, f = (d) => (raw ? lerp(p1[d], p2[d], t) : 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t)); out.push([f(0), f(1)]); }
    }
    out.push(pts[n - 1].slice(0, 2)); return out;
  }
  /* one pull of the marker. w width, dry 0..1, flick: lifts off at the end, part [a,b] */
  function stroke(pts, o = {}) {
    const seed = o.seed || Math.round(pts[0][0] * 3.1 + pts[0][1] * 7.7 + pts.length * 13 + pts[pts.length - 1][0]), w = o.w || 11, dry = o.dry == null ? 0.3 : o.dry, c = G.ctx, wob = o.wob == null ? 1 : o.wob;
    const p = dense(pts, o.raw), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = s[s.length - 1] || 1, [a, b] = o.part || [0, 1], q = [];
    for (let i = 0; i < p.length; i++) {
      if (s[i] < a * L - 1 || s[i] > b * L + 1) continue;
      const m = p[Math.max(0, i - 1)], k = p[Math.min(p.length - 1, i + 1)]; let tx = k[0] - m[0], ty = k[1] - m[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const j = wob * (2.4 * noise(s[i] / 85, seed) + 0.8 * noise(s[i] / 21, seed + 3)) + 0.7 * noise(s[i] / 60, seed + 11 + Math.floor(G.v / 3) * 5) + 0.35 * noise(s[i] / 60, seed + 12 + G.v * 5), j2 = wob * 1.6 * noise(s[i] / 90, seed + 7) + 0.5 * noise(s[i] / 70, seed + 19 + Math.floor(G.v / 3) * 5) + 0.25 * noise(s[i] / 70, seed + 23 + G.v * 5);
      const chisel = 0.74 + 0.42 * Math.abs(tx * 0.7 + ty * 0.71), press = 0.94 + 0.24 * noise(s[i] / 110, seed + 5), start = 0.8 + 0.2 * clamp(s[i] / 7), end = o.flick ? clamp((L - s[i]) / Math.min(70, L * 0.5), 0.25, 1) : 1;
      q.push([p[i][0] - ty * j + tx * j2, p[i][1] + tx * j + ty * j2, -ty, tx, w * chisel * press * start * end, s[i]]);
    }
    const n = Math.max(3, Math.round(w / 2.3)); c.strokeStyle = o.col || C.ink; c.lineCap = "round"; c.lineJoin = "round";
    for (let r = 0; r < n; r++) {
      const u = (r / (n - 1)) * 2 - 1, edge = Math.abs(u), len = 26 + 60 * hash(seed + r * 7); c.lineWidth = (w / n) * 1.55 + 0.5; c.beginPath(); let on = false;
      const t0 = 5 * hash(seed + r * 3) * edge, t1 = L - Math.min(L * 0.12, 4 + 0.6 * w) * hash(seed + r * 5) * (0.3 + edge);
      for (const g of q) {
        const along = g[5] / L, gone = dry * (0.16 + 0.3 * edge + 0.5 * along * along) + (o.flick ? 0.25 * clamp(along * 3 - 2) : 0);
        if (g[5] < t0 || g[5] > t1 || noise(g[5] / len, seed + r * 2.7) * 0.5 + 0.5 < gone) { on = false; continue; }
        const x = g[0] + g[2] * u * g[4] * 0.5, y = g[1] + g[3] * u * g[4] * 0.5; if (on) c.lineTo(x, y); else { c.moveTo(x, y); c.lineTo(x + 0.1, y); on = true; }
      }
      c.stroke();
    }
    if (o.again) stroke(pts.map((z) => [z[0] + 3.5, z[1] - 3]), { ...o, again: 0, seed: seed + 41, w: w * 0.75, part: [o.again === 1 ? 0.12 : 0.4, o.again === 1 ? 0.62 : 0.97], dry: 0.5 });
  }
  /* a side of something: ruled by hand, runs past or stops short of its corners */
  function side(x1, y1, x2, y2, o = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, k = o.seed || x1 * 1.3 + y1 * 2.1 + x2 * 0.7 + y2, ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = (o.over == null ? 9 : o.over) * (hash(k) * 1.5 - 0.35), b = (o.over == null ? 9 : o.over) * (hash(k + 1) * 1.7 - 0.45), bow = L * 0.012 * (hash(k + 2) * 2 - 1);
    stroke([[x1 - ux * a, y1 - uy * a], [(x1 + x2) / 2 - uy * bow, (y1 + y2) / 2 + ux * bow], [x2 + ux * b, y2 + uy * b]], { ...o, seed: k });
  }
  const sides = (pts, o = {}, open) => pts.forEach((p, i) => { if (open && i === pts.length - 1) return; const q = pts[(i + 1) % pts.length]; side(p[0], p[1], q[0], q[1], o); });
  /* filling in: back and forth, not reaching the edges evenly */
  function scrub(poly, o = {}) {
    const a = o.a == null ? -0.5 : o.a, gap = o.gap || 15, ca = Math.cos(a), sa = Math.sin(a), R = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]), seed = o.seed || Math.round(poly[0][0] + poly[0][1] * 3);
    const y0 = Math.min(...R.map((p) => p[1])), y1 = Math.max(...R.map((p) => p[1])), z = []; let f = 0;
    for (let y = y0 + gap * 0.5; y < y1; y += gap * (0.82 + 0.36 * hash(seed + y))) {
      let lo = 1e9, hi = -1e9; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
      if (hi <= lo) continue; const e = (o.loose == null ? 9 : o.loose); lo += e * (hash(seed + f * 3) * 2 - 0.9); hi -= e * (hash(seed + f * 5) * 2 - 0.9); if (hi <= lo) continue; const r = f % 2 ? [hi, lo] : [lo, hi]; r.forEach((x, k) => { const yy = y + (k ? gap * 0.35 : 0); z.push([x * ca - yy * sa, x * sa + yy * ca]); }); f++;
    }
    if (z.length > 1) stroke(z, { raw: true, w: o.w || gap * 1.05, col: o.col, dry: o.dry == null ? 0.5 : o.dry, seed, wob: 1.2, part: o.part });
  }
  const oval = (x, y, rx, ry, a0 = -2.2, turn = 1.06, rot = 0) => Array.from({ length: 15 }, (_, i) => { const a = a0 + (i / 14) * TAU * turn, k = 1 + 0.05 * Math.sin(i * 1.9 + x), px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * (1 + i * 0.004); return [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]; });
  const blot = (x, y, r, col) => stroke([[x - r * 0.4, y - r * 0.2], [x + r * 0.4, y + r * 0.15], [x - r * 0.1, y + r * 0.3]], { w: r * 1.5, col, dry: 0.05, wob: 0.4 });
  function at(x, y, r, s, fn) { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); }
  function bare(fn) { const c = G.ctx; c.save(); c.globalCompositeOperation = "destination-out"; fn(); c.restore(); }
  function hole(pts) { const c = G.ctx; c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.restore(); }
  /* rubbed out with the side of a hand */
  const store = {};
  function rubbed(id, fn, k = 1) {
    if (!store[id]) {
      const mk = () => { const e = document.createElement("canvas"); e.width = 1920; e.height = 1080; return e; }, a = mk(), b = mk(), keep = G.ctx, v = G.v; G.ctx = a.getContext("2d"); G.v = 0; fn(); G.ctx = keep; G.v = v;
      const c = b.getContext("2d"); c.filter = "blur(5px)"; c.globalAlpha = 0.045; for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; c.drawImage(a, u * 78, u * -20 + 5 * Math.sin(i * 2)); } c.filter = "blur(1px)"; c.globalAlpha = 0.05; c.drawImage(a, 0, 0); store[id] = b;
    }
    G.ctx.save(); G.ctx.globalAlpha = k; G.ctx.drawImage(store[id], 0, 0); G.ctx.restore();
  }
  window.Marker = { TAU, C, G, clamp, lerp, hash, noise, stroke, side, sides, scrub, oval, blot, at, bare, hole, rubbed };
})();
