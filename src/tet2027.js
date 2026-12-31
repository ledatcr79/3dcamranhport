/* (v243, ledat) Tết 2027 at the office lobby: the 3D biểu trưng from ledat's Blender model (tet2027.glb / tet2027_glb.txt, 5.8 x 1.2 x 2.6 m,
   "CẢNG CAM RANH – PHẤN ĐẤU HOÀN THÀNH KẾ HOẠCH NĂM 2027", Mừng Xuân Đinh Mùi) on the forecourt just in front of the entrance steps,
   and the red banner "MỪNG ĐẢNG - MỪNG XUÂN" hung under the wavy canopy between the two middle columns (office.js canopy: along BX+1.9 = -9.1, v245). */
/* (v264, ledat) new biểu trưng "35 NĂM - CHÚC MỪNG NĂM MỚI 2027" (red arch, gold letters, goat; bieutrung35.glb, made from ledat's PA2 model by
   mdl-tools/emblem.py, 7.4 x 1.2 x 4.35 m) back on the lobby axis, with the mai and chrysanthemum pots on both sides. It replaces the first
   "Tết 2027" biểu trưng (tet2027.glb), which stood under the LED screen from v254 to v263 (*.v263bak.js). */
const TET_LOBBY = [-9.1, 19.0], TET_SPOT = TET_LOBBY;   // OFF(along, inward) of the middle of the plinth's back edge
function buildTet2027() {
  const n = SITE.officeN, th = Math.atan2(-n[0], n[1]);   // local +Z (the front) faces the road
  const at = (a, y, i) => { const c = OFF(a, i); return V3(c[0], y, c[1]); };
  // ---- banner right under the front edge of the canopy (v249, ledat: up against the wavy roof; the lowest dips of the edge are at y 4.48) ----
  const T = canvasTex(2048, 272, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8e0c12"); gr.addColorStop(.5, "#c8141c"); gr.addColorStop(1, "#8a0b10"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const gold = g.createLinearGradient(0, 0, 0, h); gold.addColorStop(0, "#fff1a8"); gold.addColorStop(.45, "#f4c542"); gold.addColorStop(1, "#c98a12");
    g.fillStyle = gold; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    // gold swooshes along the bottom
    g.strokeStyle = "rgba(244,197,66,.85)"; for (const [y0, lw] of [[h - 38, 5], [h - 26, 3]]) { g.lineWidth = lw; g.beginPath(); g.moveTo(w * .22, y0 + 8); g.bezierCurveTo(w * .4, y0 - 14, w * .6, y0 + 22, w * .8, y0 - 4); g.stroke(); }
    // ochna (mai vàng) branches at both ends
    const branch = (x0, dir) => {
      g.strokeStyle = "#6b3a1c"; g.lineCap = "round"; const br = [[0, 150, 150, 60, 9], [60, 110, 120, 170, 6], [90, 85, 200, 120, 5], [20, 140, 70, 40, 5], [110, 75, 230, 40, 4]];
      for (const [a, b, c, d, lw] of br) { g.lineWidth = lw; g.beginPath(); g.moveTo(x0 + dir * a, b); g.quadraticCurveTo(x0 + dir * (a + c) / 2, (b + d) / 2 - 18, x0 + dir * c, d); g.stroke(); }
      const fl = (x, y, r) => { g.fillStyle = gold; for (let k = 0; k < 5; k++) { const an = k * 1.2566 + .3; g.beginPath(); g.ellipse(x + Math.cos(an) * r * .62, y + Math.sin(an) * r * .62, r * .55, r * .4, an, 0, 6.3); g.fill(); }
        g.fillStyle = "#e06a10"; g.beginPath(); g.arc(x, y, r * .28, 0, 6.3); g.fill(); g.fillStyle = "#7a3a0a"; for (let k = 0; k < 7; k++) { const an = k * .9; g.fillRect(x + Math.cos(an) * r * .4, y + Math.sin(an) * r * .4, 2, 2); } };
      for (const [a, b, r] of [[150, 60, 30], [120, 170, 26], [200, 120, 28], [70, 40, 22], [230, 40, 24], [40, 120, 20], [95, 95, 18], [175, 90, 16], [255, 70, 14], [135, 210, 16]]) fl(x0 + dir * a, b, r);
      g.fillStyle = "#3f8a2e"; for (const [a, b] of [[105, 130], [185, 70], [60, 70], [215, 140]]) { g.beginPath(); g.ellipse(x0 + dir * a, b, 14, 6, dir * .6, 0, 6.3); g.fill(); } };
    branch(18, 1); branch(w - 18, -1);
    g.font = '700 150px "Noto Serif", "Times New Roman", serif'; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeStyle = "rgba(90,10,10,.8)"; g.strokeText("MỪNG ĐẢNG - MỪNG XUÂN", w / 2, h / 2 + 6, w * .66);
    g.fillStyle = gold; g.fillText("MỪNG ĐẢNG - MỪNG XUÂN", w / 2, h / 2 + 6, w * .66);
  });
  T.anisotropy = 4;
  const bw = 7.8, bh = bw * 272 / 2048;
  const ban = new THREE.Group(); ban.position.copy(at(-9.1, 4.49 - bh / 2, 24.02)); ban.rotation.y = th; scene.add(ban);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshLambertMaterial({ map: T })); face.position.z = .016; ban.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, .03), new THREE.MeshLambertMaterial({ color: 0x9e1016 })); ban.add(back);
  for (const s of [-1, 1]) { const tie = new THREE.Mesh(new THREE.BoxGeometry(.03, .16, .03), new THREE.MeshLambertMaterial({ color: 0xd8dde0 })); tie.position.set(s * (bw / 2 - .12), bh / 2 + .07, 0); ban.add(tie); }
  // ---- biểu trưng (glb): stand-in box until the model is loaded / when far ----
  const g = new THREE.Group(); g.userData.dyn = true; g.position.copy(at(TET_SPOT[0], 0, TET_SPOT[1])); g.rotation.y = th; scene.add(g);   // dyn: keep it (and the stand-in) out of mergeStatic
  const fb = new THREE.Group(); g.add(fb);
  { const m = c => new THREE.MeshLambertMaterial({ color: c }), bx = (w, h, d, c, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); b.position.set(x, y, z); fb.add(b); return b; };
    bx(7.4, .2, 1.2, 0x0a46a0, 0, .1, .6); bx(3.4, 1.1, .3, 0xf2f4f6, 0, .75, .5); bx(1.4, .9, .1, 0x12479c, -.4, 1.8, .7); bx(1.2, 2.3, .26, 0x2d9be0, -1.6, 1.35, .48); bx(1.2, 1.7, .26, 0x13408c, 2, 1.05, .48); bx(.8, .6, .4, 0xc4161c, 3.1, .5, .9);
    const sh = new THREE.Shape(); sh.absellipse(0, .2, 3.63, 4.15, 0, Math.PI, false, 0); sh.lineTo(-2.62, .2); sh.absellipse(0, .2, 2.62, 3.3, Math.PI, 0, true, 0); sh.lineTo(3.63, .2);
    const ar = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false, curveSegments: 20 }), m(0xc81018)); ar.position.z = .03; fb.add(ar); }
  tetFlowers(g.position, th);
  let glb = null, asked = false;
  const load = () => { try {
    const get = (url, type, ok, bad) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = type;
      x.onload = () => (x.status === 200 || (x.status === 0 && x.response)) ? ok(x.response) : bad(); x.onerror = bad; x.send(); };
    new Promise((res, rej) => get("bieutrung35.glb?v=264", "arraybuffer", res, () => get("bieutrung35_glb.txt?v=264", "text", t => { try { res(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)).buffer); } catch (e) { rej(e); } }, rej)))
      .then(bin => new THREE.GLTFLoader().parse(bin, "", gl => {
        const s = gl.scene, seen = new Set();
        s.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; const m = o.material; if (!m || seen.has(m)) return; seen.add(m);
          if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB();
          if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true; }   // the page renders without sRGB output
          if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, .2);
          if (/LED/i.test(m.name)) { m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = .6; }
          m.needsUpdate = true; });
        s.traverse(o => { if (o.isMesh) o.castShadow = /Do vom|Buc xanh|De ao dai|bang_giua|bang_phai|canh_buom|Hop|Do Tet|35_so/.test(o.material.name) && !/sau_/.test(o.material.name); });   // one mesh per material already (emblem.py); thin letters cast no shadow
        g.add(s); glb = s; fb.visible = false;
      }, e => console.warn("tet2027 glb", e))).catch(e => console.warn("tet2027 glb", e));
  } catch (e) { console.warn("tet2027 glb", e); } };
  anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(g.position);
    if (!asked && glbNear(d, 400)) { asked = true; load(); }
    if (glb) { const nr = d < (isTouch ? 120 : 200); glb.visible = nr; fb.visible = !nr; } });
}

