/* rig.js: the objects. Each draws around its own origin; no figures. */
(function () {
  const { TAU, C, G, E, clamp, lerp, prog, hash, noise, sp, S, fnPath, ell, line, ptAt, ink, fill, hatch, shape, clipTo, at, reveal, dot, finish } = window.Ink;
  const poly = (pts, closed = true) => sp(pts.map((p) => [p[0], p[1], 1]), closed);
  const blob = (p, col, o = [0.4, 0.9]) => fill(p, col, { o, slip: 0 });

  /* ---------- rotary phone ---------- */
  function handset() {
    const p = S("handset", () => sp([[-146, 12], [-162, -16], [-128, -50], [-60, -58], [0, -60], [62, -58], [130, -50], [162, -15], [146, 13], [104, 19], [88, -10], [50, -21], [0, -23], [-50, -21], [-88, -10], [-104, 19]], true));
    shape(p, { f: C.ink, slip: 0, w: 8, seed: 16 });
    ink(sp([[-118, -34], [-60, -45], [10, -47], [70, -45]]), { w: 5, col: C.bone, o: [0.7, 1], seed: 3 }); ink(line(-150, -14, -104, 4, 0.12), { w: 4, col: C.bone, o: [0.7, 1] }); ink(line(150, -14, 104, 4, -0.12), { w: 4, col: C.bone, o: [0.7, 1] });
  }
  function phoneBody(dial) {
    const b = S("phone", () => sp([[-142, 92, 1], [-138, 60], [-110, 4], [-88, -44], [-60, -60], [0, -62], [60, -60], [88, -44], [110, 4], [138, 60], [142, 92, 1], [0, 96]], true));
    for (const s of [-1, 1]) ink(sp([[s * 34, -56], [s * 36, -82], [s * 50, -86], [s * 56, -70], [s * 76, -76], [s * 80, -52]]), { w: 12, o: [0.2, 0.6] });
    shape(b, { f: C.ember, w: 9, seed: 17, h: { cov: 0.52, x: 1, gap: 10 } });
    ink(line(-124, 68, 124, 70, 0.012), { w: 5, seed: 18, o: [0.6, 1] });
    for (const s of [-1, 1]) ink(line(s * 98, 99, s * 122, 99), { w: 13, o: [0.6, 1], taper: 0 });
    at(0, 8, { sy: 0.93 }, () => {
      const d = S("dial", () => ell(57, 57)); shape(d, { f: C.bone, w: 8, seed: 19, fo: [0.4, 0.9], slip: 0.5 });
      for (let i = 0; i < 9; i++) { const a = dial + 0.7 + i * 0.58; if (G.r > 0.6 + i * 0.03) dot(Math.cos(a) * 39, Math.sin(a) * 39, 7.5, 7.5, C.ink); }
      const m = S("hub", () => ell(16, 16)); blob(m, C.ink);
    });
    ink(line(50, 42, 66, 51), { w: 7, o: [0.9, 1] });
  }
  function coil(x0, y0, x1, y1, n, amp, sag = 0) {
    return fnPath((u) => {
      const e = Math.min(1, Math.min(u, 1 - u) * 7), a = u * n * TAU, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const cx = lerp(x0, x1, u), cy = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag;
      return [cx + (-dy / L) * Math.sin(a) * amp * e + (dx / L) * (Math.cos(a) - 1) * amp * 0.75 * e, cy + (dx / L) * Math.sin(a) * amp * e + (dy / L) * (Math.cos(a) - 1) * amp * 0.75 * e];
    }, n * 16);
  }

  /* ---------- the unkind voice: a knot of scribbled smoke, a voice tearing through it ---------- */
  function storm(talk, seed) {
    const out = S("storm", () => fnPath((u) => { const a = u * TAU, b = 0.86 + 0.13 * noise(u * 9, 4) + 0.1 * noise(u * 31, 7); return [215 * b * Math.cos(a), 104 * b * Math.sin(a) - 6]; }, 200, true));
    fill(out, C.indigoD, { slip: 1.2, o: [0, 1] });
    for (let k = 0; k < 4; k++) { const v = (seed + k * 5) % 3;
      ink(S("scr" + k + v, () => fnPath((u) => { const a = u * TAU * (13 + k * 3) * (k % 2 ? -1 : 1), m = u * 2 - 1, r = 26 + 74 * Math.abs(noise(u * 8, k * 7 + v)); return [(k - 1.5) * 14 + 200 * m + r * 1.3 * Math.cos(a) + 16 * noise(u * 60, k), -12 + (k - 1.5) * 20 + 34 * noise(u * 5, k * 3 + 2) + r * 1.5 * Math.sin(a) * Math.sqrt(1 - m * m * 0.7)]; }, 620)), { w: k ? 5 : 8, seed: 24 + k, col: k === 3 ? C.indigo : C.ink }); }
    const wave = fnPath((u) => [-178 + 356 * u, 2 + (Math.round(u * 26) % 2 ? 1 : -1) * (5 + 58 * talk * (0.35 + 0.65 * hash(Math.round(u * 26) + seed * 31))) * Math.pow(Math.sin(u * Math.PI), 0.7)], 26);
    ink(wave, { w: 17, seed: 28, wob: 0.4 }); ink(wave, { w: 8, col: C.bone, seed: 28, wob: 0.4 });
  }

  /* ---------- masks ---------- */
  function mask(kind) {
    const p = S("mask", () => sp([[0, -158], [84, -146], [122, -78], [112, 12], [74, 98], [0, 160, 1], [-76, 96], [-113, 10], [-121, -80], [-82, -147]], true));
    fill(p, kind === 2 ? C.indigo : C.bone, { o: [0, 1] });
    if (kind === 1) { const hf = S("mhalf", () => sp([[0, -158, 1], [84, -146], [122, -78], [112, 12], [74, 98], [0, 160, 1], [16, 90, 1], [-12, 40, 1], [14, -20, 1], [-8, -90, 1]], true)); blob(hf, C.ember, [0, 1]); }
    hatch(p, { cov: 0.42, x: kind !== 1, seed: 6 + kind, o: [0, 1], col: C.ink, gap: 10 });
    ink(p, { w: 10, seed: 30 }); ink(p, { w: 3.4, seed: 91, wob: 4 });
    if (kind > 0) for (const s of [-1, 1]) { const e = S("eye" + s, () => sp([[s * 20, -28, 1], [s * 48, -50], [s * 86, -40, 1], [s * 54, -18]], true)); blob(e, kind === 2 ? C.bone : C.ink, [0, 1]); ink(e, { w: 5 }); }
    if (kind === 1) ink(line(-38, 74, 40, 70, 0.02), { w: 8, seed: 5 });
    if (kind === 2) { ink(poly([[30, -156], [6, -104], [34, -62], [-6, -8], [22, 44], [-14, 96], [4, 156]], false), { w: 13, seed: 4 }); ink(poly([[34, -152], [11, -104], [39, -62], [-1, -8], [27, 44]], false), { w: 4, col: C.bone, seed: 5 }); ink(line(-52, 74, -8, 78), { w: 7, col: C.bone }); }
    if (kind === 0) ink(line(0, -62, -8, 28, 0.08), { w: 4.5, seed: 8 });
  }

  /* ---------- photographs of nobody. burn 0..1 eats them from below ---------- */
  function photo(kind, burn = 0, extra) {
    const c = G.ctx, y = (u) => lerp(150, -170, burn) + 15 * noise(u * 9, 4) + 9 * noise(u * 26, G.boil) - 46 * burn * (u - 0.5) * (kind % 2 ? 1 : -1);
    c.save();
    if (burn > 0) { c.beginPath(); c.moveTo(-190, -240); c.lineTo(190, -240); for (let i = 24; i >= 0; i--) c.lineTo(-140 + (280 * i) / 24, y(i / 24)); c.closePath(); c.clip(); }
    const fr = S("frame", () => sp([[-96, -108, 1], [0, -111], [97, -107, 1], [98, 0], [95, 118, 1], [0, 121], [-95, 119, 1], [-98, 0]], true)), wn = S("wind", () => sp([[-78, -90, 1], [0, -92], [79, -89, 1], [79, -20], [78, 68, 1], [0, 66], [-78, 69, 1], [-80, -10]], true));
    shape(fr, { f: C.bone, w: 8, seed: 33, fo: [0, 0.7] });
    c.save(); clipTo(wn);
    c.fillStyle = [C.indigo, C.ember, C.indigoD, C.bone][kind]; c.fillRect(-90, -100, 180, 180);
    if (kind === 0) { /* an empty chair in a slab of light */
      const fl = poly([[-90, 26], [90, 14], [90, 80], [-90, 80]]); blob(fl, C.indigoD, [0, 1]); const lt = poly([[-64, -92], [2, -92], [66, 80], [-34, 80]]); blob(lt, C.mustard, [0, 1]); hatch(lt, { cov: 0.35, seed: 3, o: [0, 1], gap: 9 });
      const L = (a, b, d, e, w = 8) => ink(line(a, b, d, e, 0.01), { w, seed: Math.abs(a * 3 + e) | 0, taper: 0.2 }); L(-26, -52, -22, 58, 9); L(20, -56, 22, 44, 9); L(-26, -50, 20, -54, 9); L(-25, -32, 20, -36, 6); L(-24, -14, 21, -18, 6);
      const st = poly([[-24, 6], [22, 0], [46, 12], [-2, 20]]); blob(st, C.ink, [0, 1]); ink(st, { w: 6 }); L(-1, 18, 2, 70, 9); L(45, 12, 48, 58, 9);
      ink(line(4, 70, 64, 78), { w: 6 }); ink(line(48, 58, 82, 64), { w: 6 });
    } else if (kind === 1) { /* an open window, curtain blowing */
      const wd = poly([[-38, -68], [46, -66], [46, 38], [-38, 40]]); blob(wd, C.indigoD, [0, 1]); dot(24, -40, 11, 11, C.bone); ink(wd, { w: 9 }); ink(line(4, -66, 4, 38), { w: 7 }); ink(line(-38, -14, 46, -14), { w: 7 });
      const s = Math.sin(G.t * 3) * 7, cu = sp([[-58, -80, 1], [-22, -78, 1], [-14 + s, -36], [16 + s * 2, 6], [6 + s * 2, 54, 1], [-20 + s, 42], [-46, 58, 1], [-52, -10]], true); blob(cu, C.bone, [0, 1]); ink(cu, { w: 7 }); for (let i = 0; i < 3; i++) ink(sp([[-48 + i * 9, -72], [-42 + i * 12 + s * 0.6, -14], [-36 + i * 15 + s * 1.4, 44]]), { w: 4, seed: i });
      hatch(wn, { cov: 0.3, seed: 8, o: [0, 1] }); ink(line(-70, -80, 66, -78), { w: 7 });
    } else if (kind === 2) { /* a street with nobody on it */
      const rd = poly([[-14, 4], [10, 4], [74, 80], [-84, 80]]); blob(rd, C.ink, [0, 1]); const a = poly([[-90, -84], [-46, -54], [-16, 2], [-20, 12], [-90, 60]]), b = poly([[90, -92], [52, -66], [14, 0], [16, 12], [90, 66]]); blob(a, C.indigo, [0, 1]); blob(b, C.indigo, [0, 1]); ink(a, { w: 6 }); ink(b, { w: 6 }); hatch(b, { cov: 0.7, x: 1, o: [0, 1], gap: 9 }); hatch(a, { cov: 0.35, o: [0, 1] });
      for (const [x, yy] of [[-72, -34], [-54, -28], [-72, 2], [40, -36], [66, -50]]) ink(line(x, yy, x, yy + 15), { w: 8, col: x === -54 ? C.mustard : C.bone, taper: 0 });
      for (let i = 0; i < 4; i++) ink(line(-1, 12 + i * i * 5, -2, 17 + i * i * 6 + i * 3), { w: 3 + i * 2, col: C.bone, taper: 0 });
    } else { ink(sp([[-24, 8], [-42, -26], [-30, -66], [2, -78], [34, -64], [42, -24], [24, 10]]), { w: 7, dash: [16, 13], taper: 0 }); ink(sp([[-74, 66], [-60, 34], [-22, 20], [24, 20], [60, 36], [74, 66]]), { w: 7, dash: [16, 13], taper: 0 }); hatch(wn, { cov: 0.3, x: 1, o: [0, 1], col: C.indigo }); }
    c.restore(); ink(wn, { w: 6, seed: 35, o: [0.3, 1] }); if (extra) extra(); c.restore();
    if (burn > 0 && burn < 0.86) { const die = clamp((0.86 - burn) * 8), e = finish(Array.from({ length: 25 }, (_, i) => [-97 + (194 * i) / 24, y((-97 + (194 * i) / 24 + 140) / 280)]).flat(), false); ink(e, { w: 20 * die, seed: 4 }); ink(e, { w: 8 * die, col: C.ember, seed: 5 }); for (let i = 0; i < 5; i++) { const q = ptAt(e, 0.1 + i * 0.2); at(q[0], q[1], { s: Math.min(0.42 + 0.3 * hash(i), (q[1] + 112) / 125) * die }, () => flame(i + 3)); } }
  }
  const bolt = (len, seed) => S("bolt" + len + seed, () => poly(Array.from({ length: 9 }, (_, i) => [i % 2 ? 26 * (0.5 + hash(seed + i)) : -22 * hash(seed + i * 3), (i * len) / 8]), false));

  /* ---------- fire ---------- */
  function flame(seed) { /* foot at 0,0, about 110 tall; a new drawing every boil */
    const b = G.boil + seed * 5, n = (i, a) => noise(b * 0.7 + i * 3.3, seed + i) * a, H = 104 + n(1, 26);
    const f = (w, h, x) => sp([[x - w * 0.6, 4], [x - w + n(2, 5), -h * 0.28], [x - w * 0.52, -h * 0.56], [x - w * 0.6 + n(3, 8), -h * 0.78, 1], [x - w * 0.1, -h * 0.66], [x + n(4, 16), -h, 1], [x + w * 0.42, -h * 0.6], [x + w * 0.74 + n(5, 6), -h * 0.7, 1], [x + w + n(6, 5), -h * 0.26], [x + w * 0.6, 4]], true);
    const a = f(38, H, 0); fill(a, C.ember, { o: [0, 1], slip: 0.5 }); ink(a, { w: 7, seed: seed + 3 }); const c = f(20, H * 0.56, 2); fill(c, C.mustard, { o: [0, 1], slip: 0.4 }); const d = f(9, H * 0.27, 1); fill(d, C.bone, { o: [0, 1], slip: 0 });
  }

  /* ---------- church tower; foot at 0,0; bell swings by ang ---------- */
  function tower(ang) {
    const sprire = S("spire", () => poly([[-146, -430], [0, -640], [146, -430]])), body = S("tbody", () => sp([[-122, 10, 1], [-124, -200], [-120, -408, 1], [120, -408, 1], [125, -190], [122, 10, 1]], true)), dark = S("tdark", () => poly([[62, 10], [58, -120], [70, -230], [60, -330], [66, -408], [120, -408], [125, -190], [122, 10]]));
    shape(body, { f: C.bone, w: 10, seed: 41 }); blob(dark, C.ink); hatch(body, { cov: 0.5, seed: 42, gap: 12, x: 1, o: [0.5, 1] });
    shape(sprire, { f: C.indigo, w: 10, seed: 43 }); const sd = S("sdark", () => poly([[0, -640], [30, -430], [146, -430]])); blob(sd, C.ink); for (let i = 1; i < 6; i++) ink(line(-146 + i * 23, -430 - 0 , -4, -630, 0.01), { w: 3, seed: i, vis: [0, 0.75 * G.r], col: C.bone });
    ink(line(0, -640, 0, -692), { w: 9, taper: 0, o: [0.7, 1] }); ink(line(-17, -672, 17, -672), { w: 9, taper: 0, o: [0.8, 1] });
    ink(line(-150, -418, 150, -419, 0.004), { w: 18, taper: 0.1, o: [0.3, 0.8] }); ink(line(-138, -396, 134, -397), { w: 5, o: [0.4, 0.9] });
    const op = S("open", () => sp([[-88, -138, 1], [-90, -290], [-62, -350], [0, -376], [62, -350], [90, -290], [88, -138, 1]], true)); blob(op, C.ink); ink(op, { w: 9, seed: 44 }); ink(op, { w: 4, col: C.bone, seed: 45, wob: 2, o: [0.5, 1] });
    ink(line(-104, -132, 104, -133), { w: 14, taper: 0, o: [0.5, 1] }); const sl = S("slit", () => sp([[-16, -20, 1], [-17, -72], [0, -94], [17, -72], [16, -20, 1]], true)); blob(sl, C.ink);
    for (let i = 0; i < 9; i++) { const x = -112 + hash(i) * 72, y = -112 + (i % 5) * 25; ink(poly([[x, y], [x + 26, y], [x + 26, y + 12]], false), { w: 3.6, seed: i, o: [0.7, 1] }); }
    if (G.r > 0.75) at(0, -352, { r: ang, s: 0.98 }, () => bell(ang));
  }
  function bell(ang) {
    at(0, 118, { r: ang * 0.7 }, () => { ink(line(0, -40, 0, 14), { w: 8, col: C.bone, taper: 0 }); dot(0, 18, 13, 13, C.bone); });
    const p = S("bell", () => sp([[-62, 124, 1], [-46, 96], [-38, 50], [-26, 16], [0, 4], [26, 16], [38, 50], [46, 96], [62, 124, 1], [0, 131]], true)); fill(p, C.mustard, { o: [0, 1], slip: 0 }); hatch(p, { cov: 0.55, x: 1, gap: 9, o: [0, 1], seed: 46 }); ink(p, { w: 7, seed: 47 }); ink(line(-46, 98, 46, 98, -0.06), { w: 5 }); ink(line(-18, 30, -28, 84, -0.05), { w: 5, col: C.bone }); ink(line(-22, 0, 22, 0), { w: 12, col: C.bone, taper: 0 });
  }

  /* ---------- cassette ---------- */
  function cassette(turn) {
    const b = S("cass", () => sp([[-206, -118, 1], [0, -122], [206, -119, 1], [211, 0], [207, 126, 1], [0, 130], [-206, 126, 1], [-211, 0]], true)); shape(b, { f: C.ink, w: 11, seed: 50, slip: 0 }); ink(b, { w: 4, col: C.bone, seed: 51, wob: 3, o: [0.2, 1] });
    const l = S("clab", () => sp([[-176, -94, 1], [0, -97], [177, -94, 1], [176, 56, 1], [0, 58], [-176, 56, 1]], true)); fill(l, C.bone, { slip: 0 }); const e = S("cstr", () => poly([[-176, 14], [176, 12], [176, 56], [-176, 56]])); blob(e, C.ember); const e2 = S("cst2", () => poly([[-176, 2], [176, 0], [176, 9], [-176, 11]])); blob(e2, C.mustard); hatch(l, { cov: 0.3, x: 1, seed: 7 });
    for (let i = 0; i < 2; i++) ink(fnPath((u) => [-146 + u * (i ? 210 : 280), -72 + i * 22 + 5 * Math.sin(u * 40 + i) * (1 - u * 0.4)], 70), { w: 4, seed: 52 + i, o: [0.5, 1] });
    const w = S("cwin", () => sp([[-104, -28, 1], [104, -28, 1], [118, -4], [104, 34, 1], [-104, 34, 1], [-118, 4]], true)); blob(w, C.ink); ink(w, { w: 7 });
    for (const s of [-1, 1]) at(s * 66, 3, { r: turn * (s > 0 ? 1.25 : 1) }, () => { const r = S("reel", () => ell(27, 27)); fill(r, C.bone, { slip: 0 }); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; ink(line(Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 12, Math.sin(a) * 12), { w: 8, taper: 0, wob: 0.3 }); } dot(0, 0, 7, 7, C.ember); });
    ink(poly([[-126, 126], [-108, 78], [108, 78], [126, 126]], false), { w: 6, col: C.bone, taper: 0 }); for (const x of [-62, 0, 62]) dot(x, 106, 7, 7, C.bone); for (const [x, y] of [[-190, -104], [190, -104], [-190, 110], [190, 110]]) dot(x, y, 5, 5, C.bone);
  }

  /* ---------- arrow board, points right ---------- */
  function board(k) { const p = S("board" + k, () => sp([[-150, -38, 1], [0, -43 - k], [104, -40, 1], [160 + k * 4, 1, 1], [104, 42, 1], [0, 39 + k], [-150, 40, 1], [-136, 2, 1]], true)), col = [C.bone, C.ember, C.indigo, C.mustard][k]; shape(p, { f: col, w: 10, seed: 60 + k, h: { cov: 0.42, gap: 11, x: k % 2 } }); const c2 = k === 2 ? C.bone : C.ink; ink(line(-110, 0, 96, 0, 0.01), { w: 13, col: c2, seed: k, o: [0.4, 0.9] }); ink(poly([[60, -24], [98, 1], [60, 25]], false), { w: 13, col: c2, seed: k + 4, o: [0.5, 1], taper: 0.3 }); ink(sp([[-126, -24], [-60, -20], [-20, -26]]), { w: 3, col: c2, seed: k + 9 }); }

  /* ---------- the last carriage, from behind; foot at 0,0; 300 tall ---------- */
  function train(glow) {
    const b = S("train", () => sp([[-112, 0, 1], [-118, -150], [-110, -250], [-60, -296], [0, -304], [60, -296], [110, -250], [118, -150], [112, 0, 1]], true)); shape(b, { f: C.ember, w: 10, seed: 70, slip: 0.5, h: { cov: 0.55, x: 1, gap: 11, col: C.ink } });
    const rf = S("troof", () => sp([[-112, -246, 1], [-60, -296], [0, -304], [60, -296], [112, -246, 1], [0, -258]], true)); blob(rf, C.ink, [0, 1]);
    const d = S("tdoor", () => poly([[-38, -12], [-38, -224], [38, -224], [38, -12]])); blob(d, C.ink, [0, 1]); const w = S("tdw", () => poly([[-24, -206], [24, -206], [24, -130], [-24, -130]])); blob(w, C.mustard, [0, 1]); ink(w, { w: 6 });
    for (const s of [-1, 1]) { const q = S("tw" + s, () => poly([[s * 56, -204], [s * 98, -200], [s * 98, -136], [s * 56, -138]])); blob(q, C.mustard, [0, 1]); ink(q, { w: 7 }); dot(s * 80, -62, 19, 19, C.ink); dot(s * 80, -62, 9 + 5 * glow, 9 + 5 * glow, C.bone); }
    ink(line(-122, -4, 122, -4), { w: 20, taper: 0 }); for (const s of [-1, 1]) { ink(line(s * 74, 0, s * 74, 26), { w: 22, taper: 0 }); }
  }

  /* ---------- things that grow, with thorns ---------- */
  const ragged = (l, w, v) => S("rag" + l + w + v, () => sp([[0, 0, 1], [w * 0.55, -l * 0.26], [w * (0.95 + 0.12 * noise(v, 3)), -l * 0.56], [w * 0.62, -l * 0.74, 1], [w * 0.5, -l * 0.86], [w * 0.1 * noise(v, 7), -l * (1.12 + 0.1 * noise(v, 5)), 1], [-w * 0.36, -l * 0.84], [-w * 0.7, -l * 0.7, 1], [-w * 0.92, -l * 0.5], [-w * 0.5, -l * 0.24]], true));
  function flower(kind, open) {
    const K = [{ n: 8, l: 80, w: 25, c: C.ember, r: 20, d: C.ink, m: C.ink }, { n: 9, l: 76, w: 18, c: C.bone, r: 25, d: C.ink, m: C.ink }, { n: 9, l: 78, w: 22, c: C.ink, r: 18, d: C.bone, m: C.ember }, { n: 7, l: 78, w: 26, c: C.indigo, r: 19, d: C.bone, m: C.mustard }][kind];
    for (let i = 0; i < K.n; i++) { const g = clamp(open * 1.45 - (i / K.n) * 0.45, 0, 1.4), a = (i / K.n) * TAU + noise(i, kind + 5) * 0.3, p = ragged(K.l, K.w, i % 4); at(0, 0, { r: a, sx: g, sy: g * (1 + noise(i * 2.3, kind) * 0.28) }, () => { if (kind === 2) ink(p, { w: 17, col: C.bone, taper: 0, seed: 110 + i }); fill(p, K.c, { slip: 0.9, o: [0, 1] }); if (kind !== 2) hatch(p, { cov: 0.42, gap: 9, o: [0, 1], seed: i }); ink(p, { w: 8, seed: 110 + i }); for (let j = -1; j < 2; j++) ink(line(j * 4, -K.r, j * K.w * 0.36, -K.l * (0.74 - 0.18 * Math.abs(j)), 0.05), { w: 3.8, col: K.d, seed: i + j }); }); }
    at(0, 0, { s: clamp(open * 1.3, 0, 1.25) }, () => { const m = S("fm" + K.r, () => ell(K.r, K.r * 0.92)); blob(m, K.m, [0, 1]); ink(m, { w: 7 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; ink(line(Math.cos(a) * K.r * 0.9, Math.sin(a) * K.r * 0.9, Math.cos(a) * K.r * 1.55, Math.sin(a) * K.r * 1.55), { w: 4, seed: i, col: kind > 1 ? C.bone : C.ink }); } });
  }
  function leaf(k) { const p = S("leaf", () => sp([[0, 0, 1], [16, -17], [28, -13, 1], [40, -24], [50, -13, 1], [84, -2, 1], [54, 11, 1], [44, 21], [30, 11, 1], [16, 15]], true)); ink(p, { w: 15, col: C.bone, taper: 0 }); fill(p, k ? C.indigo : C.ink, { slip: 0.4, o: [0, 1] }); ink(p, { w: 6 }); ink(line(6, -1, 66, -2, 0.03), { w: 3.6, col: C.bone }); }
  function thorn() { const p = S("thorn", () => poly([[-11, 3], [3, -38], [11, 3]])); ink(p, { w: 10, col: C.bone, taper: 0 }); fill(p, C.ink, { slip: 0, o: [0, 1] }); ink(p, { w: 4 }); }
  function note(kind, col) {
    const L = kind === 1 ? [line(-14, 0, -14, -74), line(54, -14, 54, -92), line(-14, -70, 54, -88)] : [line(17, -4, 17, -86, 0.01), sp([[17, -84], [28, -62], [48, -50], [42, -24]])], hd = kind === 1 ? [[-32, 4], [36, -10]] : [[0, 0]], h = S("nh", () => ell(20, 14));
    for (const pass of [0, 1]) { L.forEach((l, i) => ink(l, { w: (i === 2 ? 17 : i === 1 && !kind ? 10 : 8) + (pass ? 0 : 11), col: pass ? C.ink : C.bone, taper: 0, seed: i })); hd.forEach((q) => at(q[0], q[1], { r: -0.35 }, () => { if (!pass) ink(h, { w: 16, col: C.bone }); else { fill(h, col, { slip: 0, o: [0, 1] }); ink(h, { w: 7 }); } })); }
  }
  function star(r, col = C.bone, w = 6) { const p = S("star" + r, () => { const a = []; for (let i = 0; i < 10; i++) { const q = (i % 2 ? 0.42 : 1) * r * (1 + noise(i * 3.3, 8) * 0.2), t = -Math.PI / 2 + (i * TAU) / 10; a.push([Math.cos(t) * q, Math.sin(t) * q, 1]); } return sp(a, true, 3); }); fill(p, col, { slip: 0.6, o: [0, 1] }); ink(p, { w }); }
  function spark(r, col = C.bone) { ink(line(0, -r, 0, r), { w: 5, col, seed: 3 }); ink(line(-r * 0.7, 0, r * 0.7, 0), { w: 5, col, seed: 4 }); }
  function moon(wane) { /* wane 0 full .. 1 gone */
    const p = S("moon", () => ell(94, 94)), c = G.ctx; c.save(); if (wane > 0) { const a = lerp(94, -94, wane); c.beginPath(); c.moveTo(0, -120); c.lineTo(-140, -120); c.lineTo(-140, 120); c.lineTo(0, 120); c.ellipse(0, 0, Math.abs(a), 96, 0, Math.PI / 2, -Math.PI / 2, a > 0); c.closePath(); c.clip(); }
    fill(p, C.bone, { o: [0, 1] }); hatch(p, { cov: 0.36, x: 1, o: [0, 1], seed: 37, gap: 10 }); for (const [x, y, r] of [[-44, -20, 30], [-20, 24, 9], [-46, 38, 14], [4, 62, 8]]) { const e = S("cr" + x, () => ell(r, r * 0.8, x, y)); hatch(e, { cov: 0.75, gap: 7, o: [0, 1], w: 3 }); ink(e, { w: 4.5, vis: [0.1, 0.8] }); } ink(p, { w: 8, seed: 38 }); c.restore();
    ink(p, { w: 3.5, col: C.bone, seed: 39, wob: 3, dash: [20, 16] });
  }
  window.Rig = { handset, phoneBody, coil, storm, mask, photo, bolt, flame, tower, cassette, board, train, flower, leaf, thorn, note, star, spark, moon, ragged, poly };
})();
