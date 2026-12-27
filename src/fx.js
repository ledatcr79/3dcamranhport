/* =====================================================================
   Âm thanh (tổng hợp bằng Web Audio, không cần tải file) và hiệu ứng
   ===================================================================== */
const SND = { ctx: null, on: true, master: null, noise: null, engCar: null, engTruck: null, sea: null, lastGull: 0, lastShip: -30 };
try { SND.on = localStorage.getItem("ccr3d-sound") !== "off"; } catch (e) {}
/* (v259) when the detailed .glb models (37 MB) may load: never while the port is being built; on the welcome screen only on a computer, once the
   start-point list is open; in the tour when the camera is near (nearer on phones). One start every 0.3 s, so they do not all arrive together. */
let GLB_READY = false, glbLast = 0;
function glbNear(d, far) {
  if (!GLB_READY) return false;
  if (mode === "intro") { if (isTouch || $("stepLoc").hidden) return false; } else if (!(d < (isTouch ? far * .6 : far))) return false;
  const now = performance.now(); if (now - glbLast < 300) return false;
  glbLast = now; return true;
}
function audioInit() {
  if (SND.ctx) { if (SND.ctx.state === "suspended") SND.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { SND.ctx = new AC(); } catch (e) { return; }
  const c = SND.ctx;
  SND.master = c.createGain(); SND.master.gain.value = SND.on ? .7 : 0; SND.master.connect(c.destination);
  const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  SND.noise = buf;
  // sea and wind: looped noise through filters, slow swell
  const sea = c.createBufferSource(); sea.buffer = buf; sea.loop = true;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
  const g = c.createGain(); g.gain.value = .0;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = .02; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  sea.connect(lp); lp.connect(g); g.connect(SND.master); sea.start();
  SND.sea = g;
  // engines: a petrol car and a diesel truck, gain/pitch driven every frame
  const engine = (type, f, cut) => {
    const o = c.createOscillator(), o2 = c.createOscillator(), f1 = c.createBiquadFilter(), eg = c.createGain();
    o.type = type; o2.type = "square"; o.frequency.value = f; o2.frequency.value = f / 2; f1.type = "lowpass"; f1.frequency.value = cut; eg.gain.value = 0;
    const g2 = c.createGain(); g2.gain.value = .35; o2.connect(g2); g2.connect(f1);
    o.connect(f1); f1.connect(eg); eg.connect(SND.master); o.start(); o2.start();
    return { o, o2, g: eg, f1 };
  };
  // distant jet: low rumbling noise, level set by the aircraft's distance
  const jet = c.createBufferSource(); jet.buffer = buf; jet.loop = true; jet.playbackRate.value = .6;
  const jl = c.createBiquadFilter(); jl.type = "lowpass"; jl.frequency.value = 520; const jg = c.createGain(); jg.gain.value = 0;
  jet.connect(jl); jl.connect(jg); jg.connect(SND.master); jet.start(); SND.jet = jg;
  SND.engCar = engine("sawtooth", 48, 380);
  SND.engTruck = engine("sawtooth", 34, 260);
}
function setSound(on) {
  SND.on = on; try { localStorage.setItem("ccr3d-sound", on ? "on" : "off"); } catch (e) {}
  if (SND.master) SND.master.gain.setTargetAtTime(on ? .7 : 0, SND.ctx.currentTime, .05);
  const b = document.getElementById("btnSound"); if (b) b.setAttribute("aria-pressed", on);
}
const sfx = {
  ok() { return SND.ctx && SND.on && SND.ctx.state === "running"; },
  tone(freq, dur, type = "sine", vol = .2, slide) {
    if (!this.ok()) return; const c = SND.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(SND.master); o.start(t); o.stop(t + dur + .05);
  },
  noise(dur, freq, q = 1, vol = .2, type = "bandpass") {
    if (!this.ok()) return; const c = SND.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = SND.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(SND.master); s.start(t, Math.random() * 1.5); s.stop(t + dur + .02);
  },
  step(run) { this.noise(.07, run ? 1400 : 1100, 1.4, run ? .07 : .05); },
  click() { this.tone(1500, .05, "triangle", .06); },
  door() { this.noise(.16, 160, .8, .35, "lowpass"); this.tone(90, .18, "sine", .25); },
  horn(kind = "car") {
    if (kind === "car") { this.tone(415, .32, "square", .06); this.tone(523, .32, "square", .05); }
    else { this.tone(196, .7, "sawtooth", .07); this.tone(247, .7, "sawtooth", .06); }
  },
  ding() { this.tone(1318, .5, "sine", .07); setTimeout(() => this.tone(1760, .6, "sine", .05), 140); },
  beep() { this.tone(880, .12, "square", .04); setTimeout(() => this.tone(880, .12, "square", .04), 220); },
  gull() { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) setTimeout(() => this.tone(2100 + Math.random() * 300, .22, "sine", .045, 1150), i * 260); },
  shipHorn() { this.tone(98, 2.4, "sawtooth", .08); this.tone(147, 2.4, "sawtooth", .05); }
};
/* per-frame sound mix: sea swell near the water, engine notes, gulls and a ship's horn near the wharf */
function updateSound(t) {
  if (!SND.ctx || !SND.on) return;
  const c = SND.ctx, nearSea = clamp((-player.z - 650) / 250, 0, 1), base = mode === "intro" ? .02 : .025;
  SND.sea.gain.setTargetAtTime(base + nearSea * .06, c.currentTime, .5);
  const cs = car.ride ? Math.abs(car.v || 0) : 0, bk = tourMode === "bike" && mode === "play", ps = bk ? player.speed || 0 : 0;   // car ride, or the group's motorbikes
  SND.engCar.g.gain.setTargetAtTime(car.ride ? .05 + cs * .004 : bk ? .035 + ps * .003 : 0, c.currentTime, .15);
  const ef = car.ride ? 48 + cs * 5 : bk ? 62 + ps * 9 : 48;
  SND.engCar.o.frequency.setTargetAtTime(ef, c.currentTime, .2); SND.engCar.o2.frequency.setTargetAtTime(ef / 2, c.currentTime, .2);
  let near = 1e9, tv = 0; for (const v of vehicles) if (v.truck) { const d = Math.hypot(v.x - player.x, v.z - player.z); if (d < near) { near = d; tv = v.v || 0; } }
  SND.engTruck.g.gain.setTargetAtTime(mode === "play" || mode === "ride" ? .09 / (1 + near / 12) : 0, c.currentTime, .3);
  SND.engTruck.o.frequency.setTargetAtTime(30 + tv * 3, c.currentTime, .3);
  if (nearSea > .2 && t - SND.lastGull > 7 + Math.random() * 10) { SND.lastGull = t; sfx.gull(); }
  if (player.z < -820 && t - SND.lastShip > 55) { SND.lastShip = t; sfx.shipHorn(); }
  const pd = PLANE.on ? Math.hypot(PLANE.x - player.x, PLANE.y, PLANE.z - player.z) : 1e9;
  SND.jet.gain.setTargetAtTime(.07 * Math.pow(clamp(1 - pd / 2600, 0, 1), 2), c.currentTime, .4);
}

