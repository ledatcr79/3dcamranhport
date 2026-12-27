/* ================= Khu vực Trung tâm khai thác (video flycam DJI_0211) =================
   West of the approach root: dark asphalt car park on reclaimed land with a concrete seawall and rows of parked cars,
   a blue-roofed open canopy beside the operations building, a small 2-storey annex with a green roof, low white sheds to the north,
   and a small concrete pier with white box trucks, speedboats moored along the seawall and blue fishing / passenger boats. */
function buildTTKTArea() {
  buildToCauBen();   // (v156)
  const cache = {};
  const L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const G = (x, z, rot) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = rot || 0; scene.add(g); return g; };
  const b = (g, w, h, d, c, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(c)); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  const cyl = (g, r0, r1, h, c, x, y, z, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), L(c)); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const R = rng(2110);
  const W = G(0, 0, 0);                                // world-aligned group: local (x, y, -z)

  /* ---------- car park: seawall along the two water edges (west + south-west shore) ---------- */
  const CP = TTKT_PARK;                              // [[x,z]...] defined in world.js
  const wall = (x0, z0, x1, z1) => { const Lg = Math.hypot(x1 - x0, z1 - z0), g = G((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, x1 - x0));
    b(g, Lg + .6, 1.9, .7, 0xcdcac1, 0, -.6, 0, false); b(g, Lg + .6, .18, .8, 0xe2dfd6, 0, .4, 0, false); };
  wall(CP[3][0], CP[3][1], CP[0][0], CP[0][1]); wall(CP[2][0], CP[2][1], CP[3][0], CP[3][1]);
  // painted bays along the east and north edges
  for (let z = -683; z > -737; z -= 2.8) b(W, 5, .02, .08, 0xe8e8e2, -125, .05, -z, false);
  for (let x = -158; x < -128; x += 2.8) b(W, .08, .02, 5, 0xe8e8e2, x, .05, 681, false);
  const car = (x, z, rot, col) => { const g = G(x, z, rot); const v = CARS.sedan(col, { suv: ((x * 7 + z * 3) | 0) % 4 === 0 }); v.rotation.y = Math.PI / 2; g.add(v); return g; };   // (v121) rounded glossy car along local x
  const cols = [0xf2f2ee, 0xf2f2ee, 0xf2f2ee, 0xc9ccce, 0x2a2c2e, 0x8a1f24, 0xf2f2ee, 0x9aa1a6, 0x1f3550];
  for (let z = -684.4; z > -736; z -= 2.8) if (R() < .82) car(-125 + (R() - .5) * .3, z, Math.PI, cols[Math.floor(R() * cols.length)]);         // nose to the kerb (east row)
  for (let x = -156.6; x < -129; x += 2.8) if (R() < .7) car(x, -681 - (R() - .5) * .3, Math.PI / 2, cols[Math.floor(R() * cols.length)]);  // north row
  car(-146, -712, .4, 0xf4f4f0);                                                   // the white sedan in the middle of the lot (video)
  { const g = G(-150, -716, -.38); b(g, 6.2, 2.4, 2.1, 0xf0f0ea, 0, 1.4, 0); b(g, 6.25, .5, 2.15, 0x22313b, .2, 1.9, 0, false); for (const dx of [-2, 2]) b(g, .8, .6, 2.2, 0x1b1b1b, dx, .3, 0, false); }   // white minibus

  /* ---------- open canopy (blue roof) beside the operations building ---------- */
  { const x0 = -118, x1 = -101.5, z0 = -726, z1 = -700, H = 4.4;
    for (let x = x0 + .4; x <= x1; x += (x1 - x0 - .8) / 3) for (let z = z0 + .4; z <= z1; z += (z1 - z0 - .8) / 4) b(W, .22, H, .22, 0xeeeeea, x, H / 2, -z);
    const r1 = b(W, (x1 - x0) / 2 + .6, .14, z1 - z0 + 1.2, 0x2f6fc4, x0 + (x1 - x0) * .25 - .1, H + .55, -(z0 + z1) / 2); r1.rotation.z = .13;
    const r2 = b(W, (x1 - x0) / 2 + .6, .14, z1 - z0 + 1.2, 0x2f6fc4, x0 + (x1 - x0) * .75 + .1, H + .55, -(z0 + z1) / 2); r2.rotation.z = -.13;
    b(W, x1 - x0 + 1, .3, .3, 0xeeeeea, (x0 + x1) / 2, H, -z0); b(W, x1 - x0 + 1, .3, .3, 0xeeeeea, (x0 + x1) / 2, H, -z1);
    // benches and a few motorbikes in the shade
    for (const z of [-706, -712, -718]) b(W, 3.2, .45, .6, 0x8a6b3c, -113, .45, -z);
    for (let z = -703; z > -724; z -= .9) if (R() < .6) SCOOTER.park(W, -104, -z, Math.PI / 2 + (R() - .5) * .3, SCOOTER.tone(Math.floor(R() * 99)));
  }

  /* (v142) the old green-roofed annex is replaced by the Đồn Biên phòng model below */
  /* ---------- low white sheds north of the operations building ---------- */
  for (const [cx, cz, w, d, h, roof] of [[-137, -671.5, 22, 8, 3.6, 0x8fb7d4], [-112, -690, 10, 7, 3.2, 0xdfe2e2], [-155, -660, 9, 6, 3, 0x4f8f62]]) {
    const g = G(cx, cz, 0); b(g, w, h, d, 0xf2f0ea, 0, h / 2, 0); b(g, w + .6, .2, d + .6, roof, 0, h + .1, 0);
    for (let x = -w / 2 + 1.6; x < w / 2 - 1; x += 3.2) b(g, 1.2, 1, d + .06, 0x4e6574, x, 1.7, 0, false);
    b(g, 1.4, 2.2, .1, 0x5b6770, w / 2 - 2, 1.1, -d / 2 - .05, false);
  }

  /* (v84) bến xe + cano sát đồn biên phòng: removed at ledat's request */

  /* ---------- (v142, ảnh ledat) ĐỒN BIÊN PHÒNG — Trạm Biên phòng cửa khẩu cảng Cam Ranh: white 2-storey block behind a deep
     white column-and-beam frame facing the road (east), balconies with red-brick parapets and cream rails, green doors and windows,
     green name board with yellow letters under the centre balcony, national flag on the balcony, radar + camera mast on the roof;
     a lower side wing to the north with a green lean-to awning, a folding steel gate and a water tank on its roof ---------- */
  const cvTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  { const S = (w, h, d, c, x, y, z, sh = true) => b(W, w, h, d, c, x, y, -z, sh);        // site-coordinate box: w along x, d along z
    const WH = 0xf3f1ea, WH2 = 0xe9e6dc, BRK = 0x9b3a32, RAIL = 0xe8d9a8, GRN = 0x2f5a44, FX = -84.5;   // FX = front face of the column frame
    const Z0 = -745, Z1 = -730, ZC = (Z0 + Z1) / 2, CX = -86.6;                                        // CX = facade wall behind the balconies
    S(CX + 100, 7.4, Z1 - Z0, WH, (CX - 100) / 2, 3.7, ZC);                                             // main block
    S(-84.2 + 100.2, .4, Z1 - Z0 + .5, WH, (-84.2 - 100.2) / 2, 7.6, ZC);                               // roof slab
    S(.6, 1.6, Z1 - Z0 + .9, WH, FX + .05, 7.6, ZC);                                                    // deep top beam of the frame
    S(.5, .4, Z1 - Z0 + .5, WH2, FX - .9, 6.6, ZC, false);                                              // second-floor ceiling beam
    S(FX - CX + .3, .3, Z1 - Z0, WH2, (FX + CX) / 2, 3.55, ZC);                                         // balcony floor slab
    S(.35, .35, Z1 - Z0, WH, FX, 3.55, ZC, false);                                                      // floor edge beam
    const cols = [Z0 + .35, -739.6, -734.9, Z1 - .35];
    for (const z of cols) S(.75, 8.4, .75, WH, FX, 4.2, z);                                             // big frame columns
    for (const z of [-742.3, -737.25, -732.3]) S(.35, 7, .35, WH2, CX + .45, 3.5, z, false);             // slender inner posts
    // balcony parapets: red brick with a cream rail, one per bay (upstairs); a low brick wall on the side bays downstairs
    const brickT = cvTex(128, 32, (c, w, h) => { c.fillStyle = "#9b3a32"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,230,210,.35)"; for (let y = 0; y < h; y += 8) { c.fillRect(0, y, w, 1); for (let x = (y / 8) % 2 ? 8 : 0; x < w; x += 16) c.fillRect(x, y, 1, 8); } });
    brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping;
    const brickM = new THREE.MeshLambertMaterial({ map: brickT });
    for (let k = 0; k < 3; k++) { const za = cols[k] + .4, zb = cols[k + 1] - .4, L2 = zb - za, t = brickT.clone(); t.needsUpdate = true; t.repeat.set(L2 / 1.2, 1);
      const m = new THREE.Mesh(new THREE.BoxGeometry(.22, .9, L2), new THREE.MeshLambertMaterial({ map: t })); m.position.set(FX - .05, 4.2, -(za + zb) / 2); m.castShadow = true; W.add(m);
      S(.3, .14, L2, RAIL, FX - .05, 4.72, (za + zb) / 2, false);
      for (let z = za + .6; z < zb; z += 1.2) S(.1, .4, .1, RAIL, FX - .05, 4.95, z, false);
      S(.12, .1, L2, RAIL, FX - .05, 5.15, (za + zb) / 2, false);
      if (k !== 1) { const m2 = new THREE.Mesh(new THREE.BoxGeometry(.22, .85, L2), brickM); m2.position.set(FX - .05, .43, -(za + zb) / 2); W.add(m2); S(.3, .12, L2, RAIL, FX - .05, .92, (za + zb) / 2, false); } }
    // facade openings on the wall behind the balconies: green leaf doors upstairs, glazed doors and windows downstairs
    for (const z of [-743.2, -741, -733.4, -731.4]) { S(.08, 2.3, 1.0, GRN, CX + .04, 4.95, z, false); S(.1, .08, 1.15, 0xdcdad2, CX + .06, 6.15, z, false); }
    // (v158, ảnh ledat) centre bay upstairs: left door, wide double door in the middle, right door, dark-green wood with glazed transoms
    for (const [z, w] of [[-739.0, .95], [-737.25, 1.45], [-735.5, .95]]) { S(.08, 2.35, w + .14, 0x24402f, CX + .03, 4.95, z, false); S(.1, 2.15, w, GRN, CX + .06, 4.85, z, false);
      S(.11, .32, w - .12, 0x2b5c4c, CX + .08, 5.78, z, false); S(.12, .05, w, 0x1e3326, CX + .09, 5.58, z, false);
      if (w > 1) S(.12, 1.8, .04, 0x1e3326, CX + .09, 4.7, z, false); for (const dy of [4.2, 4.95]) S(.12, .04, w - .1, 0x1e3326, CX + .09, dy, z, false); }
    S(.06, .03, 2.6, 0xd8d6cf, CX + .05, 6.55, -737.25, false);   // conduit along the wall
    for (const z of [-742.6]) { S(.08, 1.5, 1.4, 0x3c4c56, CX + .04, 1.9, z, false); S(.1, .1, 1.6, WH2, CX + .07, 1.1, z, false); }
    { const AL = 0xeef0f0, GL = 0x6d8794, DK = 0x1d2a26, dz = -737.25;   // (v158) glazed aluminium door set (ảnh): transom row, two open leaves, side panels
      S(.08, 2.75, 3.1, AL, CX + .03, 1.4, dz, false);
      for (const [z, w] of [[-.95, .7], [0, .95], [.95, .7]]) S(.09, .42, w - .08, GL, CX + .06, 2.5, dz + z, false);
      S(.09, 2.15, 1.0, DK, CX + .06, 1.1, dz, false); S(.1, 1.8, .7, 0x24322c, CX + .08, 1.0, dz - .05, false);   // dark doorway, inner grille
      for (const z of [-.95, .95]) { S(.1, 2.1, .62, GL, CX + .07, 1.12, dz + z, false); S(.11, .5, .62, AL, CX + .08, .3, dz + z, false); }
      S(.32, 2.1, .05, AL, CX + .3, 1.12, dz - .45, false); S(.32, 2.1, .05, AL, CX + .3, 1.12, dz + .55, false);     // leaves swung open
      S(.11, .03, 3.1, AL, CX + .08, 2.26, dz, false); S(.12, .3, .35, 0x9fd0f0, CX + .09, 1.35, dz + .95, false); }   // transom bar, a blue notice on the glass
    S(.06, .38, .8, 0xc8352a, CX + .05, 3.0, -737.25, false);                                                             // small red sign over the door
    { const nt = cvTex(96, 128, (c, w, h) => { c.fillStyle = "#1f6b4a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e9e3c0"; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#e9e3c0"; c.font = "bold 9px Arial"; c.textAlign = "center"; c.fillText("THÔNG BÁO", w / 2, 18); for (let y = 28; y < h - 12; y += 6) c.fillRect(12, y, w - 24 - (y * 7) % 20, 2); });
      S(.06, 1.5, 1.05, 0x174d36, CX + .04, 1.95, -735.55, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.4), new THREE.MeshLambertMaterial({ map: nt })); m.position.set(CX + .08, 1.95, 735.55); m.rotation.y = Math.PI / 2; W.add(m); }
        S(.06, .9, 1.0, 0x2f7a4a, -84.08, 1.55, -734.35, false);                                                              // green plaque on the column (ảnh)
    { const pt = cvTex(160, 144, (c, w, h) => { c.fillStyle = "#2f7a4a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e9c23a"; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#e9c23a"; c.textAlign = "center";
        c.font = "700 10px Arial"; c.fillText("ĐỒN BIÊN PHÒNG CỬA KHẨU CẢNG NHA TRANG", w / 2, 24, w - 14); c.font = "900 15px Arial"; c.fillText("TRẠM BIÊN PHÒNG", w / 2, 52); c.fillText("CỬA KHẨU CẢNG CAM RANH", w / 2, 72, w - 12);
        c.font = "700 10px Arial"; c.fillText("CAM RANH PORT BORDER CHECKPOINT", w / 2, 98, w - 14); c.font = "500 9px Arial"; c.fillText("Địa chỉ: P. Cam Linh, Khánh Hòa", w / 2, 122, w - 14); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, .85), new THREE.MeshLambertMaterial({ map: pt })); m.position.set(-84.04, 1.55, 734.35); m.rotation.y = Math.PI / 2; W.add(m); }
    // right bay: glazed door of the immigration office with its red sign (ảnh)
    S(.08, 2.4, 1.3, 0xeef0f0, CX + .03, 1.2, -732.2, false); S(.09, 2.2, 1.1, 0x2a3a40, CX + .06, 1.1, -732.2, false); S(.1, .04, 1.1, 0xeef0f0, CX + .08, 1.9, -732.2, false);
    S(.06, .38, .75, 0xc8352a, CX + .05, 2.7, -732.2, false);
    S(2.2, .15, 4, 0xd8d3c6, FX + .7, .08, -737.25, false); S(1.2, .15, 3.2, 0xd8d3c6, FX + .3, .23, -737.25, false);      // entrance steps
    // name board: green, yellow letters, under the centre balcony
    { const bt = cvTex(1024, 220, (c, w, h) => { c.fillStyle = "#1f6b4a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e9c23a"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "700 44px Inter, Arial, sans-serif"; c.fillText("ĐỒN BIÊN PHÒNG CỬA KHẨU CẢNG NHA TRANG", w / 2, 58, w - 60);
        c.font = "900 66px Inter, Arial, sans-serif"; c.fillText("TRẠM BIÊN PHÒNG CỬA KHẨU CẢNG CAM RANH", w / 2, 148, w - 50); });
      S(1.0, .2, 4.4, WH, FX - .1, 2.95, -737.25);                                                                     // (v158) entrance canopy slab between the columns
      S(.22, 1.4, 5.9, 0x1f6b4a, FX + .55, 3.75, -737.25); S(.32, .1, 6.0, 0x2a7a58, FX + .62, 3.02, -737.25, false);    // board frame + lower lip
      const p = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.32), new THREE.MeshLambertMaterial({ map: bt, emissive: 0x222222 })); p.position.set(FX + .67, 3.77, 737.25); p.rotation.y = Math.PI / 2; W.add(p); }
    // national flag on a short pole from the centre balcony
    { const pole = cyl(W, .03, .04, 2.9, 0xd9dde0, FX - .15, 5.55, 736.9, 6); pole.rotation.x = -.16; pole.rotation.z = .12;   // (v160) leans out from the rail, flag below the top beam
      const ft = cvTex(192, 128, (c, w, h) => { c.fillStyle = "#da251d"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffcd00"; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 17 : 42, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a)); } c.fill(); });
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .87), new THREE.MeshLambertMaterial({ map: ft, side: THREE.DoubleSide })); fl.position.set(FX + .05, 6.6, 736.9 + .62 + .22); fl.rotation.y = Math.PI / 2 + .25; W.add(fl); }
    // roof: radar on a lattice mast + pan-tilt camera + whip antenna
    { const rx = -88.5, rz = -734.5;
      for (const [dx, dz] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) S(.07, 1.8, .07, 0xc9ced2, rx + dx, 8.7, rz + dz, false);
      for (const y of [8.2, 8.9, 9.5]) S(.66, .05, .66, 0xc9ced2, rx, y, rz, false);
      cyl(W, .22, .28, .5, 0xe6e8ea, rx, 9.85, -rz, 10); S(.35, .2, 3.2, 0xf2f2f2, rx, 10.2, rz);                          // radar pedestal + antenna bar
      S(.6, .3, .6, 0x9aa1a6, rx - .2, 7.95, rz + 2.2); S(.55, .8, .5, 0xa9b0b5, rx - .2, 8.5, rz + 2.2); S(.5, .45, .7, 0x8f979c, rx - .2, 9.1, rz + 2.2);   // camera unit
      cyl(W, .02, .03, 4, 0xbfc4c8, rx + 1.6, 9.8, -(rz + 4.5), 5); }
    // ---- side wing to the north: lower 2-storey, ground-floor green lean-to awning on blue posts, folding grey gate, roof terrace + water tank
    { const za = -729.8, zb = -723.6, zm = (za + zb) / 2, xb = -86.2;
      S(xb + 99, 7.0, zb - za, WH, (xb - 99) / 2, 3.5, zm);
      S(xb + 99.2, .3, zb - za + .3, WH2, (xb - 99.2) / 2, 7.15, zm);
      S(.25, 1.1, 2.4, WH, xb + .1, 7.8, zm - .6);                                                                         // small pediment over the front
      for (const z of [za + 1.0, za + 2.4]) { S(.08, .7, .9, GRN, xb + .03, 5.2, z, false); }                               // two small green windows upstairs
      S(.08, 1.8, 1.0, 0x6d7a80, xb + .03, 1.6, za + 1.3, false);                                                           // white-framed window downstairs
      const gT = cvTex(64, 128, (c, w, h) => { c.fillStyle = "#6e767b"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b9c0c4"; c.lineWidth = 3; for (let x = 4; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 6; y < h; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 8); c.moveTo(0, y + 8); c.lineTo(w, y); c.stroke(); } });
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshLambertMaterial({ map: gT })); gm.position.set(xb + .05, 1.3, -(zb - 1.7)); gm.rotation.y = Math.PI / 2; W.add(gm);   // folding steel gate
      const aw = S(3.2, .08, zb - za + .6, 0x4f9a76, xb + 1.6, 3.0, zm); aw.rotation.z = -.1;                               // green corrugated lean-to
      for (const z of [za + .3, zb - .3]) S(.1, 2.9, .1, 0x2f6fc4, xb + 3.0, 1.45, z);                                      // blue posts
      for (let z = za + .4; z < zb; z += .5) S(.05, .9, .05, 0x2f6fc4, xb + 3.0, .45, z, false); S(.06, .06, zb - za, 0x2f6fc4, xb + 3.0, .92, zm, false);   // low blue railing
      S(.9, .15, 1.6, 0xcfcac0, xb + .6, .08, zb - 1.7, false);                                                             // ramp at the gate
      // roof terrace at the back: brick parapet + cream rail, a small stair hut, and the stainless water tank on a stand
      S(.22, .8, zb - za, BRK, -97.5, 7.7, zm); S(.3, .12, zb - za, RAIL, -97.5, 8.15, zm, false);
      S(2.6, 2.4, 2.6, WH, -95.5, 8.5, zm);
      { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.8, 14), new THREE.MeshPhongMaterial({ color: 0xc9c4b8, specular: 0x666666, shininess: 40 })); tk.rotation.x = Math.PI / 2; tk.position.set(-92.5, 8.1, -zm); tk.castShadow = true; W.add(tk);
        S(1.2, .5, .2, 0x8d9499, -92.5, 7.45, zm - .6, false); S(1.2, .5, .2, 0x8d9499, -92.5, 7.45, zm + .6, false); } }
    // shrubs and potted palms in front of the ground floor, a parked motorbike at the gate
    const rb = rng(742);
    for (let z = Z0 + 1; z < Z1 - .5; z += 1.3) if (Math.abs(z + 737.25) > 2.7) NATURE.clip(W, FX + .9, 0, -z, "mound", Math.abs(z * 3 | 0), .5 + rb() * .22, 1.35);
    for (const z of [-739.1, -735.4]) { cyl(W, .3, .34, .25, 0x9a9488, FX + .9, .12, -z, 12); const y = NATURE.clayPot(W, FX + .9, .24, -z, .5, 0x8a7d6c, 1.05); NATURE.clip(W, FX + .9, y - .02, -z, "bushs", z & 1, .62); }   // (v158) big pots on stands, (v258) ficus with real leaves
    for (const z of [-741.2, -733.3]) { const rp = rng(z * 3 | 0);   // (v160) areca palms: clumps of thin stems with arching fronds
      for (let st = 0; st < 4; st++) { const sx = FX + 1.0 + (rp() - .5) * .6, sz = -z + (rp() - .5) * .6, hgt = 1.2 + rp() * .9; cyl(W, .03, .04, hgt, 0x8a9a4a, sx, hgt / 2, sz, 5);
        for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + rp(), fr = new THREE.Group(); fr.position.set(sx, hgt, sz); fr.rotation.y = a; W.add(fr);
          for (let j = 0; j < 4; j++) { const lf = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .34), L(j % 2 ? 0x5a8a3c : 0x4f7f34)); const t = j / 4; lf.position.set(.15 + t * .8, .1 - t * t * .55, 0); lf.rotation.z = -.2 - t * .9; lf.scale.z = 1 - t * .5; fr.add(lf); } } } }
    SCOOTER.park(W, -84.6, 724.6, Math.PI / 2, SCOOTER.tone(17));
  }

  /* ---------- (v142, ảnh ledat) CHÒI GÁC BẢO VỆ beside Trung tâm khai thác (north end): green corrugated hut with a small green awning,
     open door with a notice sheet, side window with a white shutter, under a grey lean-to roof off the extension shed;
     white picket fence on its left, a young tree, bench, green wheelie bin and a potted plant on its right ---------- */
  { const S = (w, h, d, c, x, y, z, sh = true) => b(W, w, h, d, c, x, y, -z, sh);
    const hx0 = -84.6, hx1 = -82.2, hz0 = -694.6, hz1 = -691.4, hzm = (hz0 + hz1) / 2, HH = 2.5;
    const corrT = cvTex(64, 64, (c, w, h) => { c.fillStyle = "#24806a"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(x, 0, 3, h); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x + 4, 0, 3, h); } });
    corrT.wrapS = corrT.wrapT = THREE.RepeatWrapping; corrT.repeat.set(4, 1);
    const hutM = new THREE.MeshLambertMaterial({ map: corrT });
    { const m = new THREE.Mesh(new THREE.BoxGeometry(hx1 - hx0, HH, hz1 - hz0), hutM); m.position.set((hx0 + hx1) / 2, HH / 2, -hzm); m.castShadow = true; m.receiveShadow = true; W.add(m); }
    S(hx1 - hx0 + .3, .1, hz1 - hz0 + .3, 0x2a6e5e, (hx0 + hx1) / 2, HH + .05, hzm);
    const aw = S(1.1, .06, hz1 - hz0 + .5, 0x2f8f78, hx1 + .45, HH + .1, hzm, false); aw.rotation.z = -.35;                    // small front awning
    S(.04, 2.0, .95, 0x1c2a2c, hx1 + .02, 1.0, hz0 + .75, false); S(.05, 2.05, .06, 0xd9dcdc, hx1 + .03, 1.03, hz0 + .25, false);   // open door
    S(.03, .75, .55, 0xf4f4f0, hx1 + .03, 1.75, hz0 + 1.6, false); S(.02, .12, .12, 0x2e7a4a, hx1 + .05, 1.6, hz0 + 1.65, false);  // notice sheet with a QR mark
    S(.04, .7, .8, 0x23363a, hx1 + .02, 1.5, hz1 - .75, false); S(.05, .75, .35, 0xf2f2ee, hx1 + .06, 1.5, hz1 - .2, false);       // window + white shutter
    // grey lean-to roof from the extension shed over the hut, on two thin steel posts
    { const r = S(5.2, .08, 7.6, 0xa9adb0, -84.0, 3.15, -693.2); r.rotation.z = -.07;
      S(.2, .2, 7.6, 0x6b5e52, -81.5, 2.98, -693.2, false);
      for (const z of [-696.7, -689.8]) S(.08, 3.0, .08, 0xc9ccce, -81.6, 1.5, z); }
    // white picket fence between the operations building and the hut
    for (let z = -696.6; z < -694.7; z += .22) S(.06, 1.25 + ((z * 10 | 0) % 2 ? .1 : 0), .06, 0xf2f2f0, hx1 - .1, .65, z, false);
    for (const y of [.35, 1.05]) S(.05, .06, 1.95, 0xf2f2f0, hx1 - .1, y, -695.65, false);
    // young tree, bench, bin, pot
    cyl(W, .09, .13, 2.4, 0x6b5a46, -81.2, 1.2, 690.6, 7);
    for (const [dx, dy, dz, r] of [[0, 3.0, 0, 1.25], [.5, 2.6, .7, .9], [-.4, 2.7, -.6, .95], [.2, 3.6, -.2, .8]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), L(0x5a8f3c)); f.position.set(-81.2 + dx, dy, 690.6 + dz); f.scale.y = .8; f.castShadow = true; W.add(f); }
    S(.5, .06, 1.8, 0x5d6266, -81.5, .45, -692.6, false); S(.08, .45, 1.8, 0x5d6266, -81.75, .7, -692.6, false); for (const z of [-693.3, -691.9]) S(.45, .42, .06, 0x4a4f52, -81.5, .21, z, false);
    S(.6, 1.0, .6, 0x2f8f4a, -80.9, .5, -689.4); S(.66, .06, .66, 0x247a3c, -80.9, 1.02, -689.4, false);
    cyl(W, .25, .2, .5, 0xf2f2ee, -81.0, .25, 691.0, 10);
  }

  /* ---------- (v84) miếu nhỏ thờ cúng trên mặt nước, south of the đồn biên phòng; a short footbridge from the shore ---------- */
  { const SX = -105, SZ = -753, S = 1.6, g = G(SX, SZ, 0); g.scale.setScalar(S);   // (v87) ×1.6, beside the đồn biên phòng             // local -z faces the shore (north)
    const WALL = 0xf1cf6a, RED = 0xa8231c, TILE = 0xb5462a, CON = 0xc9c6bd;
    for (const x of [-2.6, 0, 2.6]) for (const z of [-2.6, 0, 2.6]) cyl(g, .26, .3, 3.2, CON, x, -1.4, z, 8);   // piles rising out of the water
    b(g, 6.4, .35, 6.4, CON, 0, .35, 0); b(g, 6.6, .12, 6.6, 0xd9d6cc, 0, .58, 0);                        // deck
    for (let k = -3; k <= 3; k += 1) for (const [x, z] of [[k, -3.15], [k, 3.15], [-3.15, k], [3.15, k]]) { if (x === 0 && z === -3.15) continue; cyl(g, .06, .06, .75, 0xe2dfd6, x, 1.0, z, 6); }
    for (const [w, d, x, z] of [[2.4, .1, -1.95, -3.15], [2.4, .1, 1.95, -3.15], [6.4, .1, 0, 3.15], [.1, 6.4, -3.15, 0], [.1, 6.4, 3.15, 0]]) b(g, w, .1, d, 0xe2dfd6, x, 1.38, z, false);   // railing, gap at the bridge
    // footbridge to the shore
    const br = -(SZ - -742.5) / S - 3.2;                                  // length from the deck edge to the shore
    b(g, 1.5, .25, br + .4, CON, 0, .52, -3.2 - br / 2); for (let z = -4.2; z > -3.2 - br; z -= 2.2) for (const x of [-.6, .6]) cyl(g, .14, .14, 2.6, CON, x, -.9, z, 6);
    for (const x of [-.78, .78]) { b(g, .08, .08, br, 0xe2dfd6, x, 1.35, -3.2 - br / 2, false); for (let z = -3.6; z > -3.2 - br; z -= 1.2) cyl(g, .05, .05, .75, 0xe2dfd6, x, .98, z, 5); }
    // the shrine: raised plinth, yellow walls, red columns, two-tier tiled roof with upturned corners
    const sg = new THREE.Group(); sg.rotation.y = -Math.PI / 2; g.add(sg);      // (v89) shrine front turned east, to the road, like the TTKT entrance
    b(sg, 3.4, .5, 3.4, 0xd8d3c6, 0, .89, .4); for (let s = 0; s < 2; s++) b(sg, 1.6, .16, .4, 0xd8d3c6, 0, .7 + s * .16, -1.5 + s * .3);
    b(sg, 2.6, 2.1, .14, WALL, 0, 2.19, 1.6); for (const x of [-1.23, 1.23]) b(sg, .14, 2.1, 2.6, WALL, x, 2.19, .37);
    for (const x of [-1.23, -.45, .45, 1.23]) cyl(sg, .09, .09, 2.1, RED, x, 2.19, -.9, 8);
    b(sg, 2.7, .25, .2, RED, 0, 3.1, -.9); b(sg, 1.6, .3, .06, 0xf3d36a, 0, 3.1, -1.01);                    // lintel + golden plaque
    // altar, statue niche, candles, incense urn on the deck
    b(sg, 1.6, .8, .6, RED, 0, 1.54, 1.1); b(sg, .7, .7, .3, 0xe8c25a, 0, 2.3, 1.35); b(sg, .32, .44, .2, 0xc9a24a, 0, 2.15, 1.15);
    for (const x of [-.55, .55]) { cyl(sg, .05, .05, .3, 0xe04b2a, x, 2.09, .95, 6); }
    cyl(sg, .3, .22, .45, 0x9a7a34, 0, 1.36, -1.95, 10); for (const dx of [-.08, 0, .08]) cyl(sg, .012, .012, .45, 0xb33a2a, dx, 1.75, -1.95, 4);
    const tile = new THREE.MeshLambertMaterial({ color: TILE });
    const roof = (y, r, h) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4, 1), tile); m.position.set(0, y, .37); m.rotation.y = Math.PI / 4; m.castShadow = true; sg.add(m);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.08, .55, 5), tile); const rr = r * .7; c.position.set(x * rr, y - h / 2 + .2, .37 + z * rr); c.rotation.set(z * .55, 0, -x * .55); sg.add(c); } };
    roof(3.75, 2.55, .9); b(sg, 1.5, .5, 1.5, WALL, 0, 4.35, .37); roof(4.95, 1.4, .75);
    b(sg, .9, .1, .12, 0xe8c25a, 0, 5.36, .37); const pearl = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), L(0xe8c25a)); pearl.position.set(0, 5.45, .37); sg.add(pearl);   // ridge ornament
    // a small red flag and a lantern on the deck corners
    for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6]]) { cyl(g, .05, .05, 1.8, 0x7a4a2a, x, 1.6, z, 5); const ln = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshLambertMaterial({ color: 0xd8261c, emissive: 0x5a0a06 })); ln.position.set(x, 2.45, z); ln.scale.y = 1.25; g.add(ln); }
  }

  /* ---------- boats ---------- */
  const speedboat = (x, z, rot, canopy = 0x2f6fb8) => { const g = G(x, z, rot); b(g, 7.6, 1.1, 2.5, 0xf4f4f0, 0, -.6, 0); const bw = cyl(g, 1.25, 1.25, 1.1, 0xf4f4f0, 3.8, -.6, 0, 3); bw.scale.set(1.4, 1, 1);
    b(g, 7.7, .2, 2.55, canopy, 0, -.15, 0, false); b(g, 3.4, .1, 2.1, canopy, -.6, 1.3, 0); for (const [dx, dz] of [[1, .85], [1, -.85], [-2.2, .85], [-2.2, -.85]]) b(g, .06, 1.2, .06, 0xdddddd, dx, .7, dz, false); b(g, 1, .7, 1.3, 0x2b3a44, 1.5, .25, 0); };
  // nose-in along the car park's south-west seawall, and along the pier's west face
  { const [a, c] = [TTKT_PARK[2], TTKT_PARK[3]], dx = c[0] - a[0], dz = c[1] - a[1], Lg = Math.hypot(dx, dz), ux = dx / Lg, uz = dz / Lg, nx = -uz, nz = ux;   // outward normal (towards the water)
    for (let s = 9; s < Lg - 3; s += 3.4) speedboat(a[0] + ux * s + nx * 4.6, a[1] + uz * s + nz * 4.6, Math.atan2(-nz, -nx) + (R() - .5) * .15, R() < .3 ? 0x22a0c8 : 0x2f6fb8); }
  const fboat = (x, z, rot, hull = 0x2a6fb5, Lb = 11) => { const g = G(x, z, rot); b(g, Lb, 1.6, 3.4, hull, 0, -.4, 0); const bw = cyl(g, 1.7, 1.7, 1.6, hull, Lb / 2 + .1, -.4, 0, 3); bw.scale.set(1.2, 1, 1);
    b(g, Lb + .2, .25, 3.5, 0xc7372d, 0, .45, 0, false); b(g, 3.4, 2, 2.8, 0xf0f0ea, -Lb * .22, 1.5, 0); b(g, 3.8, .2, 3.2, 0x2a6fb5, -Lb * .22, 2.6, 0);
    cyl(g, .07, .07, 4.5, 0x8a6b3c, Lb * .18, 2.2, 0, 5); return g; };
  const pboat = (x, z, rot) => { const g = G(x, z, rot); b(g, 16, 1.8, 4.4, 0x2a6fb5, 0, -.3, 0); const bw = cyl(g, 2.2, 2.2, 1.8, 0x2a6fb5, 8.1, -.3, 0, 3); bw.scale.set(1.3, 1, 1);
    b(g, 16.2, .3, 4.5, 0xf2f2ee, 0, .7, 0, false); b(g, 11, 2, 4, 0xf4f4f0, -1.5, 1.8, 0); b(g, 11.06, .8, 4.06, 0x3c5566, -1.5, 2.1, 0, false);
    b(g, 6, 1.6, 3.4, 0xf4f4f0, -3, 3.6, 0); b(g, 6.06, .6, 3.46, 0x3c5566, -3, 3.8, 0, false); b(g, 12, .2, 4.6, 0x2f6fc4, -1.5, 2.9, 0); b(g, 6.6, .2, 3.8, 0x2f6fc4, -3, 4.5, 0); };
