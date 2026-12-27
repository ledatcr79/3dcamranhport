/* ============ (v115, ảnh flycam 360 ledat) KHU DĂM GỖ ĐẠI THẮNG: inside the Dacinco yard, west of the port road, entered by the
   dirt road (depot road) opposite the Kiểm Ngư IV road. Layout in DGT (world.js):
   - a huge woodchip heap (tan) filling the middle of the yard, fed by three inclined belt conveyors from the mill;
   - the mill at the heap's north-east corner beside the road: a long mint-green-roofed shed with a white-roofed bay, chipper, log stack;
   - along the heap's east edge two hydraulic truck tippers (a chip truck on each, tipped up from time to time) and high-sided chip trucks
     waiting nose-out, a row of black open bins east of them;
   - north-west, on the road: a concrete batching plant (two blue cement silos); further west a scrap / machinery yard;
   - east part next to the port road: general cargo yard (tarps, timber, steel, containers, a lattice-boom crawler crane), green-roofed sheds.
   ============ */
function buildDamGo() {
  const D = DGT, root = new THREE.Group(); scene.add(root);
  const cache = {}, L = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); return cache[k] || (cache[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}))); };
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const ctex = (w, h, draw, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
  // site-space box: x0..x1, z0..z1 (site), y0..y1
  const sb = (x0, x1, z0, z1, y0, y1, m, par = root, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), typeof m === "number" ? L(m) : m);
    b.position.copy(V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); b.castShadow = sh; b.receiveShadow = true; par.add(b); return b; };
  // local box inside a group (three.js local coords)
  const lb = (g, w, h, d, m, x, y, z, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? L(m) : m); b.position.set(x, y, z); b.castShadow = sh; b.receiveShadow = true; g.add(b); return b; };
  const cyl = (r0, r1, h, m, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof m === "number" ? L(m) : m); c.castShadow = true; return c; };
  // straight member from site point a=[x,y,z] to b (box section w x h)
  const beam = (a, b, w, h, m, par = root) => { const A = V3(a[0], a[1], a[2]), B = V3(b[0], b[1], b[2]), len = A.distanceTo(B);
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), typeof m === "number" ? L(m) : m); o.position.copy(A).add(B).multiplyScalar(.5); o.lookAt(B); o.castShadow = true; par.add(o); return o; };
  // gable-roofed shed: ridge along z (site) if alongZ, else along x
  const roofT = ctex(64, 64, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,.16)"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, h); }, true);
  const wallT = ctex(256, 64, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,.08)"; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, h - 5, w, 5); });
  const shedM = {}, SM = (c, t) => shedM[c + (t === roofT ? "r" : "w")] || (shedM[c + (t === roofT ? "r" : "w")] = new THREE.MeshLambertMaterial({ color: c, map: t }));
  const shed = (x0, x1, z0, z1, h, rise, roofC, wallC, alongZ = true, ov = .5) => {
    sb(x0, x1, z0, z1, 0, h, SM(wallC, wallT));
    const w = alongZ ? x1 - x0 : Math.abs(z1 - z0), len = (alongZ ? Math.abs(z1 - z0) : x1 - x0) + ov * 2;
    const s = new THREE.Shape(); s.moveTo(-w / 2 - ov, 0); s.lineTo(w / 2 + ov, 0); s.lineTo(0, rise); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2);
    const r = new THREE.Mesh(geo, SM(roofC, roofT)); r.position.copy(V3((x0 + x1) / 2, h, (z0 + z1) / 2)); if (!alongZ) r.rotation.y = Math.PI / 2; r.castShadow = true; root.add(r); return r; };

  /* ---------------- woodchip heap: a height field inside the heap outline ---------------- */
  const poly = D.pile, H = D.pileH;
  const inside = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const edgeD = (x, z) => { let m = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return inside(x, z) ? m : -m; };
  const K = .62;   // slope (angle of repose ~32°)
  const hAt = (x, z) => { const d = edgeD(x, z) + 1.2 * Math.sin(x * .19 + z * .07) + .9 * Math.sin(z * .23 - x * .11); if (d <= 0) return Math.max(-.8, d * K);   // wavy foot; outside dips just below ground so the rim is smooth
    const top = H + 1.6 * Math.sin(x * .045 + 1) + 1.3 * Math.sin(z * .06 + x * .02) + .8 * Math.sin(x * .13 - z * .09) - 2.2 * Math.max(0, (x + 250) / 40) * Math.max(0, (-z - 400) / 30);   // uneven top, lower towards the south-west where it is dug out
    let h = Math.min(top, d * K);
    for (const c of D.heads) { const p = c[3] + 1.5 - Math.hypot(x - c[0], z - c[1]) * K; if (p > h) h = Math.min(p, d * K + 1); }
    return Math.max(-.8, h + (h > .6 ? .25 * Math.sin(x * 1.7 + z * .9) * Math.sin(z * 1.3 - x * .4) : 0)); };
  { const [X0, X1, Z0, Z1] = D.pileBox, st = 1.4, nx = Math.ceil((X1 - X0) / st), nz = Math.ceil((Z1 - Z0) / st);
    const pos = [], col = [], uv = [], idx = [], hs = [], c0 = new THREE.Color(0xf4e6cc), c1 = new THREE.Color(0xfff7e8), c2 = new THREE.Color(0xdcc29a), c = new THREE.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * st, z = Z0 + j * st, h = hAt(x, z); hs.push(h);
      pos.push(x, h, -z); uv.push(x / 7, z / 7);
      const n = .5 + .5 * Math.sin(x * .21 + z * .37) * Math.sin(z * .13 - x * .05); c.copy(c0).lerp(h > H - 1.5 ? c1 : c2, h > H - 1.5 ? .5 : n * .45); col.push(c.r, c.g, c.b); }
    const W = nx + 1;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + 1, cc = a + W, d = cc + 1;
      if (Math.max(hs[a], hs[b], hs[cc], hs[d]) <= 0) continue; idx.push(a, b, cc, b, d, cc); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const chipT = ctex(256, 256, (g2, w, h) => { g2.fillStyle = "#d9b47a"; g2.fillRect(0, 0, w, h);
      for (let k = 0; k < 2600; k++) { const v = Math.random(); g2.fillStyle = v < .4 ? "#c59a5c" : v < .7 ? "#ecd3a2" : v < .85 ? "#a87d44" : "#f4e2bd"; g2.save(); g2.translate(Math.random() * w, Math.random() * h); g2.rotate(Math.random() * 3.14); g2.fillRect(0, 0, 2 + Math.random() * 5, 1 + Math.random() * 1.5); g2.restore(); } }, true);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: chipT, vertexColors: true })); m.castShadow = m.receiveShadow = true; root.add(m);
    // chips spilled round the foot of the heap and along the truck lane
    const sp = new THREE.Shape(); D.spill.forEach(([x, z], k) => k ? sp.lineTo(x, z) : sp.moveTo(x, z));   // shape (x, z site): rotation.x = -PI/2 puts it at three z = -z
    const sg = new THREE.ShapeGeometry(sp); const su = sg.attributes.position; const suv = []; for (let k = 0; k < su.count; k++) suv.push(su.getX(k) / 7, su.getY(k) / 7); sg.setAttribute("uv", new THREE.Float32BufferAttribute(suv, 2));
    const sm = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ map: chipT, color: 0xe6d2ad })); sm.rotation.x = -Math.PI / 2; sm.position.y = .04; sm.receiveShadow = true; root.add(sm); }

  /* ---------------- the mill (xưởng băm dăm) ---------------- */
  const M = D.mill;
  shed(M[0], M[1], M[2], M[3], 8.5, 2.6, 0x9fd0b0, 0xe8ebe6);            // long shed, mint-green roof (ảnh)
  shed(M[0] + .5, M[1] - .5, M[3] + 1, M[3] + 11, 9.5, 2.4, 0xe9eeee, 0xdfe3e2);   // white-roofed bay at the road end
  shed(M[0] + 3, M[1] - 3, M[2] - 12, M[2], 5.5, 1.6, 0x8fc39f, 0xe6e8e3);   // low annex at the south end
  // wall details: roller doors and a band of windows
  { const dark = L(0x4a5155), win = L(0x7f99a6);
    for (let z = M[2] + 4; z < M[3] - 3; z += 9) { sb(M[1] - .05, M[1] + .08, z, z + 5, 0, 5, dark, root, false); sb(M[0] - .08, M[0] + .05, z, z + 5, 5.8, 7, win, root, false); }
    sb(M[0] + 6, M[1] - 6, M[3] + 10.95, M[3] + 11.1, 0, 6, dark, root, false); }
  // chipper: orange drum chipper + feed table + discharge blower on the heap side (west)
  { const g = new THREE.Group(); g.position.copy(V3(M[0] - 5, 0, (M[2] + M[3]) / 2 + 4)); root.add(g);
    lb(g, 4, 2.2, 6, 0xd9541e, 0, 1.6, 0); const dr = cyl(1.6, 1.6, 3.6, 0xc9471a, 20); dr.rotation.x = Math.PI / 2; dr.position.set(0, 3.2, -.5); g.add(dr);
    lb(g, 2.6, .5, 7, 0x6c6e70, 0, 1.2, 6); lb(g, .2, 1, 7, 0x8a8c8e, 1.3, 1.9, 6); lb(g, .2, 1, 7, 0x8a8c8e, -1.3, 1.9, 6);
    lb(g, 3, 1.5, 2.6, 0x2a3a48, 0, 3.4, -3.6); const p = cyl(.45, .45, 6, 0x9ea4a8, 10); p.position.set(0, 6, -3.6); g.add(p); }
  // log stack (acacia trunks) on the east side, ready for the chipper
  { const n = 260, geo = new THREE.CylinderGeometry(.16, .18, 4.2, 7); geo.rotateZ(Math.PI / 2);
    const im = new THREE.InstancedMesh(geo, L(0x8a6a48), n), o = new THREE.Object3D(), R = rng(515); let k = 0;
    for (const [cx, cz, rows] of D.logs) for (let r = 0; r < rows && k < n; r++) for (let c = 0; c < 18 - r * 2 && k < n; c++) {
      o.position.copy(V3(cx + (R() - .5) * .6, .18 + r * .3, cz - 2.6 + c * .32 + r * .16)); o.rotation.set(0, (R() - .5) * .12, 0); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
    im.count = k; im.castShadow = true; root.add(im); }

  /* ---------------- conveyors (băng tải) from the mill onto the heap ---------------- */
  const flows = [];
  for (const c of D.heads) {
    const a = [c[4], 2.8, c[5]], hb = Math.max(0, hAt(c[0], c[1])), b = [c[0], hb + 4.2, c[1]], rust = L(0xb9662e), dk = L(0x56585a);
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = -dz / l * .55, nz = dx / l * .55;
    beam([a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], .18, .5, rust); beam([a[0] - nx, a[1], a[2] - nz], [b[0] - nx, b[1], b[2] - nz], .18, .5, rust);   // side trusses
    beam([a[0], a[1] + .28, a[2]], [b[0], b[1] + .28, b[2]], .8, .06, dk);                                                                      // belt
    const chips = beam([a[0], a[1] + .38, a[2]], [b[0], b[1] + .38, b[2]], .55, .12, 0xd9b072); chips.castShadow = false;
    for (let s = .18; s < .95; s += .2) { const x = a[0] + (b[0] - a[0]) * s, z = a[2] + (b[2] - a[2]) * s, y = a[1] + (b[1] - a[1]) * s, gy = Math.max(0, hAt(x, z));   // A-frame legs down to the heap / ground
      beam([x + nx, gy, z + nz], [x + nx * .9, y, z + nz * .9], .14, .14, rust); beam([x - nx, gy, z - nz], [x - nx * .9, y, z - nz * .9], .14, .14, rust); }
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.3, 10), dk); hd.rotation.z = Math.PI / 2; hd.position.copy(V3(b[0], b[1] + .2, b[2])); hd.rotation.y = Math.atan2(dx, -dz) + Math.PI / 2; root.add(hd);
    // chip stream falling from the head pulley
    const fall = b[1] - hb + .4, fl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .9, fall, 8, 1, true), new THREE.MeshLambertMaterial({ color: 0xdcb57a, transparent: true, opacity: .75, side: THREE.DoubleSide }));
    const ux = dx / l, uz = dz / l; fl.position.copy(V3(b[0] + ux * .6, hb + fall / 2 - .2, b[2] + uz * .6)); fl.userData.dyn = true; root.add(fl); flows.push(fl); }

  /* ---------------- chip trucks (xe thùng cao chở dăm) ---------------- */
  const chipTruck = (cabC, bodyC, full = true) => { const g = new THREE.Group();   // front = -z, rear axle group at z ~ +5
    lb(g, 2.45, 2.2, 2.2, cabC, 0, 2.1, -6.6); lb(g, 2.3, .8, .1, 0x22303a, 0, 2.6, -7.72); lb(g, 2.5, .25, 2.3, 0x3a3c3e, 0, 3.3, -6.6);   // cab, windscreen, roof
    lb(g, 2.3, .4, 13.4, 0x2b2d2f, 0, .95, -.4);                                                                                            // chassis
    const body = lb(g, 2.55, 3.0, 11.2, bodyC, 0, 2.75, .9); for (let z = -4.2; z <= 6; z += 1.7) lb(g, 2.62, 2.9, .12, 0x3c2626, 0, 2.75, z);   // high-sided body with ribs
    if (full) { const t = lb(g, 2.35, .5, 10.9, 0xd8b27a, 0, 4.1, .9); t.castShadow = false; }
    for (const z of [-6.3, -1.6, 4.4, 5.6, 6.8]) for (const s of [-1, 1]) { const w = cyl(.52, .52, .4, 0x1b1c1e, 12); w.rotation.z = Math.PI / 2; w.position.set(s * 1.1, .52, z); g.add(w); }
    return { g, body }; };
  const put = (g, x, z, h, y = 0, par = root) => { g.position.copy(V3(x, y, z)); g.rotation.y = -h; par.add(g); };
  const COLS = [[0xeef0ee, 0x6b2b2b], [0x2f6fb8, 0x5a2626], [0xeef0ee, 0x3a3d40], [0xd9541e, 0x6b2b2b], [0x2f6fb8, 0x3a3d40]];
  D.trucks.forEach(([x, z, h, k, full]) => put(chipTruck(COLS[k % COLS.length][0], COLS[k % COLS.length][1], full).g, x, z, h));
  // hydraulic tippers: a steel deck hinged at the heap end; the whole truck is tipped up so the chips slide out of the open rear
  const tippers = [];
  D.tippers.forEach(([xh, z, ph], k) => {
    const st = L(0x2c2f33);
    sb(xh, xh + 19, z - 2.2, z + 2.2, 0, .5, st);                                          // pit frame
    for (const s of [-1, 1]) { sb(xh + 15.5, xh + 16.2, z + s * 2.3 - .35, z + s * 2.3 + .35, 0, 11, st); }   // tall guide posts at the front end
    sb(xh + 15.5, xh + 16.2, z - 2.65, z + 2.65, 10.4, 11, st);
    const piv = new THREE.Group(); piv.position.copy(V3(xh + .3, .6, z)); piv.userData.dyn = true; root.add(piv);
    lb(piv, 18.4, .35, 4, st, 9.2, 0, 0);                                                    // deck (local +x = east, away from the heap)
    const T = chipTruck(COLS[(k + 1) % 5][0], COLS[(k + 1) % 5][1]); T.g.position.set(9.6, .2, 0); T.g.rotation.y = -Math.PI / 2; piv.add(T.g);   // nose east, open rear on the heap
    const ram = cyl(.28, .28, 1, 0x9aa0a4, 10); ram.userData.dyn = true; root.add(ram);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 1, 8, 1, true), new THREE.MeshLambertMaterial({ color: 0xd9b072, transparent: true, opacity: .8, side: THREE.DoubleSide })); fl.visible = false; fl.userData.dyn = true; root.add(fl);
    tippers.push({ piv, ram, fl, xh, z, ph }); });
  const tip = (T, a) => { T.piv.rotation.z = a;
    const ex = T.xh + .3 + 13 * Math.cos(a), ey = .6 + 13 * Math.sin(a), bx = T.xh + 13, by = .2;   // ram from the pit floor to the deck underside
    const A = V3(bx, by, T.z), B = V3(ex, ey - .2, T.z), l = A.distanceTo(B); T.ram.position.copy(A).add(B).multiplyScalar(.5); T.ram.scale.y = l; T.ram.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    const rx = T.xh + .3 + 3.4 * Math.cos(a) - 0 , ry = .6 + 3.4 * Math.sin(a) + 2.6 * Math.cos(a);   // rear of the body
    T.fl.visible = a > .35; if (T.fl.visible) { const top = Math.max(1.5, ry), gy = Math.max(0, hAt(rx - 1.5, T.z)); T.fl.scale.y = Math.max(.5, top - gy); T.fl.position.copy(V3(rx - 1.3, gy + (top - gy) / 2, T.z)); } };
  tippers.forEach(T => tip(T, 0));
  anim.push(t => {
    for (const T of tippers) { const c = (t + T.ph) % 48; const a = c < 8 ? 0 : c < 18 ? (c - 8) / 10 : c < 28 ? 1 : c < 36 ? 1 - (c - 28) / 8 : 0; tip(T, .72 * (a * a * (3 - 2 * a))); }
    for (let k = 0; k < flows.length; k++) flows[k].material.opacity = .62 + .12 * Math.sin(t * 9 + k * 2); });
  // black open bins (thùng chứa dăm rỗng) in a row east of the tippers
  for (const [x, z] of D.bins) { sb(x - 1.25, x + 1.25, z - 3, z + 3, 0, .25, 0x26282a); for (const s of [-1, 1]) { sb(x + s * 1.25 - .08, x + s * 1.25 + .08, z - 3, z + 3, 0, 2.5, 0x2c2e30); sb(x - 1.25, x + 1.25, z + s * 3 - .08, z + s * 3 + .08, 0, 2.5, 0x2c2e30); } }

  /* ---------------- concrete batching plant (trạm trộn bê tông) on the road, north-west of the heap ---------------- */
  { const [px, pz] = D.plant, blue = L(0x2f6fc4), gr = L(0x9ea4a8);
    for (const [dx, dz] of [[-4, 0], [2, 0]]) { const s = cyl(2.2, 2.2, 10, blue, 18); s.position.copy(V3(px + dx, 9, pz + dz)); root.add(s); const cn = cyl(2.2, .4, 3, blue, 18); cn.position.copy(V3(px + dx, 2.5, pz + dz)); root.add(cn);
      const tp = cyl(2.25, 2.25, .3, 0xdfe3e6, 18); tp.position.copy(V3(px + dx, 14.1, pz + dz)); root.add(tp);
      for (const [lx, lz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) sb(px + dx + lx - .12, px + dx + lx + .12, pz + dz + lz - .12, pz + dz + lz + .12, 0, 4, gr); }
    sb(px - 3, px + 8, pz - 9, pz - 3.5, 0, 6, 0xd6dadb); sb(px - 3.2, px + 8.2, pz - 9.2, pz - 3.3, 6, 6.4, 0x2f6fc4);   // mixer tower
    sb(px + 10, px + 22, pz - 10, pz - 3, 0, 2.6, 0x7b7f82);                                                               // aggregate bins
    beam([px + 21, 2.6, pz - 6.5], [px + 8, 6.2, pz - 6.5], .9, .3, 0x8a8e91);                                              // inclined belt to the mixer
    for (const [dx, c] of [[12, "#9d9b95"], [16.5, "#c9ae84"], [20.5, "#8a8883"]]) { const p = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2, 10), L(+("0x" + c.slice(1)))); p.position.copy(V3(px + dx, 3.4, pz - 6.5)); root.add(p); }
    // a mixer truck under the tower
    { const g = new THREE.Group(); lb(g, 2.4, 2.1, 2.3, 0xeeeeea, 0, 2, -3.4); lb(g, 2.3, .4, 8, 0x2b2d2f, 0, .9, .2); const dr = cyl(1.25, .8, 4.8, 0xe8762c, 14); dr.rotation.x = Math.PI / 2 - .25; dr.position.set(0, 2.8, 1.2); g.add(dr);
      for (const z of [-3, 1.6, 2.9]) for (const s of [-1, 1]) { const w = cyl(.5, .5, .35, 0x1b1c1e, 12); w.rotation.z = Math.PI / 2; w.position.set(s * 1.05, .5, z); g.add(w); } put(g, px + 2.5, pz - 6.2, -Math.PI / 2); } }

  /* ---------------- scrap / machinery yard (bãi phế liệu – máy móc) further west on the road ---------------- */
  { const [x0, x1, z0, z1] = D.scrap, R = rng(808);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, Math.abs(z1 - z0)), L(0x8a6a50)); pg.rotation.x = -Math.PI / 2; pg.position.copy(V3((x0 + x1) / 2, .03, (z0 + z1) / 2)); pg.receiveShadow = true; root.add(pg);
    for (let k = 0; k < 22; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 + R() * 2.5, .8 + R() * 1.6, 7), L([0x6b4a36, 0x7d5a40, 0x5a5552, 0x8c6c4c][k % 4])); c.position.copy(V3(x0 + 4 + R() * (x1 - x0 - 8), .6, z0 - 4 - R() * (Math.abs(z1 - z0) - 14))); c.rotation.y = R() * 3; c.castShadow = true; root.add(c); }
    for (let k = 0; k < 5; k++) { const x = x0 + 8 + k * 12, z = z0 - 10 - (k % 2) * 6; sb(x, x + 3.2, z - 2, z, 0, 2, 0xe8a81c); sb(x + .4, x + 2.2, z - 1.6, z - .3, 2, 3.4, 0xe8a81c); }   // yellow machines
    for (let x = x0 + 2; x < x1 - 6; x += 6.2) { sb(x, x + 6, z1 + 6.5, z1 + 1, 0, 2.6, [0x2f6fb8, 0xd9d9d4, 0x2f8f6a, 0xc8382e][Math.floor(R() * 4)]); }   // container offices / stores along the south edge
    shed(x1 - 22, x1 - 4, z0 - 4, z0 - 16, 5, 1.4, 0x2f8f6a, 0xdcdcd6, false); }

  /* ---------------- east part: general cargo yard by the port road ---------------- */
  // green-roofed sheds and container offices along the road (south side)
  shed(D.eastSheds[0], D.eastSheds[0] + 24, -281, -290, 4.2, 1.3, 0x2f8f6a, 0xe2e4e0, false);
  shed(D.eastSheds[0] + 27, D.eastSheds[0] + 45, -281, -289, 3.8, 1.2, 0x2f8f6a, 0xe2e4e0, false);
  { const R = rng(99); for (let k = 0; k < 6; k++) { const x = D.eastSheds[0] + 48 + k * 2.7; sb(x, x + 2.45, -281, -287, 0, 2.6, [0xc8382e, 0x2f6fb8, 0xe0e0da, 0x2f8f6a][Math.floor(R() * 4)]); } }
  // timber and steel bundles
  { const R = rng(1234);
    for (const [cx, cz, n] of D.timber) for (let k = 0; k < n; k++) { const x = cx + (k % 4) * 3.2, z = cz - Math.floor(k / 4) * 7.5, h = 1 + R() * 1.6;
      sb(x, x + 2.6, z - 6.2, z, 0, h, [0xc98a45, 0xd99a50, 0xe0832f, 0xb5652a][Math.floor(R() * 4)]); for (let y = .35; y < h; y += .45) sb(x - .02, x + 2.62, z - 6.2, z, y, y + .05, 0x7a4d24, root, false); } }
  { const R = rng(4321); for (let k = 0; k < D.cont[2]; k++) { const x = D.cont[0] + k * 6.6, s = R() < .3 ? 2 : 1;
      for (let y = 0; y < s; y++) sb(x, x + 6.1, D.cont[1], D.cont[1] - 2.45, y * 2.6, y * 2.6 + 2.55, [0x2f6fb8, 0xc8382e, 0xe8eae6, 0x2f8f6a, 0xe0832f, 0x6b7177][Math.floor(R() * 6)]); } }
  // lattice-boom crawler crane (cẩu bánh xích) working the cargo yard
  { const [cx, cz, hd] = D.crane, g = new THREE.Group(); put(g, cx, cz, hd);   // front = -z
    for (const s of [-1, 1]) lb(g, 1, 1.1, 7.5, 0x2b2d2f, s * 2, .55, 0);
    lb(g, 3.6, 1.6, 5.2, 0xe8b01e, 0, 2, .6); lb(g, 1.6, 1.8, 1.9, 0xe8b01e, -1, 3.6, -1.4); lb(g, 1.5, 1.2, 1.6, 0x2a3a48, -1, 3.8, -1.45); lb(g, 3.4, 1.4, 1.6, 0x55595c, 0, 2.2, 3.6);
    const boom = new THREE.Group(); boom.position.set(0, 2.6, -2); boom.rotation.x = 1.05; g.add(boom);   // boom raised ~60°
    const Lb = 46, ch = L(0xe8b01e);
    for (const [sx, sy] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) { const c = lb(boom, .14, .14, Lb, ch, sx * (1 - 0), sy, -Lb / 2); c.scale.x = 1; }
    for (let s = 2; s < Lb; s += 2.6) { const z = -s; for (const [a, b] of [[[-.7, -.7], [.7, .7]], [[.7, -.7], [-.7, .7]]]) { const d = lb(boom, .07, Math.hypot(1.4, 1.4) + .1, .07, ch, 0, 0, z); d.rotation.z = a[0] < 0 ? -Math.PI / 4 : Math.PI / 4; d.castShadow = false; } }
    lb(boom, 1.6, 1.6, 1.4, 0xe8b01e, 0, 0, -Lb);
    const tipW = new THREE.Vector3(0, 0, -Lb); boom.updateMatrixWorld(true); g.updateMatrixWorld(true);
    const tp = boom.localToWorld(tipW.clone()), rope = cyl(.03, .03, tp.y - 6, 0x222222, 4); rope.position.set(tp.x, (tp.y + 6) / 2, tp.z); root.add(rope);
    const hook = lb(root, .8, .8, .5, 0xe8b01e, tp.x, 5.6, tp.z); const load = lb(root, 5, .8, 1.3, 0xc98a45, tp.x, 4.6, tp.z); load.castShadow = true;
    beam([cx + Math.sin(hd) * 3.5, 4.5, cz + Math.cos(hd) * 3.5], [ (tp.x), tp.y, -tp.z], .05, .05, 0x222222); }   // luffing ropes back to the A-frame

  /* ---------------- direction board on the port road: blue, white letters, arrow pointing in ---------------- */
  { const face = dir => ctex(1024, 352, (g, w, h) => {
      g.fillStyle = "#0b5aa6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.strokeRect(16, 16, w - 32, h - 32);
      const ax = dir > 0 ? 880 : 144; g.fillStyle = "#ffffff"; g.beginPath();
      [[-92, -24], [16, -24], [16, -66], [92, 0], [16, 66], [16, 24], [-92, 24]].forEach(([x, y], i) => { const X = ax + x * dir, Y = 176 + y; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
      g.textAlign = "center"; g.textBaseline = "middle"; const cx = dir > 0 ? 430 : 594;
      g.font = `800 86px ${F}`; g.fillText("CÔNG TY CHẾ BIẾN", cx, 108, 720); g.font = `900 100px ${F}`; g.fillText("DĂM GỖ ĐẠI THẮNG", cx, 238, 730); });   // (v203, ledat) CÔNG TY CHẾ BIẾN DĂM GỖ ĐẠI THẮNG
    const [x, z] = D.sign, g = new THREE.Group(); g.position.copy(V3(x, 0, z)); root.add(g);
    const W = 6.4, Hh = 2.2, y0 = 2.4;
    for (const px of [-2.6, 2.6]) { const p = cyl(.07, .08, y0, 0x9ea6ab, 10); p.position.set(px, y0 / 2, 0); g.add(p); }
    lb(g, W + .12, Hh + .12, .08, 0x8d9499, 0, y0 + Hh / 2, 0);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), new THREE.MeshLambertMaterial({ map: face(1) })); n.rotation.y = Math.PI; n.position.set(0, y0 + Hh / 2, -.05); g.add(n);    // north face, read by traffic from the gate: west is on the right
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), new THREE.MeshLambertMaterial({ map: face(-1) })); s.position.set(0, y0 + Hh / 2, .05); g.add(s);                          // south face, read by traffic from the wharf: west is on the left
    s.castShadow = true; lb(g, 7, .3, .9, 0xbdbab2, 0, .15, 0); }
}
