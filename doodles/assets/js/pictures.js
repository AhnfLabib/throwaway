/* pictures.js: what gets drawn on the wall. Every function takes how far the drawing has got (a whole number of steps). */
(function () {
  const { TAU, C, lerp, hash, noise, stroke, side, sides, scrub, oval, blot, at, bare, hole } = window.Marker;
  const E = C.ember;

  /* ---- the line, and the knot in it. loops 0..4 ---- */
  function line(loops, part) {
    if (loops === 0) return stroke([[1070, 352], [1150, 330], [1240, 344], [1330, 296], [1440, 226], [1560, 196], [1680, 128], [1806, 104]], { w: 12, part, dry: 0.25, seed: 5 });
    stroke([[1070, 352], [1140, 332], [1205, 330], [1262, 292]], { w: 12, seed: 5 }); stroke([[1338, 262], [1440, 220], [1560, 196], [1680, 128], [1806, 104]], { w: 12, seed: 6 });
    stroke([[1248, 298], [1312, 318], [1372, 296], [1384, 236], [1336, 196], [1278, 212], [1266, 262], [1296, 288], [1350, 258]], { w: 12, seed: 7 });
    if (loops > 1) stroke([[1240, 330], [1222, 250], [1300, 196], [1384, 250], [1356, 350], [1268, 372], [1232, 288], [1318, 222]], { w: 11, seed: 8 });
    if (loops > 2) stroke([[1382, 208], [1290, 262], [1216, 350], [1290, 392], [1372, 318], [1330, 210], [1240, 214], [1250, 330], [1350, 340]], { w: 12, seed: 9 });
    if (loops > 3) stroke([[1218, 268], [1310, 300], [1398, 292], [1330, 350], [1262, 262], [1322, 186], [1346, 300], [1280, 396], [1240, 300], [1330, 262], [1376, 340], [1290, 330], [1270, 240], [1340, 276], [1300, 318]], { w: 13, seed: 10, dry: 0.15 });
  }
  function crack(n) {
    const z = (p, w, o) => stroke(p, { raw: true, w, wob: 1.5, dry: 0.35, ...o });
    z([[1300, 392], [1284, 436], [1306, 470], [1270, 528], [1282, 560], [1246, 612], [1256, 676]], 9, { flick: 1 });
    if (n > 1) z([[1330, 190], [1322, 146], [1352, 112], [1338, 66], [1366, 30], [1360, -8]], 9);
    if (n > 2) { z([[1306, 470], [1346, 496], [1352, 532], [1392, 556]], 6, { flick: 1 }); z([[1270, 528], [1222, 540], [1196, 578]], 6, { flick: 1 }); }
    if (n > 3) { z([[1352, 112], [1410, 96], [1436, 58], [1498, 40], [1520, -6]], 7); z([[1338, 66], [1290, 50], [1262, 12]], 5, { flick: 1 }); z([[1398, 296], [1440, 322], [1452, 368], [1500, 384]], 7, { flick: 1 }); }
  }

  /* ---- a telephone, sitting on the railing behind him ---- */
  function receiver(x, y, r) { at(x, y, r, 1, () => { stroke([[-92, 16], [-70, -14], [0, -30], [72, -16], [96, 12]], { w: 23, dry: 0.1, seed: 31 }); stroke([[-124, 22], [-98, 30], [-72, 26]], { w: 34, dry: 0.03, seed: 32 }); stroke([[74, 26], [100, 28], [126, 18]], { w: 33, dry: 0.03, seed: 33 }); }); }
  function curl(p, n, r) { const out = []; for (let i = 0; i <= n * 8; i++) { const u = i / (n * 8), k = u * (p.length - 1), j = Math.min(p.length - 2, Math.floor(k)), f = k - j, a = u * n * TAU; out.push([lerp(p[j][0], p[j + 1][0], f) + Math.cos(a) * r, lerp(p[j][1], p[j + 1][1], f) + Math.sin(a) * r * 0.8]); } stroke(out, { w: 6, dry: 0.15, seed: 35 }); }
  function phone(step, pose) {
    if (step > 1) scrub([[1226, 656], [1246, 590], [1276, 540], [1356, 534], [1388, 580], [1408, 646]], { col: E, a: -0.35, gap: 17, w: 17 });
    stroke([[1208, 664], [1224, 610], [1252, 560], [1270, 534], [1312, 528]], { w: 12, seed: 36 }); stroke([[1300, 532], [1362, 526], [1390, 574], [1410, 624], [1424, 660]], { w: 12, seed: 37 });
    if (step > 1) { side(1200, 662, 1430, 654, { w: 12 }); hole(oval(1314, 600, 54, 46, 0, 1)); stroke(oval(1314, 600, 55, 47), { w: 9, seed: 38 }); stroke(oval(1315, 601, 17, 14), { w: 6, seed: 39 }); for (let i = 0; i < 8; i++) { const a = 0.9 - i * 0.62; blot(1315 + Math.cos(a) * 37, 600 + Math.sin(a) * 31, 4.4); } }
    if (step > 2) {
      side(1272, 532, 1264, 502, { w: 11 }); side(1354, 526, 1364, 496, { w: 11 });
      if (pose < 3) { const up = pose === 1 ? [1304, 452, -0.13] : pose === 2 ? [1318, 456, 0.12] : [1312, 482, -0.03]; receiver(...up); curl([[1216, 640], [1168, 600], [1172, 540], [up[0] - 98, up[1] + 40]], 7, 11); }
      if (pose === 1) { side(1186, 452, 1150, 428, { w: 10 }); side(1194, 410, 1170, 372, { w: 10 }); side(1236, 384, 1226, 344, { w: 10 }); }
      if (pose === 2) { side(1430, 440, 1466, 410, { w: 10 }); side(1406, 398, 1430, 358, { w: 10 }); side(1360, 380, 1368, 336, { w: 10 }); }
      if (pose === 3) { receiver(1560, 128, -0.55); curl([[1216, 640], [1150, 520], [1160, 380], [1260, 270], [1380, 226], [1478, 206]], 17, 13); }
      if (pose === 4) { receiver(1500, 176, 0.5); curl([[1216, 640], [1140, 540], [1130, 420], [1190, 300], [1290, 200], [1400, 150]], 17, 13); }
    }
  }

  /* ---- the voice in the back of the mind ---- */
  function tangle(x0, x1, y, r, loops, seed, w) { const k = loops * 9; stroke(Array.from({ length: k + 1 }, (_, i) => { const u = i / k, a = u * loops * TAU, q = r * (0.72 + 0.6 * hash(seed + Math.floor(i / 9) * 7)); return [lerp(x0, x1, u) + Math.cos(a) * q * 1.25, y + 20 * noise(u * 5, seed) + Math.sin(a) * q * 0.86]; }), { w, dry: 0.22, seed }); }
  function cloud(n) {
    tangle(1190, 1330, 128, 54, 4, 51, 10); if (n > 1) tangle(1330, 1500, 108, 70, 5, 52, 11); if (n > 2) tangle(1490, 1690, 128, 56, 6, 53, 10);
    if (n > 3) { scrub([[1150, 160], [1220, 92], [1390, 50], [1590, 70], [1720, 130], [1620, 176], [1380, 186]], { a: -0.14, gap: 20, w: 15, dry: 0.45 }); tangle(1700, 1200, 134, 50, 12, 54, 11); }
  }
  function rain(k) { for (let i = 0; i < 26; i++) { const x = 1130 + hash(i * 3 + k * 71) * 330, y = 226 + hash(i * 7 + k * 31) * 330, l = 44 + 60 * hash(i + k); side(x, y, x - l * 0.34, y + l, { w: 6 + 4 * hash(i * 9), flick: 1, dry: 0.4, seed: i + k * 40 }); } }
  function bolt(k) { stroke(k ? [[1392, 196], [1336, 330], [1384, 344], [1296, 498], [1340, 508], [1262, 672]] : [[1216, 190], [1176, 296], [1214, 304], [1150, 440]], { raw: true, w: k ? 24 : 17, col: E, dry: 0.22, wob: 1.4 }); }

  /* ---- maybe ---- */
  const HOOK = [[1132, 236], [1138, 146], [1204, 72], [1308, 66], [1372, 138], [1354, 232], [1286, 300], [1246, 366], [1240, 440]];
  function question(n) {
    stroke(HOOK, { w: 25, dry: 0.28, seed: 61, part: n === 1 ? [0, 0.42] : n === 2 ? [0, 0.72] : null });
    if (n > 3) stroke([[1226, 520], [1252, 512], [1240, 540], [1262, 536]], { w: 30, col: E, dry: 0.08, seed: 62 });
    if (n > 4) stroke(HOOK.map(([x, y], i) => [x + 9 - i * 1.6, y + 7]), { w: 20, dry: 0.42, seed: 63, part: [0.1, 0.96] });
    if (n > 5) at(1612, 118, 0.16, 0.42, () => { stroke(HOOK.map(([x, y]) => [x - 1250, y - 270]), { w: 27, dry: 0.3, seed: 64 }); stroke([[-18, 250], [8, 244], [-4, 268]], { w: 34, seed: 65, dry: 0.1 }); });
  }

  /* ---- photographs taped to the wall ---- */
  function frame(w, h, n) { const x = w / 2, y = h / 2; side(-x, -y, x, -y + 5, { w: 11 }); side(x, -y + 3, x - 5, y, { w: 11 }); if (n > 1) { side(x, y - 2, -x + 3, y + 3, { w: 11 }); side(-x + 2, y, -x, -y, { w: 11 }); } if (n > 2) { const a = x - 19, b = -y + 21, c = y - 58; sides([[-a, b], [a, b + 3], [a - 3, c], [-a + 2, c + 3]], { w: 7, over: 7 }); } }
  function door(n) { /* a shut door, and later the light under it */
    at(1408, 182, -0.06, 1, () => {
      frame(262, 316, n);
      if (n > 3) { side(-46, 92, -44, -94, { w: 9 }); side(-46, -92, 44, -96, { w: 9 }); side(42, -96, 46, 94, { w: 9 }); side(-106, 95, 108, 91, { w: 7 }); }
      if (n > 4) { sides([[-28, -76], [26, -78], [27, -14], [-27, -12]], { w: 5, over: 5 }); sides([[-27, 8], [28, 6], [28, 76], [-28, 78]], { w: 5, over: 5 }); blot(34, 6, 7); scrub([[54, -112], [108, -110], [106, 86], [56, 88]], { a: 1.25, gap: 15, w: 6, dry: 0.4 }); }
      if (n > 5) stroke([[-40, 92], [38, 90]], { w: 15, col: E, dry: 0.1 });
    });
  }
  function scratch(n) {
    const zig = (x, y, w, h, k, a, o) => at(x, y, a, 1, () => stroke(Array.from({ length: k }, (_, i) => [(i % 2 ? 1 : -1) * w * (0.75 + 0.4 * hash(i * 3 + k)), -h + (2 * h * i) / (k - 1) + 14 * noise(i, k)]), { raw: true, ...o }));
    zig(1402, 118, 104, 46, 9, -0.35, { w: 15, seed: 71 }); if (n > 1) zig(1404, 196, 118, 62, 11, -0.28, { w: 17, seed: 72 }); if (n > 2) zig(1420, 160, 84, 104, 13, 0.4, { w: 15, seed: 73 }); if (n > 3) zig(1406, 176, 150, 92, 8, -0.5, { w: 27, seed: 74, col: E, dry: 0.3 });
  }
  function chair(n) {
    at(1236, 330, 0.07, 1, () => {
      frame(244, 296, n);
      if (n > 3) { side(-34, -72, -26, 58, { w: 9 }); side(14, -78, 18, 40, { w: 9 }); side(-36, -66, 16, -73, { w: 9 }); side(-32, -40, 16, -46, { w: 7 }); }
      if (n > 4) { sides([[-32, 0], [18, -8], [50, 8], [0, 18]], { w: 9, over: 5 }); side(0, 18, 2, 76, { w: 9 }); side(50, 9, 52, 62, { w: 8 }); }
      if (n > 5) { scrub([[6, 78], [60, 62], [96, 74], [40, 92]], { a: 0.1, gap: 10, w: 7 }); side(-98, 46, -36, 40, { w: 6 }); side(56, 32, 98, 28, { w: 6 }); }
    });
  }
  const emptyFrame = () => at(1236, 330, 0.07, 1, () => frame(244, 296, 3));

  /* ---- things growing up from behind the railing. [x at rail, x, y, kind, size] ---- */
  const BED = [[1236, 1204, 402, 0, 1.1], [1330, 1352, 318, 1, 1.0], [1196, 1124, 266, 2, 0.9], [1290, 1262, 168, 0, 1.25], [1470, 1462, 196, 1, 0.85], [1400, 1392, 74, 2, 1.1], [1246, 1146, 92, 1, 1.15], [1560, 1580, 124, 0, 1.0], [1350, 1296, 520, 2, 0.8], [1690, 1706, 92, 1, 1.05], [1352, 1330, 44, 3, 0.85], [1500, 1510, 42, 3, 1.0], [1640, 1650, 196, 3, 0.8]];
  function stalk(i, half, lean) { const [bx, x, y] = BED[i], X = x + lean * (660 - y) * 0.03, my = lerp(668, y, 0.5), mx = lerp(bx, x, 0.4) + (i % 2 ? 26 : -24); stroke([[bx, 676], [mx, my], [X, y]], { w: 9 + (i % 3) * 2, seed: 100 + i, part: half ? [0, 0.55] : null });
    if (!half) { const s = i % 2 ? 1 : -1, lx = lerp(bx, mx, 0.8), ly = lerp(672, my, 0.8); stroke([[lx, ly], [lx + s * 34, ly - 30], [lx + s * 66, ly - 26], [lx + s * 36, ly - 6], [lx + 4, ly + 6]], { w: 7, seed: 120 + i }); if (i % 3 === 0) stroke([[mx, my + 20], [mx - s * 26, my - 8], [mx - s * 52, my - 4]], { w: 8, seed: 130 + i, flick: 1 }); } }
  function bloom(i, lean) {
    const [, x, y, k, s] = BED[i]; at(x + lean * (660 - y) * 0.03, y, 0.25 * (hash(i + 4) * 2 - 1) + lean * 0.05, s, () => {
      if (k === 0) { for (let j = 0; j < 5; j++) { const a = j * 1.27 + 0.3 * hash(i + j) + i, d = 34; scrub(oval(Math.cos(a) * d, Math.sin(a) * d * 0.86, 27, 21, 0, 1, a), { col: E, a: a + 0.3, gap: 13, w: 14, dry: 0.3, seed: i * 9 + j }); } for (let j = 0; j < 4; j++) { const a = j * 1.6 + i + 0.4; stroke([[Math.cos(a - 0.5) * 26, Math.sin(a - 0.5) * 24], [Math.cos(a - 0.35) * 64, Math.sin(a - 0.35) * 54], [Math.cos(a + 0.35) * 66, Math.sin(a + 0.35) * 56], [Math.cos(a + 0.6) * 30, Math.sin(a + 0.6) * 26]], { w: 7, seed: i * 7 + j }); } blot(0, 2, 13); }
      if (k === 1) { for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU + 0.3 * hash(i * 5 + j), l = 50 + 18 * hash(i + j * 3); stroke([[Math.cos(a - 0.16) * 17, Math.sin(a - 0.16) * 17], [Math.cos(a - 0.17) * l, Math.sin(a - 0.17) * l], [Math.cos(a + 0.12) * l * 1.03, Math.sin(a + 0.12) * l * 1.03], [Math.cos(a + 0.2) * 19, Math.sin(a + 0.2) * 19]], { w: 6.5, seed: i * 11 + j }); } scrub(oval(0, 0, 14, 13, 0, 1), { gap: 7, w: 8, dry: 0.1 }); }
      if (k === 2) { for (let j = 0; j < 13; j++) { const a = (j / 13) * TAU + 0.35 * hash(i * 3 + j), l = 38 + 26 * hash(i * 2 + j * 5); side(Math.cos(a) * 9, Math.sin(a) * 9, Math.cos(a) * l, Math.sin(a) * l, { w: 7, flick: 1, over: 3, seed: i * 20 + j }); } blot(0, 0, 11, E); }
      if (k === 3) { stroke([[-4, 26], [-26, 4], [-16, -26], [4, -44], [22, -20], [22, 8], [2, 28]], { w: 9, seed: 150 + i }); stroke([[0, 22], [-4, -8], [6, -34]], { w: 7, seed: 151 + i }); stroke([[-20, 14], [-34, -6]], { w: 7, flick: 1, seed: 152 + i }); }
    });
  }

  /* ---- the church tower. swing: -1 left, 1 right, 0 no bell yet ---- */
  function tower(n, swing) {
    side(1214, 676, 1226, 246, { w: 13 }); if (n > 1) side(1392, 676, 1382, 240, { w: 13 });
    if (n > 2) side(1196, 250, 1412, 238, { w: 13 }); if (n > 3) { side(1204, 246, 1300, 18, { w: 13 }); side(1296, 24, 1408, 240, { w: 13 }); }
    if (n > 4) { side(1300, 34, 1298, -14, { w: 9 }); side(1284, 4, 1316, 2, { w: 8 }); scrub([[1312, 50], [1398, 230], [1330, 232]], { a: 1.18, gap: 17, w: 8, dry: 0.35 }); }
    if (n > 5) { stroke([[1248, 470], [1250, 350], [1268, 300], [1304, 282], [1340, 300], [1356, 350], [1358, 466]], { w: 11, seed: 81 }); side(1238, 472, 1372, 466, { w: 12 }); }
    if (n > 6) { for (const [x, y] of [[1240, 540], [1282, 566], [1236, 604], [1330, 520], [1256, 262]]) { side(x, y, x + 30, y - 2, { w: 6 }); side(x + 30, y - 2, x + 31, y + 14, { w: 6, over: 3 }); } stroke([[1316, 676], [1316, 610], [1336, 588], [1356, 608], [1358, 676]], { w: 9, seed: 82 }); scrub([[1366, 300], [1382, 300], [1388, 660], [1370, 660]], { a: -0.6, gap: 19, w: 7 }); }
    if (swing) at(1303, 312, -0.36 * swing, 0.84, () => { scrub([[-14, 24], [14, 24], [30, 88], [38, 116], [-38, 116], [-30, 88]], { col: E, a: 0.1, gap: 15, w: 16, dry: 0.25 }); side(0, 0, 0, 22, { w: 8, over: 2 }); stroke([[-44, 120], [-30, 84], [-22, 38], [-2, 20], [20, 36], [30, 82], [46, 118]], { w: 9, seed: 83 }); side(-48, 121, 50, 119, { w: 10, over: 4 }); blot(-swing * 12, 136, 9); });
    if (swing) { const s = swing, x = s > 0 ? 1440 : 1166; stroke([[x, 300], [x + s * 18, 352], [x + s * 2, 408]], { w: 9, seed: 84 }); }
  }

  /* ---- fire at the left edge of the wall and along its foot. size 1..4, pose picks the tongues ---- */
  function fire(size, pose) {
    const T = [[1100, 1], [1138, 0.72], [1186, 0.5], [1232, 0.62], [1280, 0.36], [1326, 0.42]], H = [0, 180, 240, 290, 350][size];
    T.slice(0, size + 2).forEach(([x, k], i) => { const h = H * k * (0.82 + 0.36 * hash(i * 3 + pose * 17)) + 24, w = 20 + h * 0.075, l = (hash(i + pose * 9) - 0.4) * 0.22 * h, y = 672;
      scrub([[x - w * 0.8, y], [x - w * 0.7, y - h * 0.4], [x + l * 0.8, y - h * 0.86], [x + w * 0.8, y - h * 0.36], [x + w, y]], { col: E, a: 1.2, gap: 18, w: 15, dry: 0.4, seed: i + pose * 5 });
      stroke([[x - w, y + 6], [x - w * 1.25, y - h * 0.3], [x - w * 0.3 + l * 0.4, y - h * 0.62], [x + l, y - h]], { w: 11, seed: 90 + i + pose * 7, flick: 1 }); stroke([[x + l + 5, y - h * 0.95], [x + w * 0.5 + l * 0.4, y - h * 0.6], [x + w * 1.3, y - h * 0.34], [x + w * 1.1, y + 6]], { w: 9, seed: 95 + i + pose * 7 }); });
  }

  /* ---- which way ---- */
  function signpost(n) {
    side(1322, 680, 1332, 92, { w: 15 }); if (n > 1) side(1344, 676, 1350, 96, { w: 10 });
    const arm = (x, y, d, r, fillIt) => at(x, y, r, 1, () => { if (fillIt) scrub([[-86, -30], [84, -32], [124, 2], [84, 32], [-86, 32]].map(([a, b]) => [a * d, b]), { col: E, a: 0.12, gap: 18, w: 18, dry: 0.35 }); side(-92 * d, -34, 86 * d, -36, { w: 11 }); side(84 * d, -36, 132 * d, 2, { w: 11 }); side(131 * d, 0, 86 * d, 36, { w: 11 }); side(88 * d, 36, -90 * d, 34, { w: 11 }); side(-91 * d, -34, -88 * d, 34, { w: 11 }); });
    if (n > 2) arm(1262, 168, -1, 0.05); if (n > 3) arm(1408, 268, 1, -0.07, true);
  }

  /* ---- night. rows of paint 1..4; the moon is wall left bare ---- */
  const ROW = [[[1086, 4], [1790, 6], [1786, 150], [1090, 162]], [[1090, 138], [1786, 130], [1784, 300], [1086, 312]], [[1086, 290], [1786, 280], [1786, 470], [1092, 478]], [[1088, 452], [1786, 446], [1786, 676], [1086, 672]]];
  function night(n) { for (let i = 0; i < n; i++) scrub(ROW[i], { col: C.indigo, a: i % 2 ? -0.05 : 0.04, gap: 26, w: 31, dry: 0.46, loose: 12, seed: 200 + i }); if (n) bare(() => { stroke(oval(1196, 126, 30, 28, 0, 2), { w: 62, dry: 0, seed: 210, wob: 0.6 }); }); }
  function stars(n) { bare(() => { const S = [[1340, 60], [1452, 150], [1574, 48], [1690, 128], [1290, 236], [1130, 262], [1412, 262], [1640, 214], [1748, 40], [1386, 96], [1520, 108], [1206, 330]]; S.slice(0, n * 4).forEach(([x, y], i) => { const r = 3 + 6 * hash(i * 3 + 1), a = hash(i) * 3; side(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, { w: 7 + 5 * hash(i + 9), over: 1, dry: 0.05 }); }); }); }
  function streaks() { bare(() => { side(1700, 40, 1500, 172, { w: 13, flick: 1, dry: 0.2 }); side(1470, 26, 1322, 128, { w: 11, flick: 1, dry: 0.2 }); side(1330, 190, 1180, 300, { w: 12, flick: 1, dry: 0.2 }); }); }
  const HILL = [[1080, 420], [1180, 392], [1300, 408], [1420, 372], [1560, 400], [1800, 366]];
  function land(n) { stroke(HILL, { w: 13, seed: 221 }); scrub([[1086, 436], [1300, 420], [1420, 390], [1786, 396], [1786, 676], [1086, 676]], { a: 0.03, gap: 24, w: 28, dry: 0.4, seed: 222 });
    if (n > 1) bare(() => { side(1286, 420, 1168, 684, { w: 11, dry: 0.15, over: 0 }); side(1300, 420, 1432, 684, { w: 11, dry: 0.15, over: 0 }); for (let i = 0; i < 8; i++) { const u = Math.pow((i + 1) / 8, 1.7), y = 424 + 246 * u, h = 7 + 128 * u; side(1294 - h, y, 1296 + h, y - 1, { w: 4 + 9 * u, dry: 0.2, over: 4 + 5 * u }); } }); }
  function train(k) { const [y, s] = [[640, 1.0], [566, 0.62], [506, 0.38], [466, 0.23], [444, 0.14], [430, 0.08]][k];
    at(1296, y, 0.012, s, () => { const w = s < 0.3 ? 24 : 13, b = [[-126, 4], [-130, -236], [-84, -282], [80, -286], [128, -240], [124, 2]];
      hole(b); scrub([[-126, -96], [124, -100], [124, 2], [-126, 4]], { col: E, a: 0.03, gap: 25, w: 26, dry: 0.35, loose: 8 }); scrub([[-126, -236], [-84, -282], [80, -286], [128, -240]], { a: 0.02, gap: 18, w: 19, dry: 0.3 });
      sides(b, { w, over: 12 }); side(-124, -104, 122, -108, { w }); side(-98, -214, 96, -218, { w: w * 0.8 }); if (s > 0.2) { side(-36, -214, -34, -106, { w: 11 }); side(38, -216, 40, 0, { w: 11 }); side(-34, -104, -36, 0, { w: 11 }); scrub([[-30, -210], [34, -212], [34, -112], [-30, -110]], { a: 1.2, gap: 17, w: 8, dry: 0.4 }); } side(-140, 14, 138, 10, { w: w * 1.5 }); if (s > 0.3) blot(92, -36, 13); }); }
  window.Pic = { BED, line, crack, phone, cloud, rain, bolt, question, door, scratch, chair, emptyFrame, stalk, bloom, tower, fire, signpost, night, stars, streaks, land, train };
})();
