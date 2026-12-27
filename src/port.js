/* =====================================================================
   Khu cảng — chi tiết theo 4 ảnh 360° flycam (DJI 0189, 0191, 0195, 0197):
   nhà kho nhiều nhịp mái xanh bạc hà sọc xanh đậm, bãi cấu kiện bê tông với cổng trục,
   xưởng mái xanh dương, rơ-moóc đậu thành hàng, bãi bạt màu, bồn dầu bên kia vịnh.
   ===================================================================== */
function buildPort() {
  const W = WORLD.port; if (!W) return;
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const tex = (w, h, draw, rep) => canvasTex(w, h, draw, rep);
  const R = rng(4242), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  const lines3 = (pts, c) => { const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => V3(p[0], p[1], p[2]))); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: c }))); };
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.copy(V3(x, y, z)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };

  /* ---------- roof + wall textures ---------- */
  const roofTex = (base, rib, stripes) => tex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(0, y, w, 2); g.fillStyle = rib; g.fillRect(0, y + 5, w, 1); }
    for (const s of stripes) { g.fillStyle = s[1]; g.fillRect(0, s[0] * h, w, 18); }
    g.fillStyle = "rgba(0,0,0,.08)"; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h);
  });
  const mintT = roofTex("#d9ebe4", "rgba(80,120,105,.35)", [[.18, "#2f7d62"], [.62, "#2f7d62"]]);
  const wallT = tex(256, 128, (g, w, h) => {
    g.fillStyle = "#d4dadb"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) { g.fillStyle = "rgba(0,0,0,.07)"; g.fillRect(x, 0, 2, h * .78); }
    g.fillStyle = "#e9eaea"; g.fillRect(0, h * .78, w, h * .22);
    g.fillStyle = "rgba(160,200,200,.55)"; g.fillRect(0, 4, w, 10);   // translucent light band under the eaves
  });

  /* ---------- multi-span gable hall (u = along the ridge = x, spans divide z) ---------- */
  const hall = (b, roofMap, roofColor, wallMat, spans) => {
    const L = b.x1 - b.x0, Wd = b.z1 - b.z0, sw = Wd / spans, xm = (b.x0 + b.x1) / 2;
    if (wallMat) {
      const t = wallMat.map ? wallMat : null;
      const box = mesh(new THREE.BoxGeometry(L, b.h, Wd), wallMat, xm, b.h / 2, (b.z0 + b.z1) / 2);
      if (t) { const g = box.geometry, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (i < 8 ? Wd : L) / 8); uv.needsUpdate = true; }
    }
    const rm = new THREE.MeshLambertMaterial({ color: roofColor, map: roofMap, side: THREE.DoubleSide });
    for (let s = 0; s < spans; s++) {
      const z0 = b.z0 + s * sw, z1 = z0 + sw, zm = (z0 + z1) / 2, y0 = b.h, y1 = b.h + b.ridge, ov = .8;
      // two slopes with uv: u along x (metres/8), v across the slope
      const P = (x, y, z) => [x, y, -z], v = [], uv = [];
      const quad = (a, bb, c, d, ua) => { v.push(...a, ...bb, ...c, ...a, ...c, ...d); uv.push(...ua[0], ...ua[1], ...ua[2], ...ua[0], ...ua[2], ...ua[3]); };
      const U = L / 8;
      quad(P(b.x0 - ov, y0 - .3, z0 - ov), P(b.x1 + ov, y0 - .3, z0 - ov), P(b.x1 + ov, y1, zm), P(b.x0 - ov, y1, zm), [[0, 0], [U, 0], [U, 1], [0, 1]]);
      quad(P(b.x0 - ov, y1, zm), P(b.x1 + ov, y1, zm), P(b.x1 + ov, y0 - .3, z1 + ov), P(b.x0 - ov, y0 - .3, z1 + ov), [[0, 1], [U, 1], [U, 0], [0, 0]]);
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      if (roofMap) { roofMap.wrapS = roofMap.wrapT = THREE.RepeatWrapping; }
      const m = new THREE.Mesh(g, rm); m.castShadow = m.receiveShadow = true; scene.add(m);
      // gable triangles
      if (wallMat) for (const x of [b.x0, b.x1]) {
        const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute([].concat(P(x, y0, z0), P(x, y0, z1), P(x, y1, zm)), 3)); tg.computeVertexNormals();
        const tm = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: 0xd4dadb, side: THREE.DoubleSide })); tm.castShadow = true; scene.add(tm);
      }
      // ridge cap
      mesh(new THREE.BoxGeometry(L + 2 * ov, .25, .7), lam(0xc9d6d1), xm, y1 + .05, zm);
    }
  };
  const wallMat = new THREE.MeshLambertMaterial({ map: wallT }); wallT.wrapS = THREE.RepeatWrapping;
  for (const b of W.halls) hall(b, mintT, 0xffffff, wallMat, b.spans);
  for (const s of W.sheds) {
    const rt = roofTex(s.roof, "rgba(0,0,0,.18)", []);
    if (!s.wall) {   // open shed on steel columns
      for (let x = s.x0; x <= s.x1 + .1; x += (s.x1 - s.x0) / 5) for (const z of [s.z0, s.z1]) mesh(new THREE.BoxGeometry(.35, s.h, .35), lam(0x8c969c), x, s.h / 2, z);
      hall(s, rt, 0xffffff, null, 1);
    } else hall(s, rt, 0xffffff, new THREE.MeshLambertMaterial({ color: s.wall }), 2);
  }

  /* ---------- precast concrete beams (I-beams) in rows ---------- */
  const conc = lam(0xbdbab2);
  let nb = 0; for (const b of W.beams) nb += b.n * b.layers;
  const beamM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), conc, nb); beamM.castShadow = beamM.receiveShadow = true;
  let k = 0;
  for (const b of W.beams) for (let l = 0; l < b.layers; l++) for (let i = 0; i < b.n; i++) {
    const len = b.len - (l * 1.5), x = b.x + b.len / 2, z = b.z - .75 - i * 1.5;
    m4.compose(V3(x, .6 + l * 1.25, z), q.identity(), new THREE.Vector3(len, 1.1, 1.1)); beamM.setMatrixAt(k++, m4);
  }
  scene.add(beamM);
  // timber dunnage under the stacks
  /* ---------- stacks of precast blocks / culverts ---------- */
  let nk = 0; for (const b of W.blocks) nk += b.sx * b.sz * b.sy;
  const blkM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), lam(0xc4c1b8), nk); blkM.castShadow = blkM.receiveShadow = true;
  const col = new THREE.Color(); k = 0;
  for (const b of W.blocks) for (let a = 0; a < b.sx; a++) for (let c = 0; c < b.sz; c++) for (let y = 0; y < b.sy; y++) {
    m4.compose(V3(b.x + 1.3 + a * 2.6, 1.1 + y * 2.4, b.z - 1.3 - c * 2.6), q.identity(), one); blkM.setMatrixAt(k, m4);
    col.setHSL(.11, .05, .7 + R() * .12); blkM.setColorAt(k++, col);
  }
  scene.add(blkM);

  /* ---------- gantry cranes over the beam rows ---------- */
  const yel = lam(0xe8b23a), grey = lam(0x7c868c);
  for (const g of W.gantries) {
    const xa = g.x - g.span / 2, xb = g.x + g.span / 2;
    for (const x of [xa, xb]) {                                   // rails
      const r = mesh(new THREE.BoxGeometry(.3, .15, Math.abs(g.z1 - g.z0)), grey, x, .08, (g.z0 + g.z1) / 2); r.castShadow = false;
      for (const dz of [-3, 3]) { const leg = mesh(new THREE.BoxGeometry(.6, g.h, .6), yel, x, g.h / 2, g.zc + dz); leg.rotation.x = dz > 0 ? -.12 : .12; }
      mesh(new THREE.BoxGeometry(1.2, .9, 8), yel, x, .5, g.zc);
    }
    mesh(new THREE.BoxGeometry(g.span + 4, 1.4, 1.8), yel, g.x, g.h + .7, g.zc);
    mesh(new THREE.BoxGeometry(3, 1.6, 2.4), lam(0xeeeeea), g.x - 4, g.h - .4, g.zc);   // trolley + cab
    mesh(new THREE.BoxGeometry(.08, g.h - 4, .08), lam(0x333333), g.x - 4, (g.h + 2) / 2, g.zc).castShadow = false;
  }

  /* ---------- parked semi-trailers (white box / flatbed) with red or blue tractors ---------- */
  const trailerM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 2.9, 12.2), lam(0xf1f1ee), W.trailers.length);
  const cabM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 2.8, 3), lam(0xffffff), W.trailers.length);
  W.trailers.forEach((t, i) => {
    m4.compose(V3(t.x, 2.6, t.z + 7.2), q.identity(), one); trailerM.setMatrixAt(i, m4);
    m4.compose(V3(t.x, 1.7, t.z + 15.2), q.identity(), one); cabM.setMatrixAt(i, m4);
    cabM.setColorAt(i, col.set(["#c8302a", "#c8302a", "#2f5f9e", "#e9e9e4"][i % 4]));
  });
  trailerM.castShadow = cabM.castShadow = true; scene.add(trailerM, cabM);

  /* ---------- colourful tarps over goods (Dacinco) ---------- */
  const tarpM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0xffffff), W.tarps.length);
  W.tarps.forEach((t, i) => {
    e.set(0, t.r, 0); q.setFromEuler(e);
    m4.compose(V3(t.x, t.h / 2, t.z), q, new THREE.Vector3(t.w, t.h, t.d)); tarpM.setMatrixAt(i, m4); tarpM.setColorAt(i, col.set(t.c));
  });
  tarpM.castShadow = tarpM.receiveShadow = true; scene.add(tarpM);
  q.identity();

  /* ---------- oil tanks across the bay ---------- */
  const tankM = new THREE.MeshPhongMaterial({ color: 0xf4f5f3, specular: 0x666666, shininess: 40 });
  for (const t of W.tanks) {
    mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 36), tankM, t.x, t.h / 2, t.z);
    mesh(new THREE.CylinderGeometry(t.r * .2, t.r, 1.6, 36), tankM, t.x, t.h + .8, t.z);
    mesh(new THREE.CylinderGeometry(t.r + .25, t.r + .25, .5, 36), lam(0x2f6fc4), t.x, t.h * .82, t.z).castShadow = false;
  }

  /* ================= CỔNG CẢNG (ảnh "cong cang"): blue steel canopy gate =================
     road runs north→south into the port; outside (Nguyễn Trọng Kỷ) is north (+z). West = guardhouse side. */
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const plane = (w, h, t, x, y, z, ry, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial(Object.assign({ map: t, side: THREE.DoubleSide }, o))); m.position.copy(V3(x, y, z)); m.rotation.y = ry; scene.add(m); return m; };
  const blueM = new THREE.MeshPhongMaterial({ color: 0x2456a6, specular: 0x334466, shininess: 40 });
  const gx0 = -13.2, gx1 = 9.2, gz = 5, gy = 7.6;
  for (const x of PORT_GATE.cols) for (const z of [-4.2, 4.2]) mesh(new THREE.BoxGeometry(.5, gy, .5), blueM, x, gy / 2, z);
  mesh(new THREE.BoxGeometry(gx1 - gx0, .45, 2 * gz), lam(0x8e969c), (gx0 + gx1) / 2, gy + .2, 0);              // canopy deck
  mesh(new THREE.BoxGeometry(gx1 - gx0 + .3, .25, 2 * gz + .3), lam(0xe9ecee), (gx0 + gx1) / 2, gy + .55, 0);   // white roof edge
  for (const x of [-10, -4.5, 1.5, 7]) { mesh(new THREE.BoxGeometry(.05, .02, 2 * gz - .4), lam(0x6d757b), x, gy - .02, 0).castShadow = false; }
  const fasciaT = tex(1600, 110, (g, w, h) => { g.fillStyle = "#1f4fa0"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = `800 72px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", w / 2, h / 2 + 3); });
  { const z = gz + .17; mesh(new THREE.BoxGeometry(gx1 - gx0 - 3, 1.25, .3), lam(0x1f4fa0), (gx0 + gx1) / 2, gy + 1.05, z - .02); plane(gx1 - gx0 - 3.2, 1.1, fasciaT, (gx0 + gx1) / 2, gy + 1.05, z + .14, Math.PI).castShadow = false; }
  mesh(new THREE.BoxGeometry(gx1 - gx0 + .3, 1.0, .3), lam(0xe6e9eb), (gx0 + gx1) / 2, gy + .2, -gz - .1);                   // exit side: plain white canopy edge (ảnh mặt đi ra)
  const ledT = tex(1400, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#0c2f8a"); gr.addColorStop(.6, "#1748b8"); gr.addColorStop(1, "#2a7fe0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(120,200,255,.5)"; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, h - 20 - k * 6); g.bezierCurveTo(w * .3, h - 50 - k * 6, w * .6, h - 5 - k * 6, w, h - 40 - k * 6); g.stroke(); }
    g.fillStyle = "#fff"; g.font = `900 92px ${F}`; g.textBaseline = "middle"; g.fillText("35", 40, 78); g.font = `700 26px ${F}`; g.fillText("NĂM", 150, 60);
    g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(250, 24, 3, 112);
    g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = `800 34px ${F}`; g.fillText("CHÀO MỪNG KỶ NIỆM 35 NĂM THÀNH LẬP", 720, 36);
    g.fillStyle = "#ffd23f"; g.font = `900 44px ${F}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", 720, 84);
    g.fillStyle = "#ffffff"; g.font = `700 30px ${F}`; g.fillText("(01/11/1991 – 01/11/2026)", 720, 130);
    g.fillStyle = "#f2a33a"; g.beginPath(); g.arc(1300, 60, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1b2d4a"; g.fillRect(1170, 110, 190, 18); for (const x of [1200, 1260, 1320]) { g.fillRect(x, 60, 6, 50); g.fillRect(x - 14, 60, 30, 5); }
  });
  mesh(new THREE.BoxGeometry(15.6, 2.0, .25), lam(0x14233a), 0, 6.0, 4.5);
  const bnG = plane(15.2, 1.6, ledT, 0, 6.0, 4.65, Math.PI, { emissive: 0x222222, emissiveIntensity: .5 }); bnG.castShadow = false;
  texFromImg(BANNER_GATE, ledT, t => { bnG.material.map = t; bnG.material.needsUpdate = true; });   // (v88) băng rôn thật ledat gửi
  for (const x of [-11, -4, 3, 8.4]) { mesh(new THREE.CylinderGeometry(.05, .05, .9, 6), lam(0x333a40), x, gy + 1.1, 4.4); mesh(new THREE.BoxGeometry(.5, .35, .35), lam(0x2a3036), x, gy + 1.6, 4.4); }   // floodlights
  // stair down from the canopy on the west side
  { const st = mesh(new THREE.BoxGeometry(1.1, .2, 10.5), lam(0x9aa4ab), -13.6, 3.9, -6.6); st.rotation.x = -.78; for (const d of [-.55, .55]) { const r = mesh(new THREE.BoxGeometry(.05, .05, 10.5), lam(0xd8dde0), -13.6 + d, 4.8, -6.6); r.rotation.x = -.78; } }
  // island: painted kerb, booth (white, blue band), signs, barrels
  const stripeT = tex(64, 64, (g, w, h) => { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#d8322b"; g.fillRect(0, k * h / 4, w, h / 4); } });
  mesh(new THREE.BoxGeometry(2.8, .22, 9), lam(0xffffff, { map: stripeT }), 0, .11, 0);
  mesh(new THREE.BoxGeometry(2.2, 2.7, 3.2), lam(0xf4f5f6), 0, 1.57, 0);
  mesh(new THREE.BoxGeometry(2.3, .45, 3.3), blueM, 0, 2.6, 0); mesh(new THREE.BoxGeometry(2.6, .15, 3.6), lam(0xe9ecee), 0, 2.9, 0);
  for (const sx of [-1.11, 1.11]) { const wdw = mesh(new THREE.BoxGeometry(.04, 1.1, 2.2), lam(0x3e5a6e), sx, 1.75, 0); wdw.castShadow = false; }
  mesh(new THREE.BoxGeometry(1.4, 1.1, .04), lam(0x3e5a6e), 0, 1.75, 1.61).castShadow = false;
  const signC = (c1, c2, kind) => tex(128, 128, (g, w, h) => { g.fillStyle = c1; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.fillStyle = c2; if (kind === 0) g.fillRect(22, 54, 84, 20); else { g.save(); g.translate(64, 64); g.rotate(Math.PI / 4); g.fillRect(-34, -8, 50, 16); g.beginPath(); g.moveTo(14, -24); g.lineTo(40, 0); g.lineTo(14, 24); g.fill(); g.restore(); } });
  mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 6), lam(0xd8dde0), 0, 1.3, 4.1);
  plane(.8, .8, signC("#d8322b", "#ffffff", 0), -.45, 2.2, 4.15, Math.PI, { transparent: true, alphaTest: .5 }).castShadow = false;
  plane(.8, .8, signC("#1f5fbf", "#ffffff", 1), .45, 2.2, 4.15, Math.PI, { transparent: true, alphaTest: .5 }).castShadow = false;
  const barrelM = lam(0xffffff, { map: stripeT });
  for (const [x, z] of [[-.5, 4.9], [.5, 4.9], [-5.9, 4.8], [-5.9, 6.2], [-12.0, 6.0]]) mesh(new THREE.CylinderGeometry(.42, .45, 1.05, 14), barrelM, x, .53, z);
  // long guardhouse on the west side
  const ghT = tex(512, 128, (g, w, h) => { g.fillStyle = "#f3f4f4"; g.fillRect(0, 0, w, h); for (let x = 14; x < w - 20; x += 52) { g.fillStyle = "#cfd6db"; g.fillRect(x - 3, 30, 40, 68); g.fillStyle = "#4b6577"; g.fillRect(x, 33, 34, 62); g.fillStyle = "#e9eef0"; g.fillRect(x + 16, 33, 2, 62); } g.fillStyle = "#c83a30"; g.fillRect(0, h - 12, w, 12); });
  const gh = mesh(new THREE.BoxGeometry(4.6, 3.4, 11.2), [lam(0xffffff, { map: ghT }), lam(0xf3f4f4), lam(0xf3f4f4), lam(0xf3f4f4), lam(0xffffff, { map: ghT }), lam(0xffffff, { map: ghT })], -15.1, 1.7, -2.4);
  mesh(new THREE.BoxGeometry(5.6, .5, 12.2), blueM, -15.1, 3.6, -2.4); mesh(new THREE.BoxGeometry(5.4, .12, 12), lam(0xd9dde0), -15.1, 3.9, -2.4);
  const stopT = tex(256, 220, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8322b"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#d8322b"; g.textAlign = "center"; g.font = `900 38px ${F}`; g.fillText("DỪNG XE!", w / 2, 50); g.font = `800 22px ${F}`; ["VUI LÒNG XUỐNG XE", "XUẤT TRÌNH GIẤY TỜ", "DẮT BỘ QUA CỔNG"].forEach((t, k) => g.fillText(t, w / 2, 100 + k * 40)); });
  mesh(new THREE.BoxGeometry(.08, 1.6, .08), lam(0x555b60), -11.9, .8, 4.4); plane(1.2, 1.05, stopT, -11.9, 1.6, 4.46, Math.PI).castShadow = false;
  { const pl = mesh(new THREE.CylinderGeometry(.12, .12, .8, 10), lam(0x8a6b3c), -13.0, .4, 4.2); for (let k = 0; k < 6; k++) { const f = mesh(new THREE.BoxGeometry(1.6, .04, .25), lam(0x4f8c3f), -13.0, 1.4, 4.2); f.rotation.y = k; f.rotation.z = .5; } }

  /* ================= TRUNG TÂM KHAI THÁC (ảnh + video): 2-storey white block, rounded south end, awning with banners ================= */
  { const x0 = -100.5, x1 = -85.5, z0 = -717.5, z1 = -700, H = 8, xf = x1;          // front faces the road (east, +x)
    const nTK0 = scene.children.length;                                  // (v87) everything up to the north shed is scaled ×1.3 about the NW corner
    const W2 = z1 - z0;
    const frontT = tex(1400, 760, (g, w, h) => {
      const M = w / W2, Y = y => h - y * (h / H);
      g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#e3dfd5"; g.fillRect(0, Y(4.6), w, (h / H) * .8);                                   // balcony band
      const win = (x, y, ww, hh) => { g.fillStyle = "#3a3f44"; g.fillRect(x * M - 6, Y(y + hh) - 6, ww * M + 12, hh * h / H + 12); g.fillStyle = "#59707e"; g.fillRect(x * M, Y(y + hh), ww * M, hh * h / H); g.fillStyle = "#3a3f44"; for (let k = 1; k < 3; k++) g.fillRect(x * M + k * ww * M / 3 - 3, Y(y + hh), 6, hh * h / H); };
      win(2.6, 5.4, 2.6, 1.6); win(7.2, 5.4, 3.4, 1.6); for (const x of [12.2, 13.4, 14.6]) { g.fillStyle = "#3a3f44"; g.fillRect(x * M, Y(7.0), .55 * M, 2.1 * h / H); }
      g.fillStyle = "#d6d2c8"; for (const x of [1.2, 6.6, 11.6]) g.fillRect(x * M, 0, .5 * M, h);
      g.fillStyle = "#4f6470"; g.fillRect(1.8 * M, Y(3.0), 14 * M, 3 * h / H); g.fillStyle = "#d9dcdc"; for (let x = 1.8; x < 16; x += 1.3) g.fillRect(x * M, Y(3.0), 5, 3 * h / H);
    });
    mesh(new THREE.BoxGeometry(x1 - x0, H, W2), lam(0xf8f6f0), (x0 + x1) / 2, H / 2, (z0 + z1) / 2);
    plane(W2, H, frontT, xf + .03, H / 2, (z0 + z1) / 2, Math.PI / 2).castShadow = false;
    // (v92) name board: dark navy, in front of and centred between the two pillars (texture x 6.85 / 11.85 → z0 + 9.35)
    { const sT = tex(1024, 280, (g, w, h) => { g.fillStyle = "#0b2a6b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 50px ${F}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", w / 2, 78, w - 70); g.font = `900 96px ${F}`; g.fillText("TRUNG TÂM KHAI THÁC", w / 2, 186, w - 60); });
      mesh(new THREE.BoxGeometry(.18, 1.45, 5.3), lam(0x0b2a6b), xf + .45, 6.95, z0 + 9.35);
      for (const dz of [-2.3, 2.3]) mesh(new THREE.BoxGeometry(.4, .12, .12), lam(0x8d9499), xf + .2, 6.95, z0 + 9.35 + dz);
      plane(5.2, 1.4, sT, xf + .55, 6.95, z0 + 9.35, Math.PI / 2, { color: 0x000000, emissive: 0xffffff, emissiveMap: sT }).castShadow = false; }
    // rounded, tiered south end (two curved balconies)
    for (const [y, r, hh] of [[4.4, 3.4, 1.0], [7.2, 3.0, 1.6]]) mesh(new THREE.CylinderGeometry(r, r, hh, 28, 1, false, -Math.PI / 2, Math.PI), lam(0xf8f6f0), xf - 3.2, y, z0);
    mesh(new THREE.CylinderGeometry(2.6, 2.6, H, 28, 1, false, -Math.PI / 2, Math.PI), lam(0xf4f2ec), xf - 3.2, H / 2, z0 + .1);
    // roof: parapet, railing, antenna mast with guy wires
    mesh(new THREE.BoxGeometry(x1 - x0 + .4, .5, W2 + .4), lam(0xf4f2ec), (x0 + x1) / 2, H + .25, (z0 + z1) / 2);
    for (let z = z0 + .5; z <= z1 - .4; z += 1.6) mesh(new THREE.BoxGeometry(.06, 1, .06), lam(0x8d9499), xf - .2, H + 1, z).castShadow = false;
    mesh(new THREE.BoxGeometry(.06, .06, W2 - .8), lam(0x8d9499), xf - .2, H + 1.5, (z0 + z1) / 2);
    // (v93) dàn pin năng lượng mặt trời trên mái: rows of tilted panels on low steel frames, facing south
    { const pT = tex(256, 128, (g, w, h) => { g.fillStyle = "#1c3766"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8fb0d8"; g.lineWidth = 2; for (let x = 0; x <= w; x += w / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += h / 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = "#d9e2ea"; g.lineWidth = 6; g.strokeRect(0, 0, w, h); });
      const pm = new THREE.MeshPhongMaterial({ map: pT, specular: 0x8899aa, shininess: 60 }), fr = lam(0x9aa1a6);
      for (let z = z0 + 1.6; z < z1 - 1.2; z += 2.5) for (const [xa, xb] of [[x0 + .9, (x0 + x1) / 2 - .4], [(x0 + x1) / 2 + 2.2, x1 - 1.4]]) {
        const w = xb - xa; if (w < 2) continue;
        const p = mesh(new THREE.BoxGeometry(w, .05, 1.7), pm, (xa + xb) / 2, H + 1.05, z); p.rotation.x = .26; p.receiveShadow = false;
        for (const x of [xa + .2, xb - .2]) { mesh(new THREE.BoxGeometry(.06, .5, .06), fr, x, H + .75, z + .6); mesh(new THREE.BoxGeometry(.06, .9, .06), fr, x, H + .95, z - .6); } } }
    const mx = (x0 + x1) / 2 + 1, mz = (z0 + z1) / 2 - 1; mesh(new THREE.CylinderGeometry(.06, .08, 7, 6), lam(0xb0b6ba), mx, H + 3.5, mz);
    for (const [dx, dz] of [[4, 4], [-4, 4], [4, -4], [-4, -4]]) lines3([[mx, H + 6.5, mz], [mx + dx, H + .5, mz + dz]], 0x9aa0a4);
    // ground-floor awning (green corrugated) carrying the blue banner, red fire-safety banner, logistics sign
    const aw = mesh(new THREE.BoxGeometry(3.6, .12, W2 + 4), lam(0x5f8f6a), xf + 1.7, 3.55, (z0 + z1) / 2 + 2); aw.rotation.z = -.12;
    for (let z = z0 + .5; z <= z1 + 4; z += 3.6) mesh(new THREE.BoxGeometry(.12, 3.3, .12), lam(0x8d9499), xf + 3.3, 1.65, z);
    const banT = tex(4096, 256, (g, w, h) => { g.fillStyle = "#0b2a6b"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.fillRect(0, 8, w, 5); g.fillRect(0, h - 13, w, 5); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 84px ${F}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", w / 2, 100, w - 80); g.font = `800 70px ${F}`; g.fillText("CAM KẾT XÂY DỰNG VÀ PHÁT TRIỂN VĂN HÓA LẤY KHÁCH HÀNG LÀM TRUNG TÂM", w / 2, 196, w - 80); }); banT.anisotropy = 8;   // (v92) darker navy, 2 lines, larger, no logo
    plane(W2 + 3.6, 1.25, banT, xf + 3.45, 2.68, (z0 + z1) / 2 + 1.8, Math.PI / 2, { color: 0x000000, emissive: 0xffffff, emissiveMap: banT }).castShadow = false;
    const redT = tex(800, 90, (g, w, h) => { g.fillStyle = "#d42a20"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffe14a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 24px ${F}`; g.fillText("NHIỆT LIỆT HƯỞNG ỨNG", w / 2, 26); g.font = `800 28px ${F}`; g.fillText("“NGÀY TOÀN DÂN PHÒNG CHÁY VÀ CHỮA CHÁY - 04/10”", w / 2, 62); });
    plane(7, .8, redT, xf + .08, 2.3, (z0 + z1) / 2 + 1.5, Math.PI / 2).castShadow = false;
    const logT = tex(512, 80, (g, w, h) => { g.fillStyle = "#1d3f8a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 30px ${F}`; g.fillText("DỊCH VỤ - THƯƠNG MẠI - LOGISTICS", w / 2, h / 2); });
    plane(4.2, .6, logT, xf + .08, 2.75, z0 + 4.6, Math.PI / 2).castShadow = false;
    // shrubs and parked motorbikes under the awning, a white car by the end
    for (let z = z0 + 1; z < z1; z += 1.4) { const b = mesh(new THREE.SphereGeometry(.35, 8, 6), lam(0x3f7a3a), xf + 3.0, .3, z); b.castShadow = false; }
    for (let z = z0 + 6; z < z1 - 1; z += .75) { const p = SCOOTER.park(scene, xf + 1.8, -z, (R() - .5) * .3, SCOOTER.tone(Math.floor(R() * 99))); p.position.copy(V3(xf + 1.8, 0, z)); }
    { const kTK = 1.3, piv = V3(x0, 0, z1), gTK = new THREE.Group(); gTK.position.copy(piv).multiplyScalar(1 - kTK); gTK.scale.setScalar(kTK);
      for (const o of scene.children.slice(nTK0)) gTK.add(o); scene.add(gTK); }
    // low extension shed (green roof) to the north, then a white railing gate between concrete posts, green corrugated fence
    mesh(new THREE.BoxGeometry(12, 3.2, 10), lam(0xe6e2d8), -92, 1.6, -695);
    const sr = mesh(new THREE.BoxGeometry(12.6, .12, 10.6), lam(0x5f8f6a), -92, 3.35, -695); sr.rotation.z = -.06;
    for (const z of [-689.5, -681]) mesh(new THREE.BoxGeometry(1, 2.2, 1), lam(0xc9c6bd), -84.6, 1.1, z);
    for (let z = -689; z < -681.4; z += .25) mesh(new THREE.BoxGeometry(.05, 1.2, .05), lam(0xf4f4f2), -84.6, .7, z).castShadow = false;
    mesh(new THREE.BoxGeometry(.08, .08, 7.6), lam(0xf4f4f2), -84.6, 1.3, -685.2);
    mesh(new THREE.BoxGeometry(.15, 2.4, 22), lam(0x4f9a6a), -84.6, 1.2, -669.5);
  }
}

/* ================= Vịnh Cam Ranh (ảnh flycam): island ranges across the bay, coasters at anchor, fishing boats, fish-farm rafts, buoys ================= */
function buildBay() {
  const R = rng(4242), CX = 0, CZ = -950;                                     // bay centre ~ the wharf
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  // --- mountain/island silhouettes: sum of peaks, three layers, nearer = darker, with sea gaps between islands
  const layer = (dist, col, nPk, hMax, base, gaps, seed) => {
    const r = rng(seed), pk = [];
    for (let k = 0; k < nPk; k++) pk.push({ a: r() * 360 - 180, w: 4 + r() * 9, h: hMax * (.35 + r() * .65) });
    const hAt = a => { let h = base; for (const p of pk) { let d = Math.abs(a - p.a); d = Math.min(d, 360 - d); h = Math.max(h, p.h * Math.exp(-(d * d) / (2 * p.w * p.w)) * (1 + .08 * Math.sin(a * 3.1 + p.a))); }
      if (gaps) h = h < hMax * .12 ? -4 : h;                                  // open sea between islands
      const nd = Math.abs(((a + 180) % 360) - 180); if (nd < 70) h *= .55 + .45 * nd / 70;   // lower behind the town (north)
      return h; };
    const pos = [], idx = []; let k = 0;
    for (let a = -180; a <= 180; a += .5) {
      const rr = a * D2R, x = CX + Math.sin(rr) * dist, z = CZ + Math.cos(rr) * dist, h = hAt(a);
      pos.push(x, -2, -z, x, h, -z);
      if (k) idx.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k - 1, 2 * k + 1, 2 * k);
      k++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false })); m.renderOrder = -8; scene.add(m);
  };
  layer(4300, 0x9fb5c6, 60, 280, 40, false, 11);       // far continuous ranges (bluish haze)
  layer(3500, 0x7f9db0, 48, 260, 0, true, 23);         // mid islands
  layer(2900, 0x5f8396, 22, 170, 0, true, 37);         // near islands (Bình Ba / Hòn Tre side)
  // --- coasters at anchor: dark hull, red boot-top, low holds, white/blue bridge at the stern
  const hullCols = [0x1f3550, 0x24425e, 0x2a2f3a, 0x1d4a4a, 0x3a2b2b, 0x2c3f6a];
  const add = (geo, mat, x, y, z, ry, grp) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; grp.add(o); return o; };
  const white = lam(0xeeeeea), red = lam(0x9a2e26), deck = lam(0x5c5f58), rust = lam(0x8a5a3a), blue = lam(0x3a6fb0);
  const ship = (x, z, L, hdg) => {
    const grp = new THREE.Group(); const p = V3(x, 0, z); grp.position.copy(p); grp.rotation.y = hdg; scene.add(grp);
    const B = L * .16, hc = lam(hullCols[Math.floor(R() * hullCols.length)]);
    add(new THREE.BoxGeometry(L, 1.2, B), red, 0, -.7, 0, 0, grp);
    add(new THREE.BoxGeometry(L, 3.2, B), hc, 0, 1.4, 0, 0, grp);
    const bow = add(new THREE.CylinderGeometry(B / 2, B / 2, 4.4, 3), hc, L / 2 + 1.2, .8, 0, 0, grp); bow.scale.set(.6, 1, 1);
    add(new THREE.BoxGeometry(L * .62, .9, B * .74), R() < .5 ? deck : rust, L * .06, 3.4, 0, 0, grp);
    add(new THREE.BoxGeometry(L * .14, 5.5, B * .86), white, -L * .4, 5.6, 0, 0, grp);
    add(new THREE.BoxGeometry(L * .16, .5, B * 1.02), R() < .4 ? blue : white, -L * .4, 8.5, 0, 0, grp);
    add(new THREE.BoxGeometry(1.2, 3, 1.2), R() < .5 ? red : lam(0x222222), -L * .47, 8.5, 0, 0, grp);
    if (R() < .45) { add(new THREE.BoxGeometry(.6, 9, .6), lam(0xd9c24a), L * .1, 7, 0, 0, grp); }
  };
  const ok = (x, z) => z < -1150 || (x > 420 && z < -700);                    // keep off the land / the wharf basin
  let n = 0;
  for (let t = 0; t < 400 && n < 34; t++) {                                     // anchorage clustered in the outer bay
    const a = (100 + R() * 150) * D2R, d = 500 + R() * 1500, x = CX + Math.sin(a) * d, z = CZ + Math.cos(a) * d;
    if (!ok(x, z)) continue; ship(x, z, 55 + R() * 45, (R() < .7 ? .4 : 2.2) + (R() - .5) * .5); n++;          // most swing to the same tide
  }
  // --- small fishing / service boats (blue hulls, white cabins), instanced
  const nb = 70, bh = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 1.4, 2.6), lam(0x2f6fb8), nb), bc = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 1.6, 2), lam(0xf2f2ee), nb);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nb; i++) { let x, z; do { const a = (60 + R() * 220) * D2R, d = 220 + R() * 1400; x = CX + Math.sin(a) * d; z = CZ + Math.cos(a) * d; } while (!ok(x, z) && z > -1000);
    if (!ok(x, z)) { z = -1060 - R() * 200; }
    Q.setFromAxisAngle(Y, R() * 6.28); M.compose(V3(x, -.6, z), Q, S1); bh.setMatrixAt(i, M); M.compose(V3(x, .8, z), Q, S1); bc.setMatrixAt(i, M); }
  scene.add(bh); scene.add(bc);
  // --- fish-farm rafts (lồng bè) dotted over the bay, in clusters
  const nr = 260, rf = new THREE.InstancedMesh(new THREE.BoxGeometry(7, .5, 7), lam(0x7a6a52), nr), rh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 1.6, 2.4), lam(0x4b7fb0), nr);
  for (let i = 0; i < nr; i++) { const cl = Math.floor(i / 20), ca = (90 + (cl * 37) % 200) * D2R, cd = 900 + (cl * 211) % 1500;
    const x = CX + Math.sin(ca) * cd + (R() - .5) * 240, z = Math.min(-1120, CZ + Math.cos(ca) * cd + (R() - .5) * 240);
    Q.setFromAxisAngle(Y, R()); M.compose(V3(x, -1.1, z), Q, S1); rf.setMatrixAt(i, M); M.compose(V3(x + 1.5, -.2, z + 1.5), Q, R() < .5 ? S1 : new THREE.Vector3(0, 0, 0)); rh.setMatrixAt(i, M); }
  scene.add(rf); scene.add(rh);
  // --- yellow channel buoys off the wharf
  for (const [x, z] of [[-120, -1010], [60, -1030], [230, -990], [330, -1080], [-300, -1060]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.2, 2.6, 10), lam(0xf2c218)); b.position.copy(V3(x, .1, z)); scene.add(b);
    const c = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 8), lam(0x222222)); c.position.copy(V3(x, 2, z)); scene.add(c);
  }
}

/* ================= Làm hàng trên cầu cảng (video "Làm hàng Xi Măng", DJI_0418) =================
   Bến 5 vạn: crawler cranes lift jumbo-bag cement slings from the hold onto flatbed semitrailers (green tractors);
   Bến 3 vạn: blue 3-axle dump trucks with tan tarps carrying stone, a wheel loader; light towers, pickups, workers. */
