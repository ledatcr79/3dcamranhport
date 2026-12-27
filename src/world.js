/* ---------------- helpers ---------------- */
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const pad2 = n => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function pip(x, z, poly) { // point in polygon
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins;
  }
  return ins;
}
function distToLine(x, z, pts) { // distance from a point to a polyline
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L, 0, 1), ex = ax + dx * t - x, ez = az + dz * t - z;
    best = Math.min(best, Math.hypot(ex, ez));
  }
  return best;
}
function offsetLine(pts, d) { // shift a polyline sideways (d > 0 = to the right of travel)
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    return [p[0] + dz / L * d, p[1] - dx / L * d];
  });
}
/* (v162, ledat) wider port road: vehicles keep 3.3 m off the centre line between the gate and the wharf head (2.8 on Nguyễn Trọng Kỷ, at the gate and on the deck) */
function laneAt(x, z) {
  if (z > -6 || z < -905 || distToLine(x, z, SITE.portRoad) > 3) return 2.8;
  return 2.8 + .5 * Math.min(clamp((-6 - z) / 40, 0, 1), clamp((z + 905) / 25, 0, 1));
}
function laneLine(pts, sg = 1, dd = 0) {   // like offsetLine(pts, sg * 2.8) but with the lane offset of laneAt(); long legs get extra points (kept 22 m clear of the corners, so corner rounding is unchanged) so the offset can change along them
  const P = [];
  for (let i = 0; i < pts.length; i++) {
    if (i) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 15); for (let k = 1; k < n; k++) if (Math.min(k, n - k) / n * L >= 22) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    P.push(pts[i]);
  }
  return P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, d = sg * (dd || laneAt(p[0], p[1]));
    return [p[0] + dz / L * d, p[1] - dx / L * d];
  });
}
function lineLen(pts) { let L = 0; for (let i = 0; i < pts.length - 1; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return L; }
function roundCorners(pts, r, closed, steps = 8) { // replace each corner with a short curve (quadratic Bezier) so vehicles turn smoothly
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const B = pts[i], A = pts[(i - 1 + n) % n], C = pts[(i + 1) % n];
    if (!closed && (i === 0 || i === n - 1)) { out.push(B); continue; }
    const la = Math.hypot(A[0] - B[0], A[1] - B[1]), lc = Math.hypot(C[0] - B[0], C[1] - B[1]); if (la < .01 || lc < .01) continue;
    const d = Math.min(r, la * .45, lc * .45), p1 = [B[0] + (A[0] - B[0]) / la * d, B[1] + (A[1] - B[1]) / la * d], p2 = [B[0] + (C[0] - B[0]) / lc * d, B[1] + (C[1] - B[1]) / lc * d];
    for (let k = 0; k <= steps; k++) { const t = k / steps, u = 1 - t; out.push([u * u * p1[0] + 2 * u * t * B[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * B[1] + t * t * p2[1]]); }
  }
  return out;
}
/* (v114) smooth vehicle motion. smoothPath(): the route with every corner replaced by a fine curve (radius r).
   pose(d, wb): the vehicle's front axle runs on the path at d + wb/2 and its rear axle at d - wb/2; the body sits between them and points
   from the rear axle to the front one, so the heading turns continuously through a bend (the rear cuts the inside, as a real vehicle does).
   heading = atan2(dx, dz) in site coords (same convention as the trucks: group.rotation.y = -heading). bendSpeed(): a speed that keeps the
   sideways acceleration of the coming bend comfortable (~1.6 m/s²), used to slow down before corners instead of turning at full speed. */
function smoothPath(pts, r = 10, closed = false) {
  const P = r > 0 && pts.length > 2 ? roundCorners(pts, r, closed, 16) : pts.slice();
  const seg = []; let total = 0;
  const n = P.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1e-3) { seg.push([a, b, total, l]); total += l; } }
  const at = d => {
    if (closed) d = ((d % total) + total) % total;
    else if (d < 0) { const [a, b, , l] = seg[0]; return [a[0] + (b[0] - a[0]) / l * d, a[1] + (b[1] - a[1]) / l * d]; }
    else if (d > total) { const [a, b, , l] = seg[seg.length - 1]; const e = d - total; return [b[0] + (b[0] - a[0]) / l * e, b[1] + (b[1] - a[1]) / l * e]; }
    let lo = 0, hi = seg.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (seg[m][2] <= d) lo = m; else hi = m - 1; }
    const [a, b, s0, l] = seg[lo], u = Math.min(1, (d - s0) / l); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const dir = (d, h = 1) => { const p = at(d - h), q = at(d + h); return Math.atan2(q[0] - p[0], q[1] - p[1]); };
  const pose = (d, wb = 3) => { const f = at(d + wb / 2), b = at(d - wb / 2), dx = f[0] - b[0], dz = f[1] - b[1], l = Math.hypot(dx, dz) || 1;
    return { x: (f[0] + b[0]) / 2, z: (f[1] + b[1]) / 2, h: Math.atan2(dx, dz), fx: dx / l, fz: dz / l }; };
  const bendSpeed = (d, look = 24, vmax = 99) => { let worst = vmax;
    for (let s = 4; s <= look; s += 4) { const a = Math.abs(Math.atan2(Math.sin(dir(d + s, 2) - dir(d, 2)), Math.cos(dir(d + s, 2) - dir(d, 2))));
      if (a > .05) { const R = s / a, vc = Math.sqrt(1.6 * R), lead = Math.sqrt(vc * vc + 2 * 1.2 * Math.max(0, s - 6)); worst = Math.min(worst, lead); } }
    return worst; };
  return { pts: P, total, closed, at, dir, pose, bendSpeed };
}
function pointAt(pts, s) { // point + direction at distance s along a polyline
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az);
    if (s <= l || i === pts.length - 2) { const t = clamp(s / (l || 1), 0, 1); return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / (l || 1), dz: (bz - az) / (l || 1) }; }
    s -= l;
  }
}

/* ---------------- the site (world model, metres) ----------------
   Traced from the annotated Google Maps image of the port (1 px ≈ 1.1 m, north up),
   the 1/2000 land-use plan and the land-use-right map (Lô 01–05).
   Origin = port gate on Nguyễn Trọng Kỷ. x = east, z = north. */
const MPX = 1.1, GATE_PX = [851, 486];
const P = (px, py) => [(px - GATE_PX[0]) * MPX, (GATE_PX[1] - py) * MPX];
const PL = arr => arr.map(([a, b]) => P(a, b));
const SUN = (() => { const y = 200 * D2R, e = 40 * D2R; return [Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e)]; })();
const HAZE = hex("#cbd9df");

const SITE = {
  land: PL([[-1500, -1500], [3300, -1500], [3300, 745], [1545, 749], [1545, 982], [1250, 982], [1092, 985], [1086, 1146], [800, 1160], [792, 1210], [787, 1298],
    [1013, 1298], [1013, 1346], [624, 1346], [624, 1318], [767, 1318], [771, 1240], [776, 1168], [745, 1160], [700, 1142], [707, 1062],
    [605, 1040], [615, 955], [484, 946], [477, 928], [476, 740], [470, 708], [330, 702], [330, 915], [110, 915], [110, 692], [202, 692], [205, 594], [275, 425], [300, 300], [300, -1500]]),   // (v204, ảnh Google Map ledat) west of the Gas Phoenix strip is the bay
  office: PL([[672.7, 237.5], [709.2, 287.8], [705, 298], [665, 320], [640, 340], [615, 355], [600, 362], [593, 375], [572, 381], [553, 378], [535, 350], [537, 335], [560, 307], [590, 294], [640, 270], [655, 255]]),
  nhaKho: PL([[699, 479], [846, 492], [840, 730], [699, 724]]),
  dacinco: PL([[477, 740], [837, 740], [835, 918], [477, 928]]),
  hoaAn: PL([[482, 932], [834, 922], [827, 1017], [790, 1110], [762, 1150], [745, 1158], [700, 1140], [707, 1062], [605, 1040], [615, 955], [490, 945]]),
  khanhHung: PL([[857, 967], [1057, 958], [1067, 990], [1084, 1000], [1080, 1140], [800, 1156], [832, 1085]]),
  ttkt: PL([[740, 1118], [790, 1112], [788, 1150], [745, 1158]]),
  icd: PL([[868, 470], [1250, 470], [1250, 742], [868, 748]]),
  gravel: PL([[650, 470], [699, 479], [699, 724], [700, 738], [470, 708], [470, 700], [640, 700]]),
  wharfE: PL([[787, 1298], [1013, 1298], [1013, 1346], [787, 1346]]),
  wharfW: PL([[624, 1318], [787, 1318], [787, 1346], [624, 1346]]),
  ntk: PL([[470, 30], [560, 120], [655, 200], [760, 345], [838, 445], [851, 476], [851, 486]]),
  portRoad: PL([[851, 486], [853, 700], [852, 850], [848, 960], [835, 1020], [815, 1080], [795, 1140], [788, 1166], [783, 1210], [780, 1252], [778, 1298], [778, 1336]]),
  kiemNgu: PL([[853, 757], [1250, 731]]),
  depotRoad: PL([[848, 734], [700, 732], [470, 704], [330, 698], [252, 697]]),   // (v204) on to the Gas Phoenix gate
  kiemNguBase: PL([[1252, 725], [1545, 725], [1545, 945], [1252, 945]]),
  icdEast: PL([[1250, 690], [1545, 690], [1545, 725], [1250, 725]]),   // (v114) the ICD / tetrapod yard runs on along the base's north fence      // (v112) Chi cục Kiểm ngư Vùng IV, at the end of the branch road
  kiemNguQuay: PL([[1252, 945], [1545, 945], [1545, 982], [1252, 982]]),
  khYard: [[65, -530], [232, -530], [244, -545], [244, -697], [65, -697]],   // (v203, ảnh Google Map ledat) Bãi dăm gỗ Khánh Hưng
  thanhSang: [[62, -697], [258, -697], [258, -725], [62, -735]],             // Bãi đá Thanh Sang along the sea wall
  hnYard: [[-14, -697], [62, -697], [62, -735], [-14, -738]]                  // yard east of the Huỳnh Nghiêm conveyor pit
};
/* (v115) Khu Dăm Gỗ Đại Thắng (ảnh flycam 360, ledat): inside the Dacinco yard, entered by the depot road opposite the Kiểm Ngư IV road.
   Shared by world.js (walk grid) and damgo.js (render). Site coords (x east, z north, metres). */
