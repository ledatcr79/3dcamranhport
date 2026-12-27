/* =====================================================================
   (v121) NATURE: realistic trees, flowering shrubs, street lamps, paving.
   One texture atlas (leaf clusters, bark, bougainvillea, solid white) and
   one material, so every tree in the tour shares a single shader.
   Atlas (1024², v up):  [0,.5]x[.5,1] broad leaves · [.5,1]x[.5,1] fine leaves
                         [0,.5]x[0,.5] bark · [.5,.75]x[.25,.5] bougainvillea
                         [.75,1]x[.25,.5] solid white · [.5,1]x[0,.25] small leaves
   ===================================================================== */
const NATURE = (() => {
  const RG = { broad: [0, .5, .5, 1], fine: [.5, 1, .5, 1], bark: [.015, .485, .015, .485], flower: [.5, .75, .25, .5], white: [.8, .95, .3, .45], small: [.5, 1, 0, .25] };
  let atlas = null, mat = null, depthMat = null;
  const R = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

  function drawAtlas(g, S) {
    const r = Math.random, K = S / 1024;
    g.clearRect(0, 0, S, S);
    // ---- bark (bottom-left in uv = canvas bottom-left)
    const bx = 0, by = S / 2, bw = S / 2, bh = S / 2;
    g.fillStyle = "#5b4a3b"; g.fillRect(bx, by, bw, bh);
    for (let i = 0; i < 900; i++) { const v = 60 + r() * 60 | 0; g.fillStyle = `rgba(${v + 25},${v + 12},${v},.35)`; g.fillRect(bx + r() * bw, by + r() * bh, 2 + r() * 6, 6 + r() * 26); }
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(30,22,16,${.35 + r() * .35})`; g.lineWidth = 1.5 + r() * 2.5; let x = bx + r() * bw, y = by; g.beginPath(); g.moveTo(x, y); while (y < by + bh) { y += 8 + r() * 18; x += (r() - .5) * 6; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 260; i++) { const v = 150 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 18},${.25 + r() * .35})`; const w = 3 + r() * 10, h = 3 + r() * 8; g.fillRect(bx + r() * bw, by + r() * bh, w, h); }
    // ---- solid white + flowers + small leaves strip
    g.fillStyle = "#fff"; g.fillRect(S * .75, S * .5, S * .25, S * .25);
    const leaf = (x, y, a, L, W, col, hi) => {
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -W, L, 0); g.quadraticCurveTo(L * .5, W, 0, 0); g.fill();
      if (hi) { g.strokeStyle = hi; g.lineWidth = Math.max(.6, W * .12); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .9, 0); g.stroke(); }
      g.restore();
    };
    const green = (l0, l1) => `hsl(${88 + r() * 34},${34 + r() * 26}%,${l0 + r() * (l1 - l0)}%)`;
    const cluster = (cx, cy, R0, n, Lr, Wr, fine) => {
      // dense core: overlapping dark clumps so the card reads as a solid mass of foliage (leaves edge it below)
      for (let k = 0; k < 46; k++) { const t = Math.sqrt(r()) * .72, a = r() * Math.PI * 2, x = cx + Math.cos(a) * t * R0, y = cy + Math.sin(a) * t * R0 * .92, rr = R0 * (.16 + r() * .14);
        const gr = g.createRadialGradient(x, y - rr * .3, rr * .1, x, y, rr); const l = 21 + r() * 9 + (y < cy ? 7 : 0);
        gr.addColorStop(0, `hsl(${95 + r() * 20},40%,${l + 8}%)`); gr.addColorStop(1, `hsl(${95 + r() * 20},45%,${l - 4}%)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
      // twigs
      g.strokeStyle = "rgba(70,52,36,.9)";
      for (let k = 0; k < 9; k++) { const a = r() * Math.PI * 2; g.lineWidth = (1 + r() * 2) * K; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R0 * .75, cy + Math.sin(a) * R0 * .75); g.stroke(); }
      for (let k = 0; k < n; k++) {
        const t = Math.sqrt(r()), a = r() * Math.PI * 2, d = t * R0 * (.82 + .18 * Math.sin(a * 5 + cx));
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .92;
        const shade = 18 + (1 - t) * 4 + (y < cy ? 10 : 0) * t;   // upper side lighter
        if (fine) {   // feathery compound leaf: a rachis with paired leaflets
          const ang = a + (r() - .5) * 1.2, L = Lr * (.7 + r() * .5), col = green(shade, shade + 18);
          g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = "rgba(60,80,40,.8)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke();
          for (let s = 4 * K; s < L; s += Wr * 1.2) for (const sd of [-1, 1]) leaf(s, 0, sd * (1.0 + r() * .3), Wr * (1.6 + r() * .6), Wr * .55, col);
          g.restore();
        } else leaf(x, y, a + (r() - .5) * 1.4, Lr * (.75 + r() * .5), Wr * (.8 + r() * .4), green(shade, shade + 20), `rgba(200,230,150,.35)`);
      }
    };
    // broad leaves cluster (canvas top-left)
    cluster(S * .25, S * .25, S * .215, 900, S / 26, S / 80, false);
    // fine (feathery) leaves cluster (canvas top-right)
    cluster(S * .75, S * .25, S * .2, 260, S / 20, S / 230, true);
    // bougainvillea: magenta bracts over green (canvas [.5,.75]x[.5,.75])
    { const cx = S * .625, cy = S * .625, R0 = S * .115;
      for (let k = 0; k < 90; k++) { const t = Math.sqrt(r()), a = r() * Math.PI * 2; leaf(cx + Math.cos(a) * t * R0, cy + Math.sin(a) * t * R0, a, (16 + r() * 8) * K, 6 * K, green(20, 36)); }
      for (let k = 0; k < 170; k++) { const t = Math.sqrt(r()), a = r() * Math.PI * 2, x = cx + Math.cos(a) * t * R0 * .95, y = cy + Math.sin(a) * t * R0 * .95;
        const c = `hsl(${318 + r() * 18},${70 + r() * 20}%,${44 + r() * 18}%)`; for (let p = 0; p < 3; p++) leaf(x, y, p * 2.1 + r(), (6 + r() * 4) * K, 4.5 * K, c); } }
    // small dense leaves (shrubs, hedges): strip at canvas [.5,1]x[.75,1]
    for (const cx of [S * .625, S * .875]) { const cy = S * .875, R0 = S * .11;
      for (let k = 0; k < 260; k++) { const t = Math.sqrt(r()), a = r() * Math.PI * 2; leaf(cx + Math.cos(a) * t * R0, cy + Math.sin(a) * t * R0 * .95, a + r(), (9 + r() * 6) * K, 4 * K, green(16 + (1 - t) * 6, 40)); } }
  }

  function material() {
    if (mat) return mat;
    const S = isTouch ? 1024 : 2048;
    atlas = canvasTex(S, S, (g, w) => drawAtlas(g, w));
    atlas.anisotropy = 4;
    mat = new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true, alphaTest: .3, side: THREE.DoubleSide });
    depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: .3 });
    return mat;
  }

  /* ---- geometry builder: positions, normals, uvs, colours, non-indexed ---- */
  function Builder() { this.P = []; this.N = []; this.U = []; this.C = []; }
  Builder.prototype.add = function (geo, m, region, col, normalFn) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      this.P.push(p.getX(i), p.getY(i), p.getZ(i));
      if (normalFn) { normalFn(v.set(p.getX(i), p.getY(i), p.getZ(i)), i); this.N.push(v.x, v.y, v.z); } else this.N.push(n.getX(i), n.getY(i), n.getZ(i));
      const uu = u ? u.getX(i) : .5, vv = u ? u.getY(i) : .5;
      this.U.push(region[0] + uu * (region[1] - region[0]), region[2] + vv * (region[3] - region[2]));
      const c = typeof col === "function" ? col(p.getX(i), p.getY(i), p.getZ(i)) : col; this.C.push(c[0], c[1], c[2]);
    }
  };
  Builder.prototype.geo = function () {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3));
    g.computeBoundingSphere(); return g;
  };
  const Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  // a tapered limb from a to b
  function limb(B, a, b, ra, rb, seg, col) {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length(); if (L < 1e-3) return;
    const cg = new THREE.CylinderGeometry(rb, ra, L, seg || 6, 1, true);
    Q.setFromUnitVectors(Y, d.clone().normalize()); M.compose(a.clone().addScaledVector(d, .5), Q, new THREE.Vector3(1, 1, 1));
    const uv = cg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * Math.min(1, L / 4));
    B.add(cg, M, RG.bark, col || [1, 1, 1]);
  }
  // a leaf cluster: 2-3 crossed cards, normals bent away from the crown centre for soft, rounded shading
  function cluster(B, p, size, centre, region, rnd, tint, shadeY) {
    const n = 3;
    for (let k = 0; k < n; k++) {
      const pg = new THREE.PlaneGeometry(size, size * (region === RG.flower ? 1 : 1));
      const e = new THREE.Euler(rnd() * Math.PI, rnd() * Math.PI * 2, rnd() * Math.PI);
      M.makeRotationFromEuler(e); M.setPosition(p);
      const out = p.clone().sub(centre); out.y = out.y * .8 + size * .35; out.normalize();
      const sh = shadeY(p.y), c = [tint[0] * sh, tint[1] * sh, tint[2] * sh];
      B.add(pg, M, region, c, (v) => { v.sub(centre); v.y += size * .3; v.normalize().lerp(out, .5).normalize(); });
    }
  }

  /* ---- species ---- */
  const cache = {};
  function treeGeo(kind, seed) {
    const key = kind + seed; if (cache[key]) return cache[key];
    const rnd = R(seed + 17), B = new THREE.Vector3(), wood = new Builder(), leaves = wood;
    const P = (x, y, z) => new THREE.Vector3(x, y, z);
    const spec = {
      shade:  { trunk: 2.6, r0: .26, limbs: 5, spread: 2.6, rise: 2.6, crownY: 5.6, crownR: 3.1, leaf: RG.broad, size: 2.3, n: 32, paint: 1.0 },
      street: { trunk: 3.4, r0: .22, limbs: 4, spread: 1.7, rise: 3.0, crownY: 6.2, crownR: 2.4, leaf: RG.fine, size: 2.2, n: 30, paint: 1.0 },
      round:  { trunk: 1.8, r0: .17, limbs: 4, spread: 1.5, rise: 1.6, crownY: 3.6, crownR: 2.1, leaf: RG.broad, size: 1.8, n: 24, paint: .7 },
      big:    { trunk: 3.2, r0: .42, limbs: 6, spread: 3.8, rise: 3.4, crownY: 7.6, crownR: 4.6, leaf: RG.fine, size: 3.0, n: 46, paint: 1.1 },
      // (v132) phượng vĩ: low forked trunk, wide flat umbrella crown of feathery leaves, red-orange flower clusters on top
      flame:  { trunk: 2.3, r0: .3, limbs: 6, spread: 3.6, rise: 1.7, crownY: 4.7, crownR: 3.9, flat: .42, leaf: RG.fine, size: 2.3, n: 46, paint: .9, fl: 26, ftint: [1.15, .95, .2] },
      // cây si / đa: cluster of trunks, wide dense crown, aerial roots hanging from the limbs
      // (v255, ảnh ledat) the big tree by the LED wing: short thick trunk, very dense dark dome of broad leaves
      dome:   { trunk: 2.5, r0: .3, limbs: 7, spread: 2.5, rise: 1.6, crownY: 5.1, crownR: 3.7, flat: .66, leaf: RG.broad, size: 1.75, n: 190, paint: 0 },
      banyan: { trunk: 2.6, r0: .55, limbs: 7, spread: 3.8, rise: 2.6, crownY: 6.4, crownR: 4.4, flat: .6, leaf: RG.broad, size: 2.4, n: 60, paint: 0, roots: 14, trunks: 4 },
      // tùng / thông kiểng: straight trunk, narrow conical crown of fine needles
      pine:   { trunk: 1.4, r0: .2, limbs: 0, spread: .6, rise: 1, crownY: 5.2, crownR: 1.9, cone: 4.6, leaf: RG.fine, size: 1.5, n: 70, paint: 0 },
      // huỳnh liên / hoàng yến: small round crown with yellow flower clusters
      // (v225, ledat) "airy": slim tree with a small, sparse crown (cây cạnh màn hình LED); "compact": medium tree with a tight, rounded crown (cây đầu cổng văn phòng)
      airy:    { trunk: 3.0, r0: .2, limbs: 5, spread: 1.6, rise: 3.0, crownY: 6.0, crownR: 2.3, flat: .85, leaf: RG.fine, size: 1.8, n: 12, paint: .9 },
      compact: { trunk: 2.6, r0: .3, limbs: 5, spread: 1.7, rise: 2.3, crownY: 5.2, crownR: 2.6, flat: .8, leaf: RG.fine, size: 2.2, n: 30, paint: 1.0 },
      // (v226, ledat) phượng vĩ, more detailed: low fork into 8 long spreading limbs, very wide flat umbrella of feathery leaves, crown top covered in red-orange blossom
      phuong: { trunk: 2.0, r0: .34, limbs: 8, spread: 4.4, rise: 1.8, crownY: 4.5, crownR: 4.5, flat: .32, leaf: RG.fine, size: 2.0, n: 62, paint: .9, fl: 72, ftint: [1.4, .78, .12], fl2: 26 },
      chuong: { trunk: 1.2, r0: .1, limbs: 6, spread: 1.1, rise: 1.2, crownY: 2.6, crownR: 1.6, flat: .85, leaf: RG.fine, size: 1.0, n: 24, paint: 0, fl: 64, ftint: [1.5, 10, .1] },   // (v225) hoa chuông vàng in full bloom
      tecoma: { trunk: 1.1, r0: .09, limbs: 5, spread: .9, rise: 1.1, crownY: 2.4, crownR: 1.3, flat: .75, leaf: RG.fine, size: 1.0, n: 22, paint: 0, fl: 20, ftint: [1.15, 3.1, .15] }
    }[kind];
    const top = P((rnd() - .5) * .4, spec.trunk, (rnd() - .5) * .4);
    // trunk in 2 pieces with a slight bend, whitewashed at the foot (as on Vietnamese streets)
    const mid = P(top.x * .4 + (rnd() - .5) * .15, spec.trunk * .5, top.z * .4 + (rnd() - .5) * .15);
    limb(wood, P(0, -.05, 0), mid, spec.r0, spec.r0 * .86, 7); limb(wood, mid, top, spec.r0 * .86, spec.r0 * .72, 6);
    for (let k = 1; k < (spec.trunks || 0); k++) { const a = k / spec.trunks * 6.28 + rnd(), b0 = P(Math.cos(a) * spec.r0 * .9, 0, Math.sin(a) * spec.r0 * .9);   // extra fused trunks (si / đa)
      limb(wood, b0, P(top.x + Math.cos(a) * .3, spec.trunk * (.85 + rnd() * .3), top.z + Math.sin(a) * .3), spec.r0 * .6, spec.r0 * .35, 6); }
    if (spec.cone) { limb(wood, top, P(top.x, spec.trunk + spec.cone * 1.2, top.z), spec.r0 * .72, .03, 5); }
    if (spec.paint) { const pc = new THREE.CylinderGeometry(spec.r0 * 1.04, spec.r0 * 1.12, spec.paint, 8, 1, true); M.makeTranslation(0, spec.paint / 2 - .04, 0); wood.add(pc, M, RG.white, [.93, .93, .9]);
      // flared root collar
      const rc = new THREE.CylinderGeometry(spec.r0 * 1.1, spec.r0 * 1.7, .25, 8, 1, true); M.makeTranslation(0, .1, 0); wood.add(rc, M, RG.white, [.9, .9, .87]); }
    const centre = P(top.x, spec.crownY, top.z);
    const yLo = spec.crownY - spec.crownR * .8, yHi = spec.crownY + spec.crownR;
    const shadeY = y => .7 + .42 * Math.max(0, Math.min(1, (y - yLo) / (yHi - yLo)));
    const tint = [1, 1, 1], flat = spec.flat || .72;
    const tips = [], elbows = [];
    for (let i = 0; i < spec.limbs; i++) {
      const a = (i + rnd() * .6) / spec.limbs * Math.PI * 2, sp = spec.spread * (.7 + rnd() * .5), up = spec.rise * (.75 + rnd() * .5);
      const end = P(top.x + Math.cos(a) * sp, top.y + up, top.z + Math.sin(a) * sp);
      const elbow = P((top.x + end.x) / 2 + (rnd() - .5) * .4, top.y + up * .42, (top.z + end.z) / 2 + (rnd() - .5) * .4);
      limb(wood, top, elbow, spec.r0 * .6, spec.r0 * .42, 5); limb(wood, elbow, end, spec.r0 * .42, spec.r0 * .2, 4);
      tips.push(end); elbows.push(elbow, end);
      for (let j = 0; j < 2; j++) {   // twigs
        const b = (a + (j ? .7 : -.7) + (rnd() - .5) * .4), l = spec.spread * (.35 + rnd() * .3);
        const t2 = P(elbow.x + Math.cos(b) * l, elbow.y + l * (.6 + rnd() * .5), elbow.z + Math.sin(b) * l);
        limb(wood, elbow, t2, spec.r0 * .22, spec.r0 * .09, 4); tips.push(t2);
      }
    }
    // leaf clusters: around branch tips, then filling the crown ellipsoid (denser outside)
    for (const t of tips) cluster(leaves, t.clone().add(P((rnd() - .5) * .5, rnd() * .4, (rnd() - .5) * .5)), spec.size * (.9 + rnd() * .3), centre, spec.leaf, rnd, tint, shadeY);
    for (let k = 0; k < spec.n; k++) {
      let p;
      if (spec.cone) {   // conical crown: tiers getting narrower to the tip
        const f = Math.pow(rnd(), .8), rad = spec.crownR * (1 - f) * (.55 + .45 * Math.sqrt(rnd())), th = rnd() * Math.PI * 2;
        p = P(top.x + Math.cos(th) * rad, spec.trunk + .3 + f * spec.cone * 1.15, top.z + Math.sin(th) * rad);
      } else {
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.pow(rnd(), .35), s = Math.sqrt(1 - u * u);
        p = P(centre.x + Math.cos(th) * s * spec.crownR * rr, centre.y + u * spec.crownR * flat * rr, centre.z + Math.sin(th) * s * spec.crownR * rr);
      }
      cluster(leaves, p, spec.size * (.8 + rnd() * .4), centre, rnd() < .15 && !spec.cone ? RG.broad : spec.leaf, rnd, tint, shadeY);
    }
    for (let k = 0; k < (spec.fl || 0); k++) {   // flower clusters on the upper, sunny side of the crown
      const u = kind === "chuong" ? -.55 + rnd() * 1.5 : .15 + rnd() * .85, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), rr = .82 + rnd() * .22;
      const p = P(centre.x + Math.cos(th) * s * spec.crownR * rr, centre.y + u * spec.crownR * flat * rr, centre.z + Math.sin(th) * s * spec.crownR * rr);
      cluster(leaves, p, spec.size * (.55 + rnd() * .3), centre, RG.flower, rnd, spec.ftint, shadeY);
    }
    for (let k = 0; k < (spec.fl2 || 0); k++) {   // (v226) phượng: scarlet clusters round the rim and under the crown edge
      const u = -.2 + rnd() * .55, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), rr = .9 + rnd() * .15;
      const p = P(centre.x + Math.cos(th) * s * spec.crownR * rr, centre.y + u * spec.crownR * flat * rr, centre.z + Math.sin(th) * s * spec.crownR * rr);
      cluster(leaves, p, spec.size * (.5 + rnd() * .25), centre, RG.flower, rnd, [1.5, .55, .1], shadeY);
    }
    for (let k = 0; k < (spec.roots || 0); k++) {   // aerial roots hanging straight down from the limbs
      const e = elbows[k % elbows.length], o = P(e.x + (rnd() - .5) * 1.2, e.y - .2, e.z + (rnd() - .5) * 1.2);
      limb(wood, o, P(o.x + (rnd() - .5) * .3, rnd() < .5 ? .05 : o.y * (.2 + rnd() * .4), o.z + (rnd() - .5) * .3), .035 + rnd() * .03, .02, 3, [.8, .78, .74]);
    }
    return (cache[key] = wood.geo());
  }
  function shrubGeo(kind, seed) {
    const key = "s" + kind + seed; if (cache[key]) return cache[key];
    const rnd = R(seed + 91), B = new Builder(), P = (x, y, z) => new THREE.Vector3(x, y, z);
    const flower = kind === "bougain", r0 = flower ? 1.1 : .75, h = flower ? 1.5 : .95, centre = P(0, h * .45, 0);
    const shadeY = y => .62 + .45 * Math.min(1, y / (h * 1.1));
    for (let i = 0; i < 4; i++) { const a = rnd() * 6.3; limb(B, P(0, 0, 0), P(Math.cos(a) * r0 * .6, h * .8, Math.sin(a) * r0 * .6), .05, .02, 4); }
    const n = flower ? 26 : 16;
    for (let k = 0; k < n; k++) {
      const u = rnd(), th = rnd() * Math.PI * 2, rr = .35 + .65 * Math.sqrt(rnd());
      const p = P(Math.cos(th) * r0 * rr, h * (.25 + .75 * u), Math.sin(th) * r0 * rr);
      const reg = flower ? (rnd() < .78 ? RG.flower : RG.small) : (k % 2 ? RG.small : [.75, 1, 0, .25]);
      cluster(B, p, (flower ? 1.05 : .8) * (.85 + rnd() * .3), centre, reg, rnd, reg === RG.flower ? [1.35, 1.25, 1.35] : [1.05, 1.1, 1], shadeY);
    }
    return (cache[key] = B.geo());
  }

  /* ---- public: single meshes (inside module groups) ---- */
  const tintMats = {};
  function matFor(col) {
    material(); if (!col) return mat;
    if (!tintMats[col]) { const m = mat.clone(); const c = new THREE.Color(col), hsl = {}; c.getHSL(hsl); m.color.setHSL(hsl.h, Math.min(.5, hsl.s), .62 + hsl.l * .4); tintMats[col] = m; }
    return tintMats[col];
  }
  function tree(parent, x, z, s = 1, opt = {}) {
    material();
    const kind = opt.kind || (s > 1.3 ? "big" : s < .85 ? "round" : (Math.abs(x * 7 + z * 13) | 0) % 2 ? "shade" : "street");
    const m = new THREE.Mesh(treeGeo(kind, opt.seed !== undefined ? opt.seed : (Math.abs(x * 3.1 + z * 1.7) | 0) % 3), matFor(opt.col));
    m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true;
    m.position.set(x, opt.y || 0, z); m.scale.setScalar(s * (opt.k || 1)); m.rotation.y = (x * 1.3 + z * .7) % 6.28;
    parent.add(m); return m;
  }
  function shrub(parent, x, z, s = 1, kind = "bougain") {
    material();
    const m = new THREE.Mesh(shrubGeo(kind, (Math.abs(x * 5 + z * 3) | 0) % 3), mat);
    m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true;
    m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = (x + z) % 6.28; parent.add(m); return m;
  }

  /* (v224) far LOD of a tree: every bark quad kept, one leaf card in three kept and grown 1.7x about its centre (same crown silhouette, ~1/3 of the triangles) */
  function lodGeo(src) {
    const P = src.attributes.position.array, N = src.attributes.normal.array, U = src.attributes.uv.array, C = src.attributes.color.array, n = P.length / 18;
    const op = [], on = [], ou = [], oc = []; let leaf = 0;
    for (let q = 0; q < n; q++) {
      const u0 = U[q * 12], v0 = U[q * 12 + 1], bark = u0 >= RG.bark[0] && u0 <= RG.bark[1] && v0 >= RG.bark[2] && v0 <= RG.bark[3];
      if (!bark && (leaf++ % 2)) continue;
      let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 6; k++) { cx += P[q * 18 + k * 3] / 6; cy += P[q * 18 + k * 3 + 1] / 6; cz += P[q * 18 + k * 3 + 2] / 6; }
      const sc = bark ? 1 : 1.42;
      for (let k = 0; k < 6; k++) { const i = q * 6 + k; op.push(cx + (P[i * 3] - cx) * sc, cy + (P[i * 3 + 1] - cy) * sc, cz + (P[i * 3 + 2] - cz) * sc);
        on.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); ou.push(U[i * 2], U[i * 2 + 1]); oc.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(op, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(on, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(ou, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(oc, 3)); g.computeBoundingSphere(); return g;
  }
  /* ---- public: instanced trees for WORLD.trees (site coordinates) ---- */
  function forest(list, scaleFn) {
    material();
    const kinds = [["street", 0], ["street", 1], ["shade", 0], ["shade", 2]];
    const buckets = kinds.map(() => []);
    list.forEach(([x, z], i) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1; buckets[Math.min(kinds.length - 1, h * kinds.length | 0)].push([x, z, h]); });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    kinds.forEach(([k, sd], bi) => {
      const L = buckets[bi]; if (!L.length) return;
      const im = new THREE.InstancedMesh(treeGeo(k, sd), mat, L.length);
      im.userData.lodGeo = lodGeo(treeGeo(k, sd));   // (v224) sparse far version, swapped in by distance (t3d-main chunkInstanced)
      L.forEach(([x, z, h], i) => {
        const s = scaleFn ? scaleFn(x, z, h) : .9 + h * .35;
        q.setFromAxisAngle(Y, h * 40); m4.compose(V3(x, 0, z), q, new THREE.Vector3(s, s * (.92 + (h * 7 % 1) * .16), s)); im.setMatrixAt(i, m4);
        col.setHSL(.0, 0, 1).lerp(new THREE.Color(h < .3 ? 0xe6f0c8 : h < .6 ? 0xffffff : 0xd8e6d0), .8); im.setColorAt(i, col);
      });
      im.customDepthMaterial = depthMat; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);   // instances spread over the site: the shared geometry's bounds would cull them wrongly
    });
  }

  /* ---- street lamps (instanced, one merged lamp geometry) ---- */
  const lampGeo = {};
  function lampGeometry(kind) {
    if (lampGeo[kind]) return lampGeo[kind];
    const B = new Builder(), add = (geo, x, y, z, c, rx) => { M.makeRotationX(rx || 0); M.setPosition(x, y, z); B.add(geo, M, RG.white, c); };
    if (kind === "globe") {   // park lamp: dark green fluted post, white globe (ảnh)
      const g = [.16, .26, .2];
      add(new THREE.CylinderGeometry(.16, .2, .5, 8), 0, .25, 0, g); add(new THREE.CylinderGeometry(.055, .07, 3.0, 8), 0, 1.9, 0, g);
      add(new THREE.CylinderGeometry(.12, .07, .18, 8), 0, 3.45, 0, g); add(new THREE.SphereGeometry(.27, 14, 10), 0, 3.78, 0, [1, 1, .97]);
    } else {   // road light: tapered grey pole, curved arm, LED head
      const g = [.62, .64, .66];
      add(new THREE.CylinderGeometry(.22, .28, .5, 8), 0, .25, 0, [.7, .7, .68]);
      add(new THREE.CylinderGeometry(.07, .12, 9, 8), 0, 4.9, 0, g);
      for (let k = 0; k < 6; k++) { const a0 = k / 6 * Math.PI / 2, a1 = (k + 1) / 6 * Math.PI / 2, r = 1.2;
        const p0 = new THREE.Vector3(r - Math.cos(a0) * r, 9.3 + Math.sin(a0) * r, 0), p1 = new THREE.Vector3(r - Math.cos(a1) * r, 9.3 + Math.sin(a1) * r, 0);
        const d = new THREE.Vector3().subVectors(p1, p0); Q.setFromUnitVectors(Y, d.clone().normalize()); M.compose(p0.clone().addScaledVector(d, .5), Q, new THREE.Vector3(1, 1, 1));
        B.add(new THREE.CylinderGeometry(.05, .05, d.length() + .02, 6), M, RG.white, g); }
      M.makeRotationZ(Math.PI / 2); M.setPosition(1.7, 10.5, 0); B.add(new THREE.CylinderGeometry(.05, .05, 1.0, 6), M, RG.white, g);
      M.identity(); M.setPosition(2.45, 10.47, 0); B.add(new THREE.BoxGeometry(.85, .12, .34), M, RG.white, [.55, .57, .6]);
      M.setPosition(2.45, 10.4, 0); B.add(new THREE.BoxGeometry(.7, .03, .26), M, RG.white, [1.4, 1.4, 1.3]);
    }
    return (lampGeo[kind] = B.geo());
  }
  function lamps(list, kind) {   // list: [x, z, heading] in site coords; road lamp arm points along heading
    material(); if (!list.length) return;
    const im = new THREE.InstancedMesh(lampGeometry(kind), mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach(([x, z, h], i) => { q.setFromAxisAngle(Y, Math.PI / 2 - (h || 0)); m4.compose(V3(x, 0, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(1, 1, 1)); });   // colour set so the shared program (instance colours) fits
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im;
  }

  /* ---- textures for paving and asphalt (planar, world-scaled uv) ---- */
  let paveT = null, asphT = null;
  function paving() {
    if (paveT) return paveT;
    paveT = canvasTex(512, 512, (g, w, h) => {
      const n = 8, s = w / n, r = Math.random;
      g.fillStyle = "#8e8b85"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = 168 + r() * 26 | 0, warm = r() < .25 ? 8 : 0;
        g.fillStyle = `rgb(${v + warm},${v + warm * .4 | 0},${v - 6})`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        for (let k = 0; k < 90; k++) { g.fillStyle = r() < .5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"; g.fillRect(i * s + 2 + r() * (s - 5), j * s + 2 + r() * (s - 5), 1 + r() * 2, 1 + r() * 2); }
        g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(i * s + 2, j * s + 2, s - 4, 2); g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(i * s + 2, j * s + s - 4, s - 4, 2);
      }
      for (let k = 0; k < 7; k++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 30 + r() * 50); gr.addColorStop(0, "rgba(60,55,45,.12)"); gr.addColorStop(1, "rgba(60,55,45,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    });
    paveT.wrapS = paveT.wrapT = THREE.RepeatWrapping; return paveT;
  }
  function asphalt() {
    if (asphT) return asphT;
    asphT = canvasTex(512, 512, (g, w, h) => {
      const r = Math.random; g.fillStyle = "#e9e9e9"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16000; i++) { const v = r(); g.fillStyle = v < .5 ? `rgba(0,0,0,${.05 + r() * .12})` : `rgba(255,255,255,${.05 + r() * .12})`; g.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1 + r() * 1.6); }
      for (let k = 0; k < 10; k++) { const x = r() * w, y = r() * h, gr = g.createRadialGradient(x, y, 0, x, y, 40 + r() * 90); gr.addColorStop(0, `rgba(0,0,0,${.05 + r() * .05})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      g.strokeStyle = "rgba(30,30,30,.18)"; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 14; s++) { x += (r() - .5) * 26; y += (r() - .3) * 16; g.lineTo(x, y); } g.stroke(); }
    });
    asphT.wrapS = asphT.wrapT = THREE.RepeatWrapping; return asphT;
  }
  // a paved strip along a polyline (site coords), from offset d0 to d1 (right of travel > 0)
  function sidewalk(pts, d0, d1, opt = {}) {
    const pos = [], uv = [], T = opt.tile || 3.2, y = opt.y || .05, skip = opt.skip;
    const A = offsetLine(pts, d0), B2 = offsetLine(pts, d1);
    for (let i = 0; i < pts.length - 1; i++) {
      const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.ceil(L / 4));
      for (let k = 0; k < n; k++) {
        const f0 = k / n, f1 = (k + 1) / n, lp = (P, f) => [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];
        const a0 = lp(A, f0), a1 = lp(A, f1), b0 = lp(B2, f0), b1 = lp(B2, f1);
        if (skip && skip((a0[0] + b1[0]) / 2, (a0[1] + b1[1]) / 2)) continue;
        for (const q of [a0, b0, b1, a0, b1, a1]) { pos.push(q[0], y, -q[1]); uv.push(q[0] / T, q[1] / T); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: opt.map || paving(), color: opt.color || 0xffffff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1.5, depthWrite: false }));
    m.receiveShadow = true; m.renderOrder = opt.order !== undefined ? opt.order : -5; scene.add(m); return m;
  }
  /* opaque greyscale foliage / bark detail textures: multiply an existing crown or trunk colour */
  let folT = null, barkT = null;
  function foliage() {
    if (folT) return folT;
    folT = canvasTex(256, 256, (g, w, h) => {
      const r = Math.random; g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 1500; k++) { const x = r() * w, y = r() * h, a = r() * Math.PI * 2, L = 7 + r() * 9, W = 2.6 + r() * 2.4, v = 120 + r() * 135 | 0;
        for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.fillStyle = `rgb(${v},${v + 6},${v - 8})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L / 2, -W, L, 0); g.quadraticCurveTo(L / 2, W, 0, 0); g.fill(); g.restore(); } }
    }, [3, 2]);
    return folT;
  }
  function bark() {
    if (barkT) return barkT;
    barkT = canvasTex(128, 256, (g, w, h) => {
      const r = Math.random; g.fillStyle = "#d0d0d0"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,40,40,${.3 + r() * .3})`; g.lineWidth = 1 + r() * 2; let x = r() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { y += 6 + r() * 14; x += (r() - .5) * 5; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 120; i++) { const v = 200 + r() * 55 | 0; g.fillStyle = `rgba(${v},${v},${v},.45)`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 5); }
    }, [2, 2]);
    return barkT;
  }
  /* ---- (v257, ảnh ledat) big potted trees before the office lobby, built leaf spray by leaf spray: "bush" = many thin stems and a wide loose crown of
     bright ovate leaves; "tier" = clipped banyan bonsai, a low skirt over the pot, side pads and a tall beehive dome of small glossy leaves ---- */
  let sprayMat = null, sprayDepth = null;
  function sprayMaterial() {
    if (sprayMat) return sprayMat;
    const t = canvasTex(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const r = R(257);
      const leaf = (x, y, a, L, W, l, hue) => { g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -W, 0, W); gr.addColorStop(0, `hsl(${hue},46%,${l + 9}%)`); gr.addColorStop(.49, `hsl(${hue},48%,${l + 3}%)`); gr.addColorStop(.51, `hsl(${hue},50%,${l - 5}%)`); gr.addColorStop(1, `hsl(${hue},50%,${l - 1}%)`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -W * 1.15, L * .72, -W * .95, L, 0); g.bezierCurveTo(L * .72, W * .95, L * .25, W * 1.15, 0, 0); g.fill();
        g.strokeStyle = `hsla(${hue - 14},45%,${l + 24}%,.75)`; g.lineWidth = Math.max(1, W * .09); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .93, 0); g.stroke();
        g.strokeStyle = `hsla(${hue - 14},45%,${l + 20}%,.3)`; g.lineWidth = 1; for (let k = 1; k < 5; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * k * .17, 0); g.lineTo(L * (k * .17 + .15), s * W * .55); g.stroke(); } g.restore(); };
      const spray = (cx, n, L, W, l0) => { const cy = h * .5, R0 = h * .47; g.strokeStyle = "#5a4a34"; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + r() * .5; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R0 * .6, cy + Math.sin(a) * R0 * .6); g.stroke(); }
        const P = []; for (let k = 0; k < n; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R0 - L * .8); P.push([a, d]); } P.sort((p, q) => q[1] - p[1]);
        for (const [a, d] of P) leaf(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + (r() - .5) * 1.5, L * (.75 + r() * .45), W * (.8 + r() * .4), l0 + r() * 15 + (1 - d / R0) * 5, 84 + r() * 26); };
      spray(w * .25, 58, 96, 25, 29); spray(w * .75, 170, 50, 15, 24); g.fillStyle = "#fff"; g.fillRect(w * .485, 0, w * .03, h * .06); });
    t.anisotropy = 4; sprayMat = new THREE.MeshPhongMaterial({ map: t, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, specular: 0x1c2416, shininess: 26, emissive: 0x0c1206 });
    sprayDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .42 }); return sprayMat;
  }
  const WH = [.493, .507, .955, .99];   // opaque white spot of the spray texture (wood, dark crown cores)
  const SMALL = { ball: { pads: [[0, .68, 0, .62, .5, .62]], n: 330, sz: .23, u: -.8, top: 1.2 }, mound: { pads: [[0, .3, 0, .96, .92, .96], [.3, .25, .25, .72, .75, .7], [-.35, .2, .1, .7, .7, .75]], n: 270, sz: .42, u: -.15, top: 1.3 },
    tops: { pads: [[0, .42, 0, .5, .32, .5], [0, .88, 0, .39, .27, .39], [0, 1.25, 0, .27, .23, .27]], n: 420, sz: .19, u: -.75, top: 1.5 } };
  function pottedGeo(kind, seed) {
    const key = "p" + kind + seed; if (cache[key]) return cache[key];
    const r = R(seed * 7 + 31), B = new Builder(), P = (x, y, z) => new THREE.Vector3(x, y, z), pads = [], bush = kind === "bush" || kind === "bushs", small = SMALL[kind];
    const wood = (a, b, ra, rb, n = 6) => { const d = new THREE.Vector3().subVectors(b, a), c = new THREE.CylinderGeometry(rb, ra, d.length(), n, 1, true); Q.setFromUnitVectors(Y, d.clone().normalize()); M.compose(a.clone().addScaledVector(d, .5), Q, new THREE.Vector3(1, 1, 1)); const t = .85 + r() * .3; B.add(c, M, WH, [.46 * t, .39 * t, .31 * t]); };
    const path = (pts, r0, r1, n) => { for (let k = 1; k < pts.length; k++) { const f = (k - 1) / (pts.length - 1), f2 = k / (pts.length - 1); wood(pts[k - 1], pts[k], r0 + (r1 - r0) * f, (r0 + (r1 - r0) * f2) * 1.02, n); } };
    if (small) {   // (v258) small clipped plants: "ball" on a short stem, "tops" = three-tier topiary, "mound" = round shrub growing from the ground
      if (kind !== "mound") { path([P(0, -.02, 0), P(.03, .25, .02), P(-.02, .55, -.01), P(0, kind === "tops" ? 1.15 : .6, 0)], .055, .03, 6); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); path([P(0, .08, 0), P(Math.cos(a) * .3, .34, Math.sin(a) * .3)], .028, .014, 4); } }
      pads.push(...small.pads);
    } else if (bush) {
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + r() * .5, s = .45 + r() * .55, h = 1.25 + r() * .55, p0 = P(Math.cos(a) * .1, 0, Math.sin(a) * .1), p1 = P(Math.cos(a) * .26 * s, .4, Math.sin(a) * .26 * s), p2 = P(Math.cos(a + .2) * .75 * s, .85, Math.sin(a + .2) * .75 * s), p3 = P(Math.cos(a) * 1.2 * s, h, Math.sin(a) * 1.2 * s);
        path([p0, p1, p2, p3], .05, .018, 6); for (const s2 of [-.6, .6]) path([p2, P(Math.cos(a + s2) * 1.15 * s, h * .92, Math.sin(a + s2) * 1.15 * s)], .026, .012, 4); }
      pads.push([0, 1.75, 0, .95, .8, .95], [.1, 2.3, -.05, .62, .5, .62]); const n = 9; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r() * .4, d = .82 + r() * .25; pads.push([Math.cos(a) * d, 1.35 + r() * .45, Math.sin(a) * d, .52 + r() * .16, .4 + r() * .12, .52 + r() * .16]); }
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + r(), d = .5 + r() * .15; pads.push([Math.cos(a) * d, 2.05 + r() * .25, Math.sin(a) * d, .45, .36, .45]); }
    } else {
      path([P(0, -.02, 0), P(.16, .35, .05), P(-.1, .75, -.04), P(.12, 1.15, .06), P(0, 1.6, 0), P(.03, 2.2, 0)], .23, .07, 9); for (let k = 0; k < 6; k++) { const a = k * 1.05 + r() * .4; path([P(Math.cos(a) * .12, .16, Math.sin(a) * .12), P(Math.cos(a) * .34, -.02, Math.sin(a) * .34)], .09, .05, 5); }
      pads.push([.1, .22, .42, .86, .36, .6], [-.35, .3, -.35, .66, .32, .55]); const t0 = r() * .8; for (const [k, a] of [t0, t0 + 2.1, t0 + 4.0, t0 + 5.2].entries()) { const d = .74, y = .86 + k * .1; pads.push([Math.cos(a) * d, y, Math.sin(a) * d, .56, .23, .52]); path([P(0, y - .15, 0), P(Math.cos(a) * d * .8, y - .06, Math.sin(a) * d * .8)], .07, .035, 5); }
      for (const [y, q, h] of [[1.38, 1.0, .3], [1.68, .93, .3], [1.98, .82, .3], [2.28, .66, .3], [2.55, .44, .27]]) pads.push([(r() - .5) * .08, y, (r() - .5) * .08, q, h, q]);
    }
    const yT = bush ? 2.75 : 2.8, ln = [];
    // dark cores keep the crown dense from every side and at a distance
    for (const [x, y, z, a, b, c] of pads) { const g = new THREE.SphereGeometry(1, 9, 6), k = bush ? .62 : small ? .86 : .84; M.makeScale(a * k, b * k, c * k); M.setPosition(x, y, z); B.add(g, M, WH, bush ? [.085, .14, .05] : [.07, .13, .055]); }
    const core = B.P.length / 3, area = pads.map(p => p[3] * p[5] + p[4] * (p[3] + p[5])), sum = area.reduce((s, v) => s + v, 0), N = small ? small.n : kind === "bushs" ? 420 : bush ? 1500 : 2300, e = new THREE.Euler(), nn = P(0, 0, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), Zx = P(0, 0, 1);
    for (let k = 0, tries = 0; k < N && tries < N * 12; tries++) { let q = r() * sum, j = 0; while ((q -= area[j]) > 0 && j < pads.length - 1) j++; const [x, y, z, a, b, c] = pads[j], u0 = small ? small.u : bush ? -.75 : -.35, u = u0 + r() * (1 - u0), th = r() * 6.283, s = Math.sqrt(1 - u * u), rr = bush ? .78 + r() * .34 : .9 + r() * .14;
      const p = P(x + Math.cos(th) * s * a * rr, y + u * b * rr, z + Math.sin(th) * s * c * rr); let hid = false; for (let m = 0; m < pads.length && !hid; m++) if (m !== j) { const o = pads[m]; hid = ((p.x - o[0]) / o[3]) ** 2 + ((p.y - o[1]) / o[4]) ** 2 + ((p.z - o[2]) / o[5]) ** 2 < .55; } if (hid) continue; k++;
      nn.set(Math.cos(th) * s / a, u / b, Math.sin(th) * s / c).normalize(); nn.y += .25; nn.normalize(); const N0 = nn.clone(); nn.x += (r() - .5) * (bush ? 1.1 : .7); nn.y += (r() - .5) * (bush ? 1.1 : .7); nn.z += (r() - .5) * (bush ? 1.1 : .7); nn.normalize();
      qa.setFromUnitVectors(Zx, nn); qb.setFromAxisAngle(Zx, r() * 6.283); qa.multiply(qb); const sz = small ? small.sz * (.85 + r() * .4) : (bush ? .4 + r() * .16 : .24 + r() * .09) * (kind === "bushs" ? 1.55 : 1); M.compose(p, qa, new THREE.Vector3(sz, sz, sz));
      const lit = .5 + .5 * Math.max(0, u) + .28 * Math.min(1, p.y / (small ? small.top : yT)), y0 = bush && r() < .3 ? 1.35 : 1, t = lit * (.82 + r() * .36), col = bush ? [t * .92 * y0, t * .9 * (.5 + .5 * y0), t * .62] : [t * .72, t * .9, t * .62]; if (small && k % 4 === 0) { col[0] *= 1.3; col[1] *= 1.15; }
      const pg = new THREE.PlaneGeometry(1, 1); B.add(pg, M, bush ? [.002, .48, 0, 1] : [.52, .998, 0, 1], col, v => v.copy(N0)); }
    const g = B.geo(); g.userData.core = core; g.userData.all = B.P.length / 3; return (cache[key] = g);
  }
  // (v258) small plants are baked into the static scene (no level of detail, no extra draw calls); clay pot with a rolled lip, two bands and soil
  function clip(parent, x, y, z, kind, seed, s = 1, sy = 1) {
    const m = new THREE.Mesh(pottedGeo(kind, seed % 3), sprayMaterial()); m.customDepthMaterial = sprayDepth; m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.scale.set(s, s * sy, s); m.rotation.y = (seed * 2.4) % 6.28; parent.add(m); return m;
  }
  let clayG = null, soilM = null; const clayM = {};
  function clayPot(parent, x, y, z, r, color = 0xb5523a, h = 1) {   // r = lip radius; returns the height of the soil
    if (!clayG) { clayG = [new THREE.LatheGeometry([[0, 0], [.6, 0], [.64, .04], [.66, .1], [.74, .36], [.77, .38], [.77, .43], [.76, .45], [.85, .78], [.88, .8], [.88, .85], [.87, .87], [.9, .95], [.98, .97], [1.03, 1.02], [1.03, 1.1], [.99, 1.14], [.9, 1.13], [.87, 1.04]].map(p => new THREE.Vector2(p[0], p[1])), 26), new THREE.CircleGeometry(.89, 20).rotateX(-Math.PI / 2)]; soilM = new THREE.MeshLambertMaterial({ color: 0x4c3b2a }); }
    if (!clayM[color]) { const t = canvasTex(256, 128, (g, w, h) => { const q = R(color % 9973); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); for (let k = 0; k < 420; k++) { g.fillStyle = q() < .55 ? `rgba(60,40,30,${q() * .13})` : `rgba(255,250,235,${q() * .3})`; const e = 2 + q() * 12; g.beginPath(); g.ellipse(q() * w, q() * h, e, e * .5, 0, 0, 6.3); g.fill(); } const gr = g.createLinearGradient(0, h, 0, h * .6); gr.addColorStop(0, "rgba(60,45,35,.45)"); gr.addColorStop(1, "rgba(60,45,35,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      clayM[color] = new THREE.MeshPhongMaterial({ color, map: t, specular: 0x3a3028, shininess: 18, side: THREE.DoubleSide }); }
    const p = new THREE.Mesh(clayG[0], clayM[color]), e = new THREE.Mesh(clayG[1], soilM); p.position.set(x, y, z); p.scale.set(r, r * h, r); p.castShadow = p.receiveShadow = true; e.position.set(x, y + 1.05 * r * h, z); e.scale.setScalar(r); e.receiveShadow = true; parent.add(p, e); return y + 1.05 * r * h;
  }
  // sprays are in random order: far away only a part of them is drawn over the dark cores
  function potted(parent, x, y, z, kind, seed, s = 1, ry = 0) {
    const g = pottedGeo(kind, seed), m = new THREE.Mesh(g, sprayMaterial()); m.customDepthMaterial = sprayDepth; m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = ry; m.userData.dyn = true; m.userData.onMap = true; parent.add(m);
    const c = new THREE.Vector3(); let last = -1; anim.push(() => { if (!camera) return; const d = camera.position.distanceTo(m.getWorldPosition(c)) * (isTouch ? 1.6 : 1), k = d < 32 ? 1 : d < 75 ? .6 : .3; m.visible = d < 420; if (k !== last) { last = k; g.setDrawRange(0, g.userData.core + Math.floor((g.userData.all - g.userData.core) / 6 * k) * 6); } });
    return m;
  }
  return { potted, clip, clayPot, material, tree, shrub, forest, lamps, paving, asphalt, sidewalk, treeGeo, foliage, bark };
})();

/* (v121) Nguyễn Trọng Kỷ streetscape: tiled sidewalks with granite kerbs, road lights between the roadside trees */
function buildStreetscape() {
  const nt = SITE.ntk.slice(0, -2), gateClear = (x, z) => Math.hypot(x, z) < 26;
  for (const sg of [1, -1]) {
    const sh = sg > 0 ? OFFICE_SHIFT : ACROSS_SHIFT;
    NATURE.sidewalk(nt, sg * 9.4, sg * (10.4 + sh), { skip: gateClear });   // (v162) narrower verge: the carriageway now reaches 9.4 m
    NATURE.sidewalk(nt, sg * 9.3, sg * 9.65, { skip: gateClear, map: NATURE.paving(), color: 0xf4f2ea, tile: .9, order: -4 });
  }
  const L = lineLen(nt), list = [];
  const offGate = OFF(12, 0);
  for (const sg of [1, -1]) for (let s = sg > 0 ? 0 : 15; s < L; s += 30) {
    const p = pointAt(nt, s), off = 9.5 + (sg > 0 ? OFFICE_SHIFT : ACROSS_SHIFT) * .3, x = p.x + p.dz * off * sg, z = p.z - p.dx * off * sg;
    if (Math.hypot(x, z) < 34 || Math.hypot(x - offGate[0], z - offGate[1]) < 14) continue;
    list.push([x, z, Math.atan2(-p.dz * sg, p.dx * sg)]);
  }
  NATURE.lamps(list, "road");
  window.STREET_LAMPS = list;
  buildMedians();   // (v165)
}

/* (v121) office grounds: park lamps (white globes on dark green posts) and bougainvillea along the front fence */
function buildOfficeGreens() {
  const lampsL = [];
  // (v130) ledat: bỏ các trụ đèn giữa sân văn phòng
  const g = new THREE.Group(); scene.add(g);
  for (let a = -10.6; a <= -2; a += 2.2) { const p = OFF(a, 1.4);   /* (v196) from the corner garden to the gate */ NATURE.shrub(g, p[0], -p[1], 1.15 + Math.abs((a * 7) % 3) * .08); }
}

/* (v121) CARS: rounded, glossy cars (sedan / SUV / pickup), front = -z, origin on the ground at the centre */
const CARS0 = (() => {
  const geoC = {}, matC = {};
  const paint = c => matC["p" + c] || (matC["p" + c] = new THREE.MeshPhongMaterial({ color: c, shininess: 90, specular: 0x5a5a5a }));
  const flatM = c => matC["f" + c] || (matC["f" + c] = new THREE.MeshLambertMaterial({ color: c }));
  const glass = () => matC.g || (matC.g = new THREE.MeshPhongMaterial({ color: 0x1a2731, shininess: 140, specular: 0xc8d4dc }));
  const chrome = () => matC.c || (matC.c = new THREE.MeshPhongMaterial({ color: 0xc9ced2, shininess: 120, specular: 0xffffff }));
  const lampM = (c, e) => matC["l" + c] || (matC["l" + c] = new THREE.MeshPhongMaterial({ color: c, emissive: e, shininess: 100, specular: 0xffffff }));
  // side profile [u = along (front +), v = height], extruded across the width with rounded edges
  function prof(key, pts, width, bev = .07) {
    if (geoC[key]) return geoC[key];
    const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
    const d = Math.max(.02, width - 2 * bev), g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -d / 2); g.rotateY(Math.PI / 2); g.computeVertexNormals();
    return (geoC[key] = g);
  }
  const box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  function wheel(g, x, z, r = .33) {
    const w = new THREE.Group(); w.position.set(x, r, z); g.add(w);
    const ty = geoC["t" + r] || (geoC["t" + r] = new THREE.CylinderGeometry(r, r, .22, 14)); const t = new THREE.Mesh(ty, flatM(0x1a1b1d)); t.rotation.z = Math.PI / 2; w.add(t);
    const rg = geoC["r" + r] || (geoC["r" + r] = new THREE.CylinderGeometry(r * .62, r * .62, .232, 10)); const rim = new THREE.Mesh(rg, chrome()); rim.rotation.z = Math.PI / 2; w.add(rim);
    const hb = geoC["h" + r] || (geoC["h" + r] = new THREE.CylinderGeometry(r * .2, r * .2, .24, 10)); const hub = new THREE.Mesh(hb, flatM(0x5d6266)); hub.rotation.z = Math.PI / 2; w.add(hub);
    (g.userData.wheels || (g.userData.wheels = [])).push(w); return w;
  }
  function details(g, col, L, yl, W, opt = {}) {
    const hw = W / 2;
    for (const s of [-1, 1]) {
      box(g, .36, .11, .06, lampM(0xf6f3e2, 0x332f22), s * (hw - .3), yl, -L / 2 - .02);                  // headlights
      box(g, .34, .13, .06, lampM(0xb3201d, 0x2a0503), s * (hw - .28), yl + .02, L / 2 + .02);            // tail lights
      const mi = box(g, .16, .1, .08, paint(col), s * (hw + .06), opt.mirrorY || 1.0, opt.mirrorZ || -.75);   // mirrors
      box(g, .02, .08, .07, glass(), s * (hw + .145), opt.mirrorY || 1.0, opt.mirrorZ || -.75);
    }
    box(g, W * .42, .14, .05, flatM(0x202326), 0, yl - .1, -L / 2 - .03);                                  // grille
    box(g, .5, .12, .02, flatM(0xf4f4f0), 0, yl - .3, -L / 2 - .06); box(g, .5, .12, .02, flatM(0xf4f4f0), 0, yl - .22, L / 2 + .05);   // plates
    box(g, W + .02, .14, .14, flatM(0x2a2c2e), 0, .36, -L / 2 + .04); box(g, W + .02, .14, .14, flatM(0x2a2c2e), 0, .36, L / 2 - .04);  // bumper lips
  }
  function sedan(col = 0xf2f2ee, opt = {}) {
    const g = new THREE.Group(), suv = !!opt.suv, W = 1.8, L = suv ? 4.6 : 4.5, h = suv ? .14 : 0;
    const body = suv
      ? [[2.3, .34], [2.33, .62], [2.22, .98], [.95, 1.08], [-2.05, 1.08], [-2.3, 1.0], [-2.32, .5], [-2.25, .34]]
      : [[2.25, .32], [2.28, .58], [2.16, .8], [.95, .93], [-1.7, .98], [-2.18, .92], [-2.27, .72], [-2.25, .34]];
    g.add(new THREE.Mesh(prof(suv ? "suvB" : "sedB", body, W), paint(col)));
    const cab = suv ? [[.95, 1.04], [.15, 1.62], [-1.95, 1.64], [-2.1, 1.08]] : [[.95, .9], [.12, 1.38], [-.95, 1.4], [-1.72, .95]];
    const c = new THREE.Mesh(prof(suv ? "suvC" : "sedC", cab, 1.52, .05), glass()); g.add(c);
    const roof = suv ? [[.18, 1.58], [-1.93, 1.6], [-1.93, 1.68], [.1, 1.67]] : [[.14, 1.35], [-.95, 1.37], [-.95, 1.44], [.07, 1.43]];
    g.add(new THREE.Mesh(prof(suv ? "suvR" : "sedR", roof, 1.5, .04), paint(col)));
    // pillars (A, B, C) in body colour
    for (const s of [-1, 1]) { const b = box(g, .05, suv ? .56 : .44, .1, paint(col), s * .77, suv ? 1.34 : 1.16, suv ? -.35 : .38); }
    for (const [z, x] of [[-1.38 + (suv ? -.05 : 0), -.8], [-1.38 + (suv ? -.05 : 0), .8], [1.38, -.8], [1.38, .8]]) wheel(g, x, z, suv ? .36 : .33);
    details(g, col, L, suv ? .86 : .72, W, { mirrorY: suv ? 1.12 : .98, mirrorZ: -.8 });
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    return g;
  }
  function pickup(col = 0xf2f2f0) {
    const g = new THREE.Group(), W = 1.86, L = 5.2;
    g.add(new THREE.Mesh(prof("pkB", [[2.6, .42], [2.63, .78], [2.5, 1.08], [1.25, 1.18], [-2.55, 1.18], [-2.6, .5], [-2.55, .42]], W), paint(col)));
    g.add(new THREE.Mesh(prof("pkC", [[1.25, 1.14], [.45, 1.8], [-.55, 1.82], [-.62, 1.14]], 1.66, .05), glass()));
    g.add(new THREE.Mesh(prof("pkR", [[.48, 1.76], [-.56, 1.78], [-.56, 1.86], [.42, 1.85]], 1.64, .04), paint(col)));
    box(g, 1.6, .1, 1.86, flatM(0x2a2c2e), 0, 1.2, 1.55);   // bed liner
    for (const s of [-1, 1]) box(g, .05, .5, .1, paint(col), s * .83, 1.42, -.05);
    for (const z of [-1.65, 1.6]) for (const x of [-.84, .84]) wheel(g, x, z, .4);
    details(g, col, L, .92, W, { mirrorY: 1.25, mirrorZ: -1.05 });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  return { sedan, pickup, paint, glass, chrome, wheel };
})();

/* (v130) coconut palm (cây dừa): curved ringed trunk, ~14 arched pinnate fronds (alpha leaflet texture folded into a V),
   a couple of dry hanging fronds, coconut cluster. coconutPalm(h, seed) -> Group with its foot at (0,0,0). */
const coconutPalm = (() => {
  let frondM, dryM, frondD, dryD, trunkM, nutM, nutM2; const geos = {};
  const mk = () => { if (frondM) return;
    const leafTex = (cols) => { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d"); g.clearRect(0, 0, 512, 128);
      for (let x = 6; x < 500; x += 7) { const t = x / 512, L = 58 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .05)) * (1 - t * .35);
        for (const s of [-1, 1]) { g.strokeStyle = cols[(x / 7 | 0) % cols.length]; g.lineWidth = 4.5 * (1 - t * .5); g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 10, 64 + s * L * .5, x + 22 + t * 8, 64 + s * L); g.stroke(); } }
      g.strokeStyle = cols[0]; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(505, 64); g.stroke();
      const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
    const ft = leafTex(["#3f7a2c", "#4f8f34", "#5a9a3a", "#467f2e", "#6aa244"]), dt = leafTex(["#8a6a3a", "#9a7a44", "#7a5a32", "#a8885a"]);
    frondM = new THREE.MeshLambertMaterial({ map: ft, alphaTest: .4, side: THREE.DoubleSide }); dryM = new THREE.MeshLambertMaterial({ map: dt, alphaTest: .4, side: THREE.DoubleSide });
    frondD = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ft, alphaTest: .4 }); dryD = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: dt, alphaTest: .4 });
    const c = document.createElement("canvas"); c.width = 64; c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#8d8272"; g.fillRect(0, 0, 64, 32);
    for (let x = 0; x < 64; x += 8) { g.fillStyle = "#6d6254"; g.fillRect(x, 0, 2, 32); g.fillStyle = "#a39885"; g.fillRect(x + 3, 0, 2, 32); }
    const bt = new THREE.CanvasTexture(c); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; trunkM = new THREE.MeshLambertMaterial({ map: bt });
    nutM = new THREE.MeshLambertMaterial({ color: 0x6d7a2a }); nutM2 = new THREE.MeshLambertMaterial({ color: 0x8a6a2a }); };
  const frondGeo = (len, arch, droop) => { const k = len.toFixed(1) + "_" + arch.toFixed(2) + "_" + droop.toFixed(2); if (geos[k]) return geos[k];
    const geo = new THREE.PlaneGeometry(len, len * .42, 12, 2); geo.rotateX(-Math.PI / 2); geo.translate(len / 2, 0, 0); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = x / len, z = p.getZ(i); p.setY(i, arch * len * t - droop * len * t * t - Math.abs(z) * .45); }
    geo.computeVertexNormals(); return geos[k] = geo; };
  return (h = 8, seed = 1) => {
    mk(); const R = rng(seed * 97 + 13), g = new THREE.Group();
    const lean = .4 + R() * .9, la = R() * 6.28, top = new THREE.Vector3(Math.cos(la) * lean, h, Math.sin(la) * lean);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(top.x * .15, h * .35, top.z * .15), new THREE.Vector3(top.x * .55, h * .7, top.z * .55), top]);
    const tg = new THREE.TubeGeometry(curve, 10, .17, 8, false); const tm = new THREE.Mesh(tg, trunkM); tm.material.map.repeat.set(h * 2.2, 1); tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .32, .6, 8), trunkM); foot.position.y = .3; g.add(foot);
    const crown = new THREE.Group(); crown.position.copy(top); g.add(crown);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, .6, 8), new THREE.MeshLambertMaterial({ color: 0x6a7a3a })); cap.position.y = .1; crown.add(cap);
    const n = 13 + (R() * 3 | 0);
    for (let k = 0; k < n; k++) { const len = 3.2 + R() * 1.2, up = k % 3 === 0, arch = up ? .55 + R() * .2 : .3 + R() * .2, droop = up ? .5 : .75 + R() * .3;
      const f = new THREE.Mesh(frondGeo(len, arch, droop), frondM); f.customDepthMaterial = frondD; f.castShadow = true;
      f.rotation.order = "YZX"; f.rotation.y = k / n * Math.PI * 2 + R() * .3; f.rotation.z = (up ? .35 : -.05) + R() * .15; f.rotation.x = (R() - .5) * .4; crown.add(f); }
    for (let k = 0; k < 2 + (R() * 2 | 0); k++) { const f = new THREE.Mesh(frondGeo(2.8, .1, .3), dryM); f.customDepthMaterial = dryD; f.castShadow = true; f.rotation.order = "YZX"; f.rotation.y = R() * 6.28; f.rotation.z = -1.05 - R() * .3; f.position.y = -.15; crown.add(f); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + R(), nu = new THREE.Mesh(new THREE.SphereGeometry(.15, 7, 5), k % 3 ? nutM : nutM2); nu.scale.y = 1.15; nu.position.set(Math.cos(a) * .25, -.25 - R() * .2, Math.sin(a) * .25); crown.add(nu); }
    return g; };
})();