function buildWharfOps() {
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const M = { tire: L(0x1c1d1f), rim: L(0x9a9fa3), chassis: L(0x2a2c2e), green: L(0x2f7a64), greenD: L(0x245e4d), glass: L(0x2b3a44),
    deck: L(0x9aa7b0), bag: L(0xcdb88c), bag2: L(0xbfa676), strap: L(0xf3f1ea), blue: L(0x2f63a8), blueD: L(0x234d85), tarp: L(0xc9b07a),
    orange: L(0xd45a2a), orangeD: L(0xa8431f), yellow: L(0xf0c020), grey: L(0x3e4246), white: L(0xf2f2ef), vest: L(0xff7a1a), skin: L(0xc69373) };
  const G = (x, z, rot) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = rot || 0; scene.add(g); return g; };
  const b = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const wheel = (g, x, z, r = .48) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .4, 12), M.tire); o.rotation.x = Math.PI / 2; o.position.set(x, r, z); g.add(o); };
  const axles = (g, xs, half = 1.05) => { for (const x of xs) { wheel(g, x, half); wheel(g, x, -half); } };
  const R = rng(777);
  // --- tractor + flatbed semitrailer with jumbo-bag cement (local +x = forward)
  const semi = (x, z, rot, loaded = 1) => {
    const g = G(x, z, rot);
    b(g, 2.3, 2.9, 2.5, M.green, 6.6, 2.25, 0); b(g, .1, 1.1, 2.1, M.glass, 7.76, 2.9, 0); b(g, 2.3, .5, 2.5, M.greenD, 6.6, .95, 0);
    b(g, 4, .4, 1.4, M.chassis, 5.6, .8, 0); axles(g, [7, 5, 3.9]);
    b(g, 12.4, .35, 2.5, M.deck, -2.4, 1.45, 0); b(g, 12.4, .55, .06, M.deck, -2.4, 1.9, 1.22); b(g, 12.4, .55, .06, M.deck, -2.4, 1.9, -1.22);
    b(g, 12, .3, 1.2, M.chassis, -2.4, 1.1, 0); axles(g, [-6.3, -7.6, -8.9]); b(g, .5, .9, .2, M.chassis, 3.5, .9, 1);
    const n = Math.round(9 * loaded);
    for (let i = 0; i < n; i++) for (const zz of [-.62, .62]) {
      const h = 1.05 + R() * .15, o = b(g, 1.22, h, 1.15, R() < .5 ? M.bag : M.bag2, 3.1 - i * 1.32, 1.62 + h / 2, zz); o.rotation.y = (R() - .5) * .08;
      if (loaded < .8) { b(g, .06, .25, .9, M.strap, 3.1 - i * 1.32 - .3, 1.62 + h + .1, zz); continue; }
      const h2 = 1 + R() * .12; b(g, 1.18, h2, 1.12, R() < .5 ? M.bag : M.bag2, 3.1 - i * 1.32, 1.62 + h + h2 / 2, zz);       // second tier as in the video
      b(g, .06, .25, .9, M.strap, 3.1 - i * 1.32 - .3, 1.62 + h + h2 + .1, zz); b(g, .06, .25, .9, M.strap, 3.1 - i * 1.32 + .3, 1.62 + h + h2 + .1, zz);
    }
    return g;
  };
  // --- blue 3-axle dump truck with tan tarp over the stone
  const dump = (x, z, rot) => {
    const g = G(x, z, rot);
    b(g, 2.1, 2.6, 2.4, M.blue, 3.4, 2.05, 0); b(g, .1, 1, 2, M.glass, 4.46, 2.6, 0); b(g, 2.1, .5, 2.4, M.blueD, 3.4, .95, 0);
    b(g, 7.6, .4, 1.3, M.chassis, -.2, .85, 0); axles(g, [3.4, -1.6, -2.9]);
    b(g, 5.6, 1.6, 2.45, M.blue, -1.2, 2.0, 0); b(g, .25, 2.2, 2.45, M.blueD, 1.7, 2.3, 0);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 5.5, 14, 1, false, -Math.PI / 2, Math.PI), M.tarp); t.rotation.z = Math.PI / 2; t.scale.set(1, 1, .45); t.position.set(-1.2, 2.8, 0); t.castShadow = true; g.add(t);
    return g;
  };
  // --- crawler crane: red-orange lattice boom, slewing, hook with a 4-bag sling going up and down
  const crawler = (x, z, rot, phase) => {
    const g = G(x, z, rot);
    for (const s of [-1.7, 1.7]) b(g, 6.2, 1.1, .9, M.grey, 0, .55, s);
    b(g, 2.2, .6, 2.6, M.chassis, 0, 1.3, 0);
    const up = new THREE.Group(); up.position.y = 1.6; g.add(up);
    b(up, 4.6, 2.4, 3, M.orange, -.9, 1.2, 0); b(up, 1.6, 2, 1.1, M.orangeD, 1.3, 1.3, 1.1); b(up, .08, 1, .9, M.glass, 2.12, 1.6, 1.1); b(up, 1.4, 1.6, 2.8, M.grey, -3.6, .9, 0);
    const BL = 26, ang = 1.08, boom = new THREE.Group(); boom.position.set(1.2, 2, 0); boom.rotation.z = ang; up.add(boom);
    for (const [yy, zz] of [[.45, .45], [.45, -.45], [-.45, .45], [-.45, -.45]]) b(boom, BL, .12, .12, M.orange, BL / 2, yy, zz).castShadow = false;
    const lat = []; for (let s = 0; s < BL; s += 1.3) { lat.push(s, .45, .45, s + 1.3, -.45, .45, s, .45, -.45, s + 1.3, -.45, -.45, s, -.45, .45, s, -.45, -.45); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lat, 3)); boom.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xc24a22 })));
    const tipX = 1.2 + Math.cos(ang) * BL, tipY = 2 + Math.sin(ang) * BL;
    const pend = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.6, 2.4, 0), new THREE.Vector3(tipX, tipY, 0)]), new THREE.LineBasicMaterial({ color: 0x333333 })); up.add(pend);
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(tipX, tipY, 0), new THREE.Vector3(tipX, 5, 0)]), new THREE.LineBasicMaterial({ color: 0x222222 })); up.add(rope);
    const load = new THREE.Group(); up.add(load); b(load, .5, .5, .4, M.chassis, 0, .9, 0);
    for (const [dx, dz] of [[-.62, -.6], [.62, -.6], [-.62, .6], [.62, .6]]) b(load, 1.2, 1.1, 1.15, M.bag, dx, -.55, dz);
    anim.push(t => { const c = (t * .045 + phase) % 1, sw = Math.sin(c * Math.PI * 2);         // swing between hold and truck, lift and lower
      up.rotation.y = .9 * sw; const yH = 4 + 6 * Math.abs(Math.cos(c * Math.PI * 2)); load.position.set(tipX, yH, 0);
      const p = rope.geometry.attributes.position; p.setXYZ(1, tipX, yH + 1.1, 0); p.needsUpdate = true; });
    return g;
  };
  const lightTower = (x, z) => { const g = G(x, z); b(g, 1.4, 1.2, 1.4, M.orange, 0, .6, 0); b(g, .18, 9, .18, M.grey, 0, 5.2, 0); b(g, 1.8, .2, .3, M.grey, 0, 9.6, 0);
    for (const dx of [-.6, .6]) for (const dy of [9.9, 9.3]) b(g, .5, .45, .25, M.white, dx, dy, .2); };
  const loader = (x, z, rot) => { const g = G(x, z, rot); b(g, 4, 1.3, 2.2, M.yellow, 0, 1.4, 0); b(g, 1.5, 1.7, 1.8, M.yellow, -.6, 2.9, 0); b(g, .08, 1.2, 1.6, M.glass, .17, 3, 0);
    b(g, .5, 1.2, 2.6, M.grey, 3.1, .8, 0); for (const xx of [1.3, -1.3]) { wheel(g, xx, 1.2, .8); wheel(g, xx, -1.2, .8); } };
  const pickup = (x, z, rot) => { const g = G(x, z, rot); b(g, 5.2, .9, 1.9, M.grey, 0, .95, 0); b(g, 2.4, .8, 1.8, M.grey, .5, 1.8, 0); b(g, 2.3, .6, 1.85, M.glass, .5, 1.85, 0); for (const xx of [1.7, -1.6]) { wheel(g, xx, .85, .4); wheel(g, xx, -.85, .4); } };
  let wk = 1; const worker = (x, z) => { placeWorker(x, z, R() * 6, [2, 0, 3][wk % 3], wk++); };   // (v169) full crew model (t3d-main placeWorker)
  const workerOld = (x, z) => { const g = G(x, z, R() * 6); b(g, .45, .7, .3, M.vest, 0, 1.15, 0); b(g, .4, .8, .25, M.chassis, 0, .4, 0);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), M.skin); h.position.y = 1.65; g.add(h); const hat = new THREE.Mesh(new THREE.SphereGeometry(.19, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), M.yellow); hat.position.y = 1.72; g.add(hat); };
  // Bến 5 vạn, south side (ship alongside): cement off the hold onto flatbeds
  crawler(38, -941, Math.PI / 2, 0); crawler(112, -941, Math.PI / 2, .45);
  semi(40, -929.5, 0, 1); semi(68, -929.5, 0, .55); semi(116, -929.5, Math.PI, .8);
  semi(146, -916, Math.PI, 1);                                                    // a loaded one moving off
  lightTower(54, -937); lightTower(128, -937); lightTower(-40, -941);
  for (const [x, z] of [[36, -925.5], [44, -933], [70, -925], [108, -925.5], [118, -933.5], [52, -941], [100, -941]]) worker(x, z);
  // Bến 3 vạn: stone in blue dump trucks
  const H = Math.PI / 2;                                                           // site heading east
  placeVeh(VEH.sinoDump, -204, -926, H); placeVeh(VEH.fotonDump, -177, -926, H);
  placeVeh(VEH.loader, -230, -931, H + .5); placeVeh(VEH.excavator, -238, -938, .3);
  { const pile = new THREE.Mesh(new THREE.ConeGeometry(7, 4.5, 24), L(0x8e9398)); pile.scale.z = .7; pile.position.copy(V3(-244, 2.25, -929)); pile.castShadow = pile.receiveShadow = true; scene.add(pile); }   // crushed stone heap
  placeVeh(VEH.tanker, 150, -941, -H);                                             // bulk cement tanker waiting at Bến 5 vạn
  for (const [x, z] of [[-196, -931], [-165, -934]]) worker(x, z);
}

/* ================= Cổng cảng, mặt đi ra (ảnh): catwalk + railing, stair, green lane signs and a gantry over the side lanes
   + TRẠM RỬA XE TỰ ĐỘNG ~100 m inside, against the east fence (right-hand side when driving out) ================= */
function buildGateExitAndWash() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.copy(V3(x, y, z)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const bx = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? lam(c) : c, x, y, z);
  const plane = (w, h, t, x, y, z, ry, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(0xffffff, Object.assign({ map: t, side: THREE.DoubleSide }, o))); m.position.copy(V3(x, y, z)); m.rotation.y = ry; m.castShadow = false; scene.add(m); return m; };
  const greenSign = (txt, wpx = 512) => canvasTex(wpx, 110, (g, w, h) => { g.fillStyle = "#0f7a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff"; g.font = `700 54px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 3, w - 40); });
  const blueM = new THREE.MeshPhongMaterial({ color: 0x2456a6, specular: 0x334466, shininess: 40 }), rail = lam(0xd8dde0), steel = lam(0x9aa4ab);
  // --- catwalk along the exit face of the canopy, with railing
  const cz = -5.0, cy = 4.7, x0 = -13.2, x1 = 9.2;
  bx(x1 - x0, .18, 1.2, steel, (x0 + x1) / 2, cy, cz);
  for (let x = x0 + .1; x <= x1; x += 1.2) bx(.06, 1.05, .06, rail, x, cy + .6, cz - .55).castShadow = false;
  for (const y of [cy + .6, cy + 1.1]) bx(x1 - x0, .06, .06, rail, (x0 + x1) / 2, y, cz - .55).castShadow = false;
  for (const x of [-7.4, -1, 1, 7.4]) bx(.12, .12, 1.4, blueM, x, cy - .1, cz + .2);                   // brackets to the columns
  // --- lane signs: "LÀN HỖN HỢP" on the catwalk over the east lane; gantry to the east with "LÀN TỰ ĐỘNG" + "LÀN XE MÁY"
  bx(3.4, 1.0, .1, 0x0f7a4a, 5.2, cy + 1.75, cz - .62); plane(3.3, .95, greenSign("LÀN HỖN HỢP"), 5.2, cy + 1.75, cz - .68, 0);
  // side lanes with no barrier for people on foot and motorbikes: west footpath beside the guardhouse, east LÀN XE MÁY
  { const t = greenSign("LỐI ĐI BỘ · XE MÁY", 640);
    for (const [x, z] of []) {   /* (v135, ledat) "LỐI ĐI BỘ · XE MÁY" boards removed */ bx(.12, 2.6, .12, 0x9aa4ab, x, 1.3, z); plane(2.2, .42, t, x, 2.45, z + .08, Math.PI); plane(2.2, .42, t, x, 2.45, z - .08, 0); } }
  const gx2 = 18.3;                                                    // lanes now inside the widened east fence (x 18.6)
  for (const y of [cy + .9, cy + 2.4]) bx(gx2 - x1, .14, .14, steel, (x1 + gx2) / 2, y, cz);
  { const pts = []; for (let x = x1; x < gx2; x += 1.5) pts.push(V3(x, cy + .9, cz), V3(x + .75, cy + 2.4, cz), V3(x + .75, cy + 2.4, cz), V3(x + 1.5, cy + .9, cz));
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8a949b }))); }
  bx(.35, cy + 2.6, .35, steel, gx2, (cy + 2.6) / 2, cz);
  for (const [t, x] of [["LÀN TỰ ĐỘNG", 11.6], ["LÀN XE MÁY", 16.1]]) { bx(3.9, 1.05, .1, 0x0f7a4a, x, cy + 1.65, cz - .12); plane(3.8, 1.0, greenSign(t), x, cy + 1.65, cz - .18, 0); }
  // paved side lanes between the gate and the fence, dashed divider, one barrier per lane
  { const lane = new THREE.Mesh(new THREE.PlaneGeometry(18.4 - 9.0, 24), lam(0x9a9d9c)); lane.rotation.x = -Math.PI / 2; lane.position.copy(V3(13.7, .025, -4)); lane.receiveShadow = true; scene.add(lane);
    for (let z = -15; z < 7; z += 3) bx(.14, .02, 1.6, 0xf2f2f2, 13.85, .04, z).castShadow = false;
    const armT = canvasTex(128, 16, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#d8322b"; g.fillRect(k * 16, 0, 16, h); } });
    for (const [xa, xb] of [[9.6, 13.4]]) { bx(.4, 1.0, .4, 0xf0c020, xb, .5, -4.6); const a = bx(xb - xa, .1, .1, lam(0xffffff, { map: armT }), (xa + xb) / 2, 1.0, -4.6); a.castShadow = false; } }
  // --- TRẠM RỬA XE TỰ ĐỘNG: concrete wash bay x 8..13 (fence at x ~14), z -110..-90; trucks drive through northbound (out)
  const X0 = 9.2, X1 = 14.4, Z0 = -110, Z1 = -90, XC = (X0 + X1) / 2, ZC = (Z0 + Z1) / 2;
  bx(X1 - X0, .14, Z1 - Z0, 0xbfc2c0, XC, .07, ZC).castShadow = false;                                    // concrete pad
  { const ap = new THREE.Mesh(new THREE.PlaneGeometry(X0 - 6.2, Z1 - Z0 + 14), lam(0x9a9d9c)); ap.rotation.x = -Math.PI / 2; ap.position.copy(V3((X0 + 6.2) / 2, .02, ZC)); ap.receiveShadow = true; scene.add(ap); }   // apron from the road
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(9, Z1 - Z0 + 6), new THREE.MeshPhongMaterial({ color: 0x4a4e50, transparent: true, opacity: .45, shininess: 90, specular: 0x9aa4aa, depthWrite: false }));
  wet.rotation.x = -Math.PI / 2; wet.position.copy(V3(XC - 2.5, .16, ZC)); scene.add(wet);                   // wet, muddy run-off onto the road
  bx(5.2, .06, 3.6, 0x2c5a3c, XC, .16, ZC).castShadow = false; bx(5.2, .07, .5, 0xe2bd2a, XC, .17, ZC - 2);    // wash grate
  const panelM = lam(0x2f6b45), panelD = lam(0x26583a);
  for (const x of [X0 - .35, X1 + .35]) {                                                                  // the two green spray cabinets
    bx(.5, 3.9, 3.0, panelM, x, 1.95, ZC); for (let k = -1; k <= 1; k++) bx(.52, 3.7, .06, panelD, x, 1.95, ZC + k * .9).castShadow = false;
    bx(.9, .5, 3.4, lam(0xd8322b), x, .25, ZC); for (const d of [-1.2, 0, 1.2]) bx(.92, .5, .5, 0xf0c020, x, .25, ZC + d).castShadow = false;
    // (v132) spray frame on the bay side: two vertical manifolds and three spray bars with nozzles (ảnh)
    const xi = x + (x < XC ? .38 : -.38), sm = lam(0x3f6f52);
    for (const dz of [-.9, .9]) { const p = mesh(new THREE.CylinderGeometry(.07, .07, 3.4, 8), sm, xi, 1.9, ZC + dz); }
    for (const y of [1.2, 2.1, 3.0]) { const p = mesh(new THREE.CylinderGeometry(.05, .05, 2.2, 8), sm, xi, y, ZC); p.rotation.x = Math.PI / 2;
      for (let k = -3; k <= 3; k++) bx(.08, .05, .05, 0x9aa4ab, xi + (x < XC ? .06 : -.06), y, ZC + k * .3).castShadow = false; }
    for (const y of [.55]) { const p = mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 8), sm, xi, y, ZC); p.rotation.x = Math.PI / 2; }
  }
  bx(4.6, .02, 6, 0x2f5a44, XC, .175, ZC + 4.5).castShadow = false; bx(1.2, .03, .45, 0xe2bd2a, XC + .6, .18, ZC + 6.6).castShadow = false;   // green rubber mat with a yellow plate at the exit
  const plateT = canvasTex(256, 200, (g, w, h) => { g.fillStyle = "#f2c94c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d3f8a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#1d3f8a"; g.textAlign = "center";
    g.font = `600 15px ${F}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", w / 2, 34); g.font = `800 26px ${F}`; g.fillText("CÔNG TRÌNH", w / 2, 72); g.font = `600 15px ${F}`; g.fillText("Chào mừng 35 năm thành lập", w / 2, 100); g.fillText("Cảng Cam Ranh", w / 2, 120); g.font = `800 22px ${F}`; g.fillText("TRẠM RỬA XE TỰ ĐỘNG", w / 2, 165); });
  plane(1.1, .86, plateT, X0 - .62, 2.6, ZC, -Math.PI / 2);
  // (v132, ảnh trạm rửa xe) pump set on its own concrete plinth beside the bay: blue motor + pump on a blue skid under a curved corrugated hood,
  // grey control cabinet with red/yellow/green lamps, pressure gauge, green main pipe rising in an arch then running on stands to the spray frames
  const PUMP0 = scene.children.length;   // (v134, ledat) the pump set stands at the north end, opposite the rules sign: built at the south end, then mirrored about ZC
  { const PX = 16.6, PZ = Z0 - 1.5, pipeM = lam(0x3f6f52), skidM = lam(0x2456a6), greyM = lam(0xb9bfc2);
    const tube = (pts, r, m) => { for (let k = 0; k < pts.length - 1; k++) { const a = V3(...pts[k]), b = V3(...pts[k + 1]), d = b.clone().sub(a), L = d.length(); if (L < .01) continue;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m); p.position.copy(a).add(b).multiplyScalar(.5); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); p.castShadow = true; scene.add(p);
        if (k > 0) { const j = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 10, 8), m); j.position.copy(a); scene.add(j); } } };
    bx(4.2, .32, 7.2, 0xc9c6bd, PX + .2, .16, PZ + 1.2).castShadow = false;                                   // plinth
    bx(1.4, .04, 1.0, 0xb3b0a6, PX + .9, .34, PZ + 4.0).castShadow = false;                                   // manhole slab
    // (v216, ledat) more detailed pump station: two-door control cabinet with instruments, base frame, ribbed motor, coupling, end-suction pump, valves and gauges
    const steel = lam(0x8f979b), dark = lam(0x2a2c2e), flM = lam(0x35604a);
    const cylZ = (r, len, m, x, y, z, seg = 16) => { const c = mesh(new THREE.CylinderGeometry(r, r, len, seg), m, x, y, z); c.rotation.x = Math.PI / 2; return c; };
    const cylX = (r, len, m, x, y, z, seg = 16) => { const c = mesh(new THREE.CylinderGeometry(r, r, len, seg), m, x, y, z); c.rotation.z = Math.PI / 2; return c; };
    const bolt = (x, y, z) => mesh(new THREE.CylinderGeometry(.018, .018, .05, 6), steel, x, y, z);
    // --- control cabinet (tủ điều khiển) on its own footing, rain hood, two doors
    const CX = PX + 1.5, CZ = PZ - 1.75, CY = .47, CH = 1.8, FZ = CZ + .3;
    const CAB0 = scene.children.length;   // (v220, ledat) the cabinet is built facing the pump, then turned so its doors face the road (front of the station)
    bx(1.5, .15, .8, 0xbdb9ae, CX, .395, CZ).castShadow = false;
    bx(1.3, CH, .6, greyM, CX, CY + CH / 2, CZ); bx(1.46, .06, .82, 0xa9afb2, CX, CY + CH + .05, CZ + .06); bx(1.46, .04, .04, 0x9aa1a5, CX, CY + CH + .01, CZ + .46, false);
    for (const s of [-1, 1]) bx(.08, .1, .55, 0x6f777b, CX + s * .55, CY + .03, CZ, false);   // plinth channels
    const panT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#c6cbce"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa1a5"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#1d3f8a"; g.fillRect(24, 22, w - 48, 44); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `800 19px ${F}`; g.fillText("TỦ ĐIỀU KHIỂN", w / 2, 41); g.font = `600 14px ${F}`; g.fillText("TRẠM BƠM RỬA XE", w / 2, 59);
      for (const [x, t] of [[78, "V"], [178, "A"]]) { g.fillStyle = "#1b1b1b"; g.fillRect(x - 38, 90, 76, 76); g.fillStyle = "#f4f4ee"; g.fillRect(x - 32, 96, 64, 64); g.strokeStyle = "#222"; g.lineWidth = 2; g.beginPath(); g.arc(x, 150, 40, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
        g.strokeStyle = "#d8322b"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 150); g.lineTo(x + (t === "V" ? 18 : -10), 116); g.stroke(); g.fillStyle = "#222"; g.font = `700 14px ${F}`; g.fillText(t, x, 172 - 20); }
      g.fillStyle = "#1a1a1a"; g.fillRect(48, 196, 160, 92); g.fillStyle = "#0d2c1a"; g.fillRect(58, 206, 140, 50); g.fillStyle = "#3dff7a"; g.font = `700 26px monospace`; g.fillText("45.0Hz", w / 2, 242); g.fillStyle = "#8a8f93"; for (let k = 0; k < 4; k++) g.fillRect(62 + k * 36, 264, 26, 14);   // inverter keypad
      g.fillStyle = "#333"; g.font = `700 12px ${F}`; g.fillText("BIẾN TẦN", w / 2, 304);
      [["#2fbf4a", "CHẠY"], ["#f0c020", "QUÁ TẢI"], ["#d8322b", "DỪNG"]].forEach(([c, t], k) => { const x = 58 + k * 70; g.fillStyle = "#222"; g.beginPath(); g.arc(x, 336, 17, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, 336, 12, 0, 7); g.fill(); g.fillStyle = "#222"; g.font = `700 11px ${F}`; g.fillText(t, x, 368); });
      g.fillStyle = "#222"; g.beginPath(); g.arc(70, 410, 20, 0, 7); g.fill(); g.fillStyle = "#c9ced2"; g.fillRect(66, 392, 8, 36); g.font = `700 11px ${F}`; g.fillText("TAY  0  TỰ ĐỘNG", 128, 450);
      g.fillStyle = "#2fbf4a"; g.beginPath(); g.arc(150, 410, 15, 0, 7); g.fill(); g.fillStyle = "#d8322b"; g.beginPath(); g.arc(196, 410, 15, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.fillRect(28, 470, w - 56, 26); g.fillStyle = "#d8322b"; g.font = `700 12px ${F}`; g.fillText("CHỈ NGƯỜI CÓ NHIỆM VỤ ĐƯỢC VẬN HÀNH", w / 2, 488); });
    const warnT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#c6cbce"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa1a5"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#f2c94c"; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2 + 70, 160); g.lineTo(w / 2 - 70, 160); g.closePath(); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 7; g.stroke();
      g.fillStyle = "#1a1a1a"; g.beginPath(); g.moveTo(w / 2 + 8, 70); g.lineTo(w / 2 - 14, 112); g.lineTo(w / 2 + 2, 112); g.lineTo(w / 2 - 10, 145); g.lineTo(w / 2 + 16, 102); g.lineTo(w / 2, 102); g.closePath(); g.fill();
      g.fillStyle = "#d8322b"; g.textAlign = "center"; g.font = `800 22px ${F}`; g.fillText("NGUY HIỂM", w / 2, 196); g.font = `700 15px ${F}`; g.fillText("ĐIỆN ÁP CAO", w / 2, 218);
      g.fillStyle = "#9aa1a5"; for (let y = 300; y < 440; y += 14) g.fillRect(50, y, w - 100, 6);   // louvres
      g.fillStyle = "#fff"; g.fillRect(40, 250, w - 80, 30); g.fillStyle = "#1d3f8a"; g.font = `700 13px ${F}`; g.fillText("380V – 3 PHA – 15 kW", w / 2, 270); });
    for (const [s, T] of [[-1, panT], [1, warnT]]) { bx(.63, CH - .1, .03, 0xc3c8cb, CX + s * .325, CY + CH / 2, FZ + .015, false); plane(.6, CH - .16, T, CX + s * .325, CY + CH / 2, FZ + .032, 0);
      bx(.035, .2, .05, dark, CX + s * .03, CY + CH / 2 + .05, FZ + .05, false); for (const y of [CY + .3, CY + CH - .3]) bx(.03, .12, .04, 0x6f777b, CX + s * .64, y, FZ + .02, false); }   // handles, hinges
    // emergency stop mushroom on a yellow collar, and three lamp lenses standing proud of the left door
    { const ex = CX - .325, ey = CY + CH / 2 - .45; cylZ(.07, .02, lam(0xf2d230), ex + .13, ey + .62, FZ + .045); const mb = cylZ(.045, .06, new THREE.MeshLambertMaterial({ color: 0xd8322b }), ex + .13, ey + .62, FZ + .08);
      [0x2fbf4a, 0xf0c020, 0xd8322b].forEach((c, k) => cylZ(.022, .03, new THREE.MeshBasicMaterial({ color: c }), ex - .16 + k * .165, ey + .32, FZ + .06, 10)); }
    // cable gland plate, earth rod with green/yellow lead, conduit to the motor terminal box (under the plinth surface edge)
    bx(.9, .05, .35, 0x6f777b, CX, CY - .02, CZ + .05, false); mesh(new THREE.CylinderGeometry(.015, .015, .5, 6), lam(0xb87333), CX + .75, .55, CZ + .45);
    tube([[CX + .55, CY + .1, CZ + .3], [CX + .75, .38, CZ + .45]], .012, lam(0x7fbf3a));
    { const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), c = V3(CX, 0, CZ);
      for (const o of scene.children.slice(CAB0)) { o.position.sub(c).applyQuaternion(q).add(c); o.quaternion.premultiply(q); } }
    tube([[CX - .35, CY + .05, CZ + .1], [CX - .35, .36, CZ + .5], [CX - .35, .36, PZ - .1], [PX + .5, .36, PZ - .1], [PX + .42, 1.05, PZ - .1]], .03, lam(0xe8642a));
    tube([[CX - .2, CY + .05, CZ + .1], [CX - .2, .37, CZ + .55], [CX - .2, .37, PZ + 1.8], [PX + .55, .37, PZ + 1.8], [PX + .55, 1.62, PZ + 1.8]], .012, lam(0x1a1a1a));   // signal cable to the pressure switch
    // --- base frame (khung bệ thép) with anchor bolts
    for (const s of [-1, 1]) { bx(.08, .16, 2.3, skidM, PX + s * .42, .4, PZ + .45); for (const z of [PZ - .6, PZ + .45, PZ + 1.5]) bolt(PX + s * .42, .5, z); }
    for (const z of [PZ - .65, PZ + .3, PZ + 1.55]) bx(.84, .12, .08, skidM, PX, .4, z);
    bx(.92, .02, 2.36, 0x1d3f7a, PX, .48, PZ + .45, false);
    // --- motor: ribbed frame, feet, fan cowl with grille, terminal box, nameplate
    const MY = .9, MZ = PZ - .12; cylZ(.27, .78, skidM, PX, MY, MZ, 20);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; if (Math.sin(a) < -.6) continue; const f = bx(.03, .07, .7, skidM, PX + Math.cos(a) * .29, MY + Math.sin(a) * .29, MZ, false); f.rotation.z = a + Math.PI / 2; }
    for (const s of [-1, 1]) bx(.12, .38, .55, skidM, PX + s * .2, .67, MZ);
    cylZ(.28, .2, lam(0x1d3f7a), PX, MY, MZ - .5, 20); { const gr = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#1d3f7a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#0b1a33"; g.lineWidth = 3; for (let r = 6; r < 32; r += 6) { g.beginPath(); g.arc(32, 32, r, 0, 7); g.stroke(); } });
      const d = new THREE.Mesh(new THREE.CircleGeometry(.26, 20), lam(0xffffff, { map: gr })); d.position.copy(V3(PX, MY, MZ - .61)); d.rotation.y = Math.PI; scene.add(d); }
    cylZ(.24, .04, skidM, PX, MY, MZ + .41, 20);   // drive-end shield
    bx(.2, .2, .24, skidM, PX + .36, MY + .14, MZ); bx(.04, .06, .06, dark, PX + .47, MY + .14, MZ, false);   // terminal box + cable gland
    { const nT = canvasTex(64, 40, (g, w, h) => { g.fillStyle = "#dfe3e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#333"; for (let y = 8; y < h; y += 7) g.fillRect(6, y, w - 12 - (y % 3) * 4, 2); });
      plane(.2, .12, nT, PX + .3, MY - .05, MZ - .15, Math.PI / 2); }
    bx(.05, .1, .05, 0xc9ced2, PX, MY + .32, MZ, false);   // lifting eye
    // --- shaft, coupling guard (orange), bearing bracket, end-suction volute pump, foot
    cylZ(.035, .3, steel, PX, MY, MZ + .55, 10);
    { const cg = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .28, 14, 1, false, 0, Math.PI), lam(0xe8642a, { side: THREE.DoubleSide })); cg.rotation.x = Math.PI / 2; cg.rotation.y = Math.PI / 2; cg.position.copy(V3(PX, MY, MZ + .58)); cg.castShadow = true; scene.add(cg); }
    bx(.36, .04, .3, 0xe8642a, PX, MY - .17, MZ + .58);
    cylZ(.13, .28, lam(0x5a6670), PX, MY, MZ + .86, 14); bx(.3, .42, .14, lam(0x5a6670), PX, .69, MZ + .86);
    const VZ = MZ + 1.1; cylZ(.32, .22, lam(0x2f6fbf), PX, MY, VZ, 22); cylZ(.25, .26, lam(0x2659a0), PX + .05, MY + .03, VZ, 18);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; bolt(PX + Math.cos(a) * .3, MY + Math.sin(a) * .3, VZ + .12).rotation.x = Math.PI / 2; }
    bx(.36, .36, .16, lam(0x2f6fbf), PX, .66, VZ);
    // suction: axial nozzle, flange, Y-strainer, reducer, down into the sump
    const SZ = VZ + .2; cylZ(.1, .25, lam(0x2f6fbf), PX, MY, SZ + .1); cylZ(.15, .04, flM, PX, MY, SZ + .23);
    tube([[PX, MY, SZ + .25], [PX, MY, SZ + .75]], .11, lam(0x2f3a44)); cylZ(.15, .04, flM, PX, MY, SZ + .5);
    { const y = mesh(new THREE.CylinderGeometry(.07, .07, .32, 10), lam(0x2f3a44), PX, MY - .14, SZ + .62); y.rotation.x = -.7; }   // Y-strainer leg
    tube([[PX, MY, SZ + .75], [PX, -.2, SZ + .75]], .11, lam(0x2f3a44)); cylZ(.16, .05, flM, PX, .37, SZ + .75).rotation.x = 0;
    // discharge: vertical nozzle, flange, gauge tee with pressure gauge, then a header over to the main riser with a check valve and a gate valve
    const DY = 1.55, HX = PX + .75; tube([[PX, MY + .3, VZ], [PX, DY, VZ], [HX, DY, VZ], [HX, DY, PZ + 2.0], [PX + 1.3 - .1, DY, PZ + 2.0]], .085, pipeM);
    for (const [x, y, z, ax] of [[PX, MY + .33, VZ, "y"], [PX, DY - .2, VZ, "y"], [HX, DY, VZ + .35, "z"], [HX, DY, PZ + 1.0, "z"], [HX, DY, PZ + 1.55, "z"], [PX + 1.05, DY, PZ + 2.0, "x"]]) {
      const f = mesh(new THREE.CylinderGeometry(.13, .13, .04, 16), flM, x, y, z); if (ax === "z") f.rotation.x = Math.PI / 2; if (ax === "x") f.rotation.z = Math.PI / 2;
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, b = bolt(ax === "x" ? x : x + Math.cos(a) * .1, ax === "y" ? y : y + Math.sin(a) * .1, ax === "z" ? z : (ax === "x" ? z + Math.cos(a) * .1 : z + Math.sin(a) * .1)); if (ax === "z") b.rotation.x = Math.PI / 2; if (ax === "x") b.rotation.z = Math.PI / 2; } }
    { const cv = bx(.24, .24, .32, lam(0x3a3e42), HX, DY, PZ + .8); bx(.12, .06, .16, lam(0x3a3e42), HX, DY + .14, PZ + .8, false); }   // check valve (van một chiều)
    { const gv = bx(.22, .3, .22, lam(0x3a3e42), HX, DY, PZ + 1.28); mesh(new THREE.CylinderGeometry(.03, .03, .4, 8), steel, HX, DY + .35, PZ + 1.28);
      const hw = new THREE.Mesh(new THREE.TorusGeometry(.14, .018, 6, 18), lam(0xd8322b)); hw.position.copy(V3(HX, DY + .55, PZ + 1.28)); hw.rotation.x = Math.PI / 2; scene.add(hw);
      for (let k = 0; k < 3; k++) { const sp = bx(.28, .015, .015, 0xd8322b, HX, DY + .55, PZ + 1.28, false); sp.rotation.y = k * Math.PI / 3; } }   // gate valve with red handwheel
    { tube([[PX, DY, VZ], [PX, DY + .28, VZ]], .02, steel); const gT = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#f6f6f2"; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 24, Math.PI * .8, Math.PI * 2.2); g.stroke();
        g.fillStyle = "#d8322b"; g.fillRect(32, 30, 18, 3); g.fillStyle = "#222"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("bar", 32, 50); });
      const gb = cylX(.085, .05, lam(0x9aa4ab), PX, DY + .38, VZ); const gf = new THREE.Mesh(new THREE.CircleGeometry(.075, 18), lam(0xffffff, { map: gT })); gf.position.copy(V3(PX + .027, DY + .38, VZ)); gf.rotation.y = Math.PI / 2; scene.add(gf); }
    bx(.1, .14, .08, lam(0x3a6fbf), PX + .55, 1.69, PZ + 1.8);   // pressure switch on the header
    for (const z of [PZ + .5, PZ + 1.75]) { bx(.06, DY - .33, .06, steel, HX, (DY + .33) / 2 - .05, z); bx(.24, .04, .1, steel, HX, DY - .1, z); }   // pipe supports
    // drain valve + short hose at the volute bottom, puddle under it
    cylZ(.025, .14, steel, PX, MY - .3, VZ + .05); { const pd = new THREE.Mesh(new THREE.CircleGeometry(.4, 16), new THREE.MeshPhongMaterial({ color: 0x5b6366, transparent: true, opacity: .45, shininess: 80, depthWrite: false })); pd.rotation.x = -Math.PI / 2; pd.position.copy(V3(PX + .2, .325, VZ + .2)); scene.add(pd); }
    // curved corrugated hood on two green hoops
    { const hoodT = canvasTex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8) % 2 ? "#8fa79a" : "#6f8a7c"; g.fillRect(x, 0, 8, h); } }, [1, 1]);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 2.2, 22, 1, true, Math.PI * .4, Math.PI * 1.2), new THREE.MeshLambertMaterial({ map: hoodT, side: THREE.DoubleSide }));
      hood.rotation.x = Math.PI / 2; hood.position.copy(V3(PX, .45, PZ + .2)); hood.castShadow = true; scene.add(hood);
      for (const dz of [-.9, 1.0]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(.98, .03, 6, 20, Math.PI), pipeM); hp.position.copy(V3(PX, .35, PZ + .2 + dz)); scene.add(hp); } }
    // suction pipe down into the sump, gauge on a stand pipe, discharge rising into an arch then along the bay on stands
    // (v135, ảnh) main pipe: riser out of the pit behind the pump by the wall, over the top, an S-bend down, then a straight run on short stands to the spray frame
    { const RX = PX + 1.3, r = .11, run = [[RX, -.2, PZ + 2.0], [RX, 2.0, PZ + 2.0], [RX, 2.22, PZ + 2.1], [RX, 2.3, PZ + 2.3], [RX, 2.3, PZ + 3.5], [RX, 2.22, PZ + 3.75], [RX, 1.9, PZ + 4.0], [RX, 1.3, PZ + 4.2], [RX, 1.02, PZ + 4.45], [RX, .95, PZ + 4.8], [RX, .95, ZC - 2.6], [RX - .3, .95, ZC - 2.6], [X1 + 1.0, .95, ZC - 2.6], [X1 + .85, .95, ZC - 2.45], [X1 + .85, .8, ZC - 2.3], [X1 + .85, -.4, ZC - 2.3]];   // (v220, ledat) the end turns down into the slab (buried line to the spray frames)
      tube(run, r, pipeM);
      { const cx = X1 + .85, cz = ZC - 2.3; mesh(new THREE.CylinderGeometry(.2, .22, .07, 18), lam(0xa9a69c), cx, .335, cz); const f = mesh(new THREE.CylinderGeometry(.16, .16, .04, 16), lam(0x35604a), cx, .5, cz);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; mesh(new THREE.CylinderGeometry(.018, .018, .06, 6), lam(0x8f979b), cx + Math.cos(a) * .125, .5, cz + Math.sin(a) * .125); } }   // concrete collar + flange where the pipe goes into the slab
      for (const z of [PZ + 5.6, ZC - 4.6, ZC - 3.2]) { bx(.08, .82, .08, 0x3f6f52, RX, .41, z); bx(.34, .05, .16, 0x3f6f52, RX, .83, z); }   // short stands with saddles
      bx(.12, 2.2, .12, 0x3f6f52, RX, 1.1, PZ + 2.9); bx(.36, .05, .2, 0x3f6f52, RX, 2.17, PZ + 2.9);                                  // tall post under the top run
      for (const z of [PZ + 5.2, ZC - 3.9]) { const fl = mesh(new THREE.CylinderGeometry(.19, .19, .06, 16), pipeM, RX, .95, z); fl.rotation.x = Math.PI / 2; }
      for (const z of [PZ + 3.0, PZ + 6.4, ZC - 3.5]) { const cl = mesh(new THREE.CylinderGeometry(r + .012, r + .012, .04, 14), lam(0xe8ecee), RX, z < PZ + 4 ? 2.3 : .95, z); cl.rotation.x = Math.PI / 2; cl.castShadow = false; }   // white strap bands
      tube([[RX, 2.38, PZ + 2.25], [RX, 3.0, PZ + 2.25]], .025, lam(0xc9ced2));
      { const g = mesh(new THREE.CylinderGeometry(.13, .13, .05, 16), lam(0xe8ecee), RX, 3.1, PZ + 2.25); g.rotation.x = Math.PI / 2; }
      mesh(new THREE.CylinderGeometry(.05, .05, .18, 8), lam(0xb9bfc2), RX, 2.48, PZ + 2.9);                                         // small valve on the top run
      }                    // orange flexible conduit
    // yellow / black caution tape round the pump plinth on short stakes
    { const tapeT = canvasTex(128, 16, (g, w, h) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#1a1a1a" : "#f2d230"; g.beginPath(); g.moveTo(k * 8, 0); g.lineTo(k * 8 + 8, 0); g.lineTo(k * 8, h); g.lineTo(k * 8 - 8, h); g.fill(); } }, [4, 1]);
      const tm = new THREE.MeshBasicMaterial({ map: tapeT, side: THREE.DoubleSide }), C = [[PX - 1.9, PZ - 2.6], [PX - 1.9, PZ + 2.6], [PX + .6, PZ - 2.6]];
      for (const [x, z] of C) bx(.04, .9, .04, 0x8a6b3c, x, .45, z);
      for (const [a, b] of [[C[0], C[1]], [C[0], C[2]]]) { const A = V3(a[0], .78, a[1]), B = V3(b[0], .72, b[1]), L = A.distanceTo(B), t = new THREE.Mesh(new THREE.PlaneGeometry(L, .07), tm); t.position.copy(A).add(B).multiplyScalar(.5); t.rotation.y = Math.atan2(-(B.z - A.z), B.x - A.x); scene.add(t); } }
    // a spade leaning on the cabinet
    { const h = bx(.04, 1.4, .04, 0x9a7a4a, PX + 1.5, .95, PZ - 2.66); h.rotation.x = -.25; bx(.22, .28, .02, 0x6a6e70, PX + 1.5, .44, PZ - 2.85).castShadow = false; }   // (v220) beside the cabinet, clear of its doors
  }
  for (const o of scene.children.slice(PUMP0)) { o.position.z = -2 * ZC - o.position.z; o.quaternion.x = -o.quaternion.x; o.quaternion.y = -o.quaternion.y; }
  bx(18.5 - (X1 + .6), .3, 13, 0xc9c6bd, (X1 + .6 + 18.5) / 2, .15, Z1 - 3.5).castShadow = false;   // concrete strip along the wall from the pump to the spray frames
  // red/yellow striped guard rails along the road edge of the pad, posts
  const strT = canvasTex(128, 16, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f0c020" : "#d8322b"; g.fillRect(k * 16, 0, 16, h); } }, [6, 1]);
  const strM = lam(0xffffff, { map: strT });
  for (const [za, zb] of [[Z0 + .5, ZC - 2], [ZC + 2, Z1 - .5]]) { const r = mesh(new THREE.CylinderGeometry(.05, .05, zb - za, 8), strM, X0 - .25, 1.0, (za + zb) / 2); r.rotation.x = Math.PI / 2;
    for (const z of [za, zb]) { mesh(new THREE.CylinderGeometry(.06, .06, 1.1, 8), strM, X0 - .25, .55, z); } }
  // yellow sensor posts at the entry, traffic light at the exit
  for (const z of [Z0 + 1, Z1 - 1]) for (const x of [X0 + .2, X1 - .2]) { bx(.1, 1.0, .1, 0xf0c020, x, .5, z); bx(.35, .18, .25, 0xd9a91c, x, 1.05, z); }
  // (ảnh trạm rửa xe) raised concrete slab between the bay and the east wall; yellow signal post at the bay's right edge, rules sign on the slab facing incoming trucks
  bx(18.5 - (X1 + .6), .3, 13, 0xc9c6bd, (X1 + .6 + 18.5) / 2, .15, Z0 + 3.5).castShadow = false;
  bx(.14, 3.6, .14, 0xf0c020, X1 + .9, 1.8, Z0 - 1.6); bx(.35, 1.0, .3, 0x222222, X1 + .9, 3.8, Z0 - 1.6);          // signal at the entry (mặt vào)
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0x2dff6a })); lamp.position.copy(V3(X1 + .9, 3.55, Z0 - 1.76)); scene.add(lamp);
  // big rules sign "TRẠM RỬA GẦM VÀ LỐP XE Ô TÔ TẢI" (faces trucks driving out, i.e. south) and the Yamaguchi sign
  const rulesT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d3f8a"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = "#1d3f8a"; g.fillRect(10, 10, w - 20, 110); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `600 26px ${F}`; g.fillText("CẢNG CAM RANH", w / 2, 44); g.font = `800 44px ${F}`; g.fillText("TRẠM RỬA GẦM VÀ LỐP XE Ô TÔ TẢI", w / 2, 98, w - 60);
    g.fillStyle = "#d8322b"; g.font = `800 36px ${F}`; g.fillText("CHỈ DÀNH CHO XE Ô TÔ TẢI", w / 2, 168); g.font = `700 20px ${F}`; g.fillText("CẤM XE THÔ SƠ, XE MÔ TÔ, XE GẮN MÁY, XE HAI BÁNH VÀ NGƯỜI ĐI BỘ QUA TRẠM", w / 2, 270, w - 40);
    for (let k = 0; k < 4; k++) { const x = 230 + k * 190; g.strokeStyle = "#d8322b"; g.lineWidth = 9; g.beginPath(); g.arc(x, 218, 32, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x - 22, 196); g.lineTo(x + 22, 240); g.stroke(); }
    g.fillStyle = "#1d3f8a"; g.fillRect(14, 300, 170, 90); g.fillStyle = "#fff"; g.font = `800 22px ${F}`; g.fillText("HƯỚNG DẪN", 99, 336); g.fillText("SỬ DỤNG", 99, 366);
    for (let k = 0; k < 5; k++) { const x = 200 + k * 160; g.strokeStyle = "#1d3f8a"; g.lineWidth = 3; g.strokeRect(x, 300, 150, 90); g.fillStyle = "#1d3f8a"; g.font = `800 22px ${F}`; g.fillText(String(k + 1), x + 18, 326); g.fillStyle = "#555"; g.fillRect(x + 40, 350, 90, 22); }
    g.fillStyle = "#f2c94c"; g.fillRect(10, 410, w - 20, 92); g.fillStyle = "#1a1a1a"; g.font = `900 40px ${F}`; g.fillText("⚠ NGUY HIỂM – TIA NƯỚC ÁP LỰC CAO", w / 2, 458, w - 60); g.font = `600 18px ${F}`; g.fillText("Hệ thống tự động kích hoạt khi có xe đi vào", w / 2, 490); });
  { const sg = new THREE.Group(); sg.position.copy(V3(16.8, .3, Z0 - 1.6)); scene.add(sg);   // on the slab right of the bay entrance, right post by the wall, facing trucks coming in (south)
    for (const dx of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 4.6, .12), lam(0x9aa4ab)); p.position.set(dx, 2.3, 0); p.castShadow = true; sg.add(p); }
    const bk = new THREE.Mesh(new THREE.BoxGeometry(3.7, 1.9, .08), lam(0x1d3f8a)); bk.position.set(0, 3.55, 0); sg.add(bk);
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), lam(0xffffff, { map: rulesT })); fp.position.set(0, 3.55, .05); sg.add(fp); }
  // (Yamaguchi 'CẦU RỬA XE TỰ ĐỘNG' sign removed at ledat's request)
  // inauguration standees + flags along the road side of the cabinets
  const standT = canvasTex(200, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.7, "#e8f2fb"); gr.addColorStop(1, "#2f7fd0"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1d3f8a"; g.textAlign = "center"; g.font = `600 14px ${F}`; g.fillText("CÔNG TY CỔ PHẦN", w / 2, 50); g.fillText("CẢNG CAM RANH", w / 2, 68); g.fillStyle = "#d8322b"; g.font = `800 22px ${F}`; g.fillText("LỄ KHÁNH THÀNH", w / 2, 130);
    g.fillStyle = "#1d3f8a"; g.font = `900 30px ${F}`; g.fillText("TRẠM RỬA XE", w / 2, 172); g.fillText("TỰ ĐỘNG", w / 2, 206); g.font = `500 12px ${F}`; g.fillText("Công trình chào mừng 35 năm", w / 2, 240); g.fillText("thành lập Cảng Cam Ranh", w / 2, 256);
    g.font = `900 64px ${F}`; g.fillStyle = "#1f5fbf"; g.fillText("35", w / 2 - 10, 330); g.font = `700 16px ${F}`; g.fillText("NĂM", w / 2 + 48, 312); g.font = `500 12px ${F}`; g.fillText("Khánh Hòa, ngày 05 tháng 11 năm 2026", w / 2, 372); });
  [[0xd8322b, ZC - 3.4], [0x3fbf4a, ZC + 3.4], [0xf0c020, ZC + .2], [0x2f9fd8, ZC - 1]].forEach(([c, z], k) => {
    const x = k < 2 ? X0 - .5 : X1 + .3; bx(.05, 4.2, .05, 0x8a6b3c, x, 2.1, z);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .7), lam(c, { side: THREE.DoubleSide })); f.position.copy(V3(x, 3.75, z + .5)); f.rotation.y = Math.PI / 2; scene.add(f);
    anim.push(t => { f.rotation.y = Math.PI / 2 + Math.sin(t * 3 + k) * .25; }); });
  // orange/white water-filled barriers at both ends
  for (const [x, z] of [[X0 - .6, Z0 - 1.5], [X0 - .6, Z1 + 1.5], [X1 - .4, Z0 - 2]]) { bx(.6, .45, 1.8, 0xe8642a, x, .23, z); bx(.5, .5, 1.7, 0xf4f4f2, x, .7, z); }
  // (the washed truck is one of the moving fleet now: it pulls in, stands 2-3 minutes, drives out)
  /* (v221, ledat) realistic spray while a truck is in the bay: fan jets from every nozzle on the side frames (streaks + droplets),
     underbody jets shooting up from the floor bars, splash on the pad, drifting mist; all in one points / lines set per effect */
  { const dotT = canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.35, "rgba(240,248,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const mistT = canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,.55)"); r.addColorStop(.5, "rgba(235,244,250,.22)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const R = Math.random, G = 9.8, XI = [X0 - .35 + .38, X1 + .35 - .38];
    // nozzles: side frames (4 bars x 7 nozzles each side) spraying inward, floor bars spraying up under the truck
    const noz = [];
    for (const [si, x] of XI.entries()) { const s = si ? -1 : 1; for (const y of [.55, 1.2, 2.1, 3.0]) for (let k = -3; k <= 3; k++) noz.push({ x: x + s * .08, y, z: ZC + k * .3, vx: s * (8.5 + R() * 1.5), vy: y > 2.5 ? -1.2 : y < 1 ? 1.4 : 0, up: false }); }
    for (const x of [XC - 1.55, XC - .6, XC + .6, XC + 1.55]) for (let k = -4; k <= 4; k++) noz.push({ x, y: .22, z: ZC + k * .33, vx: 0, vy: 6.5 + R() * 1.5, up: true });
    const life = n => n.up ? .22 : .32;
    // jet fans: one merged mesh of fan-shaped sheets, one per nozzle, additive white with a scrolling dashed-streak texture, fading out along the jet (vertex colour)
    const fanT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 46; k++) { const x = R() * w, y = R() * h, l = 30 + R() * 90, a = .35 + R() * .65; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1 + R() * 2.2, l); g.fillRect(x, y - h, 1 + R() * 2.2, l); } }, [1, 1]);
    fanT.wrapS = fanT.wrapT = THREE.RepeatWrapping; fanT.repeat.set(1, 1.5);
    { const P = [], C = [], U = [], I = [];
      for (const n of noz) { const dx = n.up ? 0 : Math.sign(n.vx), dy = n.up ? 1 : (n.vy > 0 ? .22 : n.vy < 0 ? -.2 : -.05), dl = Math.hypot(dx, dy), d = [dx / dl, dy / dl, 0], e = n.up ? [1, 0, 0] : [0, 0, 1];
        const Lf = n.up ? 1.0 : 1.75, W0 = .02, W1 = n.up ? .32 : .5, b = P.length / 3;
        for (const [v, wd, c] of [[0, W0, .95], [.45, W1 * .5, .6], [1, W1, 0]]) for (const u of [-1, 1]) {
          P.push(n.x + d[0] * Lf * v + e[0] * wd * u, n.y + d[1] * Lf * v, -(n.z + e[2] * wd * u)); C.push(c, c * 1.02, c * 1.05); U.push(u < 0 ? 0 : 1, v); }
        I.push(b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 5, b + 2, b + 5, b + 4); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); fg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); fg.setIndex(I);
      var fans = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: fanT, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); fans.frustumCulled = false; fans.visible = false; scene.add(fans); }
    // streaks: 4 per nozzle, each a short segment along its ballistic path
    const SP = 6, NS = noz.length * SP, sPos = new Float32Array(NS * 6), sSeed = []; for (let i = 0; i < NS; i++) sSeed.push([R(), R() - .5, R() - .5, .7 + R() * .6]);
    const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    const streaks = new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ color: 0xf2f8fc, transparent: true, opacity: .55, depthWrite: false })); streaks.frustumCulled = false; scene.add(streaks);
    // droplets: 8 per nozzle, wider spread, fall under gravity once past the truck side
    const DP = 12, ND = noz.length * DP, dPos = new Float32Array(ND * 3), dSeed = []; for (let i = 0; i < ND; i++) dSeed.push([R(), R() - .5, R() - .5, .8 + R() * .7]);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    const drops = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: dotT, color: 0xeaf4fb, size: .13, transparent: true, opacity: .9, depthWrite: false })); drops.frustumCulled = false; scene.add(drops);
    // splash: droplets bouncing off the pad round the wheels and at the foot of the frames
    const NP = 420, pPos = new Float32Array(NP * 3), pSeed = []; for (let i = 0; i < NP; i++) pSeed.push([R(), XC + (R() - .5) * 5.2, ZC + (R() - .5) * 4.2, R() * Math.PI * 2, .6 + R() * 1.6]);
    const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const splash = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: dotT, color: 0xdfe9ef, size: .1, transparent: true, opacity: .8, depthWrite: false })); splash.frustumCulled = false; scene.add(splash);
    // mist: big soft sprites drifting up and downwind out of the bay
    const NM = 140, mPos = new Float32Array(NM * 3), mSeed = []; for (let i = 0; i < NM; i++) mSeed.push([R(), XC + (R() - .5) * 5.5, ZC + (R() - .5) * 5, .2 + R() * 2.8]);
    const mGeo = new THREE.BufferGeometry(); mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
    const mist = new THREE.Points(mGeo, new THREE.PointsMaterial({ map: mistT, color: 0xffffff, size: 1.6, transparent: true, opacity: .32, depthWrite: false })); mist.frustumCulled = false; scene.add(mist);
    // wet sheen that builds up on the pad while washing
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 - .3, Z1 - Z0 - 1), new THREE.MeshPhongMaterial({ color: 0x5d676c, transparent: true, opacity: 0, shininess: 120, specular: 0xb8c6cf, depthWrite: false }));
    sheen.rotation.x = -Math.PI / 2; sheen.position.copy(V3(XC, .185, ZC)); scene.add(sheen);
    const at = (n, t, sy, sz, m) => { const vx = n.vx * m, vy = n.vy * m + sy * (n.up ? 1.2 : 2.2), vz = sz * (n.up ? 1.6 : 3.4); return [n.x + vx * t, n.y + vy * t - .5 * G * t * t, n.z + vz * t]; };
    const put = (a, i, q) => { a[i] = q[0]; a[i + 1] = Math.max(.19, q[1]); a[i + 2] = -q[2]; };
    let wet = 0;
    anim.push((t, dt) => {
      const on = !!window.WASH_BUSY; wet = Math.max(0, Math.min(1, wet + (on ? .5 : -.08) * (dt || .016))); sheen.material.opacity = .5 * wet; sheen.visible = wet > .01;
      streaks.visible = drops.visible = splash.visible = mist.visible = fans.visible = on;
      if (!on) return;
      fanT.offset.y = -(t * 4.5) % 1;
      for (let j = 0; j < noz.length; j++) { const n = noz[j], T = life(n);
        for (let k = 0; k < SP; k++) { const i = j * SP + k, [a, sy, sz, m] = sSeed[i], ph = ((t * 3.1 + a) % 1) * T, q0 = at(n, ph, sy, sz, m), q1 = at(n, ph + .045, sy, sz, m); put(sPos, i * 6, q0); put(sPos, i * 6 + 3, q1); }
        for (let k = 0; k < DP; k++) { const i = j * DP + k, [a, sy, sz, m] = dSeed[i], ph = ((t * 2.3 + a) % 1) * T * 1.35; put(dPos, i * 3, at(n, ph, sy * 1.6, sz * 1.6, m * .9)); } }
      for (let i = 0; i < NP; i++) { const [a, x, z, ang, sp] = pSeed[i], ph = (t * 1.9 + a) % 1, r = ph * sp * .45, h = ph * (1 - ph) * sp * .9; pPos[i * 3] = x + Math.cos(ang) * r; pPos[i * 3 + 1] = .2 + h; pPos[i * 3 + 2] = -(z + Math.sin(ang) * r); }
      for (let i = 0; i < NM; i++) { const [a, x, z, y0] = mSeed[i], ph = (t * .12 + a) % 1; mPos[i * 3] = x + ph * 1.8; mPos[i * 3 + 1] = y0 + ph * 1.6; mPos[i * 3 + 2] = -(z + Math.sin(t * .5 + a * 9) * .4); }
      mist.material.opacity = .32 * Math.min(1, wet * 2);
      sGeo.attributes.position.needsUpdate = dGeo.attributes.position.needsUpdate = pGeo.attributes.position.needsUpdate = mGeo.attributes.position.needsUpdate = true; }); }
}

