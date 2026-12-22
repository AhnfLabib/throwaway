/* story.js: when. Everything changes on a strum (window.HITS); in between the wall holds still. */
(function () {
  const M = window.Marker, P = window.Pic, G = M.G, H = window.HITS, FPS = 30;
  const near = (t) => H.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)), F = {}, fr = (t) => (F[t] = F[t] == null ? Math.round(near(t) * FPS) : F[t]);
  const HF = H.map((t) => Math.round(t * FPS));
  let n = 0;
  const on = (t) => n >= fr(t), during = (a, b) => on(a) && !on(b);
  /* strokes go down in held steps `gap` frames apart, the last one landing on the strum: returns 0..k */
  const drawn = (t, k, gap = 4) => { let s = 0; for (let i = 1; i <= k; i++) if (n >= fr(t) - (k - i) * gap) s = i; return s; };
  const pick = (...a) => { let v = 0; for (const [t, x] of a) if (on(t)) v = x; return v; };
  const passed = (a, b) => HF.reduce((c, h) => c + (h >= fr(a) && h <= Math.min(n, fr(b)) ? 1 : 0), 0);

  function back() {
    /* a line, a knot, a crack: 3.98-9.41 */
    if (!on(9.41)) { const k = pick([4.59, 1], [5.11, 2], [5.6, 3], [6.15, 4]), s = drawn(3.98, 4, 5); if (s) P.line(k, k ? null : [0, [0, 0.26, 0.5, 0.78, 1][s]]); const c = pick([7.36, 1], [7.85, 2], [8.35, 3], [8.9, 4]); if (c) P.crack(c); }
    if (during(9.41, 11.83)) M.rubbed("knot", () => { P.line(4); P.crack(4); });
    /* the telephone: 10.26-14.38 */
    const ph = drawn(10.26, 3); if (ph && !on(14.38)) P.phone(ph, pick([10.77, 1], [11.29, 2], [11.83, 0], [12.33, 3], [13.37, 4]));
    if (during(14.38, 15.78)) M.rubbed("phone", () => P.phone(3, 4));
    /* the voice: 14.38-19.90 */
    if (during(14.38, 19.9)) { P.cloud(pick([14.38, 1], [14.89, 2], [15.43, 3], [16.3, 4])); if (on(16.83)) P.rain(pick([16.83, 0], [17.86, 1], [18.86, 2], [19.36, 3])); if (during(18.86, 19.36)) P.bolt(0); if (on(19.36)) P.bolt(1); }
    if (during(19.9, 23.95)) M.rubbed("cloud", () => P.cloud(4));
    /* maybe: 20.41-23.95 */
    if (!on(23.95)) { const q = on(22.35) ? 6 : on(21.84) ? 5 : on(21.31) ? 4 : drawn(20.41, 3); if (q) P.question(q); }
    if (during(23.95, 25.51)) M.rubbed("q", () => P.question(5));
    /* a photograph of a shut door, scratched out: 25.01-32.08 */
    if (!on(32.08)) { const d = on(27.46) ? 6 : Math.max(drawn(25.01, 3), on(24.51) ? (drawn(25.51, 2) ? 3 + drawn(25.51, 2) : 0) : 0); if (d) P.door(d); const s = pick([29.01, 1], [29.55, 2], [30.56, 3], [31.04, 4]); if (s) P.scratch(s); }
    if (during(32.08, 34.54)) M.rubbed("door", () => { P.door(5); P.scratch(4); });
    /* the guitar break: one flower a strum, 33.57-40.91 */
    if (!on(40.91)) { const T = [33.57, 34.08, 34.54, 35.07, 35.73, 36.22, 36.72, 37.23, 37.74, 38.23, 38.73, 39.24, 39.9], lean = pick([33, -1], [35.73, 1], [37.74, -1], [39.24, 1], [40.41, -1]); T.forEach((t, i) => { const s = drawn(t, 3); if (s) P.stalk(i, s < 2, lean); if (s > 2) P.bloom(i, lean); }); }
    if (during(40.91, 42.94)) M.rubbed("bed", () => P.BED.forEach((_, i) => { P.stalk(i, false, -1); P.bloom(i, -1); }), 0.6);
    /* the tower: drawn 41.41-42.40, bell from 42.94, gone in one cut at 47.86 */
    if (!on(47.86)) { const s = on(42.4) ? 7 : on(41.9) ? 5 : drawn(41.41, 2); const pre = !on(41.9) && drawn(41.9, 3) ? 2 + drawn(41.9, 3) : 0, pre2 = on(41.9) && !on(42.4) && drawn(42.4, 2) ? 5 + drawn(42.4, 2) : 0, b = passed(42.94, 47.39); const k = Math.max(s, pre, pre2); if (k) P.tower(k, b ? (b % 2 ? 1 : -1) : 0); }
    /* fire at the edge of the wall: 47.86-52.19 */
    if (during(47.86, 52.19)) P.fire(pick([47.86, 1], [48.92, 2], [49.95, 3], [50.64, 4], [51.69, 2]), passed(47.86, 51.69));
    if (during(52.19, 58.27)) M.rubbed("soot", () => P.fire(3, 5), 1.5);
    /* a photograph of an empty chair: 52.70-58.27 */
    { const c = on(53.72) ? 6 : on(53.2) ? 5 : Math.max(drawn(52.7, 3), on(52.7) && drawn(53.2, 2) ? 3 + drawn(53.2, 2) : 0); if (c && !on(56.73)) P.chair(c); if (during(56.73, 58.27)) { M.rubbed("chair", () => P.chair(6), 1.4); P.emptyFrame(); } if (during(58.27, 60.15)) M.rubbed("frame", P.emptyFrame); }
    /* night, and a train leaving it: 62.23-73.18 */
    if (on(62.23) && !on(73.18)) {
      P.night(pick([62.23, 1], [62.74, 2], [63.23, 3], [63.74, 4])); const s = pick([64.25, 1], [64.69, 2], [65.1, 3]); if (s) P.stars(s); if (on(65.1)) P.land(on(65.59) ? 2 : 1); if (during(67.8, 68.81)) P.streaks();
      if (on(66.1) && !on(71.51)) P.train(pick([66.1, 0], [67.13, 1], [67.8, 2], [69.8, 3], [70.49, 4], [71.02, 5]));
    }
    /* which way: 59.66-63.23, painted over */
    if (!on(63.23)) { const s = on(61.69) ? 4 : on(60.15) ? 3 : drawn(59.66, 2); if (s) { const c = G.ctx, cover = pick([62.23, 150], [62.74, 313]); c.save(); c.beginPath(); c.rect(1000, cover, 900, 1080); c.clip(); P.signpost(s); c.restore(); } }
    if (during(73.18, 75.24)) M.rubbed("night", () => { P.night(4); P.land(1); }, 0.5);
    /* the same knot, coming undone: 75.24-86.36 */
    if (!on(86.36)) { const s = drawn(75.24, 4); if (s && !on(75.24)) P.line(s); if (on(75.24)) { const k = pick([75.24, 4], [77.41, 3], [78.89, 2], [79.43, 1], [82, 0]); P.line(k, !k && on(82.96) ? [0.52, 1] : null); } }
  }
  /* bottom edge of the wall as seen: leaves at the left, then the railing */
  const WALL = [[1080, -5], [1792, -5], [1792, 640], [1304, 663], [1202, 669], [1194, 645], [1164, 624], [1136, 591], [1080, 588]];
  const last = new WeakMap();
  function drawLayer(ctx, layer, time) {
    n = Math.round(time * FPS); let i = -1; while (i + 1 < HF.length && HF[i + 1] <= n) i++;
    const since = i < 0 ? 0 : n - HF[i], v = (i + 1) * 3 + (since >= 12 ? 2 : since >= 6 ? 1 : 0); /* re-traced on the strum, settles, then rests */
    let lead = 0; for (let k = 0; k < 24; k++) if (HF[i + 1] - n === k) lead = k + 1;
    const key = layer + v + "_" + lead; if (last.get(ctx) === key) return; last.set(ctx, key);
    ctx.clearRect(0, 0, 1920, 1080); if (layer === "front") return; /* everything lives on the wall */
    G.ctx = ctx; G.v = v; ctx.save(); ctx.beginPath(); WALL.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.clip(); back(); ctx.restore();
  }
  window.Story = { drawLayer };
})();