/* (v248, ledat) on each side of the biểu trưng: one large yellow ochna (mai vàng) in its glazed pot and 7 small pots of yellow chrysanthemums in an arc
   around it. Both are ledat's models, reduced to several levels of detail with mdl-tools/plant.py (hoa_mai.glb: LOD0-1, hoa_cuc.glb: LOD0-2, height 1,
   base at y 0). Instanced; every pot picks its own level from its distance to the camera. */
function tetFlowers(org, th) {
  const base = new THREE.Matrix4().makeRotationY(th).setPosition(org), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const put = (x, z, r, s, y = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, r), new THREE.Vector3(s, s, s)).premultiply(base);
  const mai = [], cuc = [];
  // (v264, ledat) the same on both sides of the new, wider biểu trưng
  for (const s of [-1, 1]) {
    mai.push(put(s * 4.92, .62, s > 0 ? .25 : Math.PI - .2, 1.95));
    for (let k = 0; k < 7; k++) { const a = (-42 + k * 25) * Math.PI / 180, R = 1.18; cuc.push(put(s * (4.92 + Math.sin(a) * R), .62 + Math.cos(a) * R, k * 2.3 + s, .56 + .05 * Math.sin(k * 2.1 + s))); }
  }
  // (v249, ledat) peach blossom (hoa đào) on the landing at the top of the steps, where the red mat was (OFF i 25.7, landing .75 m high);
  // small lisianthus pots (cát tường) in a row at the foot of the biểu trưng's back
  const lob = OFF(...TET_LOBBY), dao = [new THREE.Matrix4().compose(new THREE.Vector3(0, .75, -6.7), q.setFromAxisAngle(up, .1), new THREE.Vector3(2, 2, 2)).premultiply(new THREE.Matrix4().makeRotationY(th).setPosition(V3(lob[0], 0, lob[1])))], cat = []; for (let k = 0; k < 17; k++) cat.push(put(-3.44 + k * .43, -.25, k * 1.9, .43 + .025 * Math.sin(k * 2.7)));
  const sets = [["hoa_mai", mai, [11]], ["hoa_cuc", cuc, [4.6, 14]], ["hoa_dao", dao, [11]], ["hoa_cat_tuong", cat, [3.6, 11]]].map(([file, M, dist]) => ({ file, M, dist, im: null, P: M.map(m => new THREE.Vector3().setFromMatrixPosition(m)) }));
  const load = S => glbFile(S.file, 248).then(sc => {
    S.im = []; for (let k = 0; k <= S.dist.length; k++) { const o = sc.getObjectByName("LOD" + k), t = o.material.map; t.encoding = THREE.LinearEncoding; t.anisotropy = 4; t.needsUpdate = true;
      const im = new THREE.InstancedMesh(o.geometry, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .4 }), S.M.length);
      im.receiveShadow = true; im.frustumCulled = false; im.userData.dyn = true; im.count = 0; scene.add(im); S.im.push(im); }
    // the coarsest level casts the shadow of all pots: an extra copy that only the shadow pass sees
    const last = S.im[S.dist.length], sh = new THREE.InstancedMesh(last.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), S.M.length); sh.castShadow = true; sh.frustumCulled = false; sh.userData.dyn = true; S.M.forEach((m, i) => sh.setMatrixAt(i, m)); scene.add(sh); S.im.push(sh); S.key = "";
  }).catch(e => console.warn("tet flowers", S.file, e));
  anim.push(() => { if (!camera) return; const d0 = camera.position.distanceTo(org);
    for (const S of sets) { if (!S.asked && glbNear(d0, 400)) { S.asked = true; load(S); } if (!S.im) continue; const n = S.dist.length, on = d0 < 320; for (const im of S.im) im.visible = on; if (!on) continue;
      const lv = S.P.map(p => { const d = camera.position.distanceTo(p) * (isTouch ? 1.7 : 1); let k = 0; while (k < n && d > S.dist[k]) k++; return k; }), key = lv.join(""); if (key === S.key) continue; S.key = key;
      for (let k = 0; k <= n; k++) { const im = S.im[k]; let c = 0; lv.forEach((l, i) => { if (l === k) im.setMatrixAt(c++, S.M[i]); }); im.count = c; im.instanceMatrix.needsUpdate = true; } } });
}
