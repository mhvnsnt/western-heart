/* Rin story arena builders — Tekken 8 quality bar: layered dressing,
   animated ambient life, round evolution. buildBase injected from stages.js. */
import * as THREE from 'three';
const M = (c, r = 0.85, e = 0, ei = 0) => new THREE.MeshStandardMaterial({
  color: c, roughness: r, metalness: 0.05, emissive: e, emissiveIntensity: ei });
const mesh = (g, geo, mat, x = 0, y = 0, z = 0, shadow = true) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
const box = (g, w, h, d, mat, x, y, z) => mesh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (g, rt, rb, h, mat, x, y, z, seg = 14) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const sph = (g, r, mat, x, y, z) => mesh(g, new THREE.SphereGeometry(r, 20, 14), mat, x, y, z);
const cone = (g, r, h, mat, x, y, z) => mesh(g, new THREE.ConeGeometry(r, h, 16), mat, x, y, z);
function particles(g, n, color, size, area, rise = 0.3) {
  const pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * area[0], Math.random() * area[1], (Math.random() - 0.5) * area[2] - 4], i * 3);
    seed.push(Math.random() * 10);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.75, depthWrite: false }));
  pts.frustumCulled = false; g.add(pts);
  return (dt, t) => { const p = geo.attributes.position;
    for (let i = 0; i < n; i++) { let y = p.getY(i) + dt * rise * (0.5 + Math.sin(seed[i]) * 0.5);
      if (y > area[1]) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + seed[i]) * dt * 0.15); }
    p.needsUpdate = true; };
}
function ring(g, r, color, y = 0.04, tube = 0.07) {
  const m = mesh(g, new THREE.TorusGeometry(r, tube, 10, 72),
    new THREE.MeshBasicMaterial({ color }), 0, y, 0, false);
  m.rotation.x = Math.PI / 2; return m;
}

