/* story.js: one ink line, 87.1 seconds. drawLayer(ctx, "back"|"front", t). */
(function () {
  const I = window.Ink, Rg = window.Rig, B = window.BEATS;
  const { TAU, C, G, E, clamp, lerp, prog, hash, noise, kf, pop, sp, S, fnPath, ell, line, ptAt, morph, ink, fill, hatch, shape, rope, at, reveal, dot, finish } = I;
  const poly = Rg.poly, rail = (x) => 687 - 0.0545 * (x - 900), within = (t, a, b) => t >= a && t < b;

  /* ---------- the beat ---------- */
  function beat(t) { let i = -1; while (i + 1 < B.length && B[i + 1] <= t + 1e-6) i++; const t0 = i < 0 ? 0 : B[i], t1 = i + 1 < B.length ? B[i + 1] : t0 + 0.5; return { i, dt: t - t0, p: clamp((t - t0) / (t1 - t0)) }; }
  const thump = (t, k = 7) => { const b = beat(t); return b.i < 0 ? 0 : Math.exp(-b.dt * k); };
  const kick = (t, list, k = 8, w = 24) => list.reduce((a, b) => a + (t >= b ? Math.exp(-(t - b) * k) * Math.cos((t - b) * w) : 0), 0);
  function clipRail(fn, pad = 2) { const c = G.ctx; c.save(); c.beginPath(); c.moveTo(-50, -400); c.lineTo(1970, -400); c.lineTo(1970, rail(1970) - pad); c.lineTo(-50, rail(-50) - pad); c.closePath(); c.clip(); fn(); c.restore(); }
  function clipWall(fn, r = 1790) { const c = G.ctx; c.save(); c.beginPath(); [[1084, -9], [r, -9], [r, 660], [1330, 664], [1210, 642], [1084, 598]].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip(); fn(); c.restore(); }
  const CX = 1262, CY = 318;
  const burst = (x, y, t, t0, n, r0, r1, len, col = C.ink, w = 9, d = 0.42) => { const p = prog(t, t0, t0 + d); if (p > 0 && p < 1) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(i + n) * 0.3, r = lerp(r0, r1, E.out(p)), l = len * (0.6 + 0.8 * hash(i * 3)); ink(line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l)), { w, col, vis: [E.in(p), E.out(clamp(p * 2.4))], seed: i }); } };

  /* ---------- 0-10.5  the line wakes, snarls, and splits the wall ---------- */
  const wander = () => S("wander", () => sp([[1040, 330], [1120, 420], [1190, 540], [1290, 560], [1345, 480], [1290, 420], [1225, 470], [1255, 560], [1370, 470], [1395, 330], [1330, 200], [1190, 150], [1140, 230], [1210, 300], [CX, CY]]));
  const snarl = () => S("snarl", () => { const a = [[CX, CY]]; for (let i = 0; i < 44; i++) { const n = i * 2.399 + hash(i) * 0.7, r = (34 + i * 2.7) * (0.75 + 0.5 * hash(i + 3)); a.push([CX + Math.cos(n) * r * 1.05, CY + Math.sin(n) * r, i % 3 === 0 ? 1 : 0]); } return sp(a, false, 6); });
  const cracks = () => S("cracks", () => { const out = []; const arm = (x, y, a, len, w, d, sd) => { const p = [[x, y, 1]]; let L = 0, i = 0; while (L < len) { const st = 26 + 40 * hash(sd + i), aa = a + (i % 2 ? 0.62 : -0.58) * (0.5 + hash(sd + i * 7)); x += Math.cos(aa) * st; y += Math.sin(aa) * st; L += st; p.push([x, y, 1]); if (d < 2 && hash(sd + i * 11) > 0.45) arm(x, y, a + (hash(sd + i) > 0.5 ? 0.9 : -0.9), len * 0.36, w * 0.55, d + 1, sd + i * 31 + 5); i++; } out.push({ p: sp(p), w, d }); }; [[-2.5, 420], [-1.75, 420], [-0.62, 700], [0.12, 560], [1.05, 460], [1.9, 420], [2.75, 300]].forEach(([a, l], i) => arm(CX, CY, a, l, 15, 0, i * 97 + 4)); return out; });
  const hole = () => S("hole", () => poly(Array.from({ length: 22 }, (_, i) => { const a = ((i + 0.6 * hash(i + 9)) / 22) * TAU, r = (i % 2 ? 112 : 158) * (0.72 + 0.62 * hash(i * 7 + 50)); return [Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.95]; })));
  function scLine(t) {
    if (within(t, 0.75, 5.9)) rope(wander(), { vis: [E.io(prog(t, 4.5, 5.85)), kf(t, [[0.79, 0], [1.44, 0.02], [2.0, 0.2, "out"], [2.35, 0.24], [3.1, 0.55], [3.35, 0.57], [4.5, 1]])] });
    if (within(t, 0.75, 4.55)) { const v = kf(t, [[0.79, 0], [1.44, 0.02], [2.0, 0.2, "out"], [2.35, 0.24], [3.1, 0.55], [3.35, 0.57], [4.5, 1]]), q = ptAt(wander(), v); at(q[0], q[1], { s: pop(t, 0.79, 4.45, 0.4) * (1 + 0.15 * Math.sin(t * 17)) }, () => { dot(0, 0, 15, 15, C.bone); dot(0, 0, 11, 11, C.ember); }); }
    if (!within(t, 4.4, 10.9)) return;
    const g = kf(t, [[6.6, 0], [6.8, 0.3, "out"], [7.38, 0.34], [7.55, 0.6, "out"], [7.89, 0.63], [8.05, 0.86, "out"], [8.4, 0.88], [8.6, 1, "out"]]), heal = E.io(prog(t, 10.05, 10.85)), J = kick(t, [6.71, 7.384, 7.895, 8.406, 8.916], 9, 40) * 7;
    at(J, -J * 0.6, {}, () => {
      clipWall(() => cracks().forEach((c, i) => { const v = [heal, clamp(g * (c.d ? 1.5 : 1.15) - c.d * 0.35 - (i % 5) * 0.03)]; at(4, 5, {}, () => ink(c.p, { w: c.w * 0.8, col: C.bone, seed: i, vis: v, taper: 0.95 })); ink(c.p, { w: c.w, seed: i, vis: v, taper: 0.95 }); }));
      const h = kf(t, [[8.8, 0], [9.05, 1, "back"], [10.2, 1], [10.6, 0, "antic"]]); if (h > 0) at(CX, CY, { s: h }, () => { ink(hole(), { w: 26, col: C.bone, seed: 3 }); shape(hole(), { f: C.ink, slip: 0, w: 9, seed: 4, o: [0, 1], fo: [0, 0.01] }); hatch(hole(), { col: C.indigo, cov: 0.8, x: 1, o: [0, 1], gap: 15, w: 5 }); });
      if (t < 9.35) at(CX, CY, { s: (1 + 0.05 * thump(t)) * (1 - E.in(prog(t, 8.95, 9.3))), r: 0.12 * Math.sin(t * 3) + E.in(prog(t, 8.9, 9.3)) * 2 }, () => at(-CX, -CY, {}, () => rope(snarl(), { vis: [0, prog(t, 4.45, 8.6)], w: 7 })));
    });
    clipRail(() => { for (let i = 0; i < 26; i++) { const b = [6.71, 7.384, 7.895, 8.406, 8.916][i % 5], d = t - b - hash(i) * 0.08; if (d < 0 || d > 1.1) continue; const a = hash(i * 3) * TAU, x = CX + Math.cos(a) * (60 + 120 * hash(i)) + Math.cos(a) * 170 * d, y = CY + Math.sin(a) * 90 - 160 * d + 980 * d * d; at(x, y, { r: d * 7 * (hash(i) - 0.5), s: 0.7 + 0.9 * hash(i + 8) }, () => shape(S("chip" + (i % 4), () => poly([[-15, 8], [-9, -13], [8, -15 + (i % 4) * 3], [17, 3], [3, 15]])), { f: i % 3 ? C.bone : C.ink, w: 5, o: [0, 1], fo: [0, 0.01], loose: 0 })); } });
  }

  /* ---------- 9.8-15  the phone ---------- */
  const PH = [1250, 392], PS = 1.24;
  function handsetPose(t) {
    const x = PH[0], y = PH[1] - 80 * PS; let o = [x, y, 0];
    for (const b of [10.82, 11.331]) if (t >= b && t < b + 0.4) { const p = (t - b) / 0.4; o = [x + 6 * Math.sin(t * 70), y - 62 * 4 * p * (1 - p), 0.22 * Math.sin(p * TAU * 2) * (1 - p)]; }
    if (t > 11.82) { /* thrown off the hook, whips over on its cord, ends up hanging */
      const th = kf(t, [[11.82, -1.57], [12.15, -0.2, "out"], [12.55, 1.5, "in"], [12.9, 2.35, "out"], [13.35, 1.05, "io"], [13.8, 1.75, "io"], [14.2, 1.45, "io"]]), R = kf(t, [[11.82, 95], [12.1, 235, "out"], [12.9, 238], [14.2, 238]]), px = x + 60, py = y + 20; o = [lerp(x, px + Math.cos(th) * R, E.out(prog(t, 11.82, 11.95))), lerp(y, py + Math.sin(th) * R, E.out(prog(t, 11.82, 11.95))), kf(t, [[11.82, 0], [12.2, 1.3], [12.9, 3.9], [13.4, 4.4], [14, 4.9]])]; }
    return o;
  }
  function scPhone(t) {
    if (!within(t, 9.8, 15.3)) return;
    const [hx, hy, hr] = handsetPose(t), fall = t > 14.0 ? 1900 * Math.pow(t - 14.0, 2) - 200 * (t - 14.0) : 0, s0 = PS * E.el(prog(t, 9.82, 10.6)), sq = 0.14 * kick(t, [10.31, 10.82, 11.331, 11.865]);
    const base = [PH[0] - 128 * PS, PH[1] + 62 * PS + fall], end = [hx - Math.cos(hr) * 134 * PS, hy + (-Math.sin(hr) * 134 + 8) * PS], shake = [10.82, 11.331].some((b) => within(t, b, b + 0.34)) ? 5 * Math.sin(t * 90) : 0;
    clipRail(() => {
      at(PH[0] + shake, PH[1] + 92 * PS + fall, { s: s0, sx: 1 + sq, sy: 1 - sq }, () => at(0, -92, {}, () => Rg.phoneBody(kf(t, [[10.6, 0], [11.9, 0], [12.5, 5], [13.3, 1.5], [13.9, 2.2]]))));
      if (t > 10.05 && t < 14.0) rope(Rg.coil(base[0] + shake, base[1], end[0], end[1], 13, 13, t < 11.8 ? 34 : 46), { w: 5, vis: [0, E.io(prog(t, 10.05, 10.5))] });
      at(hx, hy + fall * 0.7, { s: s0, r: hr }, () => Rg.handset());
    });
    for (const b of [10.82, 11.331]) if (within(t, b, b + 0.42)) { const p = (t - b) / 0.42; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.75 + i * 0.42, r0 = 215 + 40 * E.out(p), l = 34 + 34 * hash(i); ink(line(PH[0] + s * Math.cos(a) * r0 * 0.86, PH[1] - 60 + Math.sin(a) * r0, PH[0] + s * Math.cos(a) * (r0 + l) * 0.86, PH[1] - 60 + Math.sin(a) * (r0 + l)), { w: 11, vis: [E.in(p), E.out(clamp(p * 2.4))], seed: i, col: i % 2 ? C.ember : C.ink }); } }
    [12.376, 12.887, 13.398].forEach((b, k) => { const p = prog(t, b, b + 0.6); if (p > 0 && p < 1) for (let i = 0; i < 3; i++) { const y = 60 + k * 30 + i * 17; ink(line(1460 + i * 14, y, 1560 + i * 22, y - 2), { w: 8, vis: [E.in(p), E.out(clamp(p * 2.5))], seed: i + k }); } });
    if (t >= 13.95) { const far = sp([[1130, 520], [1060, 585], [980, 610], [860, 605], [700, 600]]), near = Rg.coil(base[0], PH[1] + 62 * PS, end[0], Math.min(end[1], 600), 13, 13, 46); rope(morph(near, far, E.io(prog(t, 13.95, 14.35)), 280), { w: 7, vis: [E.io(prog(t, 14.3, 15.0)), 1] }); }
  }

  /* ---------- 14.6-20.4  the voice ---------- */
  function scStorm(t) {
    if (!within(t, 14.65, 20.45)) return;
    const q = kf(t, [[14.65, [540, 330, 0.5]], [15.4, [905, 185, 0.8], "out"], [15.84, [930, 190, 0.84]], [16.6, [1290, 178, 1.05]], [17.39, [1290, 178, 1.1]], [18.9, [1290, 186, 1.2]], [30, [1290, 186, 1.2]]]), talk = clamp(0.25 + 0.55 * Math.sin(t * 19) * Math.sin(t * 7.3) + 0.7 * thump(t, 8), 0, 1) * (t < 19.3 ? 1 : 0), b = thump(t, 6);
    /* hard slanting rain, cut in with a pen */
    if (within(t, 16.3, 19.7)) clipRail(() => clipWall(() => { for (let i = 0; i < 64; i++) { const per = 0.42 + 0.2 * hash(i), k = Math.floor((t - 16.3 + hash(i * 3)) / per), p = (t - 16.3 + hash(i * 3)) / per - k, x = 1110 + hash(i * 7 + k * 13) * 560, st = 16.3 + 0.8 * hash(i); if (t < st || t > 19.35 + 0.3 * hash(i)) continue; const y = 250 + p * 430, L = 74 + 60 * hash(i + 2); ink(line(x, y - L, x - L * 0.3, y), { w: 6.5, seed: i, col: i % 5 ? C.ink : C.bone, vis: [0, 1] }); } }, 1500));
    const dr = E.io(prog(t, 19.45, 20.3)), rum = 4 * Math.sin(t * 47) * (1 - dr);
    /* whispers: smoke that will not leave */
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, p = prog(t, 15.4 + i * 0.35, 16.3 + i * 0.35), u = E.io(prog(t, 19.1 + i * 0.1, 19.6 + i * 0.1)); if (p > u) { const w = fnPath((v) => [q[0] + s * (150 + v * (i < 2 ? 150 : 90)) * q[2], q[1] + (i < 2 ? 10 : 60) + v * (i < 2 ? -40 : 120) + 24 * (0.3 + v) * Math.sin(v * 11 - t * 6 + i)], 50); ink(w, { w: 13, col: C.bone, vis: [u, p], seed: i, taper: 0.9 }); ink(w, { w: 7, vis: [u, p], seed: i, taper: 0.9 }); } }
    if (dr < 1) at(q[0] + rum, q[1], { s: q[2] * (1 - dr * 0.94), sx: 1 + 0.05 * b, sy: 1 - 0.05 * b, r: dr * 2.2 }, () => Rg.storm(talk, G.boil));
    for (const [b0, x, sd] of [[17.392, 1210, 4], [18.413, 1350, 9], [18.901, 1160, 15]]) if (within(t, b0, b0 + 0.36)) { const p = prog(t, b0, b0 + 0.36), bl = Rg.bolt(rail(x) - 290, sd); at(x, 285, {}, () => { ink(bl, { w: 30, taper: 0.5, vis: [E.in(p), E.out(clamp(p * 4))], seed: 2 }); ink(bl, { w: 15, col: C.ember, taper: 0.5, vis: [E.in(p), E.out(clamp(p * 4))], seed: 2 }); }); burst(x, rail(x) - 4, t, b0 + 0.06, 9, 20, 60, 40, C.ink, 8, 0.3); }
  }

  /* ---------- 20-28.4  maybe; and the faces it might have been ---------- */
  const qPath = () => S("q", () => sp([[1168, 170], [1180, 100], [1240, 62], [1314, 78], [1350, 142], [1322, 208], [1270, 250], [1254, 316], [1254, 356]]));
  const maskLine = () => S("mline", () => sp([[1262, 132], [1178, 144], [1141, 211], [1149, 300], [1186, 388], [1262, 450], [1336, 390], [1374, 302], [1384, 212], [1346, 144], [1264, 132]]));
  function scQuestion(t) {
    if (!within(t, 19.9, 23.5)) return;
    const src = S("stormAsPath", () => { const a = []; for (let i = 0; i <= 60; i++) { const u = i / 60, n = u * TAU * 2.2; a.push([1290 + Math.cos(n) * 70 * (1 - u * 0.6), 186 + Math.sin(n) * 60 * (1 - u * 0.6)]); } return sp(a); });
    const m = E.io(prog(t, 20.0, 20.5)), go = E.io(prog(t, 22.45, 23.15)), v = t < 20.898 ? 0 : t < 21.339 ? 1 : t < 21.873 ? 2 : t < 22.384 ? 0 : 1, w = lerp(9, 58, E.io(prog(t, 20.1, 20.5))) * (1 - 0.84 * go), J = kick(t, [20.457, 20.898, 21.339, 21.873, 22.384], 9, 30), path = go > 0 ? morph(qPath(), maskLine(), go) : morph(src, qPath(), m, 170);
    /* each beat is a different pull of the same print */
    const gh = [[-34, 26, C.indigo], [38, -14, C.ember], [-26, -20, C.ember]][v]; if (m >= 1 && go <= 0) at(gh[0] * (1 + J * 0.4), gh[1], {}, () => { ink(path, { w: w * 0.92, col: gh[2], taper: 0.1, seed: 12 + v }); });
    at(1256, 330, { r: 0.07 * J * (v - 1 || 1), sx: 1 + 0.06 * J, sy: 1 - 0.06 * J }, () => at(-1256, -330, {}, () => { ink(path, { w: w + 22, col: C.bone, taper: 0, even: 1, seed: 9 }); ink(path, { w: w + 10, taper: 0, seed: 9 }); if (v === 1 && go <= 0) ink(path, { w: w - 8, col: C.bone, taper: 0, seed: 9 }); if (v === 2) ink(finish(path.p.map((q, i) => q - (i % 2 ? 9 : 10)), false), { w: 7, col: C.bone, seed: 10, vis: [0.06, 0.8] }); if (v === 0 && m >= 1) for (let i = 0; i < 16; i++) { const q = ptAt(path, 0.05 + i * 0.06), a = q[2] + 1.1; ink(line(q[0] - Math.cos(a) * 22, q[1] - Math.sin(a) * 22, q[0] + Math.cos(a) * 22, q[1] + Math.sin(a) * 22), { w: 4.5, col: C.bone, seed: i }); } }));
    if (t > 20.45) { const y = t < 22.45 ? 446 - Math.abs(J) * 26 : 446 + 1500 * Math.pow(t - 22.45, 2) - 260 * (t - 22.45); clipRail(() => at(1254, y, { s: pop(t, 20.45, 1e9, 0.35), sx: 1 + 0.12 * J, sy: 1 - 0.12 * J, r: v }, () => shape(S("qd", () => poly([[-36, -28], [30, -37], [40, 26], [-27, 38]])), { f: v === 1 ? C.bone : C.ink, slip: 0, w: 9, o: [0, 1], fo: [0, 0.01] }))); }
  }
  const FLIP = [[23.986, 1], [25.054, 2], [25.565, 0], [26.54, 1], [27.492, 2]];
  function scMask(t) {
    if (!within(t, 23.0, 29.0)) return;
    let kind = 0, ph = 1; for (const [b, k] of FLIP) { const p = prog(t, b - 0.16, b + 0.16); if (p > 0 && p < 1) { ph = Math.abs(Math.cos(p * Math.PI)); if (p >= 0.5) kind = k; } else if (p >= 1) kind = k; }
    const fall = t > 28.1 ? 1900 * Math.pow(t - 28.1, 2) - 260 * (t - 28.1) : 0, sw = 0.09 * Math.sin((t - 23) * 2.9) + (fall ? (t - 28.1) * 1.6 : 0), in0 = prog(t, 23.0, 23.45);
    if (t < 28.15) { ink(line(CX, 28, CX - 46, 138, 0.02), { w: 6, vis: [0, in0] }); ink(line(CX, 28, CX + 46, 138, -0.02), { w: 6, vis: [0, in0] }); dot(CX, 26, 11 * in0, 11 * in0, C.ink); }
    clipRail(() => at(CX, 26 + fall, { r: sw }, () => at(0, 278, { sx: Math.max(0.05, ph), s: 1.12 }, () => reveal(E.io(prog(t, 22.95, 23.45)), 0, () => Rg.mask(kind)))));
  }

  /* ---------- 28.4-33  a photograph, scratched out ---------- */
  const scratch = (k) => S("scratch" + k, () => sp(Array.from({ length: 34 }, (_, i) => { const u = i / 33, sd = i % 2 ? 1 : -1, w = 78 * (0.62 + 0.6 * hash(i * 3 + k * 50)); return [sd * w * (k === 1 ? 1 : 0.8) + 16 * noise(i, k), lerp(-78, 58, k === 1 ? u : 1 - u) + sd * (k === 1 ? -20 : 26) + 12 * noise(i * 1.7, k + 4), 1]; })));
  function scPortrait(t) {
    if (!within(t, 28.4, 33.6)) return;
    const s = 1.95 * kf(t, [[28.4, 0], [28.8, 1.05, "out"], [28.95, 1]]), J = kick(t, [30.093, 30.604, 31.092], 9, 34), tear = E.io(prog(t, 31.55, 32.0)), drop = t > 31.95 ? 1500 * Math.pow(t - 31.95, 2) : 0, rot = 0.05 + 0.03 * J;
    if (drop < 700) clipRail(() => { for (const sd of [-1, 1]) { const c = G.ctx; at(CX + sd * tear * 62, 304 + drop * (sd > 0 ? 1.15 : 1), { s, r: rot + sd * tear * 0.16 + sd * drop * 0.0008 }, () => { c.save(); if (t > 31.5) { c.beginPath(); const z = (i) => (i % 2 ? 7 : -7) + 8 * noise(i, 3) - 26 + i * 4; c.moveTo(sd * 220, -160); for (let i = 0; i <= 13; i++) c.lineTo(z(i), -160 + i * 25); c.lineTo(sd * 220, 165); c.closePath(); c.clip(); } Rg.photo(3); c.restore(); if (t > 31.5) ink(finish(Array.from({ length: 10 }, (_, i) => [(i % 2 ? 7 : -7) + 8 * noise(i + 1.2, 3) - 22 + i * 4, -106 + i * 25]).flat(), false), { w: 5, col: C.bone, seed: 2 }); }); if (t <= 31.5) break; } });
    /* the pen loses its temper */
    const v = kf(t, [[28.9, 0], [30.0, 0.42, "lin"], [30.093, 0.45], [30.5, 0.8], [31.1, 1]]), coil = E.io(prog(t, 32.0, 33.0)), boom = prog(t, 33.05, 33.4);
    if (v > 0 && boom < 1) at(CX + 6 * J + coil * 3 * Math.sin(t * 60), lerp(306, 470, coil) + 8 * Math.sin(t * 9) * (tear - coil), { s: 1.95 * (1 - 0.72 * coil) * (1 + boom * 3), r: coil * 5 }, () => { ink(scratch(1), { w: 13, vis: [boom, v], seed: 5 }); ink(scratch(2), { w: 7, vis: [boom, clamp(v * 1.6 - 0.6)], seed: 6, col: C.ember }); });
  }

  /* ---------- 33-42  the break: poster rays, thorns, blooms ---------- */
  function rays(t) {
    if (!within(t, 33.1, 42.3)) return;
    const b = beat(t), step = (b.i + E.out(clamp(b.dt / 0.16))) * 0.087, cx = 1650, cy = 640, L = 1250 * (E.out(prog(t, 33.11, 33.7)) - E.io(prog(t, 40.9, 41.95))) , N = 18; if (L <= 4) return;
    clipWall(() => { for (let i = 0; i < N; i++) { const a = (i / N) * TAU + step, d = TAU / N / 4, l = L * (0.94 + 0.12 * hash(i)); if (Math.sin(a) > 0.45) continue; const p = sp([[cx, cy, 1], [cx + Math.cos(a - d) * l, cy + Math.sin(a - d) * l, 1], [cx + Math.cos(a + d) * l, cy + Math.sin(a + d) * l, 1]], true, 22); fill(p, i % 2 ? C.ember : C.indigo, { o: [0, 1], slip: 0, seed: i }); ink(p, { w: 7, seed: i }); for (let j = 0; j < 3; j++) ink(line(cx + Math.cos(a - d * 0.4 + j * d * 0.4) * l * 0.42, cy + Math.sin(a - d * 0.4 + j * d * 0.4) * l * 0.42, cx + Math.cos(a - d * 0.5 + j * d * 0.5) * l * (0.8 + 0.1 * j), cy + Math.sin(a - d * 0.5 + j * d * 0.5) * l * (0.8 + 0.1 * j)), { w: 5, col: C.ink, seed: i + j }); } });
  }
  const FL = [ /* x, y, kind, scale, opens on, left side */
    [1112, 545, 2, 0.85, 34.11, 0], [1170, 385, 0, 1.12, 34.6, 0], [1112, 225, 3, 0.95, 35.13, 0], [1190, 84, 1, 1.2, 35.69, 0], [1352, 120, 0, 1.05, 36.25, 0], [1490, 58, 2, 1.1, 36.78, 0], [1622, 118, 0, 1.12, 37.27, 0], [1752, 60, 1, 1.12, 37.78, 0], [1746, 214, 3, 0.8, 38.78, 0],
    [60, 424, 2, 1.05, 35.13, 1], [116, 236, 0, 1.2, 35.69, 1], [262, 112, 3, 1.12, 36.25, 1], [424, 58, 1, 1.05, 36.78, 1], [592, 76, 0, 1.12, 37.27, 1], [760, 52, 2, 1.12, 37.78, 1], [906, 124, 3, 0.92, 38.27, 1],
  ];
  const vineR = () => S("vineR", () => sp([[1100, 676], [1150, 620], [1108, 530], [1165, 430], [1118, 320], [1140, 200], [1125, 110], [1210, 70], [1330, 108], [1470, 74], [1600, 104], [1720, 60], [1788, 130], [1760, 240]]));
  const vineL = () => S("vineL", () => sp([[-20, 640], [70, 540], [40, 400], [110, 280], [150, 180], [270, 120], [410, 70], [570, 92], [740, 58], [900, 104], [985, 190], [960, 270]]));
  const vineF = () => S("vineF", () => sp([[985, 1100], [950, 1000], [1030, 910], [975, 810], [1030, 730], [1100, 676]]));
  function vine(path, r, u, n, seed, t) {
    const thin = clamp((1 - u) * 5), bare = 1 - E.io(prog(t, 40.6, 41.05)); /* everything on the stem is gone well before the stem */
    if (r <= u || thin < 0.12) return; ink(path, { w: 23 * thin, vis: [u, r], seed, even: 1, taper: 0.5, col: C.bone });
    for (let i = 1; i < n; i++) { const q = i / n; if (q > r) break; const g = E.el(clamp((r - q) * 5)) * clamp((q - u) * 12) * bare; if (g <= 0.02) continue; const p = ptAt(path, q), sd = i % 2 ? 1 : -1; if (i % 3 === 0) at(p[0], p[1], { r: p[2] + sd * (0.95 + 0.12 * Math.sin(t * 3 + i) + 0.2 * thump(t, 5)), s: g * (0.8 + 0.35 * hash(i + seed)) }, () => Rg.leaf(i % 2)); else at(p[0] - Math.sin(p[2]) * 4 * -sd, p[1] - Math.cos(p[2]) * 4 * sd, { r: p[2] + (sd > 0 ? 0.25 : Math.PI + 0.25), s: g }, Rg.thorn); }
    ink(path, { w: 14 * thin, vis: [u, r], seed, taper: 0.5 });
  }
  const vinesOut = (t) => E.io(prog(t, 40.6, 41.9));
  function scBreak(t) {
    if (!within(t, 33.1, 44.2)) return; const u = vinesOut(t);
    vine(vineR(), clamp(prog(t, 33.9, 38.3)), u, 34, 3, t); vine(vineL(), clamp(prog(t, 34.4, 38.4)), u, 34, 8, t);
    FL.forEach((f, i) => { const off = 40.7 + (i % 9) * 0.05, g = t < off ? E.el(prog(t, f[4], f[4] + 0.75)) : pop(t, 0, off); if (t < f[4] || g <= 0) return; const b = thump(t, 6); at(f[0], f[1], { s: f[3] * (1 + 0.12 * b), r: 0.2 * Math.sin(t * 2.4 + i) + (i % 2 ? 0.16 : -0.16) * b }, () => Rg.flower(f[2], g)); });
    petals(t, 40.6, FL);
  }
  /* one petal per bloom, shrinking to nothing in half a second */
  function petals(t, t0, src) { src.forEach((f, i) => { const d = t - t0 - (i % 9) * 0.05 - hash(i) * 0.1; if (d < 0 || d > 0.5) return; const s = clamp((0.5 - d) * 3) * 0.6; clipRail(() => at(f[0] + (hash(i * 3) - 0.5) * 40, f[1] + 60 * d + 260 * d * d, { s, r: i + d * 2 }, () => { const p = Rg.ragged(84, 17, i % 4); fill(p, [C.ember, C.bone, C.ink, C.indigo][f[2]], { slip: 0.5, o: [0, 1] }); if (f[2] === 2) ink(p, { w: 16, col: C.bone, taper: 0 }); ink(p, { w: 8 }); })); }); }
  const NCOL = [C.ink, C.ember, C.ink, C.mustard];
  function flyNote(t, land, x1, y1, kind, col, seed, dur = 1.35, s1 = 1.15) {
    const p = prog(t, land - dur, land); if (p <= 0 || p >= 1) return;
    const e = lerp(p, E.sine(p), 0.6), path = S("np" + seed + "_" + x1, () => sp([[1118, 1110], [1062 + hash(seed) * 24, 985], [985 + hash(seed + 1) * 60, 850], [1010 + hash(seed + 2) * 50, 690], x1 > 1000 ? [1060 + hash(seed + 3) * 50, 520] : [930, 480], x1 > 1000 ? [lerp(1100, x1, 0.45), lerp(420, y1, 0.75)] : [lerp(900, x1, 0.4), lerp(330, y1, 0.8)], [x1, y1]])), q = ptAt(path, e);
    at(q[0], q[1], { s: E.back(clamp(p * 4)) * s1 * (1 - 0.6 * prog(p, 0.88, 1)), r: 0.28 * Math.sin(t * 8 + seed), sy: 1 + 0.12 * Math.sin(t * 15 + seed) }, () => Rg.note(kind, col));
  }
  function notes(t, layer) {
    const front = layer === "front", stray = [[4.0, 1150, 420], [37.1, 1240, 440], [38.1, 1270, 330], [39.1, 1330, 430], [40.0, 1235, 400], [73.7, 1150, 400], [74.6, 1190, 300], [75.45, 1140, 220]];
    if (within(t, 32.6, 39.2)) FL.forEach((f, i) => { if (front !== (f[5] === 0 && f[0] < 1400)) return; flyNote(t, f[4] + 0.05, f[0], f[1], i % 3 === 1 ? 1 : 0, NCOL[i % 4], i * 5 + 1); });
    if (front) stray.forEach((e, i) => { flyNote(t, e[0], e[1], e[2], i % 2, NCOL[(i + 1) % 4], 60 + i * 5, 1.5, 1.05); burst(e[1], e[2], t, e[0] - 0.05, 7, 14, 40, 22); });
  }

  /* ---------- 41.6-50  the tower, the bell, the burning ---------- */
  const TX = 1284, STRIKE = [45.883, 46.37, 46.881];
  const bellAng = (t) => { const b = beat(t); return 0.52 * Math.cos(Math.PI * (b.i + b.p)) * kf(t, [[42.2, 0], [42.9, 1], [50.4, 1]]); };
  function scTower(t) {
    if (!within(t, 41.4, 50.35)) return;
    const y = kf(t, [[41.5, 760], [42.45, 0, "back"], [49.45, 0], [49.62, 14, "out"], [50.3, -780, "in"]]), a = bellAng(t), lean = a * 0.03;
    /* rings go out on every stroke, one side then the other */
    for (let i = 0; i < B.length; i++) { const b0 = B[i]; if (b0 < 42.4 || b0 > 49 || t < b0 || t > b0 + 1.2) continue; const p = (t - b0) / 1.2; for (let k = 0; k < 2; k++) { const r = 178 + 290 * E.out(clamp(p * 1.05 - k * 0.09)); if (p * 1.05 - k * 0.09 <= 0) continue; for (const s of [-1, 1]) { const arc = fnPath((u) => { const an = (u - 0.5) * 1.5; return [TX + s * Math.cos(an) * r, 408 + y - 60 + Math.sin(an) * r]; }, 50); ink(arc, { w: (k ? 7 : 13) * (1 - p * 0.5), col: i % 2 ? (b0 > 46.5 ? C.indigo : C.ember) : C.ink, vis: [0.5 * E.in(p), 1 - 0.5 * E.in(p)], seed: i + k, taper: 0.8 }); } } }
    clipRail(() => at(TX, rail(TX) + y, { s: 0.93, r: lean }, () => { reveal(prog(t, 41.5, 42.5), 0, () => Rg.tower(a)); }));
  }
  /* sparks: from the strike down to the edge of the wall */
  function sparks(t, layer) {
    if (layer === "back" && within(t, 45.8, 48.6)) {
      /* struck off the bell, but only ever seen outside the tower, flying away from it */
      for (let i = 0; i < 34; i++) { const t0 = STRIKE[i % 3] + hash(i) * 0.06, d = t - t0; if (d < 0 || d > 1.0) continue; const sd = hash(i * 5) < 0.5 ? -1 : 1, vx = sd * (70 + 330 * hash(i * 9 + 1)), x = (d0) => TX + sd * 172 + vx * d0, y = (d0) => 430 - (120 + 260 * hash(i + 4)) * d0 + 900 * d0 * d0; clipRail(() => ink(line(x(d - 0.05), y(d - 0.05), x(d), y(d)), { w: 11, col: i % 3 ? C.ember : C.mustard, seed: i })); }
      for (const b0 of STRIKE) { const p = prog(t, b0, b0 + 0.4); if (p > 0 && p < 1) for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const an = (i - 2) * 0.3, r0 = 180 + 60 * E.out(p), l = 30 + 34 * hash(i + 2); ink(line(TX + sd * Math.cos(an) * r0, 420 + Math.sin(an) * r0, TX + sd * Math.cos(an) * (r0 + l), 420 + Math.sin(an) * (r0 + l)), { w: 10, col: C.ember, vis: [E.in(p), E.out(clamp(p * 2.4))], seed: i }); } }
    }
    if (within(t, 47.2, 61.5)) { const n = layer === "back" ? 26 : 10, k0 = kf(t, [[47.2, 0], [48.5, 1], [51, 1], [52.5, 0.25], [58, 0.3], [59, 1], [61.3, 0]]); for (let i = 0; i < n; i++) { if (i / n > k0) continue; const per = 1.7 + hash(i), p = ((t + hash(i * 3) * 9) / per) % 1, x0 = layer === "back" ? 1095 + hash(i * 7) * 640 : 915 + hash(i * 7) * 160, y0 = layer === "back" ? 660 : 1080, x = x0 + 40 * Math.sin(p * 7 + i), y = y0 - p * (layer === "back" ? 640 : 400); if (layer === "front" && x > 1090) continue; const keep = layer === "back" ? Math.max(prog(t, 50.3, 50.7), clamp((Math.abs(x - TX) - 195) / 30)) : 1; if (keep <= 0) continue; at(x, y, { s: keep * (1 - p) * (0.6 + hash(i)), r: p * 9 + i }, () => { dot(0, 0, 11, 7, C.ink); dot(0, 0, 7.5, 4.5, i % 3 ? C.ember : C.mustard); }); } }
  }
  const FOOT0 = [[1066, 0.95], [1092, 0.7], [1510, 0.9]]; /* while the tower stands: bare wall between it and any flame */
  const FOOT = [1092, 1118, 1436, 1484, 1530, 1580, 1632, 1690]; /* either side of the tower, never on it */
  function scFire(t) { /* along the foot of the wall, up its edge, along the top */
    const lev = kf(t, [[47.2, 0], [48.6, 1], [50.4, 1], [51.4, 0.42], [57.8, 0.42], [58.4, 0.95], [59.6, 0.95], [60.5, 0]]); if (!within(t, 47.2, 60.6) || lev <= 0) return;
    const run = E.sine(prog(t, 47.3, 48.5)), free = E.io(prog(t, 50.25, 50.6)), climb = kf(t, [[48.2, 0], [49.5, 0.5], [50.15, 0.62], [50.6, 1, "out"]]) * (1 - E.io(prog(t, 50.6, 51.6)));
    clipRail(() => {
      /* one sheet of fire climbing the corner of the wall, drawn as three nested tongues-shapes */
      if (climb > 0.03) { const H = 640 * climb, n = Math.max(3, Math.round(9 * climb)), base = 690, b = G.boil;
        [[C.ember, 1, 118], [C.mustard, 0.62, 66], [C.bone, 0.3, 30]].forEach(([col, w, reach0], z) => { const reach = reach0 * lerp(0.24, 1, free), pts = [[1062, base, 1], [1078, base - H * 0.5], [1082 + 10 * noise(b, 3), base - H * (1 - z * 0.12), 1]];
          for (let i = 0; i < n; i++) { const u = 1 - i / n, y = base - H * (1 - z * 0.14) * u, taper = 0.35 + 0.65 * (1 - u), l = reach * taper * (0.7 + 0.7 * hash(i * 7 + (b % 4) * 3)); if (i) pts.push([1090 + l, y - 34 - 30 * hash(i + (b % 5)), 1]); pts.push([1090 + l * 0.72 * w, y + H / n * 0.42], [1092 + l * 0.2, y + H / n * 0.72]); }
          pts.push([lerp(1092, 1100, free) + reach, base, 1]); const p = sp(pts, true); fill(p, col, { o: [0, 1], slip: z ? 0.3 : 0.8 }); if (!z) { hatch(p, { col: C.ink, cov: 0.3, gap: 12, o: [0, 1], dir: [-1, 0.2] }); ink(p, { w: 9, seed: 4 }); } }); }
      for (let i = 7; i >= 0; i--) { const q = i / 7, f0 = FOOT0[i], fx = f0 && free < 1 ? lerp(f0[0], FOOT[i], free) : FOOT[i], fs = 1.25 * (0.8 + 0.7 * hash(i + 2)); if (q > run) continue; at(fx, rail(fx) + 14, { s: E.el(clamp((run - q) * 4 + 0.05)) * lev * (f0 && free < 1 ? lerp(f0[1], fs, free) : fs) }, () => Rg.flame(i)); }
    }, -1);
  }

  /* ---------- 50.6-60.6  the tape, and rooms with nobody in them ---------- */
  const tapeLine = () => S("tapel", () => sp([[1062, 30], [1180, 50], [1330, 62], [1500, 62], [1680, 48], [1810, 24]])), lineY = (x) => 30 + 34 * (1 - Math.pow((x - 1430) / 370, 2) * 0.9), PX = [1186, 1396, 1606];
  function scTape(t) {
    if (!within(t, 50.8, 61)) return;
    const x = kf(t, [[51.0, 1262], [53.7, 1262], [54.3, 1340, "in"]]), y = kf(t, [[50.9, -220], [51.2, 300, "in"], [53.5, 292], [53.65, 270, "out"], [54.3, 900, "in"]]), J = kick(t, [51.2, 51.734, 52.222, 52.733, 53.243], 9, 26), turn = kf(t, [[51.2, 0], [52.2, 2.5, "in"], [54, 17, "lin"]]);
    const loops = fnPath((u) => { const a = u * TAU * 3.4 - 0.5, g = E.out(u); return [1262 + 70 * (1 - g) + Math.sin(a) * 210 * g * (1 - 0.25 * u) - 30 * u, 408 + 160 * Math.sin(u * 2.6) + Math.cos(a) * 74 * g]; }, 220), pull = E.io(prog(t, 53.55, 54.2));
    const lineOff = E.io(prog(t, 60.0, 60.55));
    if (t > 52.1) clipRail(() => rope(pull < 1 ? morph(loops, tapeLine(), pull, 240) : tapeLine(), { w: 11, col: "#3a2622", vis: [lineOff, E.sine(prog(t, 52.2, 53.5))] }));
    if (t < 54.4) clipRail(() => at(x, y, { s: 0.94, sx: 1 + 0.07 * J, sy: 1 - 0.09 * J, r: 0.06 * J - 0.05 + (t > 53.65 ? (t - 53.65) * 1.6 : 0) }, () => Rg.cassette(turn)));
    const ON = [54.219, 55.728, 57.307], OUT = [55.45, 57.0, 58.33], BURN = [58.33, 58.77, 59.234];
    clipRail(() => [0, 1, 2].sort((a, b) => within(t, ON[a], OUT[a] + 0.4) - within(t, ON[b], OUT[b] + 0.4)).forEach((i) => {
      if (t < ON[i]) return; const g = 1 - E.io(prog(t, OUT[i], OUT[i] + 0.45)), w = 0.05 * Math.sin(t * 2.6 + i * 1.9) + 0.05 * thump(t, 5) * (i % 2 ? 1 : -1), s = lerp(1.0, 1.86, g) * E.el(prog(t, ON[i], ON[i] + 0.6)), bn = E.sine(prog(t, BURN[i], BURN[i] + 1.25)), pin = clamp(((PX[i] - 1062) / 748 - lineOff) * 9); if (pin <= 0) return;
      const px = lerp(PX[i], 1262, g), py = lerp(lineY(PX[i]) + 118, 300, g) - 46 * Math.sin(g * Math.PI), r = lerp(w, 0.05 * (i - 1) + 0.02 * Math.sin(t * 3), g) - (1 - prog(t, ON[i], ON[i] + 0.25)) * 0.5;
      at(px, py - 118 * s, { r }, () => at(0, 118 * s, { s }, () => { if (bn < 0.86) Rg.photo(i, bn); if (g < 0.5) at(0, -134, { s: pin }, () => at(0, 134, {}, () => { const pg = S("peg", () => poly([[-10, -134], [10, -134], [11, -92], [-11, -92]])); fill(pg, C.ember, { slip: 0.3, o: [0, 1] }); ink(pg, { w: 6 }); })); }));
    }));
  }

  /* ---------- 60-64  signs ---------- */
  const SG = [[60.186, 128, -1, 0], [60.72, 236, 1, 1], [61.231, 344, -1, 2], [61.742, 452, 1, 3]];
  function scSigns(t) {
    if (!within(t, 59.7, 63.9)) return; const X = 1256, up = kf(t, [[59.75, 720], [60.1, 0, "out"], [63.1, 0], [63.7, 760, "in"]]), J = kick(t, SG.map((s) => s[0]), 9, 26);
    clipRail(() => at(X, rail(X) + up, { r: 0.015 * J }, () => { const p = S("pole", () => poly([[-13, 6], [-11, -628], [12, -630], [14, 6]])); ink(p, { w: 18, col: C.bone }); shape(p, { f: C.ink, slip: 0, w: 6, o: [0, 1], fo: [0, 0.01], loose: 0 }); ink(line(-4, -10, -3, -610), { w: 3.5, col: C.bone }); }));
    SG.forEach(([b, y, d, k]) => { if (t < b) return; const go = 62.4 + k * 0.17, f = t > go ? E.in(prog(t, go, go + 0.62)) : 0, wind = t > go - 0.2 && t < go + 0.1 ? Math.sin(prog(t, go - 0.2, go + 0.1) * Math.PI) * -30 : 0; if (f >= 1) return; const g = E.el(prog(t, b, b + 0.55)); at(X + d * (54 + wind + f * 1500), y + up * 0.2, { s: 0.98, sx: d * g, sy: 1, r: d * (0.06 * (k % 2 ? -1 : 1)) + 0.3 * kick(t, [b], 6, 17) }, () => Rg.board(k)); if (f > 0) for (let i = 0; i < 3; i++) ink(line(X + d * (f * 1500 - 120 - i * 20), y - 24 + i * 24, X + d * (f * 1500 - 330 + i * 30), y - 24 + i * 24), { w: 8, seed: i, col: i % 2 ? C.bone : C.ink }); burst(X + d * 40, y, t, b, 9, 30, 90, 26, C.ink, 7, 0.3); });
  }

  /* ---------- 62.5-74.7  night over the whole wall ---------- */
  const brush = S("brush", () => { const a = [], rows = [62, 200, 334, 468, 590], L = [1104, 1100, 1104, 1100, 1110], R = [1772, 1776, 1772, 1776, 1772]; rows.forEach((y, i) => { const f = i % 2 === 0, x0 = f ? L[i] : R[i], x1 = f ? R[i] : L[i]; for (let j = 0; j <= 4; j++) a.push([lerp(x0, x1, j / 4), y + Math.sin(j * 1.6 + i) * 9]); }); return sp(a, false, 14); });
  const PAINT = [62.5, 64.35], WASH = [72.2, 74.7]; let nightCv = null;
  function night(t) {
    if (!within(t, PAINT[0], WASH[1] + 0.02)) return;
    const main = G.ctx; if (!nightCv) { nightCv = document.createElement("canvas"); nightCv.width = 1920; nightCv.height = 1080; }
    const c = nightCv.getContext("2d"); c.clearRect(0, 0, 1920, 1080); c.save(); c.beginPath(); c.moveTo(1088, 0); c.lineTo(1793, 0); c.lineTo(1793, 660); c.lineTo(1330, 662); c.lineTo(1210, 640); c.lineTo(1088, 596); c.closePath(); c.clip();
    const r = E.sine(prog(t, ...PAINT)), u = E.sine(prog(t, ...WASH)), L = brush.len, N = 42; c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < N; i++) {
      const o = (i / (N - 1) - 0.5) * 182 + noise(i, 3) * 3, edge = Math.abs(i / (N - 1) - 0.5) * 2, a = clamp(u + (u > 0 ? hash(i) * 0.035 : 0)) * L, b = clamp(r - (r < 1 ? hash(i + 9) * 0.03 : 0)) * L; if (b <= a) continue;
      c.strokeStyle = hash(i + 40) > 0.76 ? "#36407f" : hash(i + 40) < 0.3 ? C.indigoD : C.indigo; c.lineWidth = 7.5 + 3.2 * hash(i + 2); c.beginPath(); let on = false;
      for (let k = 0; k < brush.s.length; k++) { const sL = brush.s[k]; if (sL < a || sL > b || (edge > 0.86 && noise(sL / 60, i + 5) > 0.35)) { on = false; continue; } const x = brush.p[k * 2] + noise(sL / 130, i) * 2.5 + (hash(i + 70) - 0.5) * 46, y = brush.p[k * 2 + 1] + o + noise(sL / 90, i + 30) * 2; if (on) c.lineTo(x, y); else { c.moveTo(x, y); on = true; } }
      c.stroke();
    }
    c.restore(); main.save(); main.globalAlpha = 0.93; main.drawImage(nightCv, 0, 0); main.restore();
  }
  const VP = [1262, 372], proj = (z, x = 0) => [VP[0] + x / z, VP[1] + 250 / z];
  function scNight(t) {
    if (!within(t, 62.4, 75.6)) return; night(t);
    const land = E.io(prog(t, 64.2, 64.9)), gone = E.io(prog(t, 72.0, 72.9));
    if (land > gone) clipWall(() => clipRail(() => {
      const hl = sp([[1070, 398, 1], [1130, 376], [1190, 384], [1262, 372], [1350, 380], [1440, 346], [1560, 372], [1690, 338], [1800, 362, 1], [1800, 700, 1], [1070, 700, 1]], true); reveal(land, gone, () => { fill(hl, C.ink, { o: [0, 1], slip: 0 }); hatch(hl, { col: C.indigo, cov: 1, gap: 17, w: 4, a: 0.12, o: [0.2, 1] }); ink(sp([[1070, 398], [1130, 376], [1190, 384], [1262, 372], [1350, 380], [1440, 346], [1560, 372], [1690, 338], [1800, 362]]), { w: 6, col: C.bone }); });
      if (land > 0.6 && gone < 0.3) { const sp0 = (t - 64) * 1.5 * kf(t, [[64, 1], [70, 0.9]]); for (let i = 0; i < 15; i++) { const z = 0.86 + ((i * 0.42 + sp0) % 6.3) ; const a = proj(z, -150), b = proj(z, 150); ink(line(a[0], a[1], b[0], b[1]), { w: Math.max(2, 17 / z), col: C.bone, taper: 0, seed: i }); } for (const s of [-1, 1]) { const a = proj(0.8, s * 105), b = proj(9, s * 105); ink(line(a[0], a[1], b[0], b[1]), { w: 11, col: C.bone, taper: 0.9, seed: s + 3 }); } }
    }, 2), 1790);
    /* stars that stay a while */
    for (let i = 0; i < 22; i++) { const onW = i < 13, x = onW ? 1115 + hash(i * 3) * 640 : 30 + hash(i * 3) * 930, y = 34 + hash(i * 5 + 1) * (onW ? 285 : 330), g = pop(t, 63.785 + (i % 9) * 0.25, 71.8 + i * 0.09, 0.5); if (!g || (onW && Math.hypot(x - 1640, y - 132) < 125)) continue; at(x, y, { s: g * (0.7 + 0.45 * Math.sin(t * 3 + i * 2) ** 2) }, () => (onW ? Rg.spark(i % 3 ? 12 : 19) : Rg.star(i % 2 ? 17 : 24, i % 3 ? C.bone : C.mustard, 6))); }
    /* a moon that wanes a slice each beat */
    const mg = kf(t, [[63.9, 0], [64.273, 1, "back"]]); let wn = 0; for (let i = 0; i < 7; i++) wn += E.out(prog(t, B[127 + i], B[127 + i] + 0.18)) / 7; if (mg > 0 && wn < 0.985) at(1640, 132, { s: mg * (1 + 0.04 * thump(t)) , r: -0.2 }, () => Rg.moon(wn));
    /* the sky comes down on the big notes */
    [[63.785, 1740, 30, 1130, 330], [64.273, 900, -30, 180, 300], [64.691, 1500, -30, 1100, 210], [65.132, 760, -30, 60, 260], [65.643, 1780, 60, 1280, 330], [66.154, 1060, 20, 330, 360], [66.641, 1650, -30, 1090, 300], [67.175, 640, -20, -60, 300], [67.825, 1800, -10, 1120, 260], [67.95, 1000, -30, 240, 330], [68.336, 1420, -30, 1085, 150], [69.358, 860, -20, 120, 330]].forEach((q, i) => { const p = prog(t, q[0], q[0] + 0.72); if (p <= 0 || p >= 1) return; const go = () => { const x = lerp(q[1], q[3], p), y = lerp(q[2], q[4], p * p * 0.5 + p * 0.5), a = Math.atan2(q[4] - q[2], q[3] - q[1]), l = Math.min(1, p * 5) * (1 - 0.5 * p); for (let k = -1; k < 2; k++) { const nx = -Math.sin(a) * k * 13, ny = Math.cos(a) * k * 13, L = (k ? 150 : 270) * l, tr = line(x + nx - Math.cos(a) * 20, y + ny - Math.sin(a) * 20, x + nx - Math.cos(a) * L, y + ny - Math.sin(a) * L); ink(tr, { w: 15, seed: k + 2 }); ink(tr, { w: 7, col: k ? C.ember : C.bone, seed: k + 2 }); } at(x, y, { r: t * 9 }, () => Rg.star(36, i % 3 ? C.bone : C.mustard, 7)); }; q[1] > 1080 && q[3] > 1080 ? clipWall(go) : go(); });
    /* the last carriage, getting smaller */
    if (within(t, 65.05, 71.9)) { const z = 0.62 + 5.2 * Math.pow(prog(t, 65.13, 71.6), 1.25), q = proj(z), s = 1.06 / z, bob = 3 * Math.sin(t * 21) * s, inY = 420 * (1 - E.out(prog(t, 65.05, 65.6))), sm = prog(t, 65.4, 66.4) - E.io(prog(t, 70.8, 71.8));
      if (sm > 0) { const w = fnPath((u) => [q[0] + (60 + 190 * u) * Math.sin(u * 2.2) * Math.min(1, s * 1.5 + 0.25) + 20 * Math.cos(u * 34 - t * 5) * (0.4 + u * 1.5) * Math.min(1, s + 0.3), q[1] - 300 * s - u * 190 * Math.min(1, s + 0.4) + 20 * Math.sin(u * 34 - t * 5) * (0.4 + u) * Math.min(1, s + 0.3)], 200); clipWall(() => { ink(w, { w: 6.5, col: C.bone, vis: [0, sm], seed: 3 }); }); }
      clipWall(() => clipRail(() => at(q[0] + bob, q[1] + inY, { s }, () => Rg.train(thump(t, 5))))); }
  }

  /* ---------- 73-87  one lamp, then the line leaves ---------- */
  /* what the fire left: charred scraps and embers, sinking */
  function ash(t) { clipRail(() => { for (let i = 0; i < 26; i++) { const d = t - 74.2 - i * 0.3 - hash(i) * 0.25, y = -40 + d * (88 + 50 * hash(i + 3)); if (d < 0 || y > 760 || t > 84.4) continue; const x = 60 + ((i * 0.618) % 1) * 1660 + 46 * Math.sin(d * 1.7 + i); at(x, y, { s: (0.75 + 0.6 * hash(i * 5)) * (1 - prog(t, 83.4, 84.4)), r: d * (1.2 + hash(i)) + i, sy: 0.35 + 0.65 * Math.abs(Math.cos(d * 2.2 + i)) }, () => { const p = S("ash" + (i % 5), () => poly(Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * TAU, q = 13 + 19 * hash(j * 3 + (i % 5) * 11); return [Math.cos(a) * q * 1.25, Math.sin(a) * q]; }))); ink(p, { w: 15, col: i % 3 ? C.bone : C.ember, taper: 0 }); fill(p, i % 4 ? C.ink : C.ember, { slip: 0, o: [0, 1] }); ink(p, { w: 5 }); }); } }); }
  const LX = 1236, lampPath = () => S("lamp", () => { const y = rail(LX); return sp([[LX, y], [LX - 5, y - 160], [LX + 4, y - 330], [LX - 2, y - 470], [LX + 22, y - 540], [LX + 82, y - 562], [LX + 118, y - 536], [LX + 118, y - 506]]); });
  const leave = () => S("leave", () => sp([[1330, 560], [1290, 610], [1236, 560], [1180, 470], [1120, 430], [1040, 460], [990, 400], [930, 300], [820, 260], [660, 300], [470, 330], [300, 300], [200, 200], [120, 250], [150, 330], [70, 370], [-60, 340], [-200, 340]]));
  const lampOn = (t) => { if (t < 75.279 || t >= 82.988) return 0; for (const [a, b] of [[75.4, 75.5], [79.482, 79.6], [79.75, 79.82], [81.502, 81.7], [82.036, 82.1], [82.3, 82.62]]) if (within(t, a, b)) return 0; return 1; };
  function scLamp(t) {
    if (t < 73.4) return; const on = lampOn(t), hx = LX + 118, hy = rail(LX) - 506, off = E.io(prog(t, 83.9, 84.7));
    if (on) { /* light is just more pen strokes */
      clipRail(() => { const c = sp([[hx - 24, hy + 44, 1], [hx + 24, hy + 44, 1], [hx + 150, 700, 1], [hx - 215, 700, 1]], true, 20), fl = 0.5 + 0.5 * thump(t, 4); fill(c, C.mustard, { o: [0, 1], slip: 0, seed: 2 }); for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, x1 = lerp(hx - 205, hx + 142, u); ink(line(lerp(hx - 20, hx + 20, u), hy + 60 + 30 * hash(i + G.boil), lerp(hx, x1, 0.72 + 0.25 * hash(i * 3)), lerp(hy + 44, 680, 0.72 + 0.25 * hash(i * 3))), { w: 5 + 3 * fl, col: i % 3 ? C.bone : C.ember, seed: i }); } });
    }
    if (t < 84.75) clipRail(() => {
      if (t < 83.95) rope(lampPath(), { w: 13, vis: [0, E.io(prog(t, 73.5, 74.7))] });
      const g = pop(t, 74.6, 83.75, 0.6); if (g) at(hx, hy + (t > 83.3 ? 8 * Math.sin(t * 40) * prog(t, 83.3, 83.8) : 0), { s: g, r: 0.05 * Math.sin(t * 1.7) }, () => { const gl = S("glass", () => sp([[-26, 22, 1], [-20, 54], [0, 66], [20, 54], [26, 22, 1]], true)); fill(gl, on ? C.bone : C.indigoD, { o: [0, 1], slip: 0 }); ink(gl, { w: 8 }); const sh = S("shade", () => sp([[-54, 26, 1], [-36, -6], [-13, -22, 1], [13, -22, 1], [36, -6], [54, 26, 1], [0, 30]], true)); ink(sh, { w: 18, col: C.bone }); shape(sh, { f: C.ink, slip: 0, w: 8, o: [0, 1], fo: [0, 0.01] }); ink(sp([[-34, 10], [-20, -8], [-6, -12]]), { w: 5, col: C.bone }); });
      const bs = pop(t, 73.5, 83.8, 0.5); if (bs) at(LX, rail(LX), { s: bs }, () => { const b = S("lbase", () => poly([[-30, 6], [-24, -26], [-13, -34], [13, -34], [24, -26], [30, 6]])); ink(b, { w: 16, col: C.bone }); shape(b, { f: C.ink, slip: 0, w: 6, o: [0, 1], fo: [0, 0.01], loose: 0 }); });
      /* smoke where the light was */
      const sm = prog(t, 83.0, 83.6), su = E.io(prog(t, 83.8, 84.6)); if (sm > su) ink(fnPath((u) => [hx + 22 * Math.sin(u * 9 - t * 3) * (0.3 + u), hy - 30 - u * 120], 40), { w: 7, vis: [su, sm], seed: 6 });
    });
    if (t >= 83.95) { const p = E.io(prog(t, 83.95, 84.7)), run = prog(t, 84.4, 86.75); rope(p < 1 ? morph(lampPath(), S("lv0", () => { const a = []; for (let i = 0; i <= 150; i++) { const q = ptAt(leave(), 0.3 * i / 150); a.push(q[0], q[1]); } return finish(a, false); }), p, 170) : leave(), { w: lerp(13, 9, p), vis: p < 1 ? [0, 1] : [E.sine(run), clamp(0.3 + 0.9 * E.sine(prog(t, 84.7, 86.5)))] }); }