/* ================= Xe vận hành trên trục đường và cầu cảng (ảnh hiện trường) =================
   Local frame: front = -z, width = x, origin = centre on the ground. Each returns { g, tail, hl }. */
const VEH = (() => {
  /* (v129) trucks rebuilt from ledat's photos: Sitrak tractor + olive SINOTRUK/PATEC dump semitrailer, Thaco Foton Auman white dump truck,
     Dongfeng red dump truck, Shantui L58K wheel loader. Front = -z, ground y = 0. Shaped cabs (extruded side profile), rounded tyres
     with rim faces, chassis parts, decals drawn on canvas. */
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', cache = {};
  const L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const P = c => cache["p" + c] || (cache["p" + c] = new THREE.MeshPhongMaterial({ color: c, shininess: 45, specular: 0x333333 }));
  const GLASS = new THREE.MeshPhongMaterial({ color: 0x1c2a34, shininess: 90, specular: 0x8899aa });
  const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? L(m) : m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const C = (g, r, len, m, x, y, z, seg = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), typeof m === "number" ? L(m) : m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const T = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const decal = (g, w, h, tex, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true })); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
  const tailM = () => new THREE.MeshLambertMaterial({ color: 0xa01f1f });

  /* ---- tyres: lathe profile with rounded shoulders, rim face texture with nuts ---- */
  const tyreGeo = {}, rimTex = {};
  const tyre = (r, w) => { const k = r + "_" + w; if (tyreGeo[k]) return tyreGeo[k];
    const pts = [], ri = r * .6; pts.push(new THREE.Vector2(ri, -w / 2));
    for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - .08 + Math.cos(a) * .08, -w / 2 + .08 + Math.sin(a) * .08)); }
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - .08 + Math.cos(a) * .08, w / 2 - .08 + Math.sin(a) * .08)); }
    pts.push(new THREE.Vector2(ri, w / 2));
    const geo = new THREE.LatheGeometry(pts, 20); geo.rotateZ(Math.PI / 2); return tyreGeo[k] = geo; };
  const rimFace = (col, spokes) => { const k = col + "_" + spokes; if (rimTex[k]) return rimTex[k];
    return rimTex[k] = new THREE.MeshLambertMaterial({ transparent: true, map: T(128, 128, (c, w, h) => { const cx = w / 2;
      c.fillStyle = "#151617"; c.beginPath(); c.arc(cx, cx, 63, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(cx, cx, 58, 0, 7); c.fill();
      c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(cx, cx, 44, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(cx, cx, 40, 0, 7); c.fill();
      for (let i = 0; i < spokes; i++) { const a = i / spokes * 6.283; c.fillStyle = "rgba(0,0,0,.55)"; c.beginPath(); c.arc(cx + Math.cos(a) * 50, cx + Math.sin(a) * 50, 5, 0, 7); c.fill(); }
      c.fillStyle = "#5a5d60"; c.beginPath(); c.arc(cx, cx, 18, 0, 7); c.fill();
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; c.fillStyle = "#c9ccce"; c.beginPath(); c.arc(cx + Math.cos(a) * 25, cx + Math.sin(a) * 25, 3.2, 0, 7); c.fill(); }
      c.fillStyle = "#8a8d90"; c.beginPath(); c.arc(cx, cx, 10, 0, 7); c.fill(); }) }); };
  const TYRE = L(0x1d1e20);
  const wheel = (g, x, z, r, w, rim = "#9da2a6", inner = false) => { const o = new THREE.Mesh(tyre(r, w), TYRE); o.position.set(x, r, z); o.castShadow = true; g.add(o);
    if (!inner) { const f = new THREE.Mesh(new THREE.CircleGeometry(r * .62, 18), rimFace(rim, 8)); f.position.set(x + Math.sign(x) * (w / 2 - .02), r, z); f.rotation.y = Math.sign(x) * Math.PI / 2; g.add(f); } return o; };
  const axle = (g, z, r, half, dual, rim) => { for (const s of [-1, 1]) { if (dual) { wheel(g, s * (half - .17), z, r, .32, rim, true); wheel(g, s * (half + .17), z, r, .32, rim); } else wheel(g, s * half, z, r, .36, rim); }
    C(g, .09, half * 2, 0x2a2b2d, 0, r, z).rotation.z = Math.PI / 2; };

  /* ---- cab: extruded side profile (shape x = z forward, y = height) ---- */
  const cabShell = (g, prof, W, m) => { const s = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: W - .12, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 4 });
    geo.rotateY(-Math.PI / 2); geo.translate(W / 2 - .06, 0, 0); const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const sideTex = {};
  const cabSide = (key, draw) => sideTex[key] || (sideTex[key] = T(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); draw(c, w, h); }));
  const mirrors = (g, W, zf, y) => { for (const s of [-1, 1]) { const arm = B(g, .5, .05, .05, 0x222222, s * (W / 2 + .2), y + .55, zf + .35); B(g, .06, .8, .05, 0x222222, s * (W / 2 + .45), y + .2, zf + .35);
      B(g, .12, .65, .32, 0x1e1f21, s * (W / 2 + .48), y + .15, zf + .3); B(g, .1, .25, .22, 0x1e1f21, s * (W / 2 + .4), y - .45, zf + .2); } };
  const lamps = (g, W, zf, y, col = 0xf4f4ea) => { for (const s of [-1, 1]) { B(g, .55, .26, .08, 0x2a2c2e, s * (W / 2 - .45), y, zf - .02); B(g, .22, .18, .04, col, s * (W / 2 - .58), y, zf - .07); B(g, .22, .18, .04, col, s * (W / 2 - .32), y, zf - .07);
      B(g, .12, .1, .04, 0xf0a020, s * (W / 2 - .1), y, zf - .06); } };
  const steps = (g, W, z, col = 0x2a2c2e) => { for (const s of [-1, 1]) for (const y of [.55, .95]) B(g, .3, .06, .5, col, s * (W / 2 - .05), y, z); };

  /* Sitrak C7H tractor (red): high roof with deflector, raked windscreen, black lower grille, "SITRAK" band */
  const sitrakCab = (g, zf, col) => { const W = 2.5, D = 2.35, y0 = 1.05, paint = P(col);
    cabShell(g, [[zf, y0], [zf, y0 + 1.25], [zf + .12, y0 + 1.6], [zf + .32, y0 + 2.75], [zf + .55, y0 + 2.95], [zf + D, y0 + 2.95], [zf + D, y0]], W, paint);
    const ws = B(g, W - .25, 1.15, .05, GLASS, 0, y0 + 2.17, zf + .21); ws.rotation.x = -.17;
    B(g, W - .3, .2, .5, 0x1e1f21, 0, y0 + 2.95, zf + .45);                                                   // sun visor
    const df = B(g, W - .2, .55, 1.4, paint, 0, y0 + 3.2, zf + 1.4); df.rotation.x = .28;                        // roof deflector
    B(g, W - .4, .5, 1.6, paint, 0, y0 + 3.15, zf + 1.6);
    for (const s of [-1, 1]) B(g, .04, 1.0, 1.05, GLASS, s * (W / 2 + .005), y0 + 2.05, zf + .85);              // door windows
    const sd = cabSide("sit", (c, w, h) => { c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 3; c.strokeRect(20, 30, 150, 190); c.fillStyle = "rgba(0,0,0,.6)"; c.fillRect(140, 150, 22, 8); c.fillStyle = "#fff"; c.font = "700 18px sans-serif"; c.fillText("79", 40, 200); });
    for (const s of [-1, 1]) decal(g, D - .1, 2.4, sd, s * (W / 2 + .07), y0 + 1.2, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    const gr = T(256, 128, (c, w, h) => { c.fillStyle = "#1b1c1e"; c.fillRect(0, 0, w, h); c.fillStyle = "#2c2e31"; for (let y = 10; y < h; y += 14) c.fillRect(10, y, w - 20, 7); c.fillStyle = col === 0xd8341f ? "#d8341f" : "#ccc"; c.fillRect(0, 0, w, 26);
      c.fillStyle = "#f0c868"; c.font = `900 20px ${F}`; c.textAlign = "center"; c.fillText("S I T R A K", w / 2, 19); c.fillStyle = "#bfc3c6"; c.beginPath(); c.arc(w / 2, 70, 13, 0, 7); c.fill(); });
    decal(g, 1.9, .95, gr, 0, y0 + .8, zf - .07, Math.PI);
    lamps(g, W, zf, y0 + .15); B(g, W + .05, .38, .4, 0x2c2e30, 0, y0 - .2, zf + .12); B(g, 1.0, .12, .05, 0xeeeeee, 0, y0 - .2, zf - .09);   // bumper, plate
    mirrors(g, W, zf, y0 + 1.9); steps(g, W, zf + .9);
    for (const s of [-1, 1]) { const fe = B(g, .5, .12, 1.4, 0x222325, s * 1.05, 1.15, zf + .95); }                 // front mud wings
    return { W, top: y0 + 3.4 }; };

  /* Foton Auman D240 (white): flat roof, short visor, grey grille panel with chrome F, swoosh on the door */
  const aumanCab = (g, zf, col) => { const W = 2.45, D = 2.1, y0 = 1.05, paint = P(col);
    cabShell(g, [[zf, y0], [zf, y0 + 1.35], [zf + .1, y0 + 1.6], [zf + .28, y0 + 2.45], [zf + .42, y0 + 2.62], [zf + D, y0 + 2.62], [zf + D, y0]], W, paint);
    const ws = B(g, W - .3, 1.0, .05, GLASS, 0, y0 + 2.02, zf + .19); ws.rotation.x = -.2;
    B(g, W - .2, .18, .4, paint, 0, y0 + 2.72, zf + .3); B(g, W - .5, .25, 1.4, paint, 0, y0 + 2.75, zf + 1.1);
    for (const s of [-1, 1]) B(g, .04, .9, .95, GLASS, s * (W / 2 + .005), y0 + 1.95, zf + .8);
    const sd = cabSide("aum", (c, w, h) => { c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3; c.strokeRect(22, 34, 150, 186); c.fillStyle = "#9aa0a6"; c.beginPath(); c.moveTo(60, 150); c.lineTo(230, 120); c.lineTo(230, 128); c.lineTo(70, 156); c.fill();
      c.fillStyle = "#555"; c.font = "italic 700 18px sans-serif"; c.fillText("AUMAN", 70, 110); c.fillStyle = "#333"; c.font = "800 14px sans-serif"; c.fillText("W290", 180, 200); });
    for (const s of [-1, 1]) decal(g, D - .1, 2.3, sd, s * (W / 2 + .07), y0 + 1.15, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    const gr = T(256, 160, (c, w, h) => { c.fillStyle = "#c9ccce"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a3d40"; c.fillRect(30, 40, w - 60, 100); c.fillStyle = "#4a4e52"; for (let y = 48; y < 136; y += 12) c.fillRect(36, y, w - 72, 6);
      c.fillStyle = "#d8dadc"; c.beginPath(); c.arc(w / 2, 88, 22, 0, 7); c.fill(); c.fillStyle = "#3a3d40"; c.font = `900 26px ${F}`; c.textAlign = "center"; c.fillText("F", w / 2, 97);
      c.fillStyle = "#333"; c.font = `800 18px ${F}`; c.fillText("THACO    ANH THU    FOTON", w / 2, 28); });
    decal(g, 1.95, 1.2, gr, 0, y0 + .9, zf - .07, Math.PI);
    lamps(g, W, zf, y0 + .05); B(g, W + .05, .4, .35, P(col), 0, y0 - .25, zf + .12); B(g, W - .6, .14, .1, 0x2a2c2e, 0, y0 - .45, zf + .02);
    B(g, .5, .25, .06, 0xf0c020, 0, y0 - .25, zf - .08);                                                     // yellow plate
    mirrors(g, W, zf, y0 + 1.7); steps(g, W, zf + .85);
    return { W }; };

  /* Dongfeng DFL older cab (red): boxy, black sun visor across the top, chrome grille surround, yellow door stripe */
  const dfCab = (g, zf, col) => { const W = 2.45, D = 2.0, y0 = 1.05, paint = P(col);
    cabShell(g, [[zf, y0], [zf, y0 + 2.5], [zf + .1, y0 + 2.62], [zf + D, y0 + 2.62], [zf + D, y0]], W, paint);
    B(g, W - .25, .95, .05, GLASS, 0, y0 + 1.85, zf - .02);
    B(g, W + .1, .42, .7, 0x1b1c1e, 0, y0 + 2.5, zf + .1);                                                    // black visor
    for (const s of [-1, 1]) B(g, .04, .85, .9, GLASS, s * (W / 2 + .005), y0 + 1.85, zf + .75);
    const sd = cabSide("df", (c, w, h) => { c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 3; c.strokeRect(22, 40, 150, 180); c.fillStyle = "#f2e04a"; c.beginPath(); c.moveTo(10, 140); c.lineTo(240, 128); c.lineTo(240, 150); c.lineTo(10, 160); c.fill(); });
    for (const s of [-1, 1]) decal(g, D - .1, 2.3, sd, s * (W / 2 + .07), y0 + 1.1, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    const gr = T(256, 160, (c, w, h) => { c.fillStyle = "#b3261e"; c.fillRect(0, 0, w, h); c.fillStyle = "#dfe2e4"; c.fillRect(20, 40, w - 40, 84); c.fillStyle = "#1c1d1f"; c.fillRect(28, 48, w - 56, 30); c.fillRect(28, 86, w - 56, 30);
      c.fillStyle = "#dfe2e4"; c.beginPath(); c.arc(w / 2, 82, 20, 0, 7); c.fill(); c.fillStyle = "#555"; c.beginPath(); c.arc(w / 2, 82, 14, 0, 7); c.fill();
      c.fillStyle = "#eee"; c.font = `800 17px ${F}`; c.fillText("DONG FENG DFLZ", 22, 30); });
    decal(g, 1.95, 1.2, gr, 0, y0 + .75, zf - .07, Math.PI);
    lamps(g, W, zf, y0 - .05); B(g, W + .05, .42, .35, P(col), 0, y0 - .3, zf + .12); B(g, .5, .22, .06, 0xf0c020, 0, y0 - .3, zf - .08);
    mirrors(g, W, zf, y0 + 1.7); steps(g, W, zf + .8);
    return { W }; };

  // chassis: twin rails, fuel tank, air tanks, battery box, exhaust
  const chassis = (g, z0, z1, y = .95) => { for (const s of [-1, 1]) B(g, .18, .32, z1 - z0, 0x26272a, s * .45, y, (z0 + z1) / 2); };
  const tank = (g, z, x = 1.0) => { const o = C(g, .33, 1.3, P(0xc8cdd0), x, .95, z, 16); o.rotation.x = Math.PI / 2; for (const dz of [-.5, .5]) { const b = C(g, .345, .05, 0x555555, x, .95, z + dz, 16); b.rotation.x = Math.PI / 2; } };
  const exhaust = (g, x, z, h) => { C(g, .1, h, 0x3a3b3d, x, h / 2 + 1, z, 8); };

  /* 1) Sitrak/Howo red tractor + olive "SINOTRUK / PATEC" dump semitrailer, orange stripe */
  const sinoSide = T(1024, 256, (c, w, h) => { c.fillStyle = "#56603f"; c.fillRect(0, 0, w, h);
    for (const y of [30, 95, 160]) { const gr = c.createLinearGradient(0, y, 0, y + 55); gr.addColorStop(0, "rgba(255,255,255,.10)"); gr.addColorStop(.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.25)"); c.fillStyle = gr; c.fillRect(0, y, w, 55); }
    c.fillStyle = "rgba(0,0,0,.25)"; for (const x of [210, 520, 820]) c.fillRect(x, 0, 10, h);
    c.fillStyle = "#e9a024"; c.fillRect(0, 142, w * .84, 20); c.beginPath(); c.moveTo(w * .84, 142); c.lineTo(w * .87, 70); c.lineTo(w * .885, 70); c.lineTo(w * .855, 162); c.lineTo(w * .84, 162); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(w * .875, 70); c.lineTo(w * .89, 70); c.lineTo(w * .87, 200); c.lineTo(w * .855, 200); c.fill();
    c.fillStyle = "#fff"; c.fillRect(w * .865, 168, 135, 32); c.fillStyle = "#d42a20"; c.font = `900 25px ${F}`; c.textAlign = "center"; c.fillText("SINOTRUK", w * .865 + 68, 193);
    c.fillStyle = "#f0a020"; c.fillRect(w * .875, 105, 120, 30); c.fillStyle = "#1a1a1a"; c.font = `800 16px ${F}`; c.fillText("PATEC  Trailer", w * .875 + 60, 126);
    c.fillStyle = "#f0c020"; c.fillRect(60, 14, 300, 28); c.fillStyle = "#1a1a1a"; c.font = `800 18px ${F}`; c.fillText("High-strength & Wear-resistant", 210, 34);
    c.fillStyle = "#f0c020"; c.fillRect(60, 60, 84, 30); c.fillStyle = "#1a1a1a"; c.font = `900 20px ${F}`; c.fillText("NM450", 102, 82);
    c.fillStyle = "#3b4aa8"; c.font = `700 24px ${F}`; c.fillText("79RM-007.12", w * .62, 100);
    for (let x = 10; x < w; x += 40) { c.fillStyle = (x / 40 | 0) % 2 ? "#d8322b" : "#f2f2f2"; c.fillRect(x, 236, 40, 12); } });
  let sinoN = 0, dumpN = 0;
  const sinoDump = () => {
    const g = new THREE.Group(), tail = tailM(); const zf = -8.6, red = 0xd8341f;
    sitrakCab(g, zf, red);
    chassis(g, zf + .3, zf + 6.4); tank(g, zf + 3.1); B(g, .6, .6, .8, 0x2a2b2d, -1.0, .95, zf + 3.0);           // fuel tank, battery box
    exhaust(g, -.9, zf + 2.55, 3.2); B(g, 2.3, 1.6, .25, 0x1e1f21, 0, 2.6, zf + 2.6);                             // stack, cab back wall gear
    for (const s of [-1, 1]) B(g, .5, .1, 2.6, 0x1e1f21, s * 1.08, 1.6, zf + 5.1);                                // drive-axle mud wings
    axle(g, zf + 1.4, .55, 1.02, false, "#b7bbbf"); axle(g, zf + 4.4, .55, .88, true, "#a7abaf"); axle(g, zf + 5.8, .55, .88, true, "#a7abaf");
    // trailer: chassis, landing legs, side guard, tub
    chassis(g, -2.6, 7.0, 1.35); for (const s of [-1, 1]) { B(g, .14, 1.0, .14, 0x2a2b2d, s * .8, .8, -.6); B(g, .3, .06, .3, 0x2a2b2d, s * .8, .28, -.6); }
    const guard = T(128, 64, (c, w, h) => { for (let x = -h; x < w; x += 24) { c.fillStyle = "#d8322b"; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 12, h); c.lineTo(x + 12 + h, 0); c.lineTo(x + h, 0); c.fill(); c.fillStyle = "#f2f2f2"; c.beginPath(); c.moveTo(x + 12, h); c.lineTo(x + 24, h); c.lineTo(x + 24 + h, 0); c.lineTo(x + 12 + h, 0); c.fill(); } });
    for (const s of [-1, 1]) { B(g, .05, .5, 1.4, 0x8a8c8e, s * 1.2, 1.05, 1.6); decal(g, 1.4, .5, guard, s * 1.23, 1.05, 1.6, s > 0 ? Math.PI / 2 : -Math.PI / 2); }
    const olive = P(0x56603f), oliveD = L(0x434b31);
    B(g, 2.36, 1.95, 9.3, oliveD, 0, 2.62, 2.2);                                                                 // tub body
    B(g, 2.2, .08, 9.0, 0x2f3424, 0, 3.6, 2.2);                                                                  // floor of the open top (seen from above)
    for (const s of [-1, 1]) { decal(g, 9.3, 2.1, sinoSide, s * 1.19, 2.6, 2.2, s > 0 ? Math.PI / 2 : -Math.PI / 2); B(g, .12, .14, 9.4, olive, s * 1.2, 3.62, 2.2); B(g, .08, .12, 9.4, olive, s * 1.2, 1.62, 2.2); }
    const head = B(g, 2.5, 2.5, .25, olive, 0, 2.95, -2.6); // head board
    const visor = B(g, 2.5, .12, 1.0, olive, 0, 4.15, -3.0); visor.rotation.x = -.35;                             // cab protector
    const rear = B(g, 2.45, 2.3, .3, olive, 0, 2.75, 6.95); rear.rotation.x = -.18;                               // curved rear tailgate
    const tarp = B(g, 2.0, .12, 2.2, 0xcab991, 0, 3.75, -1.6); tarp.rotation.x = -.2; tarp.rotation.z = .05;
    const cyl = C(g, .16, 1.6, 0x5a5d60, 0, 2.0, -2.35, 10); cyl.rotation.x = .3;                                 // tipping cylinder
    const load = new THREE.Group(); g.add(load); { const ld = STONE.load(2.24, 8.9, .3, .8, sinoN % 2 ? "34" : "12", 20 + sinoN, 0x7d8186); ld.position.set(0, 3.32, 2.3); load.add(ld); load.add(STONE.rimChips(2.4, 9.2, 3.69, "12", sinoN, 36, 0x8e9194)); sinoN++; }   // (v130) crowned load of crushed stone
    for (const s of [-1, 1]) B(g, .6, .1, 3.6, 0x1e1f21, s * 1.05, 1.42, 4.9);                                   // trailer fenders
    axle(g, 3.6, .55, .88, true, "#a7abaf"); axle(g, 4.9, .55, .88, true, "#a7abaf"); axle(g, 6.2, .55, .88, true, "#a7abaf");
    B(g, 2.3, .22, .12, 0xd8322b, 0, .95, 7.15); for (const x of [-.6, .6]) B(g, .3, .22, .13, 0xf2f2f2, x, .95, 7.16);   // underride bar
    for (const s of [-1, 1]) { B(g, .5, .5, .05, 0x1b1b1b, s * .95, .9, 7.0); }                                   // mud flaps
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, .16, .06), tail); t.position.set(0, 1.5, 7.27); g.add(t);
    return { g, tail, hl: 8.7, load };
  };

  /* 2) bulk cement tanker: grey Sitrak tractor + white/blue "Trường Thịnh" tank (cab upgraded, tank unchanged) */
  const tankT = T(1024, 256, (c, w, h) => { c.fillStyle = "#f1f1ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#23308a"; c.beginPath(); c.moveTo(0, h * .62); c.lineTo(w * .55, h); c.lineTo(0, h); c.fill(); c.beginPath(); c.moveTo(w, h * .55); c.lineTo(w * .55, h); c.lineTo(w, h); c.fill();
    c.strokeStyle = "#d42a20"; c.setLineDash([16, 12]); c.lineWidth = 5; c.beginPath(); c.moveTo(w * .05, h * .35); c.lineTo(w * .95, h * .45); c.stroke();
    c.fillStyle = "#1f8a4a"; c.font = `900 60px ${F}`; c.textAlign = "center"; c.fillText("TT", w * .78, h * .3); c.font = `700 22px ${F}`; c.fillText("TRƯỜNG THỊNH", w * .78, h * .42); });
  const tanker = () => {
    const g = new THREE.Group(), tail = tailM(); const zf = -8.2;
    sitrakCab(g, zf, 0x8a9096); chassis(g, zf + .3, zf + 6.4); tank(g, zf + 3.1); exhaust(g, -.9, zf + 2.55, 3.2);
    axle(g, zf + 1.4, .52, 1.02, false); axle(g, zf + 4.4, .52, .88, true); axle(g, zf + 5.8, .52, .88, true);
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.25, 9.2, 22), new THREE.MeshPhongMaterial({ map: tankT, shininess: 40 })); tk.rotation.x = Math.PI / 2; tk.rotation.y = Math.PI / 2; tk.position.set(0, 2.9, 2.4); tk.castShadow = true; g.add(tk);
    for (const z of [-2.1, 6.9]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 10), P(0xeeeeea)); e.scale.z = .35; e.position.set(0, 2.9, z); g.add(e); }
    B(g, .9, .1, 8, 0xb0b4b6, 0, 4.25, 2.4); for (const z of [-1, 2.4, 5.8]) B(g, .5, .3, .5, 0x9aa0a4, 0, 4.25, z);
    B(g, 2.3, .3, 9.4, 0x23308a, 0, 1.3, 2.4); B(g, 2.4, .6, .3, 0xffffff, 0, 1.0, 7.0);
    axle(g, 4.0, .52, .88, true); axle(g, 5.3, .52, .88, true); axle(g, 6.6, .52, .88, true);
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, .18, .06), tail); t.position.set(0, 1.4, 7.17); g.add(t);
    return { g, tail, hl: 8.3 };
  };

  /* 3) Thaco Foton Auman white 3-axle dump truck, grey roll cover, inclined side stiffeners, ladder; 4) Dongfeng red with sand */
  const tubSide = {};
  const dumpSide = (col, txt) => tubSide[col + txt] || (tubSide[col + txt] = T(512, 192, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,70,50,${Math.random() * .12})`; c.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 20, 2 + Math.random() * 10); }
    const gr = c.createLinearGradient(0, h * .7, 0, h); gr.addColorStop(0, "rgba(120,100,80,0)"); gr.addColorStop(1, "rgba(120,100,80,.35)"); c.fillStyle = gr; c.fillRect(0, h * .7, w, h * .3);
    if (txt) { c.fillStyle = "#2a3f8f"; c.font = `800 30px ${F}`; c.fillText(txt, w * .45, h * .45); } }));
  const dumpTruck = (col, sand, cabFn) => {
    const g = new THREE.Group(), tail = tailM(); const zf = -4.6, paint = P(col);
    cabFn(g, zf, col);
    chassis(g, zf + .3, 4.4); tank(g, zf + 2.6, -1.0); exhaust(g, .95, zf + 2.25, 2.4);
    B(g, 2.1, 1.3, .3, 0x2a2b2d, 0, 2.2, zf + 2.3);
    for (const s of [-1, 1]) B(g, .5, .1, 1.6, 0x1e1f21, s * 1.05, 1.35, zf + 1.1);
    axle(g, zf + 1.3, .55, 1.0, false, col === 0xefefec || col === 0xeeeeea ? "#8a8d90" : "#9aa0a4"); axle(g, 2.0, .55, .9, true); axle(g, 3.4, .55, .9, true);
    // tub: (v138) its own group hinged at the rear of the chassis so it can tip (stone yard trucks dump into the hopper)
    const tz0 = -1.25, tz1 = 4.45, tl = tz1 - tz0, tm = (tz0 + tz1) / 2, tex = dumpSide(col === 0xb3261e ? "#b3261e" : "#ecebe6", sand ? "79K  28.75" : "79G   003 73");
    const tub = new THREE.Group(); tub.position.set(0, 1.35, tz1); g.add(tub); const HY = 1.35, HZ = tz1;
    const Bt = (w, h, d, m, x, y, z) => B(tub, w, h, d, m, x, y - HY, z - HZ);
    Bt(2.36, 1.75, tl, paint, 0, 2.3, tm); Bt(2.2, .06, tl - .2, 0x3a3a38, 0, 3.15, tm);
    for (const s of [-1, 1]) { decal(tub, tl, 1.75, tex, s * 1.19, 2.3 - HY, tm - HZ, s > 0 ? Math.PI / 2 : -Math.PI / 2); Bt(.14, .14, tl + .1, paint, s * 1.2, 3.2, tm); Bt(.14, .16, tl + .1, paint, s * 1.2, 1.45, tm);
      for (let k = 0; k < 5; k++) { const r = Bt(.1, 1.65, .16, paint, s * 1.25, 2.3, tz0 + .7 + k * (tl - 1.1) / 4); r.rotation.x = sand ? 0 : .38; } }
    Bt(2.5, 2.45, .3, paint, 0, 2.6, tz0 - .1); const vis = Bt(2.5, .1, .7, paint, 0, 3.85, tz0 - .4); vis.rotation.x = -.3;   // head board + small protector
    for (const y of [1.7, 2.1, 2.5, 2.9, 3.3]) Bt(.5, .05, .05, 0x777a7c, -1.08, y, tz0 - .3); for (const x of [-1.3, -.86]) Bt(.05, 1.8, .05, 0x777a7c, x, 2.5, tz0 - .3);   // ladder
    Bt(2.4, 1.75, .14, paint, 0, 2.3, tz1);                                                                     // tailgate
    Bt(2.3, .14, tl, 0x2a2b2d, 0, 1.42, tm);                                                                   // tub sub-frame (shows when tipped)
    if (!sand) { const cv = C(tub, .2, 2.34, 0x4f5560, 0, 3.42 - HY, tz0 + .35 - HZ, 12); cv.rotation.z = Math.PI / 2; cv.name = "cover"; }   // (v130) roll-up tarp, rolled back to the head board so the stone shows
    const ram = C(g, .11, 1.2, 0x9aa0a4, 0, 1.25, tz0 + .1, 10); ram.rotation.x = .2;                            // tipping ram under the front of the tub
    const load = new THREE.Group(); load.position.set(0, -HY, -HZ); tub.add(load);
    { const kd = sand ? "dark" : dumpN % 2 ? "12" : "34", ld = STONE.load(2.2, tl - .2, .3, sand ? .75 : .65, kd, 40 + dumpN, sand ? 0x6c6c69 : 0x7d8186); ld.position.set(0, 2.9, tm); load.add(ld);
      load.add(STONE.rimChips(2.42, tl, 3.25, kd, dumpN, 28, sand ? 0x5e5e5b : 0x8e9194)); dumpN++; }   // (v189, ledat) the red Dongfeng carries đá mi (dark stone), not beige sand: only stone/cement trucks use the weighbridges, and the beige load read as wood chips   // (v130) crowned load above the rim
    for (const s of [-1, 1]) B(g, .5, .5, .05, 0x1b1b1b, s * .95, .85, 4.2);
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, .16, .06), tail); t.position.set(0, 1.3, 4.55); g.add(t);
    return { g, tail, hl: 4.8, load, tub, ram };
  };
  const fotonDump = (col = 0xefefec, sand = false) => dumpTruck(col, sand, sand ? dfCab : aumanCab);
  const dongfeng = () => dumpTruck(0xb3261e, true, dfCab);

  // 5) green Howo tractor (flatbed for cement jumbo bags) — kept as before (vissai.js hides its bags by colour)
  const howoFlat = () => {
    const g = new THREE.Group(), tail = tailM(); const zf = -8.2;
    sitrakCab(g, zf, 0x3c6a4f); chassis(g, zf + .3, zf + 6.4); tank(g, zf + 3.1);
    axle(g, zf + 1.4, .52, 1.02, false); axle(g, zf + 4.4, .52, .88, true); axle(g, zf + 5.8, .52, .88, true);
    B(g, 2.5, .35, 11, 0x8d969c, 0, 1.45, 1.8); B(g, 2.5, .3, 10.6, 0x2a2c2e, 0, 1.1, 1.8);
    for (let k = 0; k < 4; k++) for (const x of [-.6, .6]) B(g, 1.15, 1.1, 1.1, 0xd9cfae, x, 2.2, 3.2 + k * 1.2);
    axle(g, 4.6, .48, .88, true); axle(g, 5.8, .48, .88, true); axle(g, 7.0, .48, .88, true);
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, .18, .06), tail); t.position.set(0, 1.4, 7.32); g.add(t);
    return { g, tail, hl: 8.4 };
  };

  /* (v159) Hino 700 concrete mixer, 8x4 (ảnh ledat): white cab with black roof visor + lamps, white "TẬP ĐOÀN XÂY DỰNG DACINCO" banner over the dark grille,
     DACINCO logo on the door, water tank behind the cab, tilted white drum (blue square logo, blue 华工 lettering, brown leaf mark) that turns,
     grey hopper + chute + ladder at the back, yellow plate. Front = -z. spin(dt) turns the drum. */
  let mixN = 0;
  const mixBanner = T(512, 64, (c, w, h) => { c.fillStyle = "#f7f7f4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1d4f9c"; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = "#1d4f9c"; c.beginPath(); c.moveTo(14, 48); c.lineTo(26, 14); c.lineTo(38, 48); c.fill(); c.fillStyle = "#2ea85a"; c.fillRect(30, 30, 8, 18);
    c.fillStyle = "#1d3f86"; c.font = `900 34px ${F}`; c.textAlign = "center"; c.fillText("TẬP ĐOÀN XÂY DỰNG DACINCO", w / 2 + 18, 45, w - 70); });
  const mixGrille = T(256, 160, (c, w, h) => { c.fillStyle = "#3b3e42"; c.fillRect(0, 0, w, h); c.fillStyle = "#4c5055"; for (let y = 10; y < h - 10; y += 14) c.fillRect(8, y, w - 16, 7);
    c.fillStyle = "#c9ccd0"; c.beginPath(); c.ellipse(w / 2, 62, 30, 20, 0, 0, 7); c.fill(); c.fillStyle = "#3b3e42"; c.beginPath(); c.ellipse(w / 2, 62, 24, 15, 0, 0, 7); c.fill();
    c.fillStyle = "#c9ccd0"; c.fillRect(w / 2 - 14, 58, 28, 8); c.fillStyle = "#d9dcde"; c.font = `700 14px ${F}`; c.fillText("HINO", 14, 150); });
  const mixDoor = T(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3; c.strokeRect(24, 30, 150, 196);
    c.fillStyle = "#fbfbf8"; c.fillRect(80, 120, 76, 70); c.strokeStyle = "#1d4f9c"; c.lineWidth = 2; c.strokeRect(80, 120, 76, 70);
    c.fillStyle = "#1d4f9c"; c.beginPath(); c.moveTo(100, 168); c.lineTo(118, 128); c.lineTo(136, 168); c.fill(); c.fillStyle = "#2ea85a"; c.fillRect(124, 146, 9, 22);
    c.fillStyle = "#1d3f86"; c.font = `800 13px ${F}`; c.textAlign = "center"; c.fillText("DACINCO", 118, 184); c.fillStyle = "#333"; c.font = `600 12px ${F}`; c.fillText("31000kg", 60, 214); });
  const drumTex = T(1024, 512, (c, w, h) => { c.fillStyle = "#eeeeea"; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(120,110,95,${Math.random() * .08})`; c.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 60, 3 + Math.random() * 12); }
    const gr = c.createLinearGradient(0, h * .82, 0, h); gr.addColorStop(0, "rgba(150,140,120,0)"); gr.addColorStop(1, "rgba(150,140,120,.45)"); c.fillStyle = gr; c.fillRect(0, 0, w, h);   // concrete dust at the open end
    // (u = round the drum, v = front -> rear). Two sides get the logos.
    for (const u0 of [.22, .72]) { const x = u0 * w;
      c.save(); c.translate(x, h * .48); c.rotate(-Math.PI / 2);
      c.strokeStyle = "#1d4f9c"; c.lineWidth = 9; c.strokeRect(-48, -48, 96, 96); c.fillStyle = "#1d4f9c"; c.fillRect(-30, -22, 60, 10); c.fillRect(-6, -22, 12, 50); c.fillRect(-30, 18, 60, 10);
      c.font = `900 82px "Noto Sans SC", sans-serif`; c.textAlign = "left"; c.fillText("华工", 70, 30);
      c.fillStyle = "#1d4f9c"; c.font = `700 22px ${F}`; c.fillText("0905 886 977  中集", -60, -78);
      c.fillStyle = "#8a6a3c"; for (const a of [-.45, 0, .45]) { c.save(); c.translate(300, 0); c.rotate(a); c.beginPath(); c.ellipse(0, -26, 9, 30, 0, 0, 7); c.fill(); c.restore(); }
      c.restore(); }
  });
  const mixer = () => {
    const g = new THREE.Group(), tail = tailM(), zf = -5.4, W = 2.45, D = 2.05, y0 = 1.1, wh = P(0xf2f2ef), K = L(0x1c1d1f);
    // cab
    cabShell(g, [[zf, y0], [zf, y0 + 1.4], [zf + .08, y0 + 1.62], [zf + .2, y0 + 2.5], [zf + .3, y0 + 2.62], [zf + D, y0 + 2.62], [zf + D, y0]], W, wh);
    const ws = B(g, W - .25, 1.0, .05, GLASS, 0, y0 + 2.05, zf + .14); ws.rotation.x = -.13;
    B(g, W + .08, .3, .55, K, 0, y0 + 2.72, zf + .3); B(g, W - .1, .12, 1.5, K, 0, y0 + 2.72, zf + 1.2);   // black roof visor
    for (const x of [-.8, -.3, .3, .8]) B(g, .22, .14, .06, 0xf0f0e8, x, y0 + 2.75, zf + .01);            // roof lamps
    for (const x of [-1.15, 1.15]) B(g, .14, .1, .1, 0xf09020, x, y0 + 2.9, zf + .3);                        // orange markers
    for (const s of [-1, 1]) { B(g, .04, .85, .95, GLASS, s * (W / 2 + .005), y0 + 1.95, zf + .75); B(g, .05, .5, D, K, s * (W / 2 + .02), y0 + .05, zf + D / 2); }   // door windows, black lower trim
    for (const s of [-1, 1]) decal(g, D - .1, 2.3, mixDoor, s * (W / 2 + .07), y0 + 1.1, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    decal(g, 1.9, .24, mixBanner, 0, y0 + 1.22, zf - .075, Math.PI);
    decal(g, 1.7, .9, mixGrille, 0, y0 + .6, zf - .07, Math.PI);
    for (const s of [-1, 1]) { B(g, .42, .3, .08, 0x2a2c2e, s * (W / 2 - .3), y0 + .48, zf - .02); B(g, .3, .22, .04, 0xf09020, s * (W / 2 - .3), y0 + .48, zf - .07); }   // orange indicator blocks
    B(g, W + .05, .42, .35, wh, 0, y0 - .25, zf + .12); for (const s of [-1, 1]) B(g, .38, .16, .05, 0xf4f4ea, s * .8, y0 - .2, zf - .08);   // white bumper, lamps
    B(g, W - .5, .14, .1, 0x2a2c2e, 0, y0 - .48, zf + .02); B(g, .55, .2, .05, 0xf4f4f0, 0, y0 - .25, zf - .08);
    mirrors(g, W, zf, y0 + 1.7); steps(g, W, zf + .85);
    // chassis, axles 8x4: two steer axles, two driven axles
    chassis(g, zf + .3, 4.9); tank(g, zf + 3.3, -1.0);
    axle(g, zf + 1.3, .52, 1.0, false, "#9aa0a4"); axle(g, zf + 3.0, .52, 1.0, false, "#9aa0a4"); axle(g, 2.6, .52, .88, true); axle(g, 3.95, .52, .88, true);
    for (const z of [zf + 1.3, zf + 3.0]) for (const s of [-1, 1]) { const f = B(g, .5, .1, 1.3, wh, s * 1.05, 1.25, z); }   // white front wings
    for (const s of [-1, 1]) { B(g, .5, .1, 2.6, wh, s * 1.05, 1.3, 3.3); B(g, .06, .14, 2.4, 0xc9ccce, s * 1.22, .95, zf + 5.0); B(g, .06, .14, 2.4, 0xc9ccce, s * 1.22, .65, zf + 5.0); }   // rear wings, side guards
    B(g, .3, .45, .5, 0xe6b21c, 1.15, 1.1, zf + 4.6);                                                         // yellow box
    // water tank behind the cab
    { const wt = C(g, .5, 1.9, wh, 0, y0 + 1.95, zf + 2.45, 16); wt.rotation.z = Math.PI / 2; for (const x of [-.95, .95]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), wh); e.scale.x = .25; e.position.set(x, y0 + 1.95, zf + 2.45); g.add(e); }
      B(g, 2.2, .1, 1.1, 0x2a2c2e, 0, 1.4, zf + 2.6); }
    B(g, 2.3, .14, 7.3, 0x8f9396, 0, 1.38, .95);                                                               // sub-frame
    // drum: lathe along the tilted axis, front pedestal and rear roller frame
    const prof = [[0, 0], [.42, .02], [.8, .12], [1.08, .45], [1.2, 1.2], [1.2, 2.6], [1.1, 3.5], [.9, 4.4], [.66, 5.2], [.5, 5.7], [.52, 5.85]].map(([r, y]) => new THREE.Vector2(r, y));
    const dg = new THREE.LatheGeometry(prof, 28); dg.rotateX(Math.PI / 2);
    const tilt = new THREE.Group(); tilt.position.set(0, 2.55, -2.05); tilt.rotation.x = -.2; g.add(tilt);
    const drum = new THREE.Mesh(dg, new THREE.MeshPhongMaterial({ map: drumTex, shininess: 30, specular: 0x222222, side: THREE.DoubleSide })); drum.castShadow = true; drum.rotation.z = mixN++ * 1.7; tilt.add(drum);
    for (const zz of [1.2, 2.6]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.21, .035, 6, 28), L(0xd8d8d2)); rib.position.z = zz; drum.add(rib); }
    { const rr = new THREE.Mesh(new THREE.TorusGeometry(.62, .09, 8, 24), L(0x8a8d90)); rr.position.z = 5.0; tilt.add(rr); }   // roller track
    const dark = new THREE.Mesh(new THREE.CircleGeometry(.5, 16), L(0x2a2826)); dark.position.z = 5.84; tilt.add(dark);
    B(g, 1.2, 1.2, .5, 0x9a9da0, 0, 1.95, -2.25); B(g, 1.0, .6, .9, 0x6f7275, 0, 1.75, -1.6);                 // front pedestal + gearbox
    for (const s of [-1, 1]) { const p = B(g, .2, 2.4, .25, 0xb8bbbd, s * .75, 2.5, 4.1); p.rotation.z = s * .12; }   // rear roller frame legs
    B(g, 1.9, .2, .3, 0xb8bbbd, 0, 3.6, 4.15);
    // hopper, chute, platform, ladder
    const GR = L(0x8d8e8c);
    { const hp = new THREE.Mesh(new THREE.CylinderGeometry(.75, .25, 1.0, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0x8d8e8c, side: THREE.DoubleSide })); hp.position.set(0, 4.55, 4.6); hp.rotation.x = .25; hp.castShadow = true; g.add(hp);
      B(g, 1.3, .55, .08, 0x2a2b2c, 0, 5.05, 4.25); }                                                        // hopper + black back plate
    B(g, .95, .38, .06, 0xe0c14a, 0, 3.85, 4.98);                                                            // yellow plate
    { const ch = B(g, .5, .08, 1.6, GR, 0, 2.6, 5.15); ch.rotation.x = .75; for (const s of [-1, 1]) { const w = B(g, .05, .22, 1.6, GR, s * .25, 2.7, 5.15); w.rotation.x = .75; } }   // chute
    B(g, 1.9, .06, .9, 0x7a7d80, 0, 3.75, 4.55);                                                             // platform
    for (const s of [-1, 1]) { B(g, .05, 1.0, .05, 0xc9ccce, s * .95, 4.3, 4.95); }  B(g, 1.95, .05, .05, 0xc9ccce, 0, 4.8, 4.95);   // rails
    for (const x of [.6, 1.0]) B(g, .05, 2.6, .05, 0xc9ccce, x, 2.45, 5.05); for (let y = 1.4; y < 3.7; y += .38) B(g, .45, .04, .04, 0xc9ccce, .8, y, 5.05);   // ladder
    B(g, 2.3, .3, .3, 0xeeeeea, 0, .95, 4.95); for (const s of [-1, 1]) { B(g, .5, .55, .05, 0x1b1b1b, s * .95, .8, 4.8); B(g, .3, .16, .06, 0xf09020, s * .9, 1.2, 5.12); }
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.0, .16, .06), tail); t.position.set(0, 1.05, 5.13); g.add(t);
    return { g, tail, hl: 5.5, drum, spin: dt => { drum.rotation.z += dt * 1.1; } };
  };

  /* (v160, ảnh ledat) DFAC / TMT Cửu Long medium flatbed carrying Vissai jumbo cement bags out of KHO K3, K4: boxy dark-green cab
     (or white), silver band with "DFAC" under the windscreen, TMT grille, black bumper, yellow plate, tube mirror frames, white swoosh
     on the door; tall rusty steel headboard, flat steel bed with stake pockets, 2 axles (single front, dual rear); 6 white bags with lifting loops. */
  const bagTex = T(256, 256, (c, w, h) => { c.fillStyle = "#e9e7e0"; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 50; k++) { c.fillStyle = `rgba(120,115,105,${Math.random() * .12})`; c.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 30, 2 + Math.random() * 30); }
    c.strokeStyle = "rgba(150,145,135,.5)"; c.lineWidth = 2; for (const x of [40, 216]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.globalAlpha = .6; c.fillStyle = "#d8582a"; c.font = `800 26px ${F}`; c.textAlign = "center"; c.fillText("THE VISSAI", w / 2, 100); c.font = `900 40px ${F}`; c.fillText("PCB 40", w / 2, 146); c.font = `700 16px ${F}`; c.fillText("1.500 kg", w / 2, 176);
    c.fillStyle = "#e0a030"; c.beginPath(); c.moveTo(w / 2 - 14, 60); c.lineTo(w / 2, 36); c.lineTo(w / 2 + 14, 60); c.fill(); });
  const bagGeo = (() => { const g = new THREE.BoxGeometry(1.08, 1.15, 1.08, 4, 4, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = 1 + .07 * Math.cos(y / .575 * Math.PI / 2), top = y > .5 ? .9 : 1;
      p.setXYZ(i, x * t * top, y, z * t * top); } g.computeVertexNormals(); return g; })();
  const bagMat = new THREE.MeshLambertMaterial({ map: bagTex });
  const jumboBag = (par, x, y, z, ry) => { const b = new THREE.Mesh(bagGeo, bagMat); b.position.set(x, y + .575, z); b.rotation.y = ry; b.castShadow = true; par.add(b);
    for (const [dx, dz] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 4, 8, Math.PI), L(0xdedbd2)); l.position.set(x + dx, y + 1.17, z + dz); l.rotation.y = ry + (dx * dz > 0 ? .8 : -.8); par.add(l); }
    const top = new THREE.Mesh(new THREE.ConeGeometry(.32, .22, 8), L(0xdedbd2)); top.position.set(x, y + 1.24, z); par.add(top); return b; };
  const dfacCab = (g, zf, col) => { const W = 2.2, D = 1.75, y0 = .95, paint = P(col), dark = col === 0x1f4a3c;
    cabShell(g, [[zf, y0], [zf, y0 + 1.25], [zf + .06, y0 + 1.42], [zf + .18, y0 + 2.25], [zf + .3, y0 + 2.36], [zf + D, y0 + 2.36], [zf + D, y0]], W, paint);
    const ws = B(g, W - .22, .95, .05, GLASS, 0, y0 + 1.85, zf + .12); ws.rotation.x = -.13;
    for (const s of [-1, 1]) { B(g, .04, .75, .7, GLASS, s * (W / 2 + .005), y0 + 1.8, zf + .62); B(g, .04, .55, .3, GLASS, s * (W / 2 + .005), y0 + 1.85, zf + 1.45); }
    const sd = cabSide("dfac" + col, (c, w, h) => { c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 3; c.strokeRect(18, 40, 150, 180);
      c.fillStyle = dark ? "#f2f2ee" : "#2a64b8"; c.beginPath(); c.moveTo(40, 150); c.lineTo(160, 112); c.lineTo(110, 150); c.lineTo(150, 140); c.lineTo(70, 176); c.fill();
      if (!dark) { c.fillStyle = "#e8c030"; c.beginPath(); c.moveTo(40, 170); c.lineTo(160, 130); c.lineTo(160, 138); c.lineTo(45, 178); c.fill(); }
      c.strokeStyle = dark ? "#f2f2ee" : "#333"; c.lineWidth = 2; c.beginPath(); c.arc(86, 206, 20, 0, 7); c.stroke(); c.fillStyle = c.strokeStyle; c.font = "700 11px sans-serif"; c.textAlign = "center"; c.fillText("4495", 86, 210); });
    for (const s of [-1, 1]) decal(g, D - .1, 2.2, sd, s * (W / 2 + .07), y0 + 1.1, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    const fr = T(256, 192, (c, w, h) => { c.fillStyle = dark ? "#1f4a3c" : "#f0f0ec"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#c7cacb"; c.fillRect(0, 0, w, 52); c.fillStyle = "#8d9194"; for (const x of [20, 176]) for (let y = 14; y < 44; y += 9) c.fillRect(x, y, 60, 4);
      c.fillStyle = "#5a5e62"; c.font = `900 30px ${F}`; c.textAlign = "center"; c.fillText("DFAC", w / 2, 38);
      c.fillStyle = "#b9bcbe"; c.fillRect(64, 118, 128, 46); c.fillStyle = "#3a3d40"; for (let y = 124; y < 160; y += 8) c.fillRect(70, y, 116, 4);
      c.fillStyle = "#d7d9db"; c.beginPath(); c.ellipse(w / 2, 108, 18, 10, 0, 0, 7); c.fill(); c.fillStyle = "#333"; c.font = "700 10px sans-serif"; c.fillText("TMT", w / 2, 112);
      c.fillStyle = dark ? "#e8e8e4" : "#555"; c.font = "italic 700 13px sans-serif"; c.fillText("CUULONG", 205, 92); });
    decal(g, W - .1, 1.6, fr, 0, y0 + .65, zf - .075, Math.PI);
    for (const s of [-1, 1]) { B(g, .5, .3, .08, 0xdfe3e6, s * (W / 2 - .38), y0 + .12, zf - .02); B(g, .12, .1, .04, 0xf0a020, s * (W / 2 - .05), y0 + .12, zf - .06); }
    B(g, W + .1, .38, .35, 0x1b1c1e, 0, y0 - .25, zf + .1); for (const s of [-1, 1]) B(g, .22, .12, .05, 0xeeeeea, s * .85, y0 - .2, zf - .09);   // black bumper + fog lamps
    B(g, .42, .28, .05, 0xf0c020, -.3, y0 - .22, zf - .1);                                                                // yellow plate
    // tube mirror frames sticking out ahead of the doors
    for (const s of [-1, 1]) { B(g, .04, .04, .7, 0x8d9194, s * (W / 2 + .3), y0 + 2.2, zf + .1); B(g, .04, 1.2, .04, 0x8d9194, s * (W / 2 + .3), y0 + 1.6, zf - .25); B(g, .34, .04, .04, 0x8d9194, s * (W / 2 + .15), y0 + 2.2, zf + .45);
      B(g, .08, .5, .26, 0x1e1f21, s * (W / 2 + .42), y0 + 1.75, zf - .2); }
    steps(g, W, zf + .7, 0x1b1c1e);
    for (const s of [-1, 1]) B(g, .4, .12, 1.1, 0x1b1c1e, s * .95, 1.15, zf + .85);                                       // front wings
    return { W }; };
  const dfacFlat = (col = 0x1f4a3c, bed = 0x8f9396) => {
    const g = new THREE.Group(), tail = tailM(), zf = -4.1;
    dfacCab(g, zf, col);
    chassis(g, zf + .3, 3.9, .8); tank(g, zf + 2.6, -.95); exhaust(g, .9, zf + 1.95, 2.1);
    axle(g, zf + 1.1, .48, .92, false, "#8f9396"); axle(g, 2.25, .48, .8, true, "#8f9396");
    const bm = L(bed), z0 = -2.05, z1 = 4.05, zm = (z0 + z1) / 2, BY = 1.25;
    B(g, 2.36, .14, z1 - z0, bm, 0, BY, zm);                                                                               // deck
    for (const s of [-1, 1]) { B(g, .12, .22, z1 - z0, bm, s * 1.16, BY - .08, zm); for (let z = z0 + .5; z < z1; z += .9) B(g, .14, .26, .12, bm, s * 1.2, BY - .2, z); }   // side rail + stake pockets
    B(g, 2.2, .2, z1 - z0, 0x2a2b2d, 0, BY - .2, zm);                                                                      // cross members
    { const hb = T(128, 128, (c, w, h) => { c.fillStyle = "#7e7a72"; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${130 + k % 3 * 20},${80 + k % 4 * 10},40,${.15 + (k % 4) * .08})`; c.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 16, 6 + Math.random() * 30); } });
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, .1), [L(bed), L(bed), L(bed), L(bed), new THREE.MeshLambertMaterial({ map: hb }), new THREE.MeshLambertMaterial({ map: hb })]); head.position.set(0, BY + .95, z0 + .05); head.castShadow = true; g.add(head);
      for (const s of [-1, 1]) B(g, .1, 1.8, .12, bm, s * 1.15, BY + .95, z0 + .05); B(g, 2.36, .1, .14, bm, 0, BY + 1.85, z0 + .05); }
    for (const s of [-1, 1]) { B(g, .05, .05, 2.6, 0x6f7275, s * 1.05, .8, .6); B(g, .05, .05, 2.6, 0x6f7275, s * 1.05, .55, .6); }   // side under-run bars
    for (const s of [-1, 1]) { B(g, .5, .08, 1.0, 0x1b1c1e, s * .95, 1.08, 2.25); B(g, .45, .5, .04, 0x1b1b1b, s * .95, .75, 2.85); }   // rear wings + flaps
    B(g, 1.7, .25, .12, 0x2a2b2d, 0, .85, 4.1); for (const s of [-1, 1]) { B(g, .3, .14, .05, 0xf09020, s * .75, .95, 4.18); B(g, .14, .14, .05, 0xc02020, s * .52, .95, 4.18); }
    B(g, .4, .2, .04, 0xf0c020, 0, .8, 4.18);
    const load = new THREE.Group(); g.add(load);
    for (let k = 0; k < 3; k++) for (const x of [-.58, .58]) jumboBag(load, x, BY + .07, z0 + .75 + k * 1.2, (k + x) * .3);
    const t = new THREE.Mesh(new THREE.BoxGeometry(.6, .1, .04), tail); t.position.set(0, 1.08, 4.17); g.add(t);
    return { g, tail, hl: 4.3, load };
  };

  /* Shantui L58K wheel loader: rear engine hood with black grille + "SHANTUI" and plate, glazed ROPS cab, orange handrails,
     articulated front frame, Z-bar lift arms, toothed bucket, big lugged tyres on yellow rims. Returns boom/bucket for animation. */
  const lugTex = T(256, 64, (c, w, h) => { c.fillStyle = "#1d1e20"; c.fillRect(0, 0, w, h); c.fillStyle = "#2c2d30"; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 8, 0); c.lineTo(x + 16, h / 2); c.lineTo(x + 8, h); c.lineTo(x, h); c.lineTo(x + 8, h / 2); c.fill(); } });
  lugTex.wrapS = THREE.RepeatWrapping; lugTex.repeat.set(4, 1);
  const loaderRig = () => {
    const g = new THREE.Group(), Y = P(0xe8a81c), K = L(0x232426);
    const hood = B(g, 2.3, 1.45, 3.0, Y, 0, 1.95, 1.65); B(g, 2.2, .1, 2.8, Y, 0, 2.72, 1.65);
    for (const s of [-1, 1]) B(g, .04, .9, 1.4, 0x1e1f21, s * 1.16, 2.0, 2.0);                                     // side vents
    const back = T(256, 160, (c, w, h) => { c.fillStyle = "#232426"; c.fillRect(0, 0, w, h); c.fillStyle = "#33363a"; for (let y = 8; y < 90; y += 10) c.fillRect(20, y, w - 40, 5);
      c.fillStyle = "#e8e8e8"; c.font = `900 22px ${F}`; c.textAlign = "center"; c.fillText("SHANTUI", w / 2, 108); c.fillStyle = "#f2f2f0"; c.fillRect(70, 120, 116, 30); c.fillStyle = "#222"; c.font = `700 17px ${F}`; c.fillText("79CD-003.61", w / 2, 141); });
    decal(g, 2.2, 1.35, back, 0, 1.95, 3.17, 0);
    B(g, 2.6, .9, .55, K, 0, 1.0, 3.35); for (const s of [-1, 1]) { B(g, .3, .2, .06, 0xc8322b, s * .95, 1.15, 3.64); }   // counterweight, tail lamps
    const lbl = T(128, 48, (c, w, h) => { c.fillStyle = "#e8a81c"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8322b"; c.font = `900 28px ${F}`; c.fillText("L58K", 6, 34); c.fillStyle = "#222"; c.font = `800 16px ${F}`; c.fillText("B5", 92, 34); });
    for (const s of [-1, 1]) decal(g, .9, .34, lbl, s * 1.17, 2.25, 1.0, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    C(g, .14, 1.3, K, -.75, 3.25, 2.4, 10); C(g, .2, .5, K, .65, 2.95, 2.0, 10);                                  // exhaust, air filter
    // cab
    B(g, 1.95, .5, 1.95, K, 0, 2.8, .15);
    const cab = new THREE.Group(); cab.position.set(0, 3.05, .15); g.add(cab);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(cab, .12, 1.75, .12, Y, sx * .9, .88, sz * .9);
    B(cab, 1.95, .14, 1.95, Y, 0, 1.8, 0); B(cab, 2.1, .1, 2.2, Y, 0, 1.9, -.05);
    for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.55), new THREE.MeshPhongMaterial({ color: 0x8fb0bf, transparent: true, opacity: .45, shininess: 90, side: THREE.DoubleSide })); gl.position.set(s * .9, .9, 0); gl.rotation.y = Math.PI / 2; cab.add(gl);
      const gz = gl.clone(); gz.position.set(0, .9, s * .9); gz.rotation.y = 0; cab.add(gz); }
    B(cab, .6, .9, .5, K, 0, .45, .2);                                                                             // seat
    for (const s of [-1, 1]) { B(g, .06, 1.3, .06, 0xe0582a, s * 1.15, 3.3, 1.2); B(g, .06, .06, 1.4, 0xe0582a, s * 1.15, 3.95, .5); B(g, .06, 1.0, .06, 0xe0582a, s * 1.15, 3.45, -.2); }   // handrails
    B(g, .35, .06, .5, 0xd8d8d8, 1.05, 2.6, -.85);                                                                 // mirror
    // articulated front frame + tyres
    B(g, 1.5, .9, 1.6, K, 0, 1.5, -.8); B(g, 1.9, .5, 2.4, K, 0, 1.3, -2.1);
    for (const z of [-2.05, 1.85]) for (const s of [-1, 1]) { const tg = tyre(.92, .72); const w = new THREE.Mesh(tg, [TYRE][0]); w.position.set(s * 1.32, .92, z); w.castShadow = true; g.add(w);
      const f = new THREE.Mesh(new THREE.CircleGeometry(.55, 18), rimFace("#d6a326", 6)); f.position.set(s * 1.69, .92, z); f.rotation.y = s * Math.PI / 2; g.add(f);
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(.93, .93, .66, 24, 1, true), new THREE.MeshLambertMaterial({ map: lugTex })); lug.rotation.z = Math.PI / 2; lug.position.copy(w.position); g.add(lug); }
    for (const s of [-1, 1]) { const fe = B(g, .78, .1, 1.5, Y, s * 1.32, 1.95, -2.05); }                           // front fenders
    // lift arms + bucket (boom pivots at y 2.3 z -1.6 as before)
    const boom = new THREE.Group(); boom.position.set(0, 2.3, -1.6); g.add(boom);
    for (const s of [-1, 1]) { B(boom, .2, .5, 3.6, K, s * .78, 0, -1.75); const cy = C(boom, .09, 2.0, 0xc8cacc, s * .45, -.45, -1.0, 8); cy.rotation.x = Math.PI / 2 - .25; }
    B(boom, 1.75, .3, .35, K, 0, .1, -1.6); const zb = B(boom, .25, .4, 1.6, K, 0, .55, -1.9); zb.rotation.x = .4;
    const bucket = new THREE.Group(); bucket.position.set(0, 0, -3.4); boom.add(bucket);
    const BM = L(0x2f3133); B(bucket, 3.0, .1, 1.35, BM, 0, -.55, -.58); const bk = B(bucket, 3.0, 1.15, .1, BM, 0, 0, 0);
    const curve = B(bucket, 3.0, .1, .7, BM, 0, .5, -.3); curve.rotation.x = .6;
    for (const s of [-1, 1]) B(bucket, .1, 1.05, 1.35, BM, s * 1.5, -.05, -.58);
    B(bucket, 3.0, .08, .22, 0x8a8d8f, 0, -.58, -1.28); for (let k = 0; k < 7; k++) B(bucket, .12, .07, .3, 0x9a9d9f, -1.35 + k * .45, -.58, -1.45);
    const load = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), L(0x999999)); load.scale.set(1.35, .45, .6); load.position.set(0, -.25, -.6); bucket.add(load); load.visible = false;
    return { g, boom, bucket, load };
  };
  const loader = () => { const r = loaderRig(); r.boom.rotation.x = -.35; r.bucket.rotation.x = .35; return { g: r.g, hl: 4.8 }; };
  const pickup = () => { const g = new THREE.Group(), c = 0x8c7a62;
    B(g, 1.85, .8, 5.3, P(c), 0, .95, 0); B(g, 1.8, .75, 2.6, P(c), 0, 1.7, -.4); B(g, 1.82, .5, 2.4, GLASS, 0, 1.75, -.4); B(g, 1.7, .35, .1, 0x2a2c2e, 0, .9, -2.66);
    for (const z of [-1.65, 1.6]) for (const s of [-1, 1]) wheel(g, s * .88, z, .4, .3);
    return { g, hl: 2.7 }; };
  const excavator = () => { const g = new THREE.Group(), r = excavatorRig(); r.g.rotation.y = Math.PI; g.add(r.g); r.boom.rotation.x = -.25; r.arm.rotation.x = 1.35; r.bk.rotation.x = .5; return { g, hl: 2.6 }; };   // (v138) parked pose of the detailed rig, front = -z
  /* (v138) detailed hydraulic excavator (xe múc) with live joints: g (local +z = forward), house (slews), boom, arm, bk (bucket), ld (rock in the bucket).
     Undercarriage: track frames with idler / sprocket, rollers, shoe-plate texture. Upper: rounded counterweight, engine hood with grille and exhaust,
     cab with tinted glass in a frame, handrails, bent boom with twin lift rams, arm with its ram, bucket with teeth and a linkage. */
  const shoeT = T(64, 256, (c, w, h) => { c.fillStyle = "#2b2c2e"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = "#4a4b4e"; c.fillRect(0, y, w, 5); c.fillStyle = "#1c1d1f"; c.fillRect(0, y + 12, w, 3); } });
  const excavatorRig = (col = 0xf2b51d, brand = "") => { const g = new THREE.Group(), Y = P(col), DK = L(0x27292b), ST = L(0x55595d);
    const shoe = new THREE.MeshLambertMaterial({ map: shoeT }); shoeT.wrapT = THREE.RepeatWrapping; shoeT.repeat.set(1, 4);
    for (const s of [-1, 1]) { const x = s * 1.45;
      const tr = new THREE.Mesh(new THREE.BoxGeometry(.75, .82, 4.4), [DK, DK, shoe, shoe, DK, DK]); tr.position.set(x, .45, 0); tr.castShadow = true; g.add(tr);
      for (const z of [-2.2, 2.2]) { const w = C(g, .41, .76, DK, x, .45, z, 14); w.rotation.z = Math.PI / 2; const h = C(g, .26, .78, ST, x, .45, z, 10); h.rotation.z = Math.PI / 2; }
      B(g, .5, .32, 3.6, 0x3c3e41, x, .55, 0); for (let k = 0; k < 5; k++) { const r = C(g, .12, .8, ST, x, .14, -1.6 + k * .8, 8); r.rotation.z = Math.PI / 2; } }
    B(g, 2.2, .5, 2.4, 0x3c3e41, 0, .75, 0); C(g, .9, .3, 0x3c3e41, 0, 1.05, 0, 18);                                         // car body + slew ring
    const house = new THREE.Group(); house.position.y = 1.2; g.add(house);
    B(house, 2.7, .25, 3.6, DK, 0, .13, -.3);                                                                                 // deck
    B(house, 2.6, 1.15, 2.0, Y, .1, .85, -1.0);                                                                               // engine housing
    const cw = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.15, 20, 1, false, Math.PI / 2, Math.PI), Y); cw.position.set(.1, .85, -2.0); cw.scale.z = .55; cw.castShadow = true; house.add(cw);   // rounded counterweight
    for (let k = 0; k < 5; k++) B(house, .05, .5, 1.2, DK, -.6 + k * .3, 1.2, -1.0);                                       // hood grille
    C(house, .07, .7, 0x333333, .8, 1.75, -1.4, 8); B(house, .9, .8, .9, Y, .85, .95, .55);                                   // exhaust, tool box on the right
    // cab on the left front: frame, tinted glass, roof, door handle
    const cab = new THREE.Group(); cab.position.set(-.75, .25, .55); house.add(cab);
    B(cab, 1.0, 1.75, 1.5, Y, 0, .88, 0); for (const [w, h, d, x, y, z] of [[1.02, 1.1, .02, 0, 1.05, .76], [.02, 1.0, 1.0, -.51, 1.1, .1], [.02, 1.0, 1.0, .51, 1.1, .1]]) B(cab, w, h, d, GLASS, x, y, z);
    B(cab, 1.06, .08, 1.56, DK, 0, 1.8, 0); B(cab, .04, 1.1, .04, DK, -.5, 1.05, .74); B(cab, .04, 1.1, .04, DK, .5, 1.05, .74);
    for (const z of [-.4, .9]) B(house, .04, .5, .04, 0xe6e6e6, 1.35, 1.65, z); B(house, .04, .04, 1.4, 0xe6e6e6, 1.35, 1.9, .25);   // handrail
    if (brand) { const bt = T(256, 64, (c, w, h) => { c.fillStyle = "#" + col.toString(16).padStart(6, "0"); c.fillRect(0, 0, w, h); c.fillStyle = "#1d1d1d"; c.font = `900 40px ${F}`; c.textAlign = "center"; c.fillText(brand, w / 2, 46); });
      for (const sx of [-1, 1]) decal(house, 1.6, .4, bt, .1 + sx * 1.32, 1.0, -1.1, sx * Math.PI / 2); }
    // boom: bent (rises then falls), twin lift rams from the deck; arm with its ram; bucket with teeth
    const boom = new THREE.Group(); boom.position.set(.25, 1.35, .95); house.add(boom);
    const seg = (p, a, b, w, h, m) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz); const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.lookAt(o.position.x + dx, o.position.y + dy, o.position.z + dz); o.castShadow = true; p.add(o); return o; };
    seg(boom, [0, 0, 0], [0, 1.15, 2.9], .62, .7, Y); seg(boom, [0, 1.15, 2.9], [0, 0, 5.4], .55, .58, Y); C(boom, .3, .7, DK, 0, 1.15, 2.9, 12).rotation.z = Math.PI / 2;
    for (const sx of [-.42, .42]) { seg(boom, [sx, -.55, .6], [sx, .45, 2.3], .18, .18, ST); seg(boom, [sx, .3, 1.9], [sx, .75, 2.55], .12, .12, 0xcfd3d6); }   // lift rams (barrel + rod)
    seg(boom, [0, 1.55, 2.6], [0, .75, 5.0], .17, .17, ST);                                                                    // arm ram
    const arm = new THREE.Group(); arm.position.set(0, 0, 5.4); boom.add(arm);
    seg(arm, [0, .35, -.4], [0, 0, 3.4], .44, .52, Y); C(arm, .22, .6, DK, 0, 0, 0, 10).rotation.z = Math.PI / 2; seg(arm, [0, .55, .2], [0, .3, 2.7], .14, .14, ST);   // arm + bucket ram
    const bk = new THREE.Group(); bk.position.set(0, 0, 3.4); arm.add(bk);
    B(bk, 1.2, .7, .12, DK, 0, -.35, .62); B(bk, 1.2, .12, .75, DK, 0, -.7, .28); for (const sx of [-.6, .6]) { const sd = B(bk, .06, .7, .8, DK, sx, -.35, .3); sd.rotation.x = .1; }
    for (let k = 0; k < 5; k++) B(bk, .1, .1, .28, 0x8a8d90, -.48 + k * .24, -.72, -.2); C(bk, .16, .5, ST, 0, 0, 0, 10).rotation.z = Math.PI / 2;
    const ld = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6), L(0x8f8d88)); ld.position.set(0, -.25, .3); ld.scale.y = .7; bk.add(ld); ld.visible = false;
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, house, boom, arm, bk, ld }; };

  /* (v163, ảnh ledat) DACINCO tractor + lowboy semitrailer carrying 2 concrete tetrapods (cấu kiện bê tông):
     green Howo A7 high-roof cab with black side fairings and the DACINCO door badge, 6x4; grey lowboy with a gooseneck (strapped green drum),
     long flat deck with a red underrun rail, 3 rear axles and two tall folding ramps standing up at the back. Front = -z. */
  const TETRA_M = new THREE.MeshLambertMaterial({ color: 0xb3b1aa });
  const tetraGeo = (() => { let G = null; return () => G || (G = (() => {
    const leg = new THREE.CylinderGeometry(.52, .8, 1.55, 14, 1, false), parts = [], up = new THREE.Vector3(0, 1, 0);
    const dirs = [[0, 1, 0]]; for (let k = 0; k < 3; k++) { const a = k * 2.0944 + .5236; dirs.push([.9428 * Math.cos(a), -.3333, .9428 * Math.sin(a)]); }
    for (const d of dirs) { const v = new THREE.Vector3(...d), gq = leg.clone(); gq.translate(0, .78, 0); gq.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, v))); parts.push(gq); }
    const core = new THREE.SphereGeometry(.86, 14, 10); parts.push(core);
    const P = [], N = []; for (const p of parts) { const q = p.index ? p.toNonIndexed() : p; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); return g; })()); })();
  const TETRA_Y = 1.07;   // centre height when it stands on three legs
  const tetra = (p, x, y, z, ry = 0, s = 1) => { const m = new THREE.Mesh(tetraGeo(), TETRA_M); m.position.set(x, y + TETRA_Y * s, z); m.rotation.y = ry; m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const dacDoor = T(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 3; c.strokeRect(20, 26, 150, 200);
    c.fillStyle = "#f7f7f4"; c.fillRect(176, 112, 70, 92); c.fillStyle = "#1d4f9c"; c.beginPath(); c.moveTo(190, 176); c.lineTo(211, 126); c.lineTo(232, 176); c.fill(); c.fillStyle = "#2ea85a"; c.fillRect(218, 150, 9, 26);
    c.fillStyle = "#1d3f86"; c.font = `800 12px ${F}`; c.textAlign = "center"; c.fillText("DACINCO", 211, 194);
    c.fillStyle = "#f7f7f4"; c.fillRect(40, 150, 112, 36); c.fillStyle = "#1d4f9c"; c.font = `900 22px ${F}`; c.fillText("DACINCO", 96, 177); });
  const a7Grille = T(256, 160, (c, w, h) => { c.fillStyle = "#2a2c2f"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8bdc1"; for (let y = 22; y < 120; y += 16) c.fillRect(20, y, w - 40, 6);
    c.fillStyle = "#3a8a4e"; c.fillRect(0, 0, w, 14); c.fillStyle = "#dfe2e4"; c.font = `900 22px ${F}`; c.textAlign = "center"; c.fillText("H O W O", w / 2, 150); });
  const a7Cab = (g, zf, col) => { const W = 2.5, D = 2.3, y0 = 1.1, paint = P(col);
    cabShell(g, [[zf, y0], [zf, y0 + 1.3], [zf + .1, y0 + 1.62], [zf + .3, y0 + 2.6], [zf + .5, y0 + 2.8], [zf + 1.0, y0 + 3.05], [zf + D, y0 + 3.05], [zf + D, y0]], W, paint);   // high roof
    const ws = B(g, W - .25, 1.0, .05, GLASS, 0, y0 + 2.1, zf + .2); ws.rotation.x = -.2;
    for (const k of [0, 1, 2, 3, 4]) B(g, W - .5, .04, .5, P(col === 0x2f7d4b ? 0x26693e : col), 0, y0 + 3.07, zf + 1.05 + k * .25);   // roof ribs
    for (const s of [-1, 1]) { B(g, .04, .8, .95, GLASS, s * (W / 2 + .005), y0 + 2.0, zf + .8); decal(g, D - .1, 2.4, dacDoor, s * (W / 2 + .07), y0 + 1.2, zf + D / 2 - .05, s > 0 ? Math.PI / 2 : -Math.PI / 2);
      B(g, .08, 3.0, .45, 0x161718, s * (W / 2 + .02), y0 + 1.45, zf + D + .18); }   // black side fairings behind the doors
    decal(g, 1.9, 1.15, a7Grille, 0, y0 + .7, zf - .07, Math.PI);
    lamps(g, W, zf, y0 + .02); B(g, W + .05, .42, .35, 0x26292c, 0, y0 - .25, zf + .12); B(g, .5, .22, .06, 0xf0c020, 0, y0 - .25, zf - .08);
    mirrors(g, W, zf, y0 + 1.75); steps(g, W, zf + .85);
    return { W }; };
  /* (v164) 14 t forklift (xe nâng, ảnh trước kho): red body with a big rounded rear counterweight (two oval openings, logo, blue paint
     marks, yellow plate 79LA 0494), black overhead guard, exhaust stack with perforated guard at rear-left, air cleaner by the cab,
     tall black 2-stage mast with chains and long forks, big dual front tyres, side steps, louvred side panel, "140" on the side.
     Front (forks) = -z, ground y = 0, centred so hl covers forks + counterweight. */
  const forklift = () => {
    const g = new THREE.Group(), f = new THREE.Group(); f.position.z = .85; g.add(f);
    const R = P(0xc8231d), K = L(0x1c1d1f), KM = P(0x232427), W = 2.3;
    // chassis / lower body
    B(f, W, .85, 3.1, R, 0, .95, -.15); B(f, W - .5, .3, 3.0, K, 0, .45, -.1);
    // counterweight: extruded side profile, rounded rear
    cabShell(f, [[1.25, .3], [1.25, 1.95], [2.15, 1.95], [2.55, 1.82], [2.82, 1.5], [2.92, 1.05], [2.85, .6], [2.6, .3]], W + .1, R);
    const rear = T(256, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#121314";
      for (const x of [70, 186]) { c.beginPath(); c.ellipse(x, 62, 34, 18, 0, 0, 7); c.fill(); }
      c.fillStyle = "#e8e8e8"; c.beginPath(); c.arc(w / 2, 62, 16, 0, 7); c.fill(); c.fillStyle = "#c8231d"; c.font = `900 15px ${F}`; c.textAlign = "center"; c.fillText("JAC", w / 2, 67);
      c.fillStyle = "#2a62c8"; c.fillRect(28, 100, 22, 7); c.fillRect(205, 96, 18, 9);
      c.fillStyle = "#f2c81e"; c.fillRect(82, 112, 92, 34); c.strokeStyle = "#222"; c.lineWidth = 2; c.strokeRect(83, 113, 90, 32);
      c.fillStyle = "#111"; c.font = `800 13px ${F}`; c.fillText("79LA", w / 2, 127); c.fillText("0494", w / 2, 142); });
    decal(f, 1.9, 1.2, rear, 0, 1.12, 2.95, 0);
    for (const s of [-1, 1]) { B(f, .22, .14, .06, 0xb01818, s * .95, 1.72, 2.6); B(f, .2, .12, .06, 0xf0a020, s * .7, 1.72, 2.62); }   // rear lamps
    // engine hood + side louvred door + "140"
    B(f, W - .1, .5, 1.4, R, 0, 1.6, .55);
    const side = T(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3; c.strokeRect(8, 8, 150, 108);
      c.fillStyle = "rgba(0,0,0,.6)"; for (let y = 22; y < 104; y += 11) c.fillRect(24, y, 118, 5);
      c.fillStyle = "#fff"; c.font = `900 40px ${F}`; c.fillText("140", 172, 76); });
    for (const s of [-1, 1]) decal(f, 2.4, 1.2, side, s * (W / 2 + .07), 1.3, .55, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    // fenders over the front tyres, side steps
    for (const s of [-1, 1]) { B(f, .75, .08, 1.5, R, s * 1.2, 1.38, -1.35); B(f, .75, .35, .08, R, s * 1.2, 1.22, -2.07);
      B(f, .35, .06, .45, K, s * (W / 2 + .12), .62, -.35); B(f, .3, .06, .4, K, s * (W / 2 + .08), 1.02, -.3); }
    // floor, seat, steering column + wheel, dash
    B(f, W - .3, .12, 1.4, K, 0, 1.45, -.8); B(f, .75, .5, .6, KM, 0, 1.75, .05); B(f, .75, .7, .14, KM, 0, 2.15, .32);
    const col = B(f, .1, .8, .1, K, 0, 1.85, -1.05); col.rotation.x = -.45; const sw = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 6, 16), L(0x111111)); sw.position.set(0, 2.2, -.88); sw.rotation.x = -1.1; f.add(sw);
    B(f, W - .4, .45, .25, K, 0, 1.7, -1.4);
    // overhead guard
    for (const sx of [-1, 1]) { const fp = B(f, .1, 1.7, .1, K, sx * .98, 2.3, -1.25); fp.rotation.x = .12; B(f, .1, 1.55, .1, K, sx * .98, 2.72, .7); }
    B(f, 2.05, .08, 2.1, K, 0, 3.15, -.25); for (let k = 0; k < 6; k++) B(f, 1.9, .06, .07, 0x2b2c2e, 0, 3.2, -1.15 + k * .36);
    for (const s of [-1, 1]) { B(f, .16, .12, .1, 0xf1f1e6, s * .9, 3.1, -1.35); }   // work lamps
    B(f, .35, .2, .2, 0xf0a020, .8, 3.28, .55);                                       // beacon
    // air cleaner canister (beside the cab) + exhaust stack with perforated guard (rear-left)
    C(f, .2, .7, 0x2c2d30, 1.0, 2.25, .2, 12).rotation.x = Math.PI / 2; C(f, .07, .5, K, 1.0, 2.7, .2, 8);
    C(f, .07, 1.6, 0x333333, -1.0, 2.6, 1.15, 8);
    const perf = T(64, 64, (c, w, h) => { c.fillStyle = "#3b3d40"; c.fillRect(0, 0, w, h); c.fillStyle = "#151617"; for (let y = 4; y < h; y += 8) for (let x = 4 + (y / 8 % 2) * 4; x < w; x += 8) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } });
    perf.wrapS = perf.wrapT = THREE.RepeatWrapping; perf.repeat.set(3, 2);
    const pg = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .8, 12), new THREE.MeshLambertMaterial({ map: perf })); pg.position.set(-1.0, 2.5, 1.15); f.add(pg);
    // tyres: dual front (drive), single rear (steer)
    axle(f, -1.35, .62, 1.0, true, "#c8231d"); axle(f, 1.75, .56, .95, false, "#c8231d");
    // mast (2 stages), chains, tilt cylinders, carriage + forks
    const mz = -2.35, MH = 4.6;
    for (const s of [-1, 1]) { B(f, .16, MH, .26, KM, s * .62, MH / 2 + .2, mz); B(f, .12, MH - .4, .2, KM, s * .45, (MH - .4) / 2 + .5, mz - .12);
      B(f, .04, MH - .8, .05, 0x6b6e72, s * .2, (MH - .8) / 2 + 1.4, mz + .05);                                    // chains
      const tc = C(f, .07, 1.2, 0xbfc2c5, s * .75, 1.45, -1.85, 8); tc.rotation.x = Math.PI / 2 - .5; }
    for (const y of [.55, 2.3, MH + .1]) B(f, 1.4, .16, .22, KM, 0, y, mz);
    C(f, .12, MH - 1.2, 0x9ea2a6, 0, (MH - 1.2) / 2 + .8, mz + .1, 10);                                         // lift cylinder
    const cg = new THREE.Group(); cg.position.set(0, .2, mz - .3); f.add(cg);
    B(cg, 1.6, .16, .14, K, 0, .3, 0); B(cg, 1.6, .16, .14, K, 0, 1.2, 0); for (let k = 0; k < 5; k++) B(cg, .07, 1.1, .1, K, -.7 + k * .35, .75, -.02);
    B(cg, 1.2, .8, .06, K, 0, 1.7, -.02);                                                                      // load backrest
    for (const s of [-1, 1]) { B(cg, .2, 1.25, .1, 0x2a2b2d, s * .55, .65, -.08); B(cg, .2, .09, 2.5, 0x2a2b2d, s * .55, .05, -1.3); }
    return { g, hl: 3.75 };
  };
  const lowboy = (col = 0x2f7d4b) => {
    const g = new THREE.Group(), tail = tailM(), zf = -9.1, deck = 0x9a9d9a;
    a7Cab(g, zf, col); chassis(g, zf + .3, -2.6); tank(g, zf + 3.0); exhaust(g, -1.0, zf + 2.55, 2.6);
    B(g, .9, .6, .55, 0xbfc3c6, -1.0, 1.0, zf + 3.0);   // battery / air tanks box
    axle(g, zf + 1.25, .54, 1.02, false); axle(g, -4.35, .54, .88, true); axle(g, -3.0, .54, .88, true);
    C(g, .55, .12, 0x2a2b2d, 0, 1.3, -3.6, 16);   // fifth wheel
    // gooseneck: raised front deck with a strapped green drum
    const GY = 1.75; B(g, 2.45, .3, 3.6, deck, 0, GY, -3.55); for (const s of [-1, 1]) B(g, .1, .55, 3.6, deck, s * 1.2, GY - .2, -3.55);
    const dr = C(g, .45, 1.2, P(0x2f7a3a), .1, GY + .6, -4.4, 14); dr.rotation.z = Math.PI / 2; B(g, .06, .02, 1.0, 0xf0a020, .1, GY + 1.04, -4.4);
    const drop = B(g, 2.45, .32, 1.0, deck, 0, (GY + 1.25) / 2 + .02, -1.45); drop.rotation.x = .45;
    // main deck
    const DY = 1.28, z0 = -1.0, z1 = 8.9, zm = (z0 + z1) / 2;
    B(g, 2.5, .16, z1 - z0, deck, 0, DY, zm); for (const s of [-1, 1]) { B(g, .1, .5, z1 - z0, deck, s * 1.22, DY - .3, zm); for (let z = z0 + .6; z < z1; z += 1.1) B(g, .12, .55, .1, 0x7d807d, s * 1.2, DY - .35, z); B(g, .06, .1, z1 - z0 - 1, 0xc8332a, s * 1.1, .72, zm - .3); }
    for (let z = z0 + 1.5; z < z1 - 1; z += 2.2) for (const s of [-1, 1]) B(g, .18, .1, .08, 0xf08a20, s * 1.27, DY - .25, z);   // side marker lamps
    for (const z of [5.4, 6.7, 8.0]) axle(g, z, .5, .9, true, "#b8a36a");
    // folding ramps standing up at the back
    for (const s of [-1, 1]) { const rp = new THREE.Group(); rp.position.set(s * .8, DY + .1, z1 + .1); rp.rotation.x = -.18; g.add(rp);
      B(rp, .7, 2.9, .14, 0x4a4c48, 0, 1.45, 0); B(rp, .5, .6, .16, 0x8a4a2a, 0, 2.35, 0); for (const y of [.3, 1.0, 1.7]) B(rp, .75, .08, .2, 0x3a3c3a, 0, y, -.05);
      C(rp, .09, 1.0, 0x6a6c68, s * .2, .7, .3, 8); }
    B(g, 2.4, .3, .2, deck, 0, DY - .1, z1 + .2); B(g, .5, .25, .03, 0xffffff, 0, DY - .1, z1 + .31);   // rear beam + plate
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, .14, .06), tail); t.position.set(0, DY - .3, z1 + .32); g.add(t);
    // load: two tetrapods on timber bearers
    const load = new THREE.Group(); g.add(load);
    for (const [z, ry] of [[1.5, .3], [5.4, -.25]]) { for (const dz of [-1, 1]) B(load, 2.2, .14, .25, 0x7a5a3a, 0, DY + .15, z + dz); tetra(load, 0, DY + .2, z, ry, 1.15); }
    return { g, tail, hl: 9.2, load };
  };
  return { sinoDump, tanker, fotonDump, dongfeng, howoFlat, mixer, dfacFlat, lowboy, tetra, loader, forklift, loaderRig, pickup, excavator, excavatorRig };
})();

function placeVeh(make, x, z, heading) { const r = make(); r.g.position.copy(V3(x, 0, z)); r.g.rotation.y = -heading; scene.add(r.g); return r; }

/* ================= TRẠM CÂN 1 (ảnh): cream control house facing a long blue-framed weighbridge beside the port road ================= */
function buildWeighbridge() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.copy(V3(x, y, z)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const bx = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? lam(c) : c, x, y, z);   // w = site x, d = site z
  const T = (w, h, draw, rep) => canvasTex(w, h, draw, rep);
  const ZC = -213, PX = -9.2, PL = 18, PW = 3.4;                       // plate centre x, length (N-S), width
  // --- weighbridge: concrete deck on blue steel side girders, chain-post rail on the house side, striped end kerbs
  bx(PW, .32, PL, 0x8d8b85, PX, .38, ZC); for (const s of [-1, 1]) bx(.18, .55, PL, 0x2f6fb0, PX + s * (PW / 2 + .02), .28, ZC);
  for (let z = ZC - PL / 2 + 3; z < ZC + PL / 2; z += 3) bx(PW - .1, .02, .06, 0x6f6d68, PX, .55, z).castShadow = false;
  const kerbT = T(128, 32, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#1d1d1d" : "#f2c21a"; g.beginPath(); g.moveTo(k * 16, h); g.lineTo(k * 16 + 12, 0); g.lineTo(k * 16 + 28, 0); g.lineTo(k * 16 + 16, h); g.fill(); } }, [4, 1]);
  const kerbM = lam(0xffffff, { map: kerbT });
  for (const s of [-1, 1]) { bx(.35, .45, 8, kerbM, PX + s * 2.6, .22, ZC + PL / 2 + 4.5); bx(.35, .45, 8, kerbM, PX + s * 2.6, .22, ZC - PL / 2 - 4.5); }
  bx(.35, .45, 22, kerbM, PX - 4.6, .22, ZC);                          // kerb between the plate apron and the house garden
  { const ap = new THREE.Mesh(new THREE.PlaneGeometry(4.8, PL + 18), lam(0x9b968c)); ap.rotation.x = -Math.PI / 2; ap.position.copy(V3(PX, .02, ZC)); ap.receiveShadow = true; scene.add(ap); }   // muddy approach
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, PL + 10), lam(0x6f8a4a)); gr.rotation.x = -Math.PI / 2; gr.position.copy(V3(PX + 3.6, .03, ZC)); scene.add(gr); }       // grassy ditch toward the road
  for (let z = ZC - PL / 2 + .5; z <= ZC + PL / 2; z += 3.5) { bx(.12, 1.0, .12, 0xf2c21a, PX - PW / 2 - .5, .5, z); bx(.13, .25, .13, 0x1d1d1d, PX - PW / 2 - .5, .75, z); }
  { const pts = []; for (let z = ZC - PL / 2 + .5; z + 3.5 <= ZC + PL / 2 + .1; z += 3.5) for (let k = 0; k < 8; k++) { const a = z + k * 3.5 / 8, b = z + (k + 1) * 3.5 / 8, sag = t => .9 - .25 * Math.sin(t * Math.PI);
      pts.push(V3(PX - PW / 2 - .5, sag(k / 8), a), V3(PX - PW / 2 - .5, sag((k + 1) / 8), b)); }
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8a8a86 }))); }
  // --- control house: cream, maroon base + trim, two windows with sun ledges, LED weight display, STOP notice, floodlight, camera pole
  const HX = -16.4, HW = 4.2, HD = 7.0, HH = 3.5;                       // centre x, depth (x), length (z), height
  const frontT = T(700, 350, (g, w, h) => { const M = w / HD, Y = y => h - y * h / HH;
    g.fillStyle = "#f2e9c2"; g.fillRect(0, 0, w, h); g.fillStyle = "#9b3b3b"; g.fillRect(0, Y(.28), w, h); g.fillRect(0, Y(1.0), w, 3); g.fillRect(0, Y(2.35), w, 3);
    const win = (x, ww) => { g.fillStyle = "#e9ecea"; g.fillRect(x * M - 5, Y(2.3), ww * M + 10, 1.4 * h / HH + 10); g.fillStyle = "#a9d7db"; g.fillRect(x * M, Y(2.25), ww * M, 1.3 * h / HH);
      g.fillStyle = "#e9ecea"; g.fillRect(x * M + ww * M / 2 - 3, Y(2.25), 6, 1.3 * h / HH); g.fillRect(x * M, Y(1.85), ww * M, 5); g.fillStyle = "#4a4f52"; g.fillRect(x * M + 10, Y(1.6), 46, 26); };
    win(.8, 2.2); win(4.6, 1.5);
    g.fillStyle = "#2a2622"; g.fillRect(4.5 * M, Y(2.62), 1.6 * M, .28 * h / HH); g.fillStyle = "#ff5a3c"; g.font = `700 20px monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("888888 kg", 5.3 * M, Y(2.48));
    g.fillStyle = "#fff"; g.fillRect(3.45 * M, Y(2.2), .7 * M, .95 * h / HH); g.fillStyle = "#f2d21a"; g.fillRect(3.48 * M, Y(2.17), .64 * M, .18 * h / HH);
    g.fillStyle = "#1a1a1a"; g.font = `800 11px ${F}`; g.fillText("⚠ CHÚ Ý", 3.8 * M, Y(2.08)); g.fillStyle = "#f2d21a"; g.beginPath(); g.arc(3.8 * M, Y(1.7), 18, 0, Math.PI * 2); g.fill(); g.fillStyle = "#d8322b"; g.font = `800 10px ${F}`; g.fillText("STOP", 3.8 * M, Y(1.7));
    g.fillStyle = "#1a1a1a"; g.font = `700 8px ${F}`; g.fillText("KHU VỰC HẠN CHẾ", 3.8 * M, Y(1.42)); g.fillText("CẤM VÀO", 3.8 * M, Y(1.34));
    g.fillStyle = "#e4e6e6"; g.fillRect(2.4 * M, Y(3.25), 1.5 * M, .55 * h / HH); g.fillStyle = "#8a9096"; g.font = `800 20px ${F}`; g.fillText("TRẠM CÂN", 3.15 * M, Y(2.95)); });
  const sideT = T(256, 128, (g, w, h) => { g.fillStyle = "#f2e9c2"; g.fillRect(0, 0, w, h); g.fillStyle = "#9b3b3b"; g.fillRect(0, h * .92, w, h * .08); g.fillRect(0, h * .71, w, 2); g.fillRect(0, h * .33, w, 2); });
  const cream = lam(0xffffff, { map: sideT }), fr = lam(0xffffff, { map: frontT });
  bx(HW, HH, HD, [fr, cream, lam(0xe6dfc2), cream, cream, cream], HX, HH / 2, ZC);
  bx(HW + .2, .14, HD + .2, 0xd9d4c4, HX, HH + .07, ZC); for (const s of [-1, 1]) { bx(.12, .14, HD + .24, 0x9b3b3b, HX + s * (HW / 2 + .1), HH + .2, ZC); bx(HW + .24, .14, .12, 0x9b3b3b, HX, HH + .2, ZC + s * (HD / 2 + .1)); }                    // parapet + maroon trim
  for (const [z, d] of [[ZC - 1.6, 2.6], [ZC + 1.85, 2.0]]) bx(.55, .08, d, 0xefe7c6, HX + HW / 2 + .27, 2.55, z);                    // sun ledges over the windows
  bx(.25, .2, .3, 0x222222, HX + HW / 2 + .15, 3.05, ZC - .3);                                                                         // floodlight on the wall
  // (ảnh) a door on both short ends (toward the port and toward the exit): aluminium frame, curtain behind glass, concrete hood, step; a small window beside it
  { const curT = T(64, 128, (g, w, h) => { g.fillStyle = "#3d4a55"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x, 0, 4, h); } g.fillStyle = "#2a2f33"; g.fillRect(0, h * .55, w, h * .45); });
    for (const e of [-1, 1]) { const zf = ZC + e * (HD / 2 + .02), dx = HX + HW / 2 - 1.15;
      bx(1.1, 2.25, .06, 0xe6e8e8, dx, 1.27, zf); bx(.92, 2.1, .07, lam(0xffffff, { map: curT }), dx, 1.24, zf + e * .01).castShadow = false;
      bx(.04, .05, .08, 0xb0b4b6, dx + .3, 1.1, zf + e * .04).castShadow = false;
      bx(1.5, .08, .6, 0xefe7c6, dx, 2.55, zf + e * .3); bx(1.3, .15, .45, 0xb9b4a8, dx, .08, zf + e * .25).castShadow = false;
      const wx = HX - .55; bx(1.3, 1.05, .06, 0xe9ecea, wx, 1.75, zf); bx(1.18, .93, .07, 0xa9d7db, wx, 1.75, zf + e * .01).castShadow = false; bx(.05, .93, .08, 0xe9ecea, wx, 1.75, zf + e * .02).castShadow = false;
      bx(1.6, .08, .5, 0xefe7c6, wx, 2.42, zf + e * .25); } }
  bx(.08, 6.5, .08, 0x55595c, HX + HW / 2 - .3, 3.25, ZC + 3.2); bx(.35, .18, .18, 0xdddddd, HX + HW / 2 - .15, 6.5, ZC + 3.2);       // camera pole
  bx(.06, 1.6, .06, 0xd8322b, HX + HW / 2 + .05, .9, ZC + 1.2).castShadow = false;                                                    // red cable down the wall
  bx(HW + 2, .12, HD + 2.4, 0xbab6ac, HX, .06, ZC).castShadow = false;                                                                 // concrete apron round the house
  // palms and a flower bed round the house, parked motorbikes
  let pS = 31; const palm = (x, z, s) => { const p = coconutPalm(2.8 * s, pS++); p.position.copy(V3(x, 0, z)); scene.add(p); };   // (v132) small palms (nature.js)
  for (const [x, z, s] of [[HX + HW / 2 + .9, ZC + 4.0, 1.2], [HX + HW / 2 + .7, ZC + 4.9, .9], [HX + HW / 2 + 1.0, ZC - 4.2, 1.1], [HX - .5, ZC + 4.6, 1.0], [HX + HW / 2 + 1.2, ZC + 3.1, .7]]) palm(x, z, s);
  for (const [x, z, c] of [[HX - 1.0, ZC - 5.2, 0xb3261e], [HX - 1.8, ZC - 5.3, 0x2a2a2a]]) SCOOTER.park(scene, 0, 0, .1, SCOOTER.tone(c)).position.copy(V3(x, 0, z));   // motorbikes, clear of the door
  // TRẠM CÂN 1 sign post with a 400 W floodlight by the road, traffic light + horn at the entry end, speed 10 sign
  const sT = T(256, 96, (g, w, h) => { g.fillStyle = "#eef0f0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa"; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = "#555"; g.font = `800 40px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRẠM CÂN 1", w / 2, h / 2); });
  { const x = PX + 3.2, z = ZC + PL / 2 + 1; bx(.16, 6.4, .16, 0xdedede, x, 3.2, z); bx(.8, .8, .3, 0x222222, x - .2, 6.5, z);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .5), lam(0xffffff, { map: sT, side: THREE.DoubleSide })); p.position.copy(V3(x, 4.6, z)); p.rotation.y = Math.PI / 2; scene.add(p); }
  { const x = PX + 2.9, z = ZC - PL / 2 - 1.5; bx(.14, 4.4, .14, 0xcccccc, x, 2.2, z); bx(.35, 1.0, .3, 0x222222, x - .25, 3.4, z);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b2f })); l.position.copy(V3(x - .42, 3.7, z)); scene.add(l);
    bx(.3, .3, .4, 0xeeeeee, x, 4.0, z); }
  { const sp = T(128, 128, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = "#d8322b"; g.lineWidth = 14; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.fillStyle = "#111"; g.font = `800 56px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("10", 64, 68); });
    const x = PX - PW / 2 - 1.4, z = ZC - PL / 2 - 3; bx(.1, 2.6, .1, 0xd8322b, x, 1.3, z); const p = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), lam(0xffffff, { map: sp, transparent: true, alphaTest: .5, side: THREE.DoubleSide })); p.position.copy(V3(x, 2.5, z)); scene.add(p); }
  // cement tankers parked in the yard behind the house (as in the photos)
  placeVeh(VEH.tanker, -24.5, ZC + 2, 0); placeVeh(VEH.tanker, -29.5, ZC - 4, Math.PI);
}