/* ---------- particles: exhaust, dust, funnel smoke ---------- */
const PUFFS = [];
let puffTex = null;
function puff(x, y, z, color, size, life, vx = 0, vy = 1, vz = 0, op = .5) {
  if (!puffTex) puffTex = alphaTex(64, 64, (x, y) => Math.max(0, 1 - Math.hypot(x - 32, y - 32) / 32));   // (v206) no canvas (phone colour noise)
  let p = PUFFS.find(q => !q.alive);
  if (!p) { if (PUFFS.length > 160) return; p = { s: new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })) }; scene.add(p.s); PUFFS.push(p); }
  Object.assign(p, { alive: true, age: 0, life, size, vx, vy, vz, op }); p.s.material.color.set(color); p.s.position.copy(V3(x, y, z)); p.s.visible = true;
}
function updatePuffs(dt) {
  for (const p of PUFFS) {
    if (!p.alive) continue; p.age += dt; const k = p.age / p.life;
    if (k >= 1) { p.alive = false; p.s.visible = false; continue; }
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z -= p.vz * dt;
    const sc = p.size * (.5 + k * 1.6); p.s.scale.set(sc, sc, 1); p.s.material.opacity = p.op * (1 - k);
  }
}

/* ---------- (v169) bird model shared by the gulls and the flocks: tapered body, head with beak, fanned or forked tail, and two-part wings
   (inner wing from the shoulder, outer wing hinged at the wrist with dark tips) so the wing bends through each beat. Front = -z. ---------- */