/* (v165, ledat: ảnh con lươn) Nguyễn Trọng Kỷ central medians: a run of short islands, one every 20 m (15 m island + 5 m gap), each a
   rounded-end kerb painted with red / white diagonal stripes around a trimmed grass hedge. Openings are left at the side streets, the office
   gate / customs stretch and the port gate approach, where traffic turns across. At the ends of each run a red-and-white pole carries the
   no-entry sign over the blue keep-right sign (arrow down to the right), facing the traffic that comes up to that end. */
const MEDIAN_OPEN = [[0, 25], [262, 292], [361, 418], [540, 1e9]];   // (v168, ledat) the island in front of the office ends ~6 m before the vehicle gate   // (v167, ledat) the run past street 1 now reaches the street-2 junction, just short of Quán cơm Ba Lành   // (v166, ledat) the run past customs now reaches almost to the office gate   // street 3, office gate + customs + street 1, street 2 to the port gate
function buildMedians() {
  const nt = SITE.ntk.slice(0, -1), L = lineLen(nt), HW = .7, KH = .24, LEN = 15, PITCH = 20;
  const cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const stripe = cv(64, 32, (c, w, h) => { c.fillStyle = "#ecebe4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8262b"; c.beginPath(); c.moveTo(0, h); c.lineTo(20, 0); c.lineTo(44, 0); c.lineTo(24, h); c.fill(); });
  stripe.wrapS = THREE.RepeatWrapping;
  const kerbM = new THREE.MeshLambertMaterial({ map: stripe }), soilM = new THREE.MeshLambertMaterial({ color: 0x5b4a3a });
  const hedgeT = cv(128, 64, (c, w, h) => { c.fillStyle = "#4f6e2c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const g = 70 + Math.random() * 70 | 0; c.fillStyle = `rgb(${g * .55 | 0},${g},${g * .35 | 0})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 3 + Math.random() * 4); } });
  hedgeT.wrapS = hedgeT.wrapT = THREE.RepeatWrapping;
  const hedgeM = new THREE.MeshLambertMaterial({ map: hedgeT });
  // stadium outline (local x across, z along), perimeter u in metres
  const ring = (len, r, seg = 8) => { const P = [], h = len / 2 - r;
    for (let i = 0; i <= seg; i++) { const a = -Math.PI / 2 + Math.PI * i / seg; P.push([Math.sin(a) * r, h + Math.cos(a) * r]); }   // far end (+z)
    for (let i = 0; i <= seg; i++) { const a = Math.PI / 2 + Math.PI * i / seg; P.push([Math.sin(a) * r, -h + Math.cos(a) * r]); }   // near end (-z)
    P.push(P[0]); return P; };
  // kerb: outer wall + striped top band, one geometry reused by every island
  const GC = {}, gk = (k, len, f) => GC[k + len] || (GC[k + len] = f(len));
  const kerbGeo = len => gk("k", len, LEN => { const O = ring(LEN, HW), I = ring(LEN, HW - .22), pos = [], uv = [], idx = []; let u = 0;
    for (let i = 0; i < O.length; i++) { if (i) u += Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]); const k = pos.length / 3, U = u / .55;
      pos.push(O[i][0], 0, O[i][1], O[i][0], KH, O[i][1], I[i][0], KH, I[i][1]); uv.push(U, 0, U, .75, U, 1);
      if (i) { const p = k - 3; idx.push(p, k, p + 1, k, k + 1, p + 1, p + 1, k + 1, p + 2, k + 1, k + 2, p + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; });
  const soilGeo = len => gk("s", len, LEN => { const I = ring(LEN, HW - .2), s = new THREE.Shape(I.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); g.translate(0, KH - .02, 0); return g; });
  const hedgeGeo = len => gk("h", len, LEN => { const I = ring(LEN - .35, HW - .3, 6), s = new THREE.Shape(I.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: .62, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 2, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, KH, 0);
    const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) * .7, p.getY(i) * 1.6);   // simple box-ish mapping
    return g; });
  const open = s => MEDIAN_OPEN.some(([a, b]) => s > a - 1 && s < b + 1);
  const runs = []; let cur = null;
  /* (v168) each run fills the stretch between two openings exactly: n islands of equal length (about 15 m) with 5 m gaps */
  const isl = []; for (let i = 0; i < MEDIAN_OPEN.length - 1; i++) { const s0 = MEDIAN_OPEN[i][1] + 3, e = Math.min(MEDIAN_OPEN[i + 1][0] - 3, L - 2), rl = e - s0; if (rl < 8) continue;
    const n = Math.max(1, Math.round((rl + 5) / PITCH)), len = Math.round((rl - 5 * (n - 1)) / n * 2) / 2; for (let k = 0; k < n; k++) isl.push([s0 + k * (len + 5), len, k === 0]); }
  for (const [s0, len, first] of isl) {
    const a = s0, b = s0 + len; if (first) cur = null;
    const p = pointAt(nt, (a + b) / 2), q0 = pointAt(nt, a), q1 = pointAt(nt, b), dx = q1.x - q0.x, dz = q1.z - q0.z, ry = Math.atan2(dx, -dz);
    const grp = new THREE.Group(); grp.position.copy(V3(p.x, .02, p.z)); grp.rotation.y = ry;
    const k = new THREE.Mesh(kerbGeo(len), kerbM); k.receiveShadow = true; grp.add(k);
    grp.add(new THREE.Mesh(soilGeo(len), soilM));
    const hd = new THREE.Mesh(hedgeGeo(len), hedgeM); hd.castShadow = true; hd.receiveShadow = true; grp.add(hd);
    scene.add(grp);
    if (!cur) { cur = { a, b }; runs.push(cur); } else cur.b = b;
  }
  // sign poles at both ends of each run
  const sgn = (bg, draw) => cv(128, 128, (c, w, h) => { c.fillStyle = "#e9e9e6"; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); draw(c); });
  const noEntry = new THREE.MeshLambertMaterial({ map: sgn("#c8262b", c => { c.fillStyle = "#f4f4f2"; c.fillRect(22, 54, 84, 20); }), transparent: true, alphaTest: .5 });
  const keepR = new THREE.MeshLambertMaterial({ map: sgn("#1f55c4", c => { c.strokeStyle = "#f4f4f2"; c.lineWidth = 13; c.beginPath(); c.moveTo(34, 30); c.lineTo(82, 80); c.stroke(); c.fillStyle = "#f4f4f2"; c.beginPath(); c.moveTo(98, 96); c.lineTo(60, 88); c.lineTo(90, 58); c.fill(); }), transparent: true, alphaTest: .5 });
  const poleT = cv(16, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#c8262b" : "#efefec"; c.fillRect(0, i * 8, w, 8); } });
  const poleM = new THREE.MeshLambertMaterial({ map: poleT }), backM = new THREE.MeshLambertMaterial({ color: 0x9da1a4 });
  const discG = new THREE.CircleGeometry(.42, 24), poleG = new THREE.CylinderGeometry(.045, .045, 3.0, 8);
  for (const r of runs) for (const [s, dir] of [[r.a + .45, 1], [r.b - .45, -1]]) {
    const p = pointAt(nt, s), g = new THREE.Group(); g.position.copy(V3(p.x, 0, p.z)); g.rotation.y = Math.atan2(-p.dx * dir, p.dz * dir);   // sign face toward the oncoming traffic of that end
    const pole = new THREE.Mesh(poleG, poleM); pole.position.y = 1.5; pole.castShadow = true; g.add(pole);
    for (const [m, y] of [[noEntry, 3.35], [keepR, 2.45]]) { const f = new THREE.Mesh(discG, m); f.position.set(0, y, .06); g.add(f); const bk = new THREE.Mesh(discG, backM); bk.position.set(0, y, .05); bk.rotation.y = Math.PI; g.add(bk); }
    scene.add(g);
  }
  window.MEDIAN_RUNS = runs;
}