ash(t);
  }

  function gapEmbers(t) { if (!within(t, 63.5, 82.5)) return; for (let i = 0; i < 7; i++) { const per = 4.2 + hash(i) * 2, p = ((t + hash(i * 3) * 9) / per) % 1, g = clamp((t - 63.5) * 0.8) * clamp((82.5 - t) * 0.8) * Math.sin(p * Math.PI), x = 1000 + (hash(i * 7) - 0.5) * 150 + 16 * Math.sin(p * 9 + i); at(x, 740 + p * 360, { s: g * (0.8 + 0.5 * hash(i)), r: p * 5 + i }, () => { dot(0, 0, 14, 8, C.ink); dot(0, 0, 10, 5, i % 3 ? C.ember : C.bone); }); } }

  /* ---------- layers ---------- */
  function drawLayer(ctx, layer, time) {
    const t = Math.floor(time * 15 + 1e-4) / 15; /* movement on twos */
    G.ctx = ctx; G.k = 1; G.r = 1; G.u = 0; G.t = t; G.boil = Math.floor(time * 8 + 1e-4);
    ctx.clearRect(0, 0, 1920, 1080);
    if (layer === "front") { if (within(t, 33.2, 42.2)) vine(vineF(), prog(t, 33.2, 34.1), vinesOut(t), 12, 5, t); notes(t, "front"); sparks(t, "front"); gapEmbers(t); }
    else { scNight(t); rays(t); scBreak(t); notes(t, "back"); scLine(t); scPhone(t); scStorm(t); scQuestion(t); scMask(t); scPortrait(t); scFire(t); if (t < 50.35) sparks(t, "back"); scTower(t); scTape(t); if (t >= 50.35) sparks(t, "back"); scSigns(t); scLamp(t); }
    I.grain(ctx);
  }
  window.Story = { drawLayer };
})();