const BIRD_G = (() => {
  const flat = pts => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; };
  return {
    body: (() => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(.085, .075, .3); return g; })(),
    head: new THREE.SphereGeometry(.062, 10, 8),
    beak: (() => { const g = new THREE.ConeGeometry(.02, .1, 6); g.rotateX(-Math.PI / 2); return g; })(),
    inner: flat([[0, .1], [.2, .095], [.36, .07], [.36, -.1], [.18, -.13], [0, -.15]]),
    outer: flat([[0, .07], [.2, .045], [.4, -.02], [.46, -.07], [.32, -.1], [0, -.1]]),
    tip: flat([[.27, .025], [.4, -.02], [.46, -.07], [.32, -.1], [.25, -.1]]),
    fan: flat([[-.06, -.22], [.06, -.22], [.1, -.4], [0, -.43], [-.1, -.4]]),
    fork: flat([[-.05, -.22], [.05, -.22], [.12, -.5], [.02, -.34], [-.02, -.34], [-.12, -.5]])
  };
})();
const BIRD_KINDS = {
  gull: { body: 0xf6f6f3, wing: 0xc9ced3, tip: 0x26292c, beak: 0xf0b429, tail: "fan" },
  dark: { body: 0x3a3e44, wing: 0x2c3035, tip: 0x17191c, beak: 0x2a2a2a, tail: "fork" },
  white: { body: 0xf4f4f0, wing: 0xeef0ee, tip: 0x9aa0a6, beak: 0xe0a030, tail: "fan" }
};
const birdMats = {};
function birdModel(kind, size) {
  const K = BIRD_KINDS[kind], M = c => birdMats[c] || (birdMats[c] = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
  const g = new THREE.Group(), G = BIRD_G;
  g.add(new THREE.Mesh(G.body, M(K.body)));
  const hd = new THREE.Mesh(G.head, M(K.body)); hd.position.set(0, .035, -.3); g.add(hd);
  const bk = new THREE.Mesh(G.beak, M(K.beak)); bk.position.set(0, .025, -.39); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.012, 4, 3), M(0x111111)); e.position.set(s * .045, .05, -.33); g.add(e); }
  const tl = new THREE.Mesh(K.tail === "fork" ? G.fork : G.fan, M(K.body)); tl.rotation.y = Math.PI; tl.position.set(0, .005, 0); g.add(tl);
  const wings = [];
  for (const s of [-1, 1]) {
    const side = new THREE.Group(); side.scale.x = s; side.position.set(0, .03, -.05); g.add(side);
    const iw = new THREE.Group(); iw.position.x = .05; side.add(iw); iw.add(new THREE.Mesh(G.inner, M(K.wing)));
    const ow = new THREE.Group(); ow.position.x = .36; iw.add(ow); ow.add(new THREE.Mesh(G.outer, M(K.wing)));
    const tp = new THREE.Mesh(G.tip, M(K.tip)); tp.position.y = .003; ow.add(tp);
    wings.push({ iw, ow });
  }
  g.scale.setScalar(size); scene.add(g);
  // a: wing beat phase driver; glide: 0..1 how much it is gliding (wings held out, slight dihedral)
  const pose = (ph, glide) => { const up = Math.sin(ph), lag = Math.sin(ph - .9);
    const ai = (1 - glide) * up * .75 + glide * .08, ao = (1 - glide) * lag * .55 - glide * .05;
    for (const w of wings) { w.iw.rotation.z = ai; w.ow.rotation.z = ao; }
    g.children[0].position.y = -(1 - glide) * up * .03; };
  return { g, pose };
}

