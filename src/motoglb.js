/* (v233, ledat) Ba xe máy dựng bằng Blender: Honda Air Blade 79-C1 761.55, Honda Wave RSX 79-C1 333.60, SYM Attila 79-C1 022.60.
   Each model is loaded once (moto_*.glb, or the base64 moto_*_glb.txt copy on the claude.ai page), merged into one mesh per material
   with the two wheels kept as spinning groups, and shared by 5 bikes of that model (the original + 4 copies with their own number plates):
   - office motorbike shed behind the building: the 3 originals + 1 copy of each (v234: not in the forecourt);
   - wharf: 1 copy of each parked with the other motorbikes beside Chòi Taluy;
   - road: 2 copies of each, ridden in the kerb lane along Nguyễn Trọng Kỷ and the port road to the wharf and back.
   The detailed model shows only near the camera; further away a light procedural scooter stands in. */
const MOTO_GLB = (() => {
  const XFILE = (name, cb, fail) => {   // XHR works for http(s) and for file:// test pages
    const get = (url, type, ok, bad) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = type;
      x.onload = () => (x.status === 200 || (x.status === 0 && x.response)) ? ok(x.response) : bad(); x.onerror = bad; x.send(); };
    get(name + ".glb?v=233", "arraybuffer", cb, () => get(name + "_glb.txt?v=233", "text", t => { try { cb(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer); } catch (e) { fail(e); } }, fail));
  };
  const MODELS = {
    ab:   { file: "moto_ab", plate: "BienSo", plateUV: true, txt: null, standin: ["vision", 0x1c2b4a],
            stand: /^(ChanNghieng|ChanChong_.*)$/, wf: /^(Lop_Truoc|Vanh_Truoc|Moay_Truoc|Dia_Truoc|DiaLo_Truoc_\d+|DiaTam_Truoc)$/, wr: /^(Lop_Sau|Vanh_Sau|Moay_Sau)$/, tf: "Lop_Truoc", tr: "Lop_Sau", seat: .846, seatX: -.3 },
    wave: { file: "moto_wave", plate: "BS_BienSo", plateUV: true, txt: null, standin: ["vision", 0x2f6fb8],
            stand: /^CH_(ChanChong|ChanChongDe|ChongDung[PT])$/, wf: /^BT_(Lop|Gai|Vanh|Dum|Cam|DauCam)$/, wr: /^BS_(Lop|Gai|Vanh|Dum|Cam|DauCam)$/, tf: "BT_Lop", tr: "BS_Lop", seat: .767, seatX: -.32 },
    att:  { file: "moto_att", plate: "AT_BienSo", plateUV: false, txt: /^AT_SoBien_(Tren|Duoi)$/, standin: ["retro", 0xb81f2a],
            stand: /^AT_(ChanNghieng|DeChanNghieng|ChanChongL|ChanChongR|GiangChong|DapChong|DeChongL|DeChongR)$/, wf: /^AT_(LopTruoc|VanhTruoc|MoayTruoc|NanTruoc|DiaPhanh|DiaPhanhTam|LoDia\d+)$/, wr: /^AT_(LopSau|VanhSau|MoaySau|NanSau)$/, tf: "AT_LopTruoc", tr: "AT_LopSau", seat: .834, seatX: -.36 }
  };
  let env = null; const envMats = [];
  const envUp = () => { if (typeof renderer === "undefined" || !renderer) return setTimeout(envUp, 400);
    if (!env) try { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const c2 = cv.getContext("2d"), gr = c2.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, "#9cc4ea"); gr.addColorStop(.42, "#eef4f8"); gr.addColorStop(.5, "#ffffff"); gr.addColorStop(.56, "#8d8a82"); gr.addColorStop(1, "#4a4842"); c2.fillStyle = gr; c2.fillRect(0, 0, 256, 128);
      const eq = new THREE.CanvasTexture(cv); eq.mapping = THREE.EquirectangularReflectionMapping;
      const pm = new THREE.PMREMGenerator(renderer); env = pm.fromEquirectangular(eq).texture; pm.dispose(); eq.dispose(); } catch (e) { console.warn("moto env", e); return; }
    for (const m of envMats.splice(0)) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = m.metalness > .5 ? 1 : .55; m.needsUpdate = true; } };
  // white Vietnamese motorbike plate, two lines ("79-C1" / "761.55"), drawn like ledat's bien_so png
  const plateTex = (l1, l2) => { const c = document.createElement("canvas"); c.width = 380; c.height = 280; const g = c.getContext("2d");
    g.fillStyle = "#eceeea"; g.fillRect(0, 0, 380, 280); g.strokeStyle = "#151515"; g.lineWidth = 9; g.beginPath();
    if (g.roundRect) g.roundRect(6, 6, 368, 268, 14); else g.rect(6, 6, 368, 268); g.stroke();
    g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '800 112px "Be Vietnam Pro", "Arial Narrow", Arial, sans-serif';
    g.fillText(l1, 190, 80, 330); g.fillText(l2, 190, 204, 340);
    g.strokeStyle = "#555"; g.lineWidth = 2; g.beginPath(); g.arc(198, 42, 10, 0, 6.3); g.stroke();
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 4; return t; };
  // light copy for the middle distance: vertex clustering (cell ~1.5 cm, normals kept apart), all parts in one vertex-coloured mesh
  function cluster(geo, cell) {
    const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index, map = new Map(), ids = new Int32Array(P.count), acc = [];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N ? N.getX(i) : 0, ny = N ? N.getY(i) : 1, nz = N ? N.getZ(i) : 0;
      const k = Math.round(x / cell) + "," + Math.round(y / cell) + "," + Math.round(z / cell) + "," + Math.round(nx * 1.4) + Math.round(ny * 1.4) + Math.round(nz * 1.4);
      let c = map.get(k); if (c === undefined) { c = acc.length / 7; map.set(k, c); acc.push(0, 0, 0, 0, 0, 0, 0); }
      const o = c * 7; acc[o] += x; acc[o + 1] += y; acc[o + 2] += z; acc[o + 3] += nx; acc[o + 4] += ny; acc[o + 5] += nz; acc[o + 6]++; ids[i] = c; }
    const n = acc.length / 7, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let c = 0; c < n; c++) { const o = c * 7, w = acc[o + 6], l = Math.hypot(acc[o + 3], acc[o + 4], acc[o + 5]) || 1;
      pos[c * 3] = acc[o] / w; pos[c * 3 + 1] = acc[o + 1] / w; pos[c * 3 + 2] = acc[o + 2] / w; nor[c * 3] = acc[o + 3] / l; nor[c * 3 + 1] = acc[o + 4] / l; nor[c * 3 + 2] = acc[o + 5] / l; }
    const out = [], cnt = I ? I.count : P.count;
    for (let t = 0; t < cnt; t += 3) { const a = ids[I ? I.getX(t) : t], b = ids[I ? I.getX(t + 1) : t + 1], c = ids[I ? I.getX(t + 2) : t + 2]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
    return { pos, nor, idx: out };
  }
  function lod1(meshes, cell) {   // -> one BufferGeometry with vertex colours
    const parts = []; let nv = 0, ni = 0;
    for (const m of meshes) { const mat = m.material; if (!mat || (mat.transparent && mat.opacity < .6)) continue;
      const r = cluster(m.geometry, cell), col = mat.map ? new THREE.Color(0xe8e8e4) : mat.color.clone();
      parts.push([r, col]); nv += r.pos.length / 3; ni += r.idx.length; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), colr = new Float32Array(nv * 3), idx = new Uint32Array(ni); let vo = 0, io = 0;
    for (const [r, c] of parts) { pos.set(r.pos, vo * 3); nor.set(r.nor, vo * 3); for (let i = 0; i < r.pos.length / 3; i++) colr.set([c.r, c.g, c.b], (vo + i) * 3);
      for (const k of r.idx) idx[io++] = k + vo; vo += r.pos.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colr, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
  }
  let lodMat = null;
  const tpl = {}, waiting = {};
  function prepare(key, gl) {
    const M = MODELS[key];
    gl.scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => { if (!m || m.userData.mgTuned) return; m.userData.mgTuned = true; envMats.push(m);
        if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB();
        if (m.transmission) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, .35); m.depthWrite = false; }
        if (m.opacity < 1) { m.transparent = true; m.depthWrite = false; }
        const n = m.name || "";
        if (/Crom|Chrome|Inox|Guong|Mirror/.test(n)) { m.metalness = 1; m.roughness = .12; }
        else if (/Alu|Nhom|Alloy|Dia$|Silver|Steel/.test(n)) { m.metalness = .85; m.roughness = .3; }
        else if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, .3);
        m.needsUpdate = true; }); });
    // two templates sharing materials: parked (stands down) and ridden (side / centre stand folded away = removed)
    const ridden = gl.scene.clone(true); { const drop = []; ridden.traverse(o => { if (M.stand.test(o.name)) drop.push(o); }); drop.forEach(o => o.parent.remove(o)); }
    tpl[key] = { park: build(M, gl.scene), ride: build(M, ridden) };
    envUp();
    for (const f of (waiting[key] || [])) f(); waiting[key] = [];
  }
  function build(M, s) {
    s.updateMatrixWorld(true);
    // wheels: own groups pivoting on the axle (centre of the tyre)
    const wheels = [];
    for (const [re, tyre, nm] of [[M.wf, M.tf, "Wheel_F"], [M.wr, M.tr, "Wheel_R"]]) {
      const ty = s.getObjectByName(tyre); const bb = new THREE.Box3().setFromObject(ty), c = bb.getCenter(new THREE.Vector3());
      const wg = new THREE.Group(); wg.name = nm; wg.position.copy(c); s.add(wg); wg.updateMatrixWorld(true);
      const parts = []; s.traverse(o => { if (o.isMesh && re.test(o.name)) parts.push(o); }); for (const o of parts) wg.attach(o);
      mergeGltfByMaterial(wg, /^\b$/); wheels.push(wg); }
    // number plate stays its own mesh (each copy gets its own texture); Attila's modelled digits are replaced by the drawn plate
    const pl = s.getObjectByName(M.plate); pl.name = "Plate";
    if (M.txt) { const drop = []; s.traverse(o => { if (M.txt.test(o.name)) drop.push(o); }); drop.forEach(o => o.parent.remove(o)); }
    if (!M.plateUV) {   // planar UVs facing the rear (-X): u across (+Z right as seen from behind), v down
      const g = pl.geometry, P = g.attributes.position; g.computeBoundingBox(); const b = g.boundingBox, uv = new Float32Array(P.count * 2);
      for (let i = 0; i < P.count; i++) { uv[i * 2] = (P.getZ(i) - b.min.z) / (b.max.z - b.min.z); uv[i * 2 + 1] = (b.max.y - P.getY(i)) / (b.max.y - b.min.y); }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); }
    { const wrap = new THREE.Group(); wrap.name = "PlateKeep"; s.add(wrap); wrap.attach(pl); }
    mergeGltfByMaterial(s, /^(Wheel_F|Wheel_R|PlateKeep)$/);
    s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    if (!lodMat) { lodMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .42 }); envMats.push(lodMat); }
    const lodN = (name, cell) => { const s1 = new THREE.Group(); s1.name = name; s1.rotation.copy(s.rotation); s1.position.copy(s.position);
      { const body = s.children.filter(o => o.isMesh); const m = new THREE.Mesh(lod1(body, cell), lodMat); m.castShadow = true; s1.add(m); }
      for (const wg of s.children.filter(o => /^Wheel_/.test(o.name))) { const g2 = new THREE.Group(); g2.name = wg.name; g2.position.copy(wg.position);
        const m = new THREE.Mesh(lod1(wg.children.filter(o => o.isMesh), cell), lodMat); m.castShadow = cell < .05; g2.add(m); s1.add(g2); }
      { const pk = s.getObjectByName("PlateKeep"), c = pk.clone(true); s1.add(c); } return s1; };
    const s1 = lodN("LOD1", .03), s2 = lodN("LOD2", .07);
    s.name = "LOD0";
    const w = new THREE.Group(); w.add(s); w.add(s1); w.add(s2); w.rotation.y = Math.PI / 2;   // glTF +X (front) -> three -Z
    return w;
  }
  const asked = {};
  function want(key, cb) {
    if (tpl[key]) return cb();
    (waiting[key] = waiting[key] || []).push(cb);
    if (asked[key]) return; asked[key] = true;
    XFILE(MODELS[key].file, bin => { try { new THREE.GLTFLoader().parse(bin, "", gl => { try { prepare(key, gl); } catch (e) { console.warn("moto glb", key, e); } }, e => console.warn("moto glb", key, e)); } catch (e) { console.warn("moto glb", key, e); } },
      e => console.warn("moto glb load", key, e));
  }
  // one bike: outer group (heading, lean) holding the light stand-in and, once loaded, the detailed copy
  function bike(key, plate, opt = {}) {
    const M = MODELS[key], g = new THREE.Group(); g.userData.dyn = true;
    const fb = SCOOTER.make(M.standin[1], M.standin[0], { ridden: !!opt.ridden }); g.add(fb);
    const B = { key, g, fb, model: null, wheels: [], plate, asked: false };
    B.load = () => { if (B.asked) return; B.asked = true; want(key, () => {
      const m = tpl[key][opt.ridden ? "ride" : "park"].clone(true); m.visible = false;
      let pm = null;
      m.traverse(o => { if (o.name === "Wheel_F" || o.name === "Wheel_R") B.wheels.push(o);
        if (o.name === "Plate") { if (!pm) { pm = o.material.clone(); pm.map = plateTex(plate[0], plate[1]); pm.color.setHex(0xffffff); pm.metalness = 0; pm.roughness = .5; pm.needsUpdate = true; } o.material = pm; } });
      B.L = ["LOD0", "LOD1", "LOD2"].map(n => m.getObjectByName(n)); B.lv = -1;
      if (!opt.ridden) for (const l of B.L) l.rotation.x = -.045;   // resting on the side stand (left)
      g.add(m); B.model = m; }); };
    return B;
  }
  return { MODELS, bike, tpl };
})();