/* (v127) Kho bãi Dacinco rebuilt from ledat's flycam photo: a fenced goods yard (thiết bị, hàng hóa, container), no woodchip heap.
   Long white-roofed warehouse along the port road with green lean-tos, containers along the back, a crawler crane in the middle,
   tarped goods, jumbo bags, cable reels and steel; trees along both roads. Rendered in dacinco.js, footprints here. */
const DAC = {
  wh: [-46, -20, -372, -312], whLean: [-20, -15.5], whAnnex: [-312, -300],
  fenceDepot: { z: -279.4, x0: -132, x1: -13, gate: [-46, -36] }, fencePort: { x: -13, z0: -279.4, z1: -420 },
  crane: [-78, -379, .5], cont: [[-50.0, -390, 1.5708, "#2f6fb8", 6.1, 1], [-52.7, -390, 1.5708, "#2f8f6a", 6.1, 2], [-55.4, -390, 1.5708, "#d8d8d0", 6.1, 2], [-58.1, -390, 1.5708, "#2f6fb8", 6.1, 1], [-60.8, -390, 1.5708, "#2f8f6a", 6.1, 2], [-63.5, -390, 1.5708, "#d8d8d0", 6.1, 2], [-66.2, -390, 1.5708, "#2f6fb8", 6.1, 1], [-68.9, -390, 1.5708, "#2f8f6a", 6.1, 2], [-71.6, -390, 1.5708, "#d8d8d0", 6.1, 2], [-74.3, -390, 1.5708, "#2f6fb8", 6.1, 1], [-77.0, -390, 1.5708, "#2f8f6a", 6.1, 2], [-86.0, -392, 1.5708, "#8a3b2a", 6.1, 1], [-88.7, -392, 1.5708, "#d8d8d0", 12.2, 1], [-91.4, -392, 1.5708, "#a8adb0", 6.1, 1], [-94.1, -392, 1.5708, "#2f6fb8", 12.2, 1], [-96.8, -392, 1.5708, "#2f8f6a", 6.1, 1], [-99.5, -392, 1.5708, "#9a5a2a", 12.2, 1], [-102.2, -392, 1.5708, "#c8382e", 6.1, 1], [-104.9, -392, 1.5708, "#2f6fb8", 12.2, 1], [-60, -298, 0, "#8a3b2a", 6.1, 1], [-67, -297, 0, "#9a5a2a", 6.1, 1], [-74, -299, 0.1, "#a8adb0", 6.1, 1], [-52, -312, 1.5708, "#6b4a3a", 6.1, 1], [-96, -305, 0, "#2f6fb8", 6.1, 1], [-103, -306, 0, "#2f6fb8", 6.1, 1], [-110, -305, 0, "#a8adb0", 6.1, 1], [-118, -306, 0, "#d8d8d0", 6.1, 1], [-88, -340, 0, "#8a3b2a", 6.1, 1], [-82, -332, 0.2, "#c8382e", 6.1, 1], [-58, -352, 0, "#2f8f6a", 6.1, 1], [-110, -338, 1.5708, "#a8adb0", 6.1, 1], [-114, -338, 1.5708, "#2f6fb8", 6.1, 1]],
  sheds: [[-122, -98, -372, -382, 0x2f8f6a], [-96, -86, -362, -370, 0xdfe3e0], [-64, -52, -366, -374, 0x2f8f6a]],
  trees: [], bags: [], reels: [], steel: []
};
for (let z = -288; z > -412; z -= 9) DAC.trees.push([-9.6, z]);
for (let x = -20; x > -130; x -= 13) if (x < -48 || x > -34) DAC.trees.push([x, -277.6 + (x % 2 ? .3 : 0)]);
DAC.trees.push([-118, -352], [-124, -346], [-121, -360], [-127, -366], [-114, -364]);   // clump next to the woodchip heap
{ const R = rng(1271); for (let k = 0; k < 26; k++) DAC.bags.push([-56 - R() * 50, -316 - R() * 34]);
  for (let k = 0; k < 9; k++) DAC.reels.push([-52 - R() * 20, -330 - R() * 25, R() * 3]);
  for (let k = 0; k < 7; k++) DAC.steel.push([-82 - R() * 24, -316 - R() * 20, R() * 3.14]); }
const DGT = {
  pile: [[-178, -288], [-262, -287], [-284, -298], [-291, -378], [-274, -434], [-168, -440], [-150, -424], [-150, -352], [-178, -346]],
  pileH: 13, pileBox: [-296, -146, -442, -284],
  spill: [[-182, -284], [-266, -283], [-289, -296], [-296, -380], [-278, -440], [-166, -446], [-133, -440], [-133, -348], [-182, -348]],
  heads: [[-212, -300, 0, 16, -170, -298], [-222, -322, 0, 17, -170, -310], [-208, -345, 0, 15.5, -170, -322]],   // conveyor head [x, z, -, heap peak, foot x, foot z]
  mill: [-170, -142, -332, -292],                                    // x0, x1, z south, z north (white bay north of it to the road, annex south)
  logs: [[-129.5, -344, 6]],   // (v131) moved off the truck lane between the mill and the trees
  tippers: [[-152, -372, 0], [-152, -402, 24]],                      // hinge x (heap end), z, phase
  trucks: [[-141, -386, Math.PI / 2, 0, 1], [-141, -416, Math.PI / 2, 2, 1], [-141, -432, Math.PI / 2, 3, 0]],
  bins: [], plant: [-312, -268], scrap: [-398, -330, -258, -300], eastSheds: [-112],
  timber: [[-145, -447, 8], [-125, -447, 4]], cont: [-110, -476, 6], crane: [-45, -462, -Math.PI / 2], sign: [-10.5, -284],
  trees: [[-127, -296], [-121, -302], [-127, -309], [-120, -316], [-127, -324], [-121, -331], [-127, -338], [-190, -280], [-205, -279.5], [-232, -278], [-248, -276.5]]
};
for (let z = -352; z > -442; z -= 8.5) DGT.bins.push([-123, z]);
/* (v112) Chi cục Kiểm ngư Vùng IV (ảnh flycam 360): layout in site coords, shared by world.js (walk/collision) and port.js (render).
   West wall on x 441 with the gate at the end of the branch road; low red-roofed halls, garden and football pitch by the gate,
   orange-roofed 2-3 storey blocks, the crimson-roofed 4-storey head office, parade square with the flag, a basin,
   and the concrete quay along the sea with a jetty where the white Kiểm Ngư ships lie. */
