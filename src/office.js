/* =====================================================================
   Văn phòng Cảng Cam Ranh — dựng chi tiết theo ảnh 360° chụp bằng drone
   Tòa chính 3 tầng ốp nhôm xám, tháp cầu thang kính hình trụ, biển CẢNG CAM RANH,
   sân lát gạch rộng phía trước, nhà 1 tầng mái xanh, tòa trắng 4 tầng bo tròn phía sau.
   Toạ độ theo khung OFF(dọc mặt đường, vào trong lô).
   ===================================================================== */
function buildOffice() {
  const u = SITE.officeU, n = SITE.officeN, G = SITE.officeGate;
  // local frame: x = along the road (u), z = into the lot (n); y up
  const root = new THREE.Group(); root.position.copy(V3(G[0], 0, G[1]));
  const th = Math.atan2(u[1], u[0]); root.rotation.y = th;
  const sg = Math.sign(n[0] * u[1] - n[1] * u[0]) || 1;   // local three +z maps to site (uz,-ux); sg flips it to n
  root.scale.z = sg; scene.add(root); window.OFFROOT = root;
  const L = (a, y, i) => new THREE.Vector3(a, y, i);    // local position: along, height, inward
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  let par = root;
  const BX = -11, GX = 12;   // (ảnh 360 số 0204) main building sits right of the gate as seen from the road; gate opening centred at along +12
  const sub = x => { const g = new THREE.Group(); g.position.x = x; root.add(g); return g; };
  const add = (geo, mat, a, y, i, parent = par) => { const m = new THREE.Mesh(geo, mat); m.position.copy(L(a, y, i)); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const tex = (w, h, draw, rep) => { const t = canvasTex(w, h, draw, rep); t.anisotropy = 4; return t; };

  /* ---------- textures ---------- */
  const glassGrad = (g, x, y, w, h) => { const gr = g.createLinearGradient(x, y, x + w * .6, y + h); gr.addColorStop(0, "#5f7f93"); gr.addColorStop(.5, "#2c4252"); gr.addColorStop(1, "#405d70"); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  // main front: grey aluminium cladding, 3 window bands with mullions, a sign band
  const frontTex = tex(1024, 384, (g, w, h) => {
    g.fillStyle = "#9aa2a7"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = "rgba(255,255,255,.10)"; g.fillRect(x, 0, 2, h); }
    for (let y = 0; y < h; y += 32) { g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(0, y, w, 1); }
    const fl = h / 3.3;
    for (let f = 0; f < 3; f++) {
      const y0 = h - (f + 1) * fl + fl * .22, wh = fl * .5;
      if (f === 2) continue;                      // top floor carries the sign band
      glassGrad(g, 30, y0, w - 60, wh);
      for (let x = 30; x < w - 30; x += 52) { g.fillStyle = "#c9cfd2"; g.fillRect(x, y0, 4, wh); }
      g.fillStyle = "#c9cfd2"; g.fillRect(30, y0 - 4, w - 60, 4); g.fillRect(30, y0 + wh, w - 60, 6);
    }
    g.fillStyle = "#7f888d"; g.fillRect(0, 0, w, 10);
  });
  const sideTex = tex(512, 384, (g, w, h) => {
    g.fillStyle = "#e9e7e1"; g.fillRect(0, 0, w, h);
    const fl = h / 3.3;
    for (let f = 0; f < 3; f++) { const y0 = h - (f + 1) * fl + fl * .3; for (let x = 40; x < w - 60; x += 110) { glassGrad(g, x, y0, 60, fl * .42); g.fillStyle = "#f7f6f2"; g.fillRect(x - 4, y0 + fl * .42, 68, 6); } }
    g.fillStyle = "#9aa2a7"; g.fillRect(0, 0, w, 10);
  });
  const signT = tex(1024, 220, (g, w, h) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#eaf2f8"; g.fillRect(0, h - 26, w, 26);
    // logo: blue disc with white waves
    drawCRLogo(g, 118, h / 2 - 6, 200);
    g.fillStyle = "#1f4f8a"; g.textBaseline = "middle"; g.font = '800 92px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.fillText("CẢNG CAM RANH", 228, h / 2 - 12);
    g.fillStyle = "#2b7cc0"; g.font = '600 30px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.fillText("CAM RANH PORT", 232, h / 2 + 52);
  });
  const cylTex = tex(512, 512, (g, w, h) => {
    glassGrad(g, 0, 0, w, h);
    for (let y = 0; y < h; y += 40) { g.fillStyle = "#f2f2ef"; g.fillRect(0, y, w, 10); }
    for (let x = 0; x < w; x += 64) { g.fillStyle = "rgba(220,226,230,.8)"; g.fillRect(x, 0, 3, h); }
  }, [3, 1]);
  const solarT = tex(256, 256, (g, w, h) => { g.fillStyle = "#1d3557"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8fa6bf"; g.lineWidth = 2; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [1, 1]);
  const paveT = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#cfd0cc"; g.fillRect(0, 0, w, h); const R = rng(77);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const k = R(); g.fillStyle = k < .33 ? "#c6c8c4" : k < .66 ? "#d6d7d3" : "#cbccc8"; g.fillRect(x + 1, y + 1, 30, 30);
      g.strokeStyle = "rgba(120,124,122,.45)"; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 16, y + 16, 11, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(x + 16, y + 16, 5, 0, Math.PI * 2); g.stroke(); }     // gạch lát hoa văn tròn (ảnh)
    g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  }, [22, 14]);
  const rearTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = "#f3f0e8"; g.fillRect(0, 0, w, h);
    const fl = h / 4.3;
    for (let f = 0; f < 4; f++) {
      const y0 = h - (f + 1) * fl;
      for (let x = 24; x < w - 40; x += 74) { glassGrad(g, x, y0 + fl * .25, 44, fl * .45); g.fillStyle = "#ffffff"; g.fillRect(x - 3, y0 + fl * .25, 50, 3); }
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#dcd8ce" : "#ffffff"; g.fillRect(0, y0 + fl * .8 + k * 5, w, 3); }   // horizontal louvres
      g.fillStyle = "#e3a66b"; g.fillRect(0, y0 + fl - 4, w, 3);
    }
  });
  const sideHouseT = null && tex(256, 128, (g, w, h) => { g.fillStyle = "#efe9dc"; g.fillRect(0, 0, w, h); for (let x = 20; x < w - 30; x += 60) { glassGrad(g, x, 40, 34, 50); } });
  const greyT = null && tex(512, 256, (g, w, h) => { g.fillStyle = "#8d969b"; g.fillRect(0, 0, w, h); for (let f = 0; f < 2; f++) glassGrad(g, 30, 24 + f * 120, w - 60, 70); g.fillStyle = "#c0392b"; g.fillRect(w * .62, 20, 46, 200); });

  /* ---------- paved forecourt, lawns, kerbs ---------- */
  const pv = new THREE.Mesh(new THREE.PlaneGeometry(55.5, 29), lam(0xc4c2be, { map: paveT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  pv.rotation.x = -Math.PI / 2; pv.position.copy(L(-5.45, .05, 16));
  { const t2 = paveT.clone(); t2.needsUpdate = true; t2.repeat.set(4, 13); const p2 = new THREE.Mesh(new THREE.PlaneGeometry(10, 34), lam(0xc4c2be, { map: t2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); p2.rotation.x = -Math.PI / 2; p2.position.copy(L(17.3, .05, 47.5)); p2.receiveShadow = true; root.add(p2); }   // paved driveway along the left side
  pv.receiveShadow = true; root.add(pv);   // (v245) the patterned tiles were commented out by mistake

  const lawnM = lam(0x6f9a4a, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  for (const [a, i, w, d] of [[-30, 46, 8, 20], [-8.5, 3.4, 5, 2.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lawnM); m.rotation.x = -Math.PI / 2; m.position.copy(L(a, .07, i)); m.receiveShadow = true; root.add(m);
  }

  par = sub(BX);
  /* ---------- main building (ảnh mặt tiền): white louvred wing | glass stair tower | grey centre with sign + mural | grey grid wing ---------- */
  // seen from the road: +along is on the LEFT. Facade planes face the road (local -z) like the old sign.
  const FONT = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const face = (w, h, t, a, y, i, ry = Math.PI) => { const m = add(new THREE.PlaneGeometry(w, h), lam(0xffffff, { map: t, side: THREE.DoubleSide }), a, y, i); m.rotation.y = ry; m.castShadow = false; return m; };
  const logo = (g, cx, cy, r) => drawCRLogo(g, cx, cy, r * 2.7);   // logo chuẩn Cảng Cam Ranh

  /* ---- (v245, 2 ảnh ledat: chính diện + góc trái) the whole front rebuilt to the photos' proportions. Heights in m: ground floor open to 4.3, silver
     cladding 4.3-16, tower 18.4 + cap, masts 22.5. d = metres from the left end of the centre block (along +8.5) ---- */
  const cW = 27.5, cH = 16, cB = 4.3, cA = 8.5 - cW / 2, FI = 30.93, GI = 33.2, aOf = d => 8.5 - d;
  const lit = (c, k = .3, o = {}) => { const m = lam(c, o); m.emissive = new THREE.Color(c).multiplyScalar(k); return m; };          // the front is in the shade most of the day: lift it a little
  const litT = (t, k = .3, o = {}) => lam(0xffffff, Object.assign({ map: t, emissive: new THREE.Color(k, k, k), emissiveMap: t, side: THREE.DoubleSide }, o));
  const panel = (w, h, m, a, y, i, ry = Math.PI) => { const p = add(new THREE.PlaneGeometry(w, h), m, a, y, i); p.rotation.y = ry; p.castShadow = false; return p; };
  const bx = (w, h, d, m, a, y, i) => add(new THREE.BoxGeometry(w, h, d), m, a, y, i);
  const creamM = lit(0xf3eddc, .25), whiteM = lit(0xf6f6f3, .3), orangeM = lit(0xd98a55, .2), frM = lit(0xf4f6f7, .3);
  const steel = new THREE.MeshPhongMaterial({ color: 0xb9c0c5, specular: 0xffffff, shininess: 70, emissive: 0x2a2d30 }), redM = lit(0xcf2b25, .25);
  const cladTex = (wm, hm) => tex(wm * 40, hm * 40, (g, w, h) => { const r = rng(245), px = 1.85 * 40, py = 1.7 * 40; g.fillStyle = "#5d6d7b"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += py) for (let x = 0; x < w; x += px) { const v = 188 + r() * 16, gr = g.createLinearGradient(x, y, x + px, y + py); gr.addColorStop(0, `rgb(${v + 12 | 0},${v + 17 | 0},${v + 22 | 0})`); gr.addColorStop(.5, `rgb(${v | 0},${v + 6 | 0},${v + 12 | 0})`); gr.addColorStop(1, `rgb(${v + 8 | 0},${v + 13 | 0},${v + 18 | 0})`);
      g.fillStyle = gr; g.fillRect(x + 1.3, y + 1.3, px - 2.6, py - 2.6); } });
  // upper block (floats over the recessed ground floor), ground floor behind it
  bx(cW, cH - cB, 18, lit(0xaab2b8, .2), cA, (cH + cB) / 2, 40);
  bx(cW - .4, cB, 49 - GI, creamM, cA, cB / 2, (49 + GI) / 2);
  bx(cW, .06, GI - 31, whiteM, cA, cB - .03, (GI + 31) / 2);
  panel(cW, cH - cB, litT(cladTex(cW, cH - cB)), cA, (cH + cB) / 2, FI);
  panel(18, cH - cB, litT(cladTex(18, cH - cB)), -19.06, (cH + cB) / 2, 40, -Math.PI / 2);
  bx(cW + .1, .12, 18.2, lit(0xc9ced2, .2), cA, cH + .06, 40);
  window.OFFPT = (() => { const m = new THREE.Object3D(); m.position.copy(L(-16.5, 0, 29.5)); par.add(m); const r = new THREE.Object3D(); r.position.copy(L(-16.5, 0, 10)); par.add(r); return [m, r]; })();
  // sign letters: real depth (stacked cut-outs), no outline
  { const mk = c => tex(2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.textBaseline = "alphabetic"; g.fillStyle = c; g.font = '900 172px Arial, "Helvetica Neue", "Be Vietnam Pro", sans-serif'; g.strokeStyle = c; g.lineWidth = 5;
      const s = "CẢNG CAM RANH", sp = 16; let W = -sp; for (const ch of s) W += (ch === " " ? 52 : g.measureText(ch).width) + sp; const k = (w - 20) / W; g.save(); g.translate(10, 232); g.scale(k, 1); let x = 0;
      for (const ch of s) { if (ch === " ") { x += 52 + sp; continue; } g.fillText(ch, x, 0); g.strokeText(ch, x, 0); x += g.measureText(ch).width + sp; } g.restore(); });
    const dk = mk("#1c3478"), fr = mk("#2f51b5"); for (let k = 0; k < 6; k++) panel(13.3, 2.35, litT(dk, .2, { alphaTest: .5 }), aOf(9.65), 15.2, FI - .03 - k * .035);
    panel(13.3, 2.35, litT(fr, .4, { alphaTest: .5 }), aOf(9.65), 15.2, FI - .25);
    const lgT = tex(512, 340, (g, w, h) => { g.clearRect(0, 0, w, h); drawCRLogo(g, w / 2, h / 2, 500); });
    for (const z of [.05, .1, .15]) panel(2.25, 1.5, litT(lgT, .3, { alphaTest: .5 }), aOf(18.35), 15.2, FI - z);
    const sb = tex(512, 80, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#22408f"; g.font = '800 54px Arial, sans-serif'; g.fillText("Member of VIMC", w / 2, h / 2, w - 8); });
    panel(1.9, .3, litT(sb, .3, { alphaTest: .4 }), aOf(18.35), 14.25, FI - .06); }
  // third floor: windows behind a screen of white louvre blades
  { const a0 = 1.25, a1 = 22.4, wd = a1 - a0, ac = aOf((a0 + a1) / 2);
    const wt = tex(1024, 220, (g, w, h) => { g.fillStyle = "#a9bacb"; g.fillRect(0, 0, w, h); const r = rng(3); for (let k = 0; k < 14; k++) { const x = k * w / 14; g.fillStyle = r() < .4 ? "#38434f" : r() < .5 ? "#7d92aa" : "#c3d0dc"; g.fillRect(x + 4, 8, w / 14 - 8, h - 16); } g.fillStyle = "#eef1f3"; for (let k = 0; k <= 14; k++) g.fillRect(k * w / 14 - 3, 0, 6, h); g.fillRect(0, 60, w, 6); });
    panel(12.5, 2.7, litT(wt), aOf(11), 11.6, FI - .03);
    const bl = new THREE.BoxGeometry(wd, .13, .16); for (let y = 8.75; y <= 13.95; y += .29) add(bl, whiteM, ac, y, FI - .42).castShadow = false;
    for (let d = a0 + .1; d <= a1; d += 3.5) bx(.07, 5.4, .1, frM, aOf(d), 11.3, FI - .3).castShadow = false; }
  // mural traced from the photo (canvas units = crop pixels, 91 px per metre): water + navy wave, liner, golden towers, green hills
  { const base = fn => tex(1960, 430, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineJoin = "round"; fn(g); });
    const F = (g, c, s, e) => { const p = new Path2D(s); if (e) { g.strokeStyle = e; g.lineWidth = 5; g.stroke(p); } g.fillStyle = c; g.fill(p); };
    const water = base(g => {
      F(g, "#5b9bd0", "M15 268 C60 280 100 330 190 345 C330 365 480 370 600 352 C700 325 840 325 930 345 C1060 325 1200 345 1320 370 C1400 398 1470 392 1500 375 C1520 352 1500 345 1480 352 C1465 330 1510 322 1530 345 C1545 375 1535 420 1500 420 L15 420 Z");
      F(g, "#7db9e6", "M600 420 C690 360 760 335 850 338 C930 342 900 360 840 420 Z"); F(g, "#4a86bd", "M840 420 C920 350 1010 338 1090 345 C1180 355 1240 400 1290 420 Z");
      F(g, "#2b3f78", "M930 346 C1060 330 1190 350 1300 420 L1250 420 C1180 360 1060 340 930 346 Z"); F(g, "#8cc4ec", "M1130 345 C1230 345 1290 372 1350 392 C1410 408 1470 400 1500 380 C1480 420 1380 420 1310 414 C1250 385 1200 355 1130 345 Z");
      F(g, "#1d2654", "M15 268 C70 280 120 345 240 348 C360 352 470 350 560 358 C620 366 660 358 690 350 C660 385 600 410 545 420 L520 420 C560 402 590 392 560 385 C430 392 330 405 200 400 C110 394 50 350 15 318 Z");
      F(g, "#8cc4ec", "M425 420 C450 400 480 390 500 386 L590 390 C560 405 530 412 505 420 Z"); F(g, "#ffffff", "M290 358 C350 358 420 366 470 378 C400 372 340 366 290 358 Z");
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 4; g.stroke(new Path2D("M600 356 C700 325 840 325 930 345 M1130 343 C1230 343 1290 370 1350 390 C1410 404 1470 398 1500 378")); });
    const ship = base(g => {
      F(g, "#1d2350", "M228 157 L283 164 L288 148 L352 144 L405 112 L470 112 L530 128 C600 112 660 98 720 98 C760 102 772 122 762 150 C745 195 660 270 605 345 C500 312 340 312 236 346 C262 318 266 290 266 262 C268 210 252 182 228 157 Z", "#cfd6de");
      F(g, "#f4f6f8", "M262 284 L345 146 L364 146 C330 200 300 240 262 292 Z"); F(g, "#f4f6f8", "M258 304 C330 220 430 150 530 128 L556 126 C450 165 340 235 258 304 Z");
      F(g, "#f4f6f8", "M396 244 C470 185 590 142 690 142 C735 146 738 180 722 212 L700 222 C708 190 700 174 672 174 C590 178 480 205 396 244 Z"); });
    const city = base(g => {
      F(g, "#d9ae4a", "M1535 318 L1592 296 L1594 216 L1638 210 L1648 212 L1650 64 L1704 30 L1702 170 L1744 146 L1744 300 L1660 345 L1535 348 Z", "#f0e9d2"); F(g, "#1d2350", "M1704 30 L1766 98 L1764 160 L1744 146 L1702 172 Z"); F(g, "#1d2350", "M1744 146 L1798 196 L1798 300 L1744 300 Z"); F(g, "#1d2350", "M1638 210 L1648 212 L1644 284 L1636 284 Z");
      F(g, "#eef3ee", "M1548 350 C1590 308 1640 300 1690 306 C1670 345 1610 352 1548 350 Z");
      F(g, "#2a9d86", "M1500 420 L1535 352 C1560 360 1575 335 1590 335 C1605 318 1620 318 1632 340 C1650 350 1670 345 1690 310 C1712 290 1722 262 1740 262 C1756 270 1756 300 1766 296 C1776 262 1796 258 1810 276 C1818 240 1818 210 1840 210 C1846 180 1862 172 1872 174 C1892 180 1894 210 1898 232 C1904 262 1902 286 1912 272 C1924 276 1930 290 1930 310 L1930 420 Z");
      F(g, "#3f8c80", "M1520 420 C1545 385 1580 350 1604 352 C1620 380 1650 385 1672 352 C1700 320 1720 340 1742 300 C1756 330 1780 330 1800 300 C1824 330 1840 250 1866 250 C1892 260 1896 320 1912 300 C1922 310 1930 320 1930 330 L1930 420 Z"); });
    const M = (t, z) => panel(1960 / 91, 430 / 91 * .93, litT(t, .4, { alphaTest: .5 }), aOf(1.12 + 1960 / 182), 8.45 + 430 / 91 * .93 / 2 - .1, z);
    for (const z of [.56, .59, .62]) M(water, FI - z); for (const z of [.66, .69, .72]) { M(ship, FI - z); M(city, FI - z); } }
  // second floor: two groups of white sliding windows with curtains, silver pier between
  { const wt = tex(16 * 64, 2.55 * 64, (g, w, h) => { const S = 64, r = rng(9); g.fillStyle = "#f3f5f6"; g.fillRect(0, 0, w, h);
      for (const [x0, x1, n] of [[.1, 2.7, 3], [2.95, 3.75, 1], [3.9, 7.35, 4], [7.5, 8.15, 1], [9.15, 10.1, 1], [10.25, 12, 2], [12.1, 12.8, 1], [13, 13.95, 1], [14.1, 15.9, 2]]) { const pw = (x1 - x0) / n;
        for (let k = 0; k < n; k++) { const x = (x0 + k * pw) * S + 3, ww = pw * S - 6; g.fillStyle = "#8fa3b3"; g.fillRect(x, 5, ww, .5 * S); const gr = g.createLinearGradient(0, .65 * S, 0, h); gr.addColorStop(0, "#c4d5df"); gr.addColorStop(1, "#8b9aa3"); g.fillStyle = gr; g.fillRect(x, .65 * S, ww, h - .65 * S - 6);
          g.fillStyle = "rgba(222,234,240,.8)"; g.fillRect(x, .65 * S, ww, (h - .65 * S) * (r() < .45 ? .42 : .96) - 6); if (x0 < 1) { g.fillStyle = "#4b3034"; g.fillRect(x, h * .62, ww, h * .38 - 6); } } }
      g.fillStyle = "#b9c3cb"; g.fillRect(8.25 * S, 0, .75 * S, h); });
    panel(16, 2.55, litT(wt), aOf(10.5), 7.18, FI - .05);
    for (const [d0, d1] of [[2.5, 10.75], [11.55, 18.5]]) { const wd = d1 - d0, ac = aOf((d0 + d1) / 2); for (const y of [5.92, 7.83, 8.42]) bx(wd, .09, .14, frM, ac, y, FI - .1).castShadow = false; }
    for (const d of [2.5, 5.32, 6.3, 9.95, 10.75, 11.55, 12.65, 14.4, 15.4, 16.5, 18.5]) bx(.09, 2.5, .14, frM, aOf(d), 7.18, FI - .1).castShadow = false; }
  // recessed ground floor: glass entrance with brown side leaves, cream wall with windows to the right
  { const S = 56, gt = tex(cW * S, cB * S, (g, w, h) => { g.fillStyle = "#f1ead8"; g.fillRect(0, 0, w, h); const X = d => d * S, Y = y => h - y * S;
      const win = (d0, d1, y0, y1, n, c, dark) => { g.fillStyle = "#f4f6f7"; g.fillRect(X(d0), Y(y1), X(d1 - d0), (y1 - y0) * S); const pw = (d1 - d0) / n; for (let k = 0; k < n; k++) { const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0)); gr.addColorStop(0, dark ? "#2a343b" : "#9fb3bf"); gr.addColorStop(1, dark ? "#56636a" : "#dfe8ec"); g.fillStyle = gr; g.fillRect(X(d0 + k * pw) + 4, Y(y1) + 4, pw * S - 8, (y1 - y0) * S - 8); } };
      win(.2, 2.6, .8, 4.1, 2, 0, 1); win(2.7, 4.35, .8, 4.15, 1, 0, 1); win(9.0, 10.7, .8, 4.15, 1, 0, 1); g.fillStyle = "#5a3233"; g.fillRect(X(4.35), Y(3.75), X(.95), 2.95 * S); g.fillRect(X(8.05), Y(3.75), X(.95), 2.95 * S);
      win(5.3, 8.05, .8, 4.1, 3, 0, 1); g.fillStyle = "rgba(238,229,206,.35)"; g.fillRect(X(5.4), Y(1.7), X(2.5), .9 * S); g.fillStyle = "#e9ecee"; for (const y of [3.75, 1.75]) g.fillRect(X(2.7), Y(y), X(8), 5);
      win(12.2, 15.6, .9, 4.1, 3, 0, 1); win(16.3, 17.6, .6, 4.1, 1, 0, 1); win(19.2, 22.4, 1.7, 4.1, 3); });
    panel(cW, cB, litT(gt, .3), cA, cB / 2, GI - .03);
    for (const d of [2.7, 4.35, 5.3, 6.65, 8.05, 9.0, 10.7]) bx(.08, 3.4, .1, frM, aOf(d), 2.45, GI - .08).castShadow = false; }
  // right end: two sloped sun fins, then the big cantilevered roof slab (white, orange only along the top edge) with an oval opening
  for (const y of [14.35, 15.25]) { bx(6.1, .2, 1.1, lit(0xb7bfc4, .25), -16.75, y, FI - .5); bx(.9, .2, 6, lit(0xb7bfc4, .25), -19.4, y, FI + 2.5); }
  { const sh = new THREE.Shape(); sh.moveTo(-9.2, 29.2); sh.lineTo(-22.0, 29.2); sh.lineTo(-22.0, 40); sh.lineTo(-6.6, 40); sh.closePath();
    const hole = new THREE.Path(); hole.absellipse(-13.6, 31.9, 2.6, 1.25, 0, Math.PI * 2, true, 0); sh.holes.push(hole);
    const slab = (d, y, m, k) => { const e = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 24 }); e.rotateX(Math.PI / 2); return add(e, m, 0, y, 0); };
    const whS = lit(0xf6f4ee, .35, { side: THREE.DoubleSide }); slab(.75, 18.55, whS); slab(.13, 18.68, lit(0xd98a55, .2, { side: THREE.DoubleSide }));
    { const e = new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false, curveSegments: 24 }); e.rotateX(Math.PI / 2); e.translate(14.3, 0, -34.6); e.scale(.975, 1, .97); add(e, whS, -14.3, 18.71, 34.6).castShadow = false; }   // orange only along the rim
    for (const [a, i] of [[-10.3, 31.8], [-17.9, 31.8], [-10.3, 38], [-17.9, 38]]) bx(.55, 1.9, .55, creamM, a, 16.9, i); }
  // roof: steel frame with dark solar panels, light gaps between the rows; pennants and the national flag along the front edge
  { const pf = lam(0x4a4f55), sm = lam(0xffffff, { map: solarT, side: THREE.DoubleSide });
    for (let k = 0; k < 4; k++) { const p = bx(4.1, .1, 8, sm, 5.6 - k * 4.7, 18.2 + k * .22, 38); p.rotation.x = -.16; for (const i of [34.6, 41.4]) bx(.1, 2.4, .1, pf, 5.6 - k * 4.7, 17.1, i); }
    for (const [y, i] of [[17.55, 34.5], [18.7, 41.5]]) bx(18.5, .1, .1, pf, -1.4, y, i);
    const pc = ["#a6e22e", "#f5a21c", "#ff5a4a", "#24379b", "#e0262b"], pg = new THREE.PlaneGeometry(.62, 1.15, 3, 1); { const q = pg.attributes.position; for (let v = 0; v < q.count; v++) { const x = q.getX(v); q.setY(v, q.getY(v) * (1 - (x + .31) * .45) - (x + .31) * .35); q.setZ(v, Math.sin(x * 5) * .09); } pg.computeVertexNormals(); }
    for (let k = 0; k < 10; k++) { const a = aOf(2.4 + k * 1.59); add(new THREE.CylinderGeometry(.025, .025, 2.1, 5), steel, a, cH + 1.05, 31.2).castShadow = false; const f = add(pg, lit(pc[k % 5], .4, { side: THREE.DoubleSide }), a - .33, cH + 1.55, 31.2); f.rotation.y = Math.PI; f.castShadow = false; } }
  const flagT = tex(96, 64, (g, w, h) => { g.fillStyle = "#da251d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcd00"; g.beginPath(); const cx = w / 2, cy = h / 2, R = 18; for (let k = 0; k < 10; k++) { const r = k % 2 ? R * .4 : R, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } g.fill(); });
  add(new THREE.CylinderGeometry(.05, .07, 5, 8), steel, aOf(9.4), cH + 2.5, 31.5);
  const vnf = add(new THREE.PlaneGeometry(2.1, 1.4, 6, 1), litT(flagT, .35), aOf(9.4) - 1.08, cH + 4.2, 31.5); vnf.castShadow = false; vnf.userData.dyn = true;
  anim.push(t => { const p = vnf.geometry.attributes.position; for (let v = 0; v < p.count; v++) { const x = p.getX(v); p.setZ(v, Math.sin(t * 4 + x * 2.2) * .12 * (1.05 - x)); } p.needsUpdate = true; });
  // ---- round glass stair tower: four storeys of tall glazing between cream bands, stair flights behind the glass, wide flared cap ----
  const ta = 10.6, ti = 31.4, tH = 18.4, TF = [[.5, 4.1], [4.9, 9.0], [9.8, 13.8], [14.6, 17.3]];
  { const gT = tex(2048, 1024, (g, w, h) => { const Y = y => h - y / tH * h, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7690a2"); gr.addColorStop(.5, "#3c4e5a"); gr.addColorStop(1, "#4d5b61"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let q = 0; q < 4; q++) for (let f = 0; f < 3; f++) { const x = q * 512, [y0, y1] = TF[f]; g.fillStyle = "#e6dfc6"; g.beginPath(); g.moveTo(x + 60, Y(y0 + 1.0)); g.lineTo(x + 440, Y(y1 - .5)); g.lineTo(x + 440, Y(y1 - 1.1)); g.lineTo(x + 60, Y(y0 + .4)); g.fill(); g.strokeStyle = "#39434a"; g.lineWidth = 3; for (const o of [1.5, 1.8]) { g.beginPath(); g.moveTo(x + 60, Y(y0 + o)); g.lineTo(x + 440, Y(y1 - 1 + o - .5)); g.stroke(); } }
      g.fillStyle = "rgba(225,238,246,.16)"; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(k * 230, 0); g.lineTo(k * 230 + 90, 0); g.lineTo(k * 230 - 40, h); g.lineTo(k * 230 - 130, h); g.fill(); } });
    add(new THREE.CylinderGeometry(3.3, 3.3, tH, 48, 1, true), new THREE.MeshPhongMaterial({ color: 0xffffff, map: gT, emissive: 0x404040, emissiveMap: gT, specular: 0x8fa4b2, shininess: 90 }), ta, tH / 2, ti);
    const cyl = (r0, r1, y0, y1, m) => { const c = add(new THREE.CylinderGeometry(r1, r0, y1 - y0, 48), m, ta, (y0 + y1) / 2, ti); return c; };
    for (const [y0, y1] of [[0, .5], [4.1, 4.9], [9.0, 9.8], [13.8, 14.6], [17.3, tH]]) cyl(3.5, 3.5, y0, y1, creamM);
    for (const [y0, y1] of TF) { for (let k = 0; k < 22; k++) { const an = k / 22 * Math.PI * 2, m = bx(.1, y1 - y0, .13, frM, ta + Math.cos(an) * 3.38, (y0 + y1) / 2, ti + Math.sin(an) * 3.38); m.rotation.y = -an; m.castShadow = false; }
      for (const y of [y0 + .8, y1 - .65]) { const c = add(new THREE.CylinderGeometry(3.41, 3.41, .1, 44, 1, true), frM, ta, y, ti); c.castShadow = false; } }
    cyl(3.7, 5.3, tH, tH + .75, creamM); cyl(5.35, 5.35, tH + .75, tH + 1.0, whiteM); cyl(5.4, 5.4, tH + 1.0, tH + 1.12, orangeM); cyl(5.15, 5.15, tH + 1.1, tH + 1.15, whiteM); }
  // two stepped silver masts beside the tower: a round tube with a flat grey fin, ring joints, tops cut in steps
  const mastT = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); for (const [o, c] of [[0, "#8d969c"], [.12, "#e9eef1"], [.2, "#b3bbc0"], [.34, "#7e878d"], [.47, "#dfe5e8"], [.55, "#f6f9fa"], [.64, "#a9b1b6"], [.8, "#878f95"], [.92, "#d3dadd"], [1, "#8d969c"]]) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(258); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(70,80,88,${r() * .08})`; g.fillRect(r() * w, r() * h, 2 + r() * 8, 20 + r() * 90); } });
  const mastM = litT(mastT, .3), finL = lit(0xaeb6bb, .2);
  for (const [a, i, h] of [[16.4, 28.7, 22.6], [13.9, 28.9, 22.3]]) { const jm = lam(0x7a8288), fin = lit(0x7f888e, .15);
    add(new THREE.CylinderGeometry(.52, .52, h - 2.6, 24), mastM, a, (h - 2.6) / 2, i); add(new THREE.CylinderGeometry(.36, .36, 1.5, 18), mastM, a - .05, h - 1.85, i); bx(.16, h, .62, fin, a - .62, h / 2, i + .12); bx(.12, h - 2.2, .5, finL, a - .48, (h - 2.2) / 2, i + .1);   // (v255, ảnh) bright tube on the left, thin grey fin on its right
    for (let y = 1.6; y < h - 2; y += 2.05) add(new THREE.CylinderGeometry(.53, .53, .05, 20), jm, a, y, i).castShadow = false; }
  add(new THREE.CylinderGeometry(.02, .03, 1.3, 5), steel, 16.4, 23.1, 28.7);
  // ---- (v245) cream wing on the left: raised on pillars, louvre box over the corner, LED screen, ledge + thin roof slab with orange edges ----
  const wA = 17.4, wI = 41.5, wW = 9.6, wD = 21, wH = 15.7, wB = 4.8;
  const ww = creamM;
  bx(wW, wH - wB, wD, ww, wA, (wH + wB) / 2, wI);
  bx(wW - .8, wB, wD - 4.2, lit(0xe9e3d2, .15), wA - .4, wB / 2, wI + 2.1);
  const wingSide = tex(wD * 24, (wH - wB) * 24, (g, w, h) => { const M = 24; g.fillStyle = "#f3eddc"; g.fillRect(0, 0, w, h);          // long outer side: orange trims and window frames
    for (let f = 0; f < 3; f++) { const y0 = h - (f + 1) * 3.6 * M; g.fillStyle = "#e0a070"; g.fillRect(0, y0 + 3.6 * M - 4, w, 4);
      for (let x = 1.2; x < wD - 2; x += 3.4) { g.fillStyle = "#e0a070"; g.fillRect(x * M - 3, y0 + .9 * M - 3, 1.8 * M + 6, 1.6 * M + 6); glassGrad(g, x * M, y0 + .9 * M, 1.8 * M, 1.6 * M); g.fillStyle = "#f6f4ee"; g.fillRect(x * M + .9 * M - 2, y0 + .9 * M, 4, 1.6 * M); } } });
  panel(wD, wH - wB, litT(wingSide, .2), wA + wW / 2 + .05, (wH + wB) / 2, wI, -Math.PI / 2);
  for (const i of [31.5, 35.5, 41, 46.5]) bx(.75, wB, .75, ww, wA + wW / 2 - .5, wB / 2, i);
  // (v255, ảnh ledat) no ledge under the LED screen: the storey above simply overhangs the ground floor
  // (v82) LED screen, bigger, playing a demo slideshow (port scenes, welcome, 35 years) with a scrolling ticker
  add(new THREE.BoxGeometry(4.75, 2.35, .25), lam(0x15191c), 19.65, 7.1, wI - wD / 2 - .12);
  { const cv = document.createElement("canvas"); cv.width = 768; cv.height = 360; const g = cv.getContext("2d"), T = new THREE.CanvasTexture(cv); T.anisotropy = 4;
    const sky = (c1, c2) => { const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 768, 312); };
    const sea = (y, c) => { g.fillStyle = c; g.fillRect(0, y, 768, 312 - y); g.fillStyle = "rgba(255,255,255,.25)"; for (let k = 0; k < 14; k++) g.fillRect((k * 97) % 768, y + 12 + (k % 4) * 14, 40, 2); };
    const ship = (x, y, s, hc) => { g.fillStyle = hc; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 300 * s, y); g.lineTo(x + 280 * s, y + 34 * s); g.lineTo(x + 14 * s, y + 34 * s); g.closePath(); g.fill();
      g.fillStyle = "#f2f2f2"; g.fillRect(x + 236 * s, y - 40 * s, 40 * s, 40 * s); g.fillStyle = "#c33"; for (let k = 0; k < 4; k++) g.fillRect(x + (30 + k * 50) * s, y - 18 * s, 40 * s, 18 * s); };
    const crane = (x, y, h, c) => { g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.lineTo(x + h * .9, y - h * .55); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x + h * .8, y - h * .6); g.lineTo(x + h * .8, y - h * .2); g.stroke(); };
    const big = (t, y, sz, c) => { g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${sz}px ${FONT}`; g.fillText(t, 384, y, 720); };
    const slides = [
      () => { sky("#4a9be0", "#cfe8f7"); sea(190, "#1f6aa5"); ship(150, 170, 1.1, "#203a63"); crane(560, 200, 140, "#f0b323"); crane(640, 200, 120, "#e85a2a"); g.fillStyle = "#9c9a92"; g.fillRect(470, 196, 298, 20);
        g.fillStyle = "rgba(10,30,60,.55)"; g.fillRect(0, 18, 768, 62); big("CẢNG CAM RANH", 50, 46, "#ffffff"); },
      () => { const gr = g.createLinearGradient(0, 0, 768, 312); gr.addColorStop(0, "#0d3b7a"); gr.addColorStop(1, "#1d76c9"); g.fillStyle = gr; g.fillRect(0, 0, 768, 312);
        big("CHÀO MỪNG QUÝ KHÁCH", 110, 54, "#ffffff"); big("ĐẾN THĂM VÀ LÀM VIỆC", 175, 40, "#ffd23f"); big("Khám phá Cảng Cam Ranh", 240, 30, "#cfe5f6"); },
      () => { sky("#f6c26b", "#f7e6c4"); g.fillStyle = "#b9b3a6"; g.fillRect(0, 210, 768, 102); g.fillStyle = "#9b9890";
        for (const [x, r] of [[150, 110], [380, 140], [600, 100]]) { g.beginPath(); g.moveTo(x - r, 250); g.lineTo(x, 250 - r * .6); g.lineTo(x + r, 250); g.fill(); }
        g.fillStyle = "#f0b323"; g.fillRect(470, 236, 70, 26); g.fillRect(520, 216, 26, 22); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 18, 768, 62); big("BÃI HÀNG RỜI · ĐÁ XÂY DỰNG", 50, 40, "#ffffff"); },
      () => { const gr = g.createLinearGradient(0, 0, 0, 312); gr.addColorStop(0, "#0b2450"); gr.addColorStop(1, "#1a5fb4"); g.fillStyle = gr; g.fillRect(0, 0, 768, 312);
        g.fillStyle = "#e8b43a"; g.font = `italic 900 170px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("35", 300, 140); big("NĂM", 470, 40, "#ffffff");
        g.font = `800 34px ${FONT}`; g.fillStyle = "#ffffff"; g.fillText("1991 – 2026", 470, 160); big("KIẾN TẠO GIÁ TRỊ · VỮNG BƯỚC TƯƠNG LAI", 270, 30, "#ffffff"); }
    ];
    const tick = "Cảng Cam Ranh – 29 Nguyễn Trọng Kỷ, Cam Linh, Khánh Hòa  ·  An toàn là trên hết – đội mũ bảo hộ khi vào khu khai thác  ·  Chào mừng 35 năm thành lập Công ty Cổ phần Cảng Cam Ranh  ·  ";
    let last = -1;
    const draw = t => { const k = Math.floor(t / 6) % slides.length; slides[k](); const f = (t % 6); if (f < .5) { g.fillStyle = `rgba(0,0,0,${1 - f / .5})`; g.fillRect(0, 0, 768, 312); }
      for (let x = 0; x < 768; x += 4) { g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(x, 0, 1, 312); }   // LED pixel grid
      g.fillStyle = "#c8102e"; g.fillRect(0, 312, 768, 48); g.fillStyle = "#ffffff"; g.font = `700 26px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
      const tw = g.measureText(tick).width, x0 = -((t * 90) % tw); g.fillText(tick, x0, 337); g.fillText(tick, x0 + tw, 337); T.needsUpdate = true; };
    draw(0);
    const led = add(new THREE.PlaneGeometry(4.55, 2.15), new THREE.MeshBasicMaterial({ map: T, side: THREE.DoubleSide }), 19.65, 7.1, wI - wD / 2 - .26); led.rotation.y = Math.PI; led.castShadow = false;
    anim.push(t => { if (t - last > .08) { last = t; draw(t); } }); }
  { const b35 = tex(560, 480, (g, w, h) => {                                                       // pano "35 năm – Kiến tạo giá trị, vững bước tương lai"
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a5fb4"); gr.addColorStop(.45, "#7fb6e6"); gr.addColorStop(.7, "#2a6fb8"); gr.addColorStop(1, "#0f2f66"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(80 + k * 90, 150 + (k % 2) * 30, 70, 22, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#1d2f6b"; for (const [x, y] of [[90, 40], [120, 70], [70, 80]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 6); g.lineTo(x + 20, y); g.lineTo(x + 10, y - 2); g.fill(); }
      g.textAlign = "center"; g.fillStyle = "#1d2f6b"; g.font = `italic 900 120px ${FONT}`; g.fillText("35", w / 2 - 30, 150); g.font = `800 30px ${FONT}`; g.fillText("NĂM", w / 2 + 90, 120);
      g.strokeStyle = "#e8b43a"; g.lineWidth = 8; g.beginPath(); g.moveTo(170, 170); g.bezierCurveTo(260, 140, 330, 200, 420, 150); g.stroke();
      g.fillStyle = "#1d2f6b"; g.font = `600 18px ${FONT}`; g.fillText("01/11/1991 - 01/11/2026", w / 2 + 20, 200);
      g.fillStyle = "#ffffff"; g.font = `800 36px ${FONT}`; g.fillText("KIẾN TẠO GIÁ TRỊ", w / 2, 262); g.fillText("VỮNG BƯỚC TƯƠNG LAI", w / 2, 306);
      g.fillStyle = "#0b2450"; g.fillRect(0, 380, w, 100); g.fillStyle = "#e8b43a"; g.fillRect(0, 372, w, 6);
      g.fillStyle = "#14325f"; g.fillRect(250, 330, 200, 50); g.fillRect(270, 300, 12, 40); g.fillRect(330, 290, 12, 50); g.fillRect(390, 300, 12, 40); g.fillRect(260, 290, 160, 10);   // ship + cranes silhouette
      g.fillStyle = "#e8b43a"; g.fillRect(0, h - 8, w, 8); });
    // (v86) khung 35 năm dùng ảnh thật (400 × 370 cm), canh giữa phần tường nhìn thấy giữa tháp kính và mép cánh nhà
    const PA35 = 20.42,   /* (v255, ảnh) the pano fills the whole front of the louvre box, from the masts to the outer corner */
      PW35 = 5.7, PH35 = PW35 * 3.7 / 4, b35img = new THREE.Texture(B35_IMG); b35img.anisotropy = 4; b35img.encoding = b35.encoding;
    const useImg = () => { b35img.needsUpdate = true; bp.material.map = b35img; bp.material.needsUpdate = true; };
    add(new THREE.BoxGeometry(PW35 + .12, PH35 + .12, .16), lam(0xdfe3e6), PA35, 11.2, wI - wD / 2 - 1.3);
    const bp = add(new THREE.PlaneGeometry(PW35, PH35), lam(0xffffff, { map: b35, side: THREE.DoubleSide }), PA35, 11.2, wI - wD / 2 - 1.42);
    if (B35_IMG.complete && B35_IMG.naturalWidth) useImg(); else B35_IMG.addEventListener("load", useImg); bp.rotation.y = Math.PI; bp.castShadow = false; }
  // louvre box: white blades across the front and round the outer corner
  { const x1 = wA + wW / 2 + 1.1, x0 = 15.2, i0 = 29.9, SL = 15, f1 = new THREE.BoxGeometry(x1 - x0, .15, .2), s1 = new THREE.BoxGeometry(.2, .15, SL);   // (v255) the side blades run along the wing
    for (let y = 9.0; y < 13.6; y += .33) { add(f1, whiteM, (x0 + x1) / 2, y, i0).castShadow = false; add(s1, whiteM, x1, y, i0 + SL / 2).castShadow = false; }
    for (const a of [x0 + .1, 17.6, 20, x1 - .1]) bx(.1, 4.7, .1, frM, a, 11.2, i0 + .16); for (let i = i0 + 3; i <= i0 + SL; i += 3.95) bx(.1, 4.7, .1, frM, x1 - .15, 11.2, i); }
  bx(wW + 2.6, .4, wD + 2.4, whiteM, wA + .7, wH + .35, wI); bx(wW + 2.66, .12, wD + 2.46, orangeM, wA + .7, wH + .6, wI); bx(wW + 2.2, .05, wD + 2, whiteM, wA + .7, wH + .67, wI);
  for (let r = 0; r < 5; r++) { const p = add(new THREE.BoxGeometry(wW - 1.5, .12, 2.2), lam(0xffffff, { map: solarT }), wA, wH + 1.25, wI - 5 + r * 3.4); p.rotation.x = -.22; }
  // ---- (v245) entrance: beige landing under a thick white wavy canopy (three troughs, blue front edge) on a steel truss and four silver columns with red caps ----
  const cnA = 1.9, cnW = 12.6, cF = 23.9, cR = 30.9, LY = .75;
  { const wv = x => .5 * -Math.cos(6 * Math.PI * x / cnW), Yt = (x, i) => { const t = (i - cF) / (cR - cF); return 5.35 + wv(x) * (1 - .75 * t) + t * .3; };
    const sheet = (off, m) => { const n = 72, q = 6, pos = [], idx = []; for (let r = 0; r <= q; r++) for (let k = 0; k <= n; k++) { const x = -cnW / 2 + cnW * k / n, i = cF + (cR - cF) * r / q; pos.push(x, Yt(x, i) + off, i); }
      for (let r = 0; r < q; r++) for (let k = 0; k < n; k++) { const a = r * (n + 1) + k, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); e.setIndex(idx); e.computeVertexNormals(); return add(e, m, cnA, 0, 0); };
    sheet(0, lit(0xf7f9fa, .25, { side: THREE.DoubleSide })); sheet(-.34, lit(0xc3c7c9, .2, { side: THREE.DoubleSide })).castShadow = false;
    const strip = (P, m) => { const pos = [], idx = []; P.forEach(([x, y, i], k) => { pos.push(x, y + .03, i, x, y - .37, i); if (k) { const a = k * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); e.setIndex(idx); e.computeVertexNormals(); add(e, m, cnA, 0, 0); };
    const blue = lit(0x2a93dc, .35, { side: THREE.DoubleSide }), E = []; for (let k = 0; k <= 72; k++) { const x = -cnW / 2 + cnW * k / 72; E.push([x, Yt(x, cF), cF - .02]); } strip(E, blue);
    for (const s of [-1, 1]) strip([0, 1, 2, 3, 4].map(k => { const i = cF + (cR - cF) * k / 4, x = s * cnW / 2; return [x, Yt(x, i), i]; }), blue);
    // truss: two chords and zigzag web across the front columns, one down each side
    const tm = lit(0xd5dbdf, .3), web = (x0, i0, x1, i1) => { const len = Math.hypot(x1 - x0, i1 - i0), n = Math.round(len / 1.15), ry = Math.atan2(-(i1 - i0), x1 - x0);
      for (const y of [3.95, 4.55]) { const b = bx(len, .09, .09, tm, (x0 + x1) / 2, y, (i0 + i1) / 2); b.rotation.y = ry; }
      for (let k = 0; k < n; k++) { const t = (k + .5) / n, d = add(new THREE.BoxGeometry(len / n * 1.13, .06, .06), tm, x0 + (x1 - x0) * t, 4.25, i0 + (i1 - i0) * t); d.rotation.set(0, ry, (k % 2 ? 1 : -1) * Math.atan2(.6, len / n), "YXZ"); d.castShadow = false; } };
    web(cnA - 5.6, 25.1, cnA + 5.6, 25.1); web(cnA - 5.6, 29.6, cnA + 5.6, 29.6); for (const s of [-4.2, 4.2]) web(cnA + s, 25.1, cnA + s, 29.6);
    for (const x of [-4.2, 4.2]) for (const i of [25.1, 29.6]) { add(new THREE.CylinderGeometry(.38, .38, 3.95, 24), steel, cnA + x, 1.98, i); add(new THREE.CylinderGeometry(.41, .41, .3, 24), redM, cnA + x, 3.88, i); add(new THREE.CylinderGeometry(.5, .56, .2, 24), creamM, cnA + x, LY + .1, i);
      bx(.12, .9, .12, tm, cnA + x, 4.6, i); }
    // landing, granite steps flaring out between low cream kerbs, red door mat
    const flT = tex(256, 256, (g, w, h) => { g.fillStyle = "#e3d6bd"; g.fillRect(0, 0, w, h); const r = rng(5); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = r() < .5 ? "#e7dbc4" : "#dfd1b6"; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [5, 4]);
    bx(10.4, LY, GI - 24.6, new THREE.MeshPhongMaterial({ color: 0xffffff, map: flT, specular: 0x8a8478, shininess: 60, emissive: 0x26241f }), cnA, LY / 2, (GI + 24.6) / 2);
    const gT = tex(96, 96, (g, w, h) => { g.fillStyle = "#777f85"; g.fillRect(0, 0, w, h); const r = rng(228); for (let k = 0; k < 1400; k++) { const v = r(); g.fillStyle = v < .4 ? "#5f676d" : v < .8 ? "#8d969b" : "#a9b0b3"; g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5); } }, [10, 1]), gM = litT(gT, .15), nos = lit(0xb4babd, .2);
    for (let k = 0; k < 4; k++) { const f = 24.6 - (4 - k) * .36, wd = 11.8 - k * .35, y = LY * (k + 1) / 5; bx(wd, y, 24.65 - f, gM, cnA, y / 2, (24.65 + f) / 2); bx(wd, .03, .05, nos, cnA, y, f + .02).castShadow = false; }
    for (const s of [-1]) { const k = bx(.3, .5, 2.3, creamM, cnA + s * 5.75, .32, 23.95); k.rotation.y = s * .28; k.rotation.x = -.18; }
    // (v249, ledat) the red CRP mat is gone: a peach blossom pot stands there (tet2027.js)
  }
  // planting beds either side of the landing: lime ground cover inside a white kerb, dracaena clumps against the recessed wall
  { const bladeG = sd => { const r = rng(sd), pos = [], idx = []; for (let c = 0; c < 3; c++) { const cx = (r() - .5) * .7, cz = (r() - .5) * .7, H = .5 + r() * .9; for (let k = 0; k < 30; k++) { const an = r() * 6.283, el = .15 + r() * 1.25, ln = .75 + r() * .4, ux = Math.cos(an), uz = Math.sin(an), w = .035, b = pos.length / 3, P = t => { const o = Math.cos(el) * ln * t, y = H + Math.sin(el) * ln * t - .45 * t * t * Math.cos(el) * ln; return [cx + ux * o, y, cz + uz * o]; };
        for (const [t, q] of [[0, 1], [.55, 1.1], [1, 0]]) { const p = P(t); pos.push(p[0] - uz * w * q, p[1], p[2] + ux * w * q, p[0] + uz * w * q, p[1], p[2] - ux * w * q); } idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); } }
      const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); e.setIndex(idx); e.computeVertexNormals(); return e; };
    const dm = lit(0x3c6a35, .2, { side: THREE.DoubleSide }), Gs = [bladeG(1), bladeG(2), bladeG(3)], st = lam(0x7a6450);
    for (const [k, [a, i, s]] of [[-4.3, 32.3, 1.1], [-5.6, 32.0, 1.25], [-7.1, 32.3, 1.15], [-8.3, 32.0, 1.0], [-11.8, 32.4, .9], [-14.4, 32.2, 1.6], [-16.2, 32.4, 1.4], [7.75, 29.7, 1.1], [7.3, 30.5, 1.35]].entries()) { const m = add(Gs[k % 3], dm, a, .3, i); m.scale.setScalar(s); m.rotation.y = k * 1.7; add(new THREE.CylinderGeometry(.05, .07, .9 * s, 5), st, a, .7 * s, i); }
    const gc = lit(0x86a83a, .15, { map: NATURE.foliage() }), kb = lit(0xf2f2ee, .25), gs = new THREE.SphereGeometry(1, 9, 6), R = rng(77);
    const edge = a => 30.6 - 2.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (a + 13.4) / 13.4)) * .5);   // the kerb curves out toward the steps
    for (let a = -13; a <= -3.7; a += .55) for (let i = edge(a) + .35; i < 31.6; i += .6) { const m = add(gs, gc, a + (R() - .5) * .2, .3, i + (R() - .5) * .2); m.scale.set(.48, .26 + R() * .1, .48); m.castShadow = false; }
    for (let a = -13; a < -3.5; a += .5) { const i0 = edge(a), i1 = edge(a + .5), k = bx(Math.hypot(.5, i1 - i0) + .04, .3, .16, kb, a + .25, .15, (i0 + i1) / 2); k.rotation.y = -Math.atan2(i1 - i0, .5); } }
  // ---- big bonsai trees in ornate bronze pots on the forecourt ----
  const potM = new THREE.MeshPhongMaterial({ color: 0x8a6b3c, specular: 0x554433, shininess: 30 }), bon = lam(0x3a7a3c, { map: NATURE.foliage() }), bon2 = lam(0x4a8c44, { map: NATURE.foliage() });   // (v228) leafy texture on the cloud pads
  let bigPot = null;
  /* (v257, ảnh ledat) the four big pots before the lobby: wide antique-bronze bowl with a flat lip, a key-fret band, four oval medallions with dragons
     in relief, on a separate ring stand with four scroll feet; pebbles on the soil; trees from NATURE.potted */
  { const lathe = (Pt, n = 56) => { const g = new THREE.LatheGeometry(Pt.map(p => new THREE.Vector2(p[0], p[1])), n), u = g.attributes.uv, m = Pt.length; let L = [0]; for (let k = 1; k < m; k++) L.push(L[k - 1] + Math.hypot(Pt[k][0] - Pt[k - 1][0], Pt[k][1] - Pt[k - 1][1])); for (let k = 0; k < u.count; k++) u.setY(k, L[k % m] / L[m - 1]); return g; };
    // one drawing used twice: colour map and height map
    const relief = (g, w, h, hm) => { const r = rng(257), hi = hm ? "#fff" : "#c2a566", mid = hm ? "#a8a8a8" : "#96794a", lo = hm ? "#303030" : "#3b2f1c", base = hm ? "#6a6a6a" : "#6d5835"; g.fillStyle = base; g.fillRect(0, 0, w, h);
      if (!hm) for (let k = 0; k < 1500; k++) { g.fillStyle = r() < .5 ? `rgba(40,34,22,${r() * .16})` : `rgba(170,146,92,${r() * .13})`; const q = 4 + r() * 26; g.beginPath(); g.ellipse(r() * w, r() * h, q, q * .6, 0, 0, 6.3); g.fill(); }
      g.lineCap = "round"; g.lineJoin = "round"; g.fillStyle = lo; g.fillRect(0, h * .05, w, h * .13); g.strokeStyle = hi; g.lineWidth = 5; const U = 32, y0 = h * .065, H = h * .1;
      for (let x = 0; x < w; x += U) { g.beginPath(); g.moveTo(x + 3, y0 + H); g.lineTo(x + 3, y0); g.lineTo(x + 25, y0); g.lineTo(x + 25, y0 + H * .72); g.lineTo(x + 12, y0 + H * .72); g.lineTo(x + 12, y0 + H * .38); g.stroke(); }
      g.lineWidth = 6; for (const y of [.035, .2, .95]) { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); }
      for (let c = 0; c < 4; c++) { const cx = (c + .5) * w / 4, cy = h * .57, A = w * .098, Bq = h * .33; g.fillStyle = lo; g.beginPath(); g.ellipse(cx, cy, A, Bq, 0, 0, 6.3); g.fill(); g.strokeStyle = hi; g.lineWidth = 9; g.stroke(); g.strokeStyle = mid; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, A * 1.09, Bq * 1.1, 0, 0, 6.3); g.stroke();
        const f = c % 2 ? -1 : 1, S = t => [cx + f * (t - .5) * A * 1.55, cy + Math.sin(t * 11.5) * Bq * .52 * (1 - t * .3)];   // coiling body, scales, mane, claws, clouds
        for (const [lw, st] of [[40, mid], [27, hi]]) { for (let k = 0; k < 40; k++) { const p = S(k / 40), q = S((k + 1) / 40); g.strokeStyle = st; g.lineWidth = lw * (.35 + .65 * Math.sin(Math.PI * Math.min(1, k / 40 + .25))); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
        g.strokeStyle = lo; g.lineWidth = 2; for (let k = 2; k < 40; k++) { const p = S(k / 40); g.beginPath(); g.arc(p[0], p[1], 9, -1, 1.4); g.stroke(); }
        const hd = S(1); g.fillStyle = hi; g.beginPath(); g.ellipse(hd[0], hd[1], 23, 17, .3 * f, 0, 6.3); g.fill(); g.strokeStyle = hi; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(hd[0], hd[1]); g.quadraticCurveTo(hd[0] - f * 16, hd[1] - 22 + k * 9, hd[0] - f * (26 + k * 3), hd[1] - 26 + k * 13); g.stroke(); } g.fillStyle = lo; g.beginPath(); g.arc(hd[0] + f * 4, hd[1] - 3, 3, 0, 6.3); g.fill();
        for (const t of [.25, .55, .8]) { const p = S(t); g.lineWidth = 5; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + f * 9, p[1] + 26); g.stroke(); for (const d of [-9, 0, 9]) { g.lineWidth = 3; g.beginPath(); g.moveTo(p[0] + f * 9, p[1] + 26); g.lineTo(p[0] + f * 9 + d, p[1] + 36); g.stroke(); } }
        g.strokeStyle = mid; g.lineWidth = 4; for (let k = 0; k < 13; k++) { const a = r() * 6.28, d = .55 + r() * .3, x = cx + Math.cos(a) * A * d, y = cy + Math.sin(a) * Bq * d; g.beginPath(); g.arc(x, y, 7, 0, 4.6); g.stroke(); g.beginPath(); g.arc(x + 9, y + 3, 5, 3, 7); g.stroke(); }
        const sx = c * w / 4; g.strokeStyle = mid; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(sx, cy + Bq * .7); g.bezierCurveTo(sx + s * 34, cy + 20, sx + s * 30, cy - 30, sx + s * 8, cy - 26); g.stroke(); g.beginPath(); g.arc(sx + s * 14, cy - 12, 9, 0, 5); g.stroke(); } if (!c) { g.beginPath(); g.moveTo(w, cy + Bq * .7); g.bezierCurveTo(w - 34, cy + 20, w - 30, cy - 30, w - 8, cy - 26); g.stroke(); } } };
    const M1 = new THREE.MeshPhongMaterial({ color: 0xffffff, map: tex(2048, 384, (g, w, h) => relief(g, w, h, false)), bumpMap: tex(2048, 384, (g, w, h) => relief(g, w, h, true)), bumpScale: .035, specular: 0x6a5836, shininess: 30, emissive: 0x15110a });
    const band = hm => tex(1024, 64, (g, w, h) => { const r = rng(258); g.fillStyle = hm ? "#777" : "#62502f"; g.fillRect(0, 0, w, h); if (!hm) for (let k = 0; k < 500; k++) { g.fillStyle = r() < .5 ? "rgba(38,32,20,.16)" : "rgba(176,150,96,.14)"; g.fillRect(r() * w, r() * h, 6 + r() * 30, 3 + r() * 8); }
      g.strokeStyle = hm ? "#fff" : "#a98c54"; g.lineWidth = 4; for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, h * .62, 12, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + 16, h * .62, 5, Math.PI, 0); g.stroke(); } });
    const M2 = new THREE.MeshPhongMaterial({ color: 0xffffff, map: band(false), bumpMap: band(true), bumpScale: .02, specular: 0x6a5836, shininess: 34, emissive: 0x15110a, side: THREE.DoubleSide }), M3 = new THREE.MeshPhongMaterial({ color: 0x70593a, specular: 0x6a5836, shininess: 34, emissive: 0x15110a });
    const body = lathe([[.63, .4], [.7, .43], [.8, .5], [.88, .6], [.935, .72], [.96, .84], [.955, .94], [.93, .99]]), lip = lathe([[.93, .985], [.985, 1.0], [1.06, 1.03], [1.09, 1.06], [1.09, 1.1], [1.06, 1.12], [.96, 1.12], [.92, 1.08], [.9, .98]]), stand = lathe([[.3, .15], [.7, .15], [.79, .17], [.83, .22], [.81, .28], [.74, .32], [.67, .335], [.65, .36], [.68, .385], [.64, .41]]);
    const foot = new THREE.Shape(); foot.moveTo(-.17, .17); foot.quadraticCurveTo(-.2, .06, -.12, 0); foot.lineTo(.12, 0); foot.quadraticCurveTo(.2, .06, .17, .17); foot.closePath(); const footG = new THREE.ExtrudeGeometry(foot, { depth: .16, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 6 }), volG = new THREE.TorusGeometry(.05, .02, 6, 12);
    const soil = lam(0x54432f), peb = [0xb9ad98, 0x94897a, 0xd3cab8].map(c => lam(c, {})), pebG = new THREE.DodecahedronGeometry(.045, 0), R = rng(259);
    const M1s = M1.clone(), M2s = M2.clone(), M3s = M3.clone(); for (const m of [M1s, M2s, M3s]) { m.color.r *= 1.12; m.color.g *= 1.32; m.color.b *= 1.95; m.specular.setHex(0x333333); m.emissive.setHex(0x101010); }   // same drawing in grey stone (guardhouse)
    const pot = bigPot = (a, i, kind, seed, s, ry, stone) => { const [m1, m2, m3] = stone ? [M1s, M2s, M3s] : [M1, M2, M3]; const g = new THREE.Group(), p = L(a, 0, i); g.position.set(p.x, .05, p.z); g.scale.setScalar(s); g.rotation.y = ry; par.add(g); const put = (geo, m, x = 0, y = 0, z = 0, r = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = r; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
      put(body, m1); put(lip, m2); put(stand, m2); for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; put(footG, m3, Math.sin(t) * .62, 0, Math.cos(t) * .62, t); for (const d of [-.08, .08]) put(volG, m2, Math.sin(t) * .81 + Math.cos(t) * d, .085, Math.cos(t) * .81 - Math.sin(t) * d, t).castShadow = false; }
      put(new THREE.CircleGeometry(.92, 28).rotateX(-Math.PI / 2), soil, 0, 1.03, 0).castShadow = false; for (let k = 0; k < 70; k++) { const t = R() * 6.283, d = Math.sqrt(R()) * .85, o = put(pebG, peb[k % 3], Math.cos(t) * d, 1.04, Math.sin(t) * d, R() * 6); o.scale.set(.7 + R() * .8, .5 + R() * .4, .7 + R() * .7); o.castShadow = o.receiveShadow = false; }
      NATURE.potted(par, p.x, .05 + 1.03 * s, p.z, kind, seed, s * (kind === "bush" ? 1.02 : 1), ry); };
    /* (v258, ledat) mirrored about the lobby axis (local 1.9): bonsai at 7.7 m, leafy tree at 10.9 m on both sides, all on one line */ for (const s of [1, -1]) { pot(1.9 + s * 7.7, 23.9, "tier", s > 0 ? 1 : 2, 1, .9 * s); pot(1.9 + s * 10.9, 23.9, "bush", s > 0 ? 1 : 2, 1, .3 * s); } }
  /* ---- (v192, ảnh ledat) fish pond at the right-hand corner under the building (seen from the gate): a low wall of rounded fieldstones,
     dark green water with koi, a rockery of tall grey limestone spires with a little fig tree at the corner end, ferns along the back,
     two silver columns with red caps at the corner of the recessed ground floor ---- */
  { const leaf = lam(0x3f7f3c, { map: NATURE.foliage() }), leaf2 = lam(0x5c9c4a, { map: NATURE.foliage() }), trunk2 = lam(0x7a6450);
    const P0 = -14.0, P1 = -18.4, I0 = 28.9, I1 = 30.6, pa = (P0 + P1) / 2, pi = (I0 + I1) / 2, PL = P0 - P1, PD = I1 - I0, WH = .62;
    const SR = rng(192), stoneC = [0xa59d90, 0x8f877b, 0xb7ae9f, 0x7d766c, 0x9c9488], st = stoneC.map(c => lam(c, {}));
    const sg = new THREE.DodecahedronGeometry(.2, 0);
    add(new THREE.BoxGeometry(PL - .2, .3, PD - .2), lam(0x3c4a3e), pa, .15, pi);                       // pond floor (the water sits above it)
    const ring = []; for (let a = P1 + .15; a <= P0 - .15; a += .32) ring.push([a, I0 + .12]); for (let i = I0 + .45; i <= I1 - .2; i += .34) { ring.push([P0 - .12, i]); ring.push([P1 + .12, i]); }
    for (const [a, i] of ring) for (let r = 0; r < 3; r++) { const m = add(sg, st[(SR() * 5) | 0], a + (SR() - .5) * .08, .1 + r * .2, i + (SR() - .5) * .06); m.scale.set(.85 + SR() * .5, .6 + SR() * .3, .7 + SR() * .4); m.rotation.set(SR() * 3, SR() * 3, 0); m.castShadow = false; }
    for (let a = P1 + .25; a <= P0 - .25; a += .42) { const m = add(sg, st[(SR() * 5) | 0], a, WH + .02, I0 + .14); m.scale.set(1.2, .55, 1); m.castShadow = false; }   // flat coping stones
    const water = add(new THREE.PlaneGeometry(PL - .55, PD - .5), new THREE.MeshPhongMaterial({ color: 0x2f5a4a, specular: 0x9fc6c0, shininess: 90, transparent: true, opacity: .9 }), pa, WH - .12, pi + .05);
    water.rotation.x = -Math.PI / 2; water.castShadow = false;
    for (const [a, i] of [[-14.7, 29.6], [-15.4, 30.1]]) { const lp = add(new THREE.CircleGeometry(.16, 8), lam(0x4f8a3a, { side: THREE.DoubleSide }), a, WH - .1, i); lp.rotation.x = -Math.PI / 2; lp.castShadow = false; }   // lily pads
    // koi swimming slow loops
    const koiG = new THREE.SphereGeometry(.1, 8, 6), koiM = [lam(0xf07a22), lam(0xf4f0e8), lam(0xe0452a)];
    const koi = [0, 1, 2, 3, 4].map(k => { const f = add(koiG, koiM[k % 3], pa, WH - .16, pi); f.scale.set(1, .45, 2.3); f.userData.dyn = true; f.castShadow = false;
      const tl = new THREE.Mesh(new THREE.ConeGeometry(.07, .14, 4), koiM[k % 3]); tl.rotation.x = -Math.PI / 2; tl.position.z = -.24; tl.scale.set(1, .4, 1); f.add(tl); return f; });
    anim.push(t => koi.forEach((f, k) => { const w = t * (.25 + k * .04) + k * 1.3, rx = (PL - 1.0) / 2 - (k % 2) * .25, rz = (PD - .9) / 2;
      const p = L(pa + Math.cos(w) * rx, WH - .16, pi + .05 + Math.sin(w) * rz); f.position.copy(p);
      const q = L(pa + Math.cos(w + .05) * rx, WH - .16, pi + .05 + Math.sin(w + .05) * rz); f.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); }));
    // rockery of grey limestone spires at the corner end
    const lime = lam(0xb4b4ae, {}), lime2 = lam(0x8f908b, {}), rg = new THREE.DodecahedronGeometry(.35, 0);
    for (const [a, i, h, s, m] of [[-17.9, 30.1, 2.3, .9, lime], [-17.4, 29.9, 1.6, .75, lime2], [-18.2, 29.5, 1.3, .7, lime2], [-16.9, 30.2, 1.1, .6, lime], [-17.6, 29.3, .8, .65, lime]]) {
      const r = add(rg, m, a, WH + h / 2 - .1, i); r.scale.set(s, h / .7, s * .8); r.rotation.y = a * 3; }
    for (const [a, i, r] of [[-17.1, 29.4, .3], [-18.0, 30.4, .38], [-16.6, 29.7, .25]]) { const b = add(new THREE.SphereGeometry(1, 8, 6), leaf2, a, WH + r * .6, i); b.scale.set(r, r * .8, r); }   // moss and small shrubs
    // little fig tree growing from the rocks, a fern row behind the pond
    add(new THREE.CylinderGeometry(.05, .08, 1.6, 6), trunk2, -17.7, WH + 2.0, 30.3);
    for (const [dx, dy, r] of [[0, 3.0, .55], [-.35, 2.7, .42], [.35, 2.75, .4], [0, 3.45, .35]]) { const b = add(new THREE.SphereGeometry(1, 10, 8), leaf, -17.7 + dx, WH + dy, 30.3); b.scale.set(r, r * .85, r); }
    for (let a = -14.3; a > -16.8; a -= .42) { const f = add(new THREE.SphereGeometry(1, 9, 6), (a * 10 | 0) % 2 ? leaf : leaf2, a, WH + .18, 30.6); f.scale.set(.3, .28, .22); for (let k = 0; k < 5; k++) { const fr = add(new THREE.BoxGeometry(.05, .02, .5), leaf2, a + (k - 2) * .08, WH + .3, 30.5); fr.rotation.set(-.6, (k - 2) * .45, 0); fr.castShadow = false; } }   // fern clumps
    // big shrub hugging the corner beyond the rockery (as in the photo)
    { const p = L(-18.9, 0, 29.6); NATURE.clip(par, p.x, 0, p.z, "mound", 2, .85, 1.75); }
    // small white stone stool and a potted plant in front
    add(new THREE.CylinderGeometry(.22, .14, .28, 12), lam(0xf2f1ec), -15.2, .14, 28.45); add(new THREE.CylinderGeometry(.13, .1, .26, 10), lam(0xf4f4f0), -14.4, .13, 28.5);
    { const p = L(-14.4, 0, 28.5); NATURE.clip(par, p.x, .24, p.z, "ball", 1, .42); }
    // silver columns with red caps at the corner of the recessed ground floor
    const cst = new THREE.MeshPhongMaterial({ color: 0xbfc4c7, specular: 0xffffff, shininess: 60 });
    for (const a of [-10.2, -18.4]) { add(new THREE.CylinderGeometry(.3, .3, 4.3, 18), cst, a, 2.15, 30.75); add(new THREE.CylinderGeometry(.32, .32, .32, 18), lam(0xd7261e), a, 4.3, 30.75); }
  }

  par = root;
  // (no rear block: behind the main building is the tiled carport yard, drawn by buildOfficeRear)

  /* ---------- planting: clipped round shrubs, planters, pines, palms, flame trees ---------- */
  const leaf = lam(0x4a8a44, { map: NATURE.foliage() }), leaf2 = lam(0x5c9c4a, { map: NATURE.foliage() }), trunk = lam(0x7a6450, { map: NATURE.bark() });   // (v121) leaf and bark detail
  const shrub = new THREE.SphereGeometry(1, 14, 10);
  const S = rng(88);
  const ball = (a, i, r) => { const p = L(a, 0, i); NATURE.clip(par, p.x, 0, p.z, "mound", Math.abs(a * 7 | 0), r); };
  for (let k = 0; k < 9; k++) { const a = -30 + k * 6; if (a > -7 && a < 20 || a < -10) continue;   /* (v196) the corner garden takes the right part */ ball(a, 4.4, .7 + S() * .3); }                                 // row behind the front wall
  const ntree = (a, i, s, kind, par0 = par) => { const p = L(a, 0, i); return NATURE.tree(par0, p.x, p.z, s, { kind, y: p.y, seed: (Math.abs(a * 3 + i) | 0) % 3 }); };   // (v132) realistic trees (nature.js)
  const pine = (a, i, h) => ntree(a, i, h / 7.4, "pine");
  for (const [a, i, h] of [[-34, 52, 11]]) pine(a, i, h);   /* (v196) the araucaria by the fence is placed with the corner garden */
  let palmSeed = 1;
  const palm = (a, i, h) => { const p = coconutPalm(h, palmSeed++); p.position.copy(L(a, 0, i)); par.add(p); };   // (v130) realistic coconut palm (nature.js)
  for (const [i, h] of [[9, 7.8], [17, 8.2], [25, 7.6], [33, 8.4], [41, 8], [49, 7.4]]) palm(OFFICE_RIGHT - 1.4, i, h);   // (v194) the palm row stands just outside the right fence (ảnh drone)
  /* (v194, ảnh drone ledat) strip between the building's right side and the fence: a green membrane carport along the building with a white SUV,
     a row of bonsai in red pots along the inside of the fence from the front wall to the carport */
  { const c0 = -30.5, c1 = OFFICE_RIGHT + .9, ci0 = 30, ci1 = 50, ac = (c0 + c1) / 2, cw = c0 - c1, H0 = 3.3, H1 = 2.9;
    const mg = new THREE.PlaneGeometry(cw + .6, ci1 - ci0 + .6, 6, 10); mg.rotateX(-Math.PI / 2);
    { const pp = mg.attributes.position; for (let v = 0; v < pp.count; v++) { const x = pp.getX(v), t = (x + (cw + .6) / 2) / (cw + .6); pp.setY(v, H1 + (H0 - H1) * t + Math.sin(t * Math.PI) * .25); } mg.computeVertexNormals(); }
    const mb = add(mg, lam(0x7fb08c, { side: THREE.DoubleSide, transparent: true, opacity: .88 }), ac, 0, (ci0 + ci1) / 2); mb.castShadow = true;
    const pm = lam(0x5a6268); for (let i = ci0; i <= ci1 + .01; i += 5) { add(new THREE.CylinderGeometry(.07, .07, H1, 8), pm, c1 + .15, H1 / 2, i); add(new THREE.BoxGeometry(cw, .1, .1), pm, ac, H1 + .15, i).rotation.z = 0; }
    add(new THREE.BoxGeometry(.1, .12, ci1 - ci0), pm, c1 + .15, H1, (ci0 + ci1) / 2); add(new THREE.BoxGeometry(.1, .12, ci1 - ci0), pm, c0 - .05, H0, (ci0 + ci1) / 2);
    { const g = CARS.sedan(0xf2f2f0, { suv: true }); g.position.copy(L(ac, 0, ci0 + 3.2)); root.add(g); }
    for (let i = 14.8, k = 0; i <= 28; i += 3.4, k++) { const p = L(OFFICE_RIGHT + 1.0, 0, i); NATURE.clip(par, p.x, NATURE.clayPot(par, p.x, 0, p.z, .46), p.z, "tops", k, 1.08); }
  }
  const bloom = lam(0xd8261c), bloom2 = lam(0xf04a2a);
  const flame = (a, i, s, red, ht = 1) => ntree(a, i, s * (red ? .62 : .78) * (1 + (ht - 1) * .45), red ? "flame" : "big");   // (v132) phượng / big shade tree
  for (const [a, i, s] of []) flame(a, i, s);   // (the rear yard is drawn by buildOfficeRear)

  /* ---------- front fence (ảnh cổng): cream base wall and pillars, white vertical-bar railings ---------- */
  const L0 = Math.hypot(SITE.officeEdge[1][0] - SITE.officeEdge[0][0], SITE.officeEdge[1][1] - SITE.officeEdge[0][1]);
  const cream = lam(0xefe6cc), creamD = lam(0xe2d6b4);
  const globeM = new THREE.MeshLambertMaterial({ color: 0xf3ead2, emissive: 0x4a4236 });
  const railT = tex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f4f6f7"; for (let x = 4; x < w; x += 16) g.fillRect(x, 0, 6, h); g.fillRect(0, 0, w, 8); g.fillRect(0, h - 10, w, 10); });
  for (const [a0, a1] of [[OFFICE_RIGHT, -5.4], [GX + 6.6, 24.3]]) {
    const len = a1 - a0, mid = (a0 + a1) / 2;
    add(new THREE.BoxGeometry(len, .6, .32), cream, mid, .3, 0);
    add(new THREE.BoxGeometry(len, .08, .4), creamD, mid, .62, 0);
    const t = railT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 1.1, 1);
    const r = add(new THREE.PlaneGeometry(len, 1.45), lam(0xffffff, { map: t, alphaTest: .5, side: THREE.DoubleSide }), mid, 1.38, 0); r.castShadow = false;
    const np = Math.max(1, Math.round(len / 3.4));
    for (let k = 0; k <= np; k++) { const a = a0 + len * k / np; add(new THREE.BoxGeometry(.45, 2.25, .45), cream, a, 1.12, 0); add(new THREE.BoxGeometry(.55, .1, .55), creamD, a, 2.28, 0); if (k % 2 === 0) add(new THREE.SphereGeometry(.2, 12, 8), globeM, a, 2.52, 0).castShadow = false; }
  }

  /* ---------- along the left side fence (ảnh): stone rockery pond, media board with benches, red flame trees ---------- */
  const rockery = (pa, pi, sx = 1, sz = 1) => {                                            // hòn non bộ + hồ thủy sinh, tiered stone basin
    const grp = new THREE.Group(); grp.position.set(pa, 0, pi); grp.scale.set(sx, 1, sz); root.add(grp); const prev = par; par = grp; const ra = 0, ri = 0;
    const stoneT = tex(256, 64, (g, w, h) => { g.fillStyle = "#6f6d68"; g.fillRect(0, 0, w, h); const r = rng(5); for (let k = 0; k < 90; k++) { g.fillStyle = ["#8a8780", "#5e5c58", "#9a978f", "#74716b"][k % 4]; g.fillRect(r() * w, r() * h, 10 + r() * 22, 6 + r() * 12); } }, [4, 1]);
    const st = lam(0xffffff, { map: stoneT });
    add(new THREE.CylinderGeometry(1.15, 1.2, .35, 28), st, ra, .17, ri);
    add(new THREE.CylinderGeometry(.85, .9, .45, 28), st, ra, .55, ri);
    const wtr = add(new THREE.CylinderGeometry(.72, .72, .05, 28), new THREE.MeshPhongMaterial({ color: 0x2e5f4c, specular: 0xffffff, shininess: 80 }), ra, .76, ri); wtr.castShadow = false;
    for (const [dx, dz, c] of [[.3, .2, 0x4f9a3a], [-.35, .1, 0x5aa640], [.05, -.4, 0x4f9a3a], [-.1, .4, 0x66b04a]]) { const p = add(new THREE.CylinderGeometry(.16, .16, .02, 10), lam(c), ra + dx, .8, ri + dz); p.castShadow = false; }
    for (const [dx, dz] of [[.25, -.1], [-.3, -.25]]) add(new THREE.SphereGeometry(.07, 8, 6), lam(0xd94fa0), ra + dx, .86, ri + dz).castShadow = false;
    const rock = add(new THREE.DodecahedronGeometry(.4, 0), lam(0x55534f), ra + .15, 1.5, ri + .1); rock.scale.set(.6, 2.1, .55);
    const rock2 = add(new THREE.DodecahedronGeometry(.3, 0), lam(0x605d58), ra - .3, 1.2, ri - .1); rock2.scale.set(.6, 1.6, .5);
    par = prev;
  };
  { // hồ đá (ảnh): kidney-shaped two-tier basin of grey flagstone, water lilies, three standing stone pillars
    const stoneT = tex(256, 64, (g, w, h) => { g.fillStyle = "#2b2c2e"; g.fillRect(0, 0, w, h); const r = rng(9); for (let k = 0; k < 70; k++) { const x = r() * w, y = r() * h, sx = 14 + r() * 26, sy = 8 + r() * 14; g.fillStyle = ["#8d9196", "#a3a7ab", "#7b7f84", "#9a9da0"][k % 4]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx, y + r() * 4); g.lineTo(x + sx - r() * 5, y + sy); g.lineTo(x - r() * 4, y + sy - r() * 3); g.fill(); } }, [5, 1]);
    const st = lam(0xffffff, { map: stoneT });
    const kidney = (r1, r2, hgt, y, mat, open) => { const sh = new THREE.Shape(); for (let k = 0; k <= 48; k++) { const t = k / 48 * Math.PI * 2, rr = 1 + .22 * Math.cos(2 * t) - .12 * Math.cos(t); const x = Math.cos(t) * r1 * rr, z = Math.sin(t) * r2 * rr; k ? sh.lineTo(x, z) : sh.moveTo(x, z); }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: hgt, bevelEnabled: false, curveSegments: 24 }); geo.rotateX(-Math.PI / 2); const m = add(geo, mat, 22.2, y, 3.6); m.rotation.y = Math.PI / 2; return m; };
    kidney(2.6, 1.55, .32, 0, st); kidney(2.25, 1.25, .62, 0, st);
    const wtr = kidney(2.0, 1.05, .02, .58, new THREE.MeshPhongMaterial({ color: 0x3d5a40, specular: 0xffffff, shininess: 70 })); wtr.castShadow = false;
    for (const [dz, dy, h] of [[-.9, 0, 2.2], [0, 0, 2.9], [1.0, 0, 2.3]]) { const p = add(new THREE.BoxGeometry(.45, h, .55), lam(0x6a625a), 22.4 + (dz === 0 ? .25 : 0), .6 + h / 2, 3.6 + dz); p.rotation.y = dz * .3; }
    for (const [da, di] of [[-.5, -1.4], [.6, 1.5], [-.3, .5]]) { const l = add(new THREE.CylinderGeometry(.22, .22, .03, 10), lam(0x4f9a3a), 22.2 + da, .62, 3.6 + di); l.castShadow = false; }
    for (const [da, di] of [[.4, -.6], [-.6, 1.0]]) { for (let k = 0; k < 5; k++) { const b = add(new THREE.BoxGeometry(.05, .9, .05), lam(0x5aa640), 22.2 + da + (k - 2) * .08, 1.0, 3.6 + di); b.rotation.z = (k - 2) * .15; b.castShadow = false; } }
    add(new THREE.CylinderGeometry(.18, .18, .75, 12), new THREE.MeshPhongMaterial({ color: 0xbfc5c8, specular: 0xffffff, shininess: 80 }), 20.6, .38, 6.0);   // inox ashtray bin
  }
  if (0) for (const d of [-1.05, 1.05]) { const rk = add(new THREE.DodecahedronGeometry(.32, 0), lam(0x5a5853), 22.9 + (d > 0 ? .2 : -.15), 1.25, 3.5 + d); rk.scale.set(.7, 1.9, .6); }
  ntree(23.4, .9, 1.05, "compact");   /* (v225, ledat) smaller, tighter crown (was flame(23.4, .9, 1.7, false, 1.35)) */   // shade tree in the left front corner (replaces the pennant poles)
  /* ---- (v196, ảnh ledat) hòn non bộ at the front right corner (inside the side wall to the cold-storage truck park, behind the front fence):
     a raised garden in two tiers with crazy-paving flagstone retaining walls; pebble-mosaic steps with a red runner climb from the forecourt
     to a tall rockery of dark grey limestone spires with water streaks and a little pool; cycads (vạn tuế) around and behind it; big rounded
     granite boulders, black bollard garden lamps, agave, junipers, red ixora, saplings; frangipani on both sides. Along the fence towards
     the gate a lawn with the tall araucaria, a clipped round bush and potted plants on the paving. ---- */
  { const SR = rng(196), WL = OFFICE_RIGHT + .3, FI = .3;
    const T = (w, h, draw) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const crazyT = T(256, 256, (g, w, h) => { const r = rng(31); g.fillStyle = "#2e2b28"; g.fillRect(0, 0, w, h); const N = 5, cs = w / N, P = [];
      for (let y = 0; y <= N; y++) { P.push([]); for (let x = 0; x <= N; x++) { const e = x === 0 || x === N || y === 0 || y === N; P[y].push([x * cs + (e ? 0 : (r() - .5) * cs * .7), y * cs + (e ? 0 : (r() - .5) * cs * .7)]); } }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = [P[y][x], P[y][x + 1], P[y + 1][x + 1], P[y + 1][x]], cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
        g.fillStyle = ["#8d8577", "#a09684", "#7a7366", "#9a8e7a", "#b0a48e", "#6f6a62", "#9b8a72"][(r() * 7) | 0]; g.beginPath(); q.forEach((p, k) => { const px = cx + (p[0] - cx) * .88, py = cy + (p[1] - cy) * .88; k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fill();
        for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${r() < .5 ? "40,34,28" : "235,225,205"},.13)`; g.fillRect(cx + (r() - .5) * cs * .6, cy + (r() - .5) * cs * .6, 3 + r() * 8, 2 + r() * 5); } } });
    const grassT = T(128, 128, (g, w, h) => { g.fillStyle = "#5f8f3e"; g.fillRect(0, 0, w, h); const r = rng(12); for (let k = 0; k < 900; k++) { g.fillStyle = ["#4c7a32", "#6fa04a", "#7fa956", "#557f39", "#8a9a5a"][(r() * 5) | 0]; g.fillRect(r() * w, r() * h, 1 + r() * 2, 2 + r() * 4); } });
    const pebT = (red) => T(128, 128, (g, w, h) => { g.fillStyle = red ? "#7d4a3a" : "#8a857c"; g.fillRect(0, 0, w, h); const r = rng(red ? 7 : 8);
      for (let k = 0; k < 230; k++) { const x = r() * w, y = r() * h, rx = 3 + r() * 4, ry = 2 + r() * 3; g.fillStyle = red ? ["#b8705a", "#c98a6e", "#9e5a46", "#d9a088"][(r() * 4) | 0] : ["#eeeae2", "#d8d2c6", "#f6f3ec", "#c9c3b6", "#b5aea2"][(r() * 5) | 0];
        g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); } });
    const crazy = lam(0xffffff, { map: crazyT }), grass = lam(0xffffff, { map: grassT }), peb = lam(0xffffff, { map: pebT(false) }), pebR = lam(0xffffff, { map: pebT(true) });
    grassT.repeat.set(.5, .5);
    const pebRep = (m, rx, rz) => { const t2 = m.map.clone(); t2.needsUpdate = true; t2.repeat.set(rx, rz); return lam(0xffffff, { map: t2 }); };   // box faces: uv 0..1, so repeat by size (~0.45 m tiles)
    // raised beds: shape (along, inward) extruded up to h; caps grass, sides flagstone (uv in metres)
    const bed = (pts, h, top = grass, side = crazy) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
      const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 6 }); geo.rotateX(Math.PI / 2); geo.translate(0, h, 0);
      const m = new THREE.Mesh(geo, [top, side]); m.castShadow = true; m.receiveShadow = true; root.add(m); return m; };
    // step axis: from the forecourt up toward the corner
    const C = [-29.2, 8.3], w = [-Math.SQRT1_2, -Math.SQRT1_2], t = [Math.SQRT1_2, -Math.SQRT1_2], Q = (s, l) => [C[0] + w[0] * s + t[0] * l, C[1] + w[1] * s + t[1] * l];
    const H1 = .5, H2 = .9, SW = 1.25, RUN = 3.0;
    bed([[WL, 11.8], Q(0, -3.6), Q(0, -SW), Q(RUN, -SW), Q(RUN, SW), Q(0, SW), Q(0, 3.4), [-25.0, 3.6], [-23.9, FI], [WL, FI]], H1);   // tier 1 with the stair cut
    bed([[WL, 8.9], Q(RUN, -2.8), Q(RUN, 2.8), [-28.3, 1.8], [-28.0, FI], [WL, FI]], H2);                                          // tier 2 round the rockery
    bed([[-23.9, FI], [-11, FI], [-11, 2.6], [-13, 5.3], [-17, 6.9], [-21, 6.8], [-24.2, 5.4], [-25.4, 3.0]], .14);                 // lawn toward the gate, stone kerb
    // pebble-mosaic steps (red runner up the middle), flagstone cheeks where they stand out of the wall
    const ry = Math.atan2(w[0], w[1]), NS = 5, s0 = -.95, ds = (RUN - s0) / NS;
    for (let k = 0; k < NS; k++) { const top = (k + 1) * H2 / NS, sa = s0 + k * ds, len = RUN - sa + .02, p = Q(sa + len / 2, 0);
      const st = add(new THREE.BoxGeometry(SW * 2 - .04, top, len), [crazy, crazy, pebRep(peb, (SW * 2) / .45, len / .45), crazy, crazy, crazy], p[0], top / 2, p[1]); st.rotation.y = ry;
      const rp = Q(sa + ds / 2, 0), rr = add(new THREE.BoxGeometry(.62, .012, ds - .06), pebRep(pebR, 1.4, (ds - .06) / .45), rp[0], top + .006, rp[1]); rr.rotation.y = ry; rr.castShadow = false;
      const ep = Q(sa + .05, 0), ed = add(new THREE.BoxGeometry(SW * 2 - .02, .05, .1), crazy, ep[0], top - .02, ep[1]); ed.rotation.y = ry; ed.castShadow = false; }   // nosing
    for (const l of [-SW - .17, SW + .17]) { const p = Q(s0 / 2, l), ch = add(new THREE.BoxGeometry(.34, H1 - .04, -s0), crazy, p[0], (H1 - .04) / 2, p[1]); ch.rotation.y = ry; }
    // pebble apron at the head of the steps and a dry pebble stream from the rockery pool
    for (const [s, l, rx, rz] of [[RUN + .7, 0, 1.4, .9], [RUN + 1.6, -.4, .9, .7]]) { const p = Q(s, l), m = add(new THREE.CircleGeometry(1, 20), pebRep(peb, 4, 4), p[0], H2 + .006, p[1]); m.rotation.set(-Math.PI / 2, 0, -ry); m.scale.set(rx, rz, 1); m.castShadow = false; }
    /* rockery: dark grey limestone spires, pitted, with pale water streaks */
    const rockT = T(128, 256, (g, w2, h) => { g.fillStyle = "#3f3d3a"; g.fillRect(0, 0, w2, h); const r = rng(44);
      for (let k = 0; k < 160; k++) { g.fillStyle = ["#5e5a55", "#3a3835", "#6c6862", "#45423e"][(r() * 4) | 0]; g.fillRect(r() * w2, r() * h, 4 + r() * 14, 3 + r() * 10); }
      for (let k = 0; k < 26; k++) { const x = r() * w2, y = r() * h * .6, l = 30 + r() * 120; g.fillStyle = `rgba(225,226,220,${.18 + r() * .25})`; g.fillRect(x, y, 1.5 + r() * 3, l); }
      for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(15,14,12,${.25 + r() * .4})`; g.beginPath(); g.ellipse(r() * w2, r() * h, 1 + r() * 3, 1 + r() * 4, r() * 3, 0, 7); g.fill(); } });
    rockT.repeat.set(1, 1);
    const rockM = lam(0xffffff, { map: rockT }), rockM2 = lam(0xcfcac2, { map: rockT });
    const RC = [-33.7, 3.0];
    const spire = (da, di, h, r, m) => { const g = new THREE.CylinderGeometry(r * .28, r, h, 7, 6), pp = g.attributes.position, lx = Math.sin(da * 3 + di) * .35, lz = Math.cos(da * 2 - di) * .35;
      for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k), u = (y + h / 2) / h, f = 1 + .3 * Math.sin(x * 9.1 + y * 5.3 + z * 7.7 + da) * Math.cos(y * 3.3 - z * 4.1);
        pp.setXYZ(k, x * f + lx * u * u * r, y, z * f + lz * u * u * r); }
      g.computeVertexNormals(); const o = add(g, m, RC[0] + da, H2 + h / 2 - .05, RC[1] + di); o.castShadow = true; o.rotation.y = da * 5 + di; return o; };
    for (const [da, di, h, r] of [[0, 0, 4.3, .9], [.9, .6, 3.4, .72], [-.9, .4, 3.0, .78], [.4, -.8, 3.7, .7], [-.5, 1.2, 2.5, .62], [1.6, 1.3, 2.2, .58], [-1.4, -.6, 2.7, .62],
      [1.3, -.5, 2.9, .6], [.3, 1.8, 1.7, .55], [-1.8, 1.6, 1.5, .6], [2.0, .3, 1.6, .55], [-.2, -1.7, 2.9, .6], [.9, 2.3, 1.1, .5], [-1.0, 2.4, 1.0, .5], [2.4, -1.4, 1.4, .5], [-2.1, -1.6, 2.0, .55]])
      spire(da * 1.12, di * 1.12, h * 1.2, r * 1.3, (da * 10 + di * 7 | 0) % 3 ? rockM : rockM2);
    for (const [da, di, h, r] of [[.7, .9, 3.0, .6], [-.6, -.4, 3.4, .65], [1.9, 2.1, 1.3, .5], [-1.6, .2, 2.2, .55], [.2, .4, 5.0, .55]]) spire(da, di, h, r, rockM2);   // more peaks, the tallest ~5 m above the bed
    for (const [da, di, r] of [[0, .6, 1.5], [1.2, 1.4, 1.1], [-1.2, .9, 1.2], [.6, -1.1, 1.1], [-1.5, -1.2, 1.0], [2.0, 1.9, .8]]) { const b = add(new THREE.DodecahedronGeometry(r, 0), rockM, RC[0] + da, H2 + r * .35, RC[1] + di); b.scale.set(1, .6, .9); b.rotation.y = da + di; }
    // little pool at the foot, rimmed with stones; two water streaks running down the face into it (animated)
    const PC = [-31.7, 4.85];
    { const wtr = add(new THREE.CircleGeometry(.95, 24), new THREE.MeshPhongMaterial({ color: 0x35574c, specular: 0xbfe0dc, shininess: 90 }), PC[0], H2 + .12, PC[1]); wtr.rotation.x = -Math.PI / 2; wtr.scale.set(1.15, .85, 1); wtr.castShadow = false;
      const sg = new THREE.DodecahedronGeometry(.2, 0); for (let k = 0; k < 18; k++) { const an = k / 18 * Math.PI * 2, o = add(sg, rockM2, PC[0] + Math.cos(an) * 1.12, H2 + .1, PC[1] + Math.sin(an) * .86); o.scale.set(1.1, .7, .9); o.rotation.set(an, an * 2, 0); o.castShadow = false; }
      const fallT = T(32, 128, (g, w2, h) => { g.clearRect(0, 0, w2, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(240,248,250,${.25 + Math.random() * .5})`; g.fillRect(Math.random() * w2, Math.random() * h, 1 + Math.random() * 3, 8 + Math.random() * 30); } });
      const fallM = new THREE.MeshBasicMaterial({ map: fallT, transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide });
      for (const [da, di, hh, wd] of [[1.45, 1.55, 2.6, .35], [.85, 1.85, 1.8, .25]]) { const f = add(new THREE.PlaneGeometry(wd, hh), fallM, RC[0] + da, H2 + .1 + hh / 2, RC[1] + di); f.rotation.y = Math.PI / 4 + .2; f.castShadow = false; f.renderOrder = 2; }
      anim.push(tt => { fallT.offset.y = (tt * .9) % 1; }); }
    /* cycads (vạn tuế): scaly trunk, a crown of stiff arching fronds */
    const frondT = tex(64, 256, (g, w2, h) => { g.clearRect(0, 0, w2, h); g.strokeStyle = "#3f5a2c"; g.lineWidth = 3; g.beginPath(); g.moveTo(w2 / 2, h); g.lineTo(w2 / 2, 2); g.stroke();
      for (let y = 8; y < h - 3; y += 4) { const l = (w2 / 2 - 2) * Math.min(1, (h - y) / h * 1.7) * Math.min(1, y / 26); g.strokeStyle = (y / 4 | 0) % 2 ? "#2c5229" : "#3a6633"; g.lineWidth = 2; g.beginPath(); g.moveTo(w2 / 2, y); g.lineTo(w2 / 2 - l, y - 9); g.moveTo(w2 / 2, y); g.lineTo(w2 / 2 + l, y - 9); g.stroke(); } });
    const frondM = lam(0xffffff, { map: frondT, alphaTest: .4, side: THREE.DoubleSide });
    const frondG = (() => { const gg = new THREE.PlaneGeometry(.7, 2.2, 1, 8); gg.translate(0, 1.1, 0); const pp = gg.attributes.position; for (let k = 0; k < pp.count; k++) { const y = pp.getY(k) / 2.2; pp.setZ(k, y * y * .8); } gg.computeVertexNormals(); return gg; })();
    const barkT = tex(64, 128, (g, w2, h) => { g.fillStyle = "#4d4134"; g.fillRect(0, 0, w2, h); g.strokeStyle = "#2c241c"; g.lineWidth = 2; for (let y = 0; y < h; y += 10) for (let x = (y / 10 % 2) * 8; x < w2; x += 16) { g.strokeRect(x, y, 14, 9); } });
    const barkM = lam(0xffffff, { map: barkT });
    const cycad = (a, i, y0, th, s) => { const c = new THREE.Group(); c.position.set(a, y0, i); c.scale.setScalar(s); root.add(c);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(.3, .38, th, 9), barkM); tr.position.y = th / 2; tr.castShadow = true; c.add(tr);
      const cr = new THREE.Mesh(new THREE.SphereGeometry(.36, 8, 6), lam(0x6b5a3e)); cr.position.y = th + .05; c.add(cr);
      for (let k = 0; k < 30; k++) { const hold = new THREE.Group(); hold.position.y = th; hold.rotation.y = k * 2.399; c.add(hold);
        const f = new THREE.Mesh(frondG, frondM); f.rotation.x = (k % 3 === 0 ? .55 : k % 3 === 1 ? .95 : 1.3) + (k % 5) * .04; f.scale.setScalar(.85 + (k % 4) * .08); f.castShadow = true; hold.add(f); }
      return c; };
    for (const [a, i, y0, th, s] of [[-35.2, 6.4, H2, 2.4, 1.15], [-30.3, 1.7, H2, 1.8, 1.05], [-35.4, 1.2, H2, 1.3, .95], [-32.0, 7.0, H1, .9, .9], [-29.0, 3.4, H2, 1.1, .85]]) cycad(a, i, y0, th, s);
    /* boulders, juniper mounds, agave, red ixora, saplings, bollard lamps */
    const graniteT = T(64, 64, (g, w2, h) => { g.fillStyle = "#b3ada2"; g.fillRect(0, 0, w2, h); const r = rng(5); for (let k = 0; k < 260; k++) { g.fillStyle = ["#8f897e", "#cfc9be", "#9d968a", "#d9d4cb", "#7d776d"][(r() * 5) | 0]; g.fillRect(r() * w2, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    const granite = lam(0xffffff, { map: graniteT }), granite2 = lam(0xc9a98e, { map: graniteT });
    const boulder = (s, l, y, sx, sy, sz, m = granite) => { const g = new THREE.SphereGeometry(1, 14, 10), pp = g.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), yy = pp.getY(k), z = pp.getZ(k), f = 1 + .08 * Math.sin(x * 4 + yy * 3 + z * 5); pp.setXYZ(k, x * f, Math.max(yy, -.3) * f, z * f); }
      g.computeVertexNormals(); const p = Q(s, l), o = add(g, m, p[0], y + sy * .3, p[1]); o.scale.set(sx, sy, sz); o.rotation.y = s + l; return o; };
    boulder(1.1, -2.6, H1, .95, .78, .8); boulder(2.3, -3.8, H1, .7, .5, .6, granite2); boulder(.9, 1.9, H1, .62, .72, .6, granite2); boulder(1.7, 3.3, H1, 1.15, .55, .62); boulder(.6, 4.7, H1, .7, .5, .62, granite2); boulder(3.8, -1.9, H2, .5, .4, .45);
    { const p = Q(.6, 4.7); add(new THREE.BoxGeometry(.28, .28, .28), lam(0x2b2d2f), p[0], H1 + .55, p[1]); add(new THREE.ConeGeometry(.24, .2, 4), lam(0x2b2d2f), p[0], H1 + .79, p[1]).rotation.y = Math.PI / 4; }   // small stone lantern on the rock
    const jun = lam(0x2f5a34, { map: NATURE.foliage() }), lf = lam(0x4f8a3a, { map: NATURE.foliage() });
    for (const [s, l, r, y] of [[.5, -2.0, .75, H1], [.5, 2.1, .8, H1], [2.6, -1.9, .6, H2], [2.7, 1.9, .65, H2], [1.6, -5.2, .7, H1], [2.6, 4.6, .6, H1], [4.6, 2.6, .55, H2], [4.2, -3.1, .6, H2]]) { const p = Q(s, l), w = L(p[0], y, p[1]); NATURE.clip(par, w.x, y - .05, w.z, "mound", Math.abs(s * 9 + l * 5 | 0), r, .85); }
    const agave = (s, l, y, sc) => { const p = Q(s, l), g = new THREE.Group(); g.position.set(p[0], y, p[1]); g.scale.setScalar(sc); root.add(g); const am = lam(0x7f9d84);
      for (let k = 0; k < 16; k++) { const bl = new THREE.Mesh(new THREE.ConeGeometry(.07, .9, 4), am); bl.scale.z = .35; const hold = new THREE.Group(); hold.rotation.y = k * 2.4; g.add(hold); bl.position.set(0, .4, .18); bl.rotation.x = .25 + (k % 3) * .25; hold.add(bl); } };
    agave(RUN + .6, -.3, H2, 1.1); agave(.9, -4.4, H1, .7); agave(2.9, 5.6, H1, .75);
    for (const [s, l, y, sc] of [[2.2, 4.2, H1, .62], [.4, 6.2, H1, .55], [1.9, -6.0, H1, .5], [4.8, 4.0, H2, .55]]) { const sh = NATURE.shrub(root, ...Q(s, l), sc, "bougain"); sh.position.y = y; }   // red flowering shrubs
    for (const [s, l, y, sc] of [[1.6, 3.9, H1, .3], [4.6, 3.6, H2, .32], [2.4, -5.0, H1, .3]]) NATURE.tree(root, ...Q(s, l), sc, { kind: "round", y, seed: (s * 3 | 0) % 3 });   // young trees
    const lampP = new THREE.MeshPhongMaterial({ color: 0x1c1d1f, specular: 0x666666, shininess: 50 }), lampG = new THREE.MeshLambertMaterial({ color: 0xf2f2ea, emissive: 0x6b6658 });
    for (const [s, l, y] of [[.15, -1.62, H1], [.15, 1.62, H1], [1.9, -1.62, H1], [1.9, 1.62, H1], [.7, -4.5, H1], [1.0, 5.5, H1], [3.6, -3.0, H2], [3.5, 2.9, H2]]) { const p = Q(s, l);
      add(new THREE.CylinderGeometry(.085, .1, .62, 10), lampP, p[0], y + .31, p[1]); add(new THREE.CylinderGeometry(.11, .11, .2, 10), lampG, p[0], y + .72, p[1]).castShadow = false; add(new THREE.CylinderGeometry(.15, .13, .06, 10), lampP, p[0], y + .85, p[1]); }
    // frangipani (hoa sứ) both sides of the garden
    for (const [a, i, s] of [[-35.0, 13.6, .62], [-22.4, 1.4, .58]]) { const g = new THREE.Group(); g.position.set(a, 0, i); root.add(g); NATURE.tree(g, 0, 0, s, { kind: "round", seed: 1 });
      const fm = lam(0xf6eed2); for (let k = 0; k < 34; k++) { const an = k * 2.4, rr = .5 + (k % 5) * .22; const o = new THREE.Mesh(new THREE.SphereGeometry(.06, 5, 3), fm); o.position.set(Math.cos(an) * rr, 2.4 + (k % 3) * .35, Math.sin(an) * rr); g.add(o); } }
    // lawn: tall araucaria by the fence, a clipped round bush, potted plants on the paving along the kerb
    pine(-18.4, 2.2, 10.5);
    { const p = L(-15.0, 0, 4.2); NATURE.clip(par, p.x, 0, p.z, "mound", 1, 1.4, 1.2); }
    const glaze = lam(0x8c7a52), redPot = lam(0xb5452f), purple = lam(0xa772c9);
    for (const [a, i, big] of [[-21.6, 8.0, true], [-24.6, 8.9, false], [-19.0, 8.2, false], [-26.4, 10.6, false]]) { const pr = big ? .55 : .36;
      const p = L(a, 0, i), t = NATURE.clayPot(par, p.x, 0, p.z, pr * 1.02, big ? 0x8c7a52 : 0xb5523a); NATURE.clip(par, p.x, t - .02, p.z, "ball", Math.abs(a | 0), pr * 2.1);
      if (big) for (let k = 0; k < 44; k++) { const an = k * 2.4, rr = .2 + (k % 4) * .13; add(new THREE.SphereGeometry(.035, 5, 3), purple, a + Math.cos(an) * rr, pr * 1.07 + pr * 2.1 * (.68 + .52 * Math.sqrt(Math.max(0, 1 - (rr / (pr * 1.36)) ** 2))), i + Math.sin(an) * rr).castShadow = false; } }
    // big shade tree in a round stone planter on the forecourt by the side wall
    add(new THREE.CylinderGeometry(1.5, 1.55, .32, 24), crazy, -31.6, .16, 18.2); { const m = add(new THREE.CircleGeometry(1.4, 20), grass, -31.6, .33, 18.2); m.rotation.x = -Math.PI / 2; }
    ntree(-31.6, 18.2, 1.0, "round");
  }
  { const ba = 20.4, bi = 10.5, bw = 5.6,   /* (v197) stands on the paving in front of the planter */ bh = 2.6, by = 1.25;                          // bảng truyền thông (ảnh): steel-tube frame, 4 panels, slogan
    const boardT = tex(1120, 520, (g, w, h) => {
      g.fillStyle = "#14286b"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#1d3a8a"; g.fillRect(8, 8, w - 16, 76); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `800 40px ${FONT}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", w / 2 + 30, 38); g.font = `500 15px ${FONT}`; g.fillText("www.camranhport.vn", w / 2 + 30, 70);
      logo(g, 64, 44, 28);
      const P = [["#0f2a74", "#2d6fd0", "TẦM NHÌN"], ["#e6f2fb", "#9fd0f2", "LẤY KHÁCH HÀNG LÀM TRUNG TÂM"], ["#0c2a6e", "#1d5fbf", "CAM KẾT XÂY DỰNG VĂN HÓA"], ["#f4f6f8", "#dfe6ec", "NỘI QUY"]];
      P.forEach(([c0, c1, t], k) => { const x = 22 + k * 272, y = 100, pw = 252, ph = 320; const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
        const dark = k === 0 || k === 2; g.fillStyle = dark ? "#ffffff" : "#1d3a8a"; g.font = `800 17px ${FONT}`; g.fillText(t, x + pw / 2, y + 30, pw - 20);
        if (k === 0) { g.strokeStyle = "rgba(160,210,255,.8)"; g.lineWidth = 3; g.beginPath(); g.arc(x + pw / 2, y + 160, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(x + pw / 2, y + 160, 40, 0, 7); g.stroke(); }
        if (k === 1) { g.fillStyle = "#f2b33a"; g.font = `700 15px ${FONT}`; ["• PHẢN HỒI TÍCH CỰC", "• TẠO DỰNG NIỀM TIN"].forEach((l, n) => g.fillText(l, x + pw / 2, y + 110 + n * 34)); g.strokeStyle = "#1d3a8a"; g.lineWidth = 4; g.beginPath(); g.arc(x + pw / 2, y + 250, 40, 0, 7); g.stroke(); }
        if (k === 2) { g.fillStyle = "rgba(120,200,255,.9)"; g.fillRect(x + pw / 2 - 5, y + 170, 10, 90); g.beginPath(); g.arc(x + pw / 2, y + 160, 55, 0, 7); g.fill(); }
        if (k === 3) { g.fillStyle = "#7a8590"; for (let l = 0; l < 14; l++) g.fillRect(x + 18, y + 60 + l * 17, pw - 36 - (l % 4 === 3 ? 60 : 0), 5); } });
      g.fillStyle = "#1d3a8a"; g.fillRect(8, h - 86, w - 16, 78); g.fillStyle = "#fff"; g.font = `800 31px ${FONT}`; g.fillText("XÂY DỰNG VÀ PHÁT TRIỂN VĂN HÓA LẤY KHÁCH HÀNG LÀM TRUNG TÂM", w / 2, h - 47, w - 50);
    });
    const tube = new THREE.MeshPhongMaterial({ color: 0xcfd5da, specular: 0xffffff, shininess: 60 });
    add(new THREE.BoxGeometry(.1, bh, bw), lam(0x14286b), ba + .06, by + bh / 2, bi);
    const bp = add(new THREE.PlaneGeometry(bw, bh), lam(0xffffff, { map: boardT, side: THREE.DoubleSide }), ba - .02, by + bh / 2, bi); bp.rotation.y = -Math.PI / 2; bp.castShadow = false;
    for (const y of [by - .05, by + bh + .05]) { const t = add(new THREE.CylinderGeometry(.07, .07, bw + .2, 10), tube, ba + .02, y, bi); t.rotation.x = Math.PI / 2; }
    for (const d of [-bw / 2 - .1, bw / 2 + .1]) add(new THREE.CylinderGeometry(.07, .07, bh + .1, 10), tube, ba + .02, by + bh / 2, bi + d);
    for (const d of [-bw / 2 + .6, bw / 2 - .6]) add(new THREE.CylinderGeometry(.08, .08, by, 10), tube, ba + .02, by / 2, bi + d);
    // granite benches along the driveway in front of the garden kerb
    const granite = tex(64, 64, (g, w, h) => { g.fillStyle = "#cbc8c1"; g.fillRect(0, 0, w, h); const r = rng(3); for (let k = 0; k < 300; k++) { g.fillStyle = ["#9e9a92", "#e3e0da", "#8a867e", "#d8c9b4"][k % 4]; g.fillRect(r() * w, r() * h, 2, 2); } });
    const gm = lam(0xffffff, { map: granite });
    const bench = (a, i, col) => { const m = col ? lam(col) : gm; add(new THREE.BoxGeometry(.55, .1, 1.6), m, a, .46, i); const bk = add(new THREE.BoxGeometry(.08, .45, 1.6), m, a + .3, .82, i); bk.rotation.z = -.12;
      for (const e of [-.6, .6]) add(new THREE.BoxGeometry(.45, .42, .12), m, a, .21, i + e); };
    // (v198, ledat) benches along the left planters removed: they took up the walkway
    /* (v197, ảnh ledat) left-hand walk (seen walking in): a long raised planter with a pale-yellow rendered wall and a rounded green cap that
       runs from the media board back along the left fence and curves in at the far end round the big old flame tree; a dense clipped hedge
       along its front edge, behind it red cordylines, dark shrubs, young flamboyants and fruit trees, an ochre standing stone carved
       "Kiến tạo giá trị – Vững bước tương lai"; white railings on the boundary, then the tall weathered cream wall further in */
    { const FA = 24.15, I0 = 6.6;
      const front = new THREE.CatmullRomCurve3([[22.3, I0], [21.3, I0 + .5], [21.0, I0 + 2], [21.0, 20], [21.0, 33], [21.3, 37], [22.2, 40.5], [23.4, 43.2], [FA, 44.4]].map(p => new THREE.Vector3(p[0], 0, p[1])), false, "centripetal");
      const fp = front.getPoints(90).map(v => [v.x, v.z]);
      const sh = new THREE.Shape([[FA, I0]].concat(fp, [[FA, 44.4]]).map(p => new THREE.Vector2(p[0], p[1])));
      const PH = .62, wallM = lam(0xe9e5b4), soilM = lam(0x4a3a2c);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: PH, bevelEnabled: false, curveSegments: 4 }); geo.rotateX(Math.PI / 2); geo.translate(0, PH, 0);
      const pl = new THREE.Mesh(geo, [soilM, wallM]); pl.castShadow = pl.receiveShadow = true; root.add(pl);
      const cap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp.map(p => new THREE.Vector3(p[0] - .02, PH, p[1]))), 120, .1, 6, false), lam(0x2f9a5c)); cap.castShadow = false; root.add(cap);
      { const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fp.map(p => new THREE.Vector3(p[0] - .02, .03, p[1]))), 120, .05, 4, false), lam(0x9c9a86)); st.castShadow = false; root.add(st); }   // damp stain at the foot
      // clipped hedge (chuỗi ngọc) just inside the cap: overlapping flattened mounds
      const hedgeM = lam(0x5f9a3a, { map: NATURE.foliage() }), hedgeM2 = lam(0x76ad46, { map: NATURE.foliage() }), hg = new THREE.SphereGeometry(1, 10, 7);
      for (let d = 0; d < front.getLength(); d += .55) { const t = front.getUtoTmapping(0, d), p = front.getPoint(t), tg = front.getTangent(t), nx = tg.z, nz = -tg.x;   // inward normal
        const h = add(hg, (d * 7 | 0) % 3 ? hedgeM : hedgeM2, p.x + nx * .55, PH + .28, p.z + nz * .55); h.scale.set(.55, .36 + ((d * 13) % 1) * .06, .55); h.castShadow = false; }
      // inner planting
      const S2 = rng(197), cordM = lam(0x8c1f36), cordM2 = lam(0x5e2a45), dk = lam(0x2e5a2c, { map: NATURE.foliage() });
      const cordyline = (a, i, s) => { const g = new THREE.Group(); g.position.set(a, PH, i); g.scale.setScalar(s); root.add(g); add(new THREE.CylinderGeometry(.03, .04, .6, 5), lam(0x6b5a44), 0, .3, 0, g);
        for (let k = 0; k < 14; k++) { const lf = new THREE.Mesh(new THREE.BoxGeometry(.09, .012, .55), k % 3 ? cordM : cordM2); const hold = new THREE.Group(); hold.position.y = .6; hold.rotation.y = k * 2.4; g.add(hold); lf.position.set(0, .12, .24); lf.rotation.x = -.5 - (k % 3) * .25; hold.add(lf); } };
      for (const [a, i, s] of [[22.6, 9.0, 1.2], [23.3, 12.5, 1.0], [22.7, 19.5, 1.1], [23.4, 24.0, .9], [22.8, 29.8, 1.15], [23.2, 41.2, 1.0]]) cordyline(a, i, s);
      for (let i = I0 + 1.2; i < 43; i += 1.0) { const a = 22.5 + S2() * 1.4; if (Math.abs(i - 16.8) < 1.0) continue; const big = S2() < .45, p = L(a, 0, i); S2(); NATURE.clip(par, p.x, PH, p.z, "mound", i | 0, big ? .8 : .6 + S2() * .3, big ? 1.5 : 1 + S2() * .4).castShadow = false; }   // dense shrubs, some tall
      for (const [a, i, s, k] of [[23.2, 8.3, .55, "flame"], [23.4, 21.5, .5, "flame"], [23.1, 27.0, .5, "round"], [23.5, 31.5, .48, "round"], [23.5, 18.6, .55, "round"], [23.6, 11.3, .42, "round"], [23.0, 24.6, .4, "round"], [23.6, 39.8, .5, "round"], [23.7, 33.8, .4, "flame"]]) NATURE.tree(root, a, i, s, { kind: k, y: PH, seed: (i | 0) % 3 });   // young flamboyants (staked) and fruit trees
      for (const i of [8.3, 21.5]) for (const [x, z] of [[.4, 0], [-.2, .35], [-.2, -.35]]) { const st = add(new THREE.CylinderGeometry(.025, .025, 2.4, 5), lam(0xc8b89a), 23.2 + x * .5, PH + 1.1, i + z * .5); st.rotation.z = x * .4; st.rotation.x = z * .4; }
      // ochre standing stone with the carved motto
      { const sa = 22.25, si = 16.8;
        const rk = add(new THREE.DodecahedronGeometry(.5, 1), lam(0xc7a46b, {}), sa + .15, PH + .8, si); rk.scale.set(.42, 1.75, .78);
        const txt = tex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = "center"; g.fillStyle = "#7a2416"; g.font = `italic 700 54px "Times New Roman", serif`;
          ["Kiến", "tạo", "giá", "trị"].forEach((s, k) => g.fillText(s, w * .3, 110 + k * 78)); g.fillStyle = "#b4581e"; g.font = `italic 600 40px "Times New Roman", serif`; ["Vững", "bước", "tương", "lai"].forEach((s, k) => g.fillText(s, w * .72, 150 + k * 70)); });
        const tp = add(new THREE.PlaneGeometry(.62, 1.24), lam(0xffffff, { map: txt, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), sa - .07, PH + .85, si); tp.rotation.y = -Math.PI / 2; tp.castShadow = false; }
      // boundary: white railings on a low cream wall in front, the tall weathered cream wall further in
      const railT = tex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f4f5f2"; for (let x = 4; x < w; x += 18) g.fillRect(x, 0, 7, h); g.fillRect(0, 0, w, 9); g.fillRect(0, h - 10, w, 10); }); railT.wrapS = THREE.RepeatWrapping; railT.repeat.set(26 / 1.2, 1);
      { const r = add(new THREE.PlaneGeometry(26, 1.1), lam(0xffffff, { map: railT, alphaTest: .5, side: THREE.DoubleSide }), FA + .05, PH + .55, I0 - 1 + 13); r.rotation.y = Math.PI / 2; r.castShadow = false;
        for (let i = I0 - 1; i <= I0 + 25.1; i += 2.6) add(new THREE.BoxGeometry(.08, 1.15, .08), lam(0xf4f5f2), FA + .05, PH + .57, i); }
      const oldT = tex(256, 128, (g, w, h) => { g.fillStyle = "#e2d9b8"; g.fillRect(0, 0, w, h); const r = rng(77); for (let k = 0; k < 60; k++) { const x = r() * w, ww = 4 + r() * 14, hh = 30 + r() * 90; const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, "rgba(90,85,70,.35)"); gr.addColorStop(1, "rgba(90,85,70,0)"); g.fillStyle = gr; g.fillRect(x, 0, ww, hh); }
        for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(70,80,60,.18)"; g.fillRect(r() * w, h - 10 - r() * 30, 6 + r() * 20, 10 + r() * 30); } }); oldT.wrapS = THREE.RepeatWrapping; oldT.repeat.set(3, 1);
      add(new THREE.BoxGeometry(.3, 3.4, 22), lam(0xffffff, { map: oldT }), FA + .2, 1.7, 43);
    }
    add(new THREE.CylinderGeometry(.16, .16, .7, 12), new THREE.MeshPhongMaterial({ color: 0xbfc5c8, specular: 0xffffff, shininess: 80 }), ba - 1.2, .35, bi - 6.2);   // inox bin
  }
  { // yellow retractable (accordion) gate folded against the left pillar, "WELCOME" box
    const y = lam(0xd9b45a), yd = lam(0xc49a3e);
    for (let k = 0; k < 9; k++) { add(new THREE.BoxGeometry(.06, 1.9, .06), k % 2 ? y : yd, 19.0 + k * .13, 1.05, .9 + (k % 2) * .18); const d = add(new THREE.BoxGeometry(.13, .05, .3), yd, 19.06 + k * .13, 1.9, .99); d.rotation.y = k % 2 ? .5 : -.5; }
    add(new THREE.BoxGeometry(1.3, .2, .5), y, 19.55, 2.05, .99); add(new THREE.BoxGeometry(.7, 2.1, .5), y, 18.8, 1.05, .99);
    for (let k = 0; k < 6; k++) { const w = add(new THREE.CylinderGeometry(.07, .07, .06, 10), lam(0xb33a2a), 19.0 + k * .22, .07, .99); w.rotation.x = Math.PI / 2; }
  }
  { // driveway along the left side: worn, cracked concrete between the garden and the tiled forecourt
    const crackT = tex(256, 256, (g, w, h) => { g.fillStyle = "#b3ada3"; g.fillRect(0, 0, w, h); const r = rng(21); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() < .5 ? "90,85,78" : "210,205,196"},.18)`; g.fillRect(r() * w, r() * h, 3 + r() * 8, 3 + r() * 8); }
      g.strokeStyle = "rgba(70,66,60,.3)"; g.lineWidth = .8; for (let k = 0; k < 18; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let n = 0; n < 6; n++) { x += (r() - .5) * 40; y += (r() - .5) * 40; g.lineTo(x, y); } g.stroke(); } }, [2, 8]);
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 54), lam(0xa3988c /* (v255, ảnh) old brown-grey lane, not cream */, { map: crackT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); dw.rotation.x = -Math.PI / 2; dw.position.set(18.9, .06, 33); dw.receiveShadow = true; root.add(dw);
    // (v130) ledat: bỏ vạch viền trắng trên sân
  }
  /* (v226, ledat) the phượng row on the left, rebuilt ("phuong" kind, nature.js) and moved right up against the Dacinco-side wall */
  for (const [a, i, sc] of [[23.65, 17.5, .74], [23.6, 36.5, 1.0], [23.6, 55, .82]]) ntree(a, i, sc, "phuong");   /* (v197) the big old flame tree at the planter's curved end */   // fewer, taller flame trees (thưa ra)
  /* ---------- (v225, 4 ảnh ledat) CÔNG TRÌNH NỮ CÔNG on the wing's left side: brown vertical wood-slat wall with blue 3D letters
     "CẢNG CAM RANH", ship logo and a big "35 NĂM"; a wooden bench band "CÔNG TRÌNH CỦA BAN NỮ CÔNG" in white; a row of white planters of red
     poinsettias on dark granite steps; in front a curved raised bed (cream kerb, pale-yellow cap) with purple-red foliage, small palms, a slim
     staked tree, a yellow tecoma (hoa chuông vàng) and a big granite boulder painted "Phụ nữ Cảng Cam Ranh – Lan tỏa yêu thương" ---------- */
  { const fa = 12.1, fi = 44.5, fw = 7.4, fh = 4.4;
    const NC = rng(225);
    // -- slat wall: dark backing + 3D slats in two wood tones (one orange accent slat as in the photo)
    const woodT = (c0, c1) => tex(64, 256, (g, w, h) => { g.fillStyle = c0; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? c1 : "rgba(40,20,10,.18)"; g.fillRect(NC() * w, 0, 1 + NC() * 3, h); } });
    const mSlatA = lam(0xffffff, { map: woodT("#8a4f2c", "#a8653a") }), mSlatB = lam(0xffffff, { map: woodT("#76401f", "#94552f") }), mSlatO = lam(0xd2692a);
    add(new THREE.BoxGeometry(.2, fh, fw), lam(0x2e1a10), fa, fh / 2, fi);
    const NS = 30, sp = fw / NS, slatG = new THREE.BoxGeometry(.14, fh, sp * .55);
    for (let k = 0; k < NS; k++) { const s = add(slatG, k === 9 ? mSlatO : k % 2 ? mSlatA : mSlatB, fa + .17, fh / 2, fi - fw / 2 + sp * (k + .5)); s.castShadow = false; }
    add(new THREE.BoxGeometry(.32, .14, fw + .1), lam(0x5a3420), fa + .06, fh - .07, fi);    // top trim
    // -- letters, logo and "35 NĂM": canvas with a white rim, blue face and a navy extrusion so they read as raised 3D letters
    const signT = tex(1024, 480, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
      const raised = (txt, x, y, font) => { g.font = font; g.fillStyle = "#0b1660"; for (let d = 9; d > 0; d--) g.fillText(txt, x + d * .7, y + d); g.strokeStyle = "#f4f6ff"; g.lineWidth = 9; g.strokeText(txt, x, y); g.fillStyle = "#1f33c8"; g.fillText(txt, x, y); };
      // ship emblem: navy-rimmed ship, blue hull, sweeping waves
      const cx = 512; g.save(); g.lineJoin = "round";
      const shipPath = () => { g.beginPath(); g.moveTo(cx - 92, 98); g.lineTo(cx + 92, 98); g.lineTo(cx + 62, 140); g.lineTo(cx - 62, 140); g.closePath(); };
      g.fillStyle = "#0b1660"; g.fillRect(cx - 60, 62, 120, 38); g.fillRect(cx - 40, 36, 80, 28); g.fillRect(cx - 20, 18, 40, 20); g.fillRect(cx - 3, 4, 6, 16);
      g.strokeStyle = "#f4f6ff"; g.lineWidth = 6; g.strokeRect(cx - 60, 62, 120, 38); g.strokeRect(cx - 40, 36, 80, 28); g.strokeRect(cx - 20, 18, 40, 20);
      g.fillStyle = "#f4f6ff"; for (let x = cx - 50; x < cx + 50; x += 17) g.fillRect(x, 74, 9, 10); for (let x = cx - 30; x < cx + 30; x += 15) g.fillRect(x, 44, 8, 9);
      shipPath(); const hg = g.createLinearGradient(0, 98, 0, 140); hg.addColorStop(0, "#1c2f9e"); hg.addColorStop(1, "#2f6ee8"); g.fillStyle = hg; g.fill(); g.lineWidth = 6; g.stroke();
      for (const [dy, c] of [[0, "#1f33c8"], [16, "#2a5fe0"], [32, "#3f86f0"]]) { g.beginPath(); g.moveTo(cx - 135, 150 + dy); g.bezierCurveTo(cx - 70, 118 + dy, cx - 10, 176 + dy, cx + 40, 146 + dy); g.bezierCurveTo(cx + 80, 124 + dy, cx + 110, 140 + dy, cx + 140, 132 + dy);
        g.lineTo(cx + 132, 146 + dy); g.bezierCurveTo(cx + 70, 160 + dy, cx + 20, 186 + dy, cx - 135, 162 + dy); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = "#f4f6ff"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      raised("CẢNG CAM RANH", cx, 292, `800 92px ${FONT}`);
      raised("35", cx - 40, 458, `900 188px ${FONT}`);
      raised("NĂM", cx + 175, 458, `800 64px ${FONT}`);
      g.beginPath(); g.moveTo(cx - 150, 452); g.bezierCurveTo(cx - 90, 405, cx - 40, 470, cx + 60, 420); g.lineTo(cx + 64, 432); g.bezierCurveTo(cx - 20, 478, cx - 90, 430, cx - 150, 462); g.closePath();
      g.fillStyle = "#2a5fe0"; g.fill(); g.strokeStyle = "#f4f6ff"; g.lineWidth = 4; g.stroke();   // white-rimmed wave swept under the "3"
    });
    const sgn = add(new THREE.PlaneGeometry(5.8, 2.72), new THREE.MeshLambertMaterial({ map: signT, transparent: true, alphaTest: .05, emissive: 0x0d1a70, emissiveIntensity: .18, side: THREE.DoubleSide }), fa + .3, 3.0, fi); sgn.rotation.y = Math.PI / 2; sgn.castShadow = false;
    // -- wooden bench band with the white dedication line
    const benchT = tex(1024, 96, (g, w, h) => { g.fillStyle = "#c27c46"; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = NC() < .5 ? "rgba(120,62,25,.25)" : "rgba(235,170,110,.25)"; g.fillRect(NC() * w, NC() * h, 40 + NC() * 160, 1 + NC() * 2); }
      g.fillStyle = "rgba(0,0,0,.35)"; g.font = `700 40px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CÔNG TRÌNH CỦA BAN NỮ CÔNG", w / 2 + 2, h * .52 + 2); g.fillStyle = "#ffffff"; g.fillText("CÔNG TRÌNH CỦA BAN NỮ CÔNG", w / 2, h * .52); });
    const benchW = lam(0xc27c46), BL = fw * .88;
    add(new THREE.BoxGeometry(.5, .55, BL), benchW, fa + .49, 1.38, fi);
    add(new THREE.BoxGeometry(.6, .06, BL + .08), lam(0xd08a52), fa + .52, 1.68, fi);           // top plank, slightly overhanging
    const bp = add(new THREE.PlaneGeometry(BL, .55), lam(0xffffff, { map: benchT }), fa + .745, 1.38, fi); bp.rotation.y = Math.PI / 2; bp.castShadow = false;
    // -- dark speckled granite landing and steps
    const granT = tex(128, 32, (g, w, h) => { g.fillStyle = "#5f656a"; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { const v = NC(); g.fillStyle = v < .4 ? "#3a3e42" : v < .8 ? "#8d9397" : "#d2d6d6"; g.fillRect(NC() * w, NC() * h, 1 + NC() * 2, 1 + NC() * 2); } }, [4, 1]);
    const granM = lam(0xffffff, { map: granT }), SW = fw + 1.4;
    for (const [y, a0] of [[.45, 13.45], [.3, 13.8], [.15, 14.15]]) add(new THREE.BoxGeometry(a0 - (fa + .1), y, SW), granM, (a0 + fa + .1) / 2, y / 2, fi);
    // -- white ribbed planters with red poinsettias (crossed leaf cards)
    const poinT = tex(256, 192, (g, w, h) => { g.clearRect(0, 0, w, h);
      const leafP = (x, y, a, l, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .28, l, 0); g.quadraticCurveTo(l * .5, l * .28, 0, 0); g.fill(); g.strokeStyle = "rgba(60,0,10,.45)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); };
      for (let k = 0; k < 26; k++) leafP(20 + NC() * 216, 120 + NC() * 60, -Math.PI / 2 + (NC() - .5) * 2.6, 34 + NC() * 20, NC() < .5 ? "#1f4a22" : "#2d6a2c");
      for (let c = 0; c < 6; c++) { const x = 30 + c * 39 + NC() * 10, y = 50 + NC() * 50;
        for (let k = 0; k < 9; k++) leafP(x, y, k / 9 * 6.28 + NC() * .3, 26 + NC() * 18, ["#b8102a", "#d01830", "#9a0c22", "#e0283a"][k % 4]);
        g.fillStyle = "#e8c43a"; g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); } });
    const poinM = lam(0xffffff, { map: poinT, alphaTest: .45, side: THREE.DoubleSide }), potM = lam(0xf4f4f2), potG = new THREE.BoxGeometry(.34, .3, .74), rimG = new THREE.BoxGeometry(.38, .05, .78);
    const cardG = new THREE.PlaneGeometry(.92, .56);
    for (let k = 0; k < 8; k++) { const i = fi - 3.5 + k * 1.0;
      add(potG, potM, 13.05, .6, i); add(rimG, potM, 13.05, .77, i);
      for (const r of [Math.PI / 2, Math.PI / 2 + .7, Math.PI / 2 - .7]) { const cd = add(cardG, poinM, 13.05, 1.0, i); cd.rotation.y = r; cd.castShadow = false; } }
    // -- curved raised bed: cream rendered kerb with a pale-yellow cap, dark soil
    const aB = 14.15, D = 1.95, i0 = 35.2, i1 = 53.6;
    const outline = (ins, sh = new THREE.Shape(), hole = false) => { const pts = [], n = 40, a0 = aB + (hole ? ins : 0), dd = D - ins * (hole ? 2 : 1), j0 = i0 + ins, j1 = i1 - ins;
      for (let k = 0; k <= n; k++) { const t = k / n, f = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 5))); pts.push(new THREE.Vector2(a0 + dd * f, -(j0 + (j1 - j0) * t))); }
      pts.push(new THREE.Vector2(a0, -j1), new THREE.Vector2(a0, -j0)); sh.setFromPoints(pts); return sh; };
    const bedLine = (t, ins) => { const f = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 5))); return [aB + (D - ins) * f, i0 + ins + (i1 - i0 - 2 * ins) * t]; };
    const kSh = outline(0); kSh.holes.push(new THREE.Path(outline(.2, new THREE.Shape(), true).getPoints()));
    const ext = (sh, d) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); geo.rotateX(-Math.PI / 2); return geo; };
    add(ext(kSh, .48), lam(0xf1ead6), 0, 0, 0);
    const cap = add(ext(kSh, .05), lam(0xe6c97c), 0, .48, 0); cap.castShadow = false;
    const soil = add(new THREE.ShapeGeometry(outline(.2, new THREE.Shape(), true)).rotateX(-Math.PI / 2), lam(0x4b3a2b), 0, .42, 0); soil.castShadow = false;
    // purple-red foliage (Iresine) along the kerb, green and variegated shrubs behind: low mounds + crossed alpha leaf cards for a ragged leafy edge
    const leafCards = (cols, vein, w = 256, h = 160) => tex(w, h, (g) => { g.clearRect(0, 0, w, h);
      for (let k = 0; k < 120; k++) { const x = 8 + NC() * (w - 16), y = h * .25 + Math.pow(NC(), .7) * h * .72, a = -Math.PI / 2 + (NC() - .5) * 2.4, l = 12 + NC() * 14;
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[k % cols.length]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .32, l, 0); g.quadraticCurveTo(l * .5, l * .32, 0, 0); g.fill();
        if (vein) { g.strokeStyle = vein; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1, 0); g.lineTo(l * .85, 0); g.stroke(); } g.restore(); } });
    const cardM = t => lam(0xffffff, { map: t, alphaTest: .45, side: THREE.DoubleSide });
    const purC = cardM(leafCards(["#5a1634", "#7a1f46", "#4a1028", "#8e2a55", "#6a1a3e"], "#e2478e")), varC = cardM(leafCards(["#5f8f2e", "#9fbf48", "#d6cf68", "#4f7f2a", "#b8c860"], "#eee49a")), grnC = cardM(leafCards(["#2f6a32", "#3f8a3a", "#24552a", "#4c9a40"], null));
    const purM = lam(0x4a1630), varM = lam(0x5f8a34), grnM = lam(0x2c5a2e);
    const ballG = new THREE.SphereGeometry(1, 7, 5), cG = new THREE.PlaneGeometry(1, 1); cG.translate(0, .5, 0);
    const clump = (m, cm, a, i, y, w, h) => { const b = add(ballG, m, a, y + h * .2, i); b.scale.set(w * .45, h * .35, w * .45); b.castShadow = false;
      for (let k = 0; k < 3; k++) { const c = add(cG, cm, a, y, i); c.scale.set(w, h, 1); c.rotation.y = k * 1.05 + NC() * .4; c.castShadow = false; } };
    for (let k = 0; k <= 34; k++) { const [a, i] = bedLine(k / 34, .4); clump(purM, purC, a, i, .42, .75 + NC() * .2, .5 + NC() * .15); }
    for (let k = 0; k <= 22; k++) { const [a, i] = bedLine(.03 + k / 22 * .94, .9); clump(purM, purC, a, i, .42, .8, .6 + NC() * .15); }
    for (const [a, i, r] of [[14.9, 41.4, 1.0], [15.0, 42.5, .9], [14.6, 37.9, .9], [14.9, 52.3, .8], [14.4, 36.1, .8]]) clump(varM, varC, a, i, .42, r * 1.2, r);
    for (const [a, i, r] of [[14.5, 44.4, .9], [14.6, 47.9, 1.0], [14.5, 50.1, .85], [14.4, 40.3, .75]]) clump(grnM, grnC, a, i, .42, r * 1.2, r);
    // small palms at the far end, a slim staked tree, the yellow tecoma (hoa chuông vàng) by the boulder
    for (const [a, i, h] of [[14.7, 50.3, 2.5], [14.5, 52.4, 3.0]]) palm(a, i, h);
    ntree(14.9, 48.2, .62, "airy");
    for (const [x, z] of [[.6, 0], [-.3, .5], [-.3, -.5]]) { const st = add(new THREE.CylinderGeometry(.035, .035, 2.4, 5), lam(0xc8b89a), 14.9 + x * .45, 1.4, 48.2 + z * .45); st.rotation.z = x * .45; st.rotation.x = z * .45; st.castShadow = false; }
    ntree(15.1, 36.9, 1.45, "chuong");
    // -- granite boulder with red calligraphy and the red bird motif
    const graT = tex(256, 256, (g, w, h) => { g.fillStyle = "#bdb6a9"; g.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { const v = NC(); g.fillStyle = v < .35 ? "#8f887d" : v < .7 ? "#d9d3c8" : v < .9 ? "#a49c90" : "#6e675f"; g.fillRect(NC() * w, NC() * h, 1 + NC() * 2, 1 + NC() * 2); }
      for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(90,84,76,.12)"; g.beginPath(); g.ellipse(NC() * w, NC() * h, 20 + NC() * 40, 10 + NC() * 30, NC() * 3, 0, 6.3); g.fill(); } }, [2, 1]);
    const RX = .46, RY = .84, RZ = .78;
    const deform = (x, y, z, r) => { const tp = (1 - .1 * Math.max(0, y)) * (1 + .08 * Math.max(0, -y)); return [x * RX * r * tp, (y < -.82 ? -.82 : y) * RY, z * RZ * r * tp]; };
    const bG = new THREE.SphereGeometry(1, 22, 16); { const P = bG.attributes.position;
      for (let v = 0; v < P.count; v++) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), nz = 1 + .035 * Math.sin(x * 7 + y * 5) * Math.cos(z * 6 - y * 3); const q = deform(x * nz, y, z * nz, 1); P.setXYZ(v, q[0], q[1], q[2]); }
      bG.computeVertexNormals(); }
    const BA = 14.95, BI = 39.4, BY = .42 + .82 * RY;
    add(bG, lam(0xffffff, { map: graT }), BA, BY, BI);
    const callT = tex(512, 640, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#d8141e"; g.textAlign = "center"; g.textBaseline = "middle";
      const F = s => `italic 600 ${s}px "Segoe Script", "Brush Script MT", "Dancing Script", "Lucida Handwriting", cursive`;
      g.font = F(92); g.fillText("Phụ nữ", w / 2, 92); g.font = F(64); g.fillText("Cảng Cam Ranh", w / 2, 222); g.font = F(66); g.fillText("Lan tỏa", w / 2, 338); g.font = F(82); g.fillText("yêu thương", w / 2, 460);
      g.strokeStyle = "#d8141e"; g.lineCap = "round"; g.lineWidth = 7; g.beginPath(); g.moveTo(150, 540); g.bezierCurveTo(200, 600, 260, 590, 300, 556); g.stroke();   // bird body
      g.lineWidth = 6; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(262 + k * 6, 572); g.quadraticCurveTo(300 + k * 14, 520 - k * 10, 330 + k * 16, 486 - k * 14); g.stroke(); }   // feathered wing
      g.lineWidth = 5; g.beginPath(); g.moveTo(150, 540); g.quadraticCurveTo(132, 520, 118, 530); g.stroke(); g.beginPath(); g.moveTo(300, 556); g.lineTo(350, 566); g.stroke(); });
    const dG = new THREE.PlaneGeometry(1, 1, 14, 16); { const P = dG.attributes.position, W = 1.15, H = 1.42, yc = .08;
      for (let v = 0; v < P.count; v++) { const u = P.getX(v) * W / RZ, yy = (P.getY(v) * H) / RY + yc, zz = -u, x0 = Math.sqrt(Math.max(.01, 1 - zz * zz - yy * yy)); const q = deform(x0, yy, zz, 1.045); P.setXYZ(v, q[0], q[1], q[2]); }
      dG.computeVertexNormals(); }
    const dc = add(dG, lam(0xffffff, { map: callT, transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -2 }), BA, BY, BI); dc.castShadow = false;
    // small black garden spotlights on the kerb (as in the photos)
    for (const t of [.18, .5, .8]) { const [a, i] = bedLine(t, .12); add(new THREE.CylinderGeometry(.05, .06, .14, 8), lam(0x1d1f22), a, .6, i); const hd = add(new THREE.CylinderGeometry(.07, .05, .14, 8), lam(0x1d1f22), a - .05, .72, i); hd.rotation.z = .9; }
    // steps up to the wing's side colonnade (dark granite)
    for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(1.6 - k * .45, .17, 4), lam(0x767b80), 11.2 + .8 - k * .22, .08 + k * .17, 35.2);
    // (v255, ảnh ledat) big dense shade tree in a round bed of dark crazy-paved stone filled with river pebbles, at the building's front-left corner
    { const TA = 14.4, TI = 27.2, r = rng(255);
      const crz = tex(1024, 80, (g, w, h) => { const S = []; for (let k = 0; k < 95; k++) S.push([r() * w, r() * h, 70 + r() * 42]); const D = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 1e9, b = 1e9, c = 0; for (const s of S) { let dx = Math.abs(x - s[0]); if (dx > w / 2) dx = w - dx; const dy = (y - s[1]) * 1.2, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; c = s[2]; } else if (d < b) b = d; }
          const j = b - a < 3.2, v = j ? 26 : c + ((x * 7 + y * 13) % 9), o = (y * w + x) * 4; D.data[o] = v; D.data[o + 1] = v * .99; D.data[o + 2] = v * .95; D.data[o + 3] = 255; } g.putImageData(D, 0, 0); });
      add(new THREE.CylinderGeometry(1.86, 1.94, .55, 40, 1, true), lit(0xffffff, .12, { map: crz }), TA, .275, TI); add(new THREE.RingGeometry(1.6, 1.86, 40).rotateX(-Math.PI / 2), lam(0x6e6b65), TA, .55, TI);
      add(new THREE.CircleGeometry(1.62, 32).rotateX(-Math.PI / 2), lam(0x5c5246), TA, .5, TI);
      const pb = new THREE.DodecahedronGeometry(.13, 0), pm = [0xa39a8b, 0x8a8378, 0xb9b0a1, 0x77716a].map(c => lam(c, {}));
      for (let k = 0; k < 150; k++) { const q = r() * 6.283, d = .35 + 1.2 * Math.sqrt(r()), m = add(pb, pm[k % 4], TA + Math.cos(q) * d, .54, TI + Math.sin(q) * d); m.scale.set(.7 + r() * .8, .5 + r() * .4, .7 + r() * .6); m.rotation.y = r() * 6; m.castShadow = false; }
      clump(grnM, grnC, TA + .75, TI - .3, .5, .8, .55); clump(varM, varC, TA - .7, TI + .5, .5, .7, .45); clump(grnM, grnC, TA - .2, TI - .85, .5, .6, .4);
      { const t = ntree(TA + .25, TI, 1.02, "dome"); t.material = t.material.clone(); t.material.color.multiplyScalar(.82); } }
    // planting bed round the masts and the glass tower: clipped lime hedge behind a curved white kerb (cut short on the left: the biểu trưng stands there, tet2027.js)
    { const E = [[5.98, 30.9], [5.98, 28.95], [5.75, 28.25], [5.1, 27.75], [4.1, 27.3], [3, 27.05], [1.9, 27.1], [1.05, 27.4], [.45, 27.8], [.1, 28.6], [0, 30.9]]   /* (v256, ảnh) ends at the tower: the ramp up to the lobby starts there */, crv = new THREE.CatmullRomCurve3(E.map(p => new THREE.Vector3(p[0], 0, p[1])), false, "catmullrom", .5), P = crv.getPoints(48);
      const shp = d => { const c = [1.2, 30.4], s = new THREE.Shape(); P.forEach((p, k) => { const l = Math.hypot(p.x - c[0], p.z - c[1]) || 1, x = p.x - (p.x - c[0]) / l * d, z = p.z - (p.z - c[1]) / l * d; k ? s.lineTo(x, -z) : s.moveTo(x, -z); }); return s; };
      add(ext(shp(0), .3), lit(0xf3f2ec, .25), 0, 0, 0); const hm = lit(0x86aa3a, .16, { map: NATURE.foliage() }); const hb = add(ext(shp(.22), .62), lit(0x4f7426, .1), 0, 0, 0); hb.castShadow = false;
      const ln = new THREE.SphereGeometry(1, 7, 5), r = rng(256), inB = (a, i) => { let c = false; for (let k = 0, j = P.length - 1; k < P.length; j = k++) { const p = P[k], q = P[j]; if ((p.z > i) !== (q.z > i) && a < (q.x - p.x) * (i - p.z) / (q.z - p.z) + p.x) c = !c; } return c; };
      const near = (a, i) => { let d = 9; for (const p of P) d = Math.min(d, Math.hypot(p.x - a, p.z - i)); return d; };
      for (let a = -3.8; a < 6.1; a += .4) for (let i = 26.6; i < 30.9; i += .4) { const x = a + (r() - .5) * .16, z = i + (r() - .5) * .16; if (!inB(x, z) || near(x, z) < .34 || Math.hypot(x + .4, z - 31.4) < 3.55) continue; const m = add(ln, hm, x, .6, z); m.scale.set(.34, .17 + r() * .07, .34); m.rotation.y = r() * 6; m.castShadow = false; }
      for (const p of P) { const l = Math.hypot(p.x - 1.2, p.z - 30.4) || 1, m = add(ln, hm, p.x - (p.x - 1.2) / l * .36, .47, p.z - (p.z - 30.4) / l * .36); m.scale.set(.2, .24, .2); m.castShadow = false; } }
    // (v256, ảnh ledat) tiled ramp from the forecourt up to the lobby landing, between the glass tower and the front column of the canopy
    { const A1 = .9, A0 = -3.92, H = .75, In = [[.9, 27.45], [-.4, 27.55], [-1.6, 27.8], [-2.7, 28.4], [-3.92, 28.7]], Ou = [[.9, 25.1], [-.4, 25.3], [-1.6, 25.55], [-2.7, 25.6], [-3.92, 25.6]];
      const at = (Q, a) => { for (let k = 1; k < Q.length; k++) if (a >= Q[k][0] - 1e-6) { const t = (a - Q[k][0]) / (Q[k - 1][0] - Q[k][0]); return Q[k][1] + (Q[k - 1][1] - Q[k][1]) * t; } return Q[Q.length - 1][1]; };
      const yA = a => { const t = (A1 - a) / (A1 - A0); return .06 + (H - .055) * t; }, N = 16, pos = [], uv = [], idx = [], sp = [], si = [], kp = [], ki = [];
      for (let k = 0; k <= N; k++) { const a = A1 + (A0 - A1) * k / N, i0 = at(Ou, a), i1 = at(In, a), y = yA(a); for (let j = 0; j <= 4; j++) { const i = i0 + (i1 - i0) * j / 4; pos.push(a, y, i); uv.push(a / 2.5, i / 2.5); if (k && j) { const b = k * 5 + j; idx.push(b - 6, b - 5, b - 1, b - 5, b, b - 1); } } sp.push(a, y, i0, a, 0, i0); if (k) { const b = k * 2; si.push(b - 2, b - 1, b, b, b - 1, b + 1); }
        const q = [[i1 - .02, 0], [i1 - .02, y + .24], [i1 + .2, y + .24], [i1 + .2, 0]]; q.forEach(([i, h]) => kp.push(a, h, i)); if (k) for (let j = 0; j < 3; j++) { const b = k * 4 + j; ki.push(b - 4, b - 3, b, b, b - 3, b + 1); } }
      const G = (p, ix, u) => { const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); e.setAttribute("uv", new THREE.Float32BufferAttribute(u || new Array(p.length / 3 * 2).fill(0), 2)); e.setIndex(ix); e.computeVertexNormals(); return e; };
      const rt = paveT.clone(); rt.needsUpdate = true; rt.repeat.set(1, 1);
      add(G(pos, idx, uv), lam(0xd6d4cf, { map: rt, side: THREE.DoubleSide }), 0, 0, 0); add(G(sp, si), lit(0xefe6cc, .2, { side: THREE.DoubleSide }), 0, 0, 0); const kM = lit(0xf3f2ec, .25, { side: THREE.DoubleSide }); add(G(kp, ki), kM, 0, 0, 0);
      const poly = (P, m, h, y) => { const s = new THREE.Shape(); P.forEach(([a, i], k) => k ? s.lineTo(a, -i) : s.moveTo(a, -i)); return add(ext(s, h), m, 0, y, 0); }, r = rng(260), hm = lit(0x7f9a3c, .14, { map: NATURE.foliage() }), hd = lit(0x4f7426, .1), ln = new THREE.SphereGeometry(1, 7, 5);
      // little bed between the tower, the ramp and the lobby glass
      poly([[-1.9, 28.1], [-2.7, 28.6], [-3.92, 28.9], [-3.92, 31.2], [-2.6, 31.2]], lit(0xf3f2ec, .2), .85, 0);
      for (let a = -3.75; a < -2.2; a += .36) for (let i = 28.9; i < 30.8; i += .36) { if (Math.hypot(a + .4, i - 31.4) < 3.6 || i < at(In, a) + .35) continue; const m = add(ln, hm, a, .9, i); m.scale.set(.3, .16 + r() * .06, .3); m.castShadow = false; }
      // rounded planter at the foot of the front column: pale yellow kerb, low green cover
      const pl = new THREE.CatmullRomCurve3([[-3.6, 25.5], [-3.0, 25.5], [-2.62, 25.3], [-2.55, 24.6], [-2.6, 23.75], [-3.0, 23.42], [-3.5, 23.45], [-3.62, 23.8]].map(p => new THREE.Vector3(p[0], 0, p[1])), true, "catmullrom", .5).getPoints(40), sc = k => pl.map(p => [-3.08 + (p.x + 3.08) * k, 24.47 + (p.z - 24.47) * k]);
      poly(sc(1), lit(0xf0e5c0, .22), .42, 0); poly(sc(.84), hd, .5, 0);
      for (let a = -3.5; a < -2.5; a += .24) for (let i = 23.6; i < 25.4; i += .26) { const x = a + (r() - .5) * .1, z = i + (r() - .5) * .1; let c = false; const Q = sc(.84); for (let k = 0, j = Q.length - 1; k < Q.length; j = k++) if ((Q[k][1] > z) !== (Q[j][1] > z) && x < (Q[j][0] - Q[k][0]) * (z - Q[k][1]) / (Q[j][1] - Q[k][1]) + Q[k][0]) c = !c; if (!c) continue; const m = add(ln, hm, x, .52, z); m.scale.set(.25, .13 + r() * .08, .25); m.castShadow = false; } }
    // ground floor under the LED screen: cream wall flush with the storey above, two narrow windows on its outer return, a tall leafy shrub trained against it
    { bx(3.8, 4.85, 4.4, creamM, 7.1, 2.42, 33.2); bx(3.82, .05, .06, lit(0xcfc7b4, .2), 7.1, 4.78, 30.98).castShadow = false;
      const wt = tex(96, 192, (g, w, h) => { g.fillStyle = "#f4f6f5"; g.fillRect(0, 0, w, h); for (const x of [8, 51]) for (const [y, q] of [[8, 44], [58, 126]]) glassGrad(g, x, y, 37, q); });
      for (const i of [32.2, 34.1]) panel(1.0, 2.1, litT(wt, .25), 9.03, 2.2, i, -Math.PI / 2);
      add(new THREE.CylinderGeometry(.05, .08, 3.4, 6), lam(0x5d4c3c), 7.9, 1.7, 30.8);
      for (const [da, y, s] of [[.05, -.55, .44], [-.25, .35, .4], [.25, 1.0, .42], [-.05, 1.75, .38]]) { const p = L(7.9 + da, 0, 30.82), m = NATURE.tree(par, p.x, p.z, s, { kind: "round", y, seed: 1 }); m.rotation.y = 0; m.scale.z *= .16; } }   // flat against the wall, clear of the biểu trưng (back at i 30.5)
  }              // hàng phượng đỏ dọc rào
  par = sub(GX);
  /* ---------- gate: round pink pillars with globe lamps, swing gates, 35-year banner and pennants ---------- */
  const pink = new THREE.MeshPhongMaterial({ color: 0xc27556, specular: 0x332222, shininess: 25 });   // (v163, ảnh) terracotta, not pink
  const PR = -4.0, PC = (PR + 6.3) / 2, PW = 6.3 - PR;   // (v136, ảnh ledat) right pillar moved in: a motorbike lane runs between it and the guard house, under the roof
  for (const a of [PR, 6.3]) {
    { // (v135, ảnh cổng) turned column: stepped base, tapering shaft, a ring band, bulging capital with rolls, flat abacus
      const P = [[0, 0], [.7, 0], [.7, .18], [.62, .24], [.62, .42], [.54, .5], [.5, .62], [.47, 2.6], [.53, 2.66], [.53, 2.76], [.48, 2.82], [.55, 2.95], [.68, 3.12], [.72, 3.3], [.66, 3.45], [.7, 3.5], [.7, 3.6], [.6, 3.66], [.62, 3.74], [.5, 3.8], [0, 3.8]].map(([r, y]) => new THREE.Vector2(r, y));
      add(new THREE.LatheGeometry(P, 32), pink, a, 0, 0); }
    add(new THREE.CylinderGeometry(.18, .22, .25, 12), lam(0x9a7b3a), a, 3.85, 0);
    add(new THREE.SphereGeometry(.34, 18, 12), new THREE.MeshLambertMaterial({ color: 0xf3ead2, emissive: 0x5a5040 }), a, 4.2, 0);
  }
  const gateM = lam(0x5a2a26);
  // (v154, ledat) the brown swung-open gate leaf behind the right pillar removed
  const bannerT = tex(1024, 96, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#1565c0"); gr.addColorStop(1, "#1e88e5"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffffff"; g.fillRect(0, h - 10, w, 4);
    g.fillStyle = "#ffe082"; g.font = `900 44px ${FONT}`; g.textBaseline = "middle"; g.fillText("35", 12, h / 2 - 4); g.font = `600 16px ${FONT}`; g.fillText("năm", 66, h / 2 - 10);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = `800 23px ${FONT}`; g.fillText("CHÀO MỪNG KỶ NIỆM 35 NĂM THÀNH LẬP CÔNG TY CỔ PHẦN CẢNG CAM RANH", 565, 30, 880);
    g.fillStyle = "#ffe082"; g.font = `700 22px ${FONT}`; g.fillText("(01/11/1991 - 01/11/2026)", 565, 64);
  });
  const bnO = face(PW, 1.2, bannerT, PC, 4.9, -.05); bnO.material.side = THREE.FrontSide; add(new THREE.BoxGeometry(PW, 1.2, .04), lam(0x4a4e52), PC, 4.9, -.01).castShadow = false;   // (v91) back of the banner plain (v163, ảnh: dark grey frame seen from the yard)
  texFromImg(BANNER_OFFICE, bannerT, t => { bnO.material.map = t; bnO.material.needsUpdate = true; });   // (v88/v97) băng rôn thật ledat gửi (v97: was stuck inside the comment above)
  for (const a of [PR, 6.3]) add(new THREE.CylinderGeometry(.05, .05, 1.6, 6), lam(0xd6dadd), a, 4.9, 0);

  /* ---------- gatehouse (right of the gate): cream walls, overhanging flat roof with orange edge, maroon sign ---------- */
  const gA = -12, gI = 2.5, gW = 10.4, gD = 5, gH = 3.2;
  add(new THREE.BoxGeometry(gW, gH, gD), cream, gA, gH / 2, gI);
  add(new THREE.BoxGeometry(gW + .2, .45, .2), creamD, gA, .22, gI - gD / 2 - .05);
  const tileT = tex(128, 128, (g, w, h) => { g.fillStyle = "#c9d3d6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9fb0b6"; g.lineWidth = 2; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.stroke(); } }, [6, 3]);
  add(new THREE.BoxGeometry(gW + 2.7, .38, gD + 1.6), [lam(0xf3ecd6), lam(0xf3ecd6), lam(0xffffff, { map: tileT }), lam(0xf3ecd6), lam(0xf3ecd6), lam(0xf3ecd6)], gA + 1.15, gH + .2, gI - .3);           // roof slab overhangs towards the gate
  add(new THREE.BoxGeometry(gW + 2.8, .12, gD + 1.7), lam(0xd9843a), gA + 1.15, gH + .3, gI - .3);
  add(new THREE.BoxGeometry(gW + .1, .1, .05), lam(0xd9843a), gA, gH - .45, gI - gD / 2 - .03);
  const maroon = new THREE.MeshPhongMaterial({ color: 0x7e2420, specular: 0x442222, shininess: 40 });
  add(new THREE.BoxGeometry(2.1, 2.7, .5), maroon, -8, 1.35, gI - gD / 2 - .15);                          // maroon block at the corner
  add(new THREE.BoxGeometry(1.5, 1.5, .1), lam(0xffffff), -10.1, 1.9, gI - gD / 2 - .02);
  const gw = add(new THREE.PlaneGeometry(1.3, 1.3), lam(0x5d7686, { side: THREE.DoubleSide }), -10.1, 1.9, gI - gD / 2 - .08); gw.rotation.y = Math.PI;
  add(new THREE.BoxGeometry(1.6, .1, .3), creamD, -10.1, 1.1, gI - gD / 2 - .12);
  const signGate = tex(1024, 460, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8a2721"); gr.addColorStop(1, "#6e1c18"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawLogoPNG(g, 30, 30, 150);   // (v77) logo PNG không nền, nhỏ gọn ở góc trái
    const gold = g.createLinearGradient(0, 40, 0, 300); gold.addColorStop(0, "#f7e08a"); gold.addColorStop(.5, "#d4a73c"); gold.addColorStop(1, "#b8862a");
    g.fillStyle = gold; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `800 50px ${FONT}`; g.fillText("CÔNG TY CỔ PHẦN", 590, 80);
    g.font = `900 112px ${FONT}`; g.fillText("CẢNG CAM RANH", 540, 215);
    g.textAlign = "left"; g.fillStyle = "#f1d99a"; g.font = `500 22px ${FONT}`;
    g.fillText("Địa chỉ: số 29 Nguyễn Trọng Kỷ - TDP Đá Bạc - P. Cam Linh - T. Khánh Hòa - Việt Nam", 40, 340);
    g.fillText("Điện thoại: 02583.854307        MST: 4200272350        Web: www.camranhport.vn", 40, 390);
  });
  add(new THREE.BoxGeometry(4.7, 2.15, .14), lam(0xc9a24a), -13.8, 1.55, gI - gD / 2 - .07);
  whenLogo(signGate);
  face(4.5, 1.98, signGate, -13.8, 1.55, gI - gD / 2 - .15);
  for (let k = 0; k < 9; k++) add(new THREE.BoxGeometry(.12, 2.3, .14), lam(0xf4ecd2), -16.3 - k * .19, 1.6, gI - gD / 2 - .1);   // slatted screen
  for (const a of [-11.2, -16]) { const l = add(new THREE.BoxGeometry(.06, .06, .7), lam(0x333333), a, gH - .2, gI - gD / 2 - .35); l.castShadow = false; }
  // red/white striped post on the kerb
  const stripeT = tex(32, 128, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#d8322b"; g.fillRect(0, k * h / 8, w, h / 8); } });
  add(new THREE.CylinderGeometry(.07, .07, 2.4, 8), lam(0xffffff, { map: stripeT }), -20.5, 1.2, -.9);
  /* ---------- (v163, ảnh ledat) gatehouse seen from the yard: window, recessed door with tiled steps, corner block with a big
     window over a maroon dado on the gate side, orange band under the roof, tube lights in the soffit, floodlight on the roof,
     bonsai in stone urns, granite table + stools; a stainless leaf for the motorbike lane against the left pillar ---------- */
  { const iF = gI + gD / 2, aE = gA + gW / 2, wf = lam(0xf4f5f3), gl = new THREE.MeshPhongMaterial({ color: 0x3b4a52, specular: 0x99aabb, shininess: 70 }), dark = lam(0x2b2622);
    const band = lam(0xd9843a), mar = new THREE.MeshPhongMaterial({ color: 0x6e1f1a, specular: 0x442222, shininess: 40 });
    // window on a face; ax = "i" (court face, normal +i) or "a" (gate end, normal +a); c = centre along the face, y0..y1, transom height tr, panes n, bars
    const win = (ax, F, c, w, y0, y1, tr, n, bars) => {
      const put = (u, y, uw, h, d, m, o = 0) => ax === "i" ? add(new THREE.BoxGeometry(uw, h, d), m, u, y, F + o) : add(new THREE.BoxGeometry(d, h, uw), m, F + o, y, u);
      put(c, (y0 + y1) / 2, w, y1 - y0, .06, gl, .0);
      for (const y of [y0, y1, y1 - tr]) put(c, y, w + .1, .08, .1, wf, .03);
      for (let k = 0; k <= n; k++) put(c - w / 2 + w * k / n, (y0 + y1) / 2, .07, y1 - y0, .1, wf, .03);
      for (let k = 1; k < n; k++) put(c - w / 2 + w * k / n + .05, (y0 + y1 - tr) / 2, .05, y1 - tr - y0, .1, wf, .05);   // casement stiles
      if (bars) for (let u = c - w / 2 + .12; u < c + w / 2; u += .14) put(u, (y0 + y1 - tr) / 2, .02, y1 - tr - y0 - .05, .02, lam(0x8d8f8c), .06);
      put(c, y0 - .05, w + .25, .06, .16, creamD, .06); };   // sill
    // court face: open doorway at the far end, barred window, recessed door with transom between pilasters
    add(new THREE.BoxGeometry(.95, 2.3, .06), dark, gA - 4.25, 1.6, iF + .01); for (const d of [-.5, .5]) add(new THREE.BoxGeometry(.07, 2.35, .1), wf, gA - 4.25 + d, 1.6, iF + .03);
    win("i", iF, gA - .5, 1.2, 1.0, 2.75, .5, 2, true);
    const dA = aE - 2.15;
    add(new THREE.BoxGeometry(.95, 2.25, .06), dark, dA, 1.58, iF + .01); win("i", iF, dA, .95, 2.75, 3.0, 0, 1, false);
    add(new THREE.BoxGeometry(.9, 2.25, .06), lam(0xf0f0ee), dA + .02, 1.58, iF - .05).rotation.y = -.9;   // door leaf open inside
    for (const d of [-.68, .68]) add(new THREE.BoxGeometry(.35, gH - .35, .25), creamD, dA + d, (gH - .35) / 2 + .02, iF + .12);
    add(new THREE.BoxGeometry(aE - dA - .5, gH, .55), cream, (aE + dA + .5) / 2, gH / 2, iF + .27);   // corner block steps forward
    for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(1.7, .16 * (3 - k), .38), lam(0xd9d6cf), dA, .08 * (3 - k), iF + .3 + (2 - k) * .38);   // tiled steps
    // gate end: big 4-pane window with a transom over a maroon dado; maroon full-height on the road side of it
    const aF = aE + .27 - .0;
    add(new THREE.BoxGeometry(.08, .75, gD + .5), mar, aE + .02, .82, gI + .25); add(new THREE.BoxGeometry(.08, gH - 1.2, 1.25), mar, aE + .02, .45 + (gH - 1.2) / 2, gI - gD / 2 + .65);
    win("a", aE + .02, gI + .9, 2.9, 1.25, 2.75, .55, 4, false);
    // orange band under the soffit round the yard and gate faces, tube lights, base skirting
    add(new THREE.BoxGeometry(gW, .26, .05), band, gA, gH - .16, iF + .56); add(new THREE.BoxGeometry(gW, .26, .05), band, gA, gH - .16, iF + .03);
    add(new THREE.BoxGeometry(.05, .26, gD + .6), band, aE + .03, gH - .16, gI + .3);
    for (const [a, i, ry] of [[gA - 2.5, iF + .9, 0], [dA + 1.2, iF + 1.1, 0], [aE + .5, gI + 1, Math.PI / 2]]) { const t = add(new THREE.BoxGeometry(1.25, .07, .1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x999999 }), a, gH - .05, i); t.rotation.y = ry; t.castShadow = false; }
    add(new THREE.BoxGeometry(gW, .18, .06), creamD, gA, .09, iF + .58);
    // LED floodlight on a short post on the roof, far end
    add(new THREE.CylinderGeometry(.05, .05, 1.1, 6), lam(0x666a6c), gA - 4.4, gH + .9, gI + 1.5); const fl = add(new THREE.BoxGeometry(.7, .5, .12), lam(0x2b2e30), gA - 4.4, gH + 1.5, gI + 1.45); fl.rotation.x = -.35;
    // bonsai in grey stone urns, granite table + stools (ảnh)
    bigPot(gA - 2.9, iF + 2.1, "tier", 3, .84, .5, true); bigPot(dA + .2, iF + 2.4, "tier", 4, .9, 2.6, true);   // (v258, ledat) detailed like the pots before the lobby
    const granite = lam(0xe3e0d8);
    add(new THREE.CylinderGeometry(.42, .42, .07, 16), granite, gA - 1.3, .72, iF + 2.3); add(new THREE.CylinderGeometry(.12, .2, .7, 10), granite, gA - 1.3, .35, iF + 2.3);
    for (const d of [-.75, .75]) { add(new THREE.BoxGeometry(.38, .06, .32), granite, gA - 1.3 + d, .45, iF + 2.3); add(new THREE.BoxGeometry(.3, .42, .22), granite, gA - 1.3 + d, .21, iF + 2.3); }
    { const b = new THREE.Group(); b.position.copy(L(gA - 4.6, 0, iF + 2.0)); par.add(b); const bm = (w, h, d, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(0xf2f1ec)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; b.add(m); };
      bm(1.3, .07, .42, 0, .45, 0); bm(1.3, .4, .06, 0, .72, .22); for (const x of [-.55, .55]) bm(.08, .45, .42, x, .22, 0); }   // white garden bench
    // stainless sliding leaf for the motorbike lane, pushed open against the left pillar (ảnh)
    { const ss = new THREE.MeshPhongMaterial({ color: 0xc7ccd0, specular: 0xffffff, shininess: 90 }), lw = 2.3, a0 = PR - .75;
      for (const y of [.12, 2.05]) add(new THREE.BoxGeometry(.06, .07, lw), ss, a0, y, .45 + lw / 2);
      for (let z = .45; z <= .45 + lw + .01; z += .09) add(new THREE.BoxGeometry(.035, 1.95, .035), ss, a0, 1.08, z).castShadow = false;
      for (const z of [.5, .45 + lw - .05]) add(new THREE.CylinderGeometry(.06, .06, .08, 10), lam(0x333333), a0, .06, z).rotation.z = Math.PI / 2; }
  }
}