/* ================= TRẠM CÂN 2 (v253, 2 ảnh ledat 27/12/2026): weighbridge between the weathered concrete wall and a corrugated screen fence along the port road.
   Road side of the fence: navy sheets, two yellow bands, white "CCR - TRẠM CÂN 2", a red/white steel bollard at each end. Lane side: bare grey sheets on
   three rails and steel posts. Plate flush with the concrete. North = exit (trucks leave the port northwards). ================= */
function buildWeighbridge2() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4127);
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.copy(V3(x, y, z)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const bx = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? lam(c) : c, x, y, z);
  const cyl = (r, h, c, x, y, z, r2 = r, n = 10) => mesh(new THREE.CylinderGeometry(r2, r, h, n), typeof c === "number" ? lam(c) : c, x, y + h / 2, z);
  const face = (w, h, tex, x, y, z, both) => { const m = mesh(new THREE.PlaneGeometry(w, h), lam(0xffffff, { map: tex, side: both ? THREE.DoubleSide : THREE.FrontSide }), x, y, z); m.rotation.y = -Math.PI / 2; m.castShadow = false; return m; };   // faces the road (west)
  const tube = (pts, r, mat, n = 14, k = 5) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), n, r, k), mat); m.castShadow = false; scene.add(m); return m; };
  const ZC = -213, PX = 15.4, PL = 18, PW = 3.4, WX = 18.35, FX = 13.1, FN = ZC + 9.8, FS = ZC - 9.8, FH = 2.35;

  // ---- ground: the carriageway is widened up to the fence, a gravel strip under it, pale concrete lane to the wall
  const ground = (pts, y, mat, ord, uv) => { const g = new THREE.BufferGeometry(), a = [], t = [];
    for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) { a.push(p[0], y, -p[1]); t.push(...uv(p)); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(a.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(t, 2));
    Object.assign(mat, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false }); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = ord; scene.add(m); };
  const conT = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = "#b9b5ab"; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 260; k++) { const r = 8 + rnd() * 60; g.fillStyle = `rgba(${rnd() < .5 ? "120,114,102" : "214,210,200"},${.03 + rnd() * .07})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r * .5, r * 1.4, 0, 0, 7); g.fill(); }
    for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(176,116,72,${.06 + rnd() * .1})`; g.beginPath(); g.ellipse(w * (.3 + rnd() * .5), rnd() * h, 20 + rnd() * 30, 60 + rnd() * 90, 0, 0, 7); g.fill(); }   // rusty stains
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(70,66,58,${.15 + rnd() * .3})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } });
  ground([[6.7, -176], [6.7, -254], [11.9, -238], [12.3, -232], [12.3, -194], [11.9, -188]], .042, lam(new THREE.Color("#8b8c88").getHex(), { map: NATURE.asphalt() }), -6, p => [p[0] / 7, p[1] / 7]);
  ground([[12.2, -186], [12.2, -240], [18.3, -240], [18.3, -186]], .044, lam(0xc9c6be, { map: conT }), -5, p => [(p[0] - 12.2) / 6.1, (p[1] + 240) / 54]);
  const grvT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = "#8d8a83"; g.fillRect(0, 0, w, h); for (let k = 0; k < 5200; k++) { const v = 90 + rnd() * 110 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }, [1, 1]);
  ground([[11.9, -190], [11.9, -236], [13.0, -234], [13.0, -192]], .046, lam(0xffffff, { map: grvT }), -4, p => [(p[0] - 11.9) / 1.2, p[1] / 5]);
  { const T = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = "#aaa69c"; g.fillRect(0, 0, w, h); for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${rnd() < .4 ? "168,112,72" : "90,86,78"},${.03 + rnd() * .07})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 34, 30 + rnd() * 90, 0, 0, 7); g.fill(); }
      g.strokeStyle = "rgba(60,58,52,.5)"; g.lineWidth = 1.5; for (const k of [1, 2]) { g.beginPath(); g.moveTo(0, h * k / 3); g.lineTo(w, h * k / 3); g.stroke(); }
      g.strokeStyle = "#12110f"; g.lineWidth = 9; g.strokeRect(3, 3, w - 6, h - 6); });   // the plate: flush, black gap all round
    const x0 = PX - PW / 2, x1 = PX + PW / 2, z0 = ZC - PL / 2, z1 = ZC + PL / 2; ground([[x0, z1], [x0, z0], [x1, z0], [x1, z1]], .048, lam(0xd2cfc8, { map: T }), -3, p => [(p[0] - x0) / PW, (p[1] - z0) / PL]); }

  // ---- weathered concrete wall with pilasters
  const wallT = canvasTex(1024, 256, (g, w, h) => { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#77705f"); G.addColorStop(.35, "#9a917b"); G.addColorStop(1, "#aaa087"); g.fillStyle = G; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 170; k++) { const x = rnd() * w, l = h * (.25 + rnd() * .75); const q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, `rgba(38,34,28,${.18 + rnd() * .3})`); q.addColorStop(1, "rgba(38,34,28,0)"); g.fillStyle = q; g.fillRect(x, 0, 2 + rnd() * 16, l); }
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(196,182,146,${.05 + rnd() * .1})`; g.fillRect(rnd() * w, h * (.3 + rnd() * .3), 6 + rnd() * 40, h * .6); } g.fillStyle = "rgba(30,28,24,.3)"; g.fillRect(0, h - 12, w, 12); g.fillRect(0, 0, w, 7); }, [4, 1]);
  bx(.22, 2.5, 60, lam(0xffffff, { map: wallT }), WX, 1.25, ZC); for (let z = ZC - 30; z <= ZC + 30; z += 3) bx(.36, 2.58, .3, 0x7d7564, WX - .1, 1.29, z);
  for (let z = ZC - 28.5; z < ZC - 4; z += 3) bx(.04, .5, .04, 0x5a4a3c, WX, 2.75, z).castShadow = false;                       // bracket irons on the top
  { const L = []; for (const y of [2.72, 2.95]) L.push(V3(WX, y, ZC - 28.5), V3(WX, y, ZC - 4.5)); scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(L), new THREE.LineBasicMaterial({ color: 0x4a423a }))); }
  // creepers and weeds: small leaf cards along the wall top and hanging from the shed roof
  const leaves = (col, n, at, s) => { const a = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let k = 0; k < n; k++) { const p = V3(...at()), z = s * (.6 + rnd() * .8); e.set(rnd() * 6, rnd() * 6, rnd() * 6); q.setFromEuler(e); for (const [i, j] of [[-1, 0], [0, -.6], [1, 0], [-1, 0], [1, 0], [0, .6]]) { v.set(i * z, j * z, 0).applyQuaternion(q).add(p); a.push(v.x, v.y, v.z); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, lam(col, { side: THREE.DoubleSide })); m.castShadow = true; scene.add(m); };
  const C1 = [[-191, 1.5], [-207, 2], [-222.5, 1.6], [-229, 2.6], [-236, 2.4]], clump = () => { const [z, w] = C1[rnd() * C1.length | 0], u = rnd() + rnd() - 1; return [WX + .35 + (rnd() - .3) * .5, 2.35 + rnd() * rnd() * 1.3 * (1 - Math.abs(u) * .6), z + u * w]; };
  leaves(0x4e7436, 420, clump, .13); leaves(0x6f8a45, 200, clump, .11);
  const hang = () => { const z = -205.5 + rnd() * 9; return [20.0 + rnd() * .5, 3.75 - rnd() * rnd() * 1.5, z]; }; leaves(0x6d5b3c, 300, hang, .1); leaves(0x57703a, 160, hang, .11);

  // ---- corrugated screen fence
  const ribs = (mat, back) => { const P = .2, D = .025, n = Math.round((FN - FS) / P), pr = []; for (let k = 0; k < n; k++) for (const [o, d] of [[0, 0], [.07, 0], [.1, D], [.17, D]]) pr.push([FN - k * P - o, d]); pr.push([FS, 0]);
    const a = [], t = [], u = z => (FN - z) / (FN - FS); for (let i = 0; i < pr.length - 1; i++) { const [z0, d0] = pr[i], [z1, d1] = pr[i + 1], x0 = FX + d0, x1 = FX + d1, V = [[x0, .08, z0], [x1, .08, z1], [x1, FH, z1], [x0, FH, z0]]; for (const j of back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const p = V[j]; a.push(p[0] + (back ? .012 : 0), p[1], -p[2]); t.push(u(p[2]), (p[1] - .08) / (FH - .08)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(t, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = !back; m.receiveShadow = true; scene.add(m); };
  const signT = canvasTex(2048, 240, (g, w, h) => { g.fillStyle = "#0f2f7c"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffc20e"; g.fillRect(0, h * .085, w, h * .065); g.fillRect(0, h * .845, w, h * .065);
    for (let x = 0; x < w; x += w / 98) { g.fillStyle = "rgba(0,0,20,.16)"; g.fillRect(x + 11, 0, 7, h); }
    g.fillStyle = "#f6f8fb"; g.font = `700 104px Arial, ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CCR - TRẠM CÂN 2", w / 2, h * .5); });
  ribs(lam(0xffffff, { map: signT }), false); ribs(lam(0x8b969c), true);
  for (const y of [.42, 1.2, 2.08]) bx(.05, .09, FN - FS, 0x98a2a7, FX + .075, y, ZC).castShadow = false;
  [[.2, 0xa7adaf], [3.6, 0xa7adaf], [6.8, 0xa7adaf], [10, 0xa08a66], [13.2, 0xb98a3c], [16.4, 0xb98a3c], [19.2, 0xa7adaf]].forEach(([d, c]) => cyl(.065, FH - .1, c, FX + .17, 0, FS + d));
  const bandT = canvasTex(32, 224, (g, w, h) => { for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "#b3121f" : "#f3f4f4"; g.fillRect(0, k * 32, w, 32); } });
  for (const z of [FN + .22, FS - .22]) { cyl(.17, 2.85, lam(0xffffff, { map: bandT }), FX, 0, z, .17, 18); cyl(.172, .03, 0xe9ebec, FX, 2.85, z, .172, 18); bx(.55, .03, .55, 0x4a4a48, FX, .06, z); }
  tube([[FX + .75, .1, ZC + .5], [FX + .5, .5, ZC + .6], [FX + .45, .52, ZC + 3], [FX + .45, .52, ZC + 6]], .03, lam(0xc3c0b6)); for (let k = 0; k < 8; k++) bx(.24, .03, .03, 0xc3c0b6, FX + .56, .55, ZC + 1.4 + k * .6).castShadow = false;   // pegged pipe leaning on the fence

  // ---- north end: red-brown sign post with lamp, electrical box, conduits, camera pole with traffic light and horn
  const red = lam(0xc4402c), org = lam(0xd2542f);
  { const x = WX - .28, z = -193.6; bx(.13, 8.2, .13, 0x7a2a22, x, 4.1, z);
    const sT = canvasTex(256, 176, (g, w, h) => { g.fillStyle = "#dfe2e0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8b9091"; g.lineWidth = 7; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = "#c8a42c"; g.font = `800 35px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRẠM CÂN 2", w / 2, h / 2 + 2); });
    face(1.35, .92, sT, x - .08, 4.95, z - .76, true); bx(.05, .05, 1.4, 0x6d2620, x, 5.35, z - .72); bx(.05, .05, 1.4, 0x6d2620, x, 4.55, z - .72);
    bx(.22, .56, .6, 0x1c1c1e, x - .12, 4.05, z); const l = cyl(.2, .06, new THREE.MeshBasicMaterial({ color: 0xc8323c }), x - .25, 4.05, z, .2, 18); l.rotation.z = Math.PI / 2; l.position.y = 4.05; const l2 = cyl(.07, .07, 0x2a0a0c, x - .26, 4.05, z, .07, 12); l2.rotation.z = Math.PI / 2; l2.position.y = 4.05;
    bx(.28, .85, .62, 0xc2c7c8, WX - .3, 1.75, z - .1); bx(.3, .06, .66, 0xaab0b2, WX - .3, 2.2, z - .1);
    tube([[WX - .3, 1.32, z - .1], [WX - .28, .9, z - .3], [WX - .26, .35, z + .1], [WX - .26, .5, z + 1.2], [WX - .25, 1.9, z + 3.4], [WX - .25, 1.7, z + 4.2], [WX - .25, .3, z + 6.6], [WX - .5, .08, z + 8]], .035, org, 60);
    tube([[WX - .05, 2.62, ZC + 30], [WX - .05, 2.58, z + 4], [WX - .1, 2.7, z + 1], [x + .05, 2.4, z], [WX - .05, 2.56, z - 2], [WX, 2.6, z - 12], [WX, 2.57, ZC]], .035, red, 60); tube([[WX + .06, 2.6, ZC + 30], [WX + .06, 2.64, z], [WX + .06, 2.58, ZC + 2]], .03, org, 24);
    tube([[x - .02, 3.8, z - .06], [x - .2, 2.9, z - .3], [x + .1, 2.6, z - 1.1]], .025, red, 14); }
  bx(.06, .62, .85, 0x7a4526, WX - .22, 2.25, -197.2); bx(.05, .55, .05, 0x6b4a34, WX - .2, 1.7, -197.2);          // rusty tin sign
  bx(.3, .85, .55, 0xaeb3b3, WX - .32, .75, -201.6);                                                        // grey junction box
  { const x = WX - .75, z = -186.6; cyl(.09, 7, 0xa9aeb0, x, 0, z, .075); bx(.34, 1.25, .36, 0x17181a, x - .22, 3.3, z - .1); for (const [dy, c] of [[.36, 0xff3a2e], [0, 0x3a3412], [-.36, 0x123a1e]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: c })); s.position.copy(V3(x - .22, 3.3 + dy, z - .27)); scene.add(s); }
    const h = mesh(new THREE.CylinderGeometry(.24, .07, .5, 14), lam(0xeef0f0), x, 4.75, z - .4); h.rotation.x = Math.PI / 2;                                    // horn speaker
    bx(.1, .1, .42, 0xe9ebeb, x - .05, 1.5, z - .35); bx(.16, .1, .24, 0x2a2b2d, x - .05, 1.22, z - .35); tube([[x - .1, 4.6, z], [x - .16, 2.6, z + .1], [x - .1, 1.2, z], [x + .15, .15, z + .4], [WX - .3, .1, z - 2.5]], .035, org, 30); }
  // south end: camera pole CAN02-VAO against the wall, red hose lashed to it, wall floodlight
  { const x = WX - .55, z = -230.5; cyl(.09, 4.6, 0x4a5560, x, 0, z, .08); bx(.12, .12, .46, 0xe9ebeb, x - .05, 3.1, z + .3); bx(.3, .08, .3, 0xcfd3d4, x, 3.25, z + .1); tube([[x - .1, .1, z + .1], [x - .13, 1.6, z + .06], [x - .11, 2.6, z + .05], [x, 3, z]], .04, red, 18); cyl(.13, .3, 0x8f7a56, x, 2.3, z, .13);
    bx(.12, .3, .4, 0x2a2c2e, WX - .3, 2.2, -224); }

  // ---- work sign, stones, tarpaulin
  { const T = canvasTex(512, 150, (g, w, h) => { g.fillStyle = "#1c3f8f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e9edf2"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#f6c21c"; g.beginPath(); g.moveTo(78, 24); g.lineTo(136, 124); g.lineTo(20, 124); g.closePath(); g.fill(); g.strokeStyle = "#7a2a10"; g.lineWidth = 5; g.stroke();
      g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(84, 66, 8, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = "#1a1a1a"; g.beginPath(); g.moveTo(80, 76); g.lineTo(70, 96); g.lineTo(82, 114); g.moveTo(70, 96); g.lineTo(58, 114); g.moveTo(78, 82); g.lineTo(100, 100); g.stroke(); g.beginPath(); g.ellipse(106, 114, 14, 8, 0, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.font = `800 41px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CÔNG TRÌNH", 322, 48); g.fillText("ĐANG THI CÔNG", 322, 104); });
    const x = 12.0, z = -199.6; face(1.75, .52, T, x - .03, 1.42, z); bx(.03, .54, 1.78, 0x9aa1a6, x, 1.42, z); for (const s of [-.86, .86]) bx(.04, 1.7, .04, 0x8d9296, x, .85, z + s); bx(.5, .04, .04, 0x8d9296, x, .06, z - .86); bx(.5, .04, .04, 0x8d9296, x, .06, z + .86);
    const st = lam(0x8f8b82, {}), stone = (x, z, r) => { const m = mesh(new THREE.DodecahedronGeometry(r, 0), st, x, r * .55, z); m.scale.y = .7; m.rotation.set(rnd() * 3, rnd() * 3, 0); };
    for (const [a, b, r] of [[12.1, -200, .22], [12.35, -199.6, .17], [11.9, -199.2, .14], [12.6, -225.4, .2], [12.4, -227.2, .24], [12.7, -229.4, .18], [12.5, -231.6, .22]]) stone(a, b, r);
    const tp = mesh(new THREE.SphereGeometry(1, 12, 8), lam(0x3b3d40, {}), 17.75, .12, -200.4); tp.scale.set(.38, .42, 1.25); const tq = mesh(new THREE.SphereGeometry(1, 10, 6), lam(0x46484b, {}), 17.8, .1, -203.4); tq.scale.set(.3, .3, .8); }

  // ---- behind the wall: long open shed with a dark tin roof on trusses
  { const x0 = 19.9, x1 = 25.2, zN = -183, zS = -206.5, L = zN - zS, zm = (zN + zS) / 2, st = lam(0x3f3a36);
    const rT = canvasTex(256, 32, (g, w, h) => { g.fillStyle = "#5a4a40"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(20,16,14,.35)"; g.fillRect(x, 0, 3, h); } for (let k = 0; k < 14; k++) { g.fillStyle = "rgba(150,90,55,.18)"; g.fillRect(rnd() * w, 0, 8 + rnd() * 20, h); } }, [6, 1]);
    const r = mesh(new THREE.BoxGeometry(L, .07, x1 - x0 + .5), lam(0xffffff, { map: rT }), (x0 + x1) / 2, 4.02, zm); r.rotation.set(0, Math.PI / 2, 0); r.rotation.order = "YXZ"; r.rotation.x = -.05;
    for (const x of [x0 + .1, x1 - .1]) { const y = x === x0 + .1 ? 3.86 : 4.1; bx(.08, .08, L, st, x, y - .05, zm); bx(.06, .06, L, st, x, y - .55, zm); for (let z = zS; z < zN - .5; z += 1.175) { const b = bx(.04, .69, .04, st, x, y - .3, z + .59); b.rotation.x = (Math.round((z - zS) / 1.175) % 2 ? 1 : -1) * .84; b.scale.y = 1.1; b.castShadow = false; } }
    for (let k = 0; k <= 5; k++) for (const x of [x0 + .1, x1 - .1]) bx(.13, 3.8, .13, st, x, 1.9, zS + k * L / 5); for (let k = 0; k <= 5; k++) bx(x1 - x0, .1, .06, st, (x0 + x1) / 2, 3.72, zS + k * L / 5);
    bx(.15, 3.1, L * .55, 0x8c877c, x1 - .4, 1.55, zm - 2); }

  // ---- power poles and the tangle of cables behind the wall
  { const con = lam(0xa39e93), wood = lam(0x5b4f45), cer = lam(0x4a2f28), pole = (x, z, h, m = con, lean = 0) => { const p = mesh(new THREE.CylinderGeometry(.13, .2, h, 10), m, x, h / 2, z); p.rotation.x = lean; };
    const arm = (x, z, y, l = 2.4) => { bx(.1, .12, l, 0x6e6c68, x, y, z); for (const s of [-1, 0, 1]) { cyl(.05, .3, cer, x, y + .06, z + s * l * .44, .035, 6); } }, arms = (x, z, y, l = 2.4) => { bx(l, .12, .1, 0x6e6c68, x, y, z); for (const s of [-1, 0, 1]) cyl(.05, .3, cer, x + s * l * .44, y + .06, z, .035, 6); };
    const P = { A: [20.6, -158, 10.5], B: [19.6, -196.2, 9.2], C: [19.7, -217.6, 12.2], D: [19.6, -221.4, 9.4], E: [21.8, -219.4, 8.6], G: [20.3, -258, 10.8], H: [19.5, -207.6, 5.4], I: [20.2, -187.4, 6.2] };
    pole(...P.A); pole(...P.B); pole(...P.C); pole(P.D[0], P.D[1], P.D[2], wood, .03); pole(...P.E); pole(...P.G); cyl(.05, P.H[2], 0x77736b, P.H[0], 0, P.H[1]); pole(...P.I); cyl(.07, 5.2, wood, 19.5, 0, -227.5);
    arms(P.A[0], P.A[1], 10.3); arms(P.C[0], P.C[1], 11.9); arms(P.C[0], P.C[1], 10.6, 1.5); arms(P.G[0], P.G[1], 10.6); arms(P.B[0], P.B[1], 8.9, 1.5); arm(P.E[0], P.E[1], 7.6, 1.5);
    for (const [x, y, z] of [[21.45, 5.2, -219.4], [21.45, 6.6, -219.0], [19.35, 6.9, -196]]) { cyl(.2, .55, 0x8c9494, x, y, z, .2, 12); cyl(.035, .3, cer, x, y + .55, z, .035, 6); } bx(.4, .7, .45, 0x7d8586, P.E[0] - .3, 4.2, P.E[1]);   // transformers, cut-outs
    const heavy = lam(0x17181a), thin = [], sag = (a, b, s, r) => { const p = []; for (let k = 0; k <= 12; k++) { const t = k / 12; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * s * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } if (r) tube(p, r, heavy, 12, 4); else for (let k = 0; k < 12; k++) thin.push(V3(...p[k]), V3(...p[k + 1])); };
    const at = (k, y, dx = 0) => [P[k][0] + dx, y, P[k][1]];
    for (const s of [-1.05, 0, 1.05]) { sag(at("A", 10.6, s), at("C", 12.25, s), 1.5); sag(at("C", 12.25, s), at("G", 10.9, s), 1.2); } for (const s of [-.66, 0, .66]) { sag(at("B", 9.25, s), at("C", 10.95, s), .7); sag(at("A", 9.4, s), at("B", 9.25, s), 1.1); }
    for (const [a, ya, b, yb, s] of [["A", 9.2, "B", 8.2, 1.5], ["B", 8.2, "D", 8.9, 1.3], ["B", 7.6, "C", 8.4, 1.6], ["D", 8.9, "G", 8.8, 1.7], ["D", 8.5, "G", 8.1, 2.1], ["A", 8.2, "C", 8.0, 2.4], ["I", 5.9, "D", 8.3, 1.5], ["B", 5.2, "C", 7.2, 1.2]]) sag(at(a, ya), at(b, yb), s, .024);
    for (let k = 0; k < 26; k++) { const q = [["A", "B"], ["B", "C"], ["B", "D"], ["C", "G"], ["D", "G"], ["I", "B"], ["I", "C"], ["H", "D"], ["B", "H"], ["C", "E"]][k % 10], y = i => Math.min(P[q[i]][2] - .3, 4.8 + rnd() * 4.2); sag(at(q[0], y(0), (rnd() - .5) * .3), at(q[1], y(1), (rnd() - .5) * .3), .4 + rnd() * 1.6); }
    sag(at("B", 6.4), [WX - .28, 7.9, -193.6], .15); sag([WX - .28, 7.7, -193.6], [WX - .75, 6.9, -186.6], .3); sag(at("C", 9.5), [21.5, .3, -211], 0);
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(thin), new THREE.LineBasicMaterial({ color: 0x22242a }))); }
  // (trucks on the scale come from the moving fleet)
}

/* ============ Bãi đá / bãi cát: xe xúc lật Shantui L58K xúc đá, cát đổ lên xe ben (ảnh + video hiện trường) ============
   A loader works a V-cycle at the edge of a stockpile: dig, back out, turn, lift, dump into the tub of a dump truck parked beside it.
   After 5 buckets the truck drives off, comes back empty in reverse, and the cycle starts again. */
function buildYardLoading() {
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const B = (g, w, h, d, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? lam(c) : c); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const mkLoader = () => VEH.loaderRig();   // (v129) detailed Shantui L58K (port.js VEH)
  const ang = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
  const ease = t => t * t * (3 - 2 * t);
  // stockpiles worked (nearest WORLD.piles to these points), side the road is on
  const near = (x, z) => WORLD.piles.reduce((b, p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(b.x - x, b.z - z) ? p : b);
  [[near(-100, -565), [1, 0], 1], [near(92, -648), [-1, 0], 2]].forEach(([p, U, k]) => {
    const R = p.r * (U[0] ? p.sx : 1) * .93, Vv = [-U[1], U[0]], s = k % 2 ? -1 : 1;      // s: which side of the dig line the truck stands
    const W = (u, v) => [p.x + U[0] * u + Vv[0] * v * s, p.z + U[1] * u + Vv[1] * v * s];
    const face = phi => { const f = [Math.cos(phi) * U[0] + Math.sin(phi) * Vv[0] * s, Math.cos(phi) * U[1] + Math.sin(phi) * Vv[1] * s]; return Math.atan2(f[0], f[1]); };
    const col = new THREE.Color(p.color).getHex();
    const kd = STONE.kindOf(col, k), L = mkLoader(); L.g.userData.dyn = true; scene.add(L.g); L.load.material = STONE.flatMat(kd); JCB.loader(L);   // (v261) ledat's JCB
    // dump truck, tub open (no cover), loaded mound grows with each bucket
    const tr = VEH.fotonDump(0xeeeeea); tr.g.userData.dyn = true; scene.add(tr.g); tr.g.traverse(o => { if (o.material && o.material.color && o.material.color.getHex() === 0x4f5560) o.visible = false; }); tr.load.visible = false;
    const mound = STONE.load(2.2, 5.5, 1.75, .7, kd, 80 + k, col); mound.position.set(0, 1.45, 1.6); tr.g.add(mound);   // (v130) the tub fills with real-looking stone
    const TU = R + 9.6, TV = 12.6, tHead = face(0);                                              // truck nose points away from the pile
    let fill = 0; const setFill = f => { fill = f; mound.visible = f > .02; mound.scale.y = Math.max(.02, f); };
    setFill(.2 * (k % 3));
    const KF = [   // u, v, facing (0 = away from pile, PI = into pile, PI/2 = toward the truck), boom 0..1, bucket tilt, seconds to next
      [R + 8, 0, Math.PI, 0, 0, 3.2], [R + 3.4, 0, Math.PI, 0, 0, 1.3], [R + 3.4, 0, Math.PI, .2, .65, 1.6], [R + 9, 0, Math.PI, .3, .65, 3.0],
      [R + 11, 1.5, Math.PI * .75, .55, .65, 3.2], [R + 8, 7.0, Math.PI / 2, 1, .65, 1.4], [R + 8, 7.0, Math.PI / 2, 1, -.75, 1.0], [R + 8, 7.0, Math.PI / 2, 1, -.75, 2.8], [R + 11, 1.5, Math.PI * .75, .4, 0, 3.2]];
    const cyc = KF.reduce((a, q) => a + q[5], 0);
    let t0 = -k * 6, phase = "load", pT = 0, loads = 0, last = -1;
    const place = (u, v, phi, bm, tl) => { const [x, z] = W(u, v); L.g.position.copy(V3(x, 0, z)); L.g.rotation.y = -face(phi); const th = -.55 + bm * 1.3; L.boom.rotation.x = th; L.bucket.rotation.x = -th + tl; };
    /* (v195, ledat) the full truck no longer drives off into the port road and vanishes: it stays in the yard. Hóa An (k 1): round to the
       receiving hopper (taking turns with the other Hóa An truck), backs up the apron and tips. Khánh Hưng (k 2): to the sand stockpile by
       the yard gate, backs in and tips. Then it comes back and reverses up to the loader again. */
    tr.g.updateMatrixWorld(true); tr.tub.attach(mound);   // the stone tips with the tub
    const La = W(TU, TV), h = [Math.sin(tHead), Math.cos(tHead)];
    let legs, lock = null;
    if (k === 1) { const HB = hopperBay(), Lb = yardBay(La, h, [0, -1], 18);
      legs = [{ pts: [La, P(808, 1011.5), P(815, 1021), P(805, 1028.5), HB.N, HB.M, HB.X], lockIn: true }, { pts: [HB.X, HB.D], rev: true, end: "tip" },
        { pts: [HB.D, HB.X, P(774, 1047), P(771, 1038), P(778, 1031), P(790, 1029), Lb.N, Lb.M, Lb.X], lockOut: true }, { pts: [Lb.X, La], rev: true, end: "load" }];
      lock = { key: "hopper", at: HB.at, hold: 28, free: 28 }; }
    else { const Lb = yardBay(La, h, [0, 1]), S2 = yardBay(P(872, 1000), [1, 0], [0, -1]); sandHeap(S2.D, [-1, 0], 83, col);
      legs = [{ pts: [La, P(864, 1086), P(863, 1060), P(868, 1030), S2.N, S2.M, S2.X] }, { pts: [S2.X, S2.D], rev: true, end: "tip" },
        { pts: [S2.D, S2.X, P(894, 1008), P(890, 1030), P(874, 1050), Lb.N, Lb.M, Lb.X] }, { pts: [Lb.X, La], rev: true, end: "load" }]; }
    const drv = yardTruck({ g: tr.g, tub: tr.tub, setFill: f => setFill(f), getFill: () => fill, full: () => phase === "leave", col, legs, lock });
    anim.push((t, dt) => {
      drv.step(t, dt);
      if (phase === "leave") {   // truck away: the loader waits at the pile until it has reversed back in, empty
        if (drv.S.st === "load" && fill < .02) { phase = "load"; t0 = t; }
        place(...KF[0].slice(0, 5)); return;
      }
      let tt = (t - t0) % cyc; if (tt < 0) tt += cyc; let i = 0; while (tt > KF[i][5]) { tt -= KF[i][5]; i++; }
      const a = KF[i], b = KF[(i + 1) % KF.length], e = ease(tt / a[5]);
      const u = a[0] + (b[0] - a[0]) * e, v = a[1] + (b[1] - a[1]) * e;
      place(u, v, ang(a[2], b[2], e), a[3] + (b[3] - a[3]) * e, a[4] + (b[4] - a[4]) * e);
      L.load.visible = i >= 2 && i <= 5 || (i === 6 && e < .4);
      if (i === 2 && Math.random() < dt * 6) { const [x, z] = W(R - 3.5, 0); puff(x, .8, z, col, 1.6, 1.6, 0, .5, 0, .3); }
      if (i === 6) { const [x, z] = W(TU - 1.6, TV - .3); if (Math.random() < dt * 14) puff(x, 3.6, z, col, 1.4, 1.4, 0, -.6, 0, .35); }
      const cycN = Math.floor((t - t0) / cyc);
      if (i === 7 && last !== cycN) { last = cycN; setFill(Math.min(1, fill + .2)); loads++; if (fill >= .99) { phase = "leave"; pT = 0; } }
    });
  });
}

/* ================= (v102) BIỂN BÁO GIAO THÔNG dọc 2 bên đường ra cầu cảng (ledat) =================
   Signs for each direction stand on the right-hand verge (drive on the right) and face the oncoming traffic:
   "CHÚ Ý TỐC ĐỘ – tối đa 20 km/h" boards, speed-limit 20 (P.127), no overtaking (P.125), no stopping/parking (P.130),
   warning triangle "Chú ý xe ra vào", "ĐI CHẬM" boards. Kept clear of the weighbridges, the wash bay and the TTKT end. */
function buildRoadSigns() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const T = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const circle = (draw) => T(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); draw(g, w, h); });
  const TX = {
    speed: circle((g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 26; g.strokeStyle = "#d8261f"; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke();
      g.fillStyle = "#111"; g.font = `900 120px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("20", 128, 136); }),
    noOver: circle((g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 26; g.strokeStyle = "#d8261f"; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke();
      const car = (x, c) => { g.fillStyle = c; g.fillRect(x - 22, 96, 44, 70); g.fillRect(x - 16, 80, 32, 22); g.fillStyle = "#111"; g.fillRect(x - 26, 108, 6, 18); g.fillRect(x + 20, 108, 6, 18); g.fillRect(x - 26, 140, 6, 18); g.fillRect(x + 20, 140, 6, 18); };
      car(92, "#d8261f"); car(164, "#111"); }),
    noStop: circle((g) => { g.fillStyle = "#d8261f"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.fillStyle = "#1f5fbf"; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill();
      g.strokeStyle = "#d8261f"; g.lineWidth = 22; g.beginPath(); g.moveTo(60, 60); g.lineTo(196, 196); g.moveTo(196, 60); g.lineTo(60, 196); g.stroke(); }),
    warn: T(256, 300, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#d8261f"; g.beginPath(); g.moveTo(128, 6); g.lineTo(250, 220); g.lineTo(6, 220); g.closePath(); g.fill();
      g.fillStyle = "#f6c21c"; g.beginPath(); g.moveTo(128, 40); g.lineTo(220, 202); g.lineTo(36, 202); g.closePath(); g.fill(); g.fillStyle = "#111"; g.fillRect(118, 90, 20, 70); g.fillRect(118, 172, 20, 18);
      g.fillStyle = "#fff"; g.fillRect(20, 232, 216, 62); g.strokeStyle = "#111"; g.lineWidth = 4; g.strokeRect(20, 232, 216, 62); g.fillStyle = "#111"; g.font = `800 26px ${F}`; g.textAlign = "center"; g.fillText("CHÚ Ý", 128, 258); g.fillText("XE RA VÀO", 128, 286); }),
    board: T(512, 384, (g, w, h) => { g.fillStyle = "#1f4fa8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#f6c21c"; g.fillRect(24, 24, w - 48, 110);
      g.fillStyle = "#c3161c"; g.font = `900 62px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHÚ Ý TỐC ĐỘ", w / 2, 82, w - 70);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(130, 255, 82, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = "#d8261f"; g.beginPath(); g.arc(130, 255, 72, 0, 7); g.stroke(); g.fillStyle = "#111"; g.font = `900 76px ${F}`; g.fillText("20", 130, 260);
      g.fillStyle = "#fff"; g.font = `800 40px ${F}`; g.fillText("TỐC ĐỘ", 360, 210); g.fillText("TỐI ĐA", 360, 258); g.font = `900 46px ${F}`; g.fillText("20 km/h", 360, 312); }),
    speed30: null, speed10: null,
    // (v133, ảnh) blue "CHÚ Ý GỜ GIẢM TỐC PHÍA TRƯỚC" with the hump pictogram
    bump: T(256, 300, (g, w, h) => { g.fillStyle = "#1f5fbf"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `800 30px ${F}`; g.fillText("CHÚ Ý GỜ GIẢM TỐC", w / 2, 58, w - 24); g.fillText("PHÍA TRƯỚC", w / 2, 102); g.beginPath(); g.moveTo(40, 232); g.lineTo(60, 232); g.quadraticCurveTo(128, 130, 196, 232); g.lineTo(216, 232); g.lineTo(216, 252); g.lineTo(40, 252); g.closePath(); g.fill();
      g.strokeStyle = "#1f5fbf"; g.lineWidth = 3; for (let x = 70; x < 190; x += 20) { g.beginPath(); g.moveTo(x, 236); g.lineTo(x + 8, 200); g.stroke(); } }),
    // (v133, ảnh) yellow "GIẢM TỐC ĐỘ / SLOW DOWN" over a blue "XE RA VÀO BÃI" panel
    slowYard: T(512, 512, (g, w, h) => { g.fillStyle = "#f2b820"; g.fillRect(0, 0, w, 330); g.strokeStyle = "#111"; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, 302); g.fillStyle = "#111"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `900 72px ${F}`; g.fillText("GIẢM TỐC ĐỘ", w / 2, 110, w - 50); g.font = `900 64px ${F}`; g.fillText("SLOW DOWN", w / 2, 220, w - 60);
      g.fillStyle = "#1f62c4"; g.fillRect(0, 330, w, 182); g.fillStyle = "#fff"; g.font = `800 52px ${F}`; g.fillText("XE RA VÀO BÃI", w / 2, 422, w - 50); }),
    slow: T(512, 256, (g, w, h) => { g.fillStyle = "#f6c21c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#111"; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = "#111"; g.font = `900 92px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ĐI CHẬM", w / 2, 100); g.font = `700 36px ${F}`; g.fillText("KHU VỰC CẢNG", w / 2, 190); }),
  };
  for (const v of [30, 10]) TX["speed" + v] = circle((g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 26; g.strokeStyle = "#d8261f"; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke();
      g.fillStyle = "#111"; g.font = `900 120px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(v), 128, 136); });
  const stripeT = T(16, 128, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#d8261f"; g.fillRect(0, k * 16, w, 16); } }); stripeT.wrapT = THREE.RepeatWrapping; stripeT.repeat.set(1, 2);
  const stripeM = new THREE.MeshLambertMaterial({ map: stripeT });
  const poleM = new THREE.MeshLambertMaterial({ color: 0x9aa3a8 }), backM = new THREE.MeshLambertMaterial({ color: 0x8a9196 });
  const mat = t => new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.FrontSide });
  const b0 = (g, w, h, d, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), backM); m.position.set(0, y, -.08); g.add(m); };
  const sign = (kind, x, z, ry) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = ry; scene.add(g);
    const rect = kind === "board" || kind === "slow" || kind === "slowYard" || kind === "bump", tri = kind === "warn", striped = kind === "slowYard" || kind === "bump" || kind === "speed10";
    const W = kind === "slowYard" ? 1.45 : kind === "bump" ? .9 : rect ? 1.9 : tri ? 1.0 : .9, H = kind === "slowYard" ? 1.45 : kind === "bump" ? 1.05 : kind === "board" ? 1.42 : kind === "slow" ? .95 : tri ? 1.17 : .9, top = kind === "slowYard" ? 3.3 : kind === "bump" ? 3.4 : rect ? 3.6 : 3.2, cy = top - H / 2;
    for (const px of kind === "slowYard" ? [-.5, .5] : kind === "bump" ? [0] : rect ? [-.7, .7] : [0]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(striped ? .06 : .045, striped ? .06 : .05, top - .05, 8), striped ? stripeM : poleM); p.position.set(px, (top - .05) / 2, -.13); p.castShadow = true; g.add(p); }   // (v150) poles behind the plate, never in front of the face
    if (rect) { const bk = new THREE.Mesh(new THREE.BoxGeometry(W, H, .04), backM); bk.position.set(0, cy, -.03); g.add(bk); }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat(TX[kind])); f.position.set(0, cy, 0); f.castShadow = true; g.add(f);
    // (v150, ledat) one-sided signs: the back is a plain grey metal plate of the same outline (no mirrored content), with a clamp to the pole
    if (!rect) { let geo;
      if (tri) { const sx = p => (p / 256 - .5) * W, sy = p => (.5 - p / 300) * H, sh = new THREE.Shape(); sh.moveTo(sx(128), sy(6)); sh.lineTo(sx(250), sy(220)); sh.lineTo(sx(236), sy(220)); sh.lineTo(sx(236), sy(294)); sh.lineTo(sx(20), sy(294)); sh.lineTo(sx(20), sy(220)); sh.lineTo(sx(6), sy(220)); sh.closePath(); geo = new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }); geo.translate(0, 0, -.035); }
      else { geo = new THREE.CylinderGeometry(W * .477, W * .477, .03, 28); geo.rotateX(Math.PI / 2); geo.translate(0, 0, -.02); }
      const bk = new THREE.Mesh(geo, backM); bk.position.set(0, cy, 0); bk.castShadow = true; g.add(bk); b0(g, .14, .3, .08, cy); }
    return g; };
  // arc-length sampling along the port road (site coords), from just inside the gate to the TTKT end of the land part
  const P = [[0.1, -6]].concat(SITE.portRoad.slice(1)), seg = [];
  let tot = 0; for (let k = 1; k < P.length; k++) { const l = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); seg.push([P[k - 1], P[k], tot, l]); tot += l; }
  const at = d => { for (const [a, b, s, l] of seg) if (d <= s + l) { const u = (d - s) / l; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l }; } };
  const AVOID = [[-13, -213, 26], [15.4, -213, 26], [11.8, -100, 18], [0, -6, 22]], OFF = 8.6;   /* (v162) signs out to the new road edge */
  const clear = (x, z) => AVOID.every(([ax, az, r]) => Math.hypot(x - ax, z - az) > r) && z > -680;
  const ryOf = (fx, fz) => Math.atan2(fx, -fz);   // site facing direction -> group rotation (the plane faces world +z)
  const place = (kind, d, dir) => { const q = at(d); if (!q) return; const rx = q.tz * dir, rz = -q.tx * dir, x = q.x + rx * OFF, z = q.z + rz * OFF; if (!clear(x, z)) return; sign(kind, x, z, ryOf(-q.tx * dir, -q.tz * dir)); };
  // southbound (gate -> wharf), right-hand (west) verge
  // (v133, ảnh) 30 km/h on the open road, 10 km/h by the gate and the wharf approach, "giảm tốc / xe ra vào bãi" + speed-hump boards before the yard entrances
  const S = [[28, "board"], [70, "speed30"], [150, "noOver"], [205, "warn"], [226, "bump"], [240, "slowYard"], [330, "speed30"], [470, "slow"]   /* (v135, ledat) the no-stop sign at 400 gave way to the DACINCO board */, [540, "warn"], [600, "speed10"]];   /* (v161b, ledat) the sign before Trạm cân 3 reads 10 (was 30); the extra 10 sign at the scale removed */
  for (const [d, k] of S) place(k, d, 1);
  // northbound (wharf -> gate), right-hand (east) verge
  const N = [[640, "board"], [580, "speed30"], [500, "noOver"], [430, "warn"], [380, "slow"], [338, "bump"], [322, "slowYard"], [180, "noStop"]];   // (v150, ledat) the warn + speed-10 signs before and after the wash bay removed
  for (const [d, k] of N) place(k, d, -1);
  /* (v133, ảnh) DACINCO company board on the port-road verge in front of the Dacinco yard (west side), facing the road */
  { const t = T(640, 480, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a9196"; g.lineWidth = 4; g.strokeRect(1, 1, w - 2, h - 2);
      /* (v136, ledat: logo DACINCO) drawn in the logo's own 900 x 660 pixel frame */
      g.save(); g.translate(5, -6); g.scale(.7, .7); const B = "#1b4a8c", Gn = "#2ea85a";
      const poly = (c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
      poly(B, [[270, 200], [318, 125], [318, 443], [270, 443]]);
      poly(B, [[345, 95], [432, 95], [580, 272], [432, 150], [432, 443], [345, 443]]);
      poly(B, [[458, 230], [512, 230], [646, 376], [512, 285], [512, 443], [458, 443]]);
      poly(Gn, [[533, 333], [652, 402], [652, 443], [533, 443]]);
      // wordmark: heavy rounded letters, A without a crossbar holding a green triangle, a green tick on the last O
      g.font = `900 140px ${F}`; g.textBaseline = "alphabetic"; g.textAlign = "left"; const L = ["D", "A", "C", "I", "N", "C", "O"], sp = 6;
      const ws = L.map(c => c === "A" ? 120 : g.measureText(c).width); let x = 450 - (ws.reduce((u, v) => u + v, 0) + sp * 6) / 2; const yb = 620;
      L.forEach((c, k) => { if (c === "A") { const ax = x + 60; poly(B, [[ax - 62, yb], [ax - 14, yb - 102], [ax + 14, yb - 102], [ax + 62, yb], [ax + 30, yb], [ax, yb - 62], [ax - 30, yb]]); poly(Gn, [[ax - 24, yb], [ax, yb - 46], [ax + 24, yb]]); }
        else { g.fillStyle = B; g.fillText(c, x, yb); if (k === 6) { const ox = x + ws[k]; poly("#ffffff", [[ox - 34, yb - 112], [ox + 6, yb - 112], [ox + 6, yb - 76]]); poly(Gn, [[ox - 30, yb - 84], [ox - 4, yb - 112], [ox - 14, yb - 80]]); } }
        x += ws[k] + sp; });
      g.restore(); });
    const g = new THREE.Group(); { const q = at(400); g.position.copy(V3(q.x + q.tz * OFF, 0, q.z - q.tx * OFF)); g.rotation.y = ryOf(-q.tx, -q.tz); }   /* (v135, ledat) exactly where the no-stop sign stood, facing trucks coming down */   /* (v134, ledat) at the head of the fence by the warehouse corner, turned across the road to face trucks coming down */ scene.add(g);
    for (const px of [-.25, .25]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 3.2, .1), new THREE.MeshLambertMaterial({ color: 0x8e9599 })); p.position.set(px, 1.6, -.06); p.castShadow = true; g.add(p); }
    const bk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.66, .05), new THREE.MeshLambertMaterial({ color: 0x9aa3a8 })); bk.position.set(0, 2.55, -.03); bk.castShadow = true; g.add(bk);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.62), new THREE.MeshLambertMaterial({ map: t })); f.position.set(0, 2.55, 0); g.add(f);
    // blue drums and a couple of jumbo bags at its foot (ảnh)
    for (const [dx, dz] of [[-.5, .5], [.2, .6], [.8, .35]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.29, .29, .9, 14), new THREE.MeshLambertMaterial({ color: 0x1f56b8 })); d.position.set(dx, .45, dz + .3); d.castShadow = true; g.add(d); }
    for (const [dx, c] of [[-1.5, 0xeeeeea], [1.6, 0xd9c9a8]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, .8, 1), new THREE.MeshLambertMaterial({ color: c })); b.position.set(dx, .4, .2); b.rotation.y = dx * .2; b.castShadow = true; g.add(b); } }
}

