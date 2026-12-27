/* ================= Showroom dầu nhớt + Trạm cung ứng xăng dầu Cảng Cam Ranh (ảnh 27/11/2026) =================
   On Nguyễn Trọng Kỷ, the office side, ~50 m from the office lot towards the port gate (frame OFF: a along the road, i into the lot).
   Showroom: yellow corrugated container with a green frame and angled green trim, glass front with shelves of oil buckets,
   5 green SAIGON PETRO drums on the roof, "apoil" letters and the green SP hexagon. Behind it the fuel station: white sign
   canopy "TRẠM CUNG ỨNG XĂNG DẦU CẢNG CAM RANH" on curved steel arches, 3 pumps, kiosk, orange hoses, yellow wall with pink
   gate pillars, chain-link gate, forklift, drums, white minivan. */

function buildFuelStation() {
  const F = '"Be Vietnam Pro", "Segoe UI", sans-serif', S = '"Times New Roman", Georgia, serif';
  const u = SITE.officeU, n = SITE.officeN, G0 = SITE.officeGate;
  const root = new THREE.Group(); root.position.copy(V3(G0[0], 0, G0[1])); root.rotation.y = Math.atan2(u[1], u[0]);
  root.scale.z = Math.sign(n[0] * u[1] - n[1] * u[0]) || 1; scene.add(root);
  const cache = {}, L = c => cache[c] || (cache[c] = new THREE.MeshLambertMaterial({ color: c }));
  const b = (w, h, d, c, a, y, i, p = root, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "number" ? L(c) : c); o.position.set(a, y, i); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const cyl = (r0, r1, h, c, a, y, i, p = root, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof c === "number" ? L(c) : c); o.position.set(a, y, i); o.castShadow = true; p.add(o); return o; };
  const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.anisotropy = 4; return t; };
  const face = (w, h, t, a, y, i, ry = Math.PI, p = root, tr = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: tr })); m.position.set(a, y, i); m.rotation.y = ry; p.add(m); return m; };
  const A = FUEL_A0;
  // ground: compacted forecourt
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(48, 44), new THREE.MeshLambertMaterial({ color: 0xa9a294, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set(A + 24, .03, 21); g.receiveShadow = true; root.add(g); }

  /* ---------- SHOWROOM container (front at i 1.6, facing the road) ---------- */
  { const s = new THREE.Group(); s.position.set(A + 9, 0, 3.0); root.add(s);
    const W = 12.2, H = 2.9, D = 2.6, Y0 = .3, GR = 0x1f8f4a, YE = 0xf3c41c;
    const corr = tex(256, 64, (g, w, h) => { g.fillStyle = "#f3c41c"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 4, 0, 2, h); } });
    corr.wrapS = THREE.RepeatWrapping; corr.repeat.set(4, 1);
    b(W + .4, Y0, D + .6, 0xe9e9e4, 0, Y0 / 2, 0, s);                                                     // white plinth
    const cm = new THREE.MeshLambertMaterial({ map: corr });
    b(W, H, .08, cm, 0, Y0 + H / 2, D / 2, s); for (const sx of [-1, 1]) b(.08, H, D, cm, sx * W / 2, Y0 + H / 2, 0, s); b(W, .1, D, cm, 0, Y0 + H, 0, s);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b(.22, H + .1, .22, GR, sx * (W / 2), Y0 + H / 2, sz * (D / 2), s);
    b(W + .2, .22, .22, GR, 0, Y0 + H, -D / 2, s); b(W + .2, .22, .22, GR, 0, Y0 + .05, -D / 2, s);
    // front fascia (yellow corrugation, green angled trim like a roof line) over the glass
    const fas = tex(1024, 128, (g, w, h) => { g.fillStyle = "#f3c41c"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x, 0, 4, h); }
      g.strokeStyle = "#1f8f4a"; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 126); g.lineTo(120, 30); g.lineTo(190, 30); g.lineTo(230, 70); g.lineTo(w, 70); g.stroke(); g.fillStyle = "#1f8f4a"; g.fillRect(0, h - 10, w, 10); });
    face(W, .8, fas, 0, Y0 + H - .4, -D / 2 - .02, Math.PI, s);
    // glass front + interior: white room, green rounded shelf unit with buckets, side panels
    b(W - .3, .05, D - .2, 0xf4f4f2, 0, Y0 + .03, 0, s, false); b(W - .3, H - .9, .05, 0xf4f4f2, 0, Y0 + (H - .9) / 2, D / 2 - .1, s, false);
    const sh = b(3.6, 2.0, .5, GR, -.6, Y0 + 1.0, D / 2 - .4, s); b(3.2, 1.7, .45, 0xffffff, -.6, Y0 + 1.0, D / 2 - .45, s, false);
    const bk = [0x1f8f4a, 0x1f8f4a, 0x1f8f4a, 0xcfae63, 0xcfae63, 0x2d9b9b, 0xd8322b, 0x2a55b8];
    for (const [y, list] of [[Y0 + .35, [0x2d9b9b, 0x2d9b9b, 0xd8322b, 0xd8322b, 0x2a55b8, 0x2a55b8]], [Y0 + 1.25, bk.slice(0, 7)]]) list.forEach((c, k) => cyl(.17, .15, .38, c, -2.1 + k * .45, y, D / 2 - .55, s, 10));
    b(3.4, .06, .4, YE, -.6, Y0 + 1.05, D / 2 - .5, s, false);
    for (let k = 0; k < 4; k++) cyl(.2, .18, .45, [0x1f8f4a, 0xcfae63, 0x1f8f4a, 0xd8322b][k], 2.0 + k * .5, Y0 + .25, D / 2 - .6, s, 10);
    b(1.6, .5, .6, YE, 2.7, Y0 + .25, D / 2 - .9, s); b(.7, 1.9, .05, GR, 4.9, Y0 + 1.3, D / 2 - .15, s, false);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - .4, H - .8), new THREE.MeshPhongMaterial({ color: 0xcfe4ea, transparent: true, opacity: .22, shininess: 90, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false }));
    glass.position.set(0, Y0 + (H - .8) / 2, -D / 2 + .05); s.add(glass);
    for (const x of [-W / 2 + .3, 2.6, 3.8, W / 2 - .3]) b(.06, H - .8, .06, 0x8a9aa0, x, Y0 + (H - .8) / 2, -D / 2 + .05, s, false);   // mullions, glass door
    // roof: 5 green drums SAIGON PETRO, "apoil" letters, SP hexagon
    const drumT = tex(256, 128, (g, w, h) => { g.fillStyle = "#1f9a4e"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,.18)"; for (const y of [14, 62, 110]) g.fillRect(0, y, w, 5); g.fillStyle = "#f6d23a"; g.font = `900 22px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SAIGON PETRO", w * .5, h / 2 - 8); });
    const dm = new THREE.MeshLambertMaterial({ map: drumT });
    for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.0, 18), [dm, L(0x1f9a4e), L(0x1f9a4e)]); d.position.set(-W / 2 - 1.1 - (k > 2 ? .9 : 0), .5, -.6 + (k % 3) * .9); d.rotation.y = Math.PI / 2; d.castShadow = true; s.add(d); }
    const apT = tex(512, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#253a8c"; g.font = `800 120px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("apoil", w / 2, h / 2 + 4); });
    /* (v57) moved to the green-roof fascia */
    /* (v57) moved to the green-roof fascia */
    const spT = tex(256, 224, (g, w, h) => { g.clearRect(0, 0, w, h); const hex = (r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * .87); } g.closePath(); g.fill(); };
      hex(124, "#f6d23a"); hex(108, "#1f8f4a"); g.fillStyle = "#f6d23a"; g.font = `900 96px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SP", w / 2, h / 2 + 6); });
    /* (v57) moved to the green-roof fascia */
    /* (v57, street view) the container sits under a green corrugated roof with a yellow fascia sign; green side wall with an SP poster */
    { const RW = W + 3.2, RD = D + 3.4, RH = 3.9;
      const rf = b(RW, .14, RD, 0x4f9a6a, -.2, RH + .25, .4, s); rf.rotation.x = -.08;
      for (let k = 0; k < 14; k++) b(.08, .1, RD, 0x3f8458, -RW / 2 + .5 + k * (RW - 1) / 13, RH + .33, .4, s, false);
      for (const x of [-RW / 2 + .3, RW / 2 - .3]) for (const z of [-RD / 2 + .9, RD / 2 - .2]) b(.16, RH, .16, 0xdedede, x, RH / 2, z, s);
      const fT = tex(1600, 128, (g, w, h) => { g.fillStyle = "#f3c41c"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f8f4a"; g.fillRect(0, 0, 300, h); g.fillRect(0, h - 8, w, 8);
        g.fillStyle = "#f6d23a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 22px ${F}`; g.fillText("NHÀ PHÂN PHỐI", 150, 30); g.fillText("DẦU NHỚT SAIGON PETRO", 150, 62, 280); g.font = `700 18px ${F}`; g.fillText("ĐT: 0258.3854.xxx", 150, 94);
        g.fillStyle = "#fff"; g.font = `900 80px ${F}`; g.lineWidth = 10; g.strokeStyle = "#fff"; g.strokeText("CẢNG CAM RANH", 860, 68); g.fillStyle = "#d8322b"; g.fillText("CẢNG CAM RANH", 860, 68);
        g.fillStyle = "#253a8c"; g.font = `800 44px ${F}`; g.fillText("apoil", 1270, 66);
        const hex = (cx, r) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * r, 64 + Math.sin(a) * r * .87); } g.closePath(); g.fill(); };
        g.fillStyle = "#1f8f4a"; hex(1450, 56); g.fillStyle = "#f6d23a"; g.font = `900 46px ${F}`; g.fillText("SP", 1450, 68); });
      face(RW, 1.0, fT, -.2, RH - .25, -RD / 2 + .38 - .07, Math.PI, s);
      b(RW, 1.0, .08, 0xf3c41c, -.2, RH - .25, -RD / 2 + .38, s, false);
      // green side wall (towards the fuel station) with an SP poster
      b(.15, RH, RD - 1, 0x2f9a55, RW / 2 - .3, RH / 2, .6, s);
      const pT = tex(256, 256, (g, w, h) => { g.fillStyle = "#1f8f4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f6d23a"; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(128 + Math.cos(a) * 70, 92 + Math.sin(a) * 61); } g.fill();
        g.fillStyle = "#1f8f4a"; g.font = `900 64px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SP", 128, 96); g.fillStyle = "#fff"; g.font = `800 26px ${F}`; g.fillText("SAIGON PETRO", 128, 196); });
      face(2.4, 2.4, pT, RW / 2 - .2, 2.2, -.2, Math.PI / 2, s);
    }
    // forecourt: green artificial grass strip, gold stanchions with red rope, a green SP WELLGO standee
    b(W + 1, .03, 1.2, 0x5aa04a, 0, .02, -D / 2 - .9, s, false);
    for (let k = 0; k < 5; k++) { cyl(.05, .05, .95, 0xd7b24a, -4 + k * 2, .48, -D / 2 - 1.2, s, 8); cyl(.07, .07, .08, 0xd7b24a, -4 + k * 2, .98, -D / 2 - 1.2, s, 8); if (k < 4) b(2, .05, .05, 0xc0262b, -3 + k * 2, .75, -D / 2 - 1.2, s, false); }
    const stT = tex(128, 320, (g, w, h) => { g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f8f4a"; g.fillRect(0, 0, w, 50); g.fillRect(0, h - 60, w, 60); g.fillStyle = "#f6d23a"; g.font = `900 26px ${F}`; g.textAlign = "center"; g.fillText("SP", w / 2, 34);
      g.fillStyle = "#1f8f4a"; g.font = `800 16px ${F}`; g.fillText("SP WELLGO", w / 2, 82); for (const [y, c] of [[140, "#cfae63"], [210, "#1f8f4a"]]) { g.fillStyle = c; g.fillRect(34, y - 30, 60, 56); } g.fillStyle = "#fff"; g.font = `700 14px ${F}`; g.fillText("15W-40", w / 2, h - 26); });
    b(.8, 2, .05, 0xffffff, -W / 2 - .6, 1.0, -D / 2 - .6, s); face(.78, 1.95, stT, -W / 2 - .6, 1.0, -D / 2 - .63, Math.PI, s);
  }

  /* ---------- TRẠM CUNG ỨNG XĂNG DẦU: canopy on curved arches, pumps, kiosk ---------- */
  const mpLogo = (g, x, y, s) => { g.fillStyle = "#fff"; g.fillRect(x, y, s, s); g.strokeStyle = "#1d6fb8"; g.lineWidth = s * .05; g.strokeRect(x + s * .04, y + s * .04, s * .92, s * .92);
    g.fillStyle = "#e4572e"; g.font = `800 ${s * .26}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("M P", x + s / 2, y + s * .2);
    g.strokeStyle = "#1d6fb8"; g.lineWidth = s * .08; g.beginPath(); g.moveTo(x + s * .2, y + s * .42); g.lineTo(x + s * .8, y + s * .42); g.moveTo(x + s / 2, y + s * .42); g.lineTo(x + s / 2, y + s * .78); g.moveTo(x + s * .3, y + s * .55); g.lineTo(x + s * .3, y + s * .42); g.moveTo(x + s * .7, y + s * .55); g.lineTo(x + s * .7, y + s * .42); g.stroke();
    g.fillStyle = "#1d6fb8"; g.font = `800 ${s * .12}px ${F}`; g.fillText("MIPECORP", x + s / 2, y + s * .9); };
  const signT = tex(1600, 220, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); mpLogo(g, 20, 20, 180); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#e4572e"; g.font = `700 26px ${S}`; g.fillText("TỔNG CÔNG TY XĂNG DẦU QUÂN ĐỘI - CÔNG TY XĂNG DẦU QUÂN ĐỘI KHU VỰC 3", 900, 26, 1300);
    g.fillStyle = "#1d6fb8"; g.font = `700 34px ${S}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", 900, 64);
    g.font = `800 62px ${S}`; g.fillText("TRẠM CUNG ỨNG XĂNG DẦU CẢNG CAM RANH", 900, 118, 1340);
    g.fillStyle = "#e4572e"; g.font = `700 28px ${S}`; g.fillText("NHƯỢNG QUYỀN THƯƠNG MẠI CỦA MP", 900, 164);
    g.fillStyle = "#1d6fb8"; g.font = `700 22px ${S}`; g.fillText("ĐC: 29 NGUYỄN TRỌNG KỶ - PHƯỜNG CAM LINH - TP. CAM RANH - TỈNH KHÁNH HÒA", 900, 198, 1300); });
  const CA = A + 30, CI = 15, CW = 15, CD = 10, CH = 5.4;
  { const roof = b(CW, .18, CD, 0x4a5156, CA, CH, CI); roof.rotation.x = -.05;
    b(CW + .3, 1.7, .12, 0xffffff, CA, CH + .55, CI - CD / 2 - .05); face(CW + .2, 1.6, signT, CA, CH + .55, CI - CD / 2 - .13);
    b(.12, 1.7, CD, 0xffffff, CA - CW / 2 - .05, CH + .55, CI); face(CD - .2, 1.6, signT, CA - CW / 2 - .13, CH + .55, CI, Math.PI / 2);
    for (let k = -4; k <= 4; k++) b(CW - .2, .06, .06, 0x2a2e30, CA, CH - .12, CI + k * 1.1, root, false);           // corrugation ribs underneath
    for (const ax of [-3.6, 3.6]) { cyl(.22, .22, CH, 0xe9e9e4, CA + ax, CH / 2, CI + 1.5, root, 12);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.6, .08, 6, 24, Math.PI), L(0x8a9298)); arch.position.set(CA, CH - 3.6, CI + 1.5 + ax * .0); arch.rotation.y = 0; root.add(arch);
      for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.TorusGeometry(3.2, .07, 6, 18, Math.PI / 2), L(0x8a9298)); st.position.set(CA + ax, CH - 3.2, CI + 1.5); st.rotation.y = Math.PI / 2; st.rotation.z = s > 0 ? 0 : Math.PI / 2; root.add(st); } }
    // orange hoses arcing from the columns (ảnh)
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(2.6, .09, 6, 20, Math.PI * .55), L(0xe0622a)); h.position.set(CA + s * 6.0, 2.3, CI + 1.2); h.rotation.set(0, 0, s > 0 ? -.2 : Math.PI + .2 - Math.PI * .55); root.add(h); }
    // island + 3 pumps
    b(9.5, .25, 1.6, 0xb9b6ad, CA, .13, CI + 1.5);
    const pump = (x, label) => { const p = new THREE.Group(); p.position.set(x, .25, CI + 1.5); root.add(p); b(1.1, 2.1, .7, 0xf2f2ee, 0, 1.05, 0, p); b(1.12, .5, .72, 0x2a2e30, 0, 1.75, 0, p); b(1.12, .22, .72, 0x1d6fb8, 0, 2.2, 0, p);
      const t = tex(256, 320, (g, w, h) => { g.fillStyle = "#1d6fb8"; g.fillRect(0, 0, w, 44); g.fillStyle = "#fff"; g.font = `800 24px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, 23, w - 10);
        g.fillStyle = "#f2f2ee"; g.fillRect(0, 44, w, h - 44); g.fillStyle = "#222"; g.fillRect(40, 70, 176, 60); g.fillStyle = "#9fdc6a"; g.fillRect(52, 80, 150, 16); g.fillRect(52, 104, 110, 14); mpLogo(g, 68, 172, 120); });
      face(1.08, 1.35, t, 0, 1.45, -.37, Math.PI, p); face(1.08, 1.35, t, 0, 1.45, .37, 0, p); };
    pump(CA - 3, "XĂNG E5 RON 92-II"); pump(CA, "DẦU DIESEL 0,05S"); pump(CA + 3, "DẦU DIESEL 0,05S");
    // kiosk behind the pumps: white office with the same sign, barred windows
    b(12, 3.2, 4, 0xf2f2ee, CA, 1.6, CI + 5.2); b(12.4, .2, 4.4, 0xd9dcdc, CA, 3.3, CI + 5.2);
    const kT = tex(1024, 140, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); mpLogo(g, 10, 10, 120); g.textAlign = "center"; g.fillStyle = "#e4572e"; g.font = `700 20px ${S}`; g.fillText("TỔNG CÔNG TY XĂNG DẦU QUÂN ĐỘI - CÔNG TY XĂNG DẦU QUÂN ĐỘI KHU VỰC 3", 570, 26, 860);
      g.fillStyle = "#1d6fb8"; g.font = `700 24px ${S}`; g.fillText("CÔNG TY CỔ PHẦN CẢNG CAM RANH", 570, 58); g.font = `800 40px ${S}`; g.fillText("TRẠM CUNG ỨNG XĂNG DẦU CẢNG CAM RANH", 570, 100, 880); });
    face(7, 1.0, kT, CA, 2.65, CI + 3.17);
    for (const x of [CA - 4.6, CA + 4.6]) { b(1.4, 1.2, .05, 0x2b3a44, x, 1.6, CI + 3.18, root, false); for (let k = -2; k <= 2; k++) b(.04, 1.2, .07, 0x9aa4ab, x + k * .3, 1.6, CI + 3.16, root, false); }
    b(.9, 2.1, .05, 0x5f7f93, CA + 1.8, 1.05, CI + 3.18, root, false);
    // side shed (left as seen from the road) and the yard
    b(.15, 3.4, 10, 0x9aa1a6, CA + 10, 1.7, CI + 9); const sr = b(8, .15, 11, 0x4a5156, CA + 14, 3.6, CI + 9); sr.rotation.x = .05;
    for (const [x, z] of [[CA + 10, CI + 4], [CA + 18, CI + 4], [CA + 18, CI + 14]]) cyl(.1, .1, 3.6, 0x6f777c, x, 1.8, z, root, 8);
    // yellow wall + pink gate pillars + white gate leaf (left), chain-link gate on wheels (right)
    b(6, 2.2, .25, 0xe9d68a, CA + 11, 1.1, CI - 4); for (const x of [CA + 8, CA + 14.4, CA + 19.8]) b(.8, 2.6, .8, 0xe79aa0, x, 1.3, CI - 4);
    b(4.6, 1.8, .08, 0xf2f2ee, CA + 17.1, 1.0, CI - 3.9);
    { const yT = tex(128, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#e8c22a"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.lineWidth = 2; for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
      for (const [a, i, r] of [[CA - 10.5, CI - 6, .25], [CA - 13, CI - 7.2, -.4], [CA - 15.5, CI - 7.6, 0], [CA - 18, CI - 7.2, .3]]) { const m = face(2.5, 1.8, yT, a, 1.0, i, Math.PI + r, root, true); m.material.alphaTest = .4; m.castShadow = false;
        for (const d of [-1.2, 1.2]) b(.5, .08, .5, 0xc9c6bd, a + d * Math.cos(r), .04, i - d * Math.sin(r), root, false); } }
    // forklift (orange), SAIGON PETRO drums, sand heap
    { const f = new THREE.Group(); f.position.set(CA - 12, 0, CI + 9); f.rotation.y = .4; root.add(f); b(2.4, 1.2, 1.4, 0xe0622a, 0, 1.0, 0, f); b(.1, 2.6, .1, 0x2a2e30, -.5, 2.1, .6, f); b(.1, 2.6, .1, 0x2a2e30, -.5, 2.1, -.6, f); b(1.5, .08, 1.3, 0x2a2e30, -.5, 3.4, 0, f);
      b(.12, 3.2, .5, 0x3a3e42, 1.4, 1.6, 0, f); b(1.2, .1, .9, 0x3a3e42, 1.8, .2, 0, f); for (const [x, z] of [[.8, .75], [.8, -.75], [-.8, .75], [-.8, -.75]]) { const w = cyl(.38, .38, .3, 0x1b1c1e, x, .38, z, f, 12); w.rotation.x = Math.PI / 2; } }
    for (let k = 0; k < 6; k++) cyl(.32, .32, .9, k % 3 ? 0x1f9a4e : 0x6f9fc0, CA - 8 + (k % 3) * .7, .45, CI + 8 + Math.floor(k / 3) * .7, root, 12);
    
    // white minivan at the pumps, a motorbike, an attendant in orange
    { const v = new THREE.Group(); v.position.set(CA + 5, 0, CI - .8); v.rotation.y = Math.PI / 2; root.add(v); b(2.0, 1.1, 5.1, 0xf4f4f2, 0, .95, 0, v); b(1.92, .85, 3.6, 0x2b3a44, 0, 1.85, .3, v); b(1.95, .12, 3.7, 0xf4f4f2, 0, 2.3, .3, v);
      for (const z of [-1.6, 1.6]) for (const sx of [-1, 1]) { const w = cyl(.36, .36, .24, 0x1b1c1e, sx * .95, .36, z, v, 12); w.rotation.z = Math.PI / 2; } b(1.6, .14, .05, 0xc0262b, 0, 1.25, 2.56, v, false); }
    { const m = new THREE.Group(); m.position.set(CA - 2, 0, CI + .2); root.add(m); b(.3, .45, 1.6, 0x8b2a22, 0, .65, 0, m); b(.32, .22, .7, 0x1c1c1c, 0, .95, .2, m); for (const d of [-.6, .6]) { const w = cyl(.3, .3, .1, 0x1b1c1e, 0, .3, d, m, 12); w.rotation.z = Math.PI / 2; } }
    { const p = new THREE.Group(); p.position.set(CA - 1, 0, CI + .6); root.add(p); b(.48, .75, .32, 0xe0622a, 0, 1.15, 0, p); b(.42, .8, .28, 0x2a3a5a, 0, .4, 0, p); const h = cyl(.16, .16, .32, 0xc69373, 0, 1.68, 0, p, 10); h.scale.set(1, .9, 1); b(.36, .1, .36, 0x2a2e30, 0, 1.9, 0, p); }
  }

  /* ================= (v57, Google Street View 7/2026) from the office fence towards the port gate:
     Văn phòng Công ty Dacinco, Văn phòng Công ty CMS, then the showroom and the fuel station.
     Both offices sit behind a yellow steel-bar fence on green concrete pillars, like the showroom. ================= */
  const DA0 = OFFICE_LEFT + .6, DA1 = 41, CM1 = A + 1.5;
  // yellow bar fence with green pillars along the road (gaps = gates)
  const barT = tex(256, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#e9b51e"; g.fillRect(0, 6, w, 7); g.fillRect(0, h - 16, w, 7); for (let x = 4; x < w; x += 11) g.fillRect(x, 0, 4, h - 6); });
  const fence = (a0, a1, i = -.2) => { const Lg = a1 - a0; if (Lg < .5) return; const m = face(Lg, 1.7, barT, (a0 + a1) / 2, .95, i, Math.PI, root, true); m.material.alphaTest = .4; m.castShadow = false; barT.wrapS = THREE.RepeatWrapping;
    b(Lg, .3, .3, 0x2f9a55, (a0 + a1) / 2, .15, i, root, false);
    const n = Math.max(1, Math.round(Lg / 4.2)); for (let k = 0; k <= n; k++) b(.55, 2.1, .55, 0x2f9a55, a0 + Lg * k / n, 1.05, i, root); };
  // (v190, Street View 7/2026) Dacinco frontage, right to left: guard house, pink pillar no. 29, sliding gate, pink pillar, the Hàng Hải sign wall; then the CMS yellow fence
  fence(DA1 + .8, 42.6); fence(47.6, CM1 - 1);   // (v191, ledat) open gate in front of the CMS carport: the yellow sliding gate is pushed back behind the fence on the house side
  { const sg = face(5.0, 1.7, barT, 50.1, .95, .35, Math.PI, root, true); sg.material.alphaTest = .4; sg.castShadow = false; b(5.0, .08, .08, 0xd6a21a, 50.1, 1.82, .35, root, false); b(5.0, .06, .06, 0x777, 50.1, .03, -.15, root, false); for (const x of [47.8, 52.4]) cyl(.07, .07, .1, 0x222222, x, .08, .35, root, 8); } fence(A + 2.5, A + 4.5); fence(A + 14, A + 16);   // (v190) CMS fence back (a v187 edit had commented it out)
  b(DA1 - DA0, .25, .25, 0x2f9a55, (DA0 + DA1) / 2, .12, 30, root, false);
  for (const a of [DA1]) b(.3, 2.2, 27.5, 0xe9e7df, a, 1.1, 16.25, root);            // party wall between the two companies
  b(.3, 2.2, 30, 0xe9e7df, CM1, 1.1, 15, root);
  // paving
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(CM1 - DA0, 30), new THREE.MeshLambertMaterial({ color: 0xc9c5bb, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set((DA0 + CM1) / 2, .03, 15); g.receiveShadow = true; root.add(g); }
  const win = (w, h, a, y, i, ry = Math.PI, frame = 0xf2f2ee) => { b(w + .2, h + .2, .06, frame, a, y, i, root, false).rotation.y = ry; const g = b(w, h, .08, 0x3e5566, a, y, i - .02, root, false); g.rotation.y = ry; return g; };
  const motorbike = (a, i, rot, c) => SCOOTER.park(root, a, i, rot, SCOOTER.tone(c));
  const GA_ = DA0 + 7.6;

  /* ---------- (v190, ledat's photo) Văn phòng Công ty Dacinco: long single-storey house, white walls, red cornice band, hipped terracotta tile roof ---------- */
  const hipRoof = (W, D, H, mat) => {   // eave rectangle W x D at y 0, ridge along W at height H
    const r = Math.max(0, W / 2 - D / 2), x = W / 2, z = D / 2, P = [], U = [];
    const tri = (A, B, C) => { for (const q of [A, B, C]) { P.push(q[0], q[1], q[2]); U.push((q[0] + q[2]) * .7, q[1] * 2.6 + Math.abs(q[2]) * .0); } };
    const e1 = [-x, 0, -z], e2 = [x, 0, -z], e3 = [x, 0, z], e4 = [-x, 0, z], r1 = [-r, H, 0], r2 = [r, H, 0];
    tri(e1, e2, r2); tri(e1, r2, r1); tri(e3, e4, r1); tri(e3, r1, r2); tri(e2, e3, r2); tri(e4, e1, r1);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const roofT = tex(128, 128, (g, w, h) => { g.fillStyle = "#b65a34"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = "rgba(60,25,12,.45)"; g.fillRect(0, y, w, 3); g.fillStyle = "rgba(255,190,150,.18)"; g.fillRect(0, y + 4, w, 3); }
    for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? "70,40,30" : "200,130,95"},${.08 + Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 2 + Math.random() * 5); } });
  roofT.wrapS = roofT.wrapT = THREE.RepeatWrapping;
  { const a0 = DA0 + .8, a1 = DA1 - .8, i0 = 18, i1 = 27, H = 3.5, ac = (a0 + a1) / 2, W = a1 - a0, D = i1 - i0, ic = (i0 + i1) / 2;
    b(W, H, D, 0xf6f5f0, ac, H / 2, ic);
    b(W + 1.1, .3, D + 1.1, 0xf2f1ec, ac, H + .05, ic); b(W + 1.16, .14, D + 1.16, 0xc8352b, ac, H + .1, ic, root, false);   // eave slab with the red edge band
    const rf = hipRoof(W + 1.3, D + 1.3, 2.1, new THREE.MeshLambertMaterial({ map: roofT, side: THREE.DoubleSide })); rf.position.set(ac, H + .2, ic); root.add(rf);
    b(W + .2, .12, .1, 0xc8352b, ac, 2.9, i0 - .06, root, false);   // red string course over the windows
    for (const a of [a0 + 1.6, a0 + 4, ac + 2.4, a1 - 4, a1 - 1.6]) win(1.5, 1.3, a, 1.75, i0 - .05);
    b(1.5, 2.4, .08, 0x5a4232, ac, 1.2, i0 - .05, root, false); b(2.6, .14, 1.2, 0xc8352b, ac, 2.75, i0 - .6, root, false);   // door + small red canopy
    const nT = tex(512, 160, (g, w, h) => { g.fillStyle = "#1f4f9a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `700 24px ${F}`; g.fillText("CÔNG TY CỔ PHẦN", w / 2, 42); g.font = `900 64px ${F}`; g.fillText("DACINCO", w / 2, 96); g.font = `600 18px ${F}`; g.fillText("Văn phòng: 29 Nguyễn Trọng Kỷ, Cam Linh", w / 2, 138); });
    face(2.4, .75, nT, ac - 2.6, 2.3, i0 - .08);
    motorbike(a1 - 2.6, i0 - 1.3, .3, 0x8b2a22); motorbike(a1 - 1.6, i0 - 1.3, .2, 0x2a2e30);
    { const t = new THREE.Group(); t.position.set(GA_ + 2.6, 0, 15.2); root.add(t); NATURE.tree(t, 0, 0, 1.15, { kind: "big", seed: 4 }); t.position.y = 0; }   // the big tree seen over the roof behind the sculpture
  }

  /* ---------- (v187, ledat's photos) Dacinco gate: pink-tiled pillars (no. 29), and just inside a round planter with the green sailing-boat
     sculpture riding white waves, a stone post carrying the DACINCO sign, bougainvillea, a fan palm outside ---------- */
  { const GA = DA0 + 7.6, PI = 12, R0 = 2.6, RP = DA0 + 5.5, LP = DA0 + 11.7;
    const tileT = tex(64, 128, (g, w, h) => { g.fillStyle = "#d9a29a"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
    for (const a of [RP, LP]) { b(.85, 2.7, .85, new THREE.MeshLambertMaterial({ map: tileT }), a, 1.35, -.2); b(.95, .22, .95, 0xf2f2ee, a, 2.81, -.2); b(1.0, .2, 1.0, 0xc8352b, a, 3.0, -.2); }
    face(.4, .26, tex(100, 64, (g, w, h) => { g.fillStyle = "#2a2a2a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9d9a0"; g.font = `800 40px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("29", w / 2, h / 2 + 2); }), RP, 2.0, -.64);
    // (v190) guard house right of the gate: white, flat roof with a red fascia, red window sills, a pink pillar at its far end; low yellow/black sliding gate
    { const g0 = DA0 + .3, g1 = RP - .45, gc = (g0 + g1) / 2, GW = g1 - g0, gi0 = -.15, gi1 = 3.6, gic = (gi0 + gi1) / 2;
      b(GW, 2.9, gi1 - gi0, 0xf3f2ed, gc, 1.45, gic); b(GW + .5, .18, gi1 - gi0 + .5, 0xf0efe9, gc, 3.0, gic); b(GW + .56, .32, .08, 0xd23a2c, gc, 2.98, gi0 - .27, root, false);
      for (const s2 of [-1, 1]) b(.08, .32, gi1 - gi0 + .5, 0xd23a2c, gc + s2 * (GW / 2 + .28), 2.98, gic, root, false);
      win(1.5, 1.2, gc - .4, 1.6, gi0 - .03); b(1.7, .1, .14, 0xd23a2c, gc - .4, .95, gi0 - .1, root, false); b(1.7, .1, .1, 0xd23a2c, gc - .4, 2.28, gi0 - .08, root, false);
      { const d = win(.9, 2.1, g1 + .02, 1.1, 1.6); d.rotation.y = Math.PI / 2; } b(.06, .45, .3, 0x2a6fd0, gc + 1.2, 1.5, gi0 - .05, root, false);   // side door to the gate, small blue notice
      b(.75, 2.5, .75, new THREE.MeshLambertMaterial({ map: tileT }), g0, 1.25, gi0 - .05); b(.85, .2, .85, 0xd23a2c, g0, 2.6, gi0 - .05);
      const yb = tex(256, 32, (g, w, h) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#1e1e1e" : "#efc21e"; g.fillRect(k * w / 16, 0, w / 16, h); } });
      const gl = 3.6, ga2 = LP - .45 - gl / 2;   // the sliding gate stands mostly open, slid along the left side of the opening
      for (const y of [.25, .85]) { const r = b(gl, .1, .1, 0xffffff, ga2, y, -.1, root, false); r.material = new THREE.MeshLambertMaterial({ map: yb }); }
      for (let k = 0; k <= 8; k++) b(.04, .6, .04, 0x2a2a2a, ga2 - gl / 2 + k * gl / 8, .55, -.1, root, false);
      for (const x of [-gl / 2 + .2, gl / 2 - .2]) cyl(.08, .08, .1, 0x222222, ga2 + x, .08, -.1, root, 8);
      b(LP - RP, .04, .14, 0x77736b, (LP + RP) / 2, .02, -.1, root, false);   // rail across the opening
      // frangipani (hoa sứ đỏ) on the pavement beyond the guard house
      { const t = new THREE.Group(); t.position.set(DA0 - .6, 0, -2.4); root.add(t); NATURE.tree(t, 0, 0, .7, { kind: "round", seed: 7 });
        const fm = L(0xd8323a); for (let k = 0; k < 40; k++) { const an = k * 2.4, rr = 1.0 + (k % 5) * .4, o = new THREE.Mesh(new THREE.SphereGeometry(.06, 5, 3), fm); o.position.set(Math.cos(an) * rr, 3.0 + (k % 3) * .5, Math.sin(an) * rr); t.add(o); } } }
    // planter: ochre hammered-concrete ring with a light-blue cap, grass and shrubs inside
    const och = new THREE.MeshLambertMaterial({ color: 0xc9953e });
    { const w = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, .6, 28, 1, true), och); w.material.side = THREE.DoubleSide; w.position.set(GA, .3, PI); w.castShadow = true; root.add(w);
      const cap = new THREE.Mesh(new THREE.RingGeometry(R0 - .3, R0 + .02, 28), L(0x9fd2e2)); cap.rotation.x = -Math.PI / 2; cap.position.set(GA, .61, PI); root.add(cap);
      const gr = new THREE.Mesh(new THREE.CircleGeometry(R0 - .3, 24), L(0x4f8a3a)); gr.rotation.x = -Math.PI / 2; gr.position.set(GA, .55, PI); root.add(gr);
      for (let k = 0; k < 7; k++) { const an = k * .9 + .4, rr = 1.2 + (k % 3) * .35, s = new THREE.Mesh(new THREE.SphereGeometry(.55 + (k % 2) * .2, 7, 5), L(k % 2 ? 0x3f7434 : 0x2f6a30)); s.position.set(GA + Math.cos(an) * rr, .9, PI + Math.sin(an) * rr); s.scale.y = .8; root.add(s); } }
    // the sculpture: white curling waves with green hollows, the boat riding on them, bow raised toward the road
    const sc = new THREE.Group(); sc.position.set(GA, .55, PI + .2); sc.scale.setScalar(.88); root.add(sc);
    window.DACGATE = (() => { const m = new THREE.Object3D(); m.position.set(GA, 0, PI); root.add(m); const r = new THREE.Object3D(); r.position.set(GA, 0, -14); root.add(r); return [m, r]; })();
    const wht = L(0xf2f2ee), grn = L(0x2fa06a);
    for (const [x, z, s, r] of [[-1.45, -.5, 1.25, .25], [1.35, -.6, 1.2, -.3], [0, -1.15, 1.0, 0], [1.6, .6, 1.0, .8], [-1.5, .7, .95, 2.6]]) {
      const wv = new THREE.Group(); wv.position.set(x, 0, z); wv.rotation.y = r; wv.scale.setScalar(s); sc.add(wv);
      const crest = new THREE.Mesh(new THREE.TorusGeometry(.75, .32, 8, 14, Math.PI * 1.15), wht); crest.position.y = .75; crest.rotation.z = -.2; crest.castShadow = true; wv.add(crest);
      const hollow = new THREE.Mesh(new THREE.CylinderGeometry(.55, .7, .9, 10, 1, false, 0, Math.PI), grn); hollow.position.y = .45; hollow.rotation.y = Math.PI / 2; wv.add(hollow);
      for (const [dx, dy] of [[-.6, 1.05], [.75, .9], [.1, 1.45]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(.32, 8, 6), wht); p.position.set(dx, dy, 0); p.scale.set(1, .7, .9); wv.add(p); } }
    // (v190, ledat's photo) the sail: a tall green pointed leaf with a darker ribbed rim, a teal crescent sweeping up its side,
    // a white flag mast through it with the red flag, a yellow/black striped stay
    { const leaf = new THREE.Shape(); leaf.moveTo(0, .3); leaf.bezierCurveTo(1.7, .5, 1.65, 2.6, .9, 3.6); leaf.bezierCurveTo(.5, 4.3, .25, 5.0, .1, 5.7); leaf.bezierCurveTo(-.2, 5.0, -.7, 4.3, -1.0, 3.6); leaf.bezierCurveTo(-1.7, 2.5, -1.6, .5, 0, .3);
      const lg = new THREE.ExtrudeGeometry(leaf, { depth: .7, bevelEnabled: true, bevelThickness: .3, bevelSize: .18, bevelSegments: 3, curveSegments: 16 }); lg.translate(0, 0, -.35);
      const lm = new THREE.Mesh(lg, L(0x22995a)); lm.castShadow = true; sc.add(lm);
      const rimG = new THREE.ExtrudeGeometry(leaf, { depth: .4, bevelEnabled: false, curveSegments: 16 }); rimG.translate(0, 0, -.2); const rim = new THREE.Mesh(rimG, L(0x157242)); rim.scale.set(1.1, 1.04, 1); rim.position.y = -.12; sc.add(rim);
      for (let k = 0; k < 5; k++) { const rb = b(.07, 3.2 - k * .3, .08, 0x1b8049, (k - 2) * .45, 2.2, -.72, sc, false); rb.rotation.z = (k - 2) * -.12; }   // ribs on the face
      const cr = new THREE.Shape(); cr.moveTo(.9, 2.4); cr.bezierCurveTo(1.9, 3.2, 1.6, 4.8, .5, 6.0); cr.bezierCurveTo(1.0, 4.9, 1.1, 3.6, .55, 2.75); cr.closePath();
      const cg = new THREE.ExtrudeGeometry(cr, { depth: .3, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 2, curveSegments: 14 }); cg.translate(0, 0, -.85);
      const cm = new THREE.Mesh(cg, L(0x5ccfc0)); cm.castShadow = true; sc.add(cm);
      cyl(.07, .09, 10.2, 0xeeeeea, -.25, 5.1, .1, sc, 8); cyl(.12, .12, .15, 0xd9d9d4, -.25, 10.25, .1, sc, 8);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05, 6, 1), new THREE.MeshLambertMaterial({ color: 0xd8231c, side: THREE.DoubleSide }));
      { const pp = fl.geometry.attributes.position; for (let k = 0; k < pp.count; k++) pp.setZ(k, Math.sin((pp.getX(k) + .75) * 3.2) * .14 * (pp.getX(k) + .75)); fl.geometry.computeVertexNormals(); }
      fl.position.set(-1.05, 9.55, .1); sc.add(fl);
      const stT = tex(16, 128, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = (y / 16) % 2 ? "#1d1d1d" : "#f0c419"; g.fillRect(0, y, w, 16); } }); stT.wrapT = THREE.RepeatWrapping; stT.repeat.set(1, 6);
      { const A = new THREE.Vector3(-2.6, 6.3, .5), B = new THREE.Vector3(3.2, 2.2, .7), st = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, A.distanceTo(B), 6), new THREE.MeshLambertMaterial({ map: stT }));
        st.position.copy(A).add(B).multiplyScalar(.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); st.castShadow = true; sc.add(st); } }
    // stone post with the DACINCO sign, in front of the boat
    { const pT = tex(64, 128, (g, w, h) => { g.fillStyle = "#cfa9a0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.5)"; for (let y = 0; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
      const sa = GA - .5, si = PI - 1.7; b(.45, 2.3, .45, new THREE.MeshLambertMaterial({ map: pT }), sa, 1.15, si); b(3.0, .14, .7, 0xc9b9b0, sa + .7, 2.35, si);
      const dT = tex(512, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#1f5fbf"; g.fillRect(150, 10, 26, 110); g.fillRect(186, 0, 26, 120); g.beginPath(); g.moveTo(222, 10); g.lineTo(330, 120); g.lineTo(222, 120); g.fill();
        g.fillStyle = "#c8352b"; g.beginPath(); g.moveTo(260, 70); g.lineTo(330, 70); g.lineTo(340, 120); g.lineTo(300, 120); g.fill();
        g.font = `900 72px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 6; g.strokeStyle = "#e9eef4"; g.strokeText("DACINCO", w / 2, 175); g.fillStyle = "#1f5fbf"; g.fillText("DACINCO", w / 2, 175); });
      const m = face(2.8, 1.2, dT, sa + .7, 3.0, si - .1, Math.PI, root, true); m.material.alphaTest = .3; }
    // bougainvillea and shrubs around, the fan palm outside on the left of the gate
    for (const [a, i] of [[RP - .2, 1.7], [LP + .3, 1.9], [GA + 3.6, PI + 1.2], [GA - 3.4, PI + 1.5]]) NATURE.shrub(root, a, i, .85, "bougain");
    // (v190) fan palm in front of the sign wall: a round crown of pleated fans drooping all round
    const fanPalm = (pa, pi, sz) => { const tr = new THREE.Group(); tr.position.set(pa, 0, pi); tr.scale.setScalar(sz); root.add(tr);
      cyl(.16, .24, 2.6, 0x5e5040, 0, 1.3, 0, tr, 7); cyl(.26, .2, .5, 0x6b5a44, 0, 2.75, 0, tr, 7);
      const fanG = new THREE.CircleGeometry(.95, 10, -.75, 1.5); { const pp = fanG.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), an = Math.atan2(y, x); pp.setZ(k, Math.sin(an * 14) * .06 * Math.hypot(x, y)); } fanG.computeVertexNormals(); }
      const fm = [new THREE.MeshLambertMaterial({ color: 0x5d7f4e, side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: 0x7c9468, side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: 0x9aa07a, side: THREE.DoubleSide })];
      for (let k = 0; k < 30; k++) { const an = k * 2.399, tier = k % 3, up = tier === 0 ? .9 : tier === 1 ? .2 : -.55, hold = new THREE.Group(); hold.position.y = 2.95 + tier * .12; hold.rotation.y = an; tr.add(hold);
        const st = new THREE.Group(); st.rotation.z = up; hold.add(st); b(.9, .04, .04, 0x6f7f55, .45, 0, 0, st, false);
        const f = new THREE.Mesh(fanG, fm[(k * 7) % 3]); f.position.x = 1.2; f.rotation.x = Math.PI / 2 + (k % 2 ? .3 : -.3); f.castShadow = true; st.add(f); } };
    fanPalm(LP + 1.2, -1.0, 1.0); fanPalm(LP + 3.9, -1.05, 1.25);
    // (v190) sign wall left of the gate: pinkish granite, "CÔNG TY CP DV HÀNG HẢI / CẢNG CAM RANH", cycads behind it
    { const wa = DA0 + 14.6, wi = .1, sT = tex(640, 256, (g, w, h) => { g.fillStyle = "#b07d74"; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? "80,50,45" : "215,180,170"},${.06 + Math.random() * .1})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 3); }
        g.strokeStyle = "rgba(255,255,255,.25)"; for (const x of [160, 320, 480]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (const y of [86, 172]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.fillStyle = "#1f4fa8"; g.beginPath(); g.arc(46, 62, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e9eef4"; g.beginPath(); g.arc(46, 62, 16, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1f4fa8"; g.fillRect(36, 56, 20, 12);
        g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#1f4fa8"; g.font = `800 40px ${F}`; g.fillText("CÔNG TY CP DV HÀNG HẢI", 84, 64);
        g.font = `900 72px ${F}`; g.fillText("CẢNG CAM RANH", 18, 140); g.font = `600 20px ${F}`; g.fillText("29 Nguyễn Trọng Kỷ, P. Cam Linh, TP. Cam Ranh, Khánh Hòa", 22, 212); });
      b(4.9, 2.1, .45, 0xa9776e, wa, 1.05, wi); b(5.1, .14, .6, 0x8f655d, wa, 2.17, wi, root, false); face(4.8, 2.0, sT, wa, 1.06, wi - .24);
      b(.6, 2.3, .6, 0x2f9a55, wa + 2.75, 1.15, wi + .1);   // green pillar at its end
      b(5.6, .22, 1.3, 0xa4553a, wa + .2, .11, wi - 1.0, root, false); b(5.4, .12, 1.1, 0x5f7f44, wa + .2, .2, wi - 1.0, root, false);   // brick-edged bed in front
      for (const [x, d] of [[-1.8, .9], [.2, 1.1], [1.9, .8]]) NATURE.shrub(root, wa + x, wi + d, 1.0 + (x > 0 ? .15 : 0)); for (let x = -2.2; x <= 2.4; x += .9) { const o = new THREE.Mesh(new THREE.SphereGeometry(.28, 6, 4), L(0x4f7f3a)); o.position.set(wa + x, .35, wi - 1.0); o.scale.y = .7; root.add(o); } }
    // (v190) right gate pillar carries a white globe lamp
    { const la = RP; cyl(.05, .05, .35, 0xf2f2ee, la, 3.25, -.2); const gl = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), new THREE.MeshLambertMaterial({ color: 0xf4f4ef, emissive: 0x3a3a36 })); gl.position.set(la, 3.6, -.2); root.add(gl); }
    // (v190) New Year banner "Chúc Mừng Năm Mới · Bính Ngọ 2026" in front of the sculpture, a row of coloured flags above it
    { const bi = PI - 1.25, bc = GA - .6, bW = 7.2;
            // (v191, ledat) the New Year banner is taken down; the coloured flags stay on their own poles
      const FC = [0xf07a2a, 0x2a86d8, 0xf5d21e, 0xe0302a, 0xf06aa8, 0x7fe0a8];
      FC.forEach((c, k) => { const fa = bc + bW / 2 - .6 - k * (bW - 1.2) / 5; cyl(.03, .035, 7.1, 0x555555, fa, 3.55, bi, root, 5);
        const fg = new THREE.PlaneGeometry(.62, 1.05, 3, 1), pp = fg.attributes.position; for (let q = 0; q < pp.count; q++) { if (pp.getX(q) > 0 && pp.getY(q) < 0) pp.setY(q, -.3); pp.setZ(q, Math.sin(pp.getX(q) * 5 + k) * .06); } fg.computeVertexNormals();
        const f = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); f.position.set(fa - .33, 6.55, bi); f.rotation.y = Math.PI + (k % 2 ? .2 : -.2); root.add(f); }); }
  }
  /* ---------- Văn phòng Công ty CMS: white house with a red gabled porch, 2-storey part behind, open steel carport, red "cms" logo ---------- */
  { const ga = 53.2, gi = 7;                                       // porch centre
    // main single-storey house + gabled porch
    b(10, 3.4, 8, 0xf6f5f0, ga + .5, 1.7, gi + 4.5); b(10.4, .3, 8.4, 0xf0eee8, ga + .5, 3.55, gi + 4.5);
    { const sh = new THREE.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(2.4, 0); sh.lineTo(0, 1.8); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }); const m = new THREE.Mesh(geo, L(0xc8352b)); m.position.set(ga, 3.3, gi - 2.4); m.castShadow = true; root.add(m);
      const inner = new THREE.Shape(); inner.moveTo(-2.0, .12); inner.lineTo(2.0, .12); inner.lineTo(0, 1.55); inner.closePath(); const m2 = new THREE.Mesh(new THREE.ShapeGeometry(inner), L(0xf6f5f0)); m2.position.set(ga, 3.3, gi - 2.45); m2.rotation.y = Math.PI; root.add(m2);
      for (const d of [-2.1, 2.1]) b(.35, 3.3, .35, 0xf2f2ee, ga + d, 1.65, gi - 2.2); b(4.8, .3, .3, 0xc8352b, ga, 3.2, gi - 2.3, root, false); }
    b(1.6, 2.4, .08, 0x5f7f93, ga, 1.2, gi + .45, root, false); win(1.6, 1.3, ga - 3.2, 1.8, gi + .45); win(1.6, 1.3, ga + 3.6, 1.8, gi + .45);
    // the white annex towards the showroom: two dark doors, roof terrace railing
    b(4.6, 3.6, 7, 0xf2f1ec, ga + 7.1, 1.8, gi + 3.2); b(1.1, 2.3, .08, 0x333a40, ga + 6.4, 1.15, gi - .32, root, false); b(1.1, 2.3, .08, 0x333a40, ga + 8.8, 1.15, gi - .32, root, false);
    for (let a = ga + 5; a <= ga + 9.3; a += .9) b(.06, .9, .06, 0x9aa1a6, a, 4.05, gi - .2, root, false); b(4.6, .06, .06, 0x9aa1a6, ga + 7.1, 4.5, gi - .2, root, false);
    // 2-storey block behind with a balcony
    b(11, 7, 7, 0xf4f3ee, ga + 1.5, 3.5, gi + 12); b(11.4, .3, 7.4, 0xe9e6de, ga + 1.5, 7.1, gi + 12, root, false); b(11.5, .25, .2, 0xc8352b, ga + 1.5, 7.1, gi + 8.4, root, false);
    b(9, .2, 1.6, 0xf0eee8, ga + 1.5, 4.3, gi + 7.9); for (let a = ga - 2.8; a <= ga + 5.8; a += .9) b(.06, .9, .06, 0x9aa1a6, a, 4.85, gi + 7.2, root, false); b(9, .06, .06, 0x9aa1a6, ga + 1.5, 5.3, gi + 7.2, root, false);
    for (const a of [ga - 1.5, ga + 1.5, ga + 4.5]) win(1.4, 1.5, a, 5.4, gi + 8.47);
    b(1.2, .7, .6, 0xe9e9e4, ga + 5.6, 5.9, gi + 8.6);                              // air-con unit
    // open steel carport on the office side, under a big tree
    { const c0 = DA1 + 1, c1 = ga - 5, ci0 = 1.6, ci1 = 12, H = 3.8;
      const rf = b(c1 - c0 + .6, .12, ci1 - ci0 + .6, 0x6f777c, (c0 + c1) / 2, H + .2, (ci0 + ci1) / 2); rf.rotation.x = -.06;
      for (const a of [c0, c1]) for (const i of [ci0, ci1]) cyl(.09, .09, H, 0x3e4448, a, H / 2, i, root, 8);
      b(c1 - c0, .15, .15, 0x3e4448, (c0 + c1) / 2, H, ci0, root, false); b(c1 - c0, .15, .15, 0x3e4448, (c0 + c1) / 2, H, ci1, root, false);
      { const cr = CARS.sedan(0x3a3d42, { suv: true }); cr.position.set((c0 + c1) / 2, 0, 5.6); root.add(cr); } motorbike(c0 + .9, 9.5, 0, 0x2c3e66); motorbike(c1 - .9, 9.5, .1, 0x8b2a22);   // (v190) dark SUV under the carport (street view)
      { const t = new THREE.Group(); t.position.set(c1 + .5, 0, .9); root.add(t); NATURE.tree(t, 0, 0, 1.35, { kind: "big", seed: 2 });   /* (v190) the big old tree stands at the front between the house and the carport */ } }   // (v132)
    // red "cms" logo on a low plinth in the front yard (street view)
    { const lT = tex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.transform(1, 0, -.28, 1, 0, 0);
        g.fillStyle = "#e0262b"; g.font = `900 170px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "#fff"; g.strokeText("cms", 0, -6); g.fillText("cms", 0, -6); g.restore();
        g.strokeStyle = "#e0262b"; g.lineWidth = 14; g.beginPath(); g.moveTo(130, 24); g.quadraticCurveTo(220, -4, 290, 60); g.stroke();
        g.fillStyle = "#1f5fbf"; g.beginPath(); g.moveTo(60, 200); g.quadraticCurveTo(260, 160, 470, 200); g.quadraticCurveTo(260, 182, 60, 214); g.closePath(); g.fill(); });
      const m = face(3.7, 1.85, lT, ga - 3.4, 2.35, gi - 3.6, Math.PI, root, true);   /* (v190) raised clear of the fence, as in street view */ m.material.alphaTest = .3; m.castShadow = true;
      b(2.6, .5, .5, 0xd9d6cc, ga - 3.4, .25, gi - 3.5); b(.08, 1.7, .08, 0x777, ga - 4.4, 1.1, gi - 3.5); b(.08, 1.7, .08, 0x777, ga - 2.4, 1.1, gi - 3.5); }
    // green garden strip inside the fence
    b(CM1 - DA1 - 12, .25, 1.0, 0x4f8a3e, (DA1 + CM1) / 2 + 4, .13, .9, root, false);
    for (let a = DA1 + 12; a < CM1 - 1; a += 1.1) { const o = new THREE.Mesh(new THREE.SphereGeometry(.42, 7, 5), L(0x4a8a3a)); o.position.set(a, .55, .9); root.add(o); }
  }

  /* ================= (v65) mái che bồn xăng dầu ngầm: behind the showroom and the fuel station.
     Four steel tanks buried under a concrete slab: only the domed manhole risers, fill points, the tank outlines painted on the slab
     and the vent pipes show; a steel-framed gable roof of grey-blue sheeting over the whole slab, yellow railing, fire point, signs. ================= */
  { const a0 = 65, a1 = 91, i0 = 26.5, i1 = 40.5, ac = (a0 + a1) / 2, ic = (i0 + i1) / 2, RH = 5.6, RR = 1.6;
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(a1 - a0, i1 - i0), new THREE.MeshLambertMaterial({ color: 0xc4c1b8, polygonOffset: true, polygonOffsetFactor: -3 })); g.rotation.x = -Math.PI / 2; g.position.set(ac, .05, ic); g.receiveShadow = true; root.add(g); }
    b(a1 - a0, .2, .3, 0xe8c22a, ac, .1, i0, root, false); b(a1 - a0, .2, .3, 0xe8c22a, ac, .1, i1, root, false); b(.3, .2, i1 - i0, 0xe8c22a, a0, .1, ic, root, false); b(.3, .2, i1 - i0, 0xe8c22a, a1, .1, ic, root, false);
    const names = ["BỒN 1 · XĂNG E5 RON 92 · 25 m³", "BỒN 2 · XĂNG RON 95 · 25 m³", "BỒN 3 · DẦU DIESEL 0,05S · 25 m³", "BỒN 4 · DẦU DIESEL 0,05S · 25 m³"];
    [69.5, 75.5, 81.5, 87.5].forEach((a, k) => {
      b(3.0, .04, 9.4, 0x9c9990, a, .07, ic, root, false);                                                    // painted outline of the buried tank
      for (const di of [-2.6, 2.6]) { cyl(.75, .85, .35, 0x7d8084, a, .22, ic + di, root, 16); cyl(.5, .5, .1, 0x3a3c3e, a, .43, ic + di, root, 16); }   // manhole risers + lids
      cyl(.18, .18, .7, 0x2a2e30, a + .9, .35, ic - .2, root, 10); b(.5, .25, .5, [0xe0622a, 0x1d6fb8, 0x2f8a4a, 0x2f8a4a][k], a + .9, .78, ic - .2, root, false);   // fill point, coloured cap
      for (const dx of [-.35, .35]) { cyl(.08, .08, 5.2, 0x9aa1a6, a + dx, 2.6, i1 - .8, root, 8); const cap = cyl(.18, .12, .3, 0x6f777c, a + dx, 5.3, i1 - .8, root, 8); }   // vent pipes up past the roof
      const lt = tex(512, 96, (g, w, h) => { g.fillStyle = "#1d6fb8"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `800 30px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(names[k], w / 2, h / 2, w - 16); });
      b(.08, 1.2, .08, 0x6f777c, a - 1.2, .6, i0 + 1.0, root, false); face(2.2, .42, lt, a - 1.2, 1.35, i0 + .95);
    });
    // steel frame + gable roof (ridge along a), grey-blue corrugated sheeting
    for (const a of [a0 + .4, ac - 6.5, ac, ac + 6.5, a1 - .4]) for (const i of [i0 + .4, i1 - .4]) b(.3, RH, .3, 0x8a9298, a, RH / 2, i);
    for (const i of [i0 + .4, i1 - .4]) b(a1 - a0, .35, .25, 0x8a9298, ac, RH, i, root, false);
    { const sh = tex(128, 128, (g, w, h) => { g.fillStyle = "#8ea3b4"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x, 0, 5, h); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x + 8, 0, 3, h); } });
      sh.wrapS = sh.wrapT = THREE.RepeatWrapping; sh.repeat.set((a1 - a0 + 1) / 2, 4);
      const half = (i1 - i0) / 2 + .8, sl = Math.hypot(half, RR);
      for (const s of [-1, 1]) { const r = b(a1 - a0 + 1, .12, sl, new THREE.MeshLambertMaterial({ map: sh }), ac, RH + RR / 2, ic + s * half / 2); r.rotation.x = s * Math.atan2(RR, half); }
      b(a1 - a0 + 1.2, .25, .5, 0x6f8494, ac, RH + RR + .05, ic, root, false); }
    // name board on the roof edge facing the road
    const nt = tex(1024, 120, (g, w, h) => { g.fillStyle = "#1d6fb8"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `800 50px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("KHU BỒN CHỨA XĂNG DẦU NGẦM", w / 2, h / 2, w - 30); });
    b(12.4, 1.3, .12, 0xffffff, ac, RH - .2, i0 + .2, root, false); face(12.2, 1.2, nt, ac, RH - .2, i0 + .12);
    // low yellow railing on the open sides, NO FIRE sign, fire point with extinguishers and a sand box
    for (let a = a0 + 2; a <= a1 - 2; a += 2) b(.08, 1.0, .08, 0xe8c22a, a, .5, i0 + .1, root, false);
    b(a1 - a0 - 6, .08, .08, 0xe8c22a, ac + 1, 1.0, i0 + .1, root, false); b(a1 - a0 - 6, .08, .08, 0xe8c22a, ac + 1, .55, i0 + .1, root, false);
    const nf = tex(256, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d42a20"; g.fillRect(0, 0, w, 50); g.fillStyle = "#fff"; g.font = `900 32px ${F}`; g.textAlign = "center"; g.fillText("CẤM LỬA", w / 2, 37);
      g.fillStyle = "#d42a20"; g.font = `800 22px ${F}`; g.fillText("NGHIÊM CẤM HÚT THUỐC", w / 2, 90); g.fillText("VÀ SỬ DỤNG ĐIỆN THOẠI", w / 2, 122); });
    b(.08, 2.2, .08, 0x6f777c, a0 + 1, 1.1, i0 - .2, root, false); face(1.4, .9, nf, a0 + 1, 1.9, i0 - .26);
    b(1.6, .9, .5, 0xd42a20, a0 + 1.4, .45, i0 + 2.2); for (let k = 0; k < 3; k++) cyl(.16, .16, .7, 0xd42a20, a0 + 3 + k * .45, .35, i0 + 1.0, root, 10);
    b(1.4, .8, .8, 0xe8d6a0, a0 + 5.2, .4, i0 + 1.2); }

  const nAcross0 = root.children.length;   // (v64) Hải quan + Cảng vụ are set back ACROSS_SHIFT m from the road
  /* ================= (v57, street view 32–34 Nguyễn Trọng Kỷ) HẢI QUAN CỬA KHẨU CẢNG CAM RANH, across the road from the office =================
     4-storey cream block with maroon floor bands, set back behind a cream baluster fence; small white stele with a red roof,
     dark maroon name wall with gold letters, brown gate pillars with an expanding steel gate, cream guard booth;
     to its right (towards the port gate) a fenced empty lot with parked crane trucks and palms. Front faces the road (+i). */
  { const FI = -18.6, CR = 0xf1e6b2, MR = 0x7a2a2e;
    const kHQ0 = root.children.length;
    // paving + driveway
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(52, 30), new THREE.MeshLambertMaterial({ color: 0xcfcabb, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set(-17, .03, FI - 15); g.receiveShadow = true; root.add(g); }
    // cream baluster fence (left part)
    /* (v207, ảnh ledat) front fence: cream square pillars with a black solar lantern on top, dark green steel railings (spear tops)
       on a low cream curb, running from the phở shop corner to the stele platform */
    { const rT = tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#1f4a3f";
        g.fillRect(0, 10, w, 7); g.fillRect(0, h - 22, w, 7); for (let x = 6; x < w; x += 17) { g.fillRect(x, 2, 5, h - 8); g.beginPath(); g.moveTo(x - 2, 4); g.lineTo(x + 2.5, -4); g.lineTo(x + 7, 4); g.fill(); } });
      rT.wrapS = THREE.RepeatWrapping; const RM = new THREE.MeshLambertMaterial({ map: rT, transparent: true, alphaTest: .4, side: THREE.DoubleSide });
      const P = [-50, -44, -38, -32, -26, -20, -14.4];
      b(P[6] - P[0], .32, .45, 0xece3bf, (P[0] + P[6]) / 2, .16, FI, root, false);
      for (let k = 0; k < P.length; k++) { const a = P[k];
        b(.78, 2.15, .78, 0xf1ead0, a, 1.08, FI, root); b(.9, .12, .9, 0xe3d9b8, a, 2.2, FI, root, false);
        b(.42, .1, .42, 0x1d1e20, a, 2.31, FI, root, false); b(.36, .34, .36, 0x26282a, a, 2.53, FI, root, false); b(.3, .26, .37, 0xf0e8c8, a, 2.53, FI, root, false); b(.26, .26, .37, 0x2a2c2e, a, 2.53, FI, root, false);
        { const r = new THREE.Mesh(new THREE.ConeGeometry(.36, .2, 4), L(0x1d1e20)); r.rotation.y = Math.PI / 4; r.position.set(a, 2.8, FI); root.add(r); }
        if (k < P.length - 1) { const w = P[k + 1] - a - .78, m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.55), RM); m.material.map.repeat.set(w / 4.4, 1); m.position.set(a + .39 + w / 2, 1.08, FI); root.add(m); } } }
    /* (v164, ảnh ledat) front of the customs gate: the martyr stele of Liệt sĩ Nguyễn Trọng Kỷ on a grey granite platform with two red
       footed flower bowls, a long BLACK granite name wall with gold letters behind it, a white breeze-block panel, red granite gate pillars with lanterns */
    const WI = FI - 1.5;   // wall line, set back so the platform fits in front of it
    { const gT = tex(256, 256, (g, w, h) => { g.fillStyle = "#8d8f90"; g.fillRect(0, 0, w, h); const r = rng(64); for (let k = 0; k < 2500; k++) { g.fillStyle = ["#6f7173", "#a7a9aa", "#5c5e60", "#bfc0c0"][k % 4]; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = "rgba(60,60,60,.5)"; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
      gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(2.2, 1.1);
      b(8.4, .32, 4.0, new THREE.MeshLambertMaterial({ map: gT }), -9.6, .16, WI + 2.0); }
    // stele (v166, ảnh ledat cận cảnh): light speckled granite body with rounded shoulders and a stepped-out lower half, red ribbon with five
    // gold stars and white clouds, dark granite plaque with a gold border, big white lotus petals curling out at the foot, white-tiled
    // offering plinth with a front step, grey neck block, thick white eaves and a low red hip roof of small shingle tiles
    { const S0 = new THREE.Group(); S0.position.set(-10.2, .32, WI + 1.1); root.add(S0);
      const rr = rng(166), grT = tex(256, 256, (g, w, h) => { g.fillStyle = "#cfd0d0"; g.fillRect(0, 0, w, h); for (let k = 0; k < 4200; k++) { g.fillStyle = ["#e9e9e7", "#b4b6b7", "#f6f6f4", "#9fa2a4", "#dcdcda"][k % 5]; g.fillRect(rr() * w, rr() * h, 1.6, 1.6); } });
      grT.wrapS = grT.wrapT = THREE.RepeatWrapping; grT.repeat.set(.9, .9);
      const GR = new THREE.MeshLambertMaterial({ map: grT }), WT = 0xf5f4f0;
      const tileT = tex(256, 256, (g, w, h) => { g.fillStyle = "#f4f3ef"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9c6bd"; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
        g.fillStyle = "rgba(0,0,0,.04)"; for (let k = 0; k < 300; k++) g.fillRect(rr() * w, rr() * h, 3, 3); });
      tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; const TL = new THREE.MeshLambertMaterial({ map: tileT });
      // white-tiled plinth: wide low step all round, raised offering table in front of the body
      b(2.9, .16, 2.0, TL, 0, .08, .15, S0); b(2.0, .42, 1.0, TL, 0, .37, .45, S0); b(2.3, .22, 1.0, TL, 0, .27, -.25, S0);
      b(.55, .1, .6, TL, -1.15, .05, 1.0, S0); b(.55, .1, .6, TL, 1.15, .05, 1.0, S0);
      // granite body: extruded front profile
      { const sh = new THREE.Shape(), Y0 = .38, Y1 = 3.15, rc = .2;
        sh.moveTo(-1.02, Y0); sh.lineTo(1.02, Y0); sh.lineTo(1.02, 1.55); sh.lineTo(.9, 1.68); sh.lineTo(.9, Y1 - rc); sh.quadraticCurveTo(.9, Y1, .9 - rc, Y1);
        sh.lineTo(-.9 + rc, Y1); sh.quadraticCurveTo(-.9, Y1, -.9, Y1 - rc); sh.lineTo(-.9, 1.68); sh.lineTo(-1.02, 1.55); sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 6 });
        const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .9, uv.getY(i) * .9);
        const m = new THREE.Mesh(geo, GR); m.position.z = -.38; m.castShadow = true; m.receiveShadow = true; S0.add(m); }
      // white lotus at the foot: side petals curling outwards, smaller inner petals, heart-shaped centre petal, carved texture across the front
      const petal = (w, h, curl) => { const s = new THREE.Shape(); s.moveTo(-w * .2, 0); s.lineTo(w * .7, 0); s.quadraticCurveTo(w * .98, h * .35, w * .95 + curl * .5, h * .8); s.quadraticCurveTo(w + curl, h * 1.02, w * .7 + curl, h); s.quadraticCurveTo(w * .25, h * .95, -w * .2, h * .5); s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1, curveSegments: 6 }); };
      const PW = L(0xfbfbf8);
      for (const sg of [-1, 1]) {
        const p1 = new THREE.Mesh(petal(.5, .9, .14), PW); p1.scale.x = sg; p1.position.set(sg * .78, .46, .08); p1.castShadow = true; S0.add(p1);
        const p1b = p1.clone(); p1b.position.z = -.42; S0.add(p1b);
        const p2 = new THREE.Mesh(petal(.36, .58, .06), PW); p2.scale.x = sg; p2.position.set(sg * .36, .5, .15); S0.add(p2); }
      { const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.bezierCurveTo(.32, .18, .26, .52, 0, .62); hs.bezierCurveTo(-.26, .52, -.32, .18, 0, 0);
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: .08, bevelEnabled: false }), PW); m.position.set(0, .5, .2); S0.add(m); }
      { const lot = tex(256, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(150,150,145,.8)"; g.lineWidth = 3; for (const x of [52, 98, 158, 204]) { g.beginPath(); g.arc(x, 60, 20, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x, 60, 9, Math.PI * .2, Math.PI * 1.9); g.stroke(); } });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .6), new THREE.MeshLambertMaterial({ map: lot, transparent: true })); m.position.set(0, .85, .18); S0.add(m); }
      // dark granite plaque, gold border with corner hooks, gold inscription
      const plT = tex(512, 640, (g, w, h) => { g.fillStyle = "#3a403c"; g.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(rr() * w, rr() * h, 2, 2); }
        g.strokeStyle = "#b99a3c"; g.lineWidth = 3; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 2;
        for (const [x, y, sx, sy] of [[18, 18, 1, 1], [w - 18, 18, -1, 1], [18, h - 18, 1, -1], [w - 18, h - 18, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * 10, y + sy * 34); g.lineTo(x + sx * 34, y + sy * 34); g.lineTo(x + sx * 34, y + sy * 10); g.stroke(); }
        g.fillStyle = "#eab83a"; g.textAlign = "center"; g.textBaseline = "middle";
        const L2 = [["LIỆT SĨ", 30, 75], ["NGUYỄN TRỌNG KỶ", 54, 145], ["NGUYÊN CHỦ NHIỆM", 26, 228], ["BAN CHẤP HÀNH VIỆT MINH", 26, 282], ["KIÊM ỦY VIÊN QUÂN SỰ", 26, 336], ["HUYỆN CAM RANH", 26, 390], ["HY SINH: 14.02.1947", 26, 444], ["VÌ SỰ NGHIỆP", 26, 498], ["CHỐNG THỰC DÂN PHÁP XÂM LƯỢC", 24, 552]];
        for (const [t, s, y] of L2) { g.font = `${s > 40 ? 700 : 600} ${s}px ${F}`; g.fillText(t, w / 2, y, w - 60); } });
      b(1.16, 1.5, .04, 0x3a403c, 0, 1.98, .15, S0); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.46), new THREE.MeshLambertMaterial({ map: plT })); m.position.set(0, 1.98, .175); S0.add(m); }
      // red ribbon with five gold stars and white clouds (raised relief)
      { const rb = tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h);
          g.fillStyle = "#f6f6f2"; for (const s of [-1, 1]) { for (const [dx, dy, r] of [[0, 0, 24], [s * 18, -10, 18], [s * 30, 6, 16]]) { g.beginPath(); g.arc(256 + s * 215 + dx, 52 + dy, r, 0, 7); g.fill(); } }
          g.fillStyle = "#c8302a"; for (const [x0, x1, y0] of [[60, 160, 34], [140, 230, 22], [220, 292, 14], [282, 372, 22], [352, 452, 34]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0 - 6); g.lineTo(x1, y0 + 66); g.lineTo(x0, y0 + 72); g.closePath(); g.fill(); }
          g.fillStyle = "rgba(0,0,0,.18)"; for (const x of [160, 230, 282, 352]) g.fillRect(x - 2, 20, 4, 80);
          const star = (x, y, r) => { g.fillStyle = "#f3c43a"; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .42 : r, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); };
          star(256, 52, 32); for (const [x, r] of [[186, 17], [326, 17], [110, 15], [402, 15]]) star(x, 64, r); });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, .5), new THREE.MeshLambertMaterial({ map: rb, transparent: true, alphaTest: .4 })); m.position.set(0, 2.92, .17); S0.add(m); }
      // neck block, eaves, red hip roof of small shingle tiles
      b(1.55, .28, .55, GR, 0, 3.3, -.13, S0); b(1.75, .08, .65, 0xe6e6e3, 0, 3.47, -.13, S0);
      b(2.55, .17, 1.3, WT, 0, 3.6, -.13, S0); b(2.45, .06, 1.2, 0xdcdcd8, 0, 3.49, -.13, S0);
      { const W = 2.45, D = 1.2, H = .42, r = (W - D) / 2, y0 = 3.68, P = [[-W / 2, y0, D / 2], [W / 2, y0, D / 2], [W / 2, y0, -D / 2], [-W / 2, y0, -D / 2], [-r, y0 + H, 0], [r, y0 + H, 0]];
        const tris = [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4]], pos = [], uvs = [];
        for (const t of tris) for (const k of t) { const p = P[k]; pos.push(p[0], p[1], p[2]); uvs.push((p[0] + p[2]) * 2.2, (p[1] - y0) * 9); }
        const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); gg.computeVertexNormals();
        const rT = tex(128, 64, (g, w, h) => { g.fillStyle = "#6e1f22"; g.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const X = x * 32 + (y % 2) * 16, Y = y * 32; g.fillStyle = (x + y) % 3 ? "#7c2427" : "#8c2c2f"; g.fillRect(X + 1, Y + 1, 30, 29); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(X, Y + 28, 32, 4); g.fillRect(X, Y, 2, 30); } });
        rT.wrapS = rT.wrapT = THREE.RepeatWrapping;
        const rf = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ map: rT, side: THREE.DoubleSide })); rf.position.z = -.13; rf.castShadow = true; S0.add(rf);
        b(r * 2 + .1, .05, .08, 0x9c2c30, 0, y0 + H + .01, -.13, S0); }
      // offering things on the table: incense bowl, vase, cups
      cyl(.17, .13, .2, 0xf6f6f2, 0, .68, .6, S0, 12); cyl(.07, .1, .38, 0xf6f6f2, .42, .77, .55, S0, 10); cyl(.15, .06, .12, 0xf6f6f2, .42, 1.01, .55, S0, 10);
      for (const x of [-.42, .22]) cyl(.07, .06, .14, 0xf6f6f2, x, .65, .7, S0, 8); }
    let fuelShrubM = null;
    // red footed flower bowls with yellow-green shrubs
    for (const a of [-12.9, -6.9]) { const P = new THREE.Group(); P.position.set(a, .32, WI + 1.6); root.add(P);
      cyl(.62, .42, .5, 0xa8443a, 0, .4, 0, P, 16); { const t = new THREE.Mesh(new THREE.TorusGeometry(.6, .05, 6, 18), L(0x96392f)); t.rotation.x = Math.PI / 2; t.position.y = .65; P.add(t); }
      for (let k = 0; k < 3; k++) { const f = cyl(.07, .09, .18, 0x96392f, .32 * Math.cos(k * 2.09), .09, .32 * Math.sin(k * 2.09), P, 6); }
      { const sh = NATURE.shrub(P, 0, 0, 1.05, "green"); sh.position.y = .55; sh.scale.y = 1.25; if (!fuelShrubM) { fuelShrubM = sh.material.clone(); fuelShrubM.color.setRGB(1.3, 1.35, .75); } sh.material = fuelShrubM; }   // (v166) loose leafy shrub like the photo
      for (let k = 0; k < 3; k++) { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(.22, 0), L(0xb5bf4e)); q.position.set(Math.cos(k * 2.1) * .3, 1.25 + k * .15, Math.sin(k * 2.1) * .25); P.add(q); } }
    // black granite name wall with gold letters (behind the stele, running to the breeze-block panel)
    const hqT = tex(1400, 360, (g, w, h) => { const gr2 = g.createLinearGradient(0, 0, w, h); gr2.addColorStop(0, "#161718"); gr2.addColorStop(.5, "#26282a"); gr2.addColorStop(1, "#141516"); g.fillStyle = gr2; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,.06)"; for (let x = 0; x < w; x += 175) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      const gold = g.createLinearGradient(0, 0, 0, h); gold.addColorStop(0, "#f2d27a"); gold.addColorStop(1, "#c9993a"); g.fillStyle = gold; g.textAlign = "center"; g.textBaseline = "middle"; const cx = w * .6;
      g.font = `700 34px ${F}`; g.fillText("CỤC HẢI QUAN", cx, 42); g.fillText("CHI CỤC HẢI QUAN KHU VỰC XIII", cx, 88);
      g.font = `800 62px ${F}`; g.fillText("HẢI QUAN CỬA KHẨU", cx, 160); g.fillText("CẢNG CAM RANH", cx, 232);
      g.font = `600 22px ${F}`; g.fillText("SỐ 34 NGUYỄN TRỌNG KỶ, P. CAM LINH", cx, 290); g.fillText("TỈNH KHÁNH HÒA", cx, 324); });
    b(9.8, 2.5, .4, 0x18191a, -6.9, 1.25, WI); face(9.7, 2.45, hqT, -6.9, 1.27, WI + .21, 0);
    b(9.9, .12, .5, 0x2a2b2c, -6.9, 2.56, WI);
    b(6.0, .08, 1.6 + (FI - WI), 0xbdb8ad, -1.6 - 3.0 + 1.6, .04, (WI + FI) / 2 + .8);   // brick-paved strip in front of the wall's right end
    { const lt = tex(128, 128, (g, w, h) => { g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#b9b4a6"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 32 + 16, Y = y * 32 + 16; g.beginPath(); g.moveTo(X, Y - 11); g.lineTo(X + 11, Y); g.lineTo(X, Y + 11); g.lineTo(X - 11, Y); g.fill(); g.fillStyle = "#f2f0ea"; g.fillRect(X - 3, Y - 3, 6, 6); g.fillStyle = "#b9b4a6"; } }); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(4, 6);
      b(2.0, 2.4, .3, new THREE.MeshLambertMaterial({ map: lt }), -1.0, 1.2, WI + .05); b(2.1, .1, .4, 0xe8e4da, -1.0, 2.45, WI + .05); }
    // gate pillars + expanding gate + guard booth
    { const rg = new THREE.MeshPhongMaterial({ color: 0x6e2a26, specular: 0x553333, shininess: 50 });   // (v164, ảnh) tall red granite pillars, lantern on top
      for (const a of [.4, 8.2]) { b(1.1, 4.6, 1.1, rg, a, 2.3, FI); b(1.25, .12, 1.25, 0x5a2420, a, 4.66, FI); b(.5, .55, .5, 0x2b2b2b, a, 5.0, FI); b(.4, .4, .52, 0xf3ecd0, a, 5.0, FI, root, false); b(.7, .1, .7, 0x2b2b2b, a, 5.33, FI); } }
    { const gT = tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#d8dcde"; g.lineWidth = 4; g.strokeRect(2, 4, w - 4, h - 8); for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 24, h - 8); g.moveTo(x + 24, 8); g.lineTo(x, h - 8); g.stroke(); } });
      const m = face(7.2, 1.8, gT, 4.1, 1.0, FI, 0, root, true); m.material.alphaTest = .3; b(7.2, .12, .3, 0x6f777c, 4.1, .06, FI, root, false); }
    { const B = new THREE.Group(); B.position.set(10.9, 0, FI - 2.2); root.add(B);
      b(4.2, .9, 4.2, MR, 0, .45, 0, B); b(4.2, 2.3, 4.2, CR, 0, 2.05, 0, B); b(4.8, .35, 4.8, CR, 0, 3.4, 0, B); b(1.6, 1.3, .06, 0x5a4232, -.6, 1.9, 2.1, B, false); b(1.4, 1.2, .06, 0x3e5566, 1.1, 2.0, 2.12, B, false); }
    b(1.8, 2.2, .3, 0xece3bf, 13.9, 1.1, FI); b(.3, 2.2, 4, 0xece3bf, 14.8, 1.1, FI - 2, root, false);
    // warning sign on a post
    b(.08, 2.6, .08, 0x777777, 15.4, 1.3, FI + .2, root, false); { const t = new THREE.Mesh(new THREE.CircleGeometry(.45, 3), L(0xf2c230)); t.position.set(15.4, 2.6, FI + .26); t.rotation.z = Math.PI / 2; root.add(t); }
    // 4-storey main block (front texture: cream with maroon floor bands, window bays)
    const a0 = -34, a1 = 3, i0 = -30, i1 = -44, NF = 4, FH = 3.5, H = NF * FH + .9, W = a1 - a0, Dp = i0 - i1;
    const fT = (wm, bays) => tex(1600, 640, (g, w, h) => { const Y = y => h - y * h / H, M = w / wm; g.fillStyle = "#f1e6b2"; g.fillRect(0, 0, w, h);
      for (let f = 0; f < NF; f++) { const y = f * FH; g.fillStyle = "#7a2a2e"; g.fillRect(0, Y(y + FH - .05), w, .28 * h / H);
        for (let k = 0; k < bays; k++) { const x = (k + .5) * wm / bays, ww = f === 0 && k === Math.floor(bays / 2) ? 3.2 : 2.1; g.fillStyle = "#e9dca0"; g.fillRect((x - ww / 2 - .25) * M, Y(y + 2.75), (ww + .5) * M, 2.0 * h / H);
          g.fillStyle = "#3b4650"; g.fillRect((x - ww / 2) * M, Y(y + 2.6), ww * M, 1.7 * h / H); g.fillStyle = "#e9dca0"; for (let q = 1; q < 3; q++) g.fillRect((x - ww / 2 + q * ww / 3) * M - 2, Y(y + 2.6), 4, 1.7 * h / H); } }
      g.fillStyle = "#7a2a2e"; g.fillRect(0, Y(H - .1), w, 6); });
    b(W, H, Dp, CR, (a0 + a1) / 2, H / 2, (i0 + i1) / 2);
    face(W, H, fT(W, 11), (a0 + a1) / 2, H / 2, i0 + .03, 0); face(Dp, H, fT(Dp, 4), a1 + .03, H / 2, (i0 + i1) / 2, Math.PI / 2); face(Dp, H, fT(Dp, 4), a0 - .03, H / 2, (i0 + i1) / 2, -Math.PI / 2);
    b(W + .4, .5, Dp + .4, 0xece0a8, (a0 + a1) / 2, H + .25, (i0 + i1) / 2);
    // steel stair tower on the right end (street view), entrance canopy
    for (let k = 0; k < 6; k++) b(.08, H, .08, 0x8a9298, a1 + .8 + (k % 2) * 2, H / 2, i0 - 2 - Math.floor(k / 2) * 3, root, false);
    for (let y = 1.2; y < H; y += 1.75) b(2.2, .06, 6, 0x8a9298, a1 + 1.8, y, i0 - 5, root, false);
    /* (v207, ảnh ledat) entrance: dark fascia canopy edged in maroon, two dark red granite pillars, glazed doors in dark frames, red granite steps */
    { const ax = (a0 + a1) / 2 + 1, rg = new THREE.MeshPhongMaterial({ color: 0x5e2622, specular: 0x442222, shininess: 60 });
      b(8.6, .85, 3.4, 0x232528, ax, 4.0, i0 + 1.7); b(8.7, .1, 3.5, MR, ax, 3.55, i0 + 1.7, root, false); b(8.7, .1, 3.5, MR, ax, 4.47, i0 + 1.7, root, false); b(8.3, .04, 3.1, 0xe9e4d6, ax, 3.5, i0 + 1.7, root, false);
      for (const d of [-2.35, 2.35]) b(.75, 3.55, .75, rg, ax + d, 1.78, i0 + .45);
      const dT = tex(512, 384, (g, w, h) => { g.fillStyle = "#1e2226"; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#3d4a55"); gr.addColorStop(.6, "#56646f"); gr.addColorStop(1, "#2d363e"); g.fillStyle = gr;
        for (let k = 0; k < 4; k++) { g.fillRect(10 + k * 124, 10, 114, 100); g.fillRect(10 + k * 124, 120, 114, h - 130); } g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(40, 140, 30, 200); g.fillRect(300, 140, 18, 200); g.fillStyle = "#9aa3a8"; g.fillRect(244, 220, 4, 60); g.fillRect(264, 220, 4, 60); });
      face(3.95, 3.2, dT, ax, 1.6 + .75, i0 + .05, 0);
      for (const d of [-3.3, 3.3]) { const m = face(1.4, 3.0, dT, ax + d, 1.5 + .75, i0 + .05, 0); }
      const sc = 0x7a3b33; b(7.2, .75, 1.3, sc, ax, .375, i0 + .65);
      for (let k = 1; k <= 4; k++) b(7.2 + k * .2, .75 - .15 * k, .36, sc, ax, (.75 - .15 * k) / 2, i0 + 1.3 + .36 * (k - .5));
      b(.05, .9, 2.0, 0x8a9298, ax - 3.55, 1.2, i0 + 1.9, root, false); b(.05, .9, 2.0, 0x8a9298, ax + 3.55, 1.2, i0 + 1.9, root, false); }
    // coat of arms over the entrance
    { const c = cyl(.75, .75, .12, 0xc8352b, (a0 + a1) / 2 + 1, H - 1.2, i0 + .1, root, 20); c.rotation.x = Math.PI / 2; const s2 = cyl(.45, .45, .14, 0xe3c25a, (a0 + a1) / 2 + 1, H - 1.2, i0 + .12, root, 5); s2.rotation.x = Math.PI / 2; }
    // flag poles, big shade tree, palms
    // (v207, ảnh) three stainless flag poles in front of the entrance: national flag, Party flag, national flag
    { const ax = (a0 + a1) / 2 + 1, star = (g, x, y, r) => { g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .38 : r, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + q * Math.cos(an), y + q * Math.sin(an)); } g.fill(); };
      const vn = tex(192, 128, (g, w, h) => { g.fillStyle = "#d8261d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21f"; star(g, w / 2, h / 2 + 4, 40); });
      const party = tex(192, 128, (g, w, h) => { g.fillStyle = "#d8261d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd21f"; g.fillStyle = "#ffd21f"; g.lineWidth = 9; g.beginPath(); g.arc(52, 52, 28, Math.PI * .15, Math.PI * 1.25); g.stroke();
        g.save(); g.translate(52, 52); g.rotate(-Math.PI / 4); g.fillRect(-5, -30, 10, 56); g.fillRect(-16, -34, 32, 12); g.restore(); });
      [[-3, vn], [0, party], [3, vn]].forEach(([d, t], k) => { const a = ax + d, i = FI - 4.6; cyl(.06, .08, 10, 0xd3d7da, a, 5, i, root, 8); { const k2 = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), L(0xd3d7da)); k2.position.set(a, 10.05, i); root.add(k2); }
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2, 6, 1), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); const p = fl.geometry.attributes.position; for (let q = 0; q < p.count; q++) p.setZ(q, Math.sin((p.getX(q) + .9) * 2.6 + k) * .12 * (p.getX(q) + .9));
        fl.geometry.computeVertexNormals(); fl.position.set(a + .92, 9.3, i); root.add(fl); }); }
    { const t = new THREE.Group(); t.position.set(-30, 0, FI - 4); root.add(t); NATURE.tree(t, 0, 0, 1.1, { kind: "big", seed: 0 }); }   // (v132)
    { const t = new THREE.Group(); t.position.set(-19.6, 0, FI - 2.6); root.add(t); NATURE.tree(t, 0, 0, 1.0, { kind: "big", seed: 1 }); }   // (v207, ảnh) big tree in front of the entrance, left of the stele
    { const t = new THREE.Group(); t.position.set(-5, 0, FI - 5); root.add(t); NATURE.tree(t, 0, 0, 1.0, { kind: "street", seed: 2 }); }   // (v207) phượng behind the stele
    let pS = 11; const palm = (a, i, h) => { const p = coconutPalm(h * 1.05, pS++); p.position.set(a, 0, i); root.add(p); };   // (v132) realistic coconut palm
    palm(-2, FI - 7, 4);   // (v207) the palm left of the stele gave way to the big tree (ảnh)
    // (v91) ảnh ledat chụp từ giữa VP Cảng: Hải quan lệch sang trái; bên phải là bãi đất xe cẩu, quán mái bạt sọc xanh, tiệm tạp hóa mái xanh ngọc
    for (let k = kHQ0; k < root.children.length; k++) root.children[k].position.x -= 20;
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(27.4, 40), new THREE.MeshLambertMaterial({ color: 0xc9ae86, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set(8.7, .03, FI - 19.5); g.receiveShadow = true; root.add(g); }
    // yellow truck cranes parked in the yard (boom folded), a dark dump truck
    const crane = (a, i, r) => { const t = new THREE.Group(); t.position.set(a, 0, i); t.rotation.y = r; root.add(t);
      b(11.5, .9, 2.5, 0x3a3e42, 0, 1.05, 0, t); b(2.3, 2.1, 2.6, 0xe8b01e, 5.1, 2.1, 0, t); b(.06, .9, 2.2, 0x22313b, 6.27, 2.6, 0, t, false);
      b(3.4, 1.7, 2.5, 0xe8b01e, -1.6, 2.35, 0, t); b(1.3, 1.3, 1.1, 0xe8b01e, -.2, 2.7, -.8, t);
      const bm = b(10.5, 1.0, 1.0, 0xf0c020, 1.4, 3.55, .5, t); bm.rotation.z = .03; b(10.6, .12, 1.02, 0xd8341f, 1.4, 3.0, .5, t, false); b(.8, .7, .5, 0x3a3e42, 6.5, 3.4, .5, t);
      for (const x of [-4.4, -2.8, 1.6, 3.2, 4.8]) for (const z of [-1.1, 1.1]) { const w = cyl(.55, .55, .45, 0x1b1c1e, x, .55, z, t, 12); w.rotation.x = Math.PI / 2; } };
    crane(-1, FI - 16, Math.PI / 2 - .05); crane(3.6, FI - 19, Math.PI / 2 + .08);
    { const t = new THREE.Group(); t.position.set(-2.5, 0, FI - 33); t.rotation.y = Math.PI / 2; root.add(t); b(2.3, 2.4, 2.5, 0x2c3a4a, 3.2, 1.8, 0, t); b(5.4, 1.6, 2.5, 0x4a5058, -1, 2.0, 0, t);
      for (const x of [-2.6, -1.2, 3.2]) for (const z of [-1.1, 1.1]) { const w = cyl(.5, .5, .4, 0x1b1c1e, x, .5, z, t, 10); w.rotation.x = Math.PI / 2; } }
    // (v99, ảnh thật ledat) CỬA HÀNG MỸ HƯNG – 32 Nguyễn Trọng Kỷ, sát hẻm cạnh Cảng vụ: 1 tầng, tường xám, cửa cuốn, dải mái tôn sẫm có ô cửa thoáng,
    //   bảng xanh "MỸ HƯNG – Sản phẩm YẾN SÀO KHÁNH HÒA" bên trái, bảng đỏ trắng "BIVINA EXPORT · MỸ HƯNG" bên phải, băng rôn khai trương,
    //   dù cà phê đỏ và xanh, ghế nhựa xanh, kệ hàng, xe máy đỗ trước, cây xoài lớn bên phải, dừa và hàng rào cây bên trái.
    { const A0 = 5.2, A1 = 22.2, I0 = FI - 3.2, I1 = FI - 13.5, E = 3.7, ac = (A0 + A1) / 2, ic = (I0 + I1) / 2, D = I0 - I1, W = A1 - A0;
      // forecourt (concrete, a step above the road shoulder)
      b(W + 1, .15, I0 - FI + 3.6, 0xbdb8ad, ac, .075, (I0 + FI + .4) / 2, root, false);
      // body: grey walls, dark interior, roll-up shutters
      b(W, E, .25, 0x8d9296, ac, E / 2, I1 + .12); for (const a of [A0, A1]) b(.25, E, D, 0x8d9296, a, E / 2, ic);
      b(W - .4, .1, D - .3, 0x4a4f53, ac, E - .05, ic, root, false);   // ceiling
      b(W - .5, E - .2, .1, 0x2b2f33, ac, (E - .2) / 2, I1 + .4, root, false);   // dark back of the shop
      const shut = tex(64, 128, (g, w, h) => { g.fillStyle = "#c9ccce"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(0, y, w, 2); } });
      const bays = [[A0, A0 + 4.2, 1], [A0 + 4.2, A0 + 8.6, 0], [A0 + 8.6, A0 + 12.8, 1], [A0 + 12.8, A1, 0]];
      for (const [x0, x1, closed] of bays) { if (closed) face(x1 - x0 - .3, E - .3, shut, (x0 + x1) / 2, (E - .3) / 2, I0 + .02, 0); }
      for (let k = 0; k <= 4; k++) b(.45, E, .45, 0x5b6166, k < 4 ? bays[k][0] + (k ? 0 : .2) : A1 - .2, E / 2, I0);   // dark grey square pillars
      // dark metal fascia with a row of small vent windows
      const fas = canvasTex(512, 64, (g, w, h) => { g.fillStyle = "#3b4045"; g.fillRect(0, 0, w, h); for (let x = 6; x < w; x += 32) { g.fillStyle = "#1e2226"; g.fillRect(x, 16, 24, 32); g.strokeStyle = "#7d858b"; g.lineWidth = 2; g.strokeRect(x, 16, 24, 32); } }, [3, 1]);
      b(W + .6, .9, .2, L(0xffffff, { map: fas }), ac, E + .45, I0 + .1);
      b(W + .6, .12, D + .6, 0x4c5156, ac, E + .95, ic, root);   // flat roof
      // signboards on the fascia: blue Yến sào (left) and red/white BIVINA (right)
      const sY = tex(1024, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#2f86d8"); gr.addColorStop(1, "#1e5fbf"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffd23a"; g.fillRect(0, h - 16, w, 16); g.fillStyle = "#e8f4ff"; g.beginPath(); g.arc(80, 90, 52, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1e5fbf"; g.font = `800 22px ${F}`; g.textAlign = "center"; g.fillText("YẾN", 80, 84); g.fillText("SÀO", 80, 108);
        g.fillStyle = "#e3261f"; g.font = `900 92px ${F}`; g.textAlign = "center"; g.fillText("MỸ HƯNG", 590, 96); g.fillStyle = "#ffffff"; g.font = `700 34px ${F}`; g.fillText("Sản phẩm YẾN SÀO KHÁNH HÒA", 590, 146);
        g.font = `600 18px ${F}`; g.fillStyle = "#ffe14a"; g.fillText("ĐT: 098 700702", 900, 176); });
      const sB = tex(1024, 220, (g, w, h) => { g.fillStyle = "#f6f4f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#9e1b22"; g.beginPath(); g.moveTo(0, 0); g.lineTo(560, 0); g.lineTo(470, h); g.lineTo(0, h); g.fill();
        g.fillStyle = "#e9b04a"; for (let k = 0; k < 9; k++) { g.save(); g.translate(250, 70); g.rotate(-1.2 + k * .3); g.fillRect(0, -3, 220, 6); g.restore(); }
        g.fillStyle = "#f6f4f0"; g.fillRect(232, 26, 36, 60); g.fillStyle = "#9e1b22"; g.fillRect(238, 40, 24, 8); g.fillRect(238, 60, 24, 8); g.fillStyle = "#f6f4f0"; g.beginPath(); g.moveTo(222, 30); g.lineTo(250, 8); g.lineTo(278, 30); g.fill();
        g.fillStyle = "#f6f4f0"; g.fillRect(40, 96, 420, 74); g.fillStyle = "#9e1b22"; g.font = `900 70px ${F}`; g.textAlign = "center"; g.fillText("BIVINA", 250, 158); g.fillStyle = "#f6f4f0"; g.font = `700 20px ${F}`; g.fillText("EXPORT", 250, 196);
        g.fillStyle = "#c3161c"; g.font = `900 64px ${F}`; g.fillText("MỸ HƯNG", 770, 100); g.fillStyle = "#333"; g.font = `600 20px ${F}`; g.fillText("32 Nguyễn Trọng Kỷ, Phường Cam Linh", 770, 140); g.fillText("ĐT: 0967 007 402", 770, 168); });
      const SW1 = W * .52, SW2 = W - SW1;
      b(SW1, 1.9, .14, 0x1e5fbf, A0 + SW1 / 2, E + 1.55, I0 + .14); face(SW1 - .1, 1.8, sY, A0 + SW1 / 2, E + 1.55, I0 + .23, 0);
      b(SW2, 2.1, .14, 0xf6f4f0, A1 - SW2 / 2, E + 1.65, I0 + .14); face(SW2 - .1, 2.0, sB, A1 - SW2 / 2, E + 1.65, I0 + .23, 0);
      // grand-opening banner under the fascia
      const kt = tex(1024, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#f7c548"); gr.addColorStop(.5, "#fde58a"); gr.addColorStop(1, "#f29a2e"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = "#9b3a12"; g.beginPath(); g.ellipse(110, 80, 80, 50, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#c3161c"; g.font = `900 52px ${F}`; g.textAlign = "center"; g.fillText("TƯNG BỪNG KHAI TRƯƠNG", 540, 62, 680);
        g.fillStyle = "#1d5c2e"; g.font = `800 38px ${F}`; g.fillText("TẶNG TRÀ MÍA HOẶC TRÀ SỮA", 540, 110, 680); g.fillStyle = "#c3161c"; g.font = `700 22px ${F}`; g.fillText("TỪ 17/11 ĐẾN 21/11", 540, 146);
        for (let k = 0; k < 3; k++) { g.fillStyle = ["#8ec63f", "#e24a8a", "#f29a2e"][k]; g.fillRect(890 + k * 40, 40, 30, 80); } });
      face(7.4, 1.15, kt, A0 + 8.2, E - .75, I0 + .3, 0);
      // goods rack, drinks fridge, tables and blue plastic chairs, two café umbrellas
      const goods = [0xd8341f, 0xf2a33a, 0x2fae5a, 0x2f5fb8, 0xf4f4f0, 0xe84a8a];
      { b(1.3, 1.9, .6, 0x7a7f84, A0 + 6.6, .95, I0 + .6); for (let y = .35; y < 1.9; y += .45) for (let k = 0; k < 3; k++) b(.36, .32, .4, goods[(k + Math.round(y * 3)) % 6], A0 + 6.2 + k * .4, y + .15, I0 + .75, root, false); }
      b(.8, 1.9, .7, 0x2f6fb8, A0 + 5.2, .95, I0 - .8); b(.6, 1.3, .04, 0xbfe0f0, A0 + 5.2, 1.1, I0 - .43, root, false);
      const umb = (a, i, col, txt) => { cyl(.04, .04, 2.6, 0xcfcfcf, a, 1.3, i, root, 6); const u = new THREE.Mesh(new THREE.ConeGeometry(1.9, .6, 10, 1, true), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })); u.position.set(a, 2.65, i); u.castShadow = true; root.add(u);
        const v = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, .28, 10, 1, true), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })); v.position.set(a, 2.24, i); root.add(v); };
      umb(A0 + 7.8, FI - .6, 0x8e1f2a); umb(A0 + 11.6, FI - .9, 0x1f5a35);
      for (const [a, i] of [[A0 + 11.2, I0 + 1.1], [A0 + 13.8, I0 + 1.0], [A0 + 15.4, I0 + 1.4]]) { b(.7, .05, .7, 0xd9dcdc, a, .72, i, root, false); cyl(.03, .03, .7, 0x888888, a, .36, i, root, 6);
        for (const [dx, di] of [[-.6, 0], [.6, .1], [0, .6]]) { b(.42, .05, .42, 0x2a4fd0, a + dx, .45, i + di, root, false); b(.42, .45, .05, 0x2a4fd0, a + dx, .68, i + di + (di ? .2 : -.2), root, false); for (const s of [-.17, .17]) b(.04, .45, .04, 0x2a4fd0, a + dx + s, .22, i + di, root, false); } }
      // motorbikes parked in front of the left bays
      for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.set(A0 + 1 + k * .9, 0, I0 + 1.4); g.rotation.y = .25; root.add(g);
        b(.28, .45, 1.5, [0x2a2d31, 0x9aa0a6, 0x7a1f24, 0x2f3f6a][k], 0, .6, 0, g); b(.3, .22, .7, 0x1c1c1c, 0, .92, .2, g, false);
        for (const z of [-.6, .6]) { const w = cyl(.3, .3, .1, 0x1b1c1e, 0, .3, z, g, 10); w.rotation.z = Math.PI / 2; } }
      // standing banners, red/white no-entry sign pole on the left corner, hedge along the road on the left
      const sd = tex(128, 320, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c3161c"; g.font = `800 22px ${F}`; g.textAlign = "center"; g.fillText("CHO THUÊ", w / 2, 60); g.fillText("XE MÁY", w / 2, 88); g.font = `900 40px ${F}`; g.fillText("79K", w / 2, 150);
        g.fillStyle = "#6b3b1a"; g.font = `700 20px ${F}`; g.fillText("Cơm tấm", w / 2, 210); g.fillText("Cà phê", w / 2, 240); });
      face(.8, 1.9, sd, A0 + .3, .95, FI - .6, 0);
      cyl(.05, .05, 3.2, 0xf4f4f0, A0 - .4, 1.6, FI + .2, root, 6); for (let y = .2; y < 2.6; y += .5) cyl(.055, .055, .25, 0xd8322b, A0 - .4, y, FI + .2, root, 6);
      { const s = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .04, 18), L(0xd8322b)); s.rotation.x = Math.PI / 2; s.position.set(A0 - .4, 3.1, FI + .22); root.add(s); b(.5, .1, .02, 0xffffff, A0 - .4, 3.1, FI + .25, root, false); }
      b(8.5, 1.1, 1.1, 0x4f7f3a, A0 - 5.2, .55, FI + .3); b(8.5, .12, 1.15, 0xd8322b, A0 - 5.2, .06, FI + .9, root, false);
      // big mango trees on the right (in front of the shop and at the lane corner), coconut palms behind on the left
      const mango = (a, i, s) => NATURE.tree(root, a, i, s * 1.1, { kind: "shade", seed: 2 });   // (v132) realistic tree
      mango(A1 + .6, FI - .6, .85);   // (one big mango at the lane corner, the BIVINA sign stays visible)
      palm(A0 - 2.5, FI - 4, 9); palm(A0 + 4.5, I1 - 2.5, 8);
    }
  }

  /* ================= (v57b, street view 28–30 Nguyễn Trọng Kỷ) CẢNG VỤ HÀNG HẢI NHA TRANG – Đại diện Cam Ranh, across the road from VP Dacinco =================
     On the corner of a side street (no. 30) next to the Hải quan lot: 2-storey white / mint building with an orange tiled hip roof, a long
     upper balcony on round columns with plant pots, brown timber doors and windows; white fence pillars with ball caps, blue steel bars,
     blue sliding gate, brown name board, three flag poles, big street trees and a red-white post at the corner. Front faces the road (+i). */
  { const FI = -18.6, SA0 = 22.6, SA1 = 27.4;
    // side street (hẻm số 30)
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(SA1 - SA0, 60), new THREE.MeshLambertMaterial({ color: 0x9c9a94, polygonOffset: true, polygonOffsetFactor: -3 })); g.rotation.x = -Math.PI / 2; g.position.set((SA0 + SA1) / 2, .035, FI - 28); g.receiveShadow = true; root.add(g); }
    b(.25, 2.4, .25, 0xd8322b, SA1 + .4, 1.2, FI + .4, root, false); for (let y = .3; y < 2.4; y += .6) b(.27, .3, .27, 0xf4f4f0, SA1 + .4, y, FI + .4, root, false);
    // paving inside
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(22, 24), new THREE.MeshLambertMaterial({ color: 0xd3cfc4, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set(39, .03, FI - 12); g.receiveShadow = true; root.add(g); }
    // fence: low white wall, white pillars with ball caps, blue bars; side fence along the street
    const fA0 = 28, fA1 = 50, gA0 = 33.4, gA1 = 38.2;
    const fseg = (a0, a1, i, side) => { const Lg = a1 - a0; const c = side ? [i, (a0 + a1) / 2] : [(a0 + a1) / 2, i];
      const wl = b(side ? .3 : Lg, .7, side ? Lg : .3, 0xf2f2ee, side ? i : (a0 + a1) / 2, .35, side ? (a0 + a1) / 2 : i, root, false);
      b(side ? .08 : Lg, .06, side ? Lg : .08, 0x2a5fb0, side ? i : (a0 + a1) / 2, 1.85, side ? (a0 + a1) / 2 : i, root, false);
      for (let t = .15; t < Lg; t += .22) b(.04, 1.15, .04, 0x2a5fb0, side ? i : a0 + t, 1.28, side ? a0 + t : i, root, false); };
    const pil = (a, i) => { b(.7, 2.4, .7, 0xf4f4f0, a, 1.2, i); b(.85, .15, .85, 0xe9e9e4, a, 2.45, i, root, false); const s2 = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 8), L(0xf8f8f4)); s2.position.set(a, 2.8, i); root.add(s2); };
    fseg(gA1 + .5, fA1, FI); fseg(fA0, gA0 - 4.4, FI);
    for (let a = gA1 + .5; a <= fA1 + .01; a += (fA1 - gA1 - .5) / 3) pil(a, FI);
    pil(fA0, FI); pil(gA0 - 4.4, FI); pil(gA0 - .3, FI);
    for (const i of [FI - 8, FI - 16, FI - 24]) pil(fA0, i);
    fseg(FI - 24, FI, fA0, true);
    // brown name board between two pillars (left of the gate)
    { const nT = tex(768, 384, (g, w, h) => { g.fillStyle = "#9a5a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e3c25a"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#f3d27a"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = `700 30px ${S}`; g.fillText("CỤC HÀNG HẢI VÀ ĐƯỜNG THỦY VIỆT NAM", w / 2, 44, w - 40); g.font = `800 40px ${S}`; g.fillText("CẢNG VỤ HÀNG HẢI NHA TRANG", w / 2, 96, w - 40);
        g.font = `800 40px ${S}`; g.fillText("ĐẠI DIỆN", w * .27, 172); g.fillText("ĐẠI DIỆN", w * .73, 172); g.fillText("CAM RANH", w * .27, 226); g.fillText("TRƯỜNG SA", w * .73, 226);
        g.font = `600 22px ${S}`; g.fillText("Đ/c: 28 Nguyễn Trọng Kỷ - Cam Linh - Khánh Hòa", w / 2, 300); g.fillText("ĐT: 0258.3854.xxx  -  Fax: 0258.3851.xxx", w / 2, 336); });
      b(3.4, 2.0, .2, 0x7a4a2e, gA0 - 2.35, 1.2, FI); face(3.3, 1.9, nT, gA0 - 2.35, 1.2, FI + .11, 0); }
    // blue sliding gate (blue lower panel, blue bars above)
    b(gA1 - gA0, .9, .1, 0x2a5fb0, (gA0 + gA1) / 2, .55, FI); for (let a = gA0 + .1; a < gA1; a += .2) b(.04, 1.4, .04, 0x2a5fb0, a, 1.7, FI, root, false); b(gA1 - gA0, .08, .08, 0x2a5fb0, (gA0 + gA1) / 2, 2.4, FI, root, false);
    pil(gA1 + .1, FI);
    // building: 2 storeys, recessed mint walls behind a white frame, front upper balcony on round columns, orange hip roof
    const a0 = 30, a1 = 49, i0 = -27, i1 = -39, FH = 3.6, W = a1 - a0, D = i0 - i1, ac = (a0 + a1) / 2, ic = (i0 + i1) / 2;
    b(W, FH * 2, D - 2.4, 0xbfe3d6, ac, FH, ic - 1.2);                                          // mint core, set back 2.4 behind the balcony line
    for (const a of [a0 + .3, a1 - .3]) b(.6, FH * 2, D, 0xf4f4f0, a, FH, ic);                   // white end walls
    b(W, .35, 2.6, 0xf4f4f0, ac, FH, i0 - 1.25); b(W + .3, .6, .3, 0xf4f4f0, ac, FH + .2, i0 - .05, root, false);   // balcony slab + white edge band
    for (let a = a0 + 1.8; a < a1 - 1; a += 3.1) { cyl(.22, .22, FH * 2, 0xf4f4f0, a, FH, i0 - .3, root, 12); }
    for (let a = a0 + .7; a < a1 - .5; a += .25) b(.04, .9, .04, 0x2a5fb0, a, FH + .85, i0 - .15, root, false); b(W - 1, .06, .06, 0x2a5fb0, ac, FH + 1.3, i0 - .15, root, false);
    for (let a = a0 + 1.5; a < a1 - 1; a += 1.6) { const p2 = new THREE.Mesh(new THREE.SphereGeometry(.35, 7, 5), L(0x4f8a3e)); p2.position.set(a, FH + 1.6, i0 - .3); root.add(p2); }
    b(W + .4, .45, D + .4, 0xf4f4f0, ac, FH * 2 + .2, ic);                                       // eave band
    { const rg = new THREE.ConeGeometry(1, 1, 4, 1); rg.rotateY(Math.PI / 4); const r = new THREE.Mesh(rg, L(0xd86a3a)); r.scale.set((W + 2) / 1.414, 2.6, (D + 2) / 1.414); r.position.set(ac, FH * 2 + .45 + 1.3, ic); r.castShadow = true; root.add(r); }
    const wood = 0x8a3e22;
    for (const [a, y] of [[a0 + 3.4, 1.4], [a0 + 7.2, 1.4], [a1 - 7, 1.4], [a1 - 3.4, 1.4], [a0 + 3.4, FH + 1.6], [a0 + 7.2, FH + 1.6], [ac + 2.5, FH + 1.6], [a1 - 3.4, FH + 1.6]]) { b(1.8, 2.3, .06, 0xf4f4f0, a, y, i0 - 2.42, root, false); b(1.5, 2.1, .08, wood, a, y, i0 - 2.43, root, false); }
    b(2.2, 2.6, .08, wood, ac, 1.3, i0 - 2.43, root, false);                                     // main door
    // entrance porch canopy with a small balcony on top (centre)
    b(4.6, .3, 3.2, 0xf4f4f0, ac - 1, 3.2, i0 + .6); for (const d of [-2, 2]) b(.3, 3.2, .3, 0xf4f4f0, ac - 1 + d, 1.6, i0 + 2);
    b(4.6, 1.1, .12, 0xf4f4f0, ac - 1, 3.9, i0 + 2.1, root, false);
    // flag poles (front left) and big street trees on the sidewalk
    for (const [a, c] of [[30.5, 0xd8322b], [31.6, null], [32.7, null]]) { cyl(.05, .06, 9, 0xd9d9d9, a, 4.5, FI - 4, root, 6); if (c) b(1.6, 1.05, .03, c, a + .82, 8.3, FI - 4, root, false); }
    const tree = (a, i, s) => NATURE.tree(root, a, i, s * .82);   // (v121) realistic tree
    tree(40.5, FI + 1.6, 1.15); tree(29, FI + 1.4, 1); tree(48.5, FI - 4, 1);
    for (const a of [44, 46]) { const t = new THREE.Group(); t.position.set(a, 0, i0 + 4); root.add(t); cyl(.13, .17, 5, 0x9a8a6e, 0, 2.5, 0, t, 7);
      for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(2.4, .05, .45), L(0x4f8a3a)); f.geometry.translate(1.2, 0, 0); f.position.set(0, 5, 0); f.rotation.set(0, k * .9, -.4); t.add(f); } }
    motorbike(36.5, FI + 1.2, 1.1, 0x2a2e30);
    /* ================= (v207, ảnh ledat) góc Nguyễn Trãi: hẻm/đường Nguyễn Trãi, QUÁN PHỞ BÚN GÀ TA sát vách Hải quan, VP CÔNG TY TNHH CHẾ BIẾN DĂM GỖ ĐẠI THẮNG
       (số 36 Nguyễn Trọng Kỷ, đối diện Mãi Tín) bên kia hẻm. a = final along, J(i) = across-side inward before the 4 m set-back ================= */
    { const J = i => i + 4, RE = -19.2;
      const flat = (w, d, col, a, i, y = .03) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(w), Math.abs(d)), new THREE.MeshLambertMaterial({ color: col, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(a, y, J(i)); m.receiveShadow = true; root.add(m); return m; };
      const bb = (w, h, d, c, a, y, i, sh = true) => b(w, h, d, c, a, y, J(i), root, sh);
      const fc = (w, h, t, a, y, i, ry = 0, tr = false) => face(w, h, t, a, y, J(i), ry, root, tr);
      // Nguyễn Trãi street (worn concrete / dirt) running back from Nguyễn Trọng Kỷ
      { const dT = tex(256, 1024, (g, w, h) => { g.fillStyle = "#a39a8a"; g.fillRect(0, 0, w, h); const r = rng(208);
          for (let k = 0; k < 900; k++) { g.fillStyle = ["rgba(120,110,95,.25)", "rgba(190,182,166,.3)", "rgba(90,82,70,.2)", "rgba(210,205,195,.35)"][k % 4]; g.fillRect(r() * w, r() * h, 2 + r() * 10, 2 + r() * 8); }
          for (const x0 of [70, 100, 156, 186]) { g.strokeStyle = "rgba(85,76,64,.32)"; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x0 + Math.sin(y * .011 + x0) * 9, y); g.stroke(); }
          for (let k = 0; k < 120; k++) { g.fillStyle = k % 3 ? "#d8d4cc" : "#6f675b"; g.fillRect(r() * w, r() * h, 3, 2); }
          g.fillStyle = "rgba(160,150,132,.6)"; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 84), new THREE.MeshLambertMaterial({ map: dT, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(-89, .03, J(RE - 42)); m.receiveShadow = true; root.add(m); }
      flat(13, 3.4, 0x9f9686, -89, RE - 1.4, .032);   // (v209, ảnh ledat) dirt road with tyre ruts, stones, puddles   // (v208, ledat) wider Nguyễn Trãi, worn dirt-concrete
      for (const [a, i, w, d] of [[-90.5, -30, 3, 2], [-87, -38, 2.2, 1.4], [-91, -47, 2.6, 1.6], [-88, -58, 3.4, 1.8]]) { const m = flat(w, d, 0x7d8a90, a, i, .037); m.material.transparent = true; m.material.opacity = .55; }
      /* ---------- QUÁN PHỞ (a -84 .. -73.6): open-front shed, dark corrugated back wall, sloping tin roof, bamboo corner panel ---------- */
      { const A0 = -84, A1 = -73.6, IF = -22.2, IB = -29.2, ac = (A0 + A1) / 2;
        flat(A1 - A0 + 4, IF - RE + 1.5, 0xc2bcae, ac + 1.8, (IF + RE) / 2, .035);   // concrete forecourt
        bb(A1 - A0, .14, IF - IB, 0xa9a49a, ac, .07, (IF + IB) / 2, false);
        const cT = tex(256, 128, (g, w, h) => { g.fillStyle = "#2b2f33"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(x, 0, 4, h); } }); cT.wrapS = THREE.RepeatWrapping; cT.repeat.set(4, 1);
        const CM = new THREE.MeshLambertMaterial({ map: cT });
        bb(A1 - A0, 3.1, .1, CM, ac, 1.55, IB); bb(.1, 3.0, IF - IB, CM, A1, 1.5, (IF + IB) / 2);
        { const rT2 = tex(256, 128, (g, w, h) => { g.fillStyle = "#7d5a3e"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { g.fillStyle = x % 18 ? "rgba(40,25,15,.35)" : "rgba(230,190,150,.18)"; g.fillRect(x, 0, 4, h); } const r = rng(207); for (let k = 0; k < 160; k++) { g.fillStyle = ["#9a6a40", "#5e4330", "#8a7a6a", "#a57a4e"][k % 4]; g.fillRect(r() * w, r() * h, 6 + r() * 20, 3 + r() * 14); } });
          rT2.wrapS = THREE.RepeatWrapping; rT2.repeat.set(5, 1); const RW = new THREE.MeshLambertMaterial({ map: rT2 });
          bb(.1, 3.0, 13.6, RW, A0, 1.5, IF - 6.8); bb(.5, .08, 13.6, 0x4f8a6a, A0 - .2, 3.05, IF - 6.8, false);   // rusty tin side wall + green roof edge along Nguyễn Trãi
          { const gt = tex(256, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#eef0f0"; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); for (let x = 0; x < w; x += 14) g.fillRect(x, 0, 5, h); });
            const m = fc(2.8, 1.8, gt, A0 - .06, .95, IF - 10.5, Math.PI / 2, true); m.material.alphaTest = .4; } }
        // (v209, ảnh Nguyễn Trãi) up the street: teal corrugated shed, rusty tin gate-house, grey 2-storey with a tin roof, concrete power poles + wires
        { const cor = (base, hi, lo, seed) => { const t = tex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { g.fillStyle = x % 18 ? lo : hi; g.fillRect(x, 0, 4, h); } if (seed) { const r = rng(seed); for (let k = 0; k < 120; k++) { g.fillStyle = ["#9a6a40", "#5e4330", "#a57a4e"][k % 3]; g.fillRect(r() * w, r() * h, 6 + r() * 18, 3 + r() * 12); } } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return new THREE.MeshLambertMaterial({ map: t }); };
          const teal = cor("#4f8f88", "rgba(255,255,255,.12)", "rgba(0,0,0,.18)"), rust = cor("#7d5a3e", "rgba(230,190,150,.15)", "rgba(40,25,15,.3)", 209), roofM = cor("#a9b3b8", "rgba(255,255,255,.18)", "rgba(0,0,0,.12)");
          const shed = (i0, i1, h, wall, a0 = -83.6, a1 = -75) => { const ic = (i0 + i1) / 2, D = i0 - i1, W = a1 - a0; bb(W, h, D, wall, (a0 + a1) / 2, h / 2, ic);
            const r = bb(W + .8, .06, D + .8, roofM, (a0 + a1) / 2, h + .25, ic, true); r.rotation.z = .1; };
          shed(-36, -42.5, 3.1, teal); bb(.06, 2.2, 1.8, 0x3c5f5a, -83.65, 1.1, -39, false);
          shed(-42.5, -49, 3.4, rust); { const gt = tex(128, 128, (g, w, h) => { g.fillStyle = "#6b4a32"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3e2a1c"; g.lineWidth = 3; for (let x = 8; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }); fc(2.6, 2.3, gt, -83.66, 1.15, -45.6, -Math.PI / 2); }
          { const ic = -55, h = 6.4; bb(8.6, h, 11, 0x9ea2a2, -79.3, h / 2, ic); bb(.06, 1.3, 1.6, 0x3a4248, -83.62, 4.4, ic + 2, false); bb(.06, 1.3, 1.6, 0x3a4248, -83.62, 4.4, ic - 2.5, false); bb(.06, 2.2, 2.4, 0x5a5e60, -83.62, 1.1, ic, false);
            const r = bb(9.2, .06, 11.6, roofM, -79.3, h + .4, ic); r.rotation.z = .12; const tk = cyl(.45, .45, 1.4, 0xd7dcdf, -78, h + 1.1, J(ic - 3), root, 12); tk.rotation.z = Math.PI / 2; }
          // concrete power poles on the right edge with sagging wires
          const poles = [[-83.9, -24], [-83.9, -42], [-83.9, -60], [-83.9, -78]];
          for (const [a, i] of poles) { cyl(.11, .17, 8.5, 0xb8b6ae, a, 4.25, J(i), root, 6); bb(1.4, .1, .1, 0x8a8a84, a, 7.9, i, false); bb(.25, .5, .25, 0x5a5e62, a + .25, 6.8, i, false); }
          const wm = new THREE.LineBasicMaterial({ color: 0x1b1d1f });
          for (let k = 0; k < poles.length - 1; k++) for (const da of [-.6, 0, .6]) { const [a0, i0] = poles[k], [a1, i1] = poles[k + 1], pts = [];
            for (let q = 0; q <= 8; q++) { const t = q / 8; pts.push(new THREE.Vector3(a0 + da, 7.95 - Math.sin(t * Math.PI) * .6, J(i0 + (i1 - i0) * t))); }
            root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wm)); }
          NATURE.tree(root, -80, J(-68), 1.2, { kind: "shade", seed: 2 }); NATURE.tree(root, -93, J(-74), 1.1, { kind: "street", seed: 0 }); }
        const bT = tex(128, 256, (g, w, h) => { g.fillStyle = "#b39a62"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? "#9c8450" : "#c4ab72"; g.fillRect(x, 0, 6, h); } g.fillStyle = "rgba(0,0,0,.15)"; for (let y = 30; y < h; y += 60) g.fillRect(0, y, w, 4); });
        fc(1.6, 2.6, bT, A0 + .06, 1.3, IF - 1.1, Math.PI / 2); fc(1.4, 2.6, bT, A0 + .9, 1.3, IF + .05, 0);   // bamboo panel at the corner
        for (const a of [A0 + .1, A0 + 4.6, A1 - .15]) bb(.16, 2.55, .16, 0x8a6b45, a, 1.28, IF);
        // tin roof sloping down to the road, light blue-grey ribs
        { const rT = tex(256, 64, (g, w, h) => { g.fillStyle = "#a9b5bf"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = "#c9d2d8"; g.fillRect(x, 0, 5, h); g.fillStyle = "#8e9aa4"; g.fillRect(x + 8, 0, 3, h); } }); rT.wrapS = THREE.RepeatWrapping; rT.repeat.set(6, 1);
          const D = IF - IB + 1.4, m = new THREE.Mesh(new THREE.BoxGeometry(A1 - A0 + .8, .05, Math.hypot(D, .8)), new THREE.MeshLambertMaterial({ map: rT })); m.rotation.x = -Math.atan2(.8, D); m.position.set(ac, 3.0, J((IF + IB) / 2 + .7)); m.castShadow = true; root.add(m);
          bb(A1 - A0 + .8, .14, .1, 0x7f8a93, ac, 2.58, IF + 1.4, false); }
        // inside: steel tables with red stools, glass food cabinet, shelf cabinet, big pots, fan, baskets
        const steel = 0xb9bec2, red = 0xd8262b;
        const table = (a, i, w) => { bb(w, .05, .75, steel, a, .78, i, false); for (const dx of [-w / 2 + .06, w / 2 - .06]) for (const dz of [-.3, .3]) bb(.04, .76, .04, 0x8d9296, a + dx, .4, i + dz, false); bb(w - .1, .03, .6, 0x9ea4a8, a, .25, i, false); };
        table(-81.2, -25.4, 1.8); table(-78.4, -25.6, 1.6); table(-75.2, -23.1, 1.4);
        const stool = (a, i, h = .45) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, h, 4), L(red)); g.rotation.y = Math.PI / 4; g.position.set(a, h / 2 + .14, J(i)); g.castShadow = true; root.add(g); };
        for (const [a, i] of [[-82.4, -24.4], [-81.6, -24.3], [-80.6, -24.4], [-82.2, -26.5], [-79.2, -24.5], [-77.6, -24.6], [-83, -23.2], [-77.2, -22.8]]) stool(a, i);
        stool(-76.6, -22.6, .55);
        bb(1.3, 1.45, .6, 0xf2f2f0, -76.6, .87, -27.9); { const gl = bb(1.2, .7, .02, new THREE.MeshLambertMaterial({ color: 0xcfe3ea, transparent: true, opacity: .45 }), -76.6, 1.3, -27.58, false); }
        bb(1.3, .05, .6, 0xdfe6e8, -76.6, 1.62, -27.9, false);
        bb(1.6, 1.3, .5, 0x8a6a42, -80.7, 1.55, -28.7); bb(1.5, .9, .02, 0xc8d6da, -80.7, 1.65, -28.44, false); for (let k = 0; k < 5; k++) cyl(.12, .1, .14, [0x2f9e5a, 0xe0b33a, 0xd84a3a, 0x3a7bd8, 0xe8e8e8][k], -81.3 + k * .3, 2.3, J(-28.7), root, 8);
        { const p = cyl(.36, .36, .55, 0xc7cbce, -77.3, .98, J(-23.0), root, 16); } cyl(.37, .37, .04, 0xaeb3b6, -77.3, 1.27, J(-23.0), root, 16);
        cyl(.3, .3, .85, 0x9fa5a9, -82.6, .57, J(-27.8), root, 14);
        for (const [a, i, c] of [[-78.8, -27.3, 0x3fae5a], [-78.8, -27.3, 0x4cc06a], [-79.6, -23.4, 0xe7c23a]]) cyl(.32, .24, .25, c, a, .27 + (c === 0x4cc06a ? .25 : 0), J(i), root, 14);
        { const f = cyl(.36, .36, .05, 0x48b36a, -75.9, .15, J(-22.6), root, 14); }
        { const fan = new THREE.Group(); fan.position.set(-76.1, 0, J(-23.3)); root.add(fan); cyl(.03, .05, 1.1, 0x2b8c4a, 0, .55, 0, fan, 6); const d = cyl(.3, .3, .1, 0x3aa65a, 0, 1.15, 0, fan, 14); d.rotation.x = Math.PI / 2; }
        // street sign pole at the corner: Đường Nguyễn Trãi / Đường Nguyễn Trọng Kỷ
        { const sg = (t1, t2) => tex(256, 128, (g, w, h) => { g.fillStyle = "#1e5bb8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `700 34px ${F}`; g.fillText(t1, w / 2, 50); g.font = `800 30px ${F}`; g.fillText(t2, w / 2, 96, w - 24);
            g.fillStyle = "#f5d020"; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? 7 : 16, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(200 + q * Math.cos(an), 36 + q * Math.sin(an)); } g.fill(); });
          const pa = -84.6, pi = RE - 1.0; cyl(.05, .05, 3.3, 0x8b9196, pa, 1.65, J(pi), root, 8);
          fc(1.3, .62, sg("ĐƯỜNG", "NGUYỄN TRỌNG KỶ"), pa + .7, 2.9, pi + .03, 0); fc(1.2, .6, sg("ĐƯỜNG", "NGUYỄN TRÃI"), pa, 2.95, pi - .65, -Math.PI / 2); }
        // yellow trumpet-flower tree on the corner (hoa chuông vàng) and a big phượng behind the roof
        { const sh = NATURE.shrub(root, A0 - .6, J(IF + .6), 1.7, "green"); sh.position.y = 1.1; sh.scale.y = 1.9;
          const ym = L(0xf2c420); for (let k = 0; k < 26; k++) { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(.13 + (k % 3) * .04, 0), ym); const an = k * 2.4, r = .4 + (k % 5) * .25; q.position.set(A0 - .6 + Math.cos(an) * r, 1.5 + (k % 7) * .38, J(IF + .6) + Math.sin(an) * r * .7); root.add(q); } }
        NATURE.tree(root, -79, J(-31.5), 1.25, { kind: "street", seed: 1 }); NATURE.tree(root, -71.8, J(-21.0), .8, { kind: "street", seed: 2 });
        // the awning extension to the right: brown tarp over a work table, white gate pillar, parked motorbikes
        { const t = bb(4.4, .03, 4.4, new THREE.MeshLambertMaterial({ color: 0x8c7d64, side: THREE.DoubleSide }), -71.4, 2.55, -24.4, false); t.rotation.x = .08; }
        bb(.7, 2.4, .7, 0xf3f1ea, -70.6, 1.2, -22.6); bb(1.6, .05, .7, steel, -72.3, .8, -23.2, false); for (const dx of [-.7, .7]) bb(.04, .78, .6, 0x8d9296, -72.3 + dx, .4, -23.2, false);
        motorbike(-71.2, J(-20.6), 1.35, 0x1d1f22); motorbike(-72.6, J(-21.3), 1.2, 0x2a2c30);
        // standing menu board PHỞ BÚN and the small PHỞ GÀ TA sign on a post
        { const mT = tex(256, 384, (g, w, h) => { g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f9a4a"; g.fillRect(0, h - 50, w, 50); g.fillStyle = "#e0e0dc";
            g.fillRect(16, 14, 104, 64); g.fillRect(136, 14, 104, 64); g.fillStyle = "#c98a3a"; g.beginPath(); g.arc(68, 46, 24, 0, 7); g.fill(); g.beginPath(); g.arc(188, 46, 24, 0, 7); g.fill(); g.fillStyle = "#7a4a2a"; g.beginPath(); g.arc(188, 46, 14, 0, 7); g.fill();
            g.fillStyle = "#d8231c"; g.font = `900 52px ${F}`; g.textAlign = "center"; g.fillText("PHỞ", 64, 160); g.fillText("BÚN", 64, 222);
            g.font = `800 28px ${F}`; g.fillStyle = "#1e3d8a"; g.fillText("GÀ TA", 186, 120); g.fillText("BÒ TÁI", 186, 162); g.font = `800 23px ${F}`; g.fillText("SƯỜN - NẠM", 186, 204); g.fillText("GIÒ HEO", 186, 246); g.fillText("CHẢ MỘC", 186, 288);
            g.fillStyle = "#fff"; g.font = `700 24px ${F}`; g.fillText("ĐT: 077 4437 849", w / 2, h - 17); });
          const a = -70.2, i = RE - .4; for (const d of [-.62, .62]) bb(.05, 2.1, .05, 0x7d8388, a + d, 1.05, i, false); fc(1.25, 1.85, mT, a, 1.55, i + .04, 0); bb(.5, .3, .4, 0x8f8f8a, a + .3, .15, i - .2);
          const pT = tex(160, 192, (g, w, h) => { g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f6fd0"; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6); g.textAlign = "center"; g.fillStyle = "#d8231c"; g.font = `900 56px ${F}`; g.fillText("PHỞ", w / 2, 78); g.fillStyle = "#1e3d8a"; g.font = `800 38px ${F}`; g.fillText("GÀ TA", w / 2, 150); });
          cyl(.06, .06, 4.2, 0x6f777c, -72.2, 2.1, J(RE - .3), root, 6); fc(.75, .9, pT, -72.2, 3.55, RE - .25, 0); }
      }
      /* ---------- VP ĐẠI THẮNG (a -107 .. -92.4): white single-storey corner building, big white sign box, glass front with blinds,
         dark granite door bay, granite steps, red patterned brick forecourt with three parked cars, white wall with a Tết banner ---------- */
      { const A0 = -107.4, A1 = -96.2, IF = -27.4, IB = -48, ac = (A0 + A1) / 2, H = 4.1, WH = 0xf4f4f1;
        const tT = tex(256, 256, (g, w, h) => { g.fillStyle = "#a9796f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8f6157"; g.lineWidth = 3; for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
          g.strokeStyle = "rgba(215,175,160,.5)"; g.lineWidth = 2; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, y + 32, 22, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 32, y + 32, 9, 0, 7); g.stroke(); } });
        tT.wrapS = tT.wrapT = THREE.RepeatWrapping; tT.repeat.set(9, 4);
        { const m = new THREE.Mesh(new THREE.PlaneGeometry(A1 - A0 + 5, RE - IF), new THREE.MeshLambertMaterial({ map: tT, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(ac - 2, .1, J((IF + RE) / 2)); m.receiveShadow = true; root.add(m); }
        { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, RE - IB), new THREE.MeshLambertMaterial({ map: tT, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(A1 + 1.2, .1, J((RE + IB) / 2)); m.receiveShadow = true; root.add(m); }   // brick strip wrapping the corner along Nguyễn Trãi
        bb(A1 - A0 + 5, .1, .25, 0xc9c4ba, ac - 2, .05, RE + .1, false); bb(.25, .12, RE - IB, 0xc9c4ba, A1 + 2.45, .06, (RE + IB) / 2, false);
        for (const a of [A1 + 2.2]) bb(.22, .9, .22, 0xdedbd2, a, .45, RE + .3);   // concrete bollard on the corner
        // body + side wing along Nguyễn Trãi
        bb(A1 - A0, H, IF - IB, WH, ac, H / 2, (IF + IB) / 2); bb(A1 - A0 + .3, .25, IF - IB + .3, 0xe6e6e2, ac, H + .12, (IF + IB) / 2);
        bb(A1 - A0 + .1, .45, IF - IB + .1, 0x55595d, ac, .22, (IF + IB) / 2, false);   // dark granite plinth
        // side windows with raised white surrounds along the street
        { const wT = tex(128, 192, (g, w, h) => { g.fillStyle = "#e9e9e5"; g.fillRect(0, 0, w, h); g.fillStyle = "#2c3236"; g.fillRect(18, 18, w - 36, h - 36); g.fillStyle = "#4b555b"; g.fillRect(24, 24, w / 2 - 28, h - 48); g.fillRect(w / 2 + 4, 24, w / 2 - 28, h - 48); g.fillStyle = "#d4d4cf"; g.fillRect(8, 6, w - 16, 10); });
          for (const i of [IF - 3.2, IF - 8.2, IF - 13.2, IF - 18.2]) { fc(1.4, 2.0, wT, A1 + .03, 2.0, i, Math.PI / 2); bb(.12, .12, 1.7, 0xe2e2de, A1 + .06, 3.05, i, false); bb(.14, .08, 1.6, 0xe2e2de, A1 + .07, .96, i, false); }
          bb(.08, 3.0, 2.6, 0xd9dcdf, A1 + .04, 1.5, IB + 3, false); }   // roll-up door at the back
        // front: canopy slab, glass storefront with vertical blinds and ĐẠI THẮNG letters, dark granite door bay, steps
        // (v211, ảnh ledat) roller shutter pulled down over the shop front (khaki slats, steel guide rails, bottom bar)
        const gT = tex(256, 256, (g, w, h) => { g.fillStyle = "#9a957f"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = "#86826d"; g.fillRect(0, y, w, 2); g.fillStyle = "#aaa58f"; g.fillRect(0, y + 3, w, 2); }
            const gg = g.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, "rgba(0,0,0,.12)"); gg.addColorStop(.5, "rgba(255,255,255,.06)"); gg.addColorStop(1, "rgba(0,0,0,.1)"); g.fillStyle = gg; g.fillRect(0, 0, w, h);
            g.fillStyle = "#6f6b5a"; g.fillRect(0, h - 10, w, 10); g.fillStyle = "#4a4840"; g.fillRect(w / 2 - 14, h - 22, 28, 6); });
        fc(6.5, 3.15, gT, A0 + 1.25 + 3.25, 1.95, IF + .04, 0);
        for (const a of [A0 + 1.25, A0 + 7.75]) bb(.09, 3.2, .1, 0x8c8f90, a, 1.95, IF + .08, false);   // shutter guide rails
        bb(6.6, .38, .4, 0xe9e9e6, A0 + 4.5, 3.55, IF + .2, false);   // shutter box under the canopy
        const gr = new THREE.MeshPhongMaterial({ color: 0x2c3033, specular: 0x444444, shininess: 60 });
        bb(3.4, 3.6, .3, gr, A1 - 2.4, 2.25, IF + .1); { const dT = tex(96, 256, (g, w, h) => { g.fillStyle = "#2a3034"; g.fillRect(0, 0, w, h); g.fillStyle = "#56646c"; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(20, 20, 10, h - 40); g.fillStyle = "#c0c6c9"; g.fillRect(w - 24, 110, 4, 40); }); fc(1.05, 2.6, dT, A1 - 2.0, 1.75, IF + .27, 0); }
        bb(1.0, 3.6, .3, gr, A0 + .55, 2.25, IF + .1); bb(.18, 3.4, .22, 0x2c3033, A0 + 1.15, 2.1, IF + .14, false);
        bb(A1 - A0 - 3.2, .55, 1.3, WH, ac - 1.6, 3.72, IF + .6); bb(A1 - A0 - 3.3, .06, 1.2, 0xdcdcd8, ac - 1.6, 3.43, IF + .6, false);   // white canopy band over the glass
        bb(3.2, .4, .5, 0x26292c, A1 - 1.6, 3.65, IF + .2, false);
        { const pT = tex(64, 96, (g, w, h) => { g.fillStyle = "#f7f7f3"; g.fillRect(0, 0, w, h); g.fillStyle = "#555"; for (let y = 14; y < h - 10; y += 7) g.fillRect(8, y, w - 16 - (y % 3) * 6, 2); g.fillStyle = "#222"; g.fillRect(14, 5, w - 28, 4); });
          fc(.42, .6, pT, A1 - 3.05, 1.75, IF + .27, 0); }   // notice sheet taped on the granite
        for (let k = 0; k < 3; k++) bb(A1 - A0 - .4 - k * .2, (k + 1) * .17, .36, 0xbfc2c4, ac, .1 + (k + 1) * .085, IF + 1.05 - k * .34);   // granite steps the full width
        bb(2.2, .52, 1.4, 0xbfc2c4, A0 + .9, .36, IF + .75);   // landing on the left by the bench
        // big sign box on the roof line
        { const sT = tex(1024, 220, (g, w, h) => { g.fillStyle = "#fbfbfa"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#1f5fc0";
            g.font = `900 26px ${F}`; g.fillText("CÔNG TY TNHH CHẾ BIẾN DĂM GỖ", w / 2, 36, w - 200);
            g.fillStyle = "#1c3f8f"; g.font = `900 112px ${F}`; g.fillText("ĐAI THANG", w / 2, 140, w - 140);   // (v215, ảnh ledat) big heavy name, no accents, as on the real sign
            g.fillStyle = "#e4e8ec"; g.fillRect(0, 168, w, h - 168); g.fillStyle = "#1a3e86"; g.font = `700 17px ${F}`;
            g.textAlign = "left"; g.fillText("Đ/C: SỐ 36 ĐƯỜNG NGUYỄN TRỌNG KỶ, PHƯỜNG CAM LINH, TP CAM RANH - KHÁNH HÒA", 22, 200, 640); g.textAlign = "right"; g.fillText("ĐT: 02583953927 - 02583953963", w - 22, 200, 300); });
          const SW = A1 - A0 + .5, sa = ac + .25; bb(SW, 2.1, .4, WH, sa, 5.0, IF + .2); fc(SW - .08, 2.04, sT, sa, 5.0, IF + .41, 0); bb(SW, .1, .5, 0xe2e2e0, sa, 6.08, IF + .2, false); bb(SW, .08, .46, 0xcfd3d6, sa, 3.98, IF + .38, false); }

        // left: white wall with the Tết banner, white pots with ficus, two stone benches; grey concrete neighbour shed behind
        // (v211, ảnh ledat) white wall running from the front-left corner out toward the street, Tết banner on its forecourt face
        const WA = A0 - 3.4, wi0 = IF, wi1 = RE - .6; bb(.3, 2.0, wi0 - wi1, WH, WA, 1.0, (wi0 + wi1) / 2); bb(.42, .08, wi0 - wi1 + .1, 0xe4e4e0, WA, 2.04, (wi0 + wi1) / 2, false);
        bb(3.1, 2.0, .3, WH, A0 - 1.85, 1.0, IF + .15); bb(.38, 2.2, .38, WH, WA, 1.1, wi1);
        { const nT = tex(512, 128, (g, w, h) => { const gg = g.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, "#d8261d"); gg.addColorStop(1, "#e8452a"); g.fillStyle = gg; g.fillRect(0, 0, w, h); g.fillStyle = "#f6c628";
            for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(10 + (k * 37) % 90, 10 + (k * 23) % 110, 5, 0, 7); g.fill(); } g.font = `italic 700 50px "Times New Roman", serif`; g.textAlign = "center"; g.fillText("Chúc Mừng Năm Mới", w / 2 + 30, 76, w - 110); g.font = `italic 20px "Times New Roman", serif`; g.fillText("Xuân Bính Ngọ 2026", w / 2 + 110, 110); });
          fc(5.4, 1.1, nT, WA + .16, 1.35, (wi0 + wi1) / 2 + .2, Math.PI / 2); }
        for (let k = 0; k < 3; k++) { const i = wi1 - .7 - k * .75, a = WA + .55; cyl(.28, .2, .62, 0xf2f2f0, a, .31, J(i), root, 10); const sh = NATURE.shrub(root, a, J(i), .75, "green"); sh.position.y = .6; sh.scale.y = 1.7; }   // white pots with ficus at the wall end
        for (const i of [IF + 2.4, IF + 4.2]) { const a = WA + .75; bb(.45, .08, 1.6, 0x6a6e70, a, .48, i); for (const d of [-.6, .6]) bb(.4, .44, .14, 0x5e6266, a, .22, i + d, false); bb(.07, .5, 1.6, 0x6a6e70, a - .22, .8, i, false); }   // two granite benches along the wall
        { const gc = tex(128, 128, (g, w, h) => { g.fillStyle = "#9a9a92"; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(40,40,35,${.05 + (k % 4) * .03})`; g.fillRect((k * 29) % w, 0, 6 + k % 9, h); } });
          bb(14, 6, 16, new THREE.MeshLambertMaterial({ map: gc }), A0 - 7.5, 3, IF - 10); bb(9, .15, 4, 0x6c7378, A0 - 12, 3.2, IF + 1.4, false); for (const a of [A0 - 16, A0 - 8.4]) bb(.12, 3.2, .12, 0x555a5e, a, 1.6, IF + 3.2, false); }
        // cars nosed in: blue Peugeot-like SUV, small white city car, red Santa Fe-like SUV (front = -z → face the building)
        const car = (a, i, col, suv, s = 1) => { const g = CARS.sedan(col, { suv }); g.position.set(a, .1, J(i)); g.scale.setScalar(s); root.add(g); };
        // (v212, ledat) cars parked nose-in on the forecourt again
        car(A0 + 2.3, IF + 3.4, 0x1f2f6e, true); car(ac + .4, IF + 3.2, 0xdfe2e4, false, .82); car(A1 - 2.0, IF + 3.4, 0x6e1820, true);
        // trees along the side street, VN flag tied on the first trunk with the "cấm đổ rác" board, solar street lamp
        for (const [i, s] of [[IF + 1.6, 1.25], [IF - 7, 1.15], [IF - 15, 1.1], [IF - 23, 1.05]]) NATURE.tree(root, A1 + 1.3, J(i), s, { kind: "shade", seed: 1 });   // bàng Đài Loan row
        { const fT = tex(96, 64, (g, w, h) => { g.fillStyle = "#d8261d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21f"; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? 7 : 18, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(48 + q * Math.cos(an), 34 + q * Math.sin(an)); } g.fill(); });
          fc(.8, .55, fT, A1 + 1.3, 2.9, IF + 1.6 + .25, Math.PI / 2 - .3);
          const cT2 = tex(128, 96, (g, w, h) => { g.fillStyle = "#d8261d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f6d23a"; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#f6d23a"; g.textAlign = "center"; g.font = `800 17px ${F}`; g.fillText("CẤM ĐỔ RÁC", w / 2, 38); g.fillText("XẢ NƯỚC THẢI", w / 2, 62); });
          fc(.55, .42, cT2, A1 + 1.3, 1.9, IF + 1.6 + .27, 0); }
        { const la = A1 + 1.9, li = RE - .6; cyl(.06, .08, 6, 0xc9ced2, la, 3, J(li), root, 8); bb(1.1, .05, .6, 0x2a3a5a, la, 6.1, li, false); bb(.25, .5, .25, 0xd9dcdf, la, 4.0, li, false); bb(.5, .12, .25, 0xd9dcdf, la + .5, 5.6, li, false); }
      }
    }
  }

  for (let k = nAcross0; k < root.children.length; k++) root.children[k].position.z -= ACROSS_SHIFT + OFFICE_SHIFT;

  /* ================= (v57c) bãi đất trống bên phải Văn phòng Cảng (office's -along side, up to the next side street):
     reefer trucks and container trucks parked in rows, noses to the road ================= */
  { const Y0 = -74, Y1 = -37.5, J0 = 1.5, J1 = 41, R = rng(9090);
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(Y1 - Y0, J1 - J0), new THREE.MeshLambertMaterial({ color: 0xbfb39a, polygonOffset: true, polygonOffsetFactor: -2 })); g.rotation.x = -Math.PI / 2; g.position.set((Y0 + Y1) / 2, .03, (J0 + J1) / 2); g.receiveShadow = true; root.add(g); }
    const corrT = (col, txt) => tex(512, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 7) { g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 4, 0, 1.5, h); }
      if (txt) { g.fillStyle = "rgba(255,255,255,.92)"; g.font = `800 40px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2); } });
    const cabCols = [0xd8322b, 0xf4f4f0, 0x2a5fb0, 0x2f8a4a, 0xf4f4f0, 0xe8a21e];
    const wheelRow = (g, xs, half = 1.05) => { for (const x of xs) for (const z of [-half, half]) { const w = cyl(.5, .5, .38, 0x1b1c1e, x, .5, z, g, 12); w.rotation.x = Math.PI / 2; } };
    const cab = (g, x, col) => { b(2.3, 2.5, 2.45, col, x, 1.95, 0, g); b(.06, 1.0, 2.1, 0x22313b, x + 1.17, 2.45, 0, g, false); b(.3, .5, 2.45, 0x3a3e42, x + 1.2, .9, 0, g, false); b(1.4, .5, 2.3, col, x - .4, 3.4, 0, g); };
    // container semi-trailer (40 ft or 20 ft, dry or reefer); local +x = towards the road
    const contTruck = (a, i, col, len, reefer) => { const g = new THREE.Group(); g.position.set(a, 0, i); g.rotation.y = Math.PI / 2; root.add(g);   // local +x → -i (road)
      const T = len + 3.2; cab(g, T / 2 - 1.2, cabCols[Math.floor(R() * cabCols.length)]);
      b(len + .6, .3, 1.2, 0x2a2c2e, -1.6, 1.05, 0, g, false);
      const cm = new THREE.MeshLambertMaterial({ map: corrT(reefer ? "#eeeeea" : col, reefer ? "REEFER" : null) });
      const c = b(len, 2.6, 2.44, cm, -1.6, 2.5, 0, g); if (reefer) { b(.4, 2.1, 2.0, 0x5c6670, -1.6 + len / 2 + .2, 2.4, 0, g); b(.06, 1.2, 1.4, 0x9aa1a6, -1.6 + len / 2 + .42, 2.6, 0, g, false); }
      wheelRow(g, [T / 2 - 2, T / 2 - 3.4, -1.6 - len / 2 + 1, -1.6 - len / 2 + 2.3, -1.6 - len / 2 + 3.6]); return g; };
    // rigid refrigerated box truck (xe đông lạnh)
    const reefer = (a, i, col) => { const g = new THREE.Group(); g.position.set(a, 0, i); g.rotation.y = Math.PI / 2; root.add(g);
      cab(g, 3.6, col); b(7.4, 2.8, 2.5, 0xf6f6f2, -1.3, 2.4, 0, g); b(7.45, .3, 2.55, 0x2a5fb0, -1.3, 1.15, 0, g, false);
      b(.5, 1.0, 1.7, 0x5c6670, 2.62, 3.0, 0, g); b(8.5, .3, 1.1, 0x2a2c2e, 0, .9, 0, g, false);
      const lt = tex(512, 160, (gg, w, h) => { gg.fillStyle = "#f6f6f2"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#2a5fb0"; gg.font = `900 54px ${F}`; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("XE ĐÔNG LẠNH", w / 2, 60); gg.fillStyle = "#3fa0d8"; gg.font = `700 30px ${F}`; gg.fillText("❄  -18°C  ❄", w / 2, 116); });
      for (const sz of [-1, 1]) face(6.8, 2.2, lt, -1.3, 2.5, sz * 1.27, sz > 0 ? 0 : Math.PI, g);
      wheelRow(g, [3.2, -3.0, -4.3]); return g; };
    const contCols = ["#c8352b", "#2a5fb0", "#2f8a4a", "#8a8f93", "#e07a1f", "#6b3a2a", "#1f6f8a"];
    // front row (noses to the road), back row facing the same way; a drive lane between them
    let k = 0;
    for (let a = Y0 + 2.5; a <= Y1 - 1.5; a += 3.9, k++) {
      const t = k % 5; if (t === 1 || t === 3) reefer(a, J0 + 6, [0xf4f4f0, 0x2a5fb0, 0xd8322b][k % 3]);
      else contTruck(a, J0 + 9.2, contCols[k % contCols.length], 12.2, t === 4);
    }
    k = 0;
    for (let a = Y0 + 2.5; a <= Y1 - 1.5; a += 3.9, k++) { if (k === 4) continue; const t = (k + 2) % 4; if (t === 0) reefer(a, J0 + 30, [0x2a5fb0, 0xf4f4f0][k % 2]); else contTruck(a, J0 + 30.5, contCols[(k + 3) % contCols.length], t === 1 ? 6.1 : 12.2, t === 2); }
    // a driver and a reefer technician
    for (const [a, i, c] of [[-55, 19, 0xff7a1a], [-47, 20.5, 0x2f6fc4]]) { const p = new THREE.Group(); p.position.set(a, 0, i); root.add(p); b(.48, .75, .32, c, 0, 1.15, 0, p); b(.42, .8, .28, 0x2a3a5a, 0, .4, 0, p); const h = cyl(.16, .16, .32, 0xc69373, 0, 1.68, 0, p, 10); }
  }
}
