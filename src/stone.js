/* ================= (v130) ĐÁ XÂY DỰNG: đống đá 1x2, 3x4, đá đen, cát và đá chở trên thùng xe (ledat) =================
   Gravel textures are drawn stone by stone (angular chips with a lit top-left edge and a shadow on the bottom-right),
   tiled in world metres so the grain keeps its real size. Heaps are a polar mesh with an angle-of-repose profile, a
   lumpy plateau of truck-dumped mounds, run-off gullies on the slopes, a loader-cut face, a dirty toe and spilled chips.
   Truck loads are crowned heaps that rise 0.5-0.8 m above the tub rim so they read as stone from the road. */
const STONE = (() => {
  const KIND = {
    "12":   { tile: 1.4, bg: [96, 100, 104], base: [150, 154, 158], v: 34, s: [3, 7], n: 5600, tint: [1, 1.01, 1.04] },     // đá 1x2: xám xanh, hạt nhỏ
    "34":   { tile: 1.8, bg: [84, 86, 88], base: [146, 147, 146], v: 40, s: [7, 15], n: 1500, tint: [1.02, 1.01, 1] },      // đá 3x4: hạt to, nhiều bóng
    "dark": { tile: 1.4, bg: [52, 52, 52], base: [100, 100, 98], v: 28, s: [3, 8], n: 5200, tint: [1, 1, 1] },              // đá đen / đá mi bụi
    "chip": { tile: 1.1, bg: [118, 86, 48], base: [200, 164, 108], v: 26, s: [2.5, 6.5], n: 5600, tint: [1, 1, 1] },          // dăm gỗ (keo, bạch đàn)
    "sand": { tile: 1.0, bg: [176, 146, 104], base: [206, 178, 134], v: 18, s: [1, 2.2], n: 9000, tint: [1, 1, 1], sand: true }
  };
  const texC = {}, matC = {}, meanC = {};
  const texMean = kind => { tex(kind); return meanC[kind]; };
  const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  function tex(kind) {
    if (texC[kind]) return texC[kind];
    const K = KIND[kind], S = 512, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), R = rng(97 + kind.length * 31);
    g.fillStyle = `rgb(${K.bg})`; g.fillRect(0, 0, S, S);
    const chip = (x, y, r, col, hi, lo) => {   // one angular chip, drawn with wrap-around copies so the tile repeats seamlessly
      const n = 5 + (R() * 3 | 0), pts = []; const a0 = R() * 6.28, el = .6 + R() * .5;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + (R() - .5) * .5, rr = r * (.7 + R() * .45); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * el]); }
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        const X = x + ox, Y = y + oy; if (X < -r * 2 || X > S + r * 2 || Y < -r * 2 || Y > S + r * 2) continue;
        const path = (dx, dy) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(X + px + dx, Y + py + dy) : g.moveTo(X + px + dx, Y + py + dy)); g.closePath(); };
        if (!K.sand) { path(r * .22, r * .26); g.fillStyle = "rgba(20,20,22,.55)"; g.fill(); }   // cast shadow into the gaps
        path(0, 0); g.fillStyle = col; g.fill();
        if (r > 2.5) { // lit facet (top-left) and dark facet (bottom-right)
          g.save(); path(0, 0); g.clip();
          g.fillStyle = hi; g.beginPath(); g.moveTo(X - r, Y - r); g.lineTo(X + r * (.2 + R() * .5), Y - r); g.lineTo(X - r, Y + r * (.1 + R() * .4)); g.fill();
          g.fillStyle = lo; g.beginPath(); g.moveTo(X + r, Y + r); g.lineTo(X - r * (.1 + R() * .4), Y + r); g.lineTo(X + r, Y - r * (.1 + R() * .4)); g.fill();
          g.restore();
        }
      }
    };
    for (let i = 0; i < K.n; i++) {
      const v = (R() - .5) * K.v * 2, w = R() < .07 ? 26 : 0, rr = K.s[0] + Math.pow(R(), 1.6) * (K.s[1] - K.s[0]);
      const cc = K.base.map((b, j) => Math.max(0, Math.min(255, b + v + w + (kind === "12" && j === 2 ? 4 : 0) + (R() < .05 && !K.sand ? (j === 0 ? 14 : j === 1 ? 6 : -4) : 0))) | 0);   // a few rust-tinted chips
      chip(R() * S, R() * S, rr, `rgb(${cc})`, "rgba(255,255,255,.22)", "rgba(0,0,0,.28)");
    }
    if (K.sand) for (let i = 0; i < 2200; i++) { g.fillStyle = R() < .5 ? "rgba(255,240,210,.35)" : "rgba(90,70,40,.25)"; g.fillRect(R() * S, R() * S, 1, 1); }
    { const d = g.getImageData(0, 0, S, S).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 64) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; } const n = d.length / 64; meanC[kind] = m.map(v => v / n / 255); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; texC[kind] = t; return t;
  }
  const mat = kind => matC[kind] || (matC[kind] = new THREE.MeshLambertMaterial({ map: tex(kind), vertexColors: true }));
  const flatMat = kind => matC["f" + kind] || (matC["f" + kind] = new THREE.MeshLambertMaterial({ map: tex(kind), color: kind === "sand" ? 0xffffff : 0xe6e6e6 }));
  // which material a pile colour means
  function kindOf(color, i = 0) {
    const c = new THREE.Color(color), r = c.r, gg = c.g, b = c.b, l = (r + gg + b) / 3;
    if (r - b > .12) return "sand"; if (l < .46) return "dark"; return i % 2 ? "34" : "12";
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* heap(r, h, sx, kind, seed, color) -> Mesh, base on y=0, centred on 0,0 (x stretched by sx).
     Slopes stand at the angle of repose (~36 deg); a wide pile therefore gets a dozed plateau covered with the small cones
     left by each truck tip. Rills run down the slopes, a loader has cut one face back, the crest is rounded. */
  function heap(r, h, sx = 1, kind = "12", seed = 1, color) {
    const R = rng(seed * 7919 + 13), K = KIND[kind], NR = 30, NS = 112, pos = [], col = [], uv = [], idx = [];
    const ph = [R() * 6.3, R() * 6.3, R() * 6.3, R() * 6.3, R() * 6.3];
    const run = h / Math.tan((kind === "sand" ? 32 : 37) * Math.PI / 180), crest = Math.max(.08, 1 - run / r);
    const mounds = []; const nm = Math.round(Math.min(40, 2 + Math.pow(crest * r, 2) / 18));   // truck-tip cones on the plateau (metres)
    for (let k = 0; k < nm; k++) { const a = R() * 6.3, d = Math.sqrt(R()) * crest * r * .92; mounds.push([Math.cos(a) * d, Math.sin(a) * d, 2.2 + R() * 1.8, .6 + R() * 1.1]); }
    const cutA = R() * 6.3, cutW = .22 + R() * .12, cutD = Math.min(.14, 3.5 / r);
    const tc = new THREE.Color(color || 0x9a9a98), tm = texMean(kind), tf = [tc.r / tm[0] * K.tint[0], tc.g / tm[1] * K.tint[1], tc.b / tm[2] * K.tint[2]];
    const rad = a => 1 + .05 * Math.sin(3 * a + ph[0]) + .03 * Math.sin(7 * a + ph[1]) + .018 * Math.sin(13 * a + ph[2]) + .008 * Math.sin(29 * a + ph[3]);
    const cut = a => { const d = Math.atan2(Math.sin(a - cutA), Math.cos(a - cutA)); return smooth(cutW, cutW * .4, Math.abs(d)); };
    const rill = Math.max(8, Math.round(2 * Math.PI * r / 2.6)), ra = Math.min(.2, h * .015);
    const prof = rho => {   // straight repose slope, rounded crest, slightly concave toe
      if (rho <= crest) return 1;
      const t = (1 - rho) / (1 - crest), k = .07;
      const lin = (t <= 1 - 2 * k ? t : 1 - k - (1 - t) * (1 - t) / (4 * k)) / (1 - k);
      return Math.min(1, Math.max(0, lin)) * (1 - .05 * Math.sin(Math.PI * t));
    };
    for (let i = 0; i <= NR + 1; i++) {
      for (let j = 0; j < NS; j++) {
        if (i === 0 && j > 0) break;
        const a = j / NS * Math.PI * 2, skirt = i === NR + 1;
        // rings: half of them on the slope so the slope and crest are well resolved
        const rho = skirt ? 1.02 : i <= NR / 2 ? (i / (NR / 2)) * crest : crest + (i - NR / 2) / (NR / 2) * (1 - crest);
        const c = cut(a), rr = rad(a) * (1 - cutD * c * smooth(crest * .6, 1, rho));
        let x = Math.cos(a) * rho * r * rr, z = Math.sin(a) * rho * r * rr;
        let y = skirt ? -.12 : h * prof(rho);
        if (!skirt && i < NR) {
          const top = smooth(crest + .04, crest - .04, rho);
          let mh = 0; for (const [mx, mz, mr, ma] of mounds) { const d = Math.hypot(x - mx, z - mz); if (d < mr) mh = Math.max(mh, ma * Math.pow(1 - d / mr, 1.15)); }
          y += mh * top;
          const sl = smooth(crest, crest + .08, rho) * smooth(1, .9, rho);
          y += sl * ra * (Math.sin(a * rill + ph[4] + rho * 2) + .55 * Math.sin(a * rill * 2.3 + ph[1]) + .35 * Math.sin(a * rill * 3.7 + rho * 5)) * (1 - c * .7);   // rills
          y += top * .12 * Math.sin(x * .9 + ph[2]) * Math.sin(z * .7 + ph[3]);                                                  // dozer ruts
          y += (R() - .5) * .07;
        }
        if (i === NR) y = .03;
        x *= sx; pos.push(x, y, z);
        uv.push(x / K.tile, z / K.tile);
        // colour: shadowed toe, damp foot ring, bleached crest, broad patches of fresher/older stone
        let s = .8 + .14 * smooth(0, .6, y / h) + .08 * Math.sin(x * .13 + ph[0]) * Math.sin(z * .11 + ph[2]) + .05 * Math.sin(x * .6 + z * .4) + (R() - .5) * .04;
        if (rho > .9 && !skirt && kind !== "sand") s *= .9;
        if (c > .3 && rho > crest) s *= 1.06;   // freshly cut face is cleaner
        col.push(tf[0] * s, tf[1] * s, tf[2] * s);
      }
    }
    const at = (i, j) => i === 0 ? 0 : 1 + (i - 1) * NS + ((j % NS) + NS) % NS;
    for (let j = 0; j < NS; j++) idx.push(0, at(1, j + 1), at(1, j));
    for (let i = 1; i <= NR; i++) for (let j = 0; j < NS; j++) { const a = at(i, j), b = at(i, j + 1), c2 = at(i + 1, j), d = at(i + 1, j + 1); idx.push(a, b, c2, b, d, c2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(kind)); m.castShadow = m.receiveShadow = true;
    return m;
  }

  /* spilled chips around a heap foot (one InstancedMesh, flat-shaded) */
  const chipGeo = new THREE.IcosahedronGeometry(1, 0);
  function spill(r, sx, kind, seed, color, n) {
    const R = rng(seed * 4513 + 5), K = KIND[kind];
    const m = new THREE.InstancedMesh(chipGeo, new THREE.MeshLambertMaterial({ color: new THREE.Color(color || 0x8f8f8d).multiplyScalar(kind === "sand" ? .95 : .9) }), n);
    const o = new THREE.Object3D(), big = kind === "34" ? 1.6 : kind === "sand" ? .6 : 1;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.3, d = r * (.985 + Math.pow(R(), 3) * .12), s = (.025 + R() * .045) * big;
      o.position.set(Math.cos(a) * d * sx, s * .4, Math.sin(a) * d); o.rotation.set(R() * 6, R() * 6, R() * 6); o.scale.set(s * (1 + R() * .6), s * .7, s);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.receiveShadow = true; return m;
  }

  /* pile(x, z, r, h, sx, color, kind, seed) -> Group placed in the scene (site coords) */
  function pile(x, z, r, h, sx, color, kind, seed) {
    kind = kind || kindOf(color, seed); const g = new THREE.Group();
    const m = heap(r, h, sx, kind, seed, color); g.add(m);
    g.add(spill(r, sx, kind, seed, color, Math.min(900, 80 + r * 18 | 0)));
    g.position.copy(V3(x, 0, z)); return g;
  }

  /* load(w, l, depth, crown, kind, seed) -> Mesh: crowned load filling a tub w x l (centred, x across, z along), floor at y=0,
     the edges sit at the rim (y=depth), the heaps rise `crown` above it. Scale .y to show a part-filled tub. */
  function load(w, l, depth, crown, kind = "12", seed = 1, color) {
    const R = rng(seed * 331 + 7), K = KIND[kind], NX = 12, NZ = Math.max(16, l * 4 | 0), pos = [], col = [], uv = [], idx = [];
    const humps = []; const nh = Math.max(2, Math.round(l / 2.3)); for (let k = 0; k < nh; k++) humps.push([(R() - .5) * w * .25, -l / 2 + (k + .5) / nh * l + (R() - .5) * .5, .55 + R() * .35, .8 + R() * .4]);
    const tc = new THREE.Color(color || 0x9a9a98), tm = texMean(kind), tf = [tc.r / tm[0], tc.g / tm[1], tc.b / tm[2]];
    const top = (u, v) => {   // u,v in metres
      const eu = smooth(w / 2, w / 2 - .55, Math.abs(u)), ev = smooth(l / 2, l / 2 - .7, Math.abs(v));
      let hh = 0; for (const [hu, hv, hr, ha] of humps) { const d2 = ((u - hu) / (w * .42)) ** 2 + ((v - hv) / (hr * 1.9)) ** 2; hh = Math.max(hh, ha * Math.max(0, 1 - d2)); }
      return depth + .04 + crown * eu * ev * (.45 + .55 * hh) + (R() - .5) * .05;
    };
    // top grid + side skirts down to the floor
    for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NX; j++) {
      const u = -w / 2 + j / NX * w, v = -l / 2 + i / NZ * l, y = top(u, v);
      pos.push(u, y, v); uv.push(u / K.tile, v / K.tile);
      const s = .82 + .2 * smooth(depth, depth + crown, y) + (R() - .5) * .06; col.push(tf[0] * s, tf[1] * s, tf[2] * s);
    }
    const at = (i, j) => i * (NX + 1) + j;
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) { const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
    const base = pos.length / 3, ring = [];
    for (let j = 0; j <= NX; j++) ring.push(at(0, j)); for (let i = 1; i <= NZ; i++) ring.push(at(i, NX)); for (let j = NX - 1; j >= 0; j--) ring.push(at(NZ, j)); for (let i = NZ - 1; i >= 1; i--) ring.push(at(i, 0));
    ring.forEach((k, n) => { pos.push(pos[k * 3], 0, pos[k * 3 + 2]); uv.push(uv[k * 2], uv[k * 2 + 1] + .5); col.push(tf[0] * .7, tf[1] * .7, tf[2] * .7); });
    for (let n = 0; n < ring.length; n++) { const a = ring[n], b = ring[(n + 1) % ring.length], c = base + n, d = base + (n + 1) % ring.length; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(kind)); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  /* a few chips lying on the tub top rails / tailgate (shows it is stone even from below) */
  function rimChips(w, l, y, kind, seed, n = 40, color) {
    const R = rng(seed * 17 + 3), m = new THREE.InstancedMesh(chipGeo, new THREE.MeshLambertMaterial({ color: new THREE.Color(color || 0x8f8f8d) }), n), o = new THREE.Object3D(), big = kind === "34" ? 1.5 : 1;
    for (let i = 0; i < n; i++) { const side = R() < .8 ? (R() < .5 ? -1 : 1) : 0; const s = (.02 + R() * .035) * big;
      if (side) o.position.set(side * (w / 2 + .02), y + s * .5, (R() - .5) * l); else o.position.set((R() - .5) * w, y + s * .5, l / 2 + .02);
      o.rotation.set(R() * 6, R() * 6, R() * 6); o.scale.set(s, s * .7, s * 1.2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    return m;
  }
  return { KIND, tex, mat, flatMat, kindOf, heap, spill, pile, load, rimChips };
})();