export function makeRinBuilders(buildBase) {
  function liminal(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const white = M(0xf7fafc, 0.6), trim = M(0xd8e2ea, 0.5);
    for (let i = -6; i <= 6; i++) { box(g, 0.12, 0.02, 90, trim, i * 4, 0.01, -30); box(g, 90, 0.02, 0.12, trim, 0, 0.012, -i * 4 - 8); }
    const door = new THREE.Group(); door.position.set(0, 0, -18); g.add(door);
    box(door, 3.4, 6.4, 0.35, white, 0, 3.2, 0);
    box(door, 2.6, 5.6, 0.42, M(0xe2eaf2, 0.45), 0, 2.8, 0.05);
    sph(door, 0.14, M(0x9ab2c8, 0.3), 0.95, 2.8, 0.35);
    const glow = mesh(door, new THREE.PlaneGeometry(2.5, 5.5),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 0, 2.8, 0.3, false);
    for (const x of [-14, -9, 9, 14]) box(g, 0.5, 7, 0.5, white, x, 3.5, -16);
    ring(g, 8.9, 0xc8d8e8);
    updaters.push(particles(g, api.isMobile ? 80 : 160, 0xffffff, 0.05, [30, 7, 24], 0.12));
    let state = 0; g.userData.setRoundState = (r) => { state = Math.min(2, Math.max(0, r - 1)); };
    updaters.push((dt, t) => { door.rotation.y += ((state * 0.22) - door.rotation.y) * dt;
      glow.material.opacity += ((state === 2 ? 0.85 : state * 0.25) - glow.material.opacity) * dt; });
    return { updaters, skyTex, fog };
  }
  function atlantis(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const stone = M(0x6e9aa2, 0.9), gold = M(0xc8a84a, 0.35), coral = [0xff6a8a, 0xff9a5c, 0x2ae0c8, 0xb87aff];
    for (const x of [-13, -8.5, 8.5, 13]) { cyl(g, 0.7, 0.9, 11, stone, x, 5.5, -13); box(g, 2, 0.7, 2, gold, x, 11.2, -13); }
    box(g, 30, 1, 2.4, stone, 0, 12, -13);
    cone(g, 3.2, 3, gold, 0, 14, -13);
    const fish = [];
    for (let i = 0; i < (api.isMobile ? 18 : 40); i++) {
      const f = cone(g, 0.16, 0.7, M(coral[i % 4], 0.5, coral[i % 4], 0.35),
        (Math.random() - 0.5) * 34, 2 + Math.random() * 7, -8 - Math.random() * 10);
      f.rotation.z = Math.PI / 2; fish.push({ f, ph: Math.random() * 10, sp: 0.6 + Math.random() });
    }
    for (let i = 0; i < 42; i++) { const x = (Math.random() - 0.5) * 36, z = -6 - Math.random() * 14;
      cone(g, 0.3 + Math.random() * 0.5, 0.8 + Math.random() * 1.6, M(coral[i % 4], 0.8, coral[i % 4], 0.25), x, 0.5, z); }
    for (let i = 0; i < 5; i++) { const ray = mesh(g, new THREE.ConeGeometry(2.2, 18, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xbfeaf2, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }),
      -12 + i * 6, 9, -12, false); ray.rotation.z = 0.28; }
    ring(g, 8.9, 0x2ae0c8);
    updaters.push(particles(g, api.isMobile ? 140 : 300, 0xbfeaf2, 0.06, [36, 12, 26], 0.55));
    updaters.push((dt, t) => fish.forEach(({ f, ph, sp }) => {
      f.position.x += Math.sin(t * 0.3 + ph) * dt * sp * 2; f.position.y += Math.sin(t * 2 + ph) * dt * 0.4; }));
    return { updaters, skyTex, fog };
  }
  function amazon(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const bark = M(0x4a3420, 1), leaf = [0x1e6e2e, 0x2e8e3a, 0x14532e, 0x7ab648];
    const canopies = [];
    for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * 52, z = -11 - (i % 4) * 4, h = 8 + (i % 5);
      cyl(g, 0.35, 0.7, h, bark, x, h / 2, z, 8);
      const c = sph(g, 2.6 + (i % 3), M(leaf[i % 4], 0.95), x, h + 1.6, z); c.scale.y = 0.72; canopies.push(c); }
    for (let i = 0; i < 30; i++) { const v = cyl(g, 0.05, 0.05, 5 + Math.random() * 4, M(0x2e7a3a, 0.9),
      (Math.random() - 0.5) * 36, 7, -9 - Math.random() * 8, 5); v.rotation.z = (Math.random() - 0.5) * 0.3; }
    const river = mesh(g, new THREE.PlaneGeometry(70, 7),
      new THREE.MeshStandardMaterial({ color: 0x1e7a8e, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.9 }), 0, 0.02, -17, false);
    river.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 36; i++) cone(g, 0.5, 1.4, M(leaf[i % 4], 0.9), (Math.random() - 0.5) * 38, 0.6, -6.5 - Math.random() * 5);
    ring(g, 8.9, 0x7ab648);
    updaters.push(particles(g, api.isMobile ? 200 : 420, 0xcfeaff, 0.045, [38, 13, 24], -6)); // rain
    updaters.push((dt, t) => canopies.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.7 + i) * 0.02; }));
    return { updaters, skyTex, fog };
  }
  function pirate(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const wood = M(0x6e4a2e, 0.95), darkWood = M(0x3a2818, 0.95), sail = M(0xf2e8d8, 0.9);
    const ship = new THREE.Group(); g.add(ship);
    box(ship, 34, 0.5, 13, wood, 0, -0.28, -3); // deck under platform
    for (const x of [-15, 15]) box(ship, 1, 3.4, 13, darkWood, x, 1.4, -3);
    box(ship, 34, 3.2, 1, darkWood, 0, 1.3, -9.5);
    const sails = [];
    for (const [x, h] of [[-9, 15], [0, 18], [9, 14]]) {
      cyl(ship, 0.28, 0.4, h, darkWood, x, h / 2, -8, 10);
      const s = mesh(ship, new THREE.PlaneGeometry(6.4, h * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xf2e8d8, roughness: 0.9, side: THREE.DoubleSide }), x, h * 0.68, -7.6);
      sails.push(s); cyl(ship, 0.1, 0.1, 7, darkWood, x, h * 0.92, -7.8, 6).rotation.z = Math.PI / 2;
    }
    for (const x of [-12, -6, 6, 12]) cyl(ship, 0.55, 0.65, 1.2, wood, x, 0.6, -7.5, 12); // barrels
    const sea = mesh(g, new THREE.PlaneGeometry(160, 90),
      new THREE.MeshStandardMaterial({ color: 0x1e6e9e, roughness: 0.2, metalness: 0.3 }), 0, -1.6, -42, false);
    sea.rotation.x = -Math.PI / 2;
    const tentacles = [];
    for (let i = 0; i < 7; i++) { const t = new THREE.Group();
      t.position.set(-18 + i * 6, -2, -16 - (i % 3) * 5); g.add(t);
      let parent = t;
      for (let s = 0; s < 6; s++) { const seg = new THREE.Group(); seg.position.y = s ? 1.5 : 0; parent.add(seg);
        cyl(seg, 0.85 - s * 0.11, 0.95 - s * 0.11, 1.7, M(0x14181e, 0.55), 0, 0.8, 0, 12);
        sph(seg, 0.22, M(0x8e9ab0, 0.6), 0.55 - s * 0.05, 0.8, 0.45); parent = seg; }
      t.scale.setScalar(0.001); tentacles.push(t); }
    ring(g, 8.9, 0xc8a84a);
    const rain = particles(g, api.isMobile ? 160 : 360, 0xcfeaff, 0.05, [40, 14, 26], -7);
    let target = 0, cur = 0; // 0 day .. 1 kraken (roundStates)
    g.userData.setRoundState = (r) => { target = [0, 0.45, 1, 1.35][Math.min(3, Math.max(0, r - 1))]; };
    const daySea = new THREE.Color(0x1e6e9e), blackSea = new THREE.Color(0x060a10);
    updaters.push((dt, t) => { cur += (target - cur) * Math.min(1, dt * 0.5);
      ship.rotation.z = Math.sin(t * (0.5 + cur)) * 0.012 * (1 + cur * 3);
      ship.position.y = Math.sin(t * 0.8) * 0.08 * (1 + cur * 2);
      sails.forEach((s, i) => { s.rotation.y = Math.sin(t * (1 + cur * 2) + i * 2) * (0.08 + cur * 0.3); });
      sea.material.color.copy(daySea).lerp(blackSea, Math.min(1, cur));
      sea.position.y = -1.6 + cur * 0.9 + Math.sin(t * 1.4) * 0.15 * (1 + cur);
      tentacles.forEach((tn, i) => { const k = Math.max(0.001, cur - i * 0.06);
        tn.scale.setScalar(k); tn.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.24 * cur;
        tn.rotation.x = Math.cos(t * 0.7 + i) * 0.16 * cur; });
      if (cur > 0.15) rain(dt * cur, t); });
    return { updaters, skyTex, fog };
  }
  function jellybean(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const candy = [0xff4a8e, 0xffb83a, 0x2ae0ff, 0x8aff5c, 0xb87aff, 0xff6a5c];
    const blobs = [];
    for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2, r = 17 + (i % 5) * 4;
      const b = sph(g, 1.6 + (i % 4) * 0.9, M(candy[i % 6], 0.35, candy[i % 6], 0.3),
        Math.sin(a) * r, 1 + (i % 6) * 1.7, -Math.cos(a) * r * 0.72 - 8);
      b.scale.y = 1.35; blobs.push({ b, ph: i }); }
    const jellies = [];
    for (let i = 0; i < 12; i++) { const j = new THREE.Group();
      j.position.set((Math.random() - 0.5) * 34, 4 + Math.random() * 6, -10 - Math.random() * 10); g.add(j);
      const dome = sph(j, 0.8, new THREE.MeshStandardMaterial({ color: candy[i % 6], transparent: true, opacity: 0.65,
        emissive: candy[i % 6], emissiveIntensity: 0.7, roughness: 0.3 }), 0, 0, 0);
      dome.scale.y = 0.75;
      for (let k = 0; k < 6; k++) cyl(j, 0.04, 0.02, 1.6, M(candy[i % 6], 0.6, candy[i % 6], 0.4),
        Math.cos(k) * 0.45, -0.9, Math.sin(k) * 0.45, 5);
      jellies.push({ j, ph: Math.random() * 10 }); }
    for (let i = 0; i < 20; i++) cone(g, 0.4, 1.5, M(candy[i % 6], 0.7, candy[i % 6], 0.3),
      (Math.random() - 0.5) * 38, 0.7, -7 - Math.random() * 9); // coral candy
    ring(g, 8.9, 0xff4a8e);
    updaters.push(particles(g, api.isMobile ? 140 : 300, 0xffb8ff, 0.06, [38, 12, 26], 0.4));
    updaters.push((dt, t) => { blobs.forEach(({ b, ph }) => { b.position.y += Math.sin(t * 1.3 + ph) * dt * 0.35; });
      jellies.forEach(({ j, ph }) => { j.position.y += Math.sin(t * 1.6 + ph) * dt * 0.7; j.rotation.y += dt * 0.3; }); });
    return { updaters, skyTex, fog };
  }
  function inferno(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const rock = M(0x241014, 1), lava = M(0xff5a14, 0.4, 0xff3a08, 2.2);
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = 19 + (i % 4) * 5;
      cone(g, 2.4 + (i % 3), 9 + (i % 6) * 2.2, rock, Math.sin(a) * r, 4, -Math.cos(a) * r * 0.7 - 9); }
    const rivers = [];
    for (let i = 0; i < 5; i++) { const rv = box(g, 1.1, 0.12, 30, lava, -14 + i * 7, 0.03, -16); rivers.push(rv); }
    const falls = [];
    for (const x of [-16, 16]) { const f = mesh(g, new THREE.PlaneGeometry(2.6, 13),
      new THREE.MeshBasicMaterial({ color: 0xff6a1e, transparent: true, opacity: 0.85 }), x, 6.5, -20, false); falls.push(f); }
    for (let i = 0; i < 16; i++) sph(g, 0.35 + Math.random() * 0.5, lava, (Math.random() - 0.5) * 36, 0.25, -7 - Math.random() * 12);
    ring(g, 8.9, 0xff5a14);
    const fireLight = new THREE.PointLight(0xff6a1e, 26, 46, 2); fireLight.position.set(0, 5, -14); g.add(fireLight);
    updaters.push(particles(g, api.isMobile ? 180 : 380, 0xff9a3a, 0.06, [40, 13, 28], 1.1));
    updaters.push((dt, t) => { fireLight.intensity = 26 * (0.82 + Math.sin(t * 7) * 0.1 + Math.sin(t * 13.7) * 0.08);
      falls.forEach((f, i) => { f.material.opacity = 0.72 + Math.sin(t * 5 + i * 3) * 0.16; }); });
    return { updaters, skyTex, fog };
  }
  function central(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const stone = M(0x8e8276, 0.9), gold = M(0xc8a84a, 0.35, 0x8a6a1e, 0.4);
    cone(g, 46, 34, M(0x4a4258, 1), 0, -17.5, -58); // mountain mass behind summit
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2;
      cyl(g, 0.55, 0.75, 7.5, stone, Math.sin(a) * 13.5, 3.75, -Math.cos(a) * 10 - 2);
      sph(g, 0.5, gold, Math.sin(a) * 13.5, 7.9, -Math.cos(a) * 10 - 2); }
    const seal = ring(g, 6.4, 0xffe8b8, 0.06, 0.1);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2;
      const plate = box(g, 0.85, 1.25, 0.16, gold, Math.sin(a) * 6.4, 0.75, -Math.cos(a) * 6.4);
      plate.rotation.y = a; }
    const magColors = [0x3ae08a, 0xff5a2a, 0xffd76a, 0xb8c8e8, 0x2a9eff];
    const orbs = magColors.map((c, i) => { const a = (i / 5) * Math.PI * 2;
      return sph(g, 0.55, M(c, 0.25, c, 2.4), Math.sin(a) * 10.5, 4.6, -Math.cos(a) * 8 - 2); });
    // tournament throne (ending shot)
    const throne = new THREE.Group(); throne.position.set(0, 0, -12.5); g.add(throne);
    box(throne, 3.4, 0.8, 2.6, stone, 0, 0.4, 0); box(throne, 2.6, 3.6, 0.6, stone, 0, 2.4, -1);
    box(throne, 2, 0.7, 2, gold, 0, 1.1, 0.1);
    for (const x of [-1.5, 1.5]) box(throne, 0.5, 1.6, 2.2, gold, x, 1.4, 0);
    cone(throne, 1.6, 2.2, gold, 0, 5.3, -1);
    ring(g, 8.9, 0xc8a84a);
    updaters.push(particles(g, api.isMobile ? 140 : 300, 0xffe8b8, 0.055, [38, 12, 28], 0.45));
    let sealState = 0; g.userData.setRoundState = (r) => { sealState = Math.min(2, Math.max(0, r - 1)); };
    updaters.push((dt, t) => { orbs.forEach((o, i) => { o.position.y = 4.6 + Math.sin(t * 1.4 + i * 1.3) * 0.45; });
      seal.material.color.setHex(sealState === 2 ? 0xffffff : sealState === 1 ? 0xffc86a : 0xffe8b8); });
    return { updaters, skyTex, fog };
  }
  function treeLifeUpgraded(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const bark = M(0x4a3420, 1), leaf = [0x1e6e2e, 0x2e8e3a, 0x7ab648];
    const trunk = cyl(g, 2.4, 3.6, 20, bark, -9, 9, -16, 16); trunk.rotation.z = 0.06;
    for (let i = 0; i < 7; i++) { const br = cyl(g, 0.28, 0.6, 8, bark, -9 + Math.cos(i * 0.9) * 3.4, 16.5, -16 + Math.sin(i * 0.9) * 3, 8);
      br.rotation.z = Math.cos(i * 0.9) * 0.85; br.rotation.x = Math.sin(i * 0.9) * 0.5; }
    const canopies = [];
    for (let i = 0; i < 9; i++) { const c = sph(g, 3.4 + (i % 3) * 1.3, M(leaf[i % 3], 0.95),
      -9 + Math.cos(i * 0.7) * 5.5, 18.5 + (i % 3), -16 + Math.sin(i * 0.7) * 4.5);
      c.scale.y = 0.7; canopies.push(c); }
    for (let i = 0; i < 8; i++) { const root = cyl(g, 0.22, 0.55, 7, bark, -9 + Math.cos(i * 0.8) * 3.6, 0.4, -16 + Math.sin(i * 0.8) * 3.6, 8);
      root.rotation.z = Math.cos(i * 0.8) * 1.25; root.rotation.x = -Math.sin(i * 0.8) * 1.25; }
    // face-assembly shrine at roots: eyes / nose / mouth plates (rebirth choice)
    const shrine = new THREE.Group(); shrine.position.set(6.5, 0, -11); g.add(shrine);
    box(shrine, 5.4, 0.5, 2, M(0x8e8276, 0.9), 0, 0.25, 0);
    const plateCols = [0xffffff, 0xffe8b8, 0xffd76a];
    for (let i = 0; i < 3; i++) { box(shrine, 1.3, 2.1, 0.22, M(plateCols[i], 0.5, plateCols[i], 0.55), -1.8 + i * 1.8, 1.7, 0); }
    sph(shrine, 0.32, M(0x1a1a22, 0.4), -1.8, 1.95, 0.2); // eye
    cone(shrine, 0.3, 0.9, M(0xc8a84a, 0.5), 0, 1.7, 0.25).rotation.x = Math.PI / 2; // nose
    const mouth = mesh(shrine, new THREE.TorusGeometry(0.42, 0.1, 8, 24, Math.PI),
      M(0x8e2a3a, 0.6), 1.8, 1.85, 0.2, false); mouth.rotation.z = Math.PI; // grin
    const N = api.isMobile ? 36 : 72;
    const fruits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 10),
      M(0xffd98a, 0.4, 0xffb83a, 2.6), N);
    fruits.frustumCulled = false; g.add(fruits);
    const fd = [], dummy = new THREE.Object3D();
    for (let i = 0; i < N; i++) fd.push({ x: -9 + (Math.random() - 0.5) * 13, y: 12 + Math.random() * 8,
      z: -16 + (Math.random() - 0.5) * 10, ph: Math.random() * 10 });
    const soulLight = new THREE.PointLight(0xffc86a, 24, 44, 2); soulLight.position.set(-9, 15, -16); g.add(soulLight);
    for (let i = 0; i < 7; i++) { const d = sph(g, 7 + i, M(0xa8824e, 1), Math.sin(i) * 44, -2.4, -Math.cos(i) * 44);
      d.scale.y = 0.32; }
    ring(g, 8.9, 0xffd76a);
    updaters.push(particles(g, api.isMobile ? 120 : 260, 0xffd76a, 0.055, [38, 13, 28], 0.35));
    updaters.push((dt, t) => { fd.forEach((f, i) => { dummy.position.set(f.x, f.y + Math.sin(t * 1.2 + f.ph) * 0.45, f.z);
        dummy.updateMatrix(); fruits.setMatrixAt(i, dummy.matrix); });
      fruits.instanceMatrix.needsUpdate = true;
      soulLight.intensity = 24 * (0.82 + Math.sin(t * 2.1) * 0.18);
      canopies.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.6 + i) * 0.018; }); });
    return { updaters, skyTex, fog };
  }
  return { rinliminal: liminal, rinatlantis: atlantis, rinamazon: amazon, rinpirate: pirate,
    rinjellybean: jellybean, rininferno: inferno, rincentral: central, treelife: treeLifeUpgraded };
}
