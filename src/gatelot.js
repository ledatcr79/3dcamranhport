/* ================= (v126) khoảng đất trống bên phải Cổng kiểm soát (Google Street View 4/2025) =================
   White block wall with square pillars and barbed wire on top, running from the guardhouse north along Nguyễn Trọng Kỷ
   to the shop row, returning south-west along the shops down to the warehouse fence. Behind it: big bàng trees, weeds,
   a grey stone heap. Outside the wall: a dirt verge with a few bushes and grass tufts. */
function buildGateLot() {
  const g = new THREE.Group(); scene.add(g);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const wallTex = canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = "#ecebe4"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(120,110,90,${Math.random() * .06})`; c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 10, 1 + Math.random() * 6); }
    const gr = c.createLinearGradient(0, H * .72, 0, H); gr.addColorStop(0, "rgba(150,130,100,0)"); gr.addColorStop(1, "rgba(150,130,100,.45)"); c.fillStyle = gr; c.fillRect(0, H * .72, W, H * .28);
    c.strokeStyle = "rgba(90,90,90,.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(W * .3, H * .1); c.lineTo(W * .36, H * .45); c.lineTo(W * .33, H * .8); c.stroke();
  });
  wallTex.wrapS = THREE.RepeatWrapping;
  const P = (x, y, z, w, h, d, m, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.copy(V3(x, y, z)); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const pillarM = L(0xf1f0ea), plinthM = L(0xd8d3c6), capM = L(0xe4e2da), postM = L(0x7a7468);
  const wirePts = [];
  const W = GATE_LOT.wall, H = GATE_LOT.h;
  for (let i = 0; i < W.length - 1; i++) {
    const a = W[i], b = W[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(dz, dx), u = [dx / len, dz / len];
    const panelM = new THREE.MeshLambertMaterial({ map: wallTex.clone() }); panelM.map.needsUpdate = true; panelM.map.repeat.set(len / 3.6, 1);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    P(mx, H / 2, mz, len, H, .2, panelM, ry);                                 // wall panels
    P(mx, .18, mz, len, .36, .3, plinthM, ry);                                // plinth
    const n = Math.max(1, Math.round(len / 3.6));
    for (let k = 0; k <= n; k++) {
      const t = k / n * len, x = a[0] + u[0] * t, z = a[1] + u[1] * t;
      P(x, (H + .15) / 2, z, .38, H + .15, .38, pillarM, ry);                // square pillars
      P(x, H + .2, z, .46, .08, .46, capM, ry);
      // barbed wire posts (angle iron), leaning slightly
      const ph = .95; const post = P(x, H + .15 + ph / 2, z, .05, ph, .05, postM, ry); post.rotation.z = .08;
      if (k < n) for (const y of [.25, .5, .72, .92]) {
        const t2 = (k + 1) / n * len, x2 = a[0] + u[0] * t2, z2 = a[1] + u[1] * t2, sag = .05;
        const xm = (x + x2) / 2, zm = (z + z2) / 2;
        wirePts.push(V3(x, H + .15 + y, z), V3(xm, H + .15 + y - sag, zm), V3(xm, H + .15 + y - sag, zm), V3(x2, H + .15 + y, z2));
      }
    }
  }
  const wire = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts), new THREE.LineBasicMaterial({ color: 0x5d5a55 }));
  g.add(wire);
  // small blue "TAXI GIÁ RẺ" stickers on the road-side face
  const sticker = canvasTex(256, 96, (c, Wd, Hd) => { c.fillStyle = "#f2f2ee"; c.fillRect(0, 0, Wd, Hd); c.fillStyle = "#1d4fb8"; c.font = "900 38px sans-serif"; c.textAlign = "center"; c.fillText("TAXI GIÁ RẺ", Wd / 2, 44); c.font = "700 24px sans-serif"; c.fillText("GỌI NGAY", Wd / 2, 80); });
  const stM = new THREE.MeshLambertMaterial({ map: sticker, transparent: true });
  { const a = W[1], b = W[2], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), u = [dx / len, dz / len], nrm = [u[1], -u[0]];   // nrm: road side (east)
    for (const [t, y] of [[19, 1.3], [22.5, 1.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.75, .3), stM); const x = a[0] + u[0] * t + nrm[0] * .12, z = a[1] + u[1] * t + nrm[1] * .12; m.position.copy(V3(x, y, z)); m.rotation.y = Math.atan2(dz, dx); g.add(m); } }
  // ground: dirt lot inside, sandy verge with sparse grass outside
  const ground = (pts, col, y) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), L(col)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m; };
  ground([[-12.8, 3.5], [-11.7, 6.4], [-21.9, 30.3], [-56, 3.6]], 0x9f9a84, .06);
  // weedy patches inside
  const bladeG = new THREE.ConeGeometry(.05, .7, 3); const tuft = (x, z, s, col = 0x6f8a45) => { for (let k = 0; k < 5; k++) { const o = new THREE.Mesh(bladeG, L(col)); o.scale.setScalar(s * (.7 + k * .1)); o.position.copy(V3(x + (k - 2) * .06 * s, .33 * s, z)); o.rotation.set((k % 2 ? .35 : -.3), k * 1.3, (k - 2) * .22); g.add(o); } };
  const R = rng(9126);
  for (let i = 0; i < 70; i++) { const t = R(), s2 = R(); const a = [-13, 5], b = [-21, 29], c = [-54, 4]; const r1 = Math.sqrt(t);
    const x = (1 - r1) * a[0] + r1 * (1 - s2) * b[0] + r1 * s2 * c[0], z = (1 - r1) * a[1] + r1 * (1 - s2) * b[1] + r1 * s2 * c[1];
    tuft(x, z, .6 + R() * .9, R() < .5 ? 0x6f8a45 : 0x8a9450); }
  // grey stone heap (đống đá) just behind the wall, its top visible over it
  { const m = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), L(0x9b9a94)); m.scale.set(1, .72, 1); m.position.copy(V3(-23, 0, 16)); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  // big bàng (Terminalia) trees behind the wall, the biggest at the shop end, plus a few smaller ones
  for (const [x, z, s] of [[-24.5, 27, 1.75], [-20, 22, 1.5], [-17.8, 14.5, 1.35], [-30, 22, 1.55], [-35, 15, 1.4], [-44, 8.5, 1.3], [-27, 9, 1.2]]) NATURE.tree(g, x, -z, s, { kind: "big" });
  // bushes and tall grass on the verge outside the wall
  for (const [x, z, s] of [[-12.6, 11, .85], [-15.4, 18, .7], [-18.6, 25.5, .9]]) NATURE.shrub(g, x, -z, s, "green");
  for (let t = 0; t < 1; t += .045) { const x = -11.3 + (-21.4 + 11.3) * t + .3, z = 6.6 + (30.6 - 6.6) * t; if (R() < .55) tuft(x + .4, z - .2, .5 + R() * .7, 0x8f9a5a); }
}