/* ============ (v111, ảnh flycam 360) GÓC ĐƯỜNG VÀO KIỂM NGƯ IV: the branch road leaves the port road eastwards between the
   precast yard (north) and the shrimp ponds (south). Yard corner: a long white-roofed shed parallel to the port road, a small
   green-roofed office with a white annex beside the branch road, a strip of bushes and street lights along the yard edge.
   Pond side: grassy verge with a ditch, small green-roofed pond huts and a pump box. At the corner: red board, yellow text
   "KIỂM NGƯ IV" with an arrow pointing in (double-sided, readable from both directions on the port road). ============ */
function buildKiemNgu() {
  const J = SITE.kiemNgu[0], E = SITE.kiemNgu[1], len = Math.hypot(E[0] - J[0], E[1] - J[1]);
  const u = [(E[0] - J[0]) / len, (E[1] - J[1]) / len], n = [-u[1], u[0]];          // n points to the yard (north) side
  const K = (s, o) => [J[0] + u[0] * s + n[0] * o, J[1] + u[1] * s + n[1] * o];
  const ry = Math.atan2(u[1], u[0]);                                                 // rotation that turns local +x onto the road direction
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const root = new THREE.Group(); scene.add(root);
  // a group in the road frame: local x = along the road, local z(site) = towards the yard
  const frame = (s, o) => { const g = new THREE.Group(), p = K(s, o); g.position.copy(V3(p[0], 0, p[1])); g.rotation.y = ry; root.add(g); return g; };
  const bx = (g, w, h, d, m, x, y, z, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, -z); b.castShadow = sh; b.receiveShadow = true; g.add(b); return b; };
  const gable = (g, w, d, h, rise, m, x, z) => {   // ridge along local x
    const half = d / 2, sl = Math.hypot(half + .4, rise), a = Math.atan2(rise, half + .4);
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w + .8, .12, sl), m); p.position.set(x, h + rise / 2, -(z + s * (half + .4) / 2)); p.rotation.x = -s * a; p.castShadow = true; g.add(p); }
    const tri = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
    for (const s of [1, -1]) { const t = new THREE.Mesh(new THREE.ShapeGeometry(tri), L(0xeceee9)); t.rotation.y = s * Math.PI / 2; t.position.set(x + s * w / 2, h, -z); g.add(t); }
  };

  /* ---- yard corner: long white shed parallel to the port road (site x 23..33, z -272..-232) ---- */
  { const g = new THREE.Group(); g.position.copy(V3(28, 0, -252)); g.rotation.y = Math.PI / 2; root.add(g);   // local x = along the port road
    bx(g, 40, 5.2, 10, L(0xe4e6e2), 0, 2.6, 0);
    for (let k = -3; k <= 3; k++) bx(g, .25, 5.2, .25, L(0x9aa3a8), k * 6.4, 2.6, 5.05, false);
    gable(g, 40, 10, 5.2, 1.6, L(0xf4f5f2), 0, 0);
    bx(g, 5, 4, .1, L(0x6f7478), 12, 2, 5.06, false); bx(g, 5, 4, .1, L(0x6f7478), -6, 2, 5.06, false); }   // roller doors facing the branch road side

  /* ---- small green-roofed office + white annex by the branch road (yard side) ---- */
  { const g = frame(69, 10);
    bx(g, 13, 3.6, 7, L(0xf1efe8), 0, 1.8, 0);
    gable(g, 13, 7, 3.6, 1.5, L(0x2f8a63), 0, 0);
    for (let k = -2; k <= 2; k++) bx(g, 1.3, 1.2, .08, L(0x6c8fa8), k * 2.4, 2.2, -3.53, false);       // windows facing the road
    bx(g, 1.1, 2.2, .08, L(0x7a5a3c), 5.4, 1.1, -3.53, false);
    bx(g, 6, 2.9, 5.2, L(0xf7f7f4), 10, 1.45, .4); bx(g, 6.4, .2, 5.6, L(0xd9dcdc), 10, 2.95, .4);          // flat-roofed white annex
    bx(g, 22, .12, 10, L(0xbdbab2), 3, .06, 0, false); }                                                   // concrete pad

  /* ---- bushes along both verges, street lights on the yard side ---- */
  const bushGeo = new THREE.IcosahedronGeometry(1, 1), bushes = [];
  const R = (() => { let s = 2024; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let s = 12; s < 420; s += 2.6) {
    if (s > 58 && s < 84) continue;                                   // the office forecourt stays open
    if (R() < .25) continue;
    const p = K(s, 5.6 + R() * 1.4); if (s < 20) bushes.push([p[0], p[1], .9 + R() * .9, R() < .5 ? 0x4f7f3a : 0x5f8f42]);   /* (v205) north verge: ICD wall + young trees instead */
  }
  for (let s = 16; s < 420; s += 3.4) { if (R() < .55) continue; const p = K(s, -5.8 - R() * 1.2); bushes.push([p[0], p[1], .6 + R() * .7, R() < .5 ? 0x6b8a45 : 0x7a9450]); }
  { const im = new THREE.InstancedMesh(bushGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), bushes.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    bushes.forEach(([x, z, r, col], i) => { m4.compose(V3(x, r * .55, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i), new THREE.Vector3(r * 1.3, r * .8, r * 1.1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHex(col)); });
    im.castShadow = true; im.receiveShadow = true; root.add(im); }
  // grassy verge + darker ditch on the pond side, dusty verge on the yard side
  { const strip = (o0, o1, s0, s1, col, y) => { const g = frame((s0 + s1) / 2, (o0 + o1) / 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(s1 - s0, Math.abs(o1 - o0)), new THREE.MeshLambertMaterial({ color: col, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); };
    strip(-4.3, -9.5, 8, 436, 0x86955a, .045); strip(-9.5, -11.4, 14, 436, 0x55704a, .05);
    strip(4.3, 7.4, 10, 436, 0xa99f86, .045); }
  for (let s = 22; s < 420; s += 32) {
    if (s > 58 && s < 84) continue;
    const g = frame(s, 4.9);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 8, 8), L(0x9aa3a8)); pole.position.set(0, 4, 0); pole.castShadow = true; g.add(pole);
    bx(g, .1, .1, 1.8, L(0x9aa3a8), 0, 7.9, -.9, false); bx(g, .55, .14, .3, L(0x2b2f33), 0, 7.85, -1.8, false);
  }

  /* ---- pond side: green-roofed huts and a pump box ---- */
  const hut = (s, o, w, d, roof) => { const g = frame(s, o); bx(g, w, 2.6, d, L(0xe9e6dc), 0, 1.3, 0); gable(g, w, d, 2.6, .9, L(roof), 0, 0); bx(g, .9, 1.9, .08, L(0x5b4a3a), 0, .95, d / 2 + .05, false); return g; };
  hut(34, -12.2, 5, 3.6, 0x2f8a6e);
  hut(112, -12, 4.4, 3.4, 0x2f8a6e);
  { const g = frame(119, -10.4); bx(g, 1.8, 1.5, 1.4, L(0x3d7fc4), 0, .75, 0); bx(g, 2.1, .12, 1.7, L(0xf2f2f2), 0, 1.56, 0); }
  hut(196, -12.4, 3.2, 3, 0xb5452e);

  /* ---- (v205, ảnh ledat) CỔNG NGOÀI ĐƯỜNG VÀO KIỂM NGƯ 4, set back ~18 m from the port road: two light-blue steel picket gate leaves
     standing open along the verges, a white guard booth with a pyramid roof and a blue water tank on the ICD (north) side behind a
     picket fence, a red-and-white lattice boom barrier raised over the road from the south post, the blue board
     "CHI ĐỘI KIỂM NGƯ SỐ 4 ← 300m" on red/white posts at the south corner in front of a plain grey rendered wall that runs south
     along the port road. ---- */
  const GS = 18.5;                                                     // gate line (metres in from the port road centre)
  const picket = L(0x6fb0bf), postM = L(0x5c9eae);
  const pickets = [];                                                  // [frame group, x0, x1, z, h]
  const fenceRun = (g, x0, x1, z, h = 2.1) => { bx(g, Math.abs(x1 - x0), .06, .06, picket, (x0 + x1) / 2, h - .15, z, false); bx(g, Math.abs(x1 - x0), .06, .06, picket, (x0 + x1) / 2, .35, z, false); bx(g, Math.abs(x1 - x0), .06, .06, picket, (x0 + x1) / 2, h * .62, z, false);
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1) + .01; x += .16) pickets.push([g, x, z, h]); };
  // gate leaves (5.2 m each), swung open inward against the verges; tall gate posts
  { const g = frame(GS, 0);
    for (const s of [1, -1]) { bx(g, .3, 2.8, .3, postM, 0, 1.4, s * 5.4); const lz = s * 5.7; fenceRun(g, .2, 5.4, lz, 2.2); bx(g, .06, 2.2, .06, picket, 5.4, 1.1, lz, false); }
    bx(g, .5, 3, .5, postM, 0, 1.5, -6.6); bx(g, .1, 2.8, 1.1, postM, .2, 1.4, -6.1); }   // narrow fixed panel at the south post
  // picket fence along the port road on the ICD side, from the gate post up to the yard fence
  { const g = frame(GS, 0); fenceRun(g, 0, 0, 0, 0); pickets.pop(); const g2 = new THREE.Group(); g2.rotation.y = Math.PI / 2; g.add(g2);
    for (let o = 6; o <= 18; o += .16) pickets.push([g, 0, o, 2.1]);
    bx(g, .06, .06, 12, picket, 0, 1.95, 12); bx(g, .06, .06, 12, picket, 0, .35, 12); bx(g, .06, .06, 12, picket, 0, 1.3, 12);
    for (let o = 6; o <= 18; o += 3) bx(g, .14, 2.3, .14, postM, 0, 1.15, o, false); }
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, 1, .035), picket, pickets.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3();
    root.updateMatrixWorld(true);
    pickets.forEach(([g, x, z, h], i) => { g.updateMatrixWorld(true); v.set(x, h / 2, -z).applyMatrix4(g.matrixWorld); g.getWorldQuaternion(q); m4.compose(v, q, new THREE.Vector3(1, h, 1)); im.setMatrixAt(i, m4); });
    im.castShadow = true; root.add(im); }
  // guard booth (chốt gác): white walls, glass window toward the road, pyramid roof, blue water tank on a stand behind
  { const g = frame(GS + 2.2, 8.4);
    bx(g, 2.4, 2.5, 2.4, L(0xf2f2ee), 0, 1.25, 0); bx(g, 1.4, 1, .06, L(0x5b7f96), 0, 1.6, -1.22, false); bx(g, .06, 1, 1.2, L(0x5b7f96), 1.22, 1.6, 0, false);
    bx(g, .8, 1.9, .06, L(0xdedcd4), -.6, .95, -1.23, false);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.1, 4), L(0xe9eae6)); roof.rotation.y = Math.PI / 4; roof.position.set(0, 3.05, 0); roof.castShadow = true; g.add(roof);
    bx(g, 2.9, .14, 2.9, L(0xd9dbd6), 0, 2.55, 0);
    for (const x of [-.6, .6]) for (const z of [1.9, 3.1]) bx(g, .1, 3, .1, L(0x9aa3a8), x, 1.5, z, false);
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.6, 16), L(0x1f5fb8)); tk.rotation.z = Math.PI / 2; tk.position.set(0, 3.8, -2.5); tk.castShadow = true; g.add(tk); }
  // boom barrier: pivot post on the south side, red/white lattice boom raised over the road
  { const g = frame(GS + 1.2, -5.2); bx(g, .5, 1.1, .5, L(0xe9e6dc), 0, .55, 0); bx(g, .35, .35, .5, L(0xc8102e), 0, 1.2, 0);
    const arm = new THREE.Group(); arm.position.set(0, 1.25, 0); arm.rotation.x = .78; g.add(arm);   // rises toward the north side of the road
    const Lb = 13, red = L(0xc8102e), wht = L(0xf4f4f2);
    for (let k = 0; k < 13; k++) { const m = k % 2 ? wht : red; for (const y of [0, .5]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, Lb / 13), m); c.position.set(0, y, -(k + .5) * Lb / 13); arm.add(c); } }
    for (let k = 0; k <= 26; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.04, .55, .04), wht); d.position.set(0, .25, -k * Lb / 26); d.rotation.x = k % 2 ? .6 : -.6; arm.add(d); } }
  // plain grey rendered wall running south along the port road from the south gate post
  { const g = frame(GS - .3, -7); const wm = L(0xc9cbcb); bx(g, .3, 2.4, 42, wm, 0, 1.2, -21); bx(g, .4, .12, 42, L(0xb9bbbb), 0, 2.45, -21, false);
    // barbed wire on short posts above it
    for (let o = -1; o > -42; o -= 3) bx(g, .05, .6, .05, L(0x6a6e70), 0, 2.75, o, false);
    for (const y of [2.6, 2.85, 3.05]) bx(g, .02, .02, 42, L(0x55595b), 0, y, -21, false); }
  // the blue board: CHI ĐỘI KIỂM NGƯ SỐ 4 / SUB-DEPARTMENT OF FISHERIES SURVEILLANCE NO.4 / ← 300m, red-white striped posts
  { const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
    const c = document.createElement("canvas"); c.width = 512; c.height = 576; const x = c.getContext("2d");
    x.fillStyle = "#1e63b8"; x.fillRect(0, 0, 512, 576); x.strokeStyle = "#ffffff"; x.lineWidth = 8; x.strokeRect(10, 10, 492, 556);
    x.fillStyle = "#ffffff"; x.textAlign = "center"; x.font = `800 58px ${F}`; x.fillText("CHI ĐỘI", 256, 92, 470); x.fillText("KIỂM NGƯ SỐ 4", 256, 162, 480);
    x.font = `600 22px ${F}`; x.fillText("SUB-DEPARTMENT OF FISHERIES", 256, 214, 470); x.fillText("SURVEILLANCE NO.4", 256, 242, 470);
    x.fillStyle = "#f2d33a"; x.beginPath(); [[60, 340], [130, 285], [130, 315], [440, 315], [440, 365], [130, 365], [130, 395]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill();
    x.fillStyle = "#c8102e"; x.font = `800 40px ${F}`; x.fillText("300m", 300, 354);
    x.fillStyle = "#ffffff"; x.font = `500 18px ${F}`; x.fillText("ĐC: 01 Nguyễn Trọng Kỷ - Phường Cam Linh - Tỉnh Khánh Hòa", 256, 470, 480);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    const g = frame(GS - 1.6, -9.6); g.rotation.y = ry - Math.PI / 2;   // board faces back toward the port road (west)
    const W = 2.6, H = 2.9, y0 = 1.7;
    const stripeT = (() => { const c2 = document.createElement("canvas"); c2.width = 8; c2.height = 64; const q = c2.getContext("2d"); for (let k = 0; k < 8; k++) { q.fillStyle = k % 2 ? "#ffffff" : "#d0202e"; q.fillRect(0, k * 8, 8, 8); } return new THREE.CanvasTexture(c2); })();
    for (const px of [-.95, .95]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, y0 + .4, 10), new THREE.MeshLambertMaterial({ map: stripeT })); p.position.set(px, (y0 + .4) / 2, -.06); p.castShadow = true; g.add(p); }
    const back = new THREE.Mesh(new THREE.BoxGeometry(W + .08, H + .08, .06), L(0x8d9499)); back.position.set(0, y0 + H / 2, -.04); g.add(back);
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: t })); fc.position.set(0, y0 + H / 2, .0); g.add(fc); fc.castShadow = true; }
  /* ---- (v205, ảnh ledat) TƯỜNG RANH GIỚI CÔNG TY ICD along the north verge: grey concrete-block wall with block pilasters every 3.2 m
     (unfinished caps), an opening at the ICD office forecourt; young street trees on bamboo stakes on both verges ---- */
  { const blockT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const q = c.getContext("2d"); q.fillStyle = "#a9aaa6"; q.fillRect(0, 0, 256, 128);
      for (let r = 0; r < 6; r++) for (let k = -1; k < 6; k++) { const x0 = k * 50 + (r % 2) * 25, y0 = r * 21.3; const v = 150 + Math.random() * 30 | 0; q.fillStyle = `rgb(${v},${v},${v - 4})`; q.fillRect(x0 + 2, y0 + 2, 46, 18); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    const O = 9.6, H = 2.2, segs = [[GS + 4, 60], [86, 437]], pil = [];
    for (const [s0, s1] of segs) { const len = s1 - s0, t = blockT.clone(); t.needsUpdate = true; t.repeat.set(len / 2, H / 1.0);
      const g = frame((s0 + s1) / 2, O); const w = new THREE.Mesh(new THREE.BoxGeometry(len, H, .22), new THREE.MeshLambertMaterial({ map: t })); w.position.set(0, H / 2, -0); w.castShadow = true; w.receiveShadow = true; g.add(w);
      for (let s = s0; s <= s1 + .01; s += 3.2) pil.push(K(s, O)); }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, 2.65, .42), L(0x9c9d99), pil.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    pil.forEach(([x, z], i) => { m4.compose(V3(x, 1.325, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); }); im.castShadow = true; root.add(im);
    for (const s of [60, 86]) { const g = frame(s, O); bx(g, .6, 2.8, .6, L(0xb9bab6), 0, 1.4, 0); }
    // young trees with three bamboo stakes
    const spots = []; for (let s = GS + 6; s < 430; s += 8.5) { if (s < 62 || s > 84) spots.push(K(s, 7.4)); spots.push(K(s + 4, -6.6)); }
    const n = spots.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .09, 3.6, 6), L(0x6b5a48), n), stake = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .03, 2.4, 5), L(0xb89a64), n * 3),
      crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), n * 2), col = new THREE.Color();
    const Rr = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    spots.forEach(([x, z], i) => { m4.compose(V3(x, 1.8, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (Rr() - .5) * .12), new THREE.Vector3(1, 1, 1)); trunk.setMatrixAt(i, m4);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, e = new THREE.Euler(Math.cos(a) * .45, 0, Math.sin(a) * .45); m4.compose(V3(x + Math.sin(a) * .5, 1.05, z + Math.cos(a) * .5), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(1, 1, 1)); stake.setMatrixAt(i * 3 + k, m4); }
      for (let k = 0; k < 2; k++) { const r = .7 + Rr() * .5; m4.compose(V3(x + (Rr() - .5) * .8, 3.4 + k * .7, z + (Rr() - .5) * .8), q, new THREE.Vector3(r * 1.1, r * .8, r * 1.05)); crown.setMatrixAt(i * 2 + k, m4); crown.setColorAt(i * 2 + k, col.setHex(Rr() < .5 ? 0x5d8f3e : 0x6f9d48)); } });
    for (const m of [trunk, stake, crown]) { m.castShadow = true; root.add(m); } }
}

