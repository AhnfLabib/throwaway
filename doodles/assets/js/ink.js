/* ink.js: a small deterministic hand-inking engine on canvas 2D.
   Every mark is a function of (path, seed, boil frame). No clocks, no Math.random. */
(function () {
  const TAU = Math.PI * 2;
  const C = { ink: "#17131b", bone: "#f0e5cc", ember: "#e4572a", emberD: "#a93517", indigo: "#2a3270", indigoD: "#1b2150", mustard: "#dda520" };
  const G = { ctx: null, boil: 0, k: 1, r: 1, u: 0, t: 0 };

  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  function hash(n) {
    n = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d);
    n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  function noise(x, seed) {
    const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
    return lerp(hash(i + seed * 7919), hash(i + 1 + seed * 7919), s) * 2 - 1;
  }

  /* eases */
  const E = {
    lin: (p) => p, in: (p) => p * p * p, out: (p) => 1 - Math.pow(1 - p, 3),
    io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    sine: (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
    back: (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2),
    antic: (p) => 2.7 * p * p * p - 1.7 * p * p,
    el: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + Math.pow(2, -9 * p) * Math.sin((p * 10 - 0.75) * (TAU / 3.4))),
    hold: (p) => (p >= 1 ? 1 : 0),
  };
  /* keyframes [[t, v, easeIntoThisKey]] ; v number or array */
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const a = keys[i - 1], b = keys[i];
        const p = E[b[2] || "io"](prog(t, a[0], b[0]));
        return Array.isArray(b[1]) ? b[1].map((v, j) => lerp(a[1][j], v, p)) : lerp(a[1], b[1], p);
      }
    }
    return keys[keys.length - 1][1];
  }
  /* scale envelope: elastic pop in at a, squash-and-vanish at b */
  function pop(t, a, b = 1e9, d = 0.6) {
    if (t < a || t >= b + 0.27) return 0;
    if (t >= b) { const p = (t - b) / 0.27; return p < 0.4 ? 1 + 0.14 * Math.sin((p / 0.4) * Math.PI) : 1 - E.in((p - 0.4) / 0.6); }
    return E.el(prog(t, a, a + d));
  }

  /* paths: {p:[x,y,x,y..], s:[arc], len, closed} */
  function finish(a, closed) {
    const s = [0]; let L = 0;
    for (let i = 2; i < a.length; i += 2) { L += Math.hypot(a[i] - a[i - 2], a[i + 1] - a[i - 1]); s.push(L); }
    return { p: a, s, len: L, closed: !!closed };
  }
  /* Catmull-Rom through points; a third element 1 marks a corner */
  function sp(pts, closed = false, step = 5) {
    const n = pts.length, out = [], g = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      const bc = b[2], cc = c[2];
      const m1x = bc ? c[0] - b[0] : (c[0] - a[0]) / 2, m1y = bc ? c[1] - b[1] : (c[1] - a[1]) / 2;
      const m2x = cc ? c[0] - b[0] : (d[0] - b[0]) / 2, m2y = cc ? c[1] - b[1] : (d[1] - b[1]) / 2;
      const k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      for (let j = 0; j < k; j++) {
        const u = j / k, u2 = u * u, u3 = u2 * u;
        const h1 = 2 * u3 - 3 * u2 + 1, h2 = u3 - 2 * u2 + u, h3 = -2 * u3 + 3 * u2, h4 = u3 - u2;
        out.push(h1 * b[0] + h2 * m1x + h3 * c[0] + h4 * m2x, h1 * b[1] + h2 * m1y + h3 * c[1] + h4 * m2y);
      }
    }
    const e = closed ? pts[0] : pts[n - 1]; out.push(e[0], e[1]);
    return finish(out, closed);
  }
  const cache = new Map();
  /* cached spline for static shapes */
  function S(key, make) { let v = cache.get(key); if (!v) { v = make(); cache.set(key, v); } return v; }
  function fnPath(f, n, closed) { const a = []; for (let i = 0; i <= n; i++) { const q = f(i / n); a.push(q[0], q[1]); } return finish(a, closed); }
  const ell = (rx, ry, cx = 0, cy = 0, a0 = -1.9) => fnPath((u) => [cx + rx * Math.cos(a0 + u * TAU), cy + ry * Math.sin(a0 + u * TAU)], Math.max(14, Math.round((rx + ry) / 3)), true);
  const line = (x0, y0, x1, y1, bow = 0) => sp([[x0, y0], [(x0 + x1) / 2 - (y1 - y0) * bow, (y0 + y1) / 2 + (x1 - x0) * bow], [x1, y1]]);
  function ptAt(path, q) {
    const L = clamp(q) * path.len, s = path.s; let lo = 0, hi = s.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= L) lo = m; else hi = m; }
    const f = s[hi] > s[lo] ? (L - s[lo]) / (s[hi] - s[lo]) : 0, p = path.p;
    const dx = p[hi * 2] - p[lo * 2], dy = p[hi * 2 + 1] - p[lo * 2 + 1];
    return [p[lo * 2] + dx * f, p[lo * 2 + 1] + dy * f, Math.atan2(dy, dx)];
  }
  function resample(path, n = 150) { const a = []; for (let i = 0; i <= n; i++) { const q = ptAt(path, i / n); a.push(q[0], q[1]); } return finish(a, path.closed); }
  function morph(A, B, p, n = 150) {
    if (p <= 0) return A; if (p >= 1) return B;
    const a = resample(A, n).p, b = resample(B, n).p; return finish(a.map((v, i) => lerp(v, b[i], p)), false);
  }

  /* reveal window helper */
  function win(o) { const a = o ? o[0] : 0, b = o ? o[1] : 1; return [prog(G.u, a, b), prog(G.r, a, b)]; }

  function wobble(path, seed, amp) {
    const k = G.k, p = path.p, s = path.s, out = new Array(p.length), sb = seed * 31 + G.boil * 101;
    const a1 = (amp * 1.15) / k, a2 = (amp * 1.5) / k;
    for (let i = 0; i < s.length; i++) {
      const q = s[i] * k;
      out[i * 2] = p[i * 2] + noise(q / 34, sb) * a1 + noise(q / 95, seed + 3) * a2;
      out[i * 2 + 1] = p[i * 2 + 1] + noise(q / 34, sb + 50) * a1 + noise(q / 95, seed + 77) * a2;
    }
    return out;
  }
  /* variable-width stroke. w is px at scale 1; thins slower than the drawing shrinks */
  function ink(path, o = {}) {
    let [u, r] = o.vis || win(o.o);
    if (r <= u) return;
    const c = G.ctx, k = G.k, seed = o.seed || (Math.round(path.len * 13) % 997) + 1;
    const w = ((o.w || 6.5) * Math.pow(k, 0.62)) / k, q = wobble(path, seed, o.wob == null ? 1 : o.wob);
    const L = path.len, s = path.s, a = u * L, b = r * L, tp = o.taper == null ? (path.closed ? 0 : 0.7) : o.taper;
    const tl = Math.min(26 / k, L * 0.4);
    c.strokeStyle = o.col || C.ink; c.lineCap = "round"; c.lineJoin = "round";
    const dash = o.dash;
    if (dash) c.lineCap = "round";
    let px = null, py = null, acc = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] < a) continue;
      let x = q[i * 2], y = q[i * 2 + 1], done = false;
      if (s[i] > b) { if (i === 0) break; const f = (b - s[i - 1]) / (s[i] - s[i - 1] || 1); x = lerp(q[i * 2 - 2], x, f); y = lerp(q[i * 2 - 1], y, f); done = true; }
      if (px !== null) {
        acc = Math.min(s[i], b);
        const e = Math.min(acc - a, b - acc), tf = tp ? 1 - tp * (1 - clamp(e / tl)) : 1;
        const vw = o.even ? 1 : 1 + 0.46 * noise((acc * k) / 52, seed + 11) + 0.16 * noise((acc * k) / 9, seed + G.boil * 13);
        if (!dash || (acc * k + (o.dashOff || 0)) % (dash[0] + dash[1]) < dash[0]) {
          c.lineWidth = Math.max(0.4 / k, w * vw * tf); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke();
        }
      }
      px = x; py = y; if (done) break;
    }
  }
  function trace(q, dx, dy) { const c = G.ctx; c.beginPath(); c.moveTo(q[0] + dx, q[1] + dy); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i] + dx, q[i + 1] + dy); c.closePath(); }
  /* flat fill, slipped off the line like a cheap two-colour print; sweeps on and off */
  function fill(path, col, o = {}) {
    const [u, r] = win(o.o || [0.45, 1]); if (r <= u) return;
    const c = G.ctx, k = G.k, seed = (o.seed || 5) + 400, q = wobble(path, seed, 1.3);
    const slip = o.slip == null ? 1 : o.slip, dx = (4.5 * slip) / Math.pow(k, 0.5), dy = (3.5 * slip) / Math.pow(k, 0.5);
    c.save();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
    if (r < 1 || u > 0) {
      const w = x1 - x0 + 40 / k, h = y1 - y0 + 40 / k, sk = h * 0.45, X = (v) => x0 - 20 / k + v * (w + sk);
      c.beginPath();
      for (let i = 0; i <= 8; i++) { const f = i / 8, x = X(r) - f * sk + noise(i * 1.7, seed) * 12 / k; i ? c.lineTo(x, y0 - 20 / k + f * h) : c.moveTo(x, y0 - 20 / k); }
      for (let i = 8; i >= 0; i--) { const f = i / 8, x = X(u) - f * sk + noise(i * 1.7, seed + 9) * 12 / k; c.lineTo(u > 0 ? x : x0 - 99, y0 - 20 / k + f * h); }
      c.closePath(); c.clip();
    }
    trace(q, dx, dy); c.fillStyle = col; c.fill();
    c.restore();
  }
  function clipTo(path) { const c = G.ctx, p = path.p; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.clip(); }
  /* scratchy pen hatching inside a shape. cov: how far the shade creeps in from the lower right (0..1) */
  function hatch(path, o = {}) {
    const [u, r] = win(o.o || [0.6, 1]); if (r <= u) return;
    const c = G.ctx, k = G.k, ang = o.a == null ? -0.9 : o.a, gap = (o.gap || 11) / k, cov = o.cov == null ? 0.5 : o.cov, dir = o.dir || [0.8, 0.6], seed = (o.seed || 3) + G.boil * 17;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const p = path.p;
    for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2 || 1, h = (y1 - y0) / 2 || 1, R = Math.hypot(w, h), ca = Math.cos(ang), sa = Math.sin(ang), th = 1 - 2 * cov;
    c.save(); clipTo(path); c.strokeStyle = o.col || C.ink; c.lineCap = "round";
    const n = Math.ceil((2 * R) / gap), nn = Math.floor(n * r);
    for (let i = Math.floor(n * u); i < nn; i++) {
      const off = -R + (i + 0.5 + 0.35 * noise(i * 1.7, seed)) * gap, slope = 0.05 * noise(i * 2.3, seed + 5); let on = false; c.lineWidth = ((o.w || 3.4) * (0.65 + 0.7 * hash(i * 5 + (o.seed || 3)))) * Math.pow(k, 0.62) / k; c.beginPath();
      for (let j = -12; j <= 12; j++) { const q = (j / 12) * R, x = cx + ca * q - sa * (off + slope * q), y = cy + sa * q + ca * (off + slope * q), v = ((x - cx) / w) * dir[0] + ((y - cy) / h) * dir[1]; if (v > th + 0.22 * noise(i * 0.9, 31 + (o.seed || 3))) { if (on) c.lineTo(x, y); else { c.moveTo(x, y); on = true; } } else on = false; }
      c.stroke();
    }
    c.restore();
    if (o.x) hatch(path, { ...o, x: 0, a: ang + 1.35, cov: cov * 0.62, seed: (o.seed || 3) + 9 });
  }
  /* one drawn object part: slipped flat colour, pen shade, brush line, and a loose search line */
  function shape(path, o = {}) {
    if (o.f) fill(path, o.f, { o: o.fo || [0.35, 0.8], slip: o.slip, seed: o.seed });
    if (o.h) hatch(path, { seed: o.seed, ...(o.h === true ? {} : o.h) });
    ink(path, { w: o.w || 8, seed: o.seed, o: o.o || [0, 0.65] });
    if (o.loose !== 0) ink(path, { w: (o.w || 8) * 0.34, seed: (o.seed || 1) + 60, wob: 3.4, o: [0.25, 0.9], taper: 0.8 });
  }
  /* the line: black ink with a bone edge, so it carries over wall, leaves and night */
  function rope(path, o = {}) {
    const w = o.w || 9;
    ink(path, { ...o, w: w + 9, col: o.edge || C.bone, seed: 9, taper: 0, even: 1 });
    ink(path, { ...o, w, col: o.col || C.ink, seed: 9, taper: 0 });
  }
  function at(x, y, o, fn) {
    const c = G.ctx, k0 = G.k, sx = (o.s == null ? 1 : o.s) * (o.sx == null ? 1 : o.sx), sy = (o.s == null ? 1 : o.s) * (o.sy == null ? 1 : o.sy);
    if (Math.abs(sx) < 0.012 || Math.abs(sy) < 0.012) return;
    c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale(sx, sy); G.k = k0 * Math.sqrt(Math.abs(sx * sy)); fn(); c.restore(); G.k = k0;
  }
  function reveal(r, u, fn) { const a = G.r, b = G.u; G.r = r; G.u = u; if (r > u) fn(); G.r = a; G.u = b; }
  function solidDot(x, y, rx, ry, col) { const c = G.ctx; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry || rx, 0, 0, TAU); c.fill(); }

  /* paper tooth: tiny specks lifted out of the finished layer so ink sits like print, not vinyl */
  const tooth = [];
  function grain(ctx) {
    const n = G.boil % 3;
    if (!tooth[n]) {
      const cv = document.createElement("canvas"); cv.width = 480; cv.height = 480; const c = cv.getContext("2d"); let q = 9000 * (n + 1);
      for (let i = 0; i < 4200; i++) { const x = hash(q++) * 480, y = hash(q++) * 480, r = 0.5 + 1.7 * Math.pow(hash(q++), 3), a = 0.16 + 0.42 * hash(q++); c.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`; c.beginPath(); c.ellipse(x, y, r * (1 + hash(q++) * 1.6), r, hash(q++) * 3, 0, TAU); c.fill(); }
      tooth[n] = cv;
    }
    ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = ctx.createPattern(tooth[n], "repeat"); ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
  }
  window.Ink = { grain, TAU, C, G, E, clamp, lerp, prog, hash, noise, kf, pop, finish, sp, S, fnPath, ell, line, ptAt, resample, morph, ink, fill, hatch, shape, clipTo, rope, at, reveal, dot: solidDot };
})();