fboat(-130, -794, -.3, 0xe8e8e2);
  fboat(-148, -786, .9, 0x2a6fb5); fboat(-158, -770, 1.3, 0x2a6fb5, 9);
  // mooring buoys + a yellow channel marker offshore (video)
  for (const [x, z, c] of [[-96, -815, 0xf2c230], [-136, -812, 0xe9e9e4], [-150, -803, 0xe9e9e4]]) { cyl(W, .7, .9, 1.6, c, x, -.6, -z, 10); }

  /* ---------- people ---------- */
  const person = (x, z, shirt) => { const g = G(x, z, R() * 6); cyl(g, .17, .17, .85, 0x2a3240, 0, .43, 0, 6); cyl(g, .22, .2, .65, shirt, 0, 1.18, 0, 6); const h = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), L(0xc89a78)); h.position.y = 1.65; g.add(h); };
  for (const [x, z, c] of [[-115, -712, 0xf2f2ee], [-109, -709, 0x2f6fc4], [-140, -705, 0xf2f2ee]]) person(x, z, c);
}

/* ================= (v156, ảnh ledat) dãy nhà TỔ CẦU BẾN – CƠ GIỚI beside the port road, from Trạm cân 3 south to the guard hut by
   Trung tâm khai thác (west side, all facing the road): blue container behind, blue corrugated shed, the cream Tổ cầu bến block under a
   green roof (caged store, green grille doors, notice board, white doors, glass door, blue name sign, front veranda on white posts),
   an open canopy with a parked scooter, a big bàng tree, then the long green motorbike shed (green sheet below and above, chain-link
   between, white posts, two doorways, rows of motorbikes inside). Frame: a = metres south along the road from the south end of
   Trạm cân 3, w = metres west of the road centre line. ================= */
