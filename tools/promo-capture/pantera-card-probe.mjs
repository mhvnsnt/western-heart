// Card photo render (2026-12-09, Pantera STEP6): Pantera's own model, held on the LAST frame of his real T7 win pose
// (kg_w00 by default, CARD_WIN=<i>), rendered by the game's own renderer with only the fighter and the scene's lights
// visible, twice: on black and on white clear colour. alpha = 1 - (white - black); colour = black / alpha (exact matte,
// no lighting, colour or material change). Bust framing from the head / chest bones (T7 CharacterSelect layout as the
// reference: head-and-shoulders, three-quarter view). Writes <out>-black.png / <out>-white.png (SIZE square).
// usage: node pantera-card-probe.mjs <outprefix>
import { launch, startFight, frame } from './lib.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; const WIN = +(process.env.CARD_WIN || 0); const SIZE = +(process.env.CARD_SIZE || 1024);
const VIEW = { yaw: +(process.env.CARD_YAW || 0.45), dist: +(process.env.CARD_DIST || 1.55), up: +(process.env.CARD_UP || 0.05), look: +(process.env.CARD_LOOK || -0.22), fov: +(process.env.CARD_FOV || 30) };
const { browser, page } = await launch({ width: 960, height: 540 });
await startFight(page, 'pantera', process.env.OPP || 'demonio');
await page.waitForFunction(() => { const f = window.__game.p1; return !!(f && f.tryAttack && f.t3show); }, null, { timeout: 90000 });
await page.waitForTimeout(8000);
const S = { dist: 5.2, height: 1.3 };
for (let i = 0; i < 30; i++) await frame(page, S);
const sec = await page.evaluate((w) => { const g = window.__game, f = g.p1, o = g.p2;
  window.__whShowVariant = { win: w }; g.roundState = 'intro'; f.vx = o.vx = 0; f.state = 'idle'; o.state = 'idle';
  f._enter('victory'); const l = f.t3show.win || []; return l[w] ? l[w].getClip().duration : 0; }, WIN);
for (let i = 0; i < Math.ceil(sec * 30) + 20; i++) await frame(page, S);
const res = await page.evaluate(([v, size]) => {
  const g = window.__game, A = g.arena, f = g.p1, sc = A.scene, rd = A.renderer, cam = A.camera;
  f.root.updateWorldMatrix(true, true);
  const bone = (re) => { let b = null; f.root.traverse((o) => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
  const head = bone(/(^|:|_)Head$/), chest = bone(/Spine2$|Chest$/);
  const H = head.getWorldPosition(head.position.clone()), C = chest.getWorldPosition(chest.position.clone());
  const y = f.lean.rotation.y + v.yaw;
  const t = H.clone().lerp(C, 0.5); t.y += v.look;
  const P = t.clone(); P.x += Math.sin(y) * v.dist; P.z += Math.cos(y) * v.dist; P.y += v.up;
  const keep = new Set(); f.root.traverse((o) => keep.add(o));
  const hidden = []; sc.traverse((o) => { if (!keep.has(o) && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible) { o.visible = false; hidden.push(o); } });
  let L = null; sc.traverse((o) => { if (!L && o.isLight && o.color) L = o; });
  const bg = sc.background, cc = rd.getClearColor(L.color.clone()), ca = rd.getClearAlpha();
  const saved = { pos: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov, aspect: cam.aspect, size: rd.getSize(f.root.position.clone().set(0, 0, 0)) };
  const trail = f.trail && f.trail.visible; if (f.trail) f.trail.visible = false;
  sc.background = null; rd.setSize(size, size, false);
  cam.position.copy(P); cam.fov = v.fov; cam.aspect = 1; cam.updateProjectionMatrix(); cam.lookAt(t);
  const shots = {};
  for (const [k, c] of [['black', 0x000000], ['white', 0xffffff]]) { rd.setClearColor(c, 1); rd.render(sc, cam); shots[k] = rd.domElement.toDataURL('image/png'); }
  sc.background = bg; rd.setClearColor(cc, ca); rd.setSize(saved.size.x, saved.size.y, false);
  cam.position.copy(saved.pos); cam.quaternion.copy(saved.q); cam.fov = saved.fov; cam.aspect = saved.aspect; cam.updateProjectionMatrix();
  for (const o of hidden) o.visible = true; if (f.trail) f.trail.visible = trail;
  return { shots, anim: f.showAnim, t: f._show && f._show.action.time, dur: f._show && f._show.action.getClip().duration, hidden: hidden.length, head: H.toArray(), view: v };
}, [VIEW, SIZE]);
for (const k of ['black', 'white']) fs.writeFileSync(OUT + '-' + k + '.png', Buffer.from(res.shots[k].split(',')[1], 'base64'));
delete res.shots; fs.writeFileSync(OUT + '.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
await browser.close();