/* ---------- seagulls over the wharf and the shore: circling, banking into the turn, flapping then gliding ---------- */
function buildBirds() {
  const R = rng(33);
  for (let i = 0; i < 11; i++) {
    const B = birdModel("gull", 1.35 + R() * .3), g = B.g;
    const c = i < 7 ? [-40 + (R() - .5) * 120, -930 + (R() - .5) * 60] : [P(560, 1000)[0] + R() * 60, P(560, 1000)[1]];
    const b = { c, r: 25 + R() * 60, h: 16 + R() * 22, w: (.08 + R() * .1) * (R() < .5 ? 1 : -1), ph: R() * 6.3, fl: 6 + R() * 2.5, gl: 0 };
    anim.push((t, dt) => {
      const a = b.ph + t * b.w, x = b.c[0] + Math.cos(a) * b.r, z = b.c[1] + Math.sin(a) * b.r, y = b.h + Math.sin(t * .7 + b.ph) * 3;
      g.position.copy(V3(x, y, z));
      const hd = Math.atan2(-Math.sin(a) * b.w, Math.cos(a) * b.w), bank = Math.sign(b.w) * Math.min(.5, Math.abs(b.w) * b.r * .07);
      g.rotation.set(Math.cos(t * .7 + b.ph) * .08, -hd, bank, "YXZ");
      const want = Math.sin(t * .35 + b.ph) > .1 ? 1 : 0; b.gl += (want - b.gl) * Math.min(1, (dt || .016) * 1.5);
      B.pose(t * b.fl + b.ph, b.gl);
    });
  }
}

/* ---------- small birds: flocks in a loose V crossing the sky now and then ---------- */
function makeBird(kind, size) { return birdModel(kind, size); }
function buildFlocks() {
  [["dark", 11, 1.1], ["white", 7, 1.45]].forEach(([kind, n, size], fi) => {
    const birds = []; for (let i = 0; i < n; i++) birds.push(Object.assign(makeBird(kind, size * (.9 + ((i * 37) % 10) / 50)), { jx: Math.random() * 6.3, jy: Math.random() * 6.3, fr: 8 + Math.random() * 2.5 }));
    const F = { on: false, wait: 8 + fi * 14, x: 0, z: 0, y: 40, hx: 1, hz: 0, sp: 11, left: 0 };
    birds.forEach(b => b.g.visible = false);
    anim.push((t, dt) => {
      if (mode === "intro") return;
      if (!F.on) {
        F.wait -= dt; if (F.wait > 0) return;
        const a = Math.random() * Math.PI * 2, side = (Math.random() - .5) * 120;   // fly a line passing near the player
        F.hx = Math.sin(a); F.hz = Math.cos(a); F.x = player.x - F.hx * 260 + F.hz * side; F.z = player.z - F.hz * 260 - F.hx * side;
        F.y = 30 + Math.random() * 35; F.sp = 10 + Math.random() * 4; F.left = 560; F.on = true; birds.forEach(b => b.g.visible = true);
      }
      const st = F.sp * dt; F.x += F.hx * st; F.z += F.hz * st; F.left -= st;
      const h = Math.atan2(F.hx, F.hz), rx = Math.cos(h), rz = -Math.sin(h);
      birds.forEach((b, i) => {
        const row = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? 1 : -1);
        const ox = Math.sin(t * .5 + b.jx) * .8, oz = Math.cos(t * .4 + b.jy) * .6;   // each bird drifts a little in its slot
        const x = F.x - F.hx * (row * 2.8 + oz) + rx * (side * row * 2.5 + ox), z = F.z - F.hz * (row * 2.8 + oz) + rz * (side * row * 2.5 + ox), y = F.y + Math.sin(t * 1.3 + i) * .6 - row * .25;
        b.g.position.copy(V3(x, y, z)); b.g.rotation.set(Math.sin(t * 1.3 + i) * .06, -h, Math.sin(t * .5 + b.jx) * .12, "YXZ");
        const gl = Math.sin(t * .6 + i * .3) > .45 ? 1 : 0; b.gl = (b.gl || 0) + (gl - (b.gl || 0)) * Math.min(1, dt * 2);
        b.pose(t * b.fr + i * .7, b.gl);
      });
      if (F.left <= 0) { F.on = false; F.wait = 18 + Math.random() * 30; birds.forEach(b => b.g.visible = false); }
    });
  });
}