function buildMotoGlb() {
  const PL = {   // 79 = Khánh Hòa; the first one of each model is ledat's own plate
    ab:   [["79-C1", "761.55"], ["79-H1", "248.07"], ["79-D1", "530.92"], ["79-C1", "117.46"], ["79-N1", "683.21"]],
    wave: [["79-C1", "333.60"], ["79-K1", "905.18"], ["79-F1", "072.39"], ["79-C1", "461.83"], ["79-X1", "356.40"]],
    att:  [["79-C1", "022.60"], ["79-L1", "814.75"], ["79-H1", "390.26"], ["79-D1", "657.03"], ["79-C1", "288.91"]] };
  const all = [];
  const put = (B, x, z, rot) => { B.g.position.copy(V3(x, 0, z)); B.g.rotation.y = rot; scene.add(B.g); all.push(B); };
  // (v234, ledat: no motorbikes parked in the office forecourt) office motorbike shed behind the building: originals + 1 copy each,
  // first 6 bays of the aisle-side row at a 8.4, nose to -a like the other bikes there (office.js leaves these bays empty)
  { OFFROOT.updateMatrixWorld(true);
    [["ab", 0], ["wave", 0], ["att", 0], ["ab", 1], ["wave", 1], ["att", 1]].forEach(([k, n], j) => {
      const i = 96 + j * .95, p0 = OFFROOT.localToWorld(new THREE.Vector3(-16.6 - 8.4, 0, i)), p1 = OFFROOT.localToWorld(new THREE.Vector3(-16.6 - 7.4, 0, i));   // office.js mirrors the yard set: a -> -16.6 - a
      const B = MOTO_GLB.bike(k, PL[k][n]); B.g.position.copy(p0); B.g.rotation.y = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z)) + (j % 2 ? .05 : -.04); scene.add(B.g); all.push(B); }); }
  // wharf: with the motorbikes parked beside Chòi Taluy
  [["ab", 2, -61.1], ["wave", 2, -59.95], ["att", 2, -58.8]].forEach(([k, n, x], j) => put(MOTO_GLB.bike(k, PL[k][n]), x, -900.2 - (j % 2) * .3, .25 + j * .06));
  // road: one loop in the kerb lane, office end of Nguyễn Trọng Kỷ <-> start of the wharf deck, 6 riders spread round it
  const ROUTE = roundCorners(SITE.ntk.slice(2, -1).concat(SITE.portRoad.slice(0, -1)), 14), LN = 4.6;
  let go = offsetLine(ROUTE, LN), back = offsetLine(ROUTE.slice().reverse(), LN);
  /* (v236, ledat) at the port control gate motorbikes use LÀN XE MÁY on the east side (x 13.85..18.4, no barrier), never the automatic barrier lanes:
     both directions leave the carriageway before the gate, ride through the motorbike lane (in at x 15.0, out at x 17.2) and rejoin after it */
  const gateLane = (L, inbound) => { const zone = q => q[1] > -27 && q[1] < 18 && Math.abs(q[0]) < 12;
    const i0 = L.findIndex(zone); if (i0 < 0) return L; let i1 = i0; while (i1 < L.length && zone(L[i1])) i1++;
    const det = inbound ? [[-6.5, 17], [-9.95, 12], [-9.95, -11], [-7.5, -17.5], [-5, -24]] : [[8, -24], [13.8, -20], [16.1, -15], [16.1, 7], [14.5, 11], [8, 16]];
    // (v237, ledat) inbound: the footpath lane beside the guardhouse (x -11.2..-9.4), the rider gets off and pushes the bike through the checkpoint; outbound: LÀN XE MÁY
    return L.slice(0, i0).concat(det, L.slice(i1)); };
  go = gateLane(go, true); back = gateLane(back, false);
  const P = smoothPath(go.concat(back), 4, true);
  const riders = ["nv-nam", "cn-cang", "nv-nu", "can-bo", "cong-nhan", "nv-nam-troc"];
  const keys = [["ab", 3], ["wave", 3], ["att", 3], ["ab", 4], ["wave", 4], ["att", 4]];
  const ride = keys.map(([k, n], j) => {
    const B = MOTO_GLB.bike(k, PL[k][n], { ridden: true }); scene.add(B.g); all.push(B);
    const M = MOTO_GLB.MODELS[k], c = makeCharacter(riders[j]); c.bike = { g: B.fb, wheels: [] };
    if (/^nv-/.test(riders[j])) rideHelmet(c, [0xf2f2ee, 0xb81f2a, 0x1f3f7a, 0x26282b][j % 4]);   // office staff: motorbike helmet; port staff keep their hard hats
    const dy = -.03 - (.95 - M.seat) * .9, dz = .12 + (-M.seatX - .42) + .2;
    if (!/^nv-/.test(riders[j])) CREW.wear(c, j === 1 ? 0 : 1, { seat: M.seat + .06 - dy, seed: j });   // (v263) port workers on their way to the site
    for (const o of c.group.children) { o.position.y += dy; o.position.z += dz; } const H = new THREE.Group(); H.add(c.group); B.g.add(H);
    const veh = { x: 0, z: 0, heading: 0, hl: 1.1, hw: .45, v: 0, hidden: false }; vehicles.push(veh);
    const drv = trafficCar(B.g, veh, 1.25);
    return { B, c, H, dy, dz, veh, drv, s: P.total * j / keys.length + 30, v: 6, lean: 0, h: 0, spin: 0, mode: "ride", tm: 0, SX: -.68, SY: 0, SZ: dz - .18 }   /* standing on the left, shoulders ~.35 m behind the grips */; });
  for (const R of ride) R.drv.place(P, R.s);
  const DUR0 = 1.3, touch = typeof isTouch !== "undefined" && isTouch, near = touch ? 55 : 90, mid = touch ? 10 : 14, close = touch ? 4 : 6;   // full model up close, lighter copies to 90 m, stand-in beyond
  const step = (t, dt) => {
    dt = Math.min(dt || .016, .1);
    for (const R of ride) {
      let want = Math.min(9, P.bendSpeed(R.s, 14, 9) * .85 + .3);
      { const q = R.veh; if (q.z > -26 && q.z < 16 && q.x > 6) want = Math.min(want, 5);   // slow through the gate's motorbike lane
        /* (v239, ledat) inbound footpath lane by the guardhouse: slow down and STOP before the checkpoint, get off (step down beside the bike),
           engine off, walk it through holding the handlebar, stop after the gate, get back on, ride away */
        const lane = q.x < -8.5, ease = k => k * k * (3 - 2 * k), T0 = 10.2, T1 = -10.2, DUR = 1.3;
        if (lane && q.z < 16 && q.z > -12 && R.mode === "ride") want = Math.min(want, 2.4);
        if (R.mode === "ride" && lane && q.z < 15 && q.z > T0 - 1) { want = Math.min(want, Math.max(0, (q.z - T0) * 1.3));
          if (q.z < T0 + .35 && R.v < .2) { R.mode = "off"; R.tm = 0; } }
        else if (R.mode === "push") { want = Math.min(want, 1.05, Math.max(0, (q.z - T1) * 1.3)); if (q.z < T1 + .35 && R.v < .2) { R.mode = "on"; R.tm = 0; } }
        if (R.mode === "off" || R.mode === "on") { want = 0; R.tm += dt; const k = ease(Math.min(1, R.tm / DUR)), f = R.mode === "off" ? k : 1 - k;
          R.H.position.set(R.SX * f, (-R.dy + R.SY) * f + Math.sin(Math.PI * f) * .12 * (f < 1 && f > 0 ? 1 : 0), (-R.dz + R.SZ) * f);
          R.H.rotation.y = Math.sin(Math.PI * f) * .5;   // turns out over the bike while swinging the leg
          const off = f > .5; if (off === !!R.c.bike) { R.c.bike = off ? null : { g: R.B.fb, wheels: [] }; } R.c.push = off;
          if (R.tm > DUR + .3) R.mode = R.mode === "off" ? "push" : "ride"; } }
      want = R.drv.ahead(P, R.s, want);
      R.v += clamp(want - R.v, -5 * dt, 1.8 * dt); R.s = (R.s + R.v * dt) % P.total; R.veh.v = R.v;
      const h0 = R.veh.heading; R.drv.place(P, R.s);
      let dh = R.veh.heading - h0; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      R.lean += ((R.mode !== "ride" ? 0 : clamp(-dh / Math.max(dt, 1e-3) * R.v * .06, -.3, .3)) - R.lean) * Math.min(1, dt * 4); R.B.g.rotation.z = R.lean;
      R.spin -= R.v * dt / .26; for (const w of R.B.wheels) w.rotation.z = R.spin;
      animateChar(R.c, R.mode === "off" || R.mode === "on" ? (R.tm > .3 && R.tm < DUR0 ? .7 : 0) : R.v, dt); }
    if (!camera) return;
    for (const B of all) { const d = camera.position.distanceTo(B.g.position);
      if (!B.asked && d < 260 && (MOTO_GLB.tpl[B.key] || glbNear(d, 400))) B.load();
      if (B.model) { const n = d < near; B.model.visible = n; B.fb.visible = !n; if (n) { const lv = d < close ? 0 : d < mid ? 1 : 2; if (lv !== B.lv) { B.lv = lv; B.L.forEach((l, k) => l.visible = k === lv); } } } }
  };
  anim.push(step);
  window.MOTO_GLB_BIKES = all; window.MOTO_GLB_RIDE = ride; window.MOTO_GLB_P = P; window.MOTO_GLB_STEP = step;
}