const KNB = (() => {
  const X0 = 441, X1 = 763, ZN = -263, ZS = -505, GZ = -271, DZ = -277, QZ = -545.6;   // (v114) north fence on the road's north edge: the ICD yard continues beyond it
  const bld = [   // [x0, x1, z0, z1, floors, roof, kind]   (v113: re-laid from the oblique flycam photo)
    [452, 500, -271.6, -264, 2, "o"], [506, 548, -271.6, -264, 1, "o"], [556, 606, -271.6, -264, 2, "o"], [614, 666, -271.6, -264, 1, "o"], [674, 722, -271.6, -264, 2, "o"],
    [472, 480, -345, -286, 1, "r", "hall"], [483.5, 491.5, -345, -286, 1, "r", "hall"], [552, 566, -345, -286, 2, "o"],
    [492, 560, -376, -362, 3, "o"], [546, 560, -430, -376, 3, "o"], [492, 560, -444, -430, 3, "o"], [572, 594, -380, -360, 2, "o"],
    [447, 482, -462, -402, 4, "r", "hq"], [606, 686, -398, -368, 1, "o", "garage"]
  ];
  const blocks = bld.map(b => [b[0] - .5, b[1] + .5, b[2] - .5, b[3] + .5]);
  blocks.push([440.5, 441.5, ZS, GZ - 5.6], [440.2, 441.8, GZ + 5.6, ZN], [441, X1, ZN - .5, ZN + .5], [X1 - .5, X1 + .5, QZ, ZN],
    [443, 449, -284, -278.5], [404, 438, -262, -232], [445, 740, -258, -229], [488, 492, -488, -484], [545, 595, -500, -470], [626, 654, -336, -308]);
  const trees = [];
  for (let x = 458; x < 735; x += 12) trees.push([x, DZ - 5.6]);
  for (let x = 446.5; x < 467; x += 6) for (let z = -289; z > -344; z -= 7.5) trees.push([x + ((z | 0) % 2 ? 1.5 : 0), z]);
  for (let x = 458; x < 488; x += 9) for (const z of [-364, -394]) trees.push([x, z]);
  for (let x = 452; x < 740; x += 14) trees.push([x, -357]);
  for (let x = 450; x < 532; x += 10) trees.push([x, -465]);
  for (let z = -300; z > -416; z -= 14) trees.push([752, z]);
  for (let x = 610; x < 690; x += 12) trees.push([x, -364]);
  return { X0, X1, ZN, ZS, GZ, DZ, QZ, bld, blocks, trees, pitch: [500, 545, -342, -288], square: [445, 535, -503, -468], basin: [545, 595, -500, -470], flag: [490, -486],
    court: [452, 489, -399, -360], garden: [443.5, 468, -346, -286], tetra: [[445, 740, -258, -229]], apron: [605, 763, -505, -420], dome: [640, -322, 13], jetty: [736, 748, -690, QZ], R2: -352, XE: 742 };
})();
// office front (the side on Nguyễn Trọng Kỷ) and its guarded gate
SITE.officeEdge = [SITE.office[0], SITE.office[1]];
const OFFICE_LEFT = 24.3;
const OFFICE_RIGHT = -36.5;   /* (v194, ảnh drone ledat) the right-hand fence (seen from the road) runs straight back ~6.5 m clear of the building: carport + potted plants between */
const PB = { a: -12, i: 137.5, w: 30, d: 43, pitch: 14.3, shift: 0, gate: -11, store: { a: .6, i: 120, w: 4, d: 7 }, sideDoor: 128, trees: [], old: { a0: -15, a1: -1, i0: 168, i1: 178 } };   // sân pickleball (office.js buildOfficeRear), office frame; nhà cổ phía sau
const FUEL_A0 = 62;   // (v57 street view) office fence → VP Dacinco → VP CMS → showroom dầu nhớt → trạm xăng dầu (fuel.js)
const OFFICE_SHIFT = 2;   /* (v65) the office side (office, Dacinco, CMS, showroom, fuel station, truck yard, Mãi Tín, shop row) set back 2 m, the road widened 2 m on that side too */
const ACROSS_SHIFT = 2;   /* (v64) everything across Nguyễn Trọng Kỷ from the office set back 2 m, the road widened 2 m on that side */
const SHOPS = { a0: 118, i0: 1.0, j0: -17.6 - ACROSS_SHIFT - OFFICE_SHIFT, rot: .0344, di: a => 1.0 - Math.sin(.0344) * (a - 118) };   // shop row fuel station → port gate (shops.js), follows the road edge
const TTKT_PARK = [[-161.5, -678], [-120, -678], [-120, -739.4], [-164.5, -721.4]];   // bãi đỗ xe nhựa đường cạnh Trung tâm khai thác (ttkt.js)   // showroom dầu nhớt + trạm xăng dầu: lot starts 50 m past the office lot edge (fuel.js)
(() => {
  const [a, b] = SITE.officeEdge, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  const u = [dx / L, dz / L], n = [-u[1], u[0]];         // n points into the lot (south-west)
  SITE.officeU = u; SITE.officeN = (n[0] < 0) ? n : [-n[0], -n[1]];
  SITE.officeRot = Math.atan2(u[1], u[0]);
  SITE.officeGate = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // (ảnh flycam 018) the lot's left side fence (seen from the road) runs straight in, 2 m beyond the left gate pillar: clip the lot at along = OFFICE_LEFT
  const al = p => (p[0] - SITE.officeGate[0]) * u[0] + (p[1] - SITE.officeGate[1]) * u[1], src = SITE.office, out = [];
  for (let k = 0; k < src.length; k++) {
    const p = src[k], q = src[(k + 1) % src.length], ap = al(p) - OFFICE_LEFT, aq = al(q) - OFFICE_LEFT;
    if (ap <= 0) out.push(p);
    if ((ap < 0) !== (aq < 0) && ap !== 0 && aq !== 0) { const t = ap / (ap - aq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  SITE.office = out;
  const mv = p => [p[0] + SITE.officeN[0] * OFFICE_SHIFT, p[1] + SITE.officeN[1] * OFFICE_SHIFT];   // the whole office frame moves back from the road
  SITE.office = SITE.office.map(mv); SITE.officeEdge = SITE.officeEdge.map(mv); SITE.officeGate = mv(SITE.officeGate);
  { const G = SITE.officeGate, at = (a, i) => [G[0] + u[0] * a + SITE.officeN[0] * i, G[1] + u[1] * a + SITE.officeN[1] * i], lo = p => [al(p), (p[0] - G[0]) * SITE.officeN[0] + (p[1] - G[1]) * SITE.officeN[1]];
    // (v194) straighten the right side: front corner and the two points that cut in towards the building
    SITE.office = SITE.office.map(p => { const [a, i] = lo(p); return (i < 70 && a < -20) ? at(OFFICE_RIGHT, i < 1 ? i : i < 40 ? 27 : 62) : p; });
    SITE.officeEdge = [at(OFFICE_RIGHT, lo(SITE.officeEdge[0])[1]), SITE.officeEdge[1]]; }
})();
/* guard checkpoints: a small booth on an island in the middle of the road, one barrier per lane (u = direction into the port) */
const GATE_LOT = { wall: [[-12.6, 3.4], [-11.5, 6.2], [-21.8, 30.6], [-56.4, 3.7]], h: 2.3 };   // (v126) wall round the empty lot by the gate (gatelot.js)
const PORT_GATE = { cols: [7.4, 1.0, -1.0, -7.4, -12.3] };
const CHECKPOINTS = [{ id: "gate", x: 0, z: 0, u: [0, -1] }];
const OFF = (along, inward) => [SITE.officeGate[0] + SITE.officeU[0] * along + SITE.officeN[0] * inward, SITE.officeGate[1] + SITE.officeU[1] * along + SITE.officeN[1] * inward];
/* Mãi Tín food plant frame (maitin.js): x along Nguyễn Trọng Kỷ from its junction with street3 away from the office, z inward (office side) */
const MT = (() => { const A = P(655, 200), B = P(560, 120), L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  let n = [-u[1], u[0]]; if (n[0] * SITE.officeN[0] + n[1] * SITE.officeN[1] < 0) n = [-n[0], -n[1]];
  const C = P(520, 250), cx = (C[0] - A[0]) * u[0] + (C[1] - A[1]) * u[1], cz = (C[0] - A[0]) * n[0] + (C[1] - A[1]) * n[1];
  const A2 = [A[0] + n[0] * OFFICE_SHIFT, A[1] + n[1] * OFFICE_SHIFT];
  return { A: A2, u, n, k: cx / cz, e: 5.2, FZ: 8, X1: 120, Z1: 78, S: (x, z) => [A2[0] + u[0] * x + n[0] * z, A2[1] + u[1] * x + n[1] * z] }; })();

function buildWorld() {
  const R = rng(7);
  const boxes = [], decals = [], trees = [], lines = [], areas = [], ponds = [], roads = [], piles = [], ships = [], walls = [];
  const box = (x0, x1, y0, y1, z0, z1, color, o = {}) => boxes.push({ x0, x1, y0, y1, z0, z1, color, ...o });
  // rotated box: centre, size along its own axes, rot = angle of its x-axis from east (counter-clockwise, north = +90°)
  const rbox = (cx, cz, w, d, y0, y1, rot, color, o = {}) => {
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)), hx = (w * c + d * s) / 2, hz = (w * s + d * c) / 2;
    boxes.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y0, y1, color, rot, cx, cz, w, d, ...o });
  };
  const wall = (a, b, h, color, t = .25, o = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1]; rbox((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(dx, dz), t, 0, h, Math.atan2(dz, dx), color, o); };
  const fenceAlong = (pts, gaps = [], h = 2.2, color = "#d6dade") => { // gaps: [[segIndex, from, to]] metres along that segment
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const g = gaps.filter(q => q[0] === i).sort((p, q) => p[1] - q[1]); let s = 0;
      for (const [, f, t] of g.concat([[i, L, L]])) { if (f > s + .2) wall([a[0] + u[0] * s, a[1] + u[1] * s], [a[0] + u[0] * f, a[1] + u[1] * f], h, color); s = t; }
    }
  };
  const stripe = (ax, az, bx, bz, w, color, dash) => decals.push({ ax, az, bx, bz, w, color, dash });
  const stripeLine = (pts, w, color, dash) => { let acc = 0; for (let i = 0; i < pts.length - 1; i++) { decals.push({ ax: pts[i][0], az: pts[i][1], bx: pts[i + 1][0], bz: pts[i + 1][1], w, color, dash, ph: acc }); acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); } };   // dashes run on across bends
  const area = (poly, color, layer = 1) => areas.push({ poly, color, layer });
  const road = (pts, w, color = "#8b8c88") => roads.push({ pts, w, color });

  // ---- ground: lots, ponds, roads
  area(SITE.gravel, "#a7a398");
  area(SITE.icd, "#aaa79f");
  area(SITE.office, "#b5b1a6", 2);
  area(SITE.nhaKho, "#acaaa2", 2);
  area(SITE.dacinco, "#aea288", 2);
  area(SITE.hoaAn, "#a2a19c", 2);
  area(TTKT_PARK, "#4a4b4d", 3);
  area(SITE.khanhHung, "#b2a386", 2);
  area(SITE.kiemNguBase, "#aaa597", 2); area(SITE.icdEast, "#aaa79f"); area(SITE.kiemNguQuay, "#8e9192", 2);
  area(SITE.wharfE, "#9f9c94", 2); area(SITE.wharfW, "#9f9c94", 2);
  // aquaculture ponds (water, not walkable)
  const pondGrid = (x0, y0, x1, y1, cols, rows, dike = 6) => {
    const w = (x1 - x0 - dike * (cols - 1)) / cols, h = (y1 - y0 - dike * (rows - 1)) / rows;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const a = x0 + c * (w + dike), b = y0 + r * (h + dike);
      ponds.push(PL([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]));
    }
  };
  pondGrid(478, 478, 640, 712, 2, 5, 9);
  pondGrid(872, 770, 1060, 946, 2, 4, 7);   // (v241) south bank pulled back to z -506: the Khánh Hưng strip + pond wall sit south of it
  pondGrid(1068, 770, 1240, 946, 2, 4, 7);
  pondGrid(1140, 140, 1460, 470, 3, 4, 10);
  pondGrid(1280, 560, 1560, 690, 3, 2, 10);
  /* (v162, ledat) mở rộng mặt đường: Nguyễn Trọng Kỷ 17.2 -> 18.8 m (sát mặt tiền, cột đèn); đường xuống cầu cảng 11 -> 13.6 m trên bờ, 12.8 m trên kè/cầu dẫn */
  const ntkWide = offsetLine(SITE.ntk.slice(0, -2), -7.95), ntkWide2 = offsetLine(SITE.ntk.slice(0, -2), 7.95);
  const PR_K = SITE.portRoad.findIndex(p => p[1] < -740), prLand = SITE.portRoad.slice(0, PR_K + 1), prSea = SITE.portRoad.slice(PR_K);
  road(SITE.ntk, 13); road(ntkWide, 3.1); road(ntkWide2, 3.1); road(prLand, 13.6); road(prSea, 12.8); road(SITE.kiemNgu, 8); { const q = pointAt(SITE.depotRoad, 6.6); road([[q.x, q.z]].concat(SITE.depotRoad.slice(1)), 8, "#b4ad9f"); }   // (v199, ledat) the beige access road to Khánh Hưng starts at the port road edge (it no longer paints a pale patch over the carriageway)
  const street1 = PL([[720, 290], [900, 262], [1100, 240]]), street2 = PL([[790, 410], [980, 420], [1150, 420]]), street3 = PL([[655, 200], [520, 250], [420, 280]]);
  road(street1, 7, "#9a9a94"); road(street2, 7, "#9a9a94"); road(street3, 7, "#9a9a94");
  const icdRoad = [[1.5, 23.5], [62, 23.5]]; road(icdRoad, 7, "#5c5b55");   /* (v135) gravel lead-in to the ICD gate next to the port gate */   // (v133) access road along the ICD north fence to its gate
  // road paint
  stripeLine(SITE.ntk.slice(0, -1), .15, "#e9ecef", [3, 4]);
  stripeLine(offsetLine(SITE.ntk.slice(0, -2), 9.0), .15, "#e9ecef"); stripeLine(offsetLine(SITE.ntk.slice(0, -2), -9.0), .15, "#e9ecef");   // (v162) edge lines out to the new kerb
  { const q0 = pointAt(SITE.ntk, 40), nl = [[q0.x, q0.z]].concat(SITE.ntk.slice(SITE.ntk.findIndex((p, i) => lineLen(SITE.ntk.slice(0, i + 1)) > 40), -2));
    stripeLine(offsetLine(nl, 4.6), .12, "#e9ecef", [3, 6]); stripeLine(offsetLine(nl, -4.6), .12, "#e9ecef", [3, 6]); }   // (v162) 2 làn mỗi chiều
  const pr = [[.1, -6]].concat(SITE.portRoad.slice(1));          // from just inside the gate all the way to the wharf
  stripeLine(pr, .15, "#e8c14a", [4, 5]);
  { const k = pr.findIndex(p => p[1] < -740), a = pr.slice(0, k + 1), b = pr.slice(k);   // (v162) edge lines at the new road edge
    for (const sg of [1, -1]) { stripeLine(offsetLine(a, 6.4 * sg), .15, "#e9ecef"); stripeLine(offsetLine(b, 6.0 * sg), .15, "#e9ecef"); } }
  for (const rd0 of [SITE.kiemNgu, SITE.depotRoad]) { const q0 = pointAt(rd0, 7), rd = [[q0.x, q0.z]].concat(rd0.slice(1)); stripeLine(rd, .12, "#e9ecef", [3, 4]); stripeLine(offsetLine(rd, 3.6), .12, "#e9ecef"); stripeLine(offsetLine(rd, -3.6), .12, "#e9ecef"); }

  // ---- office (Văn phòng làm việc) on Nguyễn Trọng Kỷ, fenced, in/out only through the guarded gate
  const rot = SITE.officeRot;
  // buildings are drawn in detail by office.js (from the 360° drone photos); here only their footprints, for walking
  const fp = (a, n, w, d) => { const c = OFF(a, n); rbox(c[0], c[1], w, d, 0, 3, rot, "#ccc", { hide: true }); };
  fp(-11.5, 40, 39, 18); fp(-.5, 30.5, 7.2, 4);          // main building (grey centre + right wing) + round glass stair tower
  fp(6.5, 41.5, 10, 21);                                 // white 4-storey left wing (louvres), runs back into the lot
  fp(0, 2.5, 10.6, 5);                                // gatehouse at the road (bảng hiệu Công ty CP Cảng Cam Ranh)
  // sân sau (office.js buildOfficeRear): banyan planters, carport posts lines, pickleball court sides, shed and house at the back
  { const ob = (a, i, w, d, h = 2) => { const c = OFF(a, i); rbox(c[0], c[1], w, d, 0, h, rot, "#ccc", { hide: true }); };
    ob(9.6, 29.9, 5.9, 1.3, 2.6); ob(13.5, 29.5, 2, 2, 2); ob(6.3, 28.1, 2.4, 1.6, 2); ob(14.4, 27.2, 3.8, 3.8, .6); ob(3, 29, 6, 3.8, .6); ob(-3.1, 24.5, 1.1, 2, .6); ob(-9.1, 25.7, 1.3, 1.3, 2.6);   /* (v248) biểu trưng Tết 2027 before the lobby + the mai and chrysanthemum pots on both sides */
    ob(-25, 52, 10, 6, 8); ob(-22.6, 56, 3.4, 2.4); ob(-10.5, 53, 19, 6.2, 8); ob(5, 52.5, 12, 6, 8); ob(2, 57, 4.8, 2.6); ob(5.4, 56, 1.8, 1.4);   /* (v73) mặt sau tòa nhà */
    ob(-17.6, 68.6, 4.6, 4.6); ob(-3.6, 68.6, 4.6, 4.6); ob(-32.6, 78.2, 7.4, 30.4, 3.5);   /* (v202) cụm sân sau dời 6.6 m sát tường rào */ ob(PB.a, PB.i - PB.d / 2, PB.w, .4); ob(PB.a, PB.i + PB.d / 2, PB.w, .4); ob(PB.a - PB.w / 2, PB.i, .4, PB.d); ob(PB.a + PB.w / 2, (PB.i - PB.d / 2 + PB.sideDoor - .7) / 2, .4, PB.sideDoor - .7 - (PB.i - PB.d / 2)); ob(PB.a + PB.w / 2, (PB.sideDoor + .7 + PB.i + PB.d / 2) / 2, .4, PB.i + PB.d / 2 - PB.sideDoor - .7); ob(PB.store.a, PB.store.i, PB.store.w, PB.store.d, 3); for (const [a, i, s] of PB.trees) ob(a, i, 2 * s, 2 * s, 6); ob(-30, 180, 14, 9); ob((PB.old.a0 + PB.old.a1) / 2, (PB.old.i0 + PB.old.i1) / 2, PB.old.a1 - PB.old.a0, PB.old.i1 - PB.old.i0, 8); ob(12, 156, 3, 4); ob(7.5, 173, 11, 22, 8); ob(-60, 106, 26, 36, 6); ob(-13, 104.3, 47, .3, 2.2); ob(39, 140, 18, 26, 6); ob(28.5, 136, 4, 32, 2.4); ob(-37, 148, 2.5, 2.5, 6); for (let r = 0; r < 6; r++) ob(-34 - r * 3.2, 168.2, 1.2, 39); ob(20.35, 133.6, 2.7, 12); ob(20.1, 114, 4, 2.8, 3); 
    for (const [a, i] of [[-17.6, 68.8], [-20.4, 69], [-4.6, 68.8], [-7.4, 68.8]]) ob(-16.6 - a, i, 1.9, 4.6); for (const a of [1.6, -1.6, -4.8, -11.2, -14.4, -17.6]) ob(-16.6 - a, 100.4, 1.9, 4.6); for (const a of [-0.8, -5.6, -10.4, -15.2]) ob(-16.6 - a, 94.2, 1.9, 4.6); for (const a of [1.6, -1.6, -8, -11.2, -14.4, -17.6]) ob(-16.6 - a, 88.0, 1.9, 4.6); ob(-28.1, 103.8, 16, .3); ob(-20.3, 99.2, .3, 9);   /* (v200, ảnh Google Map) nhà xe pin mặt trời 2 gian sát tường gara, mái xanh lùi ra sau */ ob(22.7, 118, 1, 126); }
  // car park (inside, west part of the lot)
  for (let k = 0; k < 5; k++) { const p = OFF(-34 + k * 3, 30); const q = OFF(-34 + k * 3, 36); stripe(p[0], p[1], q[0], q[1], .12, "#e9ecef"); }
  // fence: all round the lot, the only opening is the gate on the road side (12 m wide, booth on the right as you walk in)
  const L0 = Math.hypot(SITE.officeEdge[1][0] - SITE.officeEdge[0][0], SITE.officeEdge[1][1] - SITE.officeEdge[0][1]);
  fenceAlong(SITE.office.slice(1).concat([SITE.office[0]]), [], 1.6);                       // side and rear fence
  { const [a, b] = SITE.officeEdge; const m1 = OFF(-5.4, 0), m2 = OFF(19, 0);                 // front: cream base wall + white railings (drawn in office.js); gatehouse right of the gate
    wall(a, m1, .6, "#efe6cc", .3, { hide: true }); wall(m2, OFF(OFFICE_LEFT, 0), .6, "#efe6cc", .3, { hide: true }); }
  { const r = OFF(22.9, 3.5); rbox(r[0], r[1], 2.4, 4.1, 0, 1, rot, "#777", { hide: true }); for (const [a0, a1, i1] of [[-36.2, -31, 11], [-31, -27.5, 8], [-27.5, -24.4, 4]]) { const r2 = OFF((a0 + a1) / 2, i1 / 2); rbox(r2[0], r2[1], a1 - a0, i1, 0, 1, rot, "#777", { hide: true }); }   /* (v196) raised rockery garden in the front right corner */ const bb = OFF(20.9, 9.7); { const pb = OFF(22.6, 25.5); rbox(pb[0], pb[1], 3.2, 38, 0, .7, rot, "#777", { hide: true }); }   /* (v197) left planter */ const tt = OFF(23.4, .9); rbox(tt[0], tt[1], .9, .9, 0, 5, rot, "#777", { hide: true }); rbox(bb[0], bb[1], .4, 6.4, 0, 3.8, rot, "#888", { hide: true }); const fw = OFF(12.1, 44.5); rbox(fw[0], fw[1], 1.2, 7.6, 0, 4.4, rot, "#888", { hide: true }); const st = OFF(14.6, 27.2); rbox(st[0], st[1], 3.4, 3.4, 0, .5, rot, "#777", { hide: true }); }   // rockery + media board by the left fence, 35-year wall, tree bed
  for (const s of [5.7, 18.3]) { const p = OFF(s, 0); rbox(p[0], p[1], 1.1, 1.1, 0, 3.6, rot, "#c98d82", { hide: true }); }   // round pink gate pillars
  // (v135, ledat) bỏ barie ở cổng bảo vệ văn phòng
  // (v130) ledat: bỏ 2 vạch trắng làn đi bộ trên sân
  /* (v196) the two trees behind the front wall gave way to the corner garden */

  // ---- port gate (Cổng cảng) across the road, right on Nguyễn Trọng Kỷ
  // (ảnh cổng cảng) drawn in detail by port.js: blue steel canopy on blue columns, LED banner, island booth, long guardhouse on the west
  box(-17.4, -12.8, 0, 3.4, -8, 3.2, "#eef0f0", { hide: true });                  // guardhouse (west side, along the road)
  for (const px of PORT_GATE.cols) for (const pz of [-4.2, 4.2]) box(px - .25, px + .25, 0, 7.6, pz - .25, pz + .25, "#2c5fa8", { hide: true });
  // port fence: along the north edge of the warehouse lot to the gate, and along the east side of the road
  fenceAlong([P(699, 724), P(699, 479), [-11.8, 3.5]], [], 2.3, "#3d74b8");
  fenceAlong([[18.6, 3.5], [18.6, P(866, 745)[1]]], [[0, 0, 10]], 2.3, "#3d74b8");   // (v160) first 10 m: light-blue spear railing in front of the Bia hơi (icd.js)
  rbox(18.6, -1.5, .3, 10, 0, 2.3, 0, "#9fb8cf", { hide: true });
  for (let z = -26; z > -282; z -= 11) if (!(z < -76 && z > -124) && !(z < -180 && z > -246)) trees.push([17.4, z]);
  for (let z = -318; z > -518; z -= 11) trees.push([15.3, z]);   // same row along the next fence stretch (x 16.5)   // green trees along the inside of the east wall   // widened to the ICD edge: the dirt strip and the auto/motorbike lanes are inside
  fenceAlong([P(866, 770), P(866, 960)], [], 2.3, "#3b5148");
  // (v126) white wall with barbed wire round the empty lot next to the gate (drawn by gatelot.js): collision only
  fenceAlong(GATE_LOT.wall, [], 2.3, "#eeeeea"); boxes.slice(-3).forEach(b => b.hide = true);
  stripe(-11.2, 8, -11.2, -8, .15, "#e9ecef"); stripe(-9.4, 8, -9.4, -8, .15, "#e9ecef");      // pedestrian lane along the west side of the gate
  box(-7.0, 14.0, 0, 1, -.5, .5, "#eee", { hide: true });   // people and motorbikes do not walk through the barrier lanes: they use the side lanes without a barrier (west footpath, east LÀN XE MÁY)
  // guard booths between the two barriers: at the port gate and on the road into the wharf area
  for (const c of CHECKPOINTS) {
    const r = Math.atan2(c.u[1], c.u[0]), at = (al, side) => [c.x + c.u[0] * al + c.u[1] * side, c.z + c.u[1] * al - c.u[0] * side];
    rbox(c.x, c.z, 9, 2.8, 0, .2, r, "#d9d6cc", { hide: true });     // kerbed island (drawn by port.js)
    rbox(c.x, c.z, 3.2, 2.2, 0, 2.7, r, "#f1eee6", { hide: true });  // booth
    if (c.id !== "gate") for (const sd of [-1, 1]) { const a = at(-14, sd * 4.2), b = at(14, sd * 4.2); stripe(a[0], a[1], b[0], b[1], .15, "#e9ecef"); }
  }

  // ---- warehouses (Nhà kho) + weighbridge (trạm cân)
  const port = { halls: [], beams: [], blocks: [], trailers: [], tarps: [], gantries: [], sheds: [], tanks: [] };
  const whs = [{ x0: P(710, 0)[0], x1: P(820, 0)[0], z0: P(0, 577)[1], z1: P(0, 497)[1], h: 10, ridge: 4.5, spans: 3 },
               { x0: P(712, 0)[0], x1: P(820, 0)[0], z0: P(0, 670)[1], z1: P(0, 605)[1], h: 9.5, ridge: 4.5, spans: 2, vissai: true }];   /* (v65) south span = Tổng kho Xi măng The Vissai (vissai.js) */
  whs.forEach(wh => {
    box(wh.x0, wh.x1, 0, wh.h, wh.z0, wh.z1, "#c3ccd1", { shadow: "warehouse", hide: true });   // drawn by port.js (multi-span hall, mint roof with green stripes)
    port.halls.push(wh);
    const zm = (wh.z0 + wh.z1) / 2;
    for (const dz of [-24, 0, 24]) if (!(wh.vissai && dz === -24) && zm + dz - 4 > wh.z0 && zm + dz + 4 < wh.z1) box(wh.x1, wh.x1 + .25, 0, 7, zm + dz - 4, zm + dz + 4, "#3e4b54");
  });
  for (const [k, x, z, h] of k34Parked()) rbox(x, z, k === "mixer" ? 11 : k === "forklift" ? 7.4 : 9, 2.8, 0, 3.5, Math.PI / 2 - h, "#555", { hide: true });   // (v157) parked machines in front of K3, K4
  const tc = P(830, 680);
  { const v = whs[1], zc = v.z0 + (v.z1 - v.z0) / 4, x1 = v.x1;   // Vissai front (vissai.js): door leaves, parked trucks, bags and pallets
    for (const [a0, a1, z0, z1] of [[0, .7, -10, -4.7], [0, .7, 4.7, 10], [2, 19, -15.3, -12.7], [0, 9.5, 15.2, 17.8], [0, 4, 8.5, 15]]) box(x1 + a0, x1 + a1, 0, 3, zc + z0, zc + z1, "#555", { hide: true }); }
  // Trạm cân 1 is rendered in port.js buildWeighbridge(): plate x -11..-7.5 along z -222..-204, house x -18.5..-14.3; hidden footprints only
  box(-18.6, -14.2, 0, 3.5, -216.6, -209.4, "#eee", { hide: true }); box(-27, -22, 0, 4, -222, -200, "#eee", { hide: true }); box(-32, -27, 0, 4, -230, -205, "#eee", { hide: true });   // Trạm cân 2 truck on the scale
  box(12.9, 13.35, 0, 2.3, -223.1, -202.9, "#eee", { hide: true }); box(11.95, 12.05, 0, 1.7, -200.5, -198.7, "#eee", { hide: true });   // (v253) Trạm cân 2: screen fence, work sign

  // ---- Kho bãi Dacinco: sand and stone stockpiles, two sheds, precast blocks
  const pile = (px, py, r, h, color, sx = 1) => { const [x, z] = P(px, py); piles.push({ x, z, r: r * MPX, h, color, sx }); };
  // (v127) no woodchip heap in the Dacinco yard (ledat): goods yard footprints, drawn by dacinco.js
  { const D = DAC, hb = (x0, x1, z0, z1, h = 5) => box(Math.min(x0, x1), Math.max(x0, x1), 0, h, Math.min(z0, z1), Math.max(z0, z1), "#555", { hide: true });
    hb(D.wh[0], D.whLean[1], D.wh[2], D.whAnnex[1], 8);
    for (const [x, z, r, , L] of D.cont) rbox(x, z, L, 2.44, 0, 5, r, "#555", { hide: true });
    for (const s of D.sheds) hb(s[0], s[1], s[2], s[3], 3.5);
    hb(D.crane[0] - 3.5, D.crane[0] + 3.5, D.crane[1] - 3, D.crane[1] + 3, 4);
    for (const [x, z] of D.bags) hb(x - .6, x + .6, z - .6, z + .6, 1.2);
    for (const [x, z] of D.reels) hb(x - 1, x + 1, z - 1, z + 1, 2);
    for (const [x, z, r] of D.steel) rbox(x, z, 7, 2, 0, 1, r, "#555", { hide: true });
    const F = D.fenceDepot, G = D.fencePort;
    wall([F.x0, F.z], [F.gate[0], F.z], 2, "#2f6a4a", .1, { hide: true }); wall([F.gate[1], F.z], [F.x1, F.z], 2, "#2f6a4a", .1, { hide: true });
    wall([G.x, G.z0], [G.x, G.z1], 2, "#2f6a4a", .1, { hide: true });
    for (const t of D.trees) trees.push(t); }
  // (v115) Dăm Gỗ Đại Thắng: walk-grid footprints (rendered in damgo.js)
  { const D = DGT, hb = (x0, x1, z0, z1, h = 6) => box(x0, x1, 0, h, z0, z1, "#555", { hide: true });
    hb(-286, -180, -432, -292, 10); hb(-180, -154, -428, -350, 10); hb(-171, -141, -345, -280, 9); hb(-178, -171, -318, -300, 4);
    for (const [x, z] of D.tippers) hb(x, x + 19, z - 2.7, z + 2.7); for (const [x, z] of D.trucks) hb(x - 7, x + 7.8, z - 1.4, z + 1.4); for (const [x, z] of D.bins) hb(x - 1.3, x + 1.3, z - 3.1, z + 3.1);
    hb(-319, -289, -278, -264); hb(-112, -46, -290, -280.5); hb(-145, -115, -462, -447); hb(-110, -70, -478.5, -476); hb(-51, -39, -466, -458); hb(-14, -7, -284.6, -283.4, 4);
    hb(-352, -334, -274, -262); hb(-398, -334, -299.5, -293.5); hb(-139, -131, -321, -297);
    for (const t of D.trees) trees.push(t); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const [x, z] = P(500 + i * 9, 770 + j * 30); box(x, x + 4, 0, 1.2 + (i * j % 3) * .9, z - 6, z, "#b5b3ab"); }
  // ---- Bãi đá Hóa An: crushed stone piles
  pile(660, 985, 30, 9, "#9d9b95", 1.2); pile(760, 1000, 24, 8, "#a6a49e"); pile(748, 1098, 13, 5, "#97958f"); pile(560, 965, 14, 5, "#a19f99");
  pile(805, 962, 13, 4.5, "#6f6d68", 1.3); pile(640, 1028, 12, 3.6, "#7a7873", 1.5); pile(774, 1072, 11, 4, "#64625e"); pile(700, 950, 10, 3.4, "#85837e", 1.4); pile(590, 1005, 13, 3.8, "#6a6864", 1.3);   // (v83) đá dăm đen, đống thấp
  // ---- (v203, ảnh Google Map ledat) BÃI DĂM GỖ KHÁNH HƯNG: walled square yard, a huge woodchip pile fed by a stacker from the west wall,
  //      a long second pile along the east rock wall, green-roofed shed in the NE corner (stoneyard.js draws the machines)
  { const pileS = (x, z, r, h, color, sx = 1) => piles.push({ x, z, r, h, color, sx });
    area(SITE.khYard, "#b9b3a5", 3); area(SITE.thanhSang, "#8f8b84", 3); area(SITE.hnYard, "#a19d95", 3);
    pileS(119, -634, 56, 13, "#d9bd8e", .92); pileS(216, -618, 50, 11, "#d3b585", .45);
    const wl = (x0, x1, z0, z1) => box(x0, x1, 0, 2.4, z0, z1, "#b8b4aa");
    wl(65, 232, -530.4, -530); wl(243.6, 244, -697, -545); box(65, 130, 0, 1.1, -697.4, -697, "#b8b4aa"); box(152, 244, 0, 1.1, -697.4, -697, "#b8b4aa"); wl(65, 65.4, -592, -530); wl(65, 65.4, -697, -668);
    box(198, 232, 0, 9, -574, -546, "#555", { hide: true });   // shed footprint (drawn in stoneyard.js)
    // (v241) Trạm sạc Hóa An (trsac.js, island E-W at z -519.4) + Công ty Tiếp Vận Khánh Hưng strip: walk footprints
    box(36.8, 39.2, 0, 2, -522.6, -513, "#555", { hide: true }); box(32.9, 35.5, 0, 4, -524.4, -508.8, "#555", { hide: true }); box(29.6, 32.4, 0, 4, -525, -510, "#555", { hide: true }); box(39.3, 42.8, 0, 2, -511.2, -508.8, "#555", { hide: true });   // (v242) N-S island
    box(15, 234, 0, 2.3, -508.3, -507.7, "#555", { hide: true }); box(233.7, 234.3, 0, 2.3, -530, -508, "#555", { hide: true });   // pond wall
    box(64.8, 65.2, 0, 1.6, -521.6, -508.2, "#555", { hide: true }); box(65.3, 68.1, 0, 2.8, -530.3, -527.5, "#555", { hide: true }); box(50, 65, 0, 2, -531.5, -530.9, "#555", { hide: true });   // gate wall, booth, rubble wall
    box(70, 86, 0, 7, -518, -509.6, "#555", { hide: true }); box(86.8, 92.8, 0, 2.6, -523.6, -521.2, "#555", { hide: true }); box(112, 112.2, 0, 4, -521, -509, "#555", { hide: true }); box(90, 112, 0, 4, -509.3, -509.1, "#555", { hide: true });
    box(0, 23, 0, 3, -713, -699, "#555", { hide: true }); box(40, 50, 0, 3, -721, -709, "#555", { hide: true }); box(0, 12, 0, 4, -733, -725, "#555", { hide: true });   // parked trucks, screening plant
    // BÃI ĐÁ THANH SANG: stone heaps of many kinds (grey, brown, black) along the sea wall (ảnh 2)
    for (const [x, z, r, h, c, sx] of [[80, -713, 9, 5, "#6d6a64", 1.2], [99, -718, 9.5, 6, "#857a6a", 1], [118, -712, 8.5, 5.5, "#5c5b58", 1.1], [137, -718, 10, 6.5, "#8a8378", 1],
        [157, -711, 8, 5, "#77716a", 1.3], [175, -717, 9.5, 6, "#9a958c", 1], [194, -711, 8.5, 5.5, "#6a625a", 1.1], [212, -716, 8, 5, "#837c72", 1], [244, -707, 7, 4, "#8f8b84", 1.3]]) pileS(x, z, r, h, c, sx);
  }
  // ---- Trung tâm khai thác (operations centre) at the head of the causeway
  const tk = PL([[748, 1122], [776, 1138]]); box(-100.5, -81, 0, 10.4, -722.8, -700, "#ece7da", { hide: true }); box(-90, -81, 0, 10, -727, -722.8, "#ece7da", { hide: true }); box(-98, -86, 0, 3.4, -700, -690, "#ccc", { hide: true });   // Trung tâm khai thác: drawn by port.js (ảnh + video)
  // ---- (ảnh 360 flycam 0189/0197) east of the port road: precast concrete yard — long beams in rows under gantry cranes,
  //      stacks of blocks, a big blue-roofed factory, a blue open shed and parked semi-trailers
  const PR = rng(321);
  port.icd = icdLayout(box, rbox, port);
  tcbLayout(rbox);   // (v156) Tổ cầu bến row beside Trạm cân 3   // (v122) Khu ICD rebuilt from ledat's flycam photo (icd.js)
  box(352, 432, 0, 1.6, -78, -16, "#999", { hide: true });   // NE tetrapod field
  // (v111) góc đường Kiểm Ngư IV (port.js buildKiemNgu): white shed, green-roofed office + annex, pond huts, name board
  { const J = SITE.kiemNgu[0], E = SITE.kiemNgu[1], l = Math.hypot(E[0] - J[0], E[1] - J[1]), ux = (E[0] - J[0]) / l, uz = (E[1] - J[1]) / l;
    const kb = (s, o, w, d) => { const x = J[0] + ux * s - uz * o, z = J[1] + uz * s + ux * o; rbox(x, z, w, d, 0, 3, Math.atan2(uz, ux), "#555", { hide: true }); };
    box(23, 33, 0, 5, -272, -232, "#555", { hide: true });
    kb(69, 10, 13.4, 7.4); kb(79, 10.4, 6.4, 5.6); kb(34, -12.2, 5.4, 4); kb(112, -12, 4.8, 3.8); kb(119, -10.4, 2, 1.6); kb(196, -12.4, 3.6, 3.4);
    kb((22.5 + 60) / 2, 9.6, 37.5, .4); kb((86 + 437) / 2, 9.6, 351, .4); kb(20.7, 8.4, 2.8, 2.8); kb(18.5, 12, .3, 12); kb(18.2, -28, .4, 42); kb(16.9, -9.6, .4, 2.4); kb(19.7, -5.2, .6, .6); kb(18.5, 6.4, .5, 1.4); kb(18.5, -6.4, .6, 1); }   // (v205) ICD wall, outer Kiểm Ngư gate
  // (v112) Chi cục Kiểm ngư Vùng IV (port.js buildKiemNguBase): walls, buildings, flagpole, basin, ships' jetty
  for (const b of KNB.blocks) box(b[0], b[1], 0, 6, b[2], b[3], "#555", { hide: true });
  for (const t of KNB.trees) trees.push(t);
  for (let k = 0; k < 8; k++) { const [x, z] = P(716 + k * 10, 712); port.trailers.push({ x, z, h: 0 }); box(x - 1.3, x + 1.3, 0, 4, z, z + 17, "#ddd", { hide: true }); }
  // Dacinco: colourful tarps over scrap and goods (as in the flycam photos)
  const tarpCols = ["#2f6fc4", "#2f6fc4", "#3f8fd8", "#c8382e", "#2f8f4f", "#e0832f", "#e9e7df", "#6f8fa8"];
  for (let k = 0; k < 46; k++) { const [x, z] = P(760 + PR() * 44, 772 + PR() * 52), w2 = 3 + PR() * 5, d2 = 3 + PR() * 5, h2 = .8 + PR() * 1.8;
    port.tarps.push({ x, z, w: w2, d: d2, h: h2, r: PR() * .4, c: tarpCols[Math.floor(PR() * tarpCols.length)] }); box(x - w2 / 2, x + w2 / 2, 0, h2, z - d2 / 2, z + d2 / 2, "#ccc", { hide: true }); }
  // oil depot across the bay to the west (white tanks)
  // (v204, ảnh Google Map) kho Gas Phoenix + nhà máy nhựa đường (sw.js): footprints for walking
  for (const [x, z, r] of [[-629, -291, 5.8], [-629, -315, 5.8], [-629, -339, 5.8], [-597, -300, 8.2], [-597, -335, 8.2], [-610, -376, 10.5], [-610, -419, 10.5], [-741, -316, 10.5], [-741, -347, 10.5], [-552, -129, 4.2]]) box(x - r, x + r, 0, 12, z - r, z + r, "#555", { hide: true });
  box(-706, -670, 0, 6, -423, -344, "#555", { hide: true }); box(-688, -662, 0, 7, -300, -280, "#555", { hide: true }); box(-802, -757, 0, 11, -335, -270, "#555", { hide: true }); box(-812, -790, 0, 4, -246, -233, "#555", { hide: true });

  // ---- wharf: Bến 3 vạn (west) and Bến 5 vạn (east), ships alongside
  const wE = SITE.wharfE, wW = SITE.wharfW;
  const zS = wE[2][1], zNE = wE[0][1], zNW = wW[0][1], xW = wW[0][0], xE = wE[1][0], xMid = wE[0][0];
  // trạm rửa xe tự động (port.js buildGateExitAndWash): cabinets, truck, signs block walking
  box(8.6, 15.0, 0, 4, -102, -93.5, "#555", { hide: true }); box(14.8, 18.5, 0, 4, -111.9, -111.3, "#555", { hide: true });
  box(14.3, 15.1, 0, 2, -110, -102, "#555", { hide: true });
  // cầu cảng props (rendered in wharf.js buildWharf): walk-grid footprints only
  for (const [x0, x1, z0, z1] of [[109.5, 122.5, -939.5, -926.5], [80, 100, -934.5, -931.5], [90, 110, -907.5, -904.5], [30, 50, -906.5, -903.5],
    [60, 80, -904.5, -901.5], [-15, 5, -937.5, -934.5], [-205, -185, -931.5, -928.5], [-8, 0, -908.2, -905.8], 
    [32, 40, -916, -908], [6, 30, -914, -910], [50.7, 53.7, -933, -930], [43, 65, -940.7, -939.3], [-162, -154, -923.5, -917.5], [-112, -104, -944, -938], [-150.5, -140.5, -924.5, -916.5], [-140.5, -128, -922.5, -918.5], [-104.5, -95.5, -924, -917], [-117.5, -104.5, -922.5, -918.5], [-129.5, -119.5, -945, -937], [-141, -128.5, -943, -939],
    [19, 25, -933, -927], [67, 73, -933, -927], [77, 83, -900, -894], [-208, -202, -927, -921], [-65.5, -58.5, -898.5, -894.5], [-68, -57, -901, -899.5], [-68.2, -65.8, -896, -893.6], [-248, -245, -932, -929], [172.5, 175.5, -921, -918], [-178.2, -173.8, -941.7, -937.3]]) box(x0, x1, 0, 3, z0, z1, "#555", { hide: true });
  // Trung tâm khai thác surroundings (rendered in ttkt.js): car rows, canopy posts, annex, sheds
  for (const [x0, x1, z0, z1] of [[-127.6, -122.4, -737, -683], [-158, -128, -683.6, -678.4], [-148.5, -143.5, -714, -710], [-153.5, -146.5, -718.5, -713.5],
    [-100, -83.8, -745, -723.4], [-84.7, -82.1, -694.7, -691.3], [-148, -126, -675.5, -667.5], [-117, -107, -693.5, -686.5], [-159.5, -150.5, -663, -657]]) box(x0, x1, 0, 3, z0, z1, "#555", { hide: true });
  // high-mast lights
  /* (v170, ledat) bỏ trụ đèn giữa đường Bến 5 vạn (P(950, 1320)) */
  [P(680, 1330), P(840, 600), P(840, 840)].forEach(([x, z]) => {
    box(x - .3, x + .3, 0, 26, z - .3, z + .3, "#9aa5ad"); box(x - 1.4, x + 1.4, 26, 27, z - 1.4, z + 1.4, "#c7ced3");
  });

  // ---- trees: along Nguyễn Trọng Kỷ, the port road, and scattered in town
  const along = (pts, side, step, skip) => {
    const L = lineLen(pts);
    for (let s = step / 2; s < L; s += step) { const p = pointAt(pts, s); const t = [p.x + p.dz * side, p.z - p.dx * side]; if (!skip || !skip(t)) trees.push(t); }
  };
  const nearOfficeGate = t => Math.hypot(t[0] - OFF(12, 0)[0], t[1] - OFF(12, 0)[1]) < 16 || Math.hypot(t[0], t[1]) < 30;
  along(SITE.ntk.slice(0, -1), 9 + OFFICE_SHIFT, 30, nearOfficeGate); along(SITE.ntk.slice(0, -1), -9 - ACROSS_SHIFT, 30, nearOfficeGate);   // sparser roadside trees
  // port road: a single straight row of trees hugging the east fence (set where the fence is drawn), none beside the carriageway

  // ---- town: houses either side of the main road (kept off roads, the office, ponds and the port)
  const roadsAll = [[SITE.ntk, 13], [ntkWide, 3.1], [ntkWide2, 3.1], [prLand, 13.6], [prSea, 12.8], [street1, 7], [street2, 7], [street3, 7], [icdRoad, 7], [SITE.kiemNgu, 8], [SITE.depotRoad, 8]];
  const fuelLot = [OFF(OFFICE_LEFT + .3, -1.5), OFF(FUEL_A0 + 51, -1.5), OFF(FUEL_A0 + 51, 46), OFF(OFFICE_LEFT + .3, 46)];   // Dacinco, CMS, showroom + trạm xăng dầu (fuel.js)
  { const fb = (a, i, w, d, h = 3) => { const c = OFF(a, i); rbox(c[0], c[1], w, d, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]), "#ccc", { hide: true }); };
    fb(FUEL_A0 + 9, 3.4, 14, 6); for (const a of [65.4, 71.5, 78, 84.5, 90.6]) for (const i of [26.9, 40.1]) fb(a, i, .6, .6, 5.6); for (const a of [69.5, 75.5, 81.5, 87.5]) fb(a, 39.7, 1.2, .6, 5.6); fb(66.4, 28.7, 1.6, .6); fb(70.2, 27.7, 1.4, .8); fb(FUEL_A0 + 30, 16.5, 10, 1.8); fb(FUEL_A0 + 30, 20.2, 12.4, 4.4); fb(FUEL_A0 + 18, 18, 1, 1); fb(105.9, 11, 12.6, .9); fb(77.8, 8.3, 9, 2.5); fb(80, 24, 3, 2); fb(84.7, 23.4, 2.2, 1.4);
    fb(33, 11.5, 13.2, 11, 7); fb(53.7, 11.5, 10.2, 8.2); fb(53.2, 6.2, 5, 3.4); fb(60.3, 10.2, 4.8, 7.2); fb(53.7, 19, 11.2, 7.2, 7); fb(41, 15, .4, 30); fb(63.5, 15, .4, 30); fb(49.8, 3.5, 2.8, .7);   /* VP Dacinco + VP CMS (v57) */
    for (const [a0, a1] of [[24.9, 29.4], [33.4, 46], [51.5, 62.5], [64.5, 66.5], [76, 78]]) fb((a0 + a1) / 2, -.2, a1 - a0, .6); }
  const AI = ACROSS_SHIFT + OFFICE_SHIFT;   // across side in the (moved) office frame
  const pbYard = [OFF(-95, 78), OFF(-37, 78), OFF(-37, 100), OFF(55, 100), OFF(55, 200), OFF(-95, 200)];   // (v201) the yard behind the office (pickleball hall, warehouses from the 3D map): no town houses
  const haiQuanLot = [OFF(-70, -16.5 - AI), OFF(52, -16.5 - AI), OFF(52, -60 - AI), OFF(-70, -60 - AI)];   // Hải quan cửa khẩu Cảng Cam Ranh, across the road (fuel.js)
  { const fb = (a, i, w, d, h = 3) => { const c = OFF(a, i - AI); rbox(c[0], c[1], w, d, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]), "#ccc", { hide: true }); };
    fb(-35.5, -37, 37.5, 14.5, 14); fb(-52.2, -18.6, 35.6, .6); fb(-34.5, -28.6, 8, 2.8, 1); fb(-30.5, -18.9, 1.8, 1); fb(-24.3, -18.6, 7.6, .5); fb(-20, -18.6, 1, 1); fb(-11.8, -18.6, 1, 1); fb(-9.1, -20.8, 4.4, 4.4); fb(-5.6, -19.6, 1.8, 3);   /* (v91) Hải quan dời -20 */
    fb(-1, -34.6, 2.8, 12); fb(3.6, -37.6, 2.8, 12); fb(-2.5, -51.6, 2.8, 8); fb(13.7, -26.95, 17, 10.3);   /* bãi xe cẩu; (v99) cửa hàng Mỹ Hưng */
    fb(39, -33, 19.4, 12.6, 9); fb(39, -18.6, 22.4, .7); fb(28, -30.6, .6, 24); fb(29, -17, 1, 1); fb(40.5, -17, 1, 1); fb(48.5, -22.6, 1, 1); fb(31.6, -22.6, 2.6, .5); }   /* Cảng vụ Hàng hải Nha Trang (v57b) */
  const phoLot = [OFF(-126, -17.8), OFF(-70, -17.8), OFF(-70, -62), OFF(-125, -62)];   // (v207) Nguyễn Trãi corner: quán phở + VP Đại Thắng + neighbour shed (fuel.js)
  { const fb = (a, i, w, d, h = 3) => { const c = OFF(a, i); rbox(c[0], c[1], w, d, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]), "#ccc", { hide: true }); };
    fb(-78.8, -29.2, 10.4, .3); fb(-73.6, -25.7, .3, 7); fb(-84, -26.8, .3, 4.6); fb(-76.6, -27.9, 1.3, .6); fb(-80.7, -28.7, 1.6, .5); fb(-70.6, -22.6, .7, .7);   /* quán phở */
    fb(-101.8, -37.7, 11.2, 20.6, 4); fb(-110.8, -23.6, .3, 7.6); fb(-109.25, -27.25, 3.1, .3); fb(-114.9, -37.4, 14, 16, 6); fb(-110.1, -24.8, .6, 4); fb(-105.1, -24, 2, 4.6); fb(-101.4, -24.2, 1.7, 3.8); fb(-98.2, -24, 2, 4.6); }   /* (v211) VP Đại Thắng, tường trắng băng rôn + ghế đá, nhà xám bên cạnh */
  const truckLot = [OFF(-75, -1), OFF(-36.5, -1), OFF(-36.5, 42), OFF(-75, 42)];   // bãi xe đông lạnh / container bên phải VP Cảng (fuel.js)
  { const fb = (a, i, w, d, h = 3) => { const c = OFF(a, i); rbox(c[0], c[1], w, d, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]), "#ccc", { hide: true }); };
    fb(-55.75, 11.2, 37, 16.4, 4); fb(-55.75, 32, 37, 16.4, 4); }
  const mtLot = [MT.S(MT.k * MT.FZ + MT.e - 1, MT.FZ - 1.5), MT.S(MT.X1 + 2, MT.FZ - 1.5), MT.S(MT.X1 + 2, MT.Z1 + 2), MT.S(MT.k * MT.Z1 + MT.e - 1, MT.Z1 + 2)];   // Mãi Tín (maitin.js)
  { const fm = (x, z, w, d, h = 3) => { const c = MT.S(x, z); rbox(c[0], c[1], w, d, 0, h, Math.atan2(MT.u[1], MT.u[0]), "#ccc", { hide: true }); };
    fm(84, 51, 68, 42, 9); fm(92, 22, 24, 10, 8); fm(79.8, 20.5, 3.6, 3.6, 8); fm(27, MT.FZ + 2.6, 7.2, 5.2); fm(47.4, MT.FZ + .1, 12.8, .9); fm(29.9, MT.FZ, 1.2, 1.2); fm(41.1, MT.FZ, 1.2, 1.2);
    fm(15, MT.FZ + 2, 6, 1.6); fm(54.5, 28.5, 5, 3); fm(66, 23, 2.6, 9); fm(38.5, 22.6, 9, 1.4); fm(82, MT.FZ, 52, .6); fm(73, MT.FZ, 21, .6);
    for (let z = MT.FZ; z < MT.Z1; z += 4) fm(MT.k * (z + 2) + MT.e, z + 2, .8, 4.2); }
  const shopsLot = [OFF(112.5, -3), OFF(266, -8.5), OFF(266, 24), OFF(112.5, 32)];   // shop row (shops.js)
  { const fs = (a0, a1, z0, z1, h = 3) => { const a = (a0 + a1) / 2, c = OFF(a, SHOPS.di(a) + (z0 + z1) / 2); rbox(c[0], c[1], a1 - a0, z1 - z0, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]) - SHOPS.rot, "#ccc", { hide: true }); };
    for (let k = 0; k <= 20; k++) { const a = 137 - k, i = .2 + k * .515; fs(a - .6, a + .6, i - .6, i + .6); } fs(112.6, 116.9, -.1, .5); fs(112.6, 113.4, 0, 26); fs(136.6, 137.4, 0, 26); fs(113, 137, 25, 29); fs(118.7, 121.7, -.2, 9); fs(137, 140, -1.2, .4);
    fs(140, 191.2, 1, 11.2); fs(198.8, 222, 1, 12.6); fs(222.8, 262.5, 1, 10.2); }
  const acrossLot = [OFF(52, -16 - AI), OFF(290, -21 - AI), OFF(290, -46 - AI), OFF(52, -42 - AI)];   // across-road row (shops.js buildShopsAcross)
  { const fx = (a0, a1, z0, z1, h = 3) => { const a = (a0 + a1) / 2, c = OFF(a, SHOPS.j0 - Math.sin(SHOPS.rot) * (a - SHOPS.a0) + (z0 + z1) / 2); rbox(c[0], c[1], a1 - a0, z1 - z0, 0, h, Math.atan2(SITE.officeU[1], SITE.officeU[0]) - SHOPS.rot, "#ccc", { hide: true }); };
    fx(98, 110.5, -3.6, -.8); fx(104, 115, 1.2, 3.6); fx(120, 160, -22, 0, 6); fx(161, 207, -12, 0, 7); fx(237.5, 269.5, -12, 0, 6); fx(278, 282, -8, -4); }
  const blocked = (x, z, m) => roadsAll.some(([pts, w]) => distToLine(x, z, pts) < w / 2 + m) || pip(x, z, SITE.office) || pip(x, z, fuelLot) || pip(x, z, haiQuanLot) || pip(x, z, phoLot) || pip(x, z, pbYard) || pip(x, z, truckLot) || pip(x, z, mtLot) || pip(x, z, shopsLot) || pip(x, z, acrossLot) || ponds.some(p => pip(x, z, p))
    || pip(x, z, SITE.icd) || pip(x, z, SITE.nhaKho) || pip(x, z, SITE.gravel) || z < P(0, 470)[1] && x > P(470, 0)[0] || !pip(x, z, SITE.land) || distToLine(x, z, SITE.office.concat([SITE.office[0]])) < m + 2;
  const roofCols = ["#b0573f", "#c46b4c", "#9fa3a6", "#d9d4c7", "#7c8a93", "#a8634a", "#c9c3b4"];
  let n = 0;
  for (let i = 0; i < 4000 && n < 760; i++) {
    const far = R() < .3, [x, z] = far ? [-700 + R() * 1500, 150 + R() * 700] : P(430 + R() * 820, 20 + R() * 450);
    const w = 7 + R() * 9, d = 8 + R() * 10, h = 3.4 * (1 + Math.floor(R() * R() * 4));
    if (blocked(x + w / 2, z + d / 2, Math.max(w, d) / 2 + 1.5)) continue;
    box(x, x + w, 0, h, z, z + d, roofCols[Math.floor(R() * roofCols.length)], { shadow: false, town: true }); n++;
    if (R() < .25) { const t = [x + w + 2, z + R() * d]; if (!blocked(t[0], t[1], 1)) trees.push(t); }
  }
  for (let i = 0; i < 60; i++) { const t = [OFF(-60 + R() * 120, 30 + R() * 60)]; if (pip(t[0][0], t[0][1], SITE.office) && distToLine(t[0][0], t[0][1], SITE.office.concat([SITE.office[0]])) > 3) { const p = t[0]; const rx = p[0] - SITE.officeGate[0], rz = p[1] - SITE.officeGate[1], al = rx * SITE.officeU[0] + rz * SITE.officeU[1], ii = rx * SITE.officeN[0] + rz * SITE.officeN[1]; const inB = (Math.abs(al + 9) < 29 && ii < 52) || (al > -30 && al < 34 && ii > 52 && ii < 82) || (Math.abs(al + 30) < 7 && ii > 26 && ii < 40) || ii > 50 || (al > 18 && al < 23 && ii > 37 && ii < 47);   /* (v227, ledat) no trees in the driveway opposite the 35 NĂM wall */ if (!inB) trees.push(p); } }

  return { boxes, decals, trees, lines, areas, ponds, roads, piles, ships, walls, port };
}
const WORLD = buildWorld();
