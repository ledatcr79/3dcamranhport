/* ============ (v204, ảnh Google Map ledat) KHU PHÍA TÂY NAM, cuối đường nhánh (đường vào kho bãi) về phía tây:
   - Kho GAS PHOENIX (Việt Nam) - CN Cam Ranh: dải đất dài ven vịnh, cụm bồn chứa trắng trong tường bao (3 bồn nhỏ, 2 bồn vừa, 2 bồn lớn),
     dãy nhà mái sọc chứa bình, nhà điều hành, bồn đỏ và 2 dãy nhà mái xanh phía bắc, vòng xoay cây xanh;
   - Nhà máy nhựa đường Cam Ranh ở mũi tây: 2 bồn xám, cụm nhà xưởng;
   - cầu dẫn dài ra bến xuất hàng (đường ống trên cầu, đầu bến hình chữ T);
   - bãi đất trống giữa kho gas và ao tôm (hố nước đen tròn); lồng bè nuôi cá trong vũng phía nam.
   Site coords (x east, z north, metres). ============ */
function buildSouthWest() {
  const root = new THREE.Group(); scene.add(root);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const R = (() => { let s = 2041; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const add = (geo, m, x, y, z, sh = true) => { const o = new THREE.Mesh(geo, typeof m === "number" ? L(m) : m); o.position.copy(V3(x, y, z)); o.castShadow = sh; o.receiveShadow = true; root.add(o); return o; };
  const bx = (x0, x1, z0, z1, y0, y1, m, sh = true) => add(new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, sh);
  const rb = (x, z, w, d, y0, y1, rot, m) => { const o = add(new THREE.BoxGeometry(w, y1 - y0, d), m, x, (y0 + y1) / 2, z); o.rotation.y = rot; return o; };
  const flat = (pts, col, y = .05) => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })); m.position.y = y; m.receiveShadow = true; root.add(m); return m; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const tankM = new THREE.MeshPhongMaterial({ color: 0xf4f5f3, specular: 0x666666, shininess: 40 }), greyTankM = new THREE.MeshPhongMaterial({ color: 0xc9ccce, specular: 0x555555, shininess: 30 });
  const tank = (x, z, r, h, m = tankM, band = 0x2f6fc4) => {
    add(new THREE.CylinderGeometry(r, r, h, 36), m, x, h / 2, z); add(new THREE.CylinderGeometry(r * .25, r, r * .22, 36), m, x, h + r * .11, z);
    add(new THREE.CylinderGeometry(r + .2, r + .2, .45, 36), band, x, h * .82, z, false);
    const st = add(new THREE.BoxGeometry(.8, h, .8), 0x9aa0a4, x + r + .5, h / 2, z, false);   // stair tower
    add(new THREE.CylinderGeometry(r + .6, r + .6, .25, 36), 0xb9b6ae, x, .12, z, false); return st; };

  /* ---------------- ground pads ---------------- */
  flat([[-708, -246], [-566, -246], [-566, -465], [-708, -465]], 0xb3b0a8, .06);         // Gas Phoenix yard
  flat([[-813, -229], [-716, -229], [-716, -465], [-813, -465]], 0xa9a69e, .06);         // asphalt plant
  flat([[-566, 60], [-436, 60], [-436, -238], [-566, -238]], 0xc7b38c, .05);             // bare lot
  flat([[-706, -119], [-633, 62], [-566, 62], [-566, -244], [-706, -244]], 0xbcae8f, .055); // the north part of the Gas Phoenix strip
  { const g = new THREE.CircleGeometry(12, 40); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0x1d2224, shininess: 60, specular: 0x444444 })); m.position.copy(V3(-445, .08, -44)); root.add(m);
    const r2 = new THREE.RingGeometry(12, 13.5, 40); r2.rotateX(-Math.PI / 2); const m2 = new THREE.Mesh(r2, L(0x8f8166)); m2.position.copy(V3(-445, .07, -44)); root.add(m2); }   // black water pit

  /* ---------------- GAS PHOENIX: tank farm in a bund wall ---------------- */
  const BW = 0xc4c0b6;
  bx(-643, -580, -278, -277.4, 0, 1.6, BW); bx(-643, -580, -437, -436.4, 0, 1.6, BW); bx(-643.6, -643, -437, -277, 0, 1.6, BW); bx(-580.6, -580, -437, -277, 0, 1.6, BW);
  bx(-643, -580, -357.3, -356.7, 0, 1.1, BW);
  for (const z of [-291, -315, -339]) tank(-629, z, 5.8, 9.5);
  for (const z of [-300, -335]) tank(-597, z, 8.2, 12.5);
  for (const z of [-376, -419]) tank(-610, z, 10.5, 14.5);
  // pipe rack from the tanks out to the jetty
  { const pm = L(0x8d9499); for (let z = -440; z >= -470; z -= 6) { bx(-650, -649.6, z - .2, z + .2, 0, 3.2, pm, false); bx(-646.4, -646, z - .2, z + .2, 0, 3.2, pm, false); bx(-650, -646, z - .2, z + .2, 3.1, 3.3, pm, false); }
    for (const dx of [-1.2, 0, 1.2]) { const p = add(new THREE.CylinderGeometry(.22, .22, 160, 8), dx ? 0xd8d8d2 : 0xe0b419, -648 + dx, 3.5, -440, false); p.rotation.x = Math.PI / 2; p.position.copy(V3(-648 + dx, 3.5, -450)); p.scale.y = .25; }
    for (const dx of [-1.2, 0, 1.2]) { const p = add(new THREE.CylinderGeometry(.22, .22, 1, 8), dx ? 0xd8d8d2 : 0xe0b419, -648 + dx, 3.5, -436, false); p.rotation.z = Math.PI / 2; p.scale.y = 30; p.position.copy(V3(-648 + dx - 15, 3.5 + Math.abs(dx) * .1, -437.5)); } }
  // LPG cylinder storage / filling sheds: long low shed under a striped corrugated roof
  { const stripe = tex(256, 64, (g, w, h) => { g.fillStyle = "#e9e6dd"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = "#b8b4aa"; g.fillRect(x, 0, 6, h); } });
    stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping; stripe.repeat.set(1, 1);
    for (const [z0, z1] of [[-344, -381], [-386, -423]]) { const w = 36, d = Math.abs(z1 - z0), cx = -688, cz = (z0 + z1) / 2;
      for (let x = cx - w / 2 + 1; x <= cx + w / 2; x += 5) for (const z of [z0 - .8, z1 + .8]) add(new THREE.CylinderGeometry(.18, .18, 6, 8), 0xdfe2e2, x, 3, z, false);
      const roof = add(new THREE.BoxGeometry(w + 1, .2, d), new THREE.MeshLambertMaterial({ map: stripe }), cx, 6.2, cz); roof.material.map.repeat.set(4, 1);
      bx(cx - w / 2, cx + w / 2, z0 - .2, z0, 0, 6, 0xd5d2ca); bx(cx - w / 2 - .2, cx - w / 2, z1, z0, 0, 6, 0xd5d2ca);
      for (let k = 0; k < 60; k++) { const x = cx - w / 2 + 3 + R() * (w - 6), z = cz + (R() - .5) * (d - 4); add(new THREE.CylinderGeometry(.16, .16, .9, 8), k % 3 ? 0x2b6cb0 : 0xc8202a, x, .45, z, false); } } }
  // office + gatehouse + workshop
  bx(-687, -663, -281, -300, 0, 7, 0xf0ede4); bx(-688, -662, -280.5, -300.5, 7, 7.4, 0xb5503a);
  bx(-676, -657, -447, -462, 0, 6, 0xd9dcdc); bx(-676.5, -656.5, -446.5, -462.5, 6, 6.3, 0x6f7a80);
  bx(-664, -656, -250, -256, 0, 3.4, 0xf3f1ea); bx(-664.5, -655.5, -249.5, -256.5, 3.4, 3.7, 0x2f8a5c);
  bx(-660, -654, -246, -246.3, 0, 1.4, 0xd8322b);   // gate sign base
  { const t = tex(512, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e2231a"; g.fillRect(0, 0, 18, h); g.fillStyle = "#1b3d8f"; g.font = '800 46px "Be Vietnam Pro", sans-serif'; g.textAlign = "center"; g.fillText("GAS PHOENIX", w / 2 + 8, 62); g.font = '600 26px "Be Vietnam Pro", sans-serif'; g.fillText("CN CAM RANH", w / 2 + 8, 104); });
    const s = add(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }), -657, 2.2, -246.4, false); }
  // fence round the yard
  { const fm = L(0x9aa3a8); for (const [a, b] of [[[-708, -246], [-566, -246]], [[-566, -246], [-566, -465]], [[-708, -246], [-708, -465]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue;
      const o = add(new THREE.BoxGeometry(.08, 2.2, l), fm, (a[0] + b[0]) / 2, 1.1, (a[1] + b[1]) / 2, false); o.rotation.y = Math.atan2(b[0] - a[0], -(b[1] - a[1])); } }
  // north part of the strip: red tank, two long green-roofed sheds, a tree circle
  tank(-552, -129, 4.2, 11, new THREE.MeshPhongMaterial({ color: 0xc63a2e, shininess: 30 }), 0xffffff);
  for (const [x, z, l] of [[-526, -58, 80], [-548, -122, 66]]) { const rot = -.28; rb(x, z, 11, l, 0, 5, rot, 0xe7e6df); rb(x, z, 12, l + 1, 5, 5.5, rot, 0x2f8a5c); }
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; NATURE.tree(root, -612 + Math.cos(a) * 21, -134 + Math.sin(a) * 21, .9, { kind: "shade", seed: k % 3 }); }
  { const g = new THREE.CircleGeometry(19, 32); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, L(0x7e9a56)); m.position.copy(V3(-612, .07, -134)); root.add(m); }

  /* ---------------- Nhà máy nhựa đường Cam Ranh: two grey tanks, the plant buildings, a paved yard ---------------- */
  tank(-741, -316, 10.5, 13, greyTankM, 0x9aa0a4); tank(-741, -347, 10.5, 13, greyTankM, 0x9aa0a4);
  bx(-801, -760, -271, -300, 0, 11, 0xd9d6cf); bx(-802, -759, -270.5, -300.5, 11, 11.4, 0x8c959b);
  bx(-801, -775, -303, -335, 0, 8, 0xcfd2d2); bx(-802, -774, -302.5, -335.5, 8, 8.3, 0x7e8a90);
  bx(-770, -757, -307, -330, 0, 6, 0xe5e2da);
  bx(-812, -790, -233, -246, 0, 4, 0xf0ede4); bx(-812.5, -789.5, -232.5, -246.5, 4, 4.3, 0x2f6fb8);
  for (let k = 0; k < 6; k++) bx(-800 + k * 6, -796 + k * 6, -395, -440, 0, .9 + (k % 2) * .4, 0x3a3a38, false);   // drum / aggregate bays
  // fish farm rafts (lồng bè) in the cove south of the depot road
  { const n = 5, wood = L(0x7a5a3a), fl = L(0x2b6cb0), hut = L(0x9b8a70);
    const rafts = [[-505, -505, 34, 26], [-470, -540, 30, 30], [-512, -580, 40, 22], [-468, -610, 26, 24], [-530, -630, 22, 18]];
    for (const [x, z, w, d] of rafts) { const nx = Math.round(w / 6), nz = Math.round(d / 6);
      for (let i = 0; i <= nx; i++) bx(x - w / 2 + i * w / nx - .2, x - w / 2 + i * w / nx + .2, z - d / 2, z + d / 2, .15, .45, wood, false);
      for (let j = 0; j <= nz; j++) bx(x - w / 2, x + w / 2, z - d / 2 + j * d / nz - .2, z - d / 2 + j * d / nz + .2, .15, .45, wood, false);
      for (let k = 0; k < 10; k++) add(new THREE.CylinderGeometry(.35, .35, .8, 8), fl, x - w / 2 + R() * w, .2, z - d / 2 + R() * d, false).rotation.z = Math.PI / 2;
      bx(x + w / 2 - 4, x + w / 2 - 1, z - 1.5, z + 1.5, .45, 2.6, hut); bx(x + w / 2 - 4.4, x + w / 2 - .6, z - 1.9, z + 1.9, 2.6, 2.8, 0x2f6fb8); } }
  /* ---------------- the jetty: a long pier from the depot out to the loading head (đường ống trên cầu) ---------------- */
  { const x = -648, z0 = -465, z1 = -700, deck = L(0xbab7ae), pile = L(0x7d7f80);
    bx(x - 2.4, x + 2.4, z1, z0, 2.4, 2.9, deck); bx(x - 2.5, x - 2.3, z1, z0, 2.9, 3.8, 0xd7d9d9, false); bx(x + 2.3, x + 2.5, z1, z0, 2.9, 3.8, 0xd7d9d9, false);
    for (let z = z0 - 4; z > z1; z -= 9) for (const dx of [-1.8, 1.8]) add(new THREE.CylinderGeometry(.35, .35, 4, 8), pile, x + dx, .4, z, false);
    for (const dx of [-.9, .9]) { const p = add(new THREE.CylinderGeometry(.24, .24, z0 - z1, 8), dx < 0 ? 0xe0b419 : 0xd8d8d2, x + dx, 3.35, (z0 + z1) / 2, false); p.rotation.x = Math.PI / 2; }
    bx(x - 13, x + 13, z1 - 20, z1, 2.4, 3.2, deck); for (let k = 0; k < 6; k++) add(new THREE.CylinderGeometry(.45, .45, 4, 8), pile, x - 11 + (k % 3) * 11, .4, z1 - 3 - Math.floor(k / 3) * 14, false);
    bx(x - 4, x + 4, z1 - 8, z1 - 2, 3.2, 6.4, 0xf0ede4); bx(x - 4.3, x + 4.3, z1 - 8.3, z1 - 1.7, 6.4, 6.7, 0xd8322b);
    for (const dx of [-9, 9]) { add(new THREE.CylinderGeometry(.2, .3, 7, 8), 0xe0b419, x + dx, 6.6, z1 - 12, false); const arm = add(new THREE.BoxGeometry(.3, .3, 6), 0xe0b419, x + dx, 9.8, z1 - 14.5, false); arm.rotation.x = .5; }   // loading arms
    for (const dx of [-20, 20]) { add(new THREE.CylinderGeometry(2.4, 2.6, 3.8, 14), 0xa9aaa6, x + dx, 1.4, z1 - 10); }   // berthing dolphins
  }
}