/* ============ Sân sau văn phòng (ảnh 360 + ảnh vệ tinh): tiled yard behind the rear block, banyan trees in round planters,
   curved green membrane carports with parked cars, yellow tecoma shrub bed, dirt lane along the left fence with a hedge and flame trees,
   open dirt yard and the roofed pickleball courts (SÂN PICKLEBALL) at the back. Same local frame as buildOffice (a = along, i = inward). */
function buildOfficeRear() {
  const u = SITE.officeU, n = SITE.officeN, G = SITE.officeGate;
  const root = new THREE.Group(); root.position.copy(V3(G[0], 0, G[1])); root.rotation.y = Math.atan2(u[1], u[0]);
  root.scale.z = Math.sign(n[0] * u[1] - n[1] * u[0]) || 1; scene.add(root);
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c, side: THREE.DoubleSide }, o));
  const add = (geo, mat, a, y, i, par = root) => { const m = new THREE.Mesh(geo, typeof mat === "number" ? lam(mat) : mat); m.position.set(a, y, i); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const flat = (w, d, mat, a, y, i, off = -2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), Object.assign(mat, { polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off })); m.rotation.x = -Math.PI / 2; m.position.set(a, y, i); m.receiveShadow = true; root.add(m); return m; };
  const tex = (w, h, draw, rep) => { const t = canvasTex(w, h, draw, rep); t.anisotropy = 4; return t; };
  const R = rng(311);
  // ---- ground: worn dirt behind the buildings, puddles
  const dirtT = tex(256, 256, (g, w, h) => { g.fillStyle = "#b9a68a"; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${R() < .5 ? "120,100,75" : "215,200,175"},.16)`; g.fillRect(R() * w, R() * h, 2 + R() * 6, 2 + R() * 4); }
    g.strokeStyle = "rgba(110,90,70,.25)"; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, R() * h); g.bezierCurveTo(w * .3, R() * h, w * .6, R() * h, w, R() * h); g.stroke(); } }, [10, 14]);
  flat(68, 98, lam(0xffffff, { map: dirtT }), -11, .03, 143, -1);
  // (v77, ảnh) lối đi bê tông thẳng bên trái tòa nhà (hướng đi vào), from the front past the wing to the pickleball courts, nothing across it
  const laneT = tex(256, 256, (g, w, h) => { g.fillStyle = "#bdb8ae"; g.fillRect(0, 0, w, h); for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(${R() < .5 ? "125,120,110" : "220,215,205"},.14)`; g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 4); }
    g.strokeStyle = "rgba(90,85,80,.22)"; g.lineWidth = 2; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [3, 12]);
  flat(9.4, 46, lam(0xffffff, { map: laneT }), 17.4, .035, 73, -1);
  for (const [a, i, w, d] of [[16, 62, 2.2, .8], [17, 80, 1.4, 3.2], [8, 112, 3, 1.2], [15, 130, 2, 1]]) { const pd = flat(w, d, new THREE.MeshPhongMaterial({ color: 0x8d97a0, shininess: 90, specular: 0xbfc8d0, side: THREE.DoubleSide }), a, .05, i, -3); pd.castShadow = false; }
  // ---- tiled yard (gạch lát hoa văn tròn) with a cream kerb, from the rear block to the carports
  const tileT = tex(128, 128, (g, w, h) => { g.fillStyle = "#c4c4bd"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a9a9a2"; g.lineWidth = 2; for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = "#b2b2ab"; for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.stroke(); } }, [11, 9]);
  const YA0 = -36.3, YA1 = 12.6, YI0 = 49, YI1 = 104;   // (v200) tiles run on under the carports that moved back
  flat(YA1 - YA0, YI1 - YI0, lam(0xffffff, { map: tileT }), (YA0 + YA1) / 2, .06, (YI0 + YI1) / 2, -2);
  const kerbC = lam(0xf0ebc2), capG = lam(0x3f9a6a);
  add(new THREE.BoxGeometry(.25, .18, YI1 - YI0), kerbC, YA1, .09, (YI0 + YI1) / 2); add(new THREE.BoxGeometry(YA1 - YA0, .18, .25), kerbC, (YA0 + YA1) / 2, .09, YI1);
  // ---- shrub bed along the rear block: green-capped cream kerb, yellow tecoma (hoa chuông vàng), clipped shrubs, potted plants
  const leaf = lam(0x4a8a44, { map: NATURE.foliage() }), leaf2 = lam(0x66aa50, { map: NATURE.foliage() }), leaf3 = lam(0x78bb58, { map: NATURE.foliage() }), trunk = lam(0x7a6450, { map: NATURE.bark() });   // (v121) leaf and bark detail
  add(new THREE.BoxGeometry(.25, .5, 9), kerbC, 12.75, .25, 53.5); add(new THREE.BoxGeometry(.34, .08, 9), capG, 12.75, .52, 53.5);   // (v77) planter runs along the lane, beside the building
  for (let i = 49.4; i < 58; i += .9) { R(); NATURE.clip(root, 12.2 + R() * .2, .42, i, "mound", i | 0, .46, .95).castShadow = false; }
  const yel = lam(0xf2c218), yel2 = lam(0xe8a810);
  const rtree = (a, i, s, kind) => NATURE.tree(root, a, i, s, { kind, seed: (Math.abs(a * 3 + i) | 0) % 3 });   // (v132) realistic trees (nature.js)
  const tecoma = (a, i, s) => rtree(a, i, s * 1.05, "tecoma");
  tecoma(11.6, 57.6, 1.1); tecoma(11.8, 50.2, .9);
  const pot = (a, i, c, s = 1) => NATURE.clip(root, a, NATURE.clayPot(root, a, 0, i, .46 * s, c), i, "bushs", i | 0, .5 * s);   // (v258)
  [[13.3, 50.5, 0xb5503a], [13.3, 53.2, 0x3a5c7a, 1.15], [13.3, 56, 0xb5503a]].forEach(([a, i, c, s]) => pot(a, i, c, s));
  // ---- banyan trees (cây đa / si) in round cream-kerbed planters: twisted trunk, aerial roots, wide light-green crown
  const ringT = lam(0xefe6b8), soil = lam(0x5e4a36), grass = lam(0x6f9e4a);
  const banyan = (a, i, s) => {
    add(new THREE.CylinderGeometry(2.4, 2.5, .45, 30, 1, true), ringT, a, .22, i); add(new THREE.CylinderGeometry(2.5, 2.5, .06, 30), ringT, a, .02, i).castShadow = false;
    add(new THREE.CylinderGeometry(2.38, 2.38, .1, 30), soil, a, .38, i).castShadow = false; add(new THREE.CylinderGeometry(2.2, 2.2, .04, 30, 1, false, 0, 2.2), grass, a, .44, i).castShadow = false;
    rtree(a, i, s * .95, "banyan"); };   // (v132) trunks, aerial roots and crown from nature.js
  const MIR0 = root.children.length;   // (v75) the whole yard set below is mirrored across a = -5 (khu nhà xe nằm phía đối diện)
  banyan(1, 68.6, 1.15); banyan(-13, 68.6, 1.1);   /* (v80) lùi ra sau, ngang hàng nhà xe */   // (v73) 2 cây si lớn sát mặt sau tòa nhà (ảnh)
  // ---- (v73) NHÀ XE MÁI VÒM theo ảnh: teal corrugated vaults on white "tree" posts (along the rear face, between the two banyans,
  //      and two long rows running back into the yard), a double white-arched truss carport with a grey roof by the dirt side,
  //      the old 4-bay garage with barred gates and a mint awning on the right, a motorbike shed with a rusty roof and solar panels
  const whiteS = lam(0xf2f2f0);
  const solarT = tex(256, 256, (g, w, h) => { g.fillStyle = "#1d3557"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8fa6bf"; g.lineWidth = 2; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [3, 1]);
  const corr = (base, rep) => tex(64, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(x + 4, 0, 3, h); } }, rep);
  const grp = (a, i, along) => { const g = new THREE.Group(); g.position.set(a, 0, i); if (along === "i") g.rotation.y = -Math.PI / 2; root.add(g); return g; };   // local x = long axis
  const vault = (a, i, len, along, col = "#2f9a86", step = 5) => { const g = grp(a, i, along), R7 = 7, t = corr(col, [1, Math.max(1, len / 1.2)]);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(R7, R7, len, 18, 1, true, Math.PI / 2 - .45, .9), lam(0xffffff, { map: t })); roof.rotation.z = Math.PI / 2; roof.position.set(0, 3.9 - R7, 0); roof.castShadow = true; g.add(roof);
    for (const e of [-1, 1]) add(new THREE.BoxGeometry(len, .1, .12), lam(0x2a6e5e), 0, 3.22, e * 3.05, g).castShadow = false;
    for (let x = -len / 2 + step / 2; x < len / 2; x += step) {
      add(new THREE.CylinderGeometry(.09, .1, 2.7, 10), whiteS, x, 1.35, 0, g); add(new THREE.CylinderGeometry(.22, .25, .12, 10), whiteS, x, .06, 0, g).castShadow = false;
      for (const e of [-1, 1]) { let py = 2.6, pz = 0; for (let k = 1; k <= 4; k++) { const tt = k / 4, ry = 2.6 + .55 * Math.sin(tt * 1.2), rz = e * 2.95 * tt * tt, dy = ry - py, dz = rz - pz, l = Math.hypot(dy, dz);
          const sg = add(new THREE.CylinderGeometry(.05, .05, l, 6), whiteS, x, (py + ry) / 2, (pz + rz) / 2, g); sg.rotation.x = Math.atan2(dz, dy); sg.castShadow = false; py = ry; pz = rz; } }
    }
    return g; };
  // white-arched double carport: two vaulted spans either side of a centre post line with a gutter, arch trusses every bay
  const archCarport = (a, i, len, along) => { const g = grp(a, i, along), R6 = 6, hw = 3.5, ha = Math.asin(hw / R6), top = 3.95, gy = top - (R6 - Math.sqrt(R6 * R6 - hw * hw));
    const rt = corr("#c9ccca", [1, len / 1.2]);
    for (const zc of [-hw, hw]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(R6, R6, len, 20, 1, true, Math.PI / 2 - ha, 2 * ha), lam(0xffffff, { map: rt })); r.rotation.z = Math.PI / 2; r.position.set(0, top - R6, zc); r.castShadow = true; g.add(r);
      for (let x = -len / 2 + .2; x <= len / 2; x += len / Math.round(len / 4.5)) { const rb = new THREE.Group(); rb.position.set(x, top - R6, zc); rb.rotation.y = Math.PI / 2; g.add(rb);
        for (const [rr, tb] of [[R6 - .12, .07], [R6 - .9, .05]]) { const a2 = Math.asin(Math.min(.99, hw / rr)), tr = new THREE.Mesh(new THREE.TorusGeometry(rr, tb, 5, 18, 2 * a2), whiteS); tr.rotation.z = Math.PI / 2 - a2; tr.castShadow = false; rb.add(tr); }
        for (const f of [-.6, -.25, .25, .6]) { const s2 = add(new THREE.BoxGeometry(.05, .8, .05), whiteS, x, top - .45 - Math.abs(f) * .9, zc + f * hw, g); s2.rotation.x = f; s2.castShadow = false; } } }
    add(new THREE.BoxGeometry(len, .35, .45), whiteS, 0, gy - .1, 0, g); const gt = add(new THREE.CylinderGeometry(.28, .28, len, 10, 1, false, 0, Math.PI), lam(0x3e8a68), 0, gy - .25, 0, g); gt.rotation.z = Math.PI / 2;
    for (let x = -len / 2 + 1; x <= len / 2 - .9; x += (len - 2) / Math.max(1, Math.round((len - 2) / 6))) for (const e of [-.25, .25]) add(new THREE.BoxGeometry(.2, gy, .2), whiteS, x, gy / 2, e, g);
    return g; };
  // the near carports along the rear face, split around the big banyan; one more in front of the ladder block
  vault(-19, 68.6, 6, "a"); vault(-6, 68.6, 8, "a", "#2b8f7c");   /* (v116) ledat: bỏ 1 mái vòm (vault 8, 68.6) */   /* (v80) cả 3 mái lùi ra sau, sân trước mặt sau tòa nhà để trống làm lối ra vào */
  // long rows back into the yard (perpendicular to the building) + the white-arched carport on the dirt side
  // (v78) 4 mái phía sau gộp thành 1 mái vòm xanh đậm, xoay dọc theo mặt sau tòa nhà
  vault(-8.5, 100.4, 24, "a", "#1f6b45", 4.8); vault(-8.5, 94.2, 24, "a", "#1f6b45", 4.8); vault(-8.5, 88.0, 24, "a", "#1f6b45", 4.8);   /* (v201, ảnh Map 3D ledat) 3 hàng mái xanh, hàng sau sát tường rào sau văn phòng */   /* (v200, ảnh Google Map ledat) 2 hàng mái xanh lùi ra sau 7.9 m, đầu mái sát nhà xe pin mặt trời */   /* (v83) thêm 1 mái song song: 2 hàng ô tô */   /* (v81) ngang hàng nhà để xe máy */
  if (false) { const g = grp(-34, 75, "i"); add(new THREE.BoxGeometry(20, 3.6, 5), lam(0xffffff, { map: corr("#9fd3d6", [6, 1]) }), 0, 1.8, 0, g); add(new THREE.BoxGeometry(20.4, .15, 5.6), 0x8fbfc2, 0, 3.7, 0, g); }   // light-blue corrugated shed behind
  // small tree with reddish new leaves in a round cream planter in the middle of the yard
  for (let k = 0; k < 9; k++) { R(); R(); R(); R(); }   // (v116) ledat: bỏ cây bồn tròn sát mặt sau tòa nhà (keep the R() calls)
  const car = (a, i, col, h = 1) => { const g = CARS.sedan(col, { suv: h >= 1.1 }); g.position.set(a, 0, i); root.add(g); };   // (v121) rounded glossy car
  const car2 = (a, i, col, h = 1, ry = 0) => { car(0, 0, col, h); const g = root.children[root.children.length - 1]; g.position.set(a, 0, i); g.rotation.y = ry; return g; };
  const P = Math.PI / 2;
  car(-17.6, 68.8, 0xf4f4f2, 1.15); car(-20.9, 69, 0x9b1f24); car(-4.6, 68.8, 0x2c2f33); car(-9.0, 68.8, 0x8e949a);   /* (v140, ledat) xe đậu giữa các cột mái vòm, không xuyên cột */ 
  for (const [a, c, h] of [[-0.8, 0x4a4a44, 1.2], [-5.6, 0x9b1f24, 1], [-10.4, 0x3a3f45, 1.15], [-15.2, 0xf4f4f2, 1.1]]) car(a, 100.4, c, h);
  for (const [a, c, h] of [[-0.8, 0x8e949a, 1], [-5.6, 0xf4f4f2, 1.15], [-10.4, 0x9b1f24, 1], [-15.2, 0x2c2f33, 1.1]]) car(a, 94.2, c, h);   /* (v140) 1 xe / gian giữa 2 cột (cột ở a = 1.6, -3.2, -8, -12.8, -17.6) */
  for (const [a, c, h] of [[-0.8, 0xf4f4f2, 1.1], [-15.2, 0x2c2f33, 1.15]]) car(a, 88.0, c, h);   /* 2 gian giữa để trống cho 2 xe chạy vào/ra (traffic.js bays) */   // (v78) xe đỗ dưới mái xanh
  const moto = (a, i, col, ry = .3) => SCOOTER.park(root, a, i, ry, SCOOTER.tone(col));
  // ---- (v134, ảnh) DÃY GARA CŨ: 4 bays with barred sliding gates, cream square piers on terracotta bases, a dark vent band above the gates,
  //      mint corrugated barrel awning on steel brackets with black cables under it, flat weathered slab roof with a terracotta coping;
  //      a narrow store room with a grey steel door and an electrical box at the end next to the motorbike shed; smooth concrete apron in front
  { const g = grp(16, 78.2, "i"), L = 30.4, D = 7, H = 3.4, fz = D / 2, NB = 6;   /* (v139, ledat) lengthened to the far edge of the motorbike shed: 6 bays + store room */
    const stain = tex(256, 32, (c, w, h) => { c.fillStyle = "#d6d1c3"; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(${60 + R() * 40},${60 + R() * 30},50,${.12 + R() * .3})`; c.fillRect(R() * w, R() * h, 4 + R() * 20, 2 + R() * 12); } c.fillStyle = "#b5533a"; c.fillRect(0, 0, w, 3); }, [4, 1]);
    const cream = lam(0xf1ece0), terra = lam(0xc0603e);
    add(new THREE.BoxGeometry(L, H, .25), cream, 0, H / 2, -fz, g); for (const e of [-1, 1]) add(new THREE.BoxGeometry(.25, H, D), cream, e * L / 2, H / 2, 0, g);
    add(new THREE.BoxGeometry(L + .5, .6, D + .7), lam(0xffffff, { map: stain }), 0, H + .28, .1, g);                    // weathered slab + parapet
    add(new THREE.BoxGeometry(L + .62, .1, .2), terra, 0, H + .6, fz + .45, g); add(new THREE.BoxGeometry(.2, .1, D + .7), terra, L / 2 + .3, H + .6, .1, g); add(new THREE.BoxGeometry(.2, .1, D + .7), terra, -L / 2 - .3, H + .6, .1, g);
    for (let k = 0; k < 7; k++) { R(); R(); R(); R(); }
    add(new THREE.BoxGeometry(L, .06, D), 0x8f8f8a, 0, .04, 0, g).castShadow = false;
    { const ap = new THREE.Mesh(new THREE.PlaneGeometry(L + 1, 1.9), lam(0xa6a49c)); ap.rotation.x = -Math.PI / 2; ap.position.set(0, .075, fz + .95); ap.receiveShadow = true; g.add(ap); }   // concrete apron
    const barT = tex(128, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#c9ccd0"; for (let x = 2; x < w; x += 9) c.fillRect(x, 0, 3, h); c.fillRect(0, 0, w, 4); c.fillRect(0, h * .12, w, 3); c.fillRect(0, h * .74, w, 4); c.fillRect(0, h * .86, w, 3); c.fillRect(0, h - 4, w, 4);
      c.fillStyle = "#b5703a"; c.fillRect(0, h * .12 + 3, w, 2); c.fillStyle = "rgba(140,90,50,.5)"; for (let k = 0; k < 14; k++) c.fillRect(R() * w, R() * h, 2, 6 + R() * 10); });
    const bw = (L - .55 - 2.4) / NB - .5, x0 = -L / 2 + .55, gateM = lam(0xffffff, { map: barT, transparent: true, alphaTest: .3 });
    for (let k = 0; k <= NB; k++) { const x = x0 + k * (bw + .5) - .25; add(new THREE.BoxGeometry(.5, H, .5), 0xf3efe4, x, H / 2, fz - .25, g); add(new THREE.BoxGeometry(.54, .3, .54), terra, x, .15, fz - .25, g); }
    for (let k = 0; k < NB; k++) { const x = x0 + k * (bw + .5) + bw / 2;
      const gp = add(new THREE.PlaneGeometry(bw, 2.45), gateM, x, 1.27, fz - .32, g); gp.castShadow = false;
      add(new THREE.BoxGeometry(bw, .3, .3), 0xf3efe4, x, 2.62, fz - .3, g);                                                     // lintel
      add(new THREE.BoxGeometry(bw, .55, .06), 0x2b2f33, x, 3.02, fz - .55, g).castShadow = false;                             // dark vent band
      add(new THREE.BoxGeometry(bw, .12, .12), 0xf3efe4, x, 3.32, fz - .3, g); }
    // store room at the shed end: grey double steel door, small vent, electrical box with looping cables on the end wall
    const sx = L / 2 - 1.15; add(new THREE.BoxGeometry(.25, H, D - .6), cream, x0 + NB * (bw + .5) - .1, H / 2, -.3, g);
    add(new THREE.BoxGeometry(1.6, H, .25), cream, sx, H / 2, fz - .25, g); add(new THREE.BoxGeometry(.9, 2.1, .06), 0x8a99a3, sx + .1, 1.05, fz - .1, g); add(new THREE.BoxGeometry(.9, .05, .07), 0x6a7880, sx + .1, 1.05, fz - .09, g);
    add(new THREE.BoxGeometry(.54, .3, .3), terra, sx, .15, fz - .1, g);
    add(new THREE.BoxGeometry(.06, .55, .42), 0xe4e6e4, L / 2 + .16, 1.9, 1.4, g); add(new THREE.BoxGeometry(.05, .4, .32), 0xd0d4d6, L / 2 + .17, 1.25, 2.2, g);
    { const cb = new THREE.Mesh(new THREE.TorusGeometry(.35, .02, 4, 14, Math.PI), lam(0x1d1d1d)); cb.rotation.set(0, Math.PI / 2, Math.PI); cb.position.set(L / 2 + .18, 1.55, 1.8); g.add(cb); }
    // mint corrugated barrel awning on curved steel brackets, cables along under it
    { const aw = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, L + .3, 16, 1, true, 0, Math.PI / 2), lam(0xffffff, { map: corr("#a8dcc4", [1, L / 1.1]) })); aw.rotation.z = Math.PI / 2; aw.position.set(0, H - .95, fz - .25); g.add(aw);
      for (let k = 0; k <= NB; k++) { const x = x0 + k * (bw + .5) - .25, br = new THREE.Mesh(new THREE.TorusGeometry(1.15, .03, 4, 10, Math.PI / 2), lam(0x6f777c)); br.rotation.y = Math.PI / 2; br.position.set(x, H - .95, fz - .25); g.add(br); }
      for (const [y, z] of [[2.95, fz + .25], [2.85, fz + .35]]) { const cbl = add(new THREE.CylinderGeometry(.015, .015, L, 4), 0x1a1a1a, 0, y, z, g); cbl.rotation.z = Math.PI / 2; cbl.castShadow = false; } }
    car(0, 0, 0x1f2328); { const c = root.children[root.children.length - 1]; root.remove(c); g.add(c); c.position.set(x0 + bw / 2, 0, -.2); c.rotation.y = 0; }
    for (const [k, col, h] of [[1, 0xf4f4f2, 1.15], [2, 0xf4f4f2, 1.1], [3, 0x2c2f33, 1]]) { car(0, 0, col, h); const c = root.children[root.children.length - 1]; root.remove(c); g.add(c); c.position.set(x0 + k * (bw + .5) + bw / 2, 0, -.2); } }
  // ---- (v134, ảnh) NHÀ XE MÁY PIN MẶT TRỜI next to the garage, same front line: rusty corrugated mono-pitch roof sloping to the yard,
  //      a light grey sheet strip by the garage, a full array of solar panels, white round posts on concrete plinths, a white V-truss
  //      along the front beam, grey back partition, motorbikes and stacked aluminium window frames inside
  { const L = 16, D = 9.6, g = grp(11.5, 99.2, "a"), yF = 2.75, yB = 3.75, slope = Math.atan2(yB - yF, D);   /* (v200, ảnh Google Map ledat) dời ra sát tường dãy gara, ngay cuối gara, mở rộng thành 2 gian (16 m) */
    const rust = tex(256, 64, (c, w, h) => { c.fillStyle = "#b8836a"; c.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { c.fillStyle = `rgba(${130 + R() * 60},${60 + R() * 40},${35 + R() * 20},${.3 + R() * .45})`; c.fillRect(R() * w, R() * h, 3 + R() * 18, 2 + R() * 8); }
      c.fillStyle = "rgba(210,205,195,.6)"; c.fillRect(w * .82, 0, w * .18, h); for (let x = 0; x < w; x += 6) { c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(x, 0, 2, h); } }, [2, 1]);
    g.rotation.y = Math.PI;   /* (v135, ledat) turned: the low eave faces the office building, the shed runs from the garage end into the yard */
    const roof = add(new THREE.BoxGeometry(L + .4, .06, D + .8), lam(0xffffff, { map: rust }), 0, (yF + yB) / 2 + .1, -.1, g); roof.rotation.x = slope;   // high at the back (-z), low at the front (+z)
    const solar = lam(0xffffff, { map: solarT });
    for (let r = 0; r < 4; r++) { const z = -3.4 + r * 1.75, y = yB + .22 - (z + D / 2) / D * (yB - yF);
      const p = add(new THREE.BoxGeometry(L - 1.2, .06, 1.62), solar, -.3, y, z, g); p.rotation.x = slope; p.castShadow = r === 0; }
    const postM = lam(0xeef0f0);
    for (const x of [-L / 2 + .4, -L / 4, -.2, L / 4, L / 2 - .4]) { add(new THREE.CylinderGeometry(.08, .08, yF, 10), postM, x, yF / 2, D / 2 - .3, g); add(new THREE.BoxGeometry(.45, .35, .45), 0xb9b6ae, x, .17, D / 2 - .3, g); }
    for (const x of [-L / 2 + .4, -L / 4, -.2, L / 4, L / 2 - .4]) add(new THREE.CylinderGeometry(.08, .08, yB, 10), postM, x, yB / 2, -D / 2 + .3, g);
    add(new THREE.BoxGeometry(.08, .12, D - .4), postM, -.2, (yF + yB) / 2 - .2, 0, g);   // gutter beam between the 2 bays
    for (const x of [-L / 2 + .4, L / 2 - .4]) add(new THREE.CylinderGeometry(.07, .07, (yF + yB) / 2, 10), postM, x, (yF + yB) / 4, 0, g);
    // front truss: top and bottom chords with a V web
    { const z = D / 2 - .3; add(new THREE.BoxGeometry(L, .08, .08), postM, 0, yF - .05, z, g); add(new THREE.BoxGeometry(L, .06, .06), postM, 0, yF - .6, z, g);
      for (let x = -L / 2 + .4; x < L / 2 - .5; x += .9) { const d = add(new THREE.BoxGeometry(.04, .66, .04), postM, x + .22, yF - .32, z, g); d.rotation.z = (Math.round((x + L / 2) / .9) % 2 ? 1 : -1) * .6; d.castShadow = false; } }
    for (let x = -L / 2 + .4; x <= L / 2; x += 3.6) { const r = add(new THREE.BoxGeometry(.06, .1, D - .4), postM, x, (yF + yB) / 2 - .05, 0, g); r.rotation.x = slope; r.castShadow = false; }   // rafters
    add(new THREE.BoxGeometry(L, yB - .2, .12), 0xb4b8b8, 0, (yB - .2) / 2, -D / 2 + .15, g);   // grey back partition
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, D), lam(0x8d8b84)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .07, 0); fl.receiveShadow = true; g.add(fl); }
    for (let k = 0; k < 4; k++) { const fr = new THREE.Group(); fr.position.set(-L / 2 + 1.6 + k * .14, 0, -D / 2 + 1); fr.rotation.z = .12; g.add(fr);   // aluminium window frames leaning on the partition
      for (const [w, h, x, y] of [[1.4, .06, 0, 1.9], [1.4, .06, 0, .06], [.06, 1.9, -.67, .98], [.06, 1.9, .67, .98], [.04, 1.9, 0, .98]]) add(new THREE.BoxGeometry(.05, h, w), 0xe8ecee, 0, y, x, fr); }
    // motorbikes inside, parked nose-in toward the back (root coords: the group's local x runs along +i, its front faces -a)
    // (v139, ledat) side partition on the wall next to the parked cars (low-a side), grey sheet up to the roof line
    { const wx = L / 2 - .06, sh = add(new THREE.BoxGeometry(.08, 1, D - .3), 0xb4b8b8, wx, 0, 0, g); const pa = sh.geometry.attributes.position;
      for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i), top = yB - .15 - (z + D / 2) / D * (yB - yF); pa.setY(i, pa.getY(i) > 0 ? top : .08); } pa.needsUpdate = true; sh.geometry.computeVertexNormals();
      for (const z of [-D / 2 + .3, -1.6, 1.6, D / 2 - .3]) add(new THREE.BoxGeometry(.1, .1, .1), 0x9aa0a4, wx - .06, 1.2, z, g); }
    // motorbikes in 3 neat rows, all nose toward the partition / the parked cars (root coords: nose to -a)
    { const cols = [0x1f2a44, 0x7a1f22, 0x222222, 0x2a3a5a, 0xd8d8d2, 0xc8c8c2, 0x8a1f1f, 0x3a3f45]; let n = 0;
      for (const a of [6.2, 8.4, 15.0, 17.2]) for (let i = 96; i <= 102.6; i += .95) { if (a === 8.4 && i < 101.5) { n++; continue; } moto(a, i, cols[(n++ * 3) % cols.length], Math.PI / 2); } } }   /* (v234) first 6 bays of row a 8.4 (aisle side): ledat's Blender bikes (motoglb.js) */   /* (v200) gap at a 10..13 for the rider's own scooter */
  // ---- (v134, ảnh) solar panels on the back vault row near the motorbike shed, (v135: the small planter tree removed, ledat)
  for (let k = 0; k < 6; k++) { const p = add(new THREE.BoxGeometry(1.6, .06, 1.0), lam(0xffffff, { map: solarT }), -6.1 + k * 1.7, 3.98, 100.4); p.rotation.x = .04; p.castShadow = false; }
  { const mg = new THREE.Group(); mg.position.x = -16.6; mg.scale.x = -1;   /* (v202, ledat) cả cụm tịnh tiến 6.6 m sát tường rào A */ const moved = root.children.slice(MIR0); for (const c of moved) { root.remove(c); mg.add(c); } root.add(mg); }
  // ---- (v73) MẶT SAU TÒA NHÀ VĂN PHÒNG (ảnh panorama): cream walls with orange trim bands. Seen from the yard, left to right:
  //      tall stair block with small orange-framed windows and stacked balconies + entry porch | 3-storey convex curved centre with
  //      ribbon windows, projecting floor ledges, AC condensers, set-back 4th floor under a curved roof | 3-storey block with window
  //      hoods, caged cat ladder, green water tank and a second entry porch
  { const CR = 0xf3eedf, OR = 0xd98a3c, WH = 0xf7f5ee, M = 40;
    const acU = (a, y, i, ry = 0) => { const g = new THREE.Group(); g.position.set(a, y, i); g.rotation.y = ry; root.add(g); add(new THREE.BoxGeometry(.85, .62, .34), 0xeceae4, 0, 0, 0, g);
      const f = add(new THREE.CylinderGeometry(.22, .22, .04, 14), 0x6d7174, -.12, 0, .18, g); f.rotation.x = Math.PI / 2; f.castShadow = false; return g; };
    const win = (g, x, y, w, h, frame = "#d98a3c", blinds = true) => { g.fillStyle = frame; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = "#f4f4f0"; g.fillRect(x, y, w, h);
      g.fillStyle = blinds ? "#cfd8da" : "#8fa7b3"; g.fillRect(x + 3, y + 3, w - 6, h - 6); if (blinds) { g.fillStyle = "rgba(150,165,170,.5)"; for (let yy = y + 5; yy < y + h - 3; yy += 4) g.fillRect(x + 3, yy, w - 6, 1); }
      g.fillStyle = "#f4f4f0"; for (let xx = x + w / 3; xx < x + w - 2; xx += w / 3) g.fillRect(xx - 2, y, 4, h); };
    const wallT = (wm, hm, draw) => tex(Math.round(wm * M), Math.round(hm * M), (g, w, h) => { g.fillStyle = "#f3eedf"; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(120,110,80,.08)"; for (let k = 0; k < 30; k++) g.fillRect(Math.random() * w, Math.random() * h * .5, 2 + Math.random() * 6, h * .3);   // rain streaks
      draw(g, w, h, d => d * M, y => h - y * M); });
    const plane = (w, h, t, a, y, i, ry) => { const m = add(new THREE.PlaneGeometry(w, h), lam(0xffffff, { map: t }), a, y, i); m.rotation.y = ry; m.castShadow = false; return m; };
    const granT = tex(128, 32, (g, w, h) => { g.fillStyle = "#6b7074"; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { const v = R(); g.fillStyle = v < .4 ? "#3e4246" : v < .8 ? "#9aa0a4" : "#d8dcdc"; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); } }, [3, 1]);   // (v134, ảnh) dark speckled granite steps
    const granM = lam(0xffffff, { map: granT });
    const steps = (a, i, w, n = 4) => { for (let k = 0; k < n; k++) add(new THREE.BoxGeometry(w, .16 * (n - k), .32), granM, a, .08 * (n - k), i + k * .32); };
    const rail = (a0, a1, i, y) => { add(new THREE.BoxGeometry(Math.abs(a1 - a0), .05, .05), 0xc9cdd0, (a0 + a1) / 2, y + 1, i); for (const yy of [y + .4, y + .7]) add(new THREE.BoxGeometry(Math.abs(a1 - a0), .03, .03), 0xc9cdd0, (a0 + a1) / 2, yy, i);
      for (let a = Math.min(a0, a1); a <= Math.max(a0, a1) + .01; a += 1.2) add(new THREE.BoxGeometry(.05, 1, .05), 0xc9cdd0, a, y + .5, i); };

    /* --- left: tall stair block, a -30..-20, rear face at i 54, roof 14.2 with a heavy overhanging slab --- */
    { const a0 = -30, a1 = -20, i1 = 54, H = 14.2;
      add(new THREE.BoxGeometry(a1 - a0, H, i1 - 45), CR, (a0 + a1) / 2, H / 2, (45 + i1) / 2);
      const rt = wallT(10, H, (g, w, h, X, Y) => {   // rear face: left half small windows, right half recessed balcony bay
        g.fillStyle = "rgba(150,140,115,.45)"; for (let y = .9; y < H; y += .9) g.fillRect(0, Y(y), X(5), 2);   // (v134) groove lines
        for (const f of [0, 1, 2, 3]) { const y0 = f * 3.5; g.fillStyle = "#d98a3c"; g.fillRect(0, Y(y0 + 3.45), X(5), 4);
          for (const x of [.6, 2.1, 3.6]) win(g, X(x), Y(y0 + 2.3), X(.95), X(.75), "#d98a3c", false); }
        g.fillStyle = "#d9d3c2"; g.fillRect(X(5.2), Y(13.3), X(4.8), X(13.3));                     // recess
        for (const f of [0, 1, 2, 3]) { const y0 = f * 3.5; g.fillStyle = "#3a4046"; g.fillRect(X(6.4), Y(y0 + 2.4), X(1), X(2.4)); win(g, X(8), Y(y0 + 2.3), X(.8), X(.8), "#f4f4f0", false); } });
      plane(a1 - a0, H, rt, (a0 + a1) / 2, H / 2, i1 + .02, 0);
      const st = wallT(9, H, (g, w, h, X, Y) => { for (const f of [0, 1, 2, 3]) { const y0 = f * 3.5; g.fillStyle = "#d98a3c"; g.fillRect(0, Y(y0 + 3.45), w, 3);
        for (const x of [1.2, 3.2, 5.2, 7.2]) win(g, X(x), Y(y0 + (f ? 2.5 : 2.2)), X(.9), X(f ? .5 : .7), "#d98a3c", false); }
        for (let x = .4; x < 9; x += .5) { g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(X(x), 0, 2, h); } });
      plane(i1 - 45, H, st, a0 - .02, H / 2, (45 + i1) / 2, -Math.PI / 2);
      for (const y of [3.5, 7, 10.5]) { add(new THREE.BoxGeometry(5.4, .28, 1.6), WH, -22.6, y, i1 + .8); add(new THREE.BoxGeometry(5.42, .09, 1.62), OR, -22.6, y - .12, i1 + .8); rail(-25.2, -20, i1 + 1.55, y + .14); }
      add(new THREE.BoxGeometry(.5, 14, .5), WH, -25.1, 7, i1 + 1.4); add(new THREE.BoxGeometry(.3, 13.6, .3), WH, -20.2, 6.8, i1 + 1.4);   // balcony piers
      steps(-22.6, i1 + 1.7, 3.2, 4); rail(-24.4, -24.4 + .01, i1 + 2.5, 0);
      add(new THREE.BoxGeometry(1.4, 1.1, .5), 0xf4f1e8, -28, .55, i1 + .5);                    // low planter box with bits by the wall
      // (v134, ảnh) red lid on the concrete box, EXIT sign over the entry, white PVC down pipes with cables, horizontal groove lines on the stair block
      add(new THREE.BoxGeometry(1.3, .06, .42), 0x9a3a32, -28, 1.13, i1 + .5); add(new THREE.BoxGeometry(.08, .2, .06), 0xd8c070, -27.6, 1.25, i1 + .5); add(new THREE.BoxGeometry(.08, .2, .06), 0xd8c070, -27.85, 1.25, i1 + .5);
      add(new THREE.BoxGeometry(.6, .22, .08), 0x1f8a4a, -23.1, 2.85, i1 + .08).castShadow = false; add(new THREE.BoxGeometry(.5, .14, .02), 0xeaf6ee, -23.1, 2.85, i1 + .13).castShadow = false;
      for (const a of [-25.6, -20.5]) { add(new THREE.CylinderGeometry(.065, .065, H - .3, 8), 0xf4f4f2, a, (H - .3) / 2, i1 + .14).castShadow = false; add(new THREE.CylinderGeometry(.09, .09, .25, 8), 0xf4f4f2, a, .2, i1 + .14).castShadow = false; }
      { const cb = add(new THREE.CylinderGeometry(.012, .012, 9, 4), 0x2a2a2a, -26.2, 4.6, i1 + .06); cb.rotation.z = 1.42; cb.castShadow = false; }
      const rf = add(new THREE.BoxGeometry(12, .75, 11.4), WH, -25, H + .3, 49.4); add(new THREE.BoxGeometry(12.05, .12, 11.45), OR, -25, H + .05, 49.4);
      const fs = add(new THREE.BoxGeometry(12, .9, .25), WH, -25, H + .15, 55.2); fs.rotation.x = .5;   // angled fascia (hat-like eave)
      acU(-26.5, 8.2, i1 + .2); acU(-28.6, 4.8, i1 + .2); acU(-21.2, 11.2, i1 + .2); }

    /* --- centre: convex curve between a -20 and -1, bulging to i 56 --- */
    { const C0 = -10.5, R0 = 11.525, IC = 44.475, T0 = .968, HL = 2 * T0, arcL = R0 * HL;
      const ct = tex(Math.round(arcL * 30), Math.round(10.4 * 30), (g, w, h) => { const X = d => d / arcL * w, Y = y => h - y * 30, P = 30;
        g.fillStyle = "#f3eedf"; g.fillRect(0, 0, w, h);
        for (const [d0, d1] of [[2.2, 7.2], [13.8, 19.2]]) { g.fillStyle = "#f4f4f0"; g.fillRect(X(d0) - 4, Y(3.2) - 4, X(d1 - d0) + 8, P * 2.1 + 8); g.fillStyle = "#5c6064"; g.fillRect(X(d0), Y(3.2), X(d1 - d0), P * 2.1);
          g.fillStyle = "rgba(255,255,255,.18)"; for (let y = Y(3.2); y < Y(1.1); y += 4) g.fillRect(X(d0), y, X(d1 - d0), 1); g.fillStyle = "#d98a3c"; g.fillRect(X(d0) - 4, Y(1.1), X(d1 - d0) + 8, 5); }
        g.fillStyle = "#3a4046"; g.fillRect(X(9.5), Y(2.4), X(1.2), P * 2.4);                  // small service door
        for (const y0 of [3.6, 7]) { for (const [d0, d1] of [[.6, 6.6], [7.2, 15], [15.6, 21.8]]) win(g, X(d0), Y(y0 + 2.6), X(d1 - d0), P * 2.0, "#f4f4f0", true);
          g.fillStyle = "#d98a3c"; g.fillRect(0, Y(y0 + .45), w, 6); }
        g.fillStyle = "rgba(90,90,80,.25)"; for (const d of [3.4, 10.4, 17.6]) g.fillRect(X(d), Y(10.3), 3, P * 10.3); });   // down pipes
      const wall = add(new THREE.CylinderGeometry(R0, R0, 10.4, 40, 1, true, -T0, HL), lam(0xffffff, { map: ct }), C0, 5.2, IC); wall.castShadow = true;
      for (const [y, ext, th] of [[3.55, .7, .26], [6.95, .9, .26], [10.4, 1.3, .38]]) { add(new THREE.CylinderGeometry(R0 + ext, R0 + ext, th, 40, 1, false, -T0, HL), WH, C0, y, IC); add(new THREE.CylinderGeometry(R0 + ext + .01, R0 + ext + .01, .1, 40, 1, true, -T0, HL), OR, C0, y - th / 2 + .06, IC); }
      const R1 = R0 - 1.4, T1 = Math.asin(9.5 / R1) - .02;
      const st = tex(512, 96, (g, w, h) => { g.fillStyle = "#efe9d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#d98a3c"; g.fillRect(0, h - 14, w, 4); for (let x = 30; x < w; x += 64) { g.fillStyle = "#3a3f44"; g.fillRect(x, 20, 10, 6); g.fillRect(x + 14, 20, 10, 6); } });
      add(new THREE.CylinderGeometry(R1, R1, 3.1, 40, 1, true, -T1, 2 * T1), lam(0xffffff, { map: st }), C0, 12.1, IC);
      add(new THREE.CylinderGeometry(R0 + .5, R0 + .5, .45, 40, 1, false, -T0, HL), WH, C0, 13.85, IC); add(new THREE.CylinderGeometry(R0 + .51, R0 + .51, .12, 40, 1, true, -T0, HL), OR, C0, 13.68, IC);
      const onArc = (t, r) => [C0 + r * Math.sin(t), IC + r * Math.cos(t)];
      for (const t of [-.75, -.42, -.05, .3, .62, .8]) { const [a, i] = onArc(t, R1 + .55); acU(a, 10.9, i, t); }                         // on the 3rd-floor roof ledge
      for (const t of [-.82, -.6, -.3, .1, .55, .72]) { const [a, i] = onArc(t, R0 + .4); acU(a, 7.4, i, t); }                            // on the 2nd ledge
      for (const t of [-.84, -.25, -.12, .42, .52, .66]) { const [a, i] = onArc(t, R0 + .25); acU(a, 4.9, i, t); }                          // wall-mounted under the ribbon windows
      for (const t of [-.84, .66]) { const [a, i] = onArc(t, R0 + .25); acU(a, 4.1, i, t); } }

    /* --- right: 3-storey block a -1..11, rear face at i 55: plain left part with porch, cat ladder + green tank, windows with hoods on the right --- */
    { const a0 = -1, a1 = 11, i1 = 55, H = 12.4;
      add(new THREE.BoxGeometry(a1 - a0, H, i1 - 44), CR, (a0 + a1) / 2, H / 2, (44 + i1) / 2);
      const rt = wallT(12, H, (g, w, h, X, Y) => {
        g.fillStyle = "#cfc9b8"; g.fillRect(X(.8), Y(3.3), X(4), X(3.3)); g.fillStyle = "#3a4046"; g.fillRect(X(2.6), Y(2.4), X(1.1), X(2.4)); win(g, X(1.2), Y(2.3), X(.8), X(1.6), "#f4f4f0", false);
        win(g, X(4.9), Y(2.4), X(.5), X(.5), "#d98a3c", false);
        for (const y0 of [3.5, 7]) win(g, X(1.6), Y(y0 + 2.5), X(1.2), X(1.6), "#d98a3c", false);
        for (const y0 of [3.5, 7]) { win(g, X(7.6), Y(y0 + 2.5), X(1.4), X(1.9), "#d98a3c", false); win(g, X(9.8), Y(y0 + 2.5), X(1.4), X(1.9), "#d98a3c", false); }
        win(g, X(7.4), Y(1.9), X(.9), X(.6), "#d98a3c", false); win(g, X(9.6), Y(1.9), X(.9), X(.6), "#d98a3c", false);
        g.fillStyle = "#d98a3c"; g.fillRect(0, Y(3.5), w, 4); g.fillRect(0, Y(7), w, 4); });
      plane(a1 - a0, H, rt, (a0 + a1) / 2, H / 2, i1 + .02, 0);
      // porch: cantilevered slab with a deep orange-edged frame, piers, steps, railing
      add(new THREE.BoxGeometry(4.6, .35, 2.4), WH, 1.8, 3.55, i1 + 1.2); add(new THREE.BoxGeometry(4.62, .1, 2.42), OR, 1.8, 3.38, i1 + 1.2);
      for (const a of [-.4, 4]) add(new THREE.BoxGeometry(.3, 3.4, .3), WH, a, 1.7, i1 + 2.2); add(new THREE.BoxGeometry(4.6, .4, .3), WH, 1.8, 3.1, i1 + 2.3);
      steps(2.6, i1 + 2.4, 2.2, 4); rail(-.3, 1.4, i1 + 2.3, 0);
      // window hoods over the right part (sloped slabs with an orange edge)
      for (const y of [6.5, 10]) for (const a of [7.4, 9.6]) { const hd = add(new THREE.BoxGeometry(2.1, .14, 1.1), WH, a + .7, y, i1 + .55); hd.rotation.x = .22; add(new THREE.BoxGeometry(2.12, .08, .1), OR, a + .7, y - .12, i1 + 1.08); }
      add(new THREE.BoxGeometry(5.6, .3, 1.3), WH, 8.6, 3.55, i1 + .65); add(new THREE.BoxGeometry(5.62, .1, 1.32), OR, 8.6, 3.4, i1 + .65);   // ground-floor eave
      // caged cat ladder up the corner and the green water tank half-way up
      { const la = 5.3, li = i1 + .55; for (const e of [-.22, .22]) add(new THREE.BoxGeometry(.05, 9.8, .05), 0xb09a86, la + e, 8.1, li);
        for (let y = 3.4; y < 13; y += .32) add(new THREE.BoxGeometry(.44, .03, .03), 0xb09a86, la, y, li).castShadow = false;
        for (let y = 5.8; y < 13; y += .9) { const hp = add(new THREE.TorusGeometry(.42, .02, 4, 12, Math.PI), 0xb09a86, la, y, li); hp.rotation.x = Math.PI / 2; hp.castShadow = false; }
        for (const e of [-.4, 0, .4]) add(new THREE.BoxGeometry(.03, 7.2, .03), 0xb09a86, la + e, 9.4, li + .4 - Math.abs(e) * .5).castShadow = false;
        for (let y = .8; y < 3.2; y += .5) add(new THREE.BoxGeometry(.3, .04, .25), 0xb5b8ba, la, y, i1 + .12);   // step irons below
        add(new THREE.CylinderGeometry(.75, .75, 1.9, 18), 0x6c9a8a, la + .1, 4.6, i1 + .9); add(new THREE.CylinderGeometry(.77, .77, .08, 18), 0x587e70, la + .1, 5.55, i1 + .9); }
      add(new THREE.BoxGeometry(.5, .45, .2), 0x2c2f33, 4.6, 12.2, i1 + .2);                    // LED floodlight under the eave
      const rf = add(new THREE.BoxGeometry(13.2, .6, 12.4), WH, 5, H + .25, 49.6); add(new THREE.BoxGeometry(13.25, .12, 12.45), OR, 5, H, 49.6);
      const fs = add(new THREE.BoxGeometry(13.2, .8, .25), WH, 5, H + .1, 55.9); fs.rotation.x = .5;
      acU(8, 1.8, i1 + .2); acU(9.2, 1.8, i1 + .2); acU(10.2, 7.8, i1 + .2); acU(7.2, 4.6, i1 + .2); acU(-.4, 8.2, i1 + .2); }
  }
  // ---- dirt lane along the left fence: low cream wall with green cap, clipped hedge, flame trees (phượng)
  add(new THREE.BoxGeometry(.3, .55, 126), kerbC, 23.4, .28, 118); add(new THREE.BoxGeometry(.4, .08, 126), capG, 23.4, .57, 118);
  for (let i = 56; i < 181; i += 1.4) { const h = add(new THREE.BoxGeometry(.9, 1.1, 1.5), R() < .5 ? leaf : lam(0x2f5f2e), 22.7, 1.1, i); h.castShadow = false; }
  /* (v226, ledat) phượng rebuilt ("phuong" kind) and set right against the Dacinco-side wall (was a = 21.2), red petals fallen on the lane */
  const petalT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), r = rng(226);
    for (let k = 0; k < 520; k++) { const d = Math.pow(r(), .6) * 120, t = r() * 6.3, x = 128 + Math.cos(t) * d, y = 128 + Math.sin(t) * d; g.fillStyle = ["#c8141e", "#e0301c", "#a80e1a", "#f0602a"][k % 4];
      g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 3 + r() * 3, 2 + r() * 2, 0, 0, 6.3); g.fill(); g.restore(); }
    return new THREE.CanvasTexture(c); })();
  const petalM = lam(0xffffff, { map: petalT, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2 }), petalG = new THREE.PlaneGeometry(1, 1); petalG.rotateX(-Math.PI / 2);
  for (const [i, s] of [[62, 1.15], [84, 1.2], [104, 1.1], [124, 1.15], [146, 1], [168, 1.1]]) { rtree(22.75, i, s * .88, "phuong");
    const pt = add(petalG, petalM, 21.6, .075, i + .8); pt.scale.set(5.5 * s, 1, 6.5 * s); pt.castShadow = false; }
  // ---- SÂN PICKLEBALL (v65): bigger, three courts (v70: lengthwise along i, side by side along a) under one grey steel roof, green netting with a gate,
  //      a small store room inside the netting at the left end, two big old shade trees outside
  const PA = PB.a, PI = PB.i, PW = PB.w, PD = PB.d, PH = 6.8;
  flat(PW, PD, lam(0x3d7a4a), PA, .07, PI, -3);
  // (v71) courts back across (length along a), stacked along i; the store room moved to the opposite (right, -a) end, its back wall to the outside
  const courtT = tex(512, 240, (g, w, h) => { g.fillStyle = "#2f5f9a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    const k = w * 2.13 / 13.4; g.beginPath(); g.moveTo(w / 2 - k, 0); g.lineTo(w / 2 - k, h); g.moveTo(w / 2 + k, 0); g.lineTo(w / 2 + k, h); g.moveTo(0, h / 2); g.lineTo(w / 2 - k, h / 2); g.moveTo(w / 2 + k, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.fillStyle = "rgba(90,150,210,.35)"; g.fillRect(w / 2 - k + 3, 3, 2 * k - 6, h - 6); });
  const CA0 = PA + PB.shift;   // courts' centre along a (the store room takes the -a end)
  for (const ci of [PI - PB.pitch, PI, PI + PB.pitch]) {
    flat(26, 7, lam(0xffffff, { map: courtT }), CA0, .09, ci, -4);   // (v83) sân dài thêm, bớt khoảng trống 2 đầu
    add(new THREE.BoxGeometry(.04, .88, 7.6), lam(0x222222, { transparent: true, opacity: .55 }), CA0, .45, ci).castShadow = false;
    for (const e of [-1, 1]) add(new THREE.CylinderGeometry(.04, .04, .95, 6), 0x333333, CA0, .47, ci + e * 3.8);
    add(new THREE.BoxGeometry(.05, .06, 7.6), 0xf4f4f0, CA0, .9, ci).castShadow = false; }
  // (v83) benches all round the courts for watching and resting: along the front and back netting and at the far end
  { const bench = (a, i, ry) => { const g = new THREE.Group(); g.position.set(a, 0, i); g.rotation.y = ry; root.add(g);
      add(new THREE.BoxGeometry(2, .08, .42), 0x2f6fb8, 0, .46, 0, g); add(new THREE.BoxGeometry(2, .38, .06), 0x2f6fb8, 0, .76, -.2, g);
      for (const x of [-.85, .85]) { add(new THREE.BoxGeometry(.06, .46, .4), 0x9aa2a8, x, .23, 0, g); add(new THREE.BoxGeometry(.06, .5, .06), 0x9aa2a8, x, .7, -.2, g); } };
    const i0 = PI - PD / 2, i1 = PI + PD / 2;
    for (let a = PA - PW / 2 + 2.5; a < PA + PW / 2 - 6; a += 3.2) { bench(a, i0 + .75, 0); bench(a, i1 - .75, Math.PI); }
    for (let i = i0 + 4; i < i1 - 3; i += 3.2) bench(PA - PW / 2 + .75, i, Math.PI / 2); }
  // carrying flat black awning roofs in three stepped sections, scalloped valances,
  // green chain-link netting with a door and the CẢNG CAM RANH banner, a green corrugated store shed in the front corner, flood lights
  const latT = tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#1b1d1f"; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); });
  const latBeamT = tex(256, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#1b1d1f"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 2); g.lineTo(w, 2); g.moveTo(0, h - 2); g.lineTo(w, h - 2); for (let x = 0; x < w; x += 32) { g.moveTo(x, 2); g.lineTo(x + 16, h - 2); g.lineTo(x + 32, 2); } g.stroke(); });
  const latM = (rep) => { const t = latT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, rep); return lam(0xffffff, { map: t, transparent: true, alphaTest: .4 }); };
  const beamM = (len) => { const t = latBeamT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 4, 1); return lam(0xffffff, { map: t, transparent: true, alphaTest: .4 }); };
  const latCol = (a, i, h) => { for (const r of [0, Math.PI / 2]) { const p = add(new THREE.PlaneGeometry(.55, h), latM(h / .6), a, h / 2, i); p.rotation.y = r; p.castShadow = false; } add(new THREE.BoxGeometry(.6, .1, .6), 0x1b1d1f, a, .05, i); };
  const beam = (a0, i0, a1, i1, y) => { const len = Math.hypot(a1 - a0, i1 - i0), p = add(new THREE.PlaneGeometry(len, .6), beamM(len), (a0 + a1) / 2, y, (i0 + i1) / 2); p.rotation.y = -Math.atan2(i1 - i0, a1 - a0); p.castShadow = false; };
  const valT = tex(256, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#26292c"; g.fillRect(0, 0, w, h * .45); for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, h * .45, 16, 0, Math.PI); g.fill(); } });
  const valM = (len) => { const t = valT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 1.4, 1); return lam(0xffffff, { map: t, transparent: true, alphaTest: .4 }); };
  const blackRoof = lam(0xffffff, { map: corr("#9ea3a6", [PW / 1.1, 1]) });   // (v201, ảnh Map) grey corrugated roofs, 3 sections
  const i0R = PI - PD / 2, i1R = PI + PD / 2;
  // (v77) the three stepped awning roofs now run along the courts: one section over each court, stacked along i, each spanning the full width
  const a0R = PA - PW / 2, a1R = PA + PW / 2, ID = PD / 3;
  [5.9, 6.6, 7.4].forEach((hh, k) => { const s0 = i0R + k * ID, s1 = s0 + ID, ic = (s0 + s1) / 2;
    const rf = add(new THREE.BoxGeometry(PW + .8, .08, ID + .6), blackRoof, PA, hh - .25, ic); rf.rotation.z = .02;
    for (const [aa, ii, l, ry] of [[PA, s0 - .3, PW + .8, 0], [PA, s1 + .3, PW + .8, 0], [a0R - .4, ic, ID + .6, Math.PI / 2], [a1R + .4, ic, ID + .6, Math.PI / 2]]) { const v = add(new THREE.PlaneGeometry(l, .55), valM(l), aa, hh - .55, ii); v.rotation.y = ry; v.castShadow = false; }
    for (const i of [s0, s1]) for (const a of [a0R, PA, a1R]) latCol(a, i, hh + .3);
    beam(a0R, s0, a1R, s0, hh); beam(a0R, s1, a1R, s1, hh); beam(a0R, s0, a0R, s1, hh); beam(a1R, s0, a1R, s1, hh); beam(a0R, ic, a1R, ic, hh - .1);
    for (const a of [PA - 9, PA - 3, PA + 3, PA + 9]) add(new THREE.CylinderGeometry(.05, .05, 1.2, 6), 0x555555, a, hh - .9, ic).castShadow = false;   // hanging court lights
  });
  // chain-link netting walls with green shade cloth on the lower part
  const chainT = tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(30,110,80,.55)"; g.fillRect(0, h * .35, w, h * .65); g.strokeStyle = "rgba(200,210,205,.7)"; g.lineWidth = 1.5; g.beginPath(); for (let k = -w; k < w * 2; k += 8) { g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k, h); g.lineTo(k + h, 0); } g.stroke(); });
  const netM2 = (len) => { const t = chainT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 1.5, 1); return lam(0xffffff, { map: t, transparent: true, depthWrite: false }); };
  const NH = 4.2;
  { const g0 = PB.gate;
    { const nw = add(new THREE.PlaneGeometry(PW, NH), netM2(PW), PA, NH / 2, i0R); nw.castShadow = false; }   // (v81) front side closed; the only door is at the lane-side corner
    const nb = add(new THREE.PlaneGeometry(PW, NH), netM2(PW), PA, NH / 2, i1R); nb.castShadow = false;
    { const ns = add(new THREE.PlaneGeometry(PD, NH), netM2(PD), PA - PW / 2, NH / 2, PI); ns.rotation.y = Math.PI / 2; ns.castShadow = false; }
    { const aS = PA + PW / 2, dI = PB.sideDoor;   // (v79) small door in the side facing the lane
      for (const [j0, j1] of [[i0R, dI - .6], [dI + .6, i1R]]) { const ns = add(new THREE.PlaneGeometry(j1 - j0, NH), netM2(j1 - j0), aS, NH / 2, (j0 + j1) / 2); ns.rotation.y = Math.PI / 2; ns.castShadow = false; }
      for (const i of [dI - .6, dI + .6]) add(new THREE.BoxGeometry(.1, 2.2, .1), 0x9aa2a8, aS, 1.1, i); add(new THREE.BoxGeometry(.1, .1, 1.3), 0x9aa2a8, aS, 2.2, dI);
      const dr = add(new THREE.PlaneGeometry(1.1, 2.1), netM2(1.1), aS + .45, 1.05, dI - .45); dr.rotation.y = Math.PI / 2 - .7; dr.castShadow = false; }
    for (let a = PA - PW / 2; a <= PA + PW / 2 + .1; a += 3) for (const i of [i0R, i1R]) add(new THREE.CylinderGeometry(.04, .04, NH, 6), 0x9aa2a8, a, NH / 2, i).castShadow = false;
    for (let i = i0R; i <= i1R + .1; i += 3) for (const a of [PA - PW / 2, PA + PW / 2]) add(new THREE.CylinderGeometry(.04, .04, NH, 6), 0x9aa2a8, a, NH / 2, i).castShadow = false;
    for (const k of [0, 1, 2, 3, 4, 5]) { const st = add(new THREE.CylinderGeometry(.03, .03, 3.4, 5), 0x9aa2a8, PA - PW / 2 + 5 + k * 6, 1.4, i0R - .9); st.rotation.x = -.6; st.castShadow = false; } }   // diagonal stays
  // banner "CẢNG CAM RANH" on the netting beside the door
  { const bt = tex(1024, 220, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d4f8f"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);   // (v82) chữ to rõ, không logo
      g.fillStyle = "#1d4f8f"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '900 84px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif'; g.fillText("SÂN PICKLEBALL", w / 2, 68, w - 60);
      g.fillStyle = "#c8202a"; g.font = '900 76px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif'; g.fillText("CẢNG CAM RANH", w / 2, 160, w - 60); });
    const m = add(new THREE.PlaneGeometry(4.6, 1.0), lam(0xffffff, { map: bt }), PA + PW / 2 + .06, 3.1, PB.sideDoor + 1.2); m.castShadow = false; m.rotation.y = Math.PI / 2; }   // (v81) bảng hiệu trên cửa vào
  // green corrugated store shed (nhà kho) in the front corner, mono-pitch roof, door to the courts side
  { const sa = PB.store.a, si = PB.store.i, sw = PB.store.w, sd = PB.store.d;
    const gT = tex(64, 64, (g, w, h) => { g.fillStyle = "#3f8a58"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 4, 0, 3, h); } }, [4, 1]);
    add(new THREE.BoxGeometry(sw, 2.7, sd), lam(0xffffff, { map: gT }), sa, 1.35, si); const r = add(new THREE.BoxGeometry(sw + .6, .1, sd + .5), 0x2a5e3c, sa, 2.95, si); r.rotation.z = .1;
    add(new THREE.BoxGeometry(.06, 2.0, 1.0), 0x24533a, sa - sw / 2 - .03, 1.0, si + 1).castShadow = false; add(new THREE.BoxGeometry(1.5, .45, .5), 0x8a5a3a, CA0, .45, i1R - .8); }
  // flood light poles (LED heads) and a red mobile light-tower trolley, potted bonsai and bins by the door
  { const pole = (a, i, h, n) => { add(new THREE.CylinderGeometry(.09, .12, h, 8), 0xb8bdc0, a, h / 2, i); add(new THREE.BoxGeometry(1.6, .08, .08), 0x333333, a, h + .1, i);
      for (let k = 0; k < n; k++) { const hd = add(new THREE.BoxGeometry(.55, .45, .2), 0x1d1f21, a - .6 + k * (1.2 / Math.max(1, n - 1)), h + .35, i - .1); hd.rotation.x = .4; add(new THREE.BoxGeometry(.48, .38, .02), lam(0xe8eef2, { emissive: 0x444444 }), a - .6 + k * (1.2 / Math.max(1, n - 1)), h + .33, i - .22).rotation.x = .4; } };
    pole(PA - PW / 2 + 1, i0R - .6, 8.5, 3); pole(PA + PW / 2 - 1.5, i0R - .8, 6.5, 1);
    const tr = new THREE.Group(); tr.position.set(PA + PW / 2 + 2.6, 0, PB.sideDoor + 6); tr.rotation.y = Math.PI / 2; root.add(tr);
    add(new THREE.BoxGeometry(2.2, .14, 1.4), 0xb3261e, 0, .35, 0, tr); for (const e of [-1, 1]) { const l = add(new THREE.BoxGeometry(.1, 2.4, .1), 0xb3261e, e * 1, 1.5, 0, tr); l.rotation.z = -e * .25; } add(new THREE.BoxGeometry(2.2, .1, .1), 0xb3261e, 0, 2.6, 0, tr);
    add(new THREE.CylinderGeometry(.06, .06, 5, 6), 0xcfd3d6, 0, 3, 0, tr); add(new THREE.BoxGeometry(.4, .5, .2), 0xe9e6dc, .3, 1.6, .1, tr); for (const x of [-1, 1]) for (const z of [-.6, .6]) add(new THREE.CylinderGeometry(.1, .1, .08, 8), 0x222222, x, .1, z, tr);
    { const a = PA + PW / 2 + 1.2, i = PB.sideDoor - 2.4; NATURE.clip(root, a, NATURE.clayPot(root, a, 0, i, .46), i, "bushs", 1, .62); }
    for (const i of [PB.sideDoor + 2.2, PB.sideDoor + 3.4]) add(new THREE.CylinderGeometry(.28, .24, .7, 10), 0xf2f2ee, PA + PW / 2 + .6, .35, i); }
  // two big old shade trees outside the courts
  for (const [a, i, s] of PB.trees) rtree(a, i, s * 1.12, "big");   // (v132)
  // ---- at the back: light metal shed, a two-storey house with a red tiled hip roof, a yellow clamshell grab and a small yellow crane parked on the dirt
  add(new THREE.BoxGeometry(14, 5.5, 9), 0xd7dde2, -30, 2.75, 180); { const r = add(new THREE.BoxGeometry(14.6, .15, 10), 0xb8c2c8, -30, 5.8, 180); r.rotation.x = .08; }
  // ---- (v73, ảnh thật) 2 tòa nhà sau sân Pickleball: the old two-storey villa (white-grey stucco gone grey-green with damp, red tiled hip roof,
  //      a wide front balcony on columns, louvred blue-grey shutters, a stone plinth and steps) and a tall silver corrugated warehouse beside it;
  //      a low green corrugated warehouse on the other side
  { const B0 = PB.old, a0 = B0.a0, a1 = B0.a1, i0 = B0.i0, i1 = B0.i1, ac = (a0 + a1) / 2, ic = (i0 + i1) / 2, LA = a1 - a0, DI = i1 - i0, H = 7.2;
    const stuc = tex(256, 256, (g, w, h) => { g.fillStyle = "#e4e2da"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${70 + R() * 40},${80 + R() * 30},${60 + R() * 20},${.08 + R() * .16})`; g.fillRect(R() * w, R() * h * .3, 3 + R() * 12, h * (.3 + R() * .7)); }
      g.fillStyle = "rgba(60,70,50,.3)"; g.fillRect(0, h - 30, w, 30); g.fillStyle = "rgba(50,60,40,.25)"; g.fillRect(0, h * .48, w, 10); }, [3, 1]);
    add(new THREE.BoxGeometry(LA, H, DI), lam(0xffffff, { map: stuc }), ac, H / 2, ic);
    add(new THREE.BoxGeometry(LA + .4, .9, DI + .4), 0x7b766a, ac, .45, ic);                                              // stone plinth
    for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(2.4, .2, .35), 0x8d887c, a0 + 3, .1 + k * .2, i0 - .9 + k * .3);  // steps
    const sh = lam(0x8fa9b5), dk = lam(0x2a2826);
    for (const fa of [0, 1]) { const y = fa ? 5.3 : 2.2;
      for (let k = 0; k < 4; k++) { const a = a0 + 2 + k * (LA - 4) / 3; add(new THREE.BoxGeometry(1.5, 1.9, .08), dk, a, y, i0 - .03).castShadow = false;
        for (const e of [-1, 1]) add(new THREE.BoxGeometry(.72, 1.9, .06), sh, a + e * .4, y, i0 - .1).castShadow = false; }
      for (let k = 0; k < 2; k++) { const i = i0 + 2.5 + k * 5; add(new THREE.BoxGeometry(.08, 1.9, 1.5), dk, a1 + .03, y, i).castShadow = false; add(new THREE.BoxGeometry(.06, 1.9, 1.4), sh, a1 + .1, y, i).castShadow = false; } }
    // balcony slab across the front at the upper floor, on square columns, with a solid parapet
    add(new THREE.BoxGeometry(LA - 2, .3, 2.2), 0xd8d5cc, ac + .5, 3.75, i0 - 1.1); add(new THREE.BoxGeometry(LA - 2, .9, .15), 0xcfccc2, ac + .5, 4.35, i0 - 2.15);
    for (const a of [a0 + 1.6, ac + .5, a1 - .6]) add(new THREE.BoxGeometry(.35, 3.6, .35), 0xd8d5cc, a, 1.8, i0 - 2);
    for (let k = 0; k < 6; k++) { const v = add(new THREE.BoxGeometry(.25, 3 + R() * 3, .08), lam(0x3f5a32), a0 + 5 + R() * 3, 3.4, i0 - .06); v.castShadow = false; }   // creeper on the wall
    // red tiled hip roof
    const tile = tex(128, 128, (g, w, h) => { g.fillStyle = "#9a3f28"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) { g.fillStyle = "rgba(40,15,10,.35)"; g.fillRect(0, y, w, 2); } for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(60,50,40,${.15 + R() * .2})`; g.fillRect(R() * w, R() * h, 4 + R() * 10, 3 + R() * 6); } }, [4, 2]);
    const roofG = new THREE.ConeGeometry(1, 1, 4, 1); roofG.rotateY(Math.PI / 4); const rM = new THREE.Mesh(roofG, lam(0xffffff, { map: tile })); rM.scale.set((LA + 2) / Math.SQRT2 * 1, 3.2, (DI + 2) / Math.SQRT2); rM.position.set(ac, H + 1.6, ic); rM.castShadow = true; root.add(rM);
    add(new THREE.BoxGeometry(LA + 1.4, .25, DI + 1.4), 0xd8d5cc, ac, H + .05, ic); }
  { // tall silver corrugated warehouse with a low gable, beside the villa
    const W0 = 2, W1 = 13, J0 = 162, J1 = 184, WH = 6.5,   /* (v201, ảnh Map) kho trắng ở cuối sân pickleball */ wc = (W0 + W1) / 2, jc = (J0 + J1) / 2;
    const sT = tex(64, 64, (g, w, h) => { g.fillStyle = "#c9ced1"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(x + 4, 0, 3, h); } }, [8, 1]);
    add(new THREE.BoxGeometry(W1 - W0, WH, J1 - J0), lam(0xffffff, { map: sT }), wc, WH / 2, jc);
    for (const e of [-1, 1]) { const r = add(new THREE.BoxGeometry((W1 - W0) / 2 + .6, .12, J1 - J0 + .6), 0xb9bfc2, wc + e * (W1 - W0) / 4, WH + .55, jc); r.rotation.z = -e * .2; }
    for (const ii of [J0 - .02, J1 + .02]) { const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute([W0, WH, ii, W1, WH, ii, wc, WH + 1.1, ii], 3)); tg.computeVertexNormals(); root.add(new THREE.Mesh(tg, lam(0xc9ced1))); }
    add(new THREE.BoxGeometry(4, 5, .08), 0xaab0b3, wc, 2.5, J0 - .05); }
  { // low green corrugated warehouse on the other side (behind the right corner of the courts)
    const gT2 = tex(64, 64, (g, w, h) => { g.fillStyle = "#4f9a72"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x + 4, 0, 3, h); } g.fillStyle = "#e7dcae"; g.fillRect(0, h - 14, w, 14); }, [10, 1]);
    add(new THREE.BoxGeometry(26, 6.4, 36), lam(0xffffff, { map: gT2 }), -60, 3.2, 106); const r = add(new THREE.BoxGeometry(26.8, .14, 36.8), 0xa9c97e, -60, 6.6, 106);   /* (v201, ảnh Map) kho lớn mái xanh nhạt bên ngoài tường dãy gara */   /* (v200) lùi theo sân pickleball */ r.rotation.x = .06; }
  /* (v201, ảnh Map 3D ledat) behind the office: the rear boundary wall runs right behind the carports (a -36.5 .. 10.5); past it the open dirt
     yard with the pickleball hall, rows of precast concrete blocks, a teal-roofed warehouse and a long low red-brick shed on the left side, a big tree */
  { const wallM = lam(0xf1efe8), capM = lam(0xd9d4c4);
    add(new THREE.BoxGeometry(47, 2.2, .25), wallM, -13, 1.1, 104.3); add(new THREE.BoxGeometry(47.2, .1, .4), capM, -13, 2.25, 104.3);
    for (let a = -36; a <= 10.5; a += 3.9) add(new THREE.BoxGeometry(.4, 2.4, .4), capM, a, 1.2, 104.3);
    for (let a = -8; a < 10; a += 1.6) { const b = add(new THREE.SphereGeometry(.8 + R() * .3, 8, 6), R() < .5 ? leaf : leaf2, a, .7, 105.6 + R() * .6); b.scale.y = .8; b.castShadow = false; }
    const tealT = corr("#4f8f8a", [12, 1]), tl = new THREE.Group(); tl.position.set(39, 0, 140); root.add(tl);
    add(new THREE.BoxGeometry(18, 4.6, 26), lam(0xe6e3da), 0, 2.3, 0, tl);
    for (const e of [-1, 1]) { const r = add(new THREE.BoxGeometry(9.8, .12, 27), lam(0xffffff, { map: tealT }), e * 4.6, 5.25, 0, tl); r.rotation.z = -e * .2; }
    const red = tex(256, 32, (g, w, h) => { g.fillStyle = "#a9533c"; g.fillRect(0, 0, w, h); for (let x = 4; x < w; x += 22) { g.fillStyle = "#3a2a24"; g.fillRect(x, 10, 12, 18); } }, [6, 1]);
    add(new THREE.BoxGeometry(4, 2.4, 32), lam(0xffffff, { map: red }), 28.5, 1.2, 136); add(new THREE.BoxGeometry(4.6, .12, 32.6), 0x8a3f2e, 28.5, 2.5, 136);
    const blk = new THREE.BoxGeometry(1.2, .8, 2.4), bm = lam(0xdedbd2);
    { const pos = []; for (let r = 0; r < 6; r++) for (let k = 0; k < 14; k++) pos.push([-34 - r * 3.2, .4, 150 + k * 2.8]); for (let k = 0; k < 8; k++) pos.push([19.6 + (k % 2) * 1.5, .4, 128 + (k >> 1) * 3]);   /* (v206, ledat) 8 khối bê tông sát vách tole xanh */
      const im = new THREE.InstancedMesh(blk, bm, pos.length), M4 = new THREE.Matrix4(); pos.forEach((p, n) => { M4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(n, M4); }); im.castShadow = true; im.receiveShadow = true; root.add(im); }
    rtree(-37, 148, 1.25, "big"); }
  // yellow aggregate hopper in front of the silver warehouse (ảnh)
  { const yl = lam(0xe8b41c), g = new THREE.Group(); g.position.set(20.1, 0, 114); root.add(g);   /* (v206, ledat) sát vách tole xanh */
    for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) add(new THREE.BoxGeometry(.18, 2.4, .18), yl, x, 1.2, z, g);
    add(new THREE.BoxGeometry(3.8, 1.1, 2.6), yl, 0, 3.0, 0, g); const f = add(new THREE.CylinderGeometry(1.6, .3, 1.4, 4), yl, 0, 1.9, 0, g); f.rotation.y = Math.PI / 4; }
  { const yl = lam(0xe8b41c); const g = new THREE.Group(); g.position.set(14, 0, 124); g.visible = false; root.add(g);
    for (const e of [-1, 1]) { const j = add(new THREE.BoxGeometry(.25, 1.6, 1.6), yl, e * .7, .9, 0, g); j.rotation.x = e * .3; } add(new THREE.BoxGeometry(1.2, .5, .6), yl, 0, 1.9, 0, g); add(new THREE.CylinderGeometry(.08, .08, 1.2, 6), 0x333333, 0, 2.7, 0, g);
    const c = new THREE.Group(); c.position.set(12, 0, 156); root.add(c); for (const e of [-1, 1]) add(new THREE.BoxGeometry(.5, .6, 3.4), 0x2f2f2f, e * 1.1, .3, 0, c);
    add(new THREE.BoxGeometry(2.4, 1.6, 2.6), yl, 0, 1.4, 0, c); add(new THREE.BoxGeometry(1, 1.2, 1.1), 0x2b3a44, -.6, 2.6, -.5, c); const bm = add(new THREE.BoxGeometry(.35, .35, 9), yl, 0, 4.6, -3.6, c); bm.rotation.x = .75; }
}
