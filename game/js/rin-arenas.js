/* Rin story arenas v2 — Tekken 8 arena method, owner 2026-12-24.
   T8 (UE5, 60fps: no Nanite/Lumen) builds stages from high-detail
   geometry + smart PBR texture work, baked-ambient + dynamic key/rim,
   destructible/evolving set states, dense layered backdrop, no ground
   circle marker (owner: only liminal + underwater keep theirs).
   Here: real CC0 PBR sets (Poly Haven, game/assets/stages/pbr/),
   noise-displaced geometry (no flat primitives), instanced dressing,
   lathe/extrude hero props, animated ambient life, round evolution. */
import * as THREE from 'three';
const TEX = {};
function pbr(name, rx = 4, ry = 4, tint = 0xffffff, extra = {}) {
  const key = name + rx + 'x' + ry;
  if (!TEX[key]) {
    const load = (s, srgb) => { const t = new THREE.TextureLoader().load(`assets/stages/pbr/${name}-${s}.jpg`);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    TEX[key] = { map: load('diff', true), normalMap: load('nor'), roughnessMap: load('rough') };
  }
  return new THREE.MeshStandardMaterial({ ...TEX[key], color: tint, roughness: 1,
    metalness: 0.02, normalScale: new THREE.Vector2(1.15, 1.15), ...extra });
}
const M = (c, r = 0.85, e = 0, ei = 0) => new THREE.MeshStandardMaterial({
  color: c, roughness: r, metalness: 0.05, emissive: e, emissiveIntensity: ei });
const mesh = (g, geo, mat, x = 0, y = 0, z = 0, shadow = true) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
const box = (g, w, h, d, mat, x, y, z) => mesh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (g, rt, rb, h, mat, x, y, z, seg = 20) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const cone = (g, r, h, mat, x, y, z) => mesh(g, new THREE.ConeGeometry(r, h, 18), mat, x, y, z);
const sph = (g, r, mat, x, y, z) => mesh(g, new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* noise-displace vertices: rock / terrain / canopy masses, never flat */
function displace(geo, amp, freq = 1.6) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * freq + v.y * 2.1) * Math.cos(v.z * freq * 1.3 + v.x) +
      0.5 * Math.sin(v.y * freq * 3.1 + v.z * 2.7);
    const s = 1 + n * amp; p.setXYZ(i, v.x * s, v.y * (1 + n * amp * 0.6), v.z * s); }
  geo.computeVertexNormals(); return geo;
}
const rock = (g, r, mat, x, y, z, sy = 1) => { const m = mesh(g,
  displace(new THREE.IcosahedronGeometry(r, 3), 0.16), mat, x, y, z);
  m.scale.y = sy; m.rotation.y = rnd() * 6.28; return m; };