/* ============ (v112) CHI CỤC KIỂM NGƯ VÙNG IV (ảnh flycam 360): end of the branch road. Layout in KNB (world.js). ============ */
function buildKiemNguBase() {
  const K = KNB, root = new THREE.Group(); scene.add(root);
  const cache = {}, L = (c, o) => cache[c + (o ? JSON.stringify(o) : "")] || (cache[c + (o ? JSON.stringify(o) : "")] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})));
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  // site-space axis-aligned box
  const sbox = (x0, x1, y0, y1, z0, z1, m, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.copy(V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); b.castShadow = sh; b.receiveShadow = true; root.add(b); return b; };
  const flat = (x0, x1, z0, z1, y, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); p.rotation.x = -Math.PI / 2; p.position.copy(V3((x0 + x1) / 2, y, (z0 + z1) / 2)); p.receiveShadow = true; root.add(p); return p; };
  const gnd = c => L(c, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  // hip roof over a w (site x) by d (site z) rectangle, eaves overhang ov
  const hipGeo = (w, d, h, ov = .7) => {
    let a = w / 2 + ov, b = d / 2 + ov, swap = false; if (b > a) { [a, b] = [b, a]; swap = true; }
    const r = a - b, P = [];
    const tri = (p, q, s) => P.push(...p, ...q, ...s);
    const c = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]], R1 = [r, h, 0], R0 = [-r, h, 0];
    tri(c[0], c[1], R1); tri(c[0], R1, R0); tri(c[2], c[3], R0); tri(c[2], R0, R1); tri(c[1], c[2], R1); tri(c[3], c[0], R0);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); if (swap) g.rotateY(Math.PI / 2); g.computeVertexNormals(); return g; };
  const roofMat = { o: L(0xd2683e, { side: THREE.DoubleSide }), r: L(0xa82a3c, { side: THREE.DoubleSide }) };
  // façade: one bay (3.6 m) x one storey (3.4 m) per tile: cream wall, white-framed window, ochre floor band
  const bayTex = (wall, glass, band) => canvasTex(128, 128, (g) => { g.fillStyle = wall; g.fillRect(0, 0, 128, 128); g.fillStyle = band; g.fillRect(0, 116, 128, 12);
    g.fillStyle = "#fbfaf6"; g.fillRect(30, 28, 68, 66); g.fillStyle = glass; g.fillRect(35, 33, 27, 56); g.fillRect(66, 33, 27, 56); g.fillStyle = "#e6d3a6"; g.fillRect(26, 92, 76, 6); });
  const BAY = { o: bayTex("#f0e2bb", "#5d7d96", "#c99a5a"), r: bayTex("#efe6cf", "#4f6f8a", "#b8304a") };
  for (const k in BAY) { BAY[k].wrapS = BAY[k].wrapT = THREE.RepeatWrapping; }
  const faceMat = (k, rx, ry) => { const t = BAY[k].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(rx)), ry); return new THREE.MeshLambertMaterial({ map: t }); };
  const building = ([x0, x1, z0, z1, fl, roof, kind]) => {
    const w = x1 - x0, d = z1 - z0, H = fl * 3.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, plain = L(roof === "r" ? 0xefe6cf : 0xf0e2bb);
    const mx = faceMat(roof, d / 3.6, fl), mz = faceMat(roof, w / 3.6, fl);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), [mx, mx, plain, plain, mz, mz]); body.position.copy(V3(cx, H / 2 + .35, cz)); body.castShadow = body.receiveShadow = true; root.add(body);
    sbox(x0 - .15, x1 + .15, 0, .45, z0 - .15, z1 + .15, L(0xb9a888), false);                     // plinth
    sbox(x0 - .3, x1 + .3, H + .35, H + .75, z0 - .3, z1 + .3, L(roof === "r" ? 0xf6f1e4 : 0xf3e7c6));   // cornice
    const rf = new THREE.Mesh(hipGeo(w, d, Math.min(w, d) * (kind === "hall" ? .26 : .22)), roofMat[roof]); rf.position.copy(V3(cx, H + .75, cz)); rf.castShadow = true; root.add(rf);
    if (kind === "hq") {                                                                             // portico + steps on the east (square) side, name plate
      for (let k = -2; k <= 2; k++) sbox(x1 + 3.6, x1 + 4.4, 0, 7.2, cz + k * 3.2 - .4, cz + k * 3.2 + .4, L(0xfbf8f0));
      sbox(x1 - .2, x1 + 5.2, 7.2, 8, cz - 8.5, cz + 8.5, L(0xf6f1e4)); sbox(x1 - .2, x1 + 5.2, 8, 8.4, cz - 8.5, cz + 8.5, L(0xb8304a));
      for (let k = 0; k < 3; k++) sbox(x1 + 5.2 + k * .6, x1 + 5.8 + k * .6, 0, .45 - k * .15, cz - 7, cz + 7, L(0xd8d2c4), false);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.3), new THREE.MeshLambertMaterial({ map: canvasTex(1024, 104, (g) => { g.fillStyle = "#8f1b2c"; g.fillRect(0, 0, 1024, 104); g.fillStyle = "#ffd75a"; g.font = `800 58px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHI CỤC KIỂM NGƯ VÙNG IV", 512, 56, 980); }) }));
      plate.position.copy(V3(x1 + 5.25, 7.6, cz)); plate.rotation.y = Math.PI / 2; root.add(plate);
    }
    if (kind === "garage") for (let k = 0; k < 6; k++) { const zc = z0 + 3 + k * (d - 6) / 5; const door = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), L(0x6f7a84)); door.position.copy(V3(x0 - .03, 1.85, zc)); door.rotation.y = -Math.PI / 2; root.add(door); }
  };
  K.bld.forEach(building);

  /* ---- ground: drive, inner roads, pitch, garden, courtyard, parade square, basin ---- */
  const asphalt = gnd(0x707274), pave = gnd(0xc6c2b8);
  flat(K.X0, K.XE + 4, K.DZ - 4, K.DZ + 4, .06, asphalt); flat(K.X0, K.X0 + 12, K.DZ - 4, K.GZ + 5.6, .061, asphalt);
  flat(K.X0 + 2, K.XE + 4, K.R2 - 3.5, K.R2 + 3.5, .06, asphalt);
  flat(K.XE - 4, K.XE + 4, K.apron[3], K.DZ + 4, .06, asphalt);
  { const [a, b, c, d] = K.apron; flat(a, b, c, d, .05, gnd(0x8e9192)); for (let x = a + 10; x < b; x += 20) flat(x - .1, x + .1, c, d, .06, gnd(0xd9d6cc)); }
  { const [a, b, c, d] = K.garden; flat(a, b, c, d, .05, gnd(0xa78f69)); }
  { const [a, b, c, d] = K.court; flat(a, b, c, d, .05, pave); for (const [x, z] of [[461, -379], [480, -379]]) flat(x - 5, x + 5, z - 7, z + 7, .07, gnd(0x5f9a45)); }
  { const [a, b, c, d] = K.square; flat(a, b, c, d, .05, gnd(0xc4c0b6)); flat(a + 4, b - 4, c + 4, d - 4, .055, gnd(0xb3afa5)); }
  for (const [a, b, c, d] of [[570, 738, -348, -304], [494, 544, -428, -378], [690, 738, -416, -366], [562, 600, -416, -384]]) if (b > a && d > c) flat(a, b, c, d, .045, gnd(0x7e9a55));
  { const [a, b, c, d] = K.pitch, w = b - a, h = d - c;
    const t = canvasTex(256, 512, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#3f8c3b" : "#4a9a43"; g.fillRect(0, k * 64, 256, 64); }
      g.strokeStyle = "#f4f4f0"; g.lineWidth = 5; g.strokeRect(14, 14, 228, 484); g.beginPath(); g.moveTo(14, 256); g.lineTo(242, 256); g.stroke(); g.beginPath(); g.arc(128, 256, 40, 0, 7); g.stroke(); g.strokeRect(68, 14, 120, 60); g.strokeRect(68, 438, 120, 60); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); p.rotation.x = -Math.PI / 2; p.position.copy(V3((a + b) / 2, .07, (c + d) / 2)); p.receiveShadow = true; root.add(p);
    for (const z of [c + 1.5, d - 1.5]) { sbox((a + b) / 2 - 3, (a + b) / 2 - 2.85, 0, 2.2, z - .1, z + .1, L(0xffffff)); sbox((a + b) / 2 + 2.85, (a + b) / 2 + 3, 0, 2.2, z - .1, z + .1, L(0xffffff)); sbox((a + b) / 2 - 3, (a + b) / 2 + 3, 2.1, 2.25, z - .1, z + .1, L(0xffffff)); }
    for (let x = a - 1; x <= b + 1.01; x += 5) for (const z of [c - 1, d + 1]) sbox(x - .05, x + .05, 0, 4, z - .05, z + .05, L(0x2f6b3a), false);   // net posts
    for (const z of [c - 1, d + 1]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(w + 2, 4), L(0x2f6b3a, { transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); n.position.copy(V3((a + b) / 2, 2, z)); root.add(n); }
  }
  { const [a, b, c, d] = K.basin; sbox(a - 1, b + 1, 0, .5, c - 1, d + 1, L(0xcfcac0), false); flat(a, b, c, d, .52, L(0x2c535c)); }

  /* ---- walls: cream panels with pillars, the gate, guardhouses, name wall ---- */
  const wallM = L(0xeadcb6), capM = L(0xc9673e), pil = [];
  const wallRun = (x0, z0, x1, z1, h = 2.4) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 5));
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, .3), wallM); m.position.copy(V3((x0 + x1) / 2, h / 2, (z0 + z1) / 2)); m.rotation.y = Math.atan2(z1 - z0, x1 - x0); m.castShadow = m.receiveShadow = true; root.add(m);
    for (let k = 0; k <= n; k++) pil.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, h]); };
  wallRun(K.X0, K.ZN, K.X0, K.GZ + 5.6); wallRun(K.X0, K.GZ - 5.6, K.X0, K.ZS);
  wallRun(K.X0, K.ZN, K.X1, K.ZN); wallRun(K.X1, K.ZN, K.X1, -289.5);
  wallRun(K.X1, -289.5, K.X1, K.QZ, 1.1);                                                         // low sea wall on the east
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 1, .6), capM, pil.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    pil.forEach(([x, z, h], i) => { m4.compose(V3(x, (h + .3) / 2, z), q, new THREE.Vector3(1, h + .3, 1)); im.setMatrixAt(i, m4); }); im.castShadow = true; root.add(im); }
  // (v114, ảnh) gate at the end of the branch road: two cream pillars, a roofed beam with the red name board, sliding gate parked
  //  outside the south wing, guardhouse just inside on the south side, the north fence carries straight on from the north pillar
  { const zA = K.GZ + 5.6, zB = K.GZ - 5.6;
    for (const z of [zA, zB]) { sbox(K.X0 - 1, K.X0 + 1, 0, 5.2, z - .9, z + .9, L(0xf2e6c4)); sbox(K.X0 - 1.2, K.X0 + 1.2, 5.2, 5.5, z - 1.1, z + 1.1, capM); }
    sbox(K.X0 - .9, K.X0 + .9, 5.5, 6.7, zB - .9, zA + .9, L(0xf2e6c4));
    const rf = new THREE.Mesh(hipGeo(2.4, zA - zB + 3, 1.5), roofMat.r); rf.position.copy(V3(K.X0, 6.7, K.GZ)); rf.castShadow = true; root.add(rf);
    const t = canvasTex(1024, 112, (g) => { g.fillStyle = "#8f1b2c"; g.fillRect(0, 0, 1024, 112); g.strokeStyle = "#ffd75a"; g.lineWidth = 5; g.strokeRect(6, 6, 1012, 100);
      g.fillStyle = "#ffd75a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 62px ${F}`; g.fillText("CHI CỤC KIỂM NGƯ VÙNG IV", 512, 60, 980); });
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(zA - zB + 1, 1.05), new THREE.MeshLambertMaterial({ map: t })); p.position.copy(V3(K.X0 - s * .93, 6.1, K.GZ)); p.rotation.y = -s * Math.PI / 2; root.add(p); }
    sbox(K.X0 - .7, K.X0 - .55, .1, 1.9, zB - 8, zB - 1, L(0xc7ccd0));
    for (let z = zB - 7.8; z < zB - 1.1; z += .5) sbox(K.X0 - .66, K.X0 - .58, .1, 1.9, z - .03, z + .03, L(0xb6bcc1), false);
    building([443, 449, -284, -278.5, 1, "r"]);
  }
  // ICD yard beyond the north fence: fields of white concrete tetrapods (ảnh)
  { const n0 = []; const R2 = rng(77);
    for (const [a, b, c, d] of K.tetra) for (let x = a + 1.5; x < b - 1; x += 2.8) for (let z = c + 1.5; z < d - 1; z += 2.8) if (R2() < .82) n0.push([x + (R2() - .5) * .8, z + (R2() - .5) * .8]);
    const tg = tetrapodGeo(), im = new THREE.InstancedMesh(tg, L(0xdedcd5), n0.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    n0.forEach(([x, z], i) => { e.set(R2() * 6, R2() * 6, R2() * 6); q.setFromEuler(e); m4.compose(V3(x, .8, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.receiveShadow = true; root.add(im); }
  /* ---- flagpole (national flag) on the parade square, facing the head office ---- */
  const flagTex = canvasTex(192, 128, (g) => { g.fillStyle = "#da251d"; g.fillRect(0, 0, 192, 128); g.fillStyle = "#ffcd00"; g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 17 : 42, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(96 + r * Math.cos(a), 66 + r * Math.sin(a)); } g.closePath(); g.fill(); });
  const flag = (x, z, h, sz) => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, h, 10), L(0xdfe3e6)); pole.position.copy(V3(x, h / 2, z)); pole.castShadow = true; root.add(pole);
    const fg = new THREE.Group(); fg.position.copy(V3(x, h - sz * .4, z)); root.add(fg);
    const geo = new THREE.PlaneGeometry(sz * 1.5, sz, 8, 1); geo.translate(sz * .75, 0, 0);
    const f = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide })); fg.add(f); f.userData.dyn = true; fg.userData.dyn = true;
    const base = geo.attributes.position.array.slice();
    anim.push((t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3]; p.array[i * 3 + 2] = Math.sin(x0 * 1.3 - t * 4) * .12 * x0; } p.needsUpdate = true; fg.rotation.y = .5 + Math.sin(t * .3) * .2; }); };
  flag(K.flag[0], K.flag[1], 14, 1.6);
  sbox(K.flag[0] - 3, K.flag[0] + 3, 0, .6, K.flag[1] - 3, K.flag[1] + 3, L(0xcfcac0));
  { const [cx, cz, r] = K.dome, g = new THREE.Group(); g.position.copy(V3(cx, 0, cz)); root.add(g);   // round domed hall near the far edge (ảnh)
    const t = BAY.o.clone(); t.needsUpdate = true; t.repeat.set(Math.round(2 * Math.PI * r / 3.6), 2);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 6.8, 32, 1, true), new THREE.MeshLambertMaterial({ map: t })); body.position.y = 3.75; body.castShadow = body.receiveShadow = true; g.add(body);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + .5, r + .5, .5, 32), L(0xf3e7c6)); ring.position.y = 7.3; g.add(ring);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r * .92, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), L(0x8fa9b4)); dome.scale.y = .55; dome.position.y = 7.5; dome.castShadow = true; g.add(dome);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(r + .4, r + .4, .35, 32), L(0xb9a888)); pl.position.y = .18; g.add(pl); }

  /* ---- parked cars by the head office and garage ---- */
  { const cols = [0xf2f2f2, 0x2b2f36, 0xc9ccd0, 0x1f4f8f, 0xf2f2f2, 0x8a1d22];
    cols.forEach((c, k) => { const x = 486 + (k % 3) * 3.2, z = -404 - k * 0 - Math.floor(k / 3) * 54; sbox(x - 1, x + 1, .3, 1.3, z - 2.3, z + 2.3, L(c)); sbox(x - .9, x + .9, 1.3, 1.9, z - 1.2, z + 1.2, L(0x34414e)); }); }

  /* ---- quay along the sea: kerb, bollards, fenders; jetty on piles with the Kiểm Ngư ships ---- */
  sbox(K.X0, K.X1, 0, .35, K.QZ + .3, K.QZ + 1, L(0xd8d6cf), false);
  for (let x = K.X0 + 10; x < K.X1; x += 16) { sbox(x - .3, x + .3, 0, .7, K.QZ + 1.4, K.QZ + 2, L(0x2b2b2b), false); sbox(x - 1.2, x + 1.2, -1.5, .1, K.QZ - .2, K.QZ + .2, L(0x1c1c1c), false); }
  { const [a, b, c, d] = K.jetty; sbox(a, b, .2, 1.1, c, d, L(0xa4a6a6)); sbox(a, a + .3, 1.1, 2, c, d, L(0xe8e6df), false); sbox(b - .3, b, 1.1, 2, c, d, L(0xe8e6df), false);
    for (let z = c + 4; z < d; z += 8) for (const x of [a + 1.5, b - 1.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 4, 8), L(0x7d7f80)); p.position.copy(V3(x, -1.8, z)); root.add(p); }
    sbox(a - 4, b + 4, .2, 1.1, c - 8, c, L(0xa4a6a6)); }
  // white Kiểm Ngư ships: pointed white hull, red/blue bow stripes, "KIỂM NGƯ" on the side, 3-tier superstructure, mast and flag
  const sideT = bowRight => canvasTex(1024, 128, (g) => { g.clearRect(0, 0, 1024, 128); const X = v => bowRight ? v : 1024 - v;
    g.fillStyle = "#d22d2d"; g.beginPath(); g.moveTo(X(880), 0); g.lineTo(X(930), 0); g.lineTo(X(870), 128); g.lineTo(X(820), 128); g.fill();
    g.fillStyle = "#1f4fa8"; g.beginPath(); g.moveTo(X(945), 0); g.lineTo(X(975), 0); g.lineTo(X(915), 128); g.lineTo(X(885), 128); g.fill();
    g.fillStyle = "#1f4fa8"; g.font = `900 64px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("KIỂM NGƯ", X(560), 58); });
  const sideM = new THREE.MeshLambertMaterial({ map: sideT(true), transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -2 });
  const sideMR = new THREE.MeshLambertMaterial({ map: sideT(false), transparent: true, alphaTest: .3, polygonOffset: true, polygonOffsetFactor: -2 });
  const ship = (x, z, hdg, Ls) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = hdg; root.add(g);
    const B = Ls * .15, hh = 4.6, sh = new THREE.Shape([new THREE.Vector2(-Ls / 2, -B / 2), new THREE.Vector2(Ls / 2 - B * 1.2, -B / 2), new THREE.Vector2(Ls / 2, 0), new THREE.Vector2(Ls / 2 - B * 1.2, B / 2), new THREE.Vector2(-Ls / 2, B / 2)]);
    const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: hh, bevelEnabled: false }), L(0xf4f6f7)); hull.rotation.x = -Math.PI / 2; hull.position.y = -1.6; hull.castShadow = true; g.add(hull);
    const boot = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false }), L(0x9b2a2a)); boot.rotation.x = -Math.PI / 2; boot.position.y = -1.6; boot.scale.set(1.004, 1.004, 1); g.add(boot);
    const deck = new THREE.Mesh(new THREE.ShapeGeometry(sh), L(0x8d9497)); deck.rotation.x = -Math.PI / 2; deck.position.y = hh - 1.58; g.add(deck);
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(Ls - B * 1.2, hh - .6), s > 0 ? sideM : sideMR); p.position.set(-B * .6, hh / 2 - 1.3, s * (B / 2 + .03)); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    const tier = (l, h, w, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, w), L(0xf6f7f8)); b.position.set(x, y + h / 2, 0); b.castShadow = true; g.add(b); return b; };
    tier(Ls * .42, 2.6, B * .86, -Ls * .06, hh - 1.6); tier(Ls * .3, 2.5, B * .74, -Ls * .02, hh + 1); const br = tier(Ls * .17, 2.3, B * .7, Ls * .03, hh + 3.5);
    const win = new THREE.Mesh(new THREE.BoxGeometry(.05, .8, B * .62), L(0x22303c)); win.position.set(Ls * .03 + Ls * .085 + .02, hh + 4.9, 0); g.add(win);
    for (const s of [1, -1]) { const w2 = new THREE.Mesh(new THREE.BoxGeometry(Ls * .14, .7, .05), L(0x22303c)); w2.position.set(Ls * .03, hh + 4.9, s * B * .35); g.add(w2); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 7, 8), L(0xf6f7f8)); mast.position.set(Ls * .02, hh + 9.3, 0); g.add(mast);
    const yard = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, B * .6), L(0xf6f7f8)); yard.position.set(Ls * .02, hh + 11.3, 0); g.add(yard);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(.25, .2, 2.6), L(0x3a3f44)); radar.position.set(Ls * .02, hh + 12.9, 0); g.add(radar); radar.userData.dyn = true;
    anim.push(t => { radar.rotation.y = t * 1.6; });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide })); fl.position.set(-Ls / 2 + .3, hh + 1.2, 0); g.add(fl);
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 3, 6), L(0xdddddd)); fp.position.set(-Ls / 2 + .3 - .9, hh, 0); g.add(fp);
    for (const s of [1, -1]) { const raft = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.6, 10), L(0xf28b24)); raft.rotation.x = Math.PI / 2; raft.position.set(-Ls * .12, hh + 1.6, s * (B * .43 + .3)); g.add(raft); }
  };
  { const [a, b, c] = K.jetty; ship(a - 6.8, c + 36, -Math.PI / 2, 62); ship(a - 6.8, c + 104, -Math.PI / 2, 58); ship(b + 6.8, c + 40, -Math.PI / 2, 60); ship(b + 6.8, c + 104, -Math.PI / 2, 56); ship(K.X1 + 7, -470, Math.PI / 2, 66); }
}

/* ============ (v114) cars and pickups now and then driving in and out of Khu Kiểm Ngư 4: branch road (right-hand lane) -> gate ->
   inner drive -> east road -> park on the concrete apron for a while -> back out the same way. Staggered, so they never meet head-on in a lane. */
function buildKiemNguTraffic() {
  const K = KNB, cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const B = (g, w, h, d, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(c)); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const wheels = (g, zs, r = .36, half = .82) => { for (const z of zs) for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .26, 12), L(0x1b1c1e)); o.rotation.z = Math.PI / 2; o.position.set(s * half, r, z); g.add(o); } };
  const lights = (g, zf, zb, y) => { for (const s of [-1, 1]) { B(g, .32, .14, .05, 0xf6f3e2, s * .62, y, zf - .01); B(g, .3, .16, .05, 0xb3201d, s * .64, y, zb + .01); } };
  const sedan = col => CARS.sedan(col), pickup = col => CARS.pickup(col);   // (v121) rounded glossy models, front = -z
  // lanes (drive on the right). Branch road frame: J -> E, n points north
  const J = SITE.kiemNgu[0], E = SITE.kiemNgu[1], l = Math.hypot(E[0] - J[0], E[1] - J[1]), u = [(E[0] - J[0]) / l, (E[1] - J[1]) / l], n = [-u[1], u[0]];
  const on = (s, o) => [J[0] + u[0] * s + n[0] * o, J[1] + u[1] * s + n[1] * o];
  const XE = K.XE, AZ = K.apron[3] - 12;
  const SZ = AZ - 4.5, spots = [650, 664, 678, 692];
  const defs = [[pickup, 0xf2f2f0, 0], [sedan, 0xd9dcdf, 1], [pickup, 0x2b3f5c, 2], [sedan, 0x1d1f22, 3]];
  /* (v114) every leg is a smooth curve (smoothPath); the body sits between its two axles so it swings through a turn, and the car eases off
     before each bend (bendSpeed). Arrive: in through the gate, down the east road, nose into a bay. Leave: back out in an arc, then drive off. */
  /* (v131) the cars come all the way from Nguyễn Trọng Kỷ: in through the port gate (barrier), down the port road, left into the branch
     road; on the way out the same in reverse. They appear / vanish only at the far end of NTK, out of sight like the trucks. */
  const PR = SITE.portRoad, lz = (a, b, z) => [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z];
  const C0 = SITE.ntk.slice(0, -1).concat([PR[0], PR[1], lz(PR[1], PR[2], J[1] + 12)]);
  const laneIn = laneLine(C0), laneOut = laneLine(C0.slice().reverse());   // (v162) lanes of the widened port road
  const HIDE = 55;
  /* (v199) the parking apron is narrow: one car at a time drives in to its bay or backs out and leaves (a car arriving waits at the apron
     edge while another one is manoeuvring there, so they never end up nose to nose between the bays) */
  const apron = { owner: null }, onApron = q => q[1] < AZ + 9 && q[0] > XE - 8;
  defs.forEach(([mk, col, k]) => {
    const g = mk(col); g.visible = false; g.userData.dyn = true; scene.add(g);
    const veh = { x: 0, z: 0, heading: 0, hl: mk === pickup ? 2.7 : 2.4, hw: 1, v: 0, hidden: true }; vehicles.push(veh);
    const x = spots[k], WB = mk === pickup ? 3.25 : 2.8;
    const pin = smoothPath(laneIn.concat([on(7, -2), on(l - 9, -2), [K.X0 - 3, K.GZ - 2.2], [K.X0 + 9, K.GZ - 2.2], [K.X0 + 16, K.DZ - 2], [XE - 2, K.DZ - 2], [XE - 2, AZ + 5.5], [x + 6, AZ + 5.5], [x, AZ + 1], [x, SZ]]), 8);
    const prev = smoothPath([[x - 9, AZ + 1.5], [x, AZ + 1.5], [x, SZ]], 4);   // the car reverses along this from its end back to the start
    const pout = smoothPath([[x - 9, AZ + 1.5], [XE + 2, AZ + 1.5], [XE + 2, K.DZ + 2], [K.X0 + 16, K.DZ + 2], [K.X0 + 9, K.GZ + 2.2], [K.X0 - 3, K.GZ + 2.2], on(l - 9, 2), on(7, 2)].concat(laneOut.slice(1)), 8);
    /* (v165) gap acceptance for the left turn into the branch road: wait short of the northbound lane until it is clear (no head-on standoff with a truck coming up) */
    let sW = -1; { const cxz = z => { for (let i = 0; i < PR.length - 1; i++) { const a = PR[i], b = PR[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return PR[0][0]; };
      for (let s = 0; s < pin.total; s += .5) { const q = pin.at(s); if (Math.abs(q[1] - J[1]) < 40 && q[0] > cxz(q[1]) - .8) { sW = s - veh.hl - 1.5; break; } } }
    const turnBusy = () => vehicles.some(o => { if (o === veh || o.hidden || o.parked) return false; const ch = Math.cos(o.heading), c = PR[1][0] + (PR[2][0] - PR[1][0]) * (o.z - PR[1][1]) / (PR[2][1] - PR[1][1]);
      return o.x > c - 1.5 && o.x < c + 8 && o.z > J[1] - 70 && o.z < J[1] + 10 && (ch > .3 || (o.z > J[1] - 14 && o.x > c + 1)); });
    let sA = 0; for (let s = 0; s < pin.total; s += .5) if (onApron(pin.at(s))) { sA = s - veh.hl - 2; break; }
    const V = { st: "wait", t0: 8 + k * 26, s: 0, v: 0 }; (window.KN_CARS = window.KN_CARS || []).push({ V, g, pin, prev, pout });
    const place = (P, s) => { const q = P.pose(s, WB), o = veh._po || { off: 0, yaw: 0 }; q.x += q.fz * o.off; q.z -= q.fx * o.off; const h = Math.atan2(q.fx, q.fz) + o.yaw;
      g.position.copy(V3(q.x, 0, q.z)); g.rotation.y = -h; veh.x = q.x; veh.z = q.z; veh.heading = h; veh.v = V.v; return q; };   // model front = -z   (v199: + sideways offset while overtaking on the right)
    anim.push((t, dt) => {
      dt = Math.min(dt || .016, .1);
      if (V.st === "wait") { veh.hidden = true; if (t > V.t0 && window.KN_CARS.some(c => c.V !== V && c.V.st === "in" && c.V.s < 60)) V.t0 = t + 8; if (t > V.t0) { V.st = "in"; V.s = 0; V.v = 9; place(pin, 0); } return; }
      if (V.st === "park") { if (t > V.t0 && apron.owner && apron.owner !== V) V.t0 = t + 3; if (t > V.t0) { apron.owner = V; V.st = "back"; V.s = prev.total; V.v = 0; } return; }
      if (V.st === "back") {   // slow reverse out of the bay, swinging the nose round to face the way out
        V.v += clamp(Math.min(1.6, .4 + V.s * .5) - V.v, -3 * dt, 1.2 * dt); V.s -= V.v * dt;
        if (V.s <= 0) { V.s = 0; V.v = 0; V.st = "out"; } place(prev, V.s); return; }
      const P = V.st === "in" ? pin : pout, q = P.at(V.s), left = P.total - V.s;
      const inside = q[0] > K.X0 - 2, nearGate = Math.abs(q[0] - K.X0) < 12;
      let want = Math.min(inside ? 6 : 11, nearGate ? 3 : 99, P.bendSpeed(V.s, 28, 11), V.st === "in" ? .3 + left * .55 : 99, V.st === "out" ? 1.2 + V.s * .6 : 99);
      if (V.st === "in" && V.s > sA - 30) { if (apron.owner && apron.owner !== V) { if (V.s < sA + .3) want = Math.min(want, Math.max(0, (sA - V.s) * .6)); } else if (V.s > sA - 4) apron.owner = V; }   // (v199) one car on the apron at a time
      if (V.st === "out" && apron.owner === V && !onApron(q) && V.s > 6) apron.owner = null;
      { const pq = P.pose(V.s, WB); want = Math.min(want, barrierLimit(veh, pq.fx, pq.fz)); }                                   // port gate barrier
      if (V.st === "in" && sW > 0 && V.s < sW + .3 && V.s > sW - 40 && turnBusy()) want = Math.min(want, Math.max(0, (sW - V.s) * .6));   // (v165) wait for a gap before turning across
      // (v199, ledat) vượt phải on NTK / the port road (not near the gate barrier, not just before its own turn into the branch road)
      veh.v = V.v; veh._po = (V.st === "in" || V.st === "out") && !inside ? passRight(veh, laneFn(P, V.s), want, len => passZone(P, V.s, len, HIDE + 5, P.total - 10,
        q => q[0] < K.X0 - 25 && Math.hypot(q[0] - J[0], q[1] - J[1]) > 30), dt) : veh._po && veh._po.off > .05 ? passRight(veh, laneFn(P, V.s), want, () => false, dt) : null;
      const LN = laneFn(P, V.s), lk = veh._po ? veh._po.look : 0;
      for (let d = 0; d <= 26; d += 2) { const a = lk ? offPt(LN(veh.hl + d), lk) : P.at(V.s + veh.hl + d); let hit = false;                                      // keep behind traffic in the lane
        for (const o of vehicles) { if (o === veh || o.hidden || (o.x - veh.x) * Math.sin(veh.heading) + (o.z - veh.z) * Math.cos(veh.heading) <= 0) continue; const sn = Math.sin(o.heading), cs = Math.cos(o.heading), dx = a[0] - o.x, dz = a[1] - o.z;
          if (Math.sin(veh.heading) * sn + Math.cos(veh.heading) * cs < -.5 && d > 4) continue;
          if (Math.abs(dx * sn + dz * cs) < (o.hl || 3) + .5 && Math.abs(dx * cs - dz * sn) < (o.hw || 1) + 1) { hit = true; break; } }
        if (hit) { want = Math.min(want, Math.max(0, (d - 3) * .7)); break; } }
      const vis = V.st === "in" ? V.s > HIDE : V.st === "out" ? V.s < P.total - HIDE : true; g.visible = vis; veh.hidden = !vis;
      want = sweepYield(veh, want); veh.v = V.v;
      V.v += clamp(want - V.v, -4 * dt, 1.8 * dt); V.s += V.v * dt; place(P, V.s);
      if (V.s >= P.total - .05) {
        if (V.st === "in") { V.st = "park"; V.t0 = t + 25 + ((k * 7) % 4) * 8; if (apron.owner === V) apron.owner = null; }
        else { V.st = "wait"; g.visible = false; V.t0 = t + 60 + k * 9; }
      }
    });
  });
}

/* ================= (v136, ảnh ledat) TRẠM CÂN 3: on the west side of the port road opposite Bãi Dăm Đại Thắng (same side as Trung tâm khai thác).
   Stone trucks coming in pull off onto it before going down to the wharf. Steel plate between yellow/black kerbs, concrete ramps,
   grey control cabinets on yellow-banded plinths, a pole with a red beacon and cameras, a traffic light with a horn speaker, a solar street light. ================= */
function tc3Line() {   // plate centre line: [[x, z] at the north end, [x, z] at the south end], 10.8 m west of the road centre
  const R = SITE.portRoad, cx = z => { for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return R[0][0]; };
  const z1 = -635, z2 = -653, x1 = cx(z1), x2 = cx(z2), dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), nx = dz / l, nz = -dx / l;   // (nx, nz) points to the right of the southbound direction = west
  const W3 = 10.9;   // (v162) the road is wider now: the pad sits just off the new road edge (v160: 8.6, clear of the Tổ cầu bến row)
  return [[x1 + nx * W3, z1 + nz * W3], [x2 + nx * W3, z2 + nz * W3]];
}
function buildWeighbridge3() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const [[x1, z1], [x2, z2]] = tc3Line(), PL = Math.hypot(x2 - x1, z2 - z1), PW = 3.5;
  const g = new THREE.Group(); g.position.copy(V3((x1 + x2) / 2, 0, (z1 + z2) / 2)); g.rotation.y = Math.atan2(x2 - x1, -(z2 - z1)); scene.add(g);   // local +z = southbound (driving direction), local +x = towards the road (east)
  const bx = (w, h, d, c, x, y, z, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? lam(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const cyl = (r, h, c, x, y, z, p = g) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), typeof c === "number" ? lam(c) : c); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  // muddy steel deck with a seam, gravel pad round it, concrete ramps at both ends
  const deckT = canvasTex(128, 512, (c, w, h) => { c.fillStyle = "#6e6a62"; c.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(${Math.random() < .5 ? "40,38,34" : "150,145,135"},${.08 + Math.random() * .15})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 10); }
    c.fillStyle = "rgba(30,28,25,.5)"; c.fillRect(0, h / 2 - 2, w, 3); for (const x of [.3, .7]) { c.fillStyle = "rgba(35,33,30,.25)"; c.fillRect(x * w - 10, 0, 20, h); } });
  bx(PW + 4.4, .06, PL + 9, 0x77736a, -.4, .03, 0);
  bx(PW, .2, PL, lam(0xffffff, { map: deckT }), 0, .1, 0);
  for (const e of [-1, 1]) { const r = bx(PW, .2, 3, 0x8d8a83, 0, .05, e * (PL / 2 + 1.4)); r.rotation.x = e * .065; }
  // yellow / black striped kerbs along both sides
  const kT = canvasTex(256, 32, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? "#1f1f1f" : "#e6b81e"; c.fillRect(k * w / 8, 0, w / 8, h); } c.fillStyle = "rgba(90,80,60,.25)"; c.fillRect(0, h * .7, w, h * .3); });
  for (const s of [-1, 1]) { const t = kT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(PL / 4, 1); const km = lam(0xffffff, { map: t });
    const k = bx(.32, .34, PL + 2, 0xffffff, s * (PW / 2 + .2), .17, 0); k.material = [km, km, lam(0xd6b02a), km, km, km]; }
  // control cabinets on concrete plinths with a yellow band (between the deck and the road), conduit
  for (const zc of [-PL / 2 + 1.5, PL / 2 - 3]) { const cx = PW / 2 + 1.6;
    bx(1.0, .55, 1.0, 0x8b8a86, cx, .28, zc); bx(1.02, .35, 1.02, 0xe2b524, cx, .72, zc); bx(.9, 1.15, .8, 0xe6e7e4, cx, 1.47, zc); bx(.92, .06, .82, 0xd5d6d3, cx, 2.08, zc);
    for (const dz of [-.2, .2]) bx(.2, .1, .02, 0x333333, cx + .2 * 0, 1.0, zc + dz + .41 * 0).position.z = zc - .41; }
  // pole with cable coils, red beacon and a camera; a traffic-light pole with a horn speaker at the exit end; a solar street light
  { const px = PW / 2 + .8, pz = -PL / 2 - .6; cyl(.07, 6.2, 0xc9cbcc, px, 3.1, pz); cyl(.16, .12, 0x222222, px, 4.8, pz); cyl(.12, .25, lam(0xd8261f, { emissive: 0x551010 }), px - .2, 3.7, pz); bx(.18, .14, .32, 0xf0f0f0, px - .1, 4.2, pz - .2); }
  { const px = PW / 2 + .8, pz = PL / 2 + .8; cyl(.07, 5, 0x9aa1a5, px, 2.5, pz); bx(.32, .7, .26, 0x1d1d1d, px, 3.7, pz + .1); cyl(.1, .06, lam(0xe02020, { emissive: 0xaa1010 }), px, 3.9, pz + .25).rotation.x = Math.PI / 2;
    const sp = cyl(.13, .3, 0xd9d9d9, px - .1, 4.7, pz); sp.rotation.x = Math.PI / 2;
    const ph = canvasTex(256, 48, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = `800 30px ${F}`; c.textAlign = "center"; c.fillText("TRẠM CÂN 3", w / 2, 34); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .24), lam(0xffffff, { map: ph, side: THREE.DoubleSide })); pl.position.set(px, 3.1, pz + .1); pl.rotation.y = Math.PI; g.add(pl); }
  { const px = -PW / 2 - 1.6, pz = 2; cyl(.08, 8, 0xc9cbcc, px, 4, pz); const arm = bx(.08, .08, 1.8, 0xc9cbcc, px + .7, 7.9, pz); arm.rotation.y = Math.PI / 2; bx(1.2, .08, .45, 0x2a2d33, px + 1.5, 8.0, pz); }
  // safety barrier frame and a little gravel heap on the far side (ảnh)
  for (let k = 0; k < 3; k++) { const f = bx(.06, 1.1, 2, 0xd8b22a, -PW / 2 - 1.2, .55, -PL / 2 + 3 + k * 2.3); f.rotation.x = .05; }
}

/* (v163, ảnh ledat) cấu kiện bê tông: concrete tetrapods brought in on the DACINCO lowboys, set down in two rows at the west end of Bến 3 vạn
   (clear of the truck turn at x -166) for loading onto the barge */
function buildTetraYard() {
  const g = new THREE.Group(); scene.add(g); const R = rng(163);
  for (const [z, n] of [[-941.6, 6], [-922.2, 5]]) for (let k = 0; k < n; k++) { const x = -184 - k * 3.5 - (z > -930 ? 1.6 : 0), m = VEH.tetra(g, 0, 0, 0, R() * 2.1); m.position.x = x; m.position.z = -z; }
  for (const [x, z] of [[-179.5, -941.6], [-179.5, -922.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 8), new THREE.MeshLambertMaterial({ color: 0xf06a1a })); c.position.copy(V3(x, .35, z)); g.add(c); }   // traffic cones at the row ends
}
