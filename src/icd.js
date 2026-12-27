/* =====================================================================
   (v122) KHU ICD — dựng lại theo ảnh flycam của anh ledat.
   Site frame: x east (port road on the west edge, x ≈ 19), z north (north edge z ≈ 17, Kiểm Ngư road z ≈ -288).
   NW: precast casting beds under yellow gantries + a tower crane by the road.
   N : field of grey concrete blocks; NE: steel/containers/machinery, white tetrapods by the ponds, green-roof shed.
   Mid: rows of precast I-beams; long beams along the west fence.
   SW-mid: blue canopy, white steel frame, block clusters.  E: large blue-roofed warehouse.
   S : reefer semi-trailers with red/white tractors, parked in angled rows on a tyre-marked yard.
   icdLayout() runs inside buildWorld (data + hidden walk footprints); buildICD() draws.
   ===================================================================== */
function icdLayout(box, rbox, port) {
  // (v125) positions measured from ledat's straight-down fisheye photo: north = left, east = top, Kiểm Ngư road = right, port road = bottom
  const R = rng(2211), L = {
    beds: [], gantries: [], gy: -35, gspan: 66, gx: [188, 334], crane: [157, -38], cubes: [], culverts: [], beams: [], fenceBeams: [], conts: [], steel: [],
    office: [146, 168, -2.2, 9.8], gate: [38.4, 17], canopy: [135, -160, 28, 36], frame: [105, -206], pump: [246, -64], trailers: [], wh: [330, 436, -218, -168], stains: [], tetra: [[404, 437, -30, -165], [380, 404, -118, -165]]
  };
  // casting yard (north, middle): E-W beds under 3 gantries that span N-S and run E-W on rails
  for (let i = 0; i < 7; i++) { const z = -6 - i * 9.5; L.beds.push([190, 332, z]); box(190, 332, 0, .6, z - 1.4, z + 1.4, "#888", { hide: true }); }
  for (const gx of [226, 262, 300]) L.gantries.push({ x: gx, h: 11 });
  box(L.crane[0] - 4, L.crane[0] + 4, 0, 30, L.crane[1] - 4, L.crane[1] + 4, "#888", { hide: true });
  { const [x0, x1, z0, z1] = L.office, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; box(cx - 6, cx + 6, 0, 11, cz - 18, cz + 11.5, "#eee", { hide: true }); }   // (v153) rotated to face the gate (west), north end by the wall   // (v128) VP Công ty CP ICD Cam Ranh + annex
  // heaps of concrete blocks (east, by the ponds, north of the steel yard)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
    if (R() < .15) continue;
    const x0 = 360 + i * 7.5 + (R() - .5) * 2, z0 = -52 - j * 8.6 + (R() - .5) * 2, nx = 2 + (R() * 2 | 0), nz = 2 + (R() * 2 | 0), ny = 1 + (R() < .5 ? 1 : 0);
    L.cubes.push([x0, z0, nx, nz, ny]); box(x0, x0 + nx * 2.1, 0, ny * 1.9, z0 - nz * 2.1, z0, "#999", { hide: true });
  }
  // steel, containers and machinery (east, middle)
  const contCols = ["#2f6fb0", "#c0392b", "#e67e22", "#7f8c8d", "#1f7a4d", "#d4ac0d", "#2c3e50", "#a04000"];
  for (let k = 0; k < 40; k++) {
    const x = 330 + R() * 72, z = -116 - R() * 46, rot = R() < .5 ? 0 : Math.PI / 2, ty = R();
    if (ty < .5) { const len = R() < .5 ? 6.06 : 12.19, h = R() < .3 ? 2 : 1; L.conts.push([x, z, rot, len, h, contCols[k % contCols.length]]); rbox(x, z, len, 2.44, 0, 2.6 * h, rot, "#777", { hide: true }); }
    else { const w = 6 + R() * 10, d = 2 + R() * 4; L.steel.push([x, z, rot, w, d, R() < .5 ? "#d35400" : R() < .5 ? "#b03a2e" : "#5d6d7e", ty]); rbox(x, z, w, d, 0, 2, rot, "#777", { hide: true }); }
  }
  // green-roof shed on the pond edge
  port.sheds.push({ x0: 418, x1: 436, z0: -112, z1: -84, h: 6, ridge: 2.2, roof: "#3c8f6b", wall: "#e8ece9" }); box(418, 436, 0, 7, -112, -84, "#888", { hide: true });
  for (const [a, b, c, d] of L.tetra) box(a, b, 0, 1.6, d, c, "#999", { hide: true });
  // precast beam stacks (E-W), group A east-centre and group B centre-west
  const stack = (x, z, len, n, layers) => { L.beams.push([x, z, len, n, layers, 0]); box(x, x + len, 0, layers * 1.3, z - n * .9, z, "#999", { hide: true }); };
  for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) if (R() > .1) stack(262 + c * 23, -127 - r * 8.5, 16 + R() * 5, 4 + (R() * 4 | 0), 1 + (R() < .5 ? 1 : 0));
  for (let c = 0; c < 9; c++) for (let r = 0; r < 6; r++) if (R() > .15) stack(84 + c * 25, -70 - r * 9, 15 + R() * 7, 4 + (R() * 5 | 0), 1 + (R() < .45 ? 1 : 0));
  // stacks by the north-west corner (near the port road) and along the west fence
  for (let k = 1; k < 4; k++) { const z = 10 - k * 9; L.beams.push([32, z, 60, 6, 2, 0]);   /* (v153, ledat) the row in front of the gate removed */ box(32, 92, 0, 2.6, z - 5.4, z, "#999", { hide: true }); }
  for (let k = 0; k < 4; k++) { const z = -60 - k * 26; L.fenceBeams.push([27, z, 22, 2 + (k % 3)]); box(24, 30, 0, 3, z - 22, z, "#999", { hide: true }); }
  // hollow box culverts in a grid east of the big canopy
  for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) if (R() > .12) { const x = 180 + i * 5.6, z = -136 - j * 4.1; L.culverts.push([x, z, R() < .3 ? 2 : 1]); }
  box(178, 232, 0, 3.4, -186, -134, "#999", { hide: true });
  // big blue canopy (loading dock) with its ramp to the west, white steel frame to the south
  { const [cx, cz, w, d] = L.canopy; for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) box(cx + sx * (w / 2 - 1) - .3, cx + sx * (w / 2 - 1) + .3, 0, 8, cz + sz * (d / 2 - 1) - .3, cz + sz * (d / 2 - 1) + .3, "#888", { hide: true });
    box(cx - w / 2 - 14, cx - w / 2, 0, 1.2, cz - 3, cz + 3, "#888", { hide: true }); }
  box(L.frame[0] - 5, L.frame[0] + 5, 0, 6, L.frame[1] - 4, L.frame[1] + 4, "#888", { hide: true });
  // large blue warehouse, long side along the Kiểm Ngư road
  { const [x0, x1, z0, z1] = L.wh; port.sheds.push({ x0, x1, z0, z1, h: 9, ridge: 4, roof: "#2f6fc4", wall: "#eef1f2", spans: 2 }); box(x0, x1, 0, 12, z0, z1, "#888", { hide: true }); }
  // reefer semi-trailers, mostly parked N-S side by side (photo)
  const rows = [[313, -206, 7.5, 0, 6, -Math.PI / 2], [262, -192, 7, 0, 5, Math.PI / 2], [246, -229, 7.2, 0, 8, -Math.PI / 2], [169, -197, 8, 0, 6, Math.PI / 2],
    [24, -268, 8, 0, 14, -Math.PI / 2], [112, -279, 16, 0, 5, 0], [150, -217, 0, 0, 1, Math.PI / 2], [340, -238, 8, 0, 9, -Math.PI / 2]];
  for (const [x0, z0, dx, dz, n, hd] of rows) for (let k = 0; k < n; k++) {
    if (n > 2 && R() < .12) continue;
    const x = x0 + dx * k, z = z0 + dz * k, h = hd + (R() - .5) * .08;
    const withCab = R() < .6;
    L.trailers.push([x, z, h, withCab, R() < .55 ? "#c0392b" : R() < .6 ? "#f2f2ee" : "#2f5f9e"]);
    rbox(x, z, withCab ? 18.5 : 13.6, 2.5, 0, 4, h, "#ddd", { hide: true });
  }
  L.stains = [[140, -226, 70, 26, "tyre"], [255, -246, 40, 26, "tyre"], [236, -201, 8, 4, "red"], [196, -236, 6, 3, "red"], [60, -150, 16, 10, "sand"], [120, -40, 14, 9, "sand"]];
  return L;
}