function tcbFrame() {
  const R = SITE.portRoad, z0 = -656;   // (v158) fixed: the row no longer follows Trạm cân 3
  const cx = z => { for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return R[0][0]; };
  const p0 = [cx(z0), z0], p1 = [cx(z0 - 40), z0 - 40], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l], n = [u[1], -u[0]];
  const DW = 8.5;   // (v232, ledat) whole row set back from the road so its fronts line up with Trung tâm khai thác
  const at = (a, w) => [p0[0] + u[0] * (a + 2) + n[0] * (w + 1.5 + DW), p0[1] + u[1] * (a + 2) + n[1] * (w + 1.5 + DW)];   // the row starts 2 m past the scale, set 1.5 m further back
  return { p0: at(0, 0), u, n, at, rot: Math.atan2(u[1], u[0]) };
}
function tcbLayout(rbox) {   // hidden walk footprints
  const F = tcbFrame(), fp = (a0, a1, w0, w1, h = 3) => { const c = F.at((a0 + a1) / 2, (w0 + w1) / 2); rbox(c[0], c[1], a1 - a0, w1 - w0, 0, h, F.rot, "#ccc", { hide: true }); };
  fp(-5, 1.1, 16.6, 19.2); fp(1.5, 9.5, 12, 19); fp(9.5, 22, 15, 20); fp(28, 42, 13, 20);
}
function buildToCauBen() {
  const F = tcbFrame(), cache = {};
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const L = c => cache[c] || (cache[c] = lam(c));
  const g = new THREE.Group(); const o3 = V3(F.p0[0], 0, F.p0[1]); g.position.copy(o3);
  g.rotation.y = Math.atan2(-F.u[1], F.u[0]); scene.add(g);   // local x = a (south along the road), local z = w (west, away from the road)
  { const t = new THREE.Vector3(1, 0, 0).applyQuaternion(g.quaternion), want = V3(F.u[0], 0, F.u[1]); if (t.dot(want) < .9) g.rotation.y = Math.atan2(F.u[1], F.u[0]); }
  const bx = (w, h, d, c, x, y, z, sh = true, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const post = (x, z, h, c = 0xeceeee, r = .06) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), L(c)); m.position.set(x, h / 2, z); m.castShadow = true; g.add(m); return m; };
  const cv = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const corr = (base, hi, lo, stain) => cv(128, 128, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { c.fillStyle = hi; c.fillRect(x, 0, 3, h); c.fillStyle = lo; c.fillRect(x + 5, 0, 2, h); }
    if (stain) { for (let k = 0; k < 14; k++) { c.fillStyle = k % 3 ? "rgba(255,255,255,.18)" : "rgba(40,60,90,.22)"; c.fillRect((k * 37) % w, 20 + (k * 53) % 80, 4 + (k % 4) * 5, 30 + (k % 5) * 9); }
      c.fillStyle = "rgba(120,90,60,.35)"; c.fillRect(0, h - 10, w, 10); } });
  const texM = (t, rx, ry, o = {}) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); return lam(0xffffff, Object.assign({ map: tt }, o)); };
  const BLUE = corr("#5f93cf", "rgba(255,255,255,.22)", "rgba(0,0,40,.18)", true), GRN = corr("#2f7a55", "rgba(255,255,255,.14)", "rgba(0,0,0,.2)"), GRNR = corr("#4f9a7c", "rgba(255,255,255,.18)", "rgba(0,0,0,.15)");
  const wall = cv(128, 128, (c, w, h) => { c.fillStyle = "#e9e2c4"; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${150 + k % 40},${130 + k % 30},90,.1)`; c.fillRect((k * 29) % w, (k * 47) % h, 10 + k % 13, 4 + k % 9); } c.fillStyle = "rgba(90,80,60,.25)"; c.fillRect(0, h - 14, w, 14); });
  const mesh = cv(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(200,205,205,.9)"; c.lineWidth = 1.4; for (let k = -w; k < w * 2; k += 8) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke(); c.beginPath(); c.moveTo(k, 0); c.lineTo(k - h, h); c.stroke(); } });
  const meshM = rx => texM(mesh, rx, 2.4, { transparent: true, alphaTest: .3, side: THREE.DoubleSide });
  const grille = cv(64, 128, (c, w, h) => { c.fillStyle = "#3d6b48"; c.fillRect(0, 0, w, h); c.strokeStyle = "#cfe6cf"; c.lineWidth = 2; for (let y = -16; y < h + 16; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w / 2, y + 8); c.lineTo(w, y); c.stroke(); c.beginPath(); c.moveTo(0, y + 8); c.lineTo(w / 2, y); c.lineTo(w, y + 8); c.stroke(); } c.fillStyle = "#2f5a3a"; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 2, h); });
  const sign = cv(512, 128, (c, w, h) => { c.fillStyle = "#1f3f7a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e8eef8"; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#fff"; c.font = 'bold 50px "Be Vietnam Pro","Segoe UI",sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TỔ CẦU BẾN - CƠ GIỚI", w / 2, h / 2 + 2); });
  const notice = cv(128, 96, (c, w, h) => { c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, w, h); c.fillStyle = "#c0281e"; c.font = "bold 9px sans-serif"; c.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", 6, 14); c.fillStyle = "#333"; for (let y = 26; y < h - 8; y += 8) c.fillRect(8, y, 70 + (y * 7) % 40, 2); });
  const board = cv(96, 160, (c, w, h) => { c.fillStyle = "#cfe6f4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1d5fa8"; c.fillRect(0, 0, w, 22); c.fillStyle = "#fff"; c.font = "bold 9px sans-serif"; c.fillText("HƯỚNG DẪN", 22, 14); c.fillStyle = "#3a6f9a"; for (let y = 34; y < h - 10; y += 12) c.fillRect(8, y, 60 + (y * 3) % 20, 3); });
  const FW = 12;   // building fronts: w = 12 (apron between them and the road)
  // concrete apron in front of the row
  bx(37, .06, 4, 0xb9b7b0, 26.5, .03, 11.4, false);
  // ---- blue container behind, to the north
  { const ct = corr("#2c5d9c", "rgba(255,255,255,.12)", "rgba(0,0,0,.22)"); bx(6.06, 2.6, 2.44, texM(ct, 6, 1), -1.95, 1.3, 17.9); bx(.1, 2.5, 2.3, 0x24508a, -5, 1.3, 17.9); }
  // ---- blue corrugated shed (a 1.5..9.5, w 12..19)
  { const H = 3.0, A0 = 1.5, A1 = 9.5;
    bx(A1 - A0, H, 7, texM(BLUE, 8, 1.6), (A0 + A1) / 2, H / 2, FW + 3.5);
    bx(A1 - A0 - .6, .1, .12, 0x3c6aa6, (A0 + A1) / 2, 2.15, FW - .07, false);                    // seam where the big sheet door sits
    for (const x of [A0 + 3.2, A0 + 5.6]) bx(.06, 2.1, .1, 0x3c6aa6, x, 1.07, FW - .06, false);
    bx(A1 - A0, .2, .25, 0x9aa0a0, (A0 + A1) / 2, .1, FW - .1, false);                               // concrete plinth
    const rf = bx(A1 - A0 + .8, .08, 8.2, texM(GRNR, 9, 2), (A0 + A1) / 2, H + .22, FW + 3.5); rf.rotation.x = .05; }
  // ---- Tổ cầu bến block (a 9.5..22, wall front at w 15, veranda to w 12)
  { const H = 3.0, A0 = 9.5, A1 = 22, WF = 15, WB = 20;
    bx(A1 - A0, H, WB - WF, texM(wall, 4, 1), (A0 + A1) / 2, H / 2, (WF + WB) / 2);
    bx(A1 - A0 + 1.2, .25, 9.2, 0x8a8c8a, (A0 + A1) / 2, .12, 15.7, false);                       // raised floor slab under the veranda
    // caged store at the north end: dark interior behind a chain-link gate
    bx(3.0, 2.5, .05, 0x2a2c2e, 11.1, 1.25, WF - .02, false);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.5), meshM(4)); m.position.set(11.1, 1.25, WF - .9); m.rotation.y = Math.PI; g.add(m);
      for (const x of [9.6, 11.1, 12.6]) bx(.06, 2.5, .06, 0x8a8e8e, x, 1.25, WF - .9, false); bx(3.0, .06, .06, 0x8a8e8e, 11.1, 2.5, WF - .9, false); }
    // wooden crate in front of it
    bx(1.2, .7, .8, 0x9a6b3f, 13.2, .6, 13.9);
    // green expanding grille doors
    { const gm = texM(grille, 2, 1); for (const x of [14.0, 15.3]) bx(1.25, 2.4, .06, gm, x, 1.45, WF - .04, false); bx(2.7, .12, .1, 0x5b6a5e, 14.65, 2.7, WF - .06, false); }
    // triangular bracket above the grille (ảnh)
    { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(2.2, 0); s.lineTo(1.1, .55); s.lineTo(0, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), L(0x3a3c3e)); m.position.set(13.6, 2.75, WF - .08); m.rotation.y = Math.PI; m.scale.x = -1; g.add(m); }
    bx(.9, 1.15, .04, lam(0xffffff, { map: notice }), 16.6, 1.75, WF - .03, false); bx(.3, .45, .04, 0xc0281e, 17.25, 1.55, WF - .03, false);
    // white panel double door + glass door
    for (const x of [18.2, 18.85]) { bx(.6, 2.2, .06, 0xeceae0, x, 1.35, WF - .04, false); for (const y of [.75, 1.45, 2.05]) bx(.44, .5, .02, 0xdedbd0, x, y, WF - .08, false); }
    bx(.95, 2.2, .05, 0x3e4a52, 19.75, 1.35, WF - .04, false); bx(1.05, .08, .07, 0xd8dada, 19.75, 2.48, WF - .05, false); for (const x of [19.25, 20.25]) bx(.06, 2.2, .07, 0xd8dada, x, 1.35, WF - .05, false);
    bx(2.6, .55, .06, lam(0xffffff, { map: sign }), 19.0, 2.76, WF - .1, false);
    // veranda roof, green corrugated, on thin white posts; old tyre lying on the roof
    const rf = bx(A1 - A0 + .8, .08, WB - FW + 1.4, texM(GRNR, 12, 3), (A0 + A1) / 2, H + .15, (FW + WB) / 2); rf.rotation.x = .06;
    bx(A1 - A0 + .8, .14, .1, 0x2f6e55, (A0 + A1) / 2, H + .1, FW - .7, false);
    for (const x of [12.6, 17.6]) post(x, FW - .6, H - .05);
    { const ty = new THREE.Mesh(new THREE.TorusGeometry(.62, .22, 8, 18), L(0x1c1d1e)); ty.rotation.x = Math.PI / 2; ty.position.set(15.5, H + .55, 16.5); g.add(ty); }
    // light pole with a floodlight behind the roof (ảnh)
    post(19, 18.5, 6.2, 0x8a8e90, .07); bx(.5, .35, .2, 0x3a3c3e, 19, 6.2, 18.3);
    SCOOTER.park(g, 17.3, 14.0, Math.PI / 2 + .25, SCOOTER.tone(3)); }
  // ---- open canopy south of the block (a 22..27.5): roof on white posts, green sheet fence along the back
  { const A0 = 22, A1 = 27.5, H = 2.9;
    const rf = bx(A1 - A0, .08, 8.4, texM(GRNR, 6, 3), (A0 + A1) / 2, H + .05, 15.8); rf.rotation.x = .05;
    for (const [x, z] of [[A0 + .2, 12], [A1 - .2, 12], [A1 - .2, 19.8]]) post(x, z, H);
    bx(A1 - A0, 1.0, .06, texM(GRN, 6, 1), (A0 + A1) / 2, .5, 19.8, false); bx(A1 - A0, .05, .05, 0xd8dada, (A0 + A1) / 2, 1.05, 19.8, false);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(A1 - A0, 1.5), meshM(6)); m.position.set((A0 + A1) / 2, 1.8, 19.8); g.add(m); }
    // broom and shovel leaning on the back fence
    bx(.03, 1.3, .03, 0xc9a66b, 23.0, .7, 19.6, false).rotation.z = .2; bx(.3, .28, .05, 0xc58a3a, 23.15, .14, 19.6, false);
    SCOOTER.park(g, 24.5, 15.5, Math.PI / 2 + .1, SCOOTER.tone(11)); }
  // ---- big bàng tree in front, between the block and the motorbike shed
  NATURE.tree(g, 26.6, 10.6, 1.25, { kind: "big", seed: 1 });
  // ---- motorbike shed (a 28..42, w 13..20): green sheet low + high, chain-link between, white posts, low gable roof
  { const A0 = 28, A1 = 42, W0 = 13, W1 = 20, H = 3.1, lowH = 1.05, topH = 2.35;
    const sideX = (z, a0, a1, gaps = []) => {   // a wall running along the road (constant w = z)
      let x = a0; const segs = []; for (const [g0, g1] of gaps.concat([[a1, a1]])) { if (g0 > x) segs.push([x, g0]); x = g1; }
      for (const [s0, s1] of segs) { const l = s1 - s0, c = (s0 + s1) / 2;
        bx(l, lowH, .05, texM(GRN, l / 1.2, 1), c, lowH / 2, z, false);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(l, topH - lowH), meshM(l / 1.1)); m.position.set(c, (lowH + topH) / 2, z); g.add(m); }
      bx(a1 - a0, H - topH, .05, texM(GRN, (a1 - a0) / 1.2, 1), (a0 + a1) / 2, (topH + H) / 2, z, false); };
    const sideZ = (x) => { const l = W1 - W0, c = (W0 + W1) / 2; bx(.05, lowH, l, texM(GRN, l / 1.2, 1), x, lowH / 2, c, false);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, topH - lowH), meshM(l / 1.1)); m.position.set(x, (lowH + topH) / 2, c); m.rotation.y = Math.PI / 2; g.add(m);
      bx(.05, H - topH, l, texM(GRN, l / 1.2, 1), x, (topH + H) / 2, c, false); };
    sideX(W0, A0, A1, [[30.6, 33.6], [36.8, 38.6]]); sideX(W1, A0, A1); sideZ(A0); sideZ(A1);
    for (let x = A0; x <= A1 + .01; x += 2.33) { post(x, W0, topH, 0xf0f0ee, .05); post(x, W1, topH, 0xf0f0ee, .05); }
    // gable roof, ridge along the road; orange cable down the corner (ảnh)
    const rw = (W1 - W0) / 2 + .5; for (const s of [-1, 1]) { const r = bx(A1 - A0 + .8, .07, rw / Math.cos(.14), texM(GRN, 14, 3), (A0 + A1) / 2, H + .18 + rw * Math.tan(.14) / 2 - .05, (W0 + W1) / 2 + s * rw / 2); r.rotation.x = s * .14; }
    { const c = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 3.2, 6), L(0xe25a2a)); c.position.set(A0 + .15, 1.6, W0 - .12); g.add(c); }
    // opened sheet door, the blue instructions board, an aluminium panel leaning on the wall, a can
    bx(.05, 2.3, .9, 0xf0f0ee, 36.6, 1.2, W0 - .45, false);
    bx(.95, 1.6, .04, lam(0xffffff, { map: board }), 35.3, 1.5, W0 - .06, false);
    { const p = bx(1.0, 1.4, .03, 0xe7e7e2, 34.4, .72, W0 - .25, false); p.rotation.x = .12; } bx(.3, .4, .25, 0xe8e2c8, 33.9, .2, W0 - .3, false);
    // rows of motorbikes inside, and a few outside on the apron
    const tones = [2, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 4, 8, 12];
    for (let k = 0; k < 9; k++) SCOOTER.park(g, A0 + 1.2 + k * 1.35, W1 - 1.2, -Math.PI / 2 + (k % 3 - 1) * .08, SCOOTER.tone(tones[k % tones.length]));
    for (let k = 0; k < 7; k++) SCOOTER.park(g, A0 + 4 + k * 1.3, W0 + 2.4, Math.PI / 2 + (k % 2 ? .1 : -.06), SCOOTER.tone(tones[(k + 5) % tones.length]));
    SCOOTER.park(g, 40.2, 11.4, Math.PI / 2 + .5, SCOOTER.tone(0)); SCOOTER.park(g, 41.4, 11.8, Math.PI / 2 + .3, SCOOTER.tone(19));
    // stack of orange hollow bricks on the apron (ảnh)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(.38, .2, .19, 0xc8552e, 38.4 + i * .4, .1 + j * .2, 10.5);
    // a small tree at the far end
    NATURE.tree(g, 43.2, 14, .95, { kind: "round" }); }
}