/* ---------- an airliner passing over now and then (on approach to Cam Ranh airport) ---------- */
const PLANE = { on: false, x: 0, y: 0, z: 0 };
function buildPlane() {
  const g = new THREE.Group(), m = (c) => new THREE.MeshLambertMaterial({ color: c });
  const white = m(0xf3f4f2), blue = m(0x1f4f8a), grey = m(0xaab2b8);
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 36, 14), white); fus.rotation.x = Math.PI / 2; g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2, 14, 10), white); nose.scale.set(1, 1, 2.2); nose.position.z = -18; g.add(nose);
  const tailc = new THREE.Mesh(new THREE.ConeGeometry(2, 8, 14), white); tailc.rotation.x = Math.PI / 2; tailc.position.z = 22; g.add(tailc);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(36, .45, 5.5), grey); wing.position.set(0, -.8, 1); g.add(wing);
  const stab = new THREE.Mesh(new THREE.BoxGeometry(12, .35, 3.2), grey); stab.position.set(0, .6, 22); g.add(stab);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.45, 7, 4.5), blue); fin.position.set(0, 4.2, 22.5); g.add(fin);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.03, 2.03, 30, 14, 1, true, Math.PI * .6, Math.PI * .8), blue); stripe.rotation.x = Math.PI / 2; g.add(stripe);
  for (const sx of [-6.5, 6.5]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 4, 10), grey); e.rotation.x = Math.PI / 2; e.position.set(sx, -1.9, -.5); g.add(e); }
  const lamp = (c, x, z) => { const l = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), new THREE.MeshBasicMaterial({ color: c })); l.position.set(x, -.6, z); g.add(l); return l; };
  lamp(0xff2b2b, -18, 1); lamp(0x2bff5a, 18, 1); const strobe = lamp(0xffffff, 0, 24);
  g.scale.setScalar(1.5); g.visible = false; scene.add(g);
  let wait = 25, len = 0, d = 0, hx = 0, hz = 1, sx = 0, sz = 0, y0 = 0, y1 = 0;
  anim.push((t, dt) => {
    if (!PLANE.on) {
      wait -= dt; if (wait > 0 || mode === "intro") return;
      const a = (35 + (Math.random() - .5) * 40) * Math.PI / 180, off = (Math.random() < .5 ? -1 : 1) * (350 + Math.random() * 700);  // heading NE towards the airport
      hx = Math.sin(a); hz = Math.cos(a); len = 7000; d = 0;
      sx = player.x - hx * 3500 + hz * off; sz = player.z - hz * 3500 - hx * off; y0 = 780 + Math.random() * 200; y1 = y0 - 320;
      PLANE.on = true; g.visible = true; g.rotation.set(0, -Math.atan2(hx, hz), 0);
    }
    d += 82 * dt; const k = d / len;
    PLANE.x = sx + hx * d; PLANE.z = sz + hz * d; PLANE.y = y0 + (y1 - y0) * k;
    g.position.copy(V3(PLANE.x, PLANE.y, PLANE.z)); g.rotation.x = .03;
    strobe.visible = (t % 1.2) < .08;
    if (d >= len) { PLANE.on = false; g.visible = false; wait = 60 + Math.random() * 70; }
  });
}