function ground(g, mat, w = 90, d = 70, z = -18, amp = 0) {
  const geo = new THREE.PlaneGeometry(w, d, 72, 56), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i);
    const dist = Math.hypot(x, y + 18); // keep fight floor flat, terrain rises beyond
    p.setZ(i, amp * Math.max(0, dist - 13) * (0.5 + 0.5 * Math.sin(x * 0.35) * Math.cos(y * 0.3))); }
  geo.computeVertexNormals();
  const m = mesh(g, geo, mat, 0, -0.04, z, false); m.rotation.x = -Math.PI / 2; return m;
}
function floorSlab(g, mat) { // textured fight floor over platform, T8-style worn surface
  const m = mesh(g, new THREE.CylinderGeometry(9.25, 9.7, 0.52, 8), mat, 0, -0.24, 0, false);
  m.rotation.y = Math.PI / 8; return m;
}
function ring(g, r, color) { // ONLY liminal + underwater (owner liked)
  const m = mesh(g, new THREE.TorusGeometry(r, 0.07, 10, 96),
    new THREE.MeshBasicMaterial({ color }), 0, 0.04, 0, false);
  m.rotation.x = Math.PI / 2; return m;
}
function particles(g, n, color, size, area, rise = 0.3) {
  const pos = new Float32Array(n * 3), sd = [];
  for (let i = 0; i < n; i++) { pos.set([(rnd() - 0.5) * area[0], rnd() * area[1], (rnd() - 0.5) * area[2] - 4], i * 3); sd.push(rnd() * 10); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.75, depthWrite: false }));
  pts.frustumCulled = false; g.add(pts);
  return (dt, t) => { const p = geo.attributes.position;
    for (let i = 0; i < n; i++) { let y = p.getY(i) + dt * rise * (0.5 + Math.sin(sd[i]) * 0.5);
      if (y > area[1] || y < 0) y = rise > 0 ? 0 : area[1];
      p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + sd[i]) * dt * 0.15); } p.needsUpdate = true; };
}
function scatter(g, geo, mat, n, fn) {
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false;
  im.castShadow = true; im.receiveShadow = true; const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { fn(d, i); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  g.add(im); return im;
}

export function makeRinBuilders(buildBase) {
  function liminal(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const marble = pbr('marble', 18, 18), marbleFloor = pbr('mosaic', 6, 6, 0xe8edf2);
    ground(g, marble, 120, 110, -30); floorSlab(g, marbleFloor);
    const trim = M(0xb8c6d4, 0.4); trim.metalness = 0.6;
    for (let i = -6; i <= 6; i++) { box(g, 0.1, 0.03, 100, trim, i * 4, 0.02, -34); box(g, 100, 0.03, 0.1, trim, 0, 0.025, -i * 4 - 8); }
    const door = new THREE.Group(); door.position.set(0, 0, -19); g.add(door);
    box(door, 4.2, 7.6, 0.5, marble, 0, 3.8, -0.3);
    const leaf = box(door, 3.0, 6.6, 0.22, pbr('marble', 2, 3, 0xf2f6fa), 0, 3.3, 0.1);
    for (const y of [1.4, 3.3, 5.2]) box(door, 2.4, 1.5, 0.08, trim, 0, y, 0.24);
    sph(door, 0.17, M(0x8aa2ba, 0.25), 1.1, 3.3, 0.42);
    const glow = mesh(door, new THREE.PlaneGeometry(2.9, 6.5),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 0, 3.3, 0.45, false);
    for (const x of [-16, -10.5, 10.5, 16]) { // fluted columns (lathe profile)
      const pts = []; for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector2(0.62 + Math.sin(i / 12 * Math.PI) * 0.1, i / 12 * 9));
      mesh(g, new THREE.LatheGeometry(pts, 24), marble, x, 0, -17);
      box(g, 1.9, 0.55, 1.9, marble, x, 9.25, -17); box(g, 1.9, 0.55, 1.9, marble, x, 0.28, -17); }
    ring(g, 8.9, 0xc8d8e8); // owner-kept
    updaters.push(particles(g, api.isMobile ? 80 : 160, 0xffffff, 0.05, [30, 7, 24], 0.12));
    let state = 0; g.userData.setRoundState = (r) => { state = Math.min(2, Math.max(0, r - 1)); };
    updaters.push((dt) => { leaf.rotation.y += ((state * 0.5) - leaf.rotation.y) * dt;
      glow.material.opacity += ((state === 2 ? 0.9 : state * 0.3) - glow.material.opacity) * dt; });
    return { updaters, skyTex, fog };
  }
  function atlantis(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const coralStone = pbr('coral', 3, 3), sand = pbr('sand', 16, 12, 0xb8d4d2);
    ground(g, sand, 110, 90, -24, 0.05); floorSlab(g, pbr('mosaic', 5, 5, 0x9fc8c4));
    for (const x of [-14, -9, 9, 14]) { // fluted temple columns, broken tops
      const h = 9 + (Math.abs(x) % 3);
      cyl(g, 0.85, 1.05, h, coralStone, x, h / 2, -14, 24);
      for (let i = 0; i < 6; i++) cyl(g, 1.02, 1.02, 0.22, coralStone, x, 1 + i * (h - 2) / 5, -14, 24);
      box(g, 2.5, 0.8, 2.5, coralStone, x, h + 0.4, -14); }
    box(g, 32, 1.3, 2.8, coralStone, 0, 12.4, -14);
    const ped = mesh(g, displace(new THREE.ConeGeometry(4.2, 3.2, 4), 0.05), coralStone, 0, 14.6, -14);
    ped.rotation.y = Math.PI / 4; ped.scale.z = 0.42;
    for (let i = 0; i < 14; i++) rock(g, 0.7 + rnd() * 1.6, coralStone, (rnd() - 0.5) * 44, 0.3, -8 - rnd() * 16, 0.75);
    const coralCols = [0xff6a8a, 0xff9a5c, 0x2ae0c8, 0xb87aff];
    scatter(g, displace(new THREE.ConeGeometry(0.4, 1.6, 9), 0.3), M(0xffffff, 0.75), api.isMobile ? 60 : 140,
      (d, i) => { d.position.set((rnd() - 0.5) * 46, 0.6, -6.5 - rnd() * 18);
        d.scale.setScalar(0.6 + rnd() * 1.7); d.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5);
        d.updateMatrix(); });
    const fish = [];
    for (let i = 0; i < (api.isMobile ? 18 : 40); i++) {
      const f = new THREE.Group();
      const body = sph(f, 0.3, M(coralCols[i % 4], 0.45, coralCols[i % 4], 0.4), 0, 0, 0);
      body.scale.set(1.9, 0.75, 0.4);
      const tail = mesh(f, new THREE.ConeGeometry(0.3, 0.55, 8), body.material, -0.75, 0, 0);
      tail.rotation.z = Math.PI / 2; tail.scale.z = 0.25;
      f.position.set((rnd() - 0.5) * 38, 2 + rnd() * 7.5, -8 - rnd() * 12); g.add(f);
      fish.push({ f, ph: rnd() * 10, sp: 0.6 + rnd() }); }
    for (let i = 0; i < 6; i++) { const ray = mesh(g, new THREE.ConeGeometry(2.6, 20, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xbfeaf2, transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide }),
      -15 + i * 6, 10, -13, false); ray.rotation.z = 0.3; }
    ring(g, 8.9, 0x2ae0c8); // owner-kept underwater
    updaters.push(particles(g, api.isMobile ? 140 : 320, 0xbfeaf2, 0.06, [38, 12, 28], 0.55));
    updaters.push((dt, t) => fish.forEach(({ f, ph, sp }) => {
      f.position.x += Math.sin(t * 0.3 + ph) * dt * sp * 2.2;
      f.position.y += Math.sin(t * 2 + ph) * dt * 0.45; f.rotation.y = Math.cos(t * 0.3 + ph) * 0.7; }));
    return { updaters, skyTex, fog };
  }
  function amazon(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const bark = pbr('bark', 2, 4), forestFloor = pbr('forest', 14, 10);
    ground(g, forestFloor, 110, 90, -24, 0.06); floorSlab(g, pbr('forest', 4, 4, 0xc8d8b0));
    const leafCols = [0x1e6e2e, 0x2e8e3a, 0x14532e, 0x4a9e3a];
    const canopies = [];
    for (let i = 0; i < 30; i++) { const x = (i / 29 - 0.5) * 62, z = -11 - (i % 5) * 4.5, h = 8 + (i % 5) * 1.4;
      const trunk = cyl(g, 0.32, 0.85, h, bark, x, h / 2, z, 12); trunk.rotation.z = (rnd() - 0.5) * 0.09;
      for (let b = 0; b < 3; b++) { const br = cyl(g, 0.1, 0.26, 3.6, bark, x + Math.cos(b * 2.2 + i) * 1.4, h - 0.6, z + Math.sin(b * 2.2) * 1.2, 8);
        br.rotation.z = Math.cos(b * 2.2 + i) * 0.8; }
      const c = mesh(g, displace(new THREE.IcosahedronGeometry(3 + (i % 3) * 1.1, 3), 0.22),
        M(leafCols[i % 4], 0.95), x, h + 2, z); c.scale.y = 0.68; canopies.push(c); }
    scatter(g, displace(new THREE.ConeGeometry(0.55, 1.7, 8), 0.3), M(0x2e7a3a, 0.92), api.isMobile ? 90 : 220,
      (d) => { d.position.set((rnd() - 0.5) * 52, 0.7, -6.5 - rnd() * 20);
        d.scale.setScalar(0.7 + rnd() * 1.8); d.rotation.y = rnd() * 6.28; });
    for (let i = 0; i < 34; i++) { const v = cyl(g, 0.045, 0.045, 5 + rnd() * 5, M(0x2e7a3a, 0.9),
      (rnd() - 0.5) * 42, 7.5, -9 - rnd() * 10, 6); v.rotation.z = (rnd() - 0.5) * 0.35; }
    for (let i = 0; i < 10; i++) rock(g, 0.6 + rnd() * 1.3, pbr('rock', 2, 2, 0x9ab09a), (rnd() - 0.5) * 44, 0.25, -7 - rnd() * 14, 0.7);
    const river = mesh(g, new THREE.PlaneGeometry(90, 9, 48, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e8e9e, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.92 }), 0, 0.03, -19, false);
    river.rotation.x = -Math.PI / 2;
    const rp = river.geometry.attributes.position;
    updaters.push(particles(g, api.isMobile ? 220 : 460, 0xcfeaff, 0.045, [42, 14, 28], -6.5));
    updaters.push((dt, t) => { canopies.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.7 + i) * 0.02; });
      for (let i = 0; i < rp.count; i++) rp.setZ(i, Math.sin(rp.getX(i) * 0.8 + t * 2.4) * 0.07);
      rp.needsUpdate = true; river.geometry.computeVertexNormals(); });
    return { updaters, skyTex, fog };
  }
  function pirate(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const planks = pbr('planks', 10, 4), darkWood = pbr('planks', 3, 2, 0x7a5c40), bark = pbr('bark', 2, 3, 0xa8826a);
    const ship = new THREE.Group(); g.add(ship);
    const deck = box(ship, 36, 0.5, 14, planks, 0, -0.27, -3.5);
    for (let i = 0; i < 9; i++) box(ship, 36, 0.06, 0.14, darkWood, 0, 0.01, -9.8 + i * 1.55); // deck seams
    for (const x of [-16.5, 16.5]) box(ship, 1.1, 3.6, 14, darkWood, x, 1.5, -3.5);
    box(ship, 36, 3.4, 1.1, darkWood, 0, 1.4, -10.2);
    for (let i = 0; i < 12; i++) cyl(ship, 0.09, 0.09, 1.5, darkWood, -15 + i * 2.75, 3.6, -10.2, 8); // rail posts
    cyl(ship, 0.09, 0.09, 33, darkWood, 0, 4.35, -10.2, 8).rotation.z = Math.PI / 2;
    const sails = [];
    for (const [x, h] of [[-10, 16], [0, 19], [10, 15]]) {
      cyl(ship, 0.26, 0.46, h, bark, x, h / 2, -8.6, 14);
      for (const fy of [0.55, 0.8]) {
        const sgeo = new THREE.PlaneGeometry(7.2, h * 0.24, 18, 10);
        const s = mesh(ship, sgeo, new THREE.MeshStandardMaterial({ color: 0xf2e8d8, roughness: 0.92, side: THREE.DoubleSide }), x, h * fy, -8.1);
        sails.push({ s, base: sgeo.attributes.position.array.slice() });
        cyl(ship, 0.09, 0.09, 7.8, bark, x, h * fy + h * 0.13, -8.3, 8).rotation.z = Math.PI / 2; }
      const nest = cyl(ship, 0.85, 0.6, 0.9, darkWood, x, h * 0.94, -8.6, 12); }
    for (const x of [-13, -6.5, 6.5, 13]) { // barrels, lathe bulge + hoops
      const pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector2(0.52 + Math.sin(i / 8 * Math.PI) * 0.14, i / 8 * 1.25));
      mesh(ship, new THREE.LatheGeometry(pts, 18), planks, x, 0, -8);
      for (const y of [0.25, 1.0]) { const hoop = mesh(ship, new THREE.TorusGeometry(0.62, 0.035, 8, 24), M(0x2a2c30, 0.45), x, y, -8);
        hoop.rotation.x = Math.PI / 2; } }
    for (const x of [-9, 9]) { const cannon = cyl(ship, 0.17, 0.24, 2.2, M(0x1c1e24, 0.4), x, 0.85, -9.4, 14);
      cannon.rotation.x = Math.PI / 2.25; box(ship, 0.9, 0.55, 1.3, darkWood, x, 0.3, -8.9); }
    const seaGeo = new THREE.PlaneGeometry(190, 110, 64, 36);
    const sea = mesh(g, seaGeo, new THREE.MeshStandardMaterial({ color: 0x1e6e9e, roughness: 0.16, metalness: 0.4 }), 0, -1.7, -48, false);
    sea.rotation.x = -Math.PI / 2; const sp = seaGeo.attributes.position, seaBase = sp.array.slice();
    const tentacles = [];
    for (let i = 0; i < 7; i++) { const t = new THREE.Group();
      t.position.set(-20 + i * 6.5, -2.2, -17 - (i % 3) * 5.5); g.add(t); let parent = t;
      for (let s = 0; s < 7; s++) { const seg = new THREE.Group(); seg.position.y = s ? 1.55 : 0; parent.add(seg);
        cyl(seg, 0.88 - s * 0.11, 0.98 - s * 0.11, 1.75, M(0x12161e, 0.5), 0, 0.85, 0, 14);
        for (let k = 0; k < 3; k++) sph(seg, 0.2, M(0x9aa8bc, 0.55), 0.6 - s * 0.05, 0.35 + k * 0.5, 0.42);
        parent = seg; }
      t.scale.setScalar(0.001); tentacles.push(t); }
    const rain = particles(g, api.isMobile ? 180 : 400, 0xcfeaff, 0.05, [44, 15, 30], -7.5);
    let target = 0, cur = 0;
    g.userData.setRoundState = (r) => { target = [0, 0.45, 1, 1.35][Math.min(3, Math.max(0, r - 1))]; };
    const daySea = new THREE.Color(0x1e6e9e), blackSea = new THREE.Color(0x05090f);
    updaters.push((dt, t) => { cur += (target - cur) * Math.min(1, dt * 0.5);
      ship.rotation.z = Math.sin(t * (0.5 + cur)) * 0.012 * (1 + cur * 3);
      ship.position.y = Math.sin(t * 0.8) * 0.08 * (1 + cur * 2);
      sails.forEach(({ s, base }, i) => { const p = s.geometry.attributes.position;
        for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(base[j * 3] * 1.1 + t * (1.6 + cur * 3) + i * 2) * (0.16 + cur * 0.4));
        p.needsUpdate = true; s.geometry.computeVertexNormals(); });
      sea.material.color.copy(daySea).lerp(blackSea, Math.min(1, cur));
      sea.position.y = -1.7 + cur * 0.95;
      for (let j = 0; j < sp.count; j++) sp.setZ(j,
        Math.sin(seaBase[j * 3] * 0.22 + t * (1.2 + cur * 2)) * (0.22 + cur * 0.85) +
        Math.cos(seaBase[j * 3 + 1] * 0.3 + t) * (0.14 + cur * 0.5));
      sp.needsUpdate = true;
      tentacles.forEach((tn, i) => { tn.scale.setScalar(Math.max(0.001, cur - i * 0.06));
        tn.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.24 * cur;
        tn.rotation.x = Math.cos(t * 0.7 + i) * 0.16 * cur; });
      if (cur > 0.15) rain(dt * cur, t); });
    return { updaters, skyTex, fog };
  }
  function jellybean(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    ground(g, pbr('mosaic', 14, 10, 0xd88ab8), 110, 90, -24, 0.05);
    floorSlab(g, pbr('mosaic', 5, 5, 0xf0a8cc));
    const candy = [0xff4a8e, 0xffb83a, 0x2ae0ff, 0x8aff5c, 0xb87aff, 0xff6a5c];
    const blobs = [];
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r = 18 + (i % 5) * 4.5;
      const mat = new THREE.MeshPhysicalMaterial({ color: candy[i % 6], roughness: 0.22, clearcoat: 0.9,
        emissive: candy[i % 6], emissiveIntensity: 0.32 });
      const b = mesh(g, displace(new THREE.IcosahedronGeometry(1.7 + (i % 4) * 0.95, 4), 0.1), mat,
        Math.sin(a) * r, 1 + (i % 6) * 1.8, -Math.cos(a) * r * 0.72 - 9);
      b.scale.y = 1.4; blobs.push({ b, ph: i, y: b.position.y }); }
    const jellies = [];
    for (let i = 0; i < 13; i++) { const j = new THREE.Group();
      j.position.set((rnd() - 0.5) * 38, 4 + rnd() * 6.5, -10 - rnd() * 12); g.add(j);
      const dome = sph(j, 0.85, new THREE.MeshPhysicalMaterial({ color: candy[i % 6], transparent: true, opacity: 0.62,
        emissive: candy[i % 6], emissiveIntensity: 0.85, roughness: 0.2, clearcoat: 1 }), 0, 0, 0);
      dome.scale.y = 0.75;
      for (let k = 0; k < 7; k++) { const tent = cyl(j, 0.035, 0.015, 1.9, M(candy[i % 6], 0.6, candy[i % 6], 0.45),
        Math.cos(k) * 0.48, -1.05, Math.sin(k) * 0.48, 6); tent.rotation.z = Math.cos(k) * 0.22; }
      jellies.push({ j, ph: rnd() * 10, y: j.position.y }); }
    scatter(g, displace(new THREE.ConeGeometry(0.42, 1.6, 9), 0.3),
      new THREE.MeshPhysicalMaterial({ color: 0xff8ac8, roughness: 0.3, clearcoat: 0.8, emissive: 0xff4a8e, emissiveIntensity: 0.35 }),
      api.isMobile ? 60 : 130, (d) => { d.position.set((rnd() - 0.5) * 48, 0.7, -7 - rnd() * 18);
        d.scale.setScalar(0.7 + rnd() * 1.9); d.rotation.y = rnd() * 6.28; });
    updaters.push(particles(g, api.isMobile ? 150 : 340, 0xffb8ff, 0.06, [42, 13, 30], 0.4));
    updaters.push((dt, t) => { blobs.forEach(({ b, ph, y }) => { b.position.y = y + Math.sin(t * 1.3 + ph) * 0.4; });
      jellies.forEach(({ j, ph, y }) => { j.position.y = y + Math.sin(t * 1.6 + ph) * 0.65; j.rotation.y += dt * 0.3; }); });
    return { updaters, skyTex, fog };
  }
  function inferno(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const volcanic = pbr('volcanic', 3, 3), burned = pbr('burned', 15, 11);
    ground(g, burned, 115, 95, -26, 0.09); floorSlab(g, pbr('volcanic', 4, 4, 0xc8a090));
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = 20 + (i % 4) * 5.5;
      const spire = mesh(g, displace(new THREE.ConeGeometry(2.6 + (i % 3), 10 + (i % 6) * 2.4, 14, 6), 0.14),
        volcanic, Math.sin(a) * r, 4.2, -Math.cos(a) * r * 0.7 - 10);
      spire.rotation.z = (rnd() - 0.5) * 0.14; }
    for (let i = 0; i < 16; i++) rock(g, 0.6 + rnd() * 1.7, volcanic, (rnd() - 0.5) * 48, 0.3, -7.5 - rnd() * 16, 0.8);
    const lavaMat = M(0xff5a14, 0.35, 0xff3a08, 2.6);
    const rivers = [];
    for (let i = 0; i < 5; i++) { const geo = new THREE.PlaneGeometry(1.5, 34, 4, 40);
      const rv = mesh(g, geo, lavaMat, -15 + i * 7.5, 0.05, -18, false); rv.rotation.x = -Math.PI / 2;
      rivers.push({ rv, base: geo.attributes.position.array.slice() }); }
    const falls = [];
    for (const x of [-17, 17]) { const f = mesh(g, new THREE.PlaneGeometry(3, 14, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xff6a1e, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), x, 7, -21, false);
      falls.push(f); }
    scatter(g, displace(new THREE.IcosahedronGeometry(0.5, 2), 0.2), lavaMat, api.isMobile ? 40 : 90,
      (d) => { d.position.set((rnd() - 0.5) * 46, 0.28, -7 - rnd() * 17); d.scale.setScalar(0.6 + rnd() * 1.6); d.rotation.y = rnd() * 6.28; });
    const fireLight = new THREE.PointLight(0xff6a1e, 30, 50, 2); fireLight.position.set(0, 5.5, -15); g.add(fireLight);
    updaters.push(particles(g, api.isMobile ? 200 : 430, 0xff9a3a, 0.06, [44, 14, 32], 1.15));
    updaters.push((dt, t) => { fireLight.intensity = 30 * (0.82 + Math.sin(t * 7) * 0.1 + Math.sin(t * 13.7) * 0.08);
      falls.forEach((f, i) => { f.material.opacity = 0.74 + Math.sin(t * 5 + i * 3) * 0.16; });
      rivers.forEach(({ rv }, i) => { rv.material.emissiveIntensity = 2.6 + Math.sin(t * 3 + i * 1.7) * 0.7; }); });
    return { updaters, skyTex, fog };
  }
  function central(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    const rockMat = pbr('rock', 5, 5), stone = pbr('mosaic', 3, 3, 0xcabfae);
    ground(g, pbr('rock', 16, 12, 0xb0a294), 120, 100, -28, 0.1);
    floorSlab(g, pbr('mosaic', 5, 5, 0xe2d4ba));
    const mountain = mesh(g, displace(new THREE.ConeGeometry(52, 40, 48, 10), 0.1, 0.55),
      pbr('rock', 9, 6, 0x8a7e96), 0, -19, -66); mountain.scale.z = 0.62;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2;
      const x = Math.sin(a) * 14.5, z = -Math.cos(a) * 10.5 - 2;
      cyl(g, 0.6, 0.85, 8, stone, x, 4, z, 18);
      box(g, 1.9, 0.6, 1.9, stone, x, 8.3, z);
      sph(g, 0.55, M(0xc8a84a, 0.3, 0x8a6a1e, 0.7), x, 9.1, z); }
    for (let i = 0; i < 12; i++) rock(g, 0.7 + rnd() * 1.8, rockMat, (rnd() - 0.5) * 52, 0.3, -8 - rnd() * 18, 0.85);
    // nine Nameplates standing on the seal (no ground circle — owner)
    const plates = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2;
      const plate = box(g, 0.95, 1.45, 0.18, M(0xc8a84a, 0.32, 0x8a6a1e, 0.55),
        Math.sin(a) * 6.6, 0.85, -Math.cos(a) * 6.6);
      plate.rotation.y = a; plates.push(plate);
      box(g, 1.2, 0.3, 0.7, stone, Math.sin(a) * 6.6, 0.15, -Math.cos(a) * 6.6).rotation.y = a; }
    const magColors = [0x3ae08a, 0xff5a2a, 0xffd76a, 0xb8c8e8, 0x2a9eff];
    const orbs = magColors.map((c, i) => { const a = (i / 5) * Math.PI * 2;
      return sph(g, 0.58, M(c, 0.22, c, 2.6), Math.sin(a) * 11, 4.9, -Math.cos(a) * 8.5 - 2); });
    const throne = new THREE.Group(); throne.position.set(0, 0, -13.5); g.add(throne);
    box(throne, 4, 0.9, 3, stone, 0, 0.45, 0); box(throne, 3, 4.4, 0.7, stone, 0, 2.9, -1.15);
    box(throne, 2.3, 0.8, 2.3, M(0xc8a84a, 0.35, 0x8a6a1e, 0.5), 0, 1.25, 0.1);
    for (const x of [-1.75, 1.75]) box(throne, 0.55, 1.9, 2.5, stone, x, 1.6, 0);
    const crest = mesh(throne, displace(new THREE.ConeGeometry(1.9, 2.6, 10), 0.06),
      M(0xc8a84a, 0.35, 0x8a6a1e, 0.6), 0, 6.3, -1.15); crest.scale.z = 0.45;
    for (let i = 0; i < 5; i++) box(g, 7 - i * 0.9, 0.42, 1.5, stone, 0, 0.21 + i * 0.42, -9.6 - i * 0.85); // throne steps
    updaters.push(particles(g, api.isMobile ? 150 : 330, 0xffe8b8, 0.055, [42, 13, 32], 0.45));
    let sealState = 0; g.userData.setRoundState = (r) => { sealState = Math.min(2, Math.max(0, r - 1)); };
    updaters.push((dt, t) => { orbs.forEach((o, i) => { o.position.y = 4.9 + Math.sin(t * 1.4 + i * 1.3) * 0.5; });
      plates.forEach((p, i) => { p.material.emissiveIntensity = 0.55 + sealState * 0.8 + Math.sin(t * 2 + i) * 0.15; }); });
    return { updaters, skyTex, fog };
  }
  function treeLifeUpgraded(g, def, api) {
    const { updaters, skyTex, fog } = buildBase(g, def, api);
    ground(g, pbr('forest', 15, 11, 0xd8c8a0), 115, 95, -26, 0.07);
    floorSlab(g, pbr('forest', 4, 4, 0xe2d8b2));
    const bark = pbr('bark', 3, 6), leaf = [0x1e6e2e, 0x2e8e3a, 0x7ab648];
    const trunkPts = []; for (let i = 0; i <= 14; i++)
      trunkPts.push(new THREE.Vector2(3.9 - i / 14 * 1.7 + Math.sin(i * 1.7) * 0.22, i / 14 * 21));
    const trunk = mesh(g, displace(new THREE.LatheGeometry(trunkPts, 28), 0.05, 0.8), bark, -9.5, 0, -17);
    trunk.rotation.z = 0.05;
    for (let i = 0; i < 8; i++) { const br = cyl(g, 0.26, 0.65, 9, bark,
      -9.5 + Math.cos(i * 0.85) * 3.8, 17.5, -17 + Math.sin(i * 0.85) * 3.4, 10);
      br.rotation.z = Math.cos(i * 0.85) * 0.85; br.rotation.x = Math.sin(i * 0.85) * 0.5; }
    const canopies = [];
    for (let i = 0; i < 11; i++) { const c = mesh(g,
      displace(new THREE.IcosahedronGeometry(3.6 + (i % 3) * 1.4, 3), 0.22), M(leaf[i % 3], 0.95),
      -9.5 + Math.cos(i * 0.62) * 6.2, 19.5 + (i % 3) * 1.2, -17 + Math.sin(i * 0.62) * 5);
      c.scale.y = 0.68; canopies.push(c); }
    for (let i = 0; i < 9; i++) { const root = cyl(g, 0.2, 0.62, 8, bark,
      -9.5 + Math.cos(i * 0.75) * 4, 0.4, -17 + Math.sin(i * 0.75) * 4, 10);
      root.rotation.z = Math.cos(i * 0.75) * 1.22; root.rotation.x = -Math.sin(i * 0.75) * 1.22; }
    scatter(g, displace(new THREE.ConeGeometry(0.5, 1.6, 8), 0.3), M(0x3a8e3a, 0.92), api.isMobile ? 70 : 160,
      (d) => { d.position.set((rnd() - 0.5) * 50, 0.65, -6.5 - rnd() * 20); d.scale.setScalar(0.7 + rnd() * 1.7); d.rotation.y = rnd() * 6.28; });
    const shrine = new THREE.Group(); shrine.position.set(7, 0, -11.5); g.add(shrine);
    box(shrine, 6, 0.55, 2.3, pbr('mosaic', 3, 1), 0, 0.28, 0);
    const plateCols = [0xffffff, 0xffe8b8, 0xffd76a];
    for (let i = 0; i < 3; i++) box(shrine, 1.45, 2.4, 0.24, M(plateCols[i], 0.45, plateCols[i], 0.6), -2 + i * 2, 1.9, 0);
    sph(shrine, 0.36, M(0x1a1a22, 0.35), -2, 2.2, 0.22);
    cone(shrine, 0.34, 1, M(0xc8a84a, 0.45), 0, 1.9, 0.3).rotation.x = Math.PI / 2;
    const mouth = mesh(shrine, new THREE.TorusGeometry(0.48, 0.11, 8, 28, Math.PI), M(0x8e2a3a, 0.55), 2, 2.05, 0.22, false);
    mouth.rotation.z = Math.PI;
    const N = api.isMobile ? 40 : 84;
    const fruits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 14, 12), M(0xffd98a, 0.35, 0xffb83a, 2.8), N);
    fruits.frustumCulled = false; g.add(fruits);
    const fd = [], dummy = new THREE.Object3D();
    for (let i = 0; i < N; i++) fd.push({ x: -9.5 + (rnd() - 0.5) * 15, y: 13 + rnd() * 8.5, z: -17 + (rnd() - 0.5) * 11, ph: rnd() * 10 });
    const soulLight = new THREE.PointLight(0xffc86a, 28, 48, 2); soulLight.position.set(-9.5, 16, -17); g.add(soulLight);
    for (let i = 0; i < 7; i++) { const d = rock(g, 8 + i, pbr('sand', 4, 2, 0xc8a86a), Math.sin(i * 1.1) * 46, -3, -Math.cos(i * 1.1) * 46 - 8, 0.3); }
    updaters.push(particles(g, api.isMobile ? 130 : 290, 0xffd76a, 0.055, [42, 14, 32], 0.35));
    updaters.push((dt, t) => { fd.forEach((f, i) => { dummy.position.set(f.x, f.y + Math.sin(t * 1.2 + f.ph) * 0.5, f.z);
        dummy.updateMatrix(); fruits.setMatrixAt(i, dummy.matrix); });
      fruits.instanceMatrix.needsUpdate = true;
      soulLight.intensity = 28 * (0.82 + Math.sin(t * 2.1) * 0.18);
      canopies.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.6 + i) * 0.018; }); });
    return { updaters, skyTex, fog };
  }
  // Owner 2026-12-25: flat procedural liminal builder REJECTED/disabled as arena.
  // Liminal Chamber is extract-only (actual Sparking! ZERO Map006); rinliminal
  // is intentionally NOT registered, so it cannot be fielded or shown as the arena.
  return { rinatlantis: atlantis, rinamazon: amazon, rinpirate: pirate,
    rinjellybean: jellybean, rininferno: inferno, rincentral: central, treelife: treeLifeUpgraded };
}
export const RIN_ARENA_GROUND_CIRCLES = { 'rin-atlantis': true }; // liminal removed: extract-only, procedural builder disabled (owner 2026-12-25)
export const LIMINAL_PROCEDURAL_BUILDER = { id: 'rinliminal', status: 'owner-rejected-disabled', banned: true, extractOnly: 'Sparking! ZERO Map006' };