/* a real tetrapod: four tapered legs from the centre, along the tetrahedron axes */
function tetrapodGeo(r = .95) {
  if (tetrapodGeo.g) return tetrapodGeo.g;
  const parts = [], dirs = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map(d => new THREE.Vector3(...d).normalize()), Y = new THREE.Vector3(0, 1, 0);
  const P = [], N = [];
  for (const d of dirs) {
    const c = new THREE.CylinderGeometry(r * .28, r * .46, r * 1.15, 5, 1, true).toNonIndexed(), q = new THREE.Quaternion().setFromUnitVectors(Y, d), m = new THREE.Matrix4().compose(d.clone().multiplyScalar(r * .55), q, new THREE.Vector3(1, 1, 1));
    c.applyMatrix4(m); P.push(...c.attributes.position.array); N.push(...c.attributes.normal.array);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  return (tetrapodGeo.g = g);
}

function buildICD() {
  const L = WORLD.port && WORLD.port.icd; if (!L) return;
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const R = rng(5150), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Yax = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const mesh = (geo, mat, x, y, z, par = scene) => { const m = new THREE.Mesh(geo, mat); m.position.copy(V3(x, y, z)); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const grp = (x, z, rot) => { const g = new THREE.Group(); g.position.copy(V3(x, 0, z)); g.rotation.y = rot || 0; scene.add(g); return g; };
  const b = (g, w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const inst = (geo, mat, list, set) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((it, i) => set(it, i, im)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
  const S = new THREE.Vector3();

  /* ---- ground decal: tyre-worn dark patch, wheel arcs, rust-red puddles, sandy patches, faint drainage lines ---- */
  { const X0 = 19, X1 = 439, Z0 = -288, Z1 = 17, W = X1 - X0, H = Z1 - Z0, PX = 4;   // px per metre
    const t = canvasTex(Math.round(W * PX / 2), Math.round(H * PX / 2), (g, w, h) => {
      const k = w / W, X = x => (x - X0) * k, Zp = z => (Z1 - z) * k, r = Math.random;
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const d = r() < .5; gr.addColorStop(0, d ? "rgba(90,85,75,.10)" : "rgba(255,250,235,.12)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      for (const [cx, cz, rx, rz, kind] of L.stains) {
        const x = X(cx), y = Zp(cz), a = rx * k, bb = rz * k;
        if (kind === "tyre") {
          const gr = g.createRadialGradient(x, y, 0, x, y, a); gr.addColorStop(0, "rgba(38,36,34,.7)"); gr.addColorStop(.6, "rgba(45,43,40,.45)"); gr.addColorStop(1, "rgba(50,48,45,0)");
          g.save(); g.scale(1, bb / a); g.fillStyle = gr; g.beginPath(); g.arc(x, y * a / bb, a, 0, Math.PI * 2); g.fill(); g.restore();
          g.strokeStyle = "rgba(30,28,26,.16)"; g.lineWidth = 1.6;
          for (let i = 0; i < 26; i++) { const r0 = a * (.15 + r() * .6), s0 = r() * 6.3; g.beginPath(); g.ellipse(x + (r() - .5) * a * .6, y + (r() - .5) * bb * .6, r0, r0 * (.4 + r() * .4), r() * 3, s0, s0 + 1 + r() * 1.5); g.stroke(); }
        } else { const c = kind === "red" ? "rgba(150,40,45,.75)" : "rgba(196,160,110,.45)"; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2, rr = 1 + (r() - .5) * .35; g.lineTo(x + Math.cos(an) * a * rr, y + Math.sin(an) * bb * rr); } g.closePath(); g.fill(); }
      }
      g.strokeStyle = "rgba(60,60,60,.14)"; g.lineWidth = 1.5; for (const [x0, x1, z] of L.beds) { g.beginPath(); g.moveTo(X(x0), Zp(z)); g.lineTo(X(x1), Zp(z)); g.stroke(); }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    m.rotation.x = -Math.PI / 2; m.position.copy(V3((X0 + X1) / 2, .035, (Z0 + Z1) / 2)); m.renderOrder = -4; m.receiveShadow = true; scene.add(m); }

  /* ---- casting beds with steel formwork, finished slabs, yellow gantries ---- */
  const concM = lam(0xbdbab2), formM = lam(0x6f7a80), yel = lam(0xe8b23a), dark = lam(0x2e3236);
  for (const [x0, x1, z] of L.beds) {
    mesh(new THREE.BoxGeometry(x1 - x0, .35, 2.4), lam(0xa9a69e), (x0 + x1) / 2, .18, z);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(x1 - x0, .55, .12), formM, (x0 + x1) / 2, .55, z + s * 1.0);
    for (let x = x0 + 2; x < x1 - 4; x += 8 + R() * 6) if (R() < .6) mesh(new THREE.BoxGeometry(5 + R() * 3, .3, 1.8), concM, x + 3, .5, z);
  }
  for (const z of [L.gy + L.gspan / 2, L.gy - L.gspan / 2]) mesh(new THREE.BoxGeometry(L.gx[1] - L.gx[0], .15, .3), lam(0x7c868c), (L.gx[0] + L.gx[1]) / 2, .08, z).castShadow = false;   // rails (E-W)
  for (const gt of L.gantries) {   // portal spans N-S across the beds, travels E-W
    const g = grp(gt.x, L.gy, 0), span = L.gspan, hh = gt.h;
    for (const s of [-1, 1]) { const zz = s * span / 2; for (const dx of [-2.2, 2.2]) { const leg = b(g, .55, hh, .55, yel, dx, hh / 2, zz); leg.rotation.z = dx > 0 ? .1 : -.1; } b(g, 6, .8, 1, yel, 0, .45, zz); }
    b(g, 1.4, 1.2, span + 2, yel, 0, hh + .6, 0); const tz = (R() - .5) * 30; b(g, 2, 1.3, 2.2, lam(0xeeeeea), 0, hh - .3, tz); b(g, .06, hh - 3, .06, dark, 0, (hh - 1) / 2, tz).castShadow = false;
  }

  /* ---- (v133, ảnh ledat) Văn phòng Công ty CP ICD Cam Ranh: cream 2-storey block with a set-back 3rd floor and a hip-roofed rooftop
          pavilion, every slab edge a thick blue cornice, cream baluster railings round the terraces; the "CAM RANH DRY PORT" board on the
          3rd-floor railing, a red fire-safety banner on the 2nd-floor balcony; ground floor: teal awning, porch on slim columns, red notice
          boards, motorbikes on the left; brick-kerbed planter with coconut palms in front. It faces north across a big open concrete yard
          to the gate (cream pillars, blue swing gates) on the access road along the north fence. ---- */
  { const [x0, x1, z0, z1] = L.office, W = x1 - x0, D = z1 - z0, g = grp((x0 + x1) / 2, (z0 + z1) / 2, Math.PI / 2);   /* (v153, ledat + ảnh) faces the gate (west), its left (north) end close to the yellow wall */
    const wall = lam(0xeee3c4), wall2 = lam(0xe4d8b6), blue = lam(0x3d7cc4), rail = lam(0xf1e9cf), glass = lam(0x41505a), wood = lam(0x6b3f2a), white = lam(0xf4f4f0);
    const F = -D / 2;   // front face (site north, toward the gate)
    g.scale.x = -1;     // (ảnh) seen from the gate the motorbikes are on the left and the porch / palms on the right: build mirrored
    const cornice = (w, d, y, x = 0, z = 0) => { b(g, w + .9, .42, d + .9, blue, x, y, z); b(g, w + .95, .08, d + .95, lam(0x2f62a0), x, y - .24, z); };
    const balust = (len, y, along, x, z) => { const n = Math.floor(len / .28); for (let k = 0; k <= n; k++) { const t = -len / 2 + k * len / n; along === "x" ? b(g, .1, .8, .1, rail, x + t, y + .4, z) : b(g, .1, .8, .1, rail, x, y + .4, z + t); }
      along === "x" ? b(g, len + .1, .1, .18, rail, x, y + .85, z) : b(g, .18, .1, len + .1, rail, x, y + .85, z); };
    // ground + first floor block (left part of the ground floor is set back under the slab)
    b(g, W, 3.4, D - 1.6, wall, 0, 1.7, .8); b(g, W, 3.4, D, wall, 0, 5.1, 0);
    cornice(W, D, 3.45); cornice(W, D, 6.95);
    // 3rd floor (set back) + roof terrace railing round the 2nd-floor roof
    const W3 = W * .68, D3 = D * .72, X3 = -W * .12;
    b(g, W3, 3.2, D3, wall2, X3, 8.8, .3); cornice(W3, D3, 10.45, X3, .3);
    balust(W - .3, 7.15, "x", 0, F - .25); balust(D - .6, 7.15, "z", -W / 2 + .15, 0); balust(D - .6, 7.15, "z", W / 2 - .15, 0);
    balust(W3, 10.65, "x", X3, F + D * .14 - .2); 
    // rooftop pavilion with a brown hip roof and blue eaves
    { const px = X3 + W3 * .18; b(g, 5.4, 2.2, 4.4, wall, px, 11.75, .5); b(g, 3.2, 1.2, .06, wood, px, 11.8, .5 - 2.24);
      b(g, 6.6, .3, 5.6, blue, px, 12.95, .5); const r = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.5, 4, 1), lam(0x7a4a36)); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, .8); r.position.set(px, 13.85, .5); r.castShadow = true; g.add(r); }
    // windows: white-framed small windows on the 2nd and 3rd floors, brown shutters, a vertical-slat feature
    const win = (x, y, z, w = 1.0, h = 1.1) => { b(g, w + .16, h + .16, .06, white, x, y, z - .02); b(g, w, h, .07, glass, x, y, z - .05); b(g, .05, h, .08, white, x, y, z - .07); };
    for (let k = 0; k < 7; k++) { const x = -W / 2 + 1.8 + k * (W - 3.6) / 6; if (k !== 2) win(x, 5.2, F); }
    for (let k = 0; k < 5; k++) win(X3 - W3 / 2 + 1.4 + k * (W3 - 2.8) / 4, 8.9, F + D * .14, .9, 1.0);
    b(g, 1.6, 2.2, .1, wood, -W / 2 + 7.5, 5.0, F - .05);                                     // brown shutters (2nd floor)
    for (let k = 0; k < 6; k++) b(g, .12, 2.4, .12, white, -W / 2 + 4.2 + k * .3, 5.0, F - .12);   // vertical white slats
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) for (const y of [1.8, 5.2]) b(g, .07, 1.1, 1.0, glass, sx * (W / 2 + .03), y, F + 2 + k * 3.6);
    // ground floor: doors, teal awning strip, porch roof on columns (right), red notice boards, black awning (left corner)
    const G0 = F + 1.6;
    b(g, 1.4, 2.4, .08, lam(0x5a6670), -W / 2 + 3.2, 1.2, G0 - .04); b(g, 1.0, 1.4, .08, glass, -W / 2 + 6.0, 1.6, G0 - .04);
    b(g, 1.8, 2.5, .08, glass, W * .15, 1.25, F - .04); b(g, 1.0, 1.4, .08, glass, W * .32, 1.6, F - .04);
    b(g, W * .55, .35, .9, lam(0x1f7a7a), -W * .2, 3.0, F - .3);                                 // teal awning band
    b(g, 6.5, .3, 3.0, blue, W * .3, 3.2, F - 1.4); for (const x of [W * .3 - 3, W * .3 + 3]) b(g, .32, 3.1, .32, white, x, 1.55, F - 2.7);   // porch
    for (let k = 0; k < 3; k++) b(g, .7, .9, .04, lam(0xc0302a), -W * .05 + k * 1.1, 1.8, F - .03);
    { const aw = b(g, 3.2, .1, 1.6, lam(0x2a2c2e), -W / 2 + 1.6, 2.9, F - .7); aw.rotation.x = .25; }
    for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), lam(0xd8322b, { emissive: 0x401010 })); l.position.set(-W / 2 + .6 + k * .7, 2.75, F - 1.2); g.add(l); }
    for (const x of [-W * .5 + .2, -W * .1]) b(g, .4, 3.4, .4, wall, x, 1.7, F + .2);          // ground-floor piers
    // sign board on the 3rd-floor railing and the fire-safety banner on the 2nd-floor balcony
    { const t = canvasTex(640, 200, (c, w, h) => { c.fillStyle = "#f7f7f5"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9ccd0"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
        c.fillStyle = "#e0462a"; c.beginPath(); c.moveTo(150, 70); c.lineTo(230, 40); c.lineTo(250, 70); c.lineTo(205, 95); c.closePath(); c.fill(); c.fillStyle = "#c4321e"; c.fillRect(150, 70, 60, 26);
        c.fillStyle = "#3a4048"; c.font = "800 26px sans-serif"; c.textAlign = "left"; c.fillText("CAM RANH", 270, 62); c.font = "600 22px sans-serif"; c.fillText("DRY PORT", 270, 92);
        c.textAlign = "center"; c.fillStyle = "#1d2a3a"; c.font = "800 40px sans-serif"; c.fillText("CÔNG TY CỔ PHẦN ICD CAM RANH", w / 2, 148, w - 30); c.font = "500 14px sans-serif"; c.fillStyle = "#555"; c.fillText("TDP Đá Bạc, Phường Cam Linh, Tỉnh Khánh Hòa", w / 2, 180); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.45), lam(0xffffff, { map: t })); p.position.set(X3 + W3 * .2, 11.25, F + D * .14 - .32); p.rotation.y = Math.PI; p.scale.x = -1; g.add(p);
      const bt = canvasTex(768, 120, (c, w, h) => { c.fillStyle = "#c8201c"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.textAlign = "center"; c.font = "800 34px sans-serif"; c.fillText("NHIỆT LIỆT HƯỞNG ỨNG", w / 2, 44);
        c.font = "800 34px sans-serif"; c.fillText("\"NGÀY TOÀN DÂN PHÒNG CHÁY VÀ CHỮA CHÁY\" 04/10", w / 2, 92, w - 24); });
      const bn = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.0), lam(0xffffff, { map: bt })); bn.position.set(-W * .02, 7.65, F - .38); bn.rotation.y = Math.PI; bn.scale.x = -1; g.add(bn); }
    // east annex (single storey, blue band)
    b(g, 7, 3.4, 9, wall, W / 2 + 3.5, 1.7, 1); cornice(7, 9, 3.45, W / 2 + 3.5, 1);
    // brick-kerbed planter with coconut palms + shrubs, lamp posts, motorbikes on the left
    { const pz = F - 4.2; b(g, W * .62, .3, 3.2, lam(0x9a4a36), W * .12, .15, pz); b(g, W * .6, .32, 3.0, lam(0x5f7f3a), W * .12, .17, pz);
      b(g, 12, .3, 2.6, lam(0x9a4a36), W / 2 + 6, .15, pz + .4); b(g, 11.8, .32, 2.4, lam(0x5f7f3a), W / 2 + 6, .17, pz + .4);
      let ps = 61; for (const [x, h] of [[-W * .1, 7.4], [W * .05, 8.2], [W * .2, 7.0], [W * .38, 7.8], [W / 2 + 2.5, 8.4], [W / 2 + 5.5, 7.2], [W / 2 + 8.5, 8.0]]) { const p = coconutPalm(h, ps++); p.position.set(x, .3, pz + (ps % 2 ? .4 : -.4)); g.add(p); }
      for (const x of [W * .3, W / 2 + 10]) { b(g, .1, 3.6, .1, lam(0x2a2c2e), x, 1.8, pz - 1.5); b(g, .3, .4, .3, lam(0xeeeeea), x, 3.7, pz - 1.5); }
      for (let k = 0; k < 5; k++) SCOOTER.park(g, -W / 2 + 2.6 + k * .9, F + .2 - 1.2, Math.PI / 2 + .15, SCOOTER.tone(k + 7));
      for (const [x, c] of [[-W / 2 - .6, 0x2a6fc0], [-W / 2 - 1.2, 0x2a6fc0]]) { const d = mesh(new THREE.CylinderGeometry(.3, .3, .9, 12), lam(c), 0, 0, 0); g.add(d); d.position.set(x, .45, F + 3); }
      b(g, .9, .7, .9, lam(0x4a5a3a), -W / 2 + 1, .35, F - 2.4); }
    NATURE.tree(scene, 166, -14, 1.1, { kind: "round" }); NATURE.tree(scene, 140, -14.6, 1.0, { kind: "round" }); NATURE.tree(scene, 168, 22, 1.0, { kind: "round" });
  }
  /* ---- (v133) ICD gate on the access road along the north fence: two cream pillars with caps, blue steel swing gates standing open,
          cream wall stubs, floodlight on a pole; across the road a green corrugated shed carrying the big ICD board with the arrow ---- */
  { const GX = L.gate[0], GZ = 17, half = 6;
    const cream = lam(0xece2c4), blueG = lam(0x3f7fc0);
    /* (v140, ledat) the ICD gate now faces the port road (west), across from the big trees by the port gate: pillars on a north-south
       line at x 19.4 between the NTK frontage and the green shed; the leaves swing open into the yard (east) */
    const WGX = 19.4, WGZ = 10.4, wh = 5.6;
    const gg = new THREE.Group(); gg.position.copy(V3(WGX, 0, WGZ)); gg.rotation.y = Math.PI / 2; scene.add(gg);   // local x = site north, local +z = site east (yard)
    const gm = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; gg.add(m); return m; };
    for (const s of [-1, 1]) { const x = s * wh;
      gm(new THREE.BoxGeometry(1.0, 3.2, 1.0), cream, x, 1.6, 0); gm(new THREE.BoxGeometry(1.25, .2, 1.25), lam(0xd8cca8), x, 3.3, 0); gm(new THREE.BoxGeometry(.9, .35, .9), lam(0xb0453a), x, 3.55, 0);
      gm(new THREE.BoxGeometry(.6, .3, .6), cream, x, 3.85, 0);
      // gate leaf swung open into the yard
      const leaf = new THREE.Group(); leaf.position.set(x - s * .5, 0, 0); leaf.rotation.y = s * 1.35; gg.add(leaf);
      const lw = wh - .6; for (const y of [.35, 1.2, 2.1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(lw, .08, .08), blueG); r.position.set(-s * lw / 2, y, 0); leaf.add(r); }
      for (let k = 0; k <= Math.floor(lw / .25); k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.2 + (k % 4 === 0 ? .3 : 0), .05), blueG); p.position.set(-s * (k * .25), 1.25, 0); p.castShadow = true; leaf.add(p); } }
    gm(new THREE.BoxGeometry(GZ - WGZ - wh + .2, 2.3, .3), lam(0xd8c47e), (GZ - WGZ + wh) / 2, 1.15, 0);   // short yellow stub from the north pillar to the frontage corner
    // (v134, ledat) yellow cement boundary wall along the yard's road frontage, from the port's east fence to the gate's west wall stub:
    // rendered wall with pilasters every 4 m, a cap band and a darker plinth, rain streaks
    { const yel = lam(0xd8c47e), capM = lam(0xccb872), plM = lam(0xa99a6c), xa = WGX, xb = 205, len = xb - xa;   /* (v135) the gate moved next to the port gate (ledat): the wall now runs east of it */
      mesh(new THREE.BoxGeometry(len, 2.3, .25), yel, (xa + xb) / 2, 1.15, GZ); mesh(new THREE.BoxGeometry(len, .12, .4), capM, (xa + xb) / 2, 2.34, GZ); mesh(new THREE.BoxGeometry(len, .3, .32), plM, (xa + xb) / 2, .15, GZ);
      for (let x = xa; x <= xb + .01; x += len / Math.round(len / 4)) { mesh(new THREE.BoxGeometry(.42, 2.55, .42), yel, x, 1.27, GZ); mesh(new THREE.BoxGeometry(.5, .1, .5), capM, x, 2.58, GZ); } }
    mesh(new THREE.CylinderGeometry(.06, .08, 6.5, 8), lam(0x9aa3a8), WGX - .9, 3.25, GZ - .2); mesh(new THREE.BoxGeometry(.25, .4, .6), lam(0x3a3c3e), WGX - .6, 6.4, GZ - .5);   /* floodlight at the gate corner */
    // green corrugated shed across the road with the ICD board (faces the road, arrow pointing to the gate)
    // (v135, ảnh) the shed stands right of the gate (seen from the road), between the gate and the port's east fence, its long face on the frontage
    const X0 = 19.8, X1 = GX - half - .6, DX = X0 - 19.8, SX = (X0 + X1) / 2, SW = X1 - X0, SZ = 3.5;   /* (v140, ledat) shed + signs moved south toward the wharf: the ICD board's front is level with the north end of the blue port fence (x 18.6, z 3.5) */   /* (v138, ledat + photo) the whole entrance moved west: blue wall, shed (19.8..31.8), then the ICD gate right next to it */   /* (v136, ledat) shed and its signs moved east to the ICD board, front flush with the wall line, leaving the lane west of it open */
    { const t = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 8) { c.fillStyle = (x / 8) % 2 ? "#2f6a4a" : "#255a3e"; c.fillRect(x, 0, 8, h); } });
      mesh(new THREE.BoxGeometry(SW, 4.2, 9), lam(0xffffff, { map: t }), SX, 2.1, SZ - 4.6); { const rg = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); rg.rotateY(Math.PI / 4); const rf = mesh(rg, lam(0x2a5e42, {}), SX, 4.2 + .85, SZ - 4.6); rf.scale.set(SW + 1.2, 1.7, 10.2); }   // (v160, ảnh) hipped green roof
      mesh(new THREE.BoxGeometry(SW, 1.2, .2), lam(0x9a9890), SX, .6, SZ + .05);   // grey block plinth with the mesh panel above
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(SW - 1, 1.6), lam(0xc9ccce, { transparent: true, opacity: .85 })); mp.position.copy(V3(SX, 2.0, SZ + .12)); scene.add(mp);
      for (let k = 0; k < 4; k++) { const v = mesh(new THREE.SphereGeometry(.5 + R() * .4, 7, 5), lam(R() < .5 ? 0x3f7a3a : 0x2f6a30), X0 + 2.2 + k * 2.2, 1.6 + R() * 1.2, SZ + .3); v.scale.z = .35; v.castShadow = false; }   // creeper on the mesh
      // (v160, ảnh ledat) quán BIA HƠI HÀ NỘI on the shed's west face (seen from the port road through the light-blue spear railing):
      // big yellow banner with red frame + kegs, lanterns, string of bulbs under a dark-green fascia, tall HABECO board on a blue frame,
      // round teal "THIÊN CÁC" sign, green shade cloth behind the railing, white café board at the south end, a sea-almond tree
      const FF = '"Be Vietnam Pro", Arial, sans-serif', ZW = SZ - 4.6, ZN = SZ - .1, ZS = SZ - 9.1;
      const keg = (c, x, y, s) => { for (let k = 0; k < 3; k++) { const kx = x + k * 26 * s, ky = y - (k % 2) * 6 * s; const g2 = c.createLinearGradient(kx, 0, kx + 24 * s, 0); g2.addColorStop(0, "#8d969c"); g2.addColorStop(.5, "#eef2f4"); g2.addColorStop(1, "#7d868c"); c.fillStyle = g2; c.fillRect(kx, ky, 24 * s, 44 * s); c.fillStyle = "#6a7378"; c.fillRect(kx, ky + 8 * s, 24 * s, 2 * s); c.fillRect(kx, ky + 34 * s, 24 * s, 2 * s); c.fillStyle = "#c8261f"; c.fillRect(kx + 3 * s, ky + 18 * s, 18 * s, 8 * s); }
        c.fillStyle = "#f4f6f6"; c.fillRect(x - 22 * s, y + 6 * s, 16 * s, 38 * s); c.fillStyle = "#c8261f"; c.fillRect(x - 20 * s, y + 20 * s, 12 * s, 8 * s); };
      const bnT = canvasTex(1400, 380, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, "#f8e04a"); g2.addColorStop(.5, "#f4cf2c"); g2.addColorStop(1, "#f6dc46"); c.fillStyle = g2; c.fillRect(0, 0, w, h);
        for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(255,255,230,${.15 + Math.random() * .3})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h * .5, 2 + Math.random() * 7, 0, 7); c.fill(); }   // beer foam bubbles
        c.strokeStyle = "#c8261f"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.strokeStyle = "#f2e9c0"; c.lineWidth = 3; c.strokeRect(20, 20, w - 40, h - 40);
        c.textAlign = "center"; c.font = `900 128px Georgia, "Times New Roman", serif`; c.lineWidth = 10; c.strokeStyle = "#fff6d8"; c.strokeText("BIA HƠI HÀ NỘI", w / 2 + 30, 150, 1000); c.fillStyle = "#cf231b"; c.fillText("BIA HƠI HÀ NỘI", w / 2 + 30, 150, 1000);
        c.font = `900 96px ${FF}`; c.strokeText("LẨU CUA CÀ MAU 199K", w / 2 - 20, 268, 860); c.fillStyle = "#16804a"; c.fillText("LẨU CUA CÀ MAU 199K", w / 2 - 20, 268, 860);
        keg(c, 70, 200, 1.6); keg(c, 1180, 160, 1.6);
        c.font = `700 30px ${FF}`; c.fillStyle = "#1b2a6a"; c.textAlign = "left"; c.fillText("ĐC: 1156 Hùng Vương, Cam Phúc, Cam Ranh", 60, 345); c.textAlign = "right"; c.font = `800 38px ${FF}`; c.fillText("ĐT: 082 705 7277", w - 60, 330); });
      const BW = 7.4, BH = 2.0, BZ = ZW + .5;
      mesh(new THREE.BoxGeometry(.1, BH + .1, BW + .1), lam(0xc8261f), X0 - .14, 3.15, BZ);
      { const p = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), lam(0xffffff, { map: bnT, emissive: 0x1a1a10 })); p.position.copy(V3(X0 - .2, 3.15, BZ)); p.rotation.y = -Math.PI / 2; scene.add(p); }
      // dark-green fascia under the eaves with faded letters, and the string of bulbs
      const faT = canvasTex(1024, 72, (c, w, h) => { c.fillStyle = "#1f4a36"; c.fillRect(0, 0, w, h); c.fillStyle = "#c9b45a"; c.font = `800 40px ${FF}`; c.textAlign = "left"; c.fillText("ĐIỂM TÂM SÁNG", 40, 52); });
      { const fb = mesh(new THREE.BoxGeometry(.12, .62, 9.6), lam(0x1f4a36), X0 - .45, 4.5, ZW); const p = new THREE.Mesh(new THREE.PlaneGeometry(9.6, .62), lam(0xffffff, { map: faT })); p.position.copy(V3(X0 - .52, 4.5, ZW)); p.rotation.y = -Math.PI / 2; scene.add(p);
        const ov = mesh(new THREE.BoxGeometry(1.0, .08, 9.8), lam(0x2a5e42), X0 - .1, 4.85, ZW); ov.rotation.z = -.18;
        const pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30; pts.push(V3(X0 - .55, 4.12 - .18 * Math.sin(t * Math.PI * 3) ** 2, ZN + .2 - t * 9.6)); }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x222222 })));
        for (let k = 1; k < 30; k += 2) { const b2 = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); b2.position.copy(pts[k]); b2.position.y -= .08; scene.add(b2); } }
      // Hội An lanterns hanging on the banner's top edge
      for (const [z, col] of [[ZW + 4.1, 0xc8261f], [ZW + 1.6, 0xe0702a], [ZW - 2.7, 0xe08a30]]) { const ln = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), lam(col, { emissive: 0x331100 })); ln.scale.y = 1.3; ln.position.copy(V3(X0 - .45, 3.95, z)); scene.add(ln);
        mesh(new THREE.CylinderGeometry(.07, .07, .1, 8), lam(0xd8b040), X0 - .45, 4.3, z); mesh(new THREE.CylinderGeometry(.06, .02, .2, 8), lam(0xd8b040), X0 - .45, 3.55, z); mesh(new THREE.CylinderGeometry(.01, .01, .2, 4), lam(0x333333), X0 - .45, 4.42, z); }
      // green shade cloth behind the railing, lower part of the facade
      { const sc = canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#2f7a3e"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(20,60,30,.5)"; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); }); sc.wrapS = sc.wrapT = THREE.RepeatWrapping; sc.repeat.set(8, 2);
        const p = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.1), lam(0xffffff, { map: sc })); p.position.copy(V3(X0 - .1, 1.05, ZW)); p.rotation.y = -Math.PI / 2; scene.add(p); }
      // white café / food board at the south end
      { const cf2 = canvasTex(256, 300, (c, w, h) => { c.fillStyle = "#f8f8f4"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a3a1c"; c.font = `italic 900 64px Georgia, serif`; c.textAlign = "center"; c.fillText("Cà Phê", w / 2, 90);
          c.fillStyle = "#c8261f"; c.font = `800 30px ${FF}`; c.fillText("CƠM CHIÊN", w / 2, 170); c.fillText("RƯỢU", w / 2, 270); c.fillStyle = "#e09a30"; c.beginPath(); c.arc(w / 2, 215, 22, 0, 7); c.fill(); c.fillStyle = "#3a8a3a"; c.beginPath(); c.arc(40, 40, 18, 0, 7); c.fill(); });
        mesh(new THREE.BoxGeometry(.06, 2.4, 2.2), lam(0xf0f0ec), X0 - .12, 1.4, ZS + 1.3); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.3), lam(0xffffff, { map: cf2 })); p.position.copy(V3(X0 - .16, 1.4, ZS + 1.3)); p.rotation.y = -Math.PI / 2; scene.add(p); }
      // blue/white striped parasol folded behind the railing
      { const st = canvasTex(64, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = "#2f5fb0"; c.fillRect(x, 0, 8, h); c.fillStyle = "#f2f2f2"; c.fillRect(x + 8, 0, 8, h); } });
        mesh(new THREE.ConeGeometry(.35, 2.4, 12, 1, true), lam(0xffffff, { map: st, side: THREE.DoubleSide }), X0 - .5, 1.3, ZW + 2.9); }
      // tall HABECO board on a dark-blue steel frame + the round THIÊN CÁC sign
      const yb = canvasTex(256, 560, (c, w, h) => { c.fillStyle = "#f6d22a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8261f"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
        c.fillStyle = "#f7f3e2"; c.fillRect(12, 12, w - 24, 110); c.fillStyle = "#e0a020"; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(40 + (k % 3) * 14, 44 + (k / 3 | 0) * 14, 6, 0, 7); c.fill(); }
        c.fillStyle = "#1b3f8a"; c.font = `800 22px ${FF}`; c.textAlign = "left"; c.fillText("HABECO", 24, 104); c.fillStyle = "#c8261f"; c.font = `700 15px ${FF}`; c.fillText("NHÀ PHÂN PHỐI", 112, 40); c.fillText("BIA HƠI HÀ NỘI", 112, 60); c.fillStyle = "#555"; c.font = `500 10px ${FF}`; c.fillText("Đ/c: Hùng Vương, Cam Ranh", 112, 84);
        c.textAlign = "center"; c.fillStyle = "#cf231b"; c.font = `900 58px Georgia, serif`; c.fillText("BIA HƠI", w / 2, 200); c.fillText("HÀ NỘI", w / 2, 262);
        c.fillStyle = "#16804a"; c.font = `900 40px ${FF}`; c.fillText("LẨU CUA", w / 2, 330); c.fillText("CÀ MAU 199K", w / 2, 378, w - 24); keg(c, 70, 420, 1.2); c.fillStyle = "#333"; c.font = `600 12px ${FF}`; c.fillText("ĐC: 1156 Hùng Vương", w / 2, 540); });
      { const TX = X0 + .6, TZ = ZN + 1.0, TY = 5.6;
        for (const dz of [-.95, .95]) mesh(new THREE.BoxGeometry(.18, TY + 1.8, .18), lam(0x1b3a7a), TX, (TY + 1.8) / 2, TZ + dz);
        mesh(new THREE.BoxGeometry(.35, 3.6, 2.1), lam(0x1b3a7a), TX, TY, TZ);
        for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), lam(0xffffff, { map: yb, emissive: 0x111100 })); p.position.copy(V3(TX + sx * .18, TY, TZ)); p.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(p); }
        const rT = canvasTex(160, 160, (c, w, h) => { c.fillStyle = "#1f8f9a"; c.beginPath(); c.arc(80, 80, 79, 0, 7); c.fill(); c.fillStyle = "#f4fbfb"; c.beginPath(); c.arc(80, 80, 66, 0, 7); c.fill(); c.textAlign = "center";
          c.fillStyle = "#c8261f"; c.font = `800 16px ${FF}`; c.fillText("FOODS", 80, 52); c.fillStyle = "#1f8f9a"; c.font = `900 28px ${FF}`; c.fillText("THIÊN CÁC", 80, 88, 120); c.fillStyle = "#c8261f"; c.font = `600 10px ${FF}`; c.fillText("Chuyên cơm - lẩu - nướng", 80, 110, 112); });
        const rd = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .14, 28), [lam(0x1f8f9a), lam(0xffffff, { map: rT }), lam(0xffffff, { map: rT })]); rd.rotation.z = Math.PI / 2; rd.scale.set(.85, 1, .85); rd.position.copy(V3(X0 - .75, 5.0, ZN - .6)); rd.castShadow = true; scene.add(rd);
        mesh(new THREE.BoxGeometry(.9, .08, .08), lam(0x333333), X0 - .4, 5.75, ZN - .6); }
      // concrete power pole with a few sagging wires, sea-almond tree past the south end
      mesh(new THREE.CylinderGeometry(.14, .2, 10, 8), lam(0xb9b6ae), X0 + 1.2, 5, ZN + 2.4); mesh(new THREE.BoxGeometry(.12, .12, 1.8), lam(0x6a6a66), X0 + 1.2, 9.2, ZN + 2.4);
      for (const [y, dx] of [[9.2, -.8], [9.2, .8], [8.6, 0]]) { const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(V3(X0 + 1.2 + dx * .1 - t * 40, y - 1.2 * Math.sin(t * Math.PI), ZN + 2.4 + (dx ? dx : .3) * 1.1 - t * 6)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1a1a1a }))); }
      { const RM = lam(0x9fb8cf);   // light-blue spear railing (replaces the solid port fence for 10 m in front of the quán)
        for (const y of [.25, 1.15, 2.0]) mesh(new THREE.BoxGeometry(.06, .07, 10), RM, 18.6, y, SZ - 5);
        for (let z = SZ - .1; z > SZ - 10; z -= .28) { mesh(new THREE.BoxGeometry(.05, 2.2, .05), RM, 18.6, 1.1, z); const tip = mesh(new THREE.ConeGeometry(.05, .16, 4), RM, 18.6, 2.28, z); tip.castShadow = false; }
        for (const z of [SZ, SZ - 5, SZ - 10]) mesh(new THREE.BoxGeometry(.14, 2.4, .14), RM, 18.6, 1.2, z); }
      NATURE.tree(scene, X0 + 1.5, -(ZS - 2.4), 1.25, { kind: "shade", seed: 2 }); }
    const bt = canvasTex(768, 400, (c, w, h) => { c.fillStyle = "#fbfbf8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a5fb0"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
      c.textAlign = "center"; c.fillStyle = "#1f56a8"; c.font = "900 56px sans-serif"; c.fillText("CÔNG TY CỔ PHẦN ICD CAM RANH", w / 2, 92, w - 50);
      c.fillStyle = "#e0b23a"; c.font = "800 38px sans-serif"; c.fillText("CAM RANH INLAND CLEARANCE DEPOT", w / 2, 156, w - 60);
      c.fillStyle = "#1f56a8"; c.font = "700 28px sans-serif"; c.fillText("Địa chỉ: TDP Đá Bạc, Phường Cam Linh, Tỉnh Khánh Hòa", w / 2, 214, w - 60);
      c.fillStyle = "#e8c04a"; c.beginPath(); c.moveTo(220, 300); c.lineTo(310, 250); c.lineTo(310, 280); c.lineTo(560, 280); c.lineTo(560, 320); c.lineTo(310, 320); c.lineTo(310, 350); c.closePath(); c.fill(); });
    { const sg = new THREE.Group(); sg.position.copy(V3(X0 + 3.4, 0, SZ + .9)); sg.rotation.y = Math.PI;   /* faces the road (north), the arrow points to the gate */ scene.add(sg);
      for (const dx of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 8), lam(0xc0443a)); p.position.set(dx, 1.2, 0); sg.add(p); }
      const bk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.5, .08), lam(0xd0d4d8)); bk.position.set(0, 3.4, -.05); bk.castShadow = true; sg.add(bk);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.35), lam(0xffffff, { map: bt })); f.position.set(0, 3.4, 0); sg.add(f);
      for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), lam(0xffffff, { emissive: 0x555544 })); l.position.set(-2.2 + k * .88, 4.95 + Math.sin(k) * .05, .05); sg.add(l); }
      const cf = canvasTex(160, 320, (c, w, h) => { c.fillStyle = "#1f62c4"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "800 22px sans-serif"; c.fillText("CÀ PHÊ VÕNG", w / 2, 40); c.font = "500 13px sans-serif";
        ["BÁN XUYÊN ĐÊM", "- CÀ PHÊ", "- CÁC LOẠI NƯỚC", "  GIẢI KHÁT"].forEach((s, i) => c.fillText(s, w / 2, 80 + i * 26)); c.font = "800 18px sans-serif"; c.fillText("0818 110 788", w / 2, 290); });
      const cp = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.8), lam(0xffffff, { map: cf })); cp.position.set(-3.6, 2.3, -.02); sg.add(cp); }
  }
  /* ---- tower crane by the road ---- */
  { const [cx, cz] = L.crane, g = grp(cx, cz, .35), H = 30;
    const latT = canvasTex(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "#e0b02c"; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke(); });
    const latM = (rx, ry) => { const t = latT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide }); };
    b(g, 6, 1, 6, lam(0x9a968c), 0, .5, 0);
    const mast = b(g, 1.6, H, 1.6, latM(1, H / 1.6), 0, H / 2 + 1, 0);
    b(g, 2.2, 2, 2.2, lam(0xe8b23a), 0, H + 2, 0); b(g, 1.4, 1.6, 1.6, lam(0xf2f2ee), 1.6, H + 1.4, 0);
    b(g, 34, 1.2, 1.2, latM(34 / 1.2, 1), 14, H + 3.4, 0); b(g, 11, 1.2, 1.4, latM(11 / 1.2, 1), -8, H + 3.4, 0);
    b(g, 3, 2.2, 1.8, lam(0x9b9b93), -12, H + 2.4, 0);
    b(g, .9, 5.5, .9, latM(1, 5), 0, H + 6.3, 0);
    const tieG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(30, H + 4, 0), new THREE.Vector3(0, H + 9, 0), new THREE.Vector3(-13, H + 4, 0)]); g.add(new THREE.Line(tieG, new THREE.LineBasicMaterial({ color: 0x555555 })));
    const hook = b(g, .05, 14, .05, dark, 22, H + 3 - 7, 0); hook.castShadow = false; b(g, .6, .5, .6, lam(0xd04020), 22, H - 11, 0);
    mast.castShadow = true; }

  /* ---- concrete blocks (instanced cubes with a little variation) ---- */
  { const list = [];
    for (const [x0, z0, nx, nz, ny] of L.cubes) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let y = 0; y < ny; y++) if (y === 0 || R() < .8) list.push([x0 + 1.05 + i * 2.1, z0 - 1.05 - j * 2.1, .9 + y * 1.9]);
    inst(new THREE.BoxGeometry(1.95, 1.8, 1.95), lam(0xffffff), list, ([x, z, y], i, im) => { q.setFromAxisAngle(Yax, (R() - .5) * .08); m4.compose(V3(x, y, z), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); col.setHSL(.1, .04, .62 + R() * .14); im.setColorAt(i, col); }); }

  /* ---- containers (corrugated) and steel goods ---- */
  { const corr = canvasTex(64, 32, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(x, 0, 2, h); } g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); });
    const list = []; for (const [x, z, rot, len, h, c] of L.conts) for (let k = 0; k < h; k++) list.push([x, z, rot, len, k, c]);
    inst(new THREE.BoxGeometry(1, 2.59, 2.44), lam(0xffffff, { map: corr }), list, ([x, z, rot, len, k, c], i, im) => { q.setFromAxisAngle(Yax, rot + (k ? (R() - .5) * .05 : 0)); m4.compose(V3(x, 1.3 + k * 2.6, z), q, S.set(len, 1, 1)); im.setMatrixAt(i, m4); col.set(c); if (k) col.offsetHSL(.05, 0, .05); im.setColorAt(i, col); });
    for (const [x, z, rot, w, d, c, ty] of L.steel) {
      const g = grp(x, z, rot), m = lam(c);
      if (ty < .7) {   // stacked steel beams / pipes
        for (let k = 0; k < 6; k++) { const p = b(g, w, .35, .35, m, 0, .2 + (k % 3) * .38, -d / 2 + (k * d / 6)); p.rotation.x = .02 * k; }
      } else if (ty < .85) {   // pipe bundle
        for (let k = 0; k < 7; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, w, 10), m); p.rotation.z = Math.PI / 2; p.position.set(0, .36 + (k > 3 ? .62 : 0), -1.2 + (k % 4) * .75 + (k > 3 ? .35 : 0)); p.castShadow = true; g.add(p); }
      } else {   // crawler crane / excavator (orange)
        b(g, 4.4, .9, 3.2, dark, 0, .45, 0); b(g, 3.2, 1.6, 2.6, lam(0xe67e22), 0, 1.7, 0); b(g, 1.2, 1.3, 1.1, lam(0x2c3e50), 1.2, 2.9, .7);
        const boom = b(g, 9, .5, .5, lam(0xe67e22), 4.5, 4.4, 0); boom.rotation.z = .55;
      }
    }
  }

  /* ---- precast I-beams (real I section) in rows, timber dunnage under each layer ---- */
  { const sh = new THREE.Shape(); const W = .62, H = 1.05, tf = .16, tw = .18;
    sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, tf); sh.lineTo(tw / 2, tf + .12); sh.lineTo(tw / 2, H - tf - .1); sh.lineTo(W / 2 * .8, H - tf); sh.lineTo(W / 2 * .8, H); sh.lineTo(-W / 2 * .8, H); sh.lineTo(-W / 2 * .8, H - tf); sh.lineTo(-tw / 2, H - tf - .1); sh.lineTo(-tw / 2, tf + .12); sh.lineTo(-W / 2, tf); sh.closePath();
    const ig = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); ig.rotateY(Math.PI / 2); ig.translate(-.5, 0, 0);   // length along x, unit
    const list = [], dun = [];
    for (const [x, z, len, n, layers, rot] of L.beams) for (let l = 0; l < layers; l++) for (let i = 0; i < n; i++) {
      const ln = len - l * 1.2, ox = len / 2, oz = -i * .9 - .45, c = Math.cos(rot), s = Math.sin(rot);
      list.push([x + ox * c - oz * s, z + ox * s + oz * c, .12 + l * 1.2, ln, rot]);
      if (i === 0) for (const f of [.15, .85]) { const dx = len * f; dun.push([x + dx * c - (-n * .45) * s, z + dx * s + (-n * .45) * c, .06 + l * 1.2, n * .9 + .4, rot]); }
    }
    for (const [x, z, len, n] of L.fenceBeams) for (let k = 0; k < n * 3; k++) list.push([x - 2 + (k % 3) * 1.4 + .7, z - len / 2, .12 + Math.floor(k / 3) * 1.2, len, Math.PI / 2]);
    inst(ig, lam(0xffffff), list, ([x, z, y, ln, rot], i, im) => { q.setFromAxisAngle(Yax, rot); m4.compose(V3(x, y, z), q, S.set(ln, 1, 1)); im.setMatrixAt(i, m4); col.setHSL(.11, .05, .66 + R() * .1); im.setColorAt(i, col); });
    inst(new THREE.BoxGeometry(.25, .14, 1), lam(0x7a5a3a), dun, ([x, z, y, w, rot], i, im) => { q.setFromAxisAngle(Yax, rot); m4.compose(V3(x, y, z), q, S.set(1, 1, w)); im.setMatrixAt(i, m4); }); }

  /* ---- tetrapods also in the NE corner by the ponds (port.js draws the field along the Kiểm Ngư fence) ---- */
  { const list = []; for (const [a0, a1, z0, z1] of L.tetra) for (let x = a0 + 1.4; x < a1 - 1; x += 2.6) for (let z = z0 - 1.4; z > z1 + 1; z -= 2.6) if (R() < .88) list.push([x + (R() - .5) * .8, z + (R() - .5) * .8]);
    const e = new THREE.Euler();
    inst(tetrapodGeo(), lam(0xdedcd5), list, ([x, z], i, im) => { e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); m4.compose(V3(x, .8, z), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); col.setHSL(.1, .03, .78 + R() * .1); im.setColorAt(i, col); }); }

  /* ---- big blue canopy over a loading dock (ramp to the west, forklift, orange bollards), white steel frame ---- */
  { const [cx, cz, w, d] = L.canopy, g = grp(cx, cz, 0), white = lam(0xf2f4f5);
    for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) b(g, .5, 8, .5, white, sx * (w / 2 - 1), 4, sz * (d / 2 - 1));
    b(g, w + 1, .6, d + 1, white, 0, 8.3, 0);
    const rt = canvasTex(256, 256, (c, W2, H2) => { c.fillStyle = "#4a8fdc"; c.fillRect(0, 0, W2, H2); for (let x = 0; x < W2; x += 6) { c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(x, 0, 2, H2); } c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(W2 / 2 - 2, 0, 4, H2); });
    const roof = b(g, w + .6, .3, d + .6, new THREE.MeshLambertMaterial({ map: rt }), 0, 8.75, 0);
    b(g, w - 2, 1.2, d - 2, lam(0xc9c6bd), 0, .6, 0);                                   // raised dock floor
    b(g, 14, .9, 5, lam(0xbab7ae), -w / 2 - 7, .45, 0).rotation.z = -.06;                // ramp down to the west
    for (let z = -d / 2 + 2; z <= d / 2 - 2; z += 4) { const p = b(g, .35, .6, .35, lam(0xe67e22), -w / 2 + .6, 1.5, z); p.castShadow = false; }
    { const f = new THREE.Group(); f.position.set(-w / 2 - 4, .9, 0); f.rotation.y = Math.PI / 2; g.add(f);   // yellow forklift on the ramp
      b(f, 1.2, 1, 2.2, lam(0xf1c40f), 0, .7, 0); b(f, 1.1, .1, 1.1, lam(0x333333), 0, 2.1, .3); for (const x of [-.45, .45]) b(f, .08, 2, .08, lam(0x333333), x, 1.2, .3);
      b(f, .9, 2.6, .12, lam(0x444444), 0, 1.4, -1.15); for (const x of [-.3, .3]) b(f, .12, .08, 1.1, lam(0x666666), x, .2, -1.7); }
    const fg = grp(L.frame[0], L.frame[1], 0), fm = lam(0xf4f4f4);
    for (const x of [-4.5, 0, 4.5]) for (const z of [-3.5, 3.5]) b(fg, .2, 6, .2, fm, x, 3, z);
    for (const y of [2, 4, 6]) { b(fg, 9.2, .15, .15, fm, 0, y, -3.5); b(fg, 9.2, .15, .15, fm, 0, y, 3.5); b(fg, .15, .15, 7.2, fm, -4.5, y, 0); b(fg, .15, .15, 7.2, fm, 4.5, y, 0); }
    for (const z of [-3.5, 3.5]) { const br = b(fg, .1, 8.4, .1, fm, -2.25, 3, z); br.rotation.z = Math.atan2(4.5, 6); }
    b(fg, 9.4, .12, 7.4, lam(0xdfe3e6), 0, 6.1, 0); }

  /* ---- hollow box culverts (square rings), some stacked two high ---- */
  { const P = [], N = []; const add = (w, h, d, x, z) => { const g2 = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g2.translate(x, h / 2, z); P.push(...g2.attributes.position.array); N.push(...g2.attributes.normal.array); };
    add(2.2, 1.7, .22, 0, -.99); add(2.2, 1.7, .22, 0, .99); add(.22, 1.7, 1.76, -.99, 0); add(.22, 1.7, 1.76, .99, 0);
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    const list = []; for (const [x, z, n] of L.culverts) for (let k = 0; k < n; k++) list.push([x, z, k * 1.72]);
    inst(cg, lam(0xffffff), list, ([x, z, y], i, im) => { q.setFromAxisAngle(Yax, (R() - .5) * .06); m4.compose(V3(x, y, z), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); col.setHSL(.1, .03, .74 + R() * .1); im.setColorAt(i, col); }); }

  /* ---- pink concrete pump truck in the casting yard ---- */
  { const [px, pz] = L.pump, g = grp(px, pz, .3), pink = lam(0xe0457b);
    b(g, 9, .5, 2.4, lam(0x333333), 0, .9, 0); b(g, 2.3, 2.4, 2.5, lam(0xf2f2ee), 3.6, 2.1, 0); b(g, 5.5, 1.1, 2.2, pink, -1, 1.8, 0);
    for (const x of [-3, -1.6, 2.8]) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .4, 12), lam(0x18191b)); w.rotation.x = Math.PI / 2; w.position.set(x, .5, z); g.add(w); }
    const t = b(g, 1, 1, 1, pink, -2.5, 2.8, 0); const boom = b(g, 14, .5, .5, pink, 3, 6.4, 0); boom.rotation.z = .5; const boom2 = b(g, 9, .4, .4, pink, 13, 8.5, 0); boom2.rotation.z = -.35; }

  /* ---- reefer semi-trailers + tractors ---- */
  { const trM = lam(0xf3f3f0), chM = dark, tyre = lam(0x18191b);
    const corrT = canvasTex(128, 32, (g, w, h) => { g.fillStyle = "#f4f4f1"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(x, 0, 2, h); } g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, h - 3, w, 3); });
    const boxM = new THREE.MeshLambertMaterial({ map: corrT });
    const tlist = [], clist = [], wlist = [];
    for (const [x, z, h, withCab, c] of L.trailers) {
      // trailer: front (nose) toward heading h; tractor in front of it
      const ux = Math.cos(h), uz = Math.sin(h);
      const tx = x - ux * (withCab ? 2.4 : 0), tz = z - uz * (withCab ? 2.4 : 0);
      tlist.push([tx, tz, h]);
      for (const a of [-5.2, -4.0]) for (const sd of [-.9, .9]) wlist.push([tx + ux * a - uz * sd, tz + uz * a + ux * sd, h, 1.06]);
      if (withCab) { const cx = tx + ux * 8.4, cz = tz + uz * 8.4; clist.push([cx, cz, h, c]); for (const a of [1.2, -1.6]) for (const sd of [-.9, .9]) wlist.push([cx + ux * a - uz * sd, cz + uz * a + ux * sd, h, 1]);
        }
    }
    // trailer box (13.6 m) + chassis, with the reefer unit at the nose
    inst(new THREE.BoxGeometry(13.6, 2.7, 2.5), boxM, tlist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x, 2.75, z), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    inst(new THREE.BoxGeometry(13.2, .35, 1.1), chM, tlist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x, 1.25, z), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    inst(new THREE.BoxGeometry(.5, 1.6, 2.0), lam(0xd9dcdf), tlist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x + Math.cos(h) * 7.05, 2.9, z + Math.sin(h) * 7.05), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    // tractor: cab, sleeper, chassis, fuel tank, bumper, windscreen
    const cabG = new THREE.BoxGeometry(2.2, 2.3, 2.5), wsG = new THREE.BoxGeometry(.05, 1.0, 2.2);
    inst(cabG, lam(0xffffff), clist, ([x, z, h, c], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x + Math.cos(h) * .9, 2.25, z + Math.sin(h) * .9), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(c)); });
    inst(new THREE.BoxGeometry(1.6, .7, 2.3), lam(0xffffff), clist, ([x, z, h, c], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x + Math.cos(h) * .5, 3.75, z + Math.sin(h) * .5), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(c).offsetHSL(0, 0, .06)); });
    inst(wsG, new THREE.MeshPhongMaterial({ color: 0x1a2731, shininess: 120, specular: 0xaaaaaa }), clist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x + Math.cos(h) * 2.02, 2.75, z + Math.sin(h) * 2.02), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    inst(new THREE.BoxGeometry(5.6, .5, 1.1), chM, clist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x - Math.cos(h) * .6, .95, z - Math.sin(h) * .6), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    inst(new THREE.BoxGeometry(.3, .45, 2.4), lam(0x9aa0a5), clist, ([x, z, h], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x + Math.cos(h) * 2.15, .75, z + Math.sin(h) * 2.15), q, S.set(1, 1, 1)); im.setMatrixAt(i, m4); });
    const wg = new THREE.CylinderGeometry(.5, .5, .62, 14); wg.rotateX(Math.PI / 2);
    inst(wg, tyre, wlist, ([x, z, h, s], i, im) => { q.setFromAxisAngle(Yax, h); m4.compose(V3(x, .5, z), q, S.set(s, s, 1)); im.setMatrixAt(i, m4); }); }

  /* ---- a few people at work ---- */
  for (const [x, z, t] of [[240, -30, "cong-nhan"], [246, -34, "cong-nhan"], [112, -160, "cong-nhan"], [250, -70, "cong-nhan"], [262, -160, "ky-su"], [200, -150, "cong-nhan"]]) {
    CREW.place(x, z, R() * 6, { 240: "clasp", 246: "stand", 112: "signal", 250: "crouch", 262: "clasp", 200: "stand" }[x], x === 246 || x === 262 || x === 112 ? 1 : 0); }   // (v263)
}