/* Logo chuẩn Cảng Cam Ranh (file "Logo CCR PNG" anh gửi 27/11/2026), vẽ vector lên canvas.
   cx, cy = tâm hình elip; w = chiều rộng elip (px). member = thêm dòng "Member of VIMC" bên dưới. */
function drawCRLogo(g, cx, cy, w, member) {
  const N = "#30318f", RD = "#ec1c24", s = w / 1144;
  g.save(); g.translate(cx - 1000 * s, cy - 640 * s); g.scale(s, s); g.lineJoin = "miter";
  const ell = () => { g.beginPath(); g.ellipse(1000, 640, 564, 364, 0, 0, Math.PI * 2); };
  ell(); g.fillStyle = "#ffffff"; g.fill();
  g.save(); ell(); g.clip();
  g.fillStyle = "#fff200"; g.fillRect(480, 810, 700, 38);
  g.fillStyle = N;
  g.beginPath(); g.moveTo(380, 640); g.lineTo(1000, 640); g.bezierCurveTo(860, 570, 790, 470, 840, 420); g.bezierCurveTo(880, 370, 960, 320, 1048, 285); g.lineTo(1048, 200); g.lineTo(380, 200); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(1000, 640); g.bezierCurveTo(1140, 710, 1200, 790, 1150, 860); g.bezierCurveTo(1110, 920, 1040, 955, 950, 995); g.lineTo(950, 1100); g.lineTo(1620, 1100); g.lineTo(1620, 640); g.closePath(); g.fill();
  g.restore();
  ell(); g.strokeStyle = N; g.lineWidth = 17; g.stroke();
  g.strokeStyle = "#ffffff"; g.lineWidth = 4;
  // red crane (upper left)
  g.beginPath(); [[838, 380], [608, 508], [642, 526], [642, 550], [658, 552], [597, 632], [667, 572], [739, 632], [678, 550], [678, 524]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = RD; g.fill(); g.stroke();
  // ship (right): navy superstructure and upper hull, red underwater bow, white centre line
  g.fillStyle = N; g.fillRect(1251, 494, 70, 38); g.fillRect(1210, 536, 152, 46);
  g.beginPath(); g.moveTo(1165, 612); g.lineTo(1286, 543); g.lineTo(1408, 612); g.lineTo(1378, 638); g.lineTo(1195, 638); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(1197, 640); g.lineTo(1378, 640); g.lineTo(1286, 775); g.closePath(); g.fillStyle = RD; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(1286, 543); g.lineTo(1286, 775); g.stroke();
  // CAM RANH PORT on the yellow band
  g.fillStyle = RD; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = '900 104px "Arial Narrow", "Roboto Condensed", Impact, "Be Vietnam Pro", sans-serif';
  g.fillText("CAM RANH PORT", 840, 832, 610);
  if (member) { g.fillStyle = "#0b4f9c"; g.font = '900 108px "Arial Narrow", "Roboto Condensed", Impact, "Be Vietnam Pro", sans-serif'; g.textAlign = "left"; g.fillText("Member of", 636, 1168, 420);
    g.font = '900 120px "Arial Black", Impact, sans-serif'; g.fillText("VIMC", 1076, 1168, 380);
    g.beginPath(); g.arc(1524, 1120, 48, 0, 7); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 6; for (const a of [-.5, 0, .5]) { g.beginPath(); g.moveTo(1476, 1120 + a * 70); g.lineTo(1556, 1120); g.stroke(); } }
  g.restore();
}
