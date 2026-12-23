// WIRING-MAP systems: CPU personality, simulate, 魂 ACTION, grab-hold, private parts gate.
import assert from 'node:assert/strict';
const P = await import('../game/js/ai/cpu-personality.js');
const S = await import('../game/js/sim-match.js');
const SP = await import('../game/js/spirit-actions.js');
const G = await import('../game/js/grab-hold.js');
const C = await import('../game/js/creation-parts-private.js');
let n = 0; const t = (name, f) => { f(); n++; };
t('archetype resolves', () => { const p = P.resolvePersonality('x', { archetype: 'grappler' }); assert.equal(p.grabBias, .45); });
t('base overrides win', () => assert.equal(P.resolvePersonality('x', { aggression: .1 }).aggression, .1));
t('private table only with flag', () => { globalThis.__WH_CPU_LOGIC = { fighters: { x: 'turtle' } };
  assert.equal(P.resolvePersonality('x').archetype, 'brawler'); globalThis.__WH_PRIVATE_ASSETS = true;
  assert.equal(P.resolvePersonality('x').archetype, 'turtle'); delete globalThis.__WH_PRIVATE_ASSETS; delete globalThis.__WH_CPU_LOGIC; });
t('situations', () => { assert.equal(P.situationOf({ foeDowned: true }), 'foeDown'); assert.equal(P.situationOf({ dist: 5 }), 'far'); assert.equal(P.situationOf({ dist: 1, foeWall: .5 }), 'foeCornered'); });
t('grappler grabs stunned foe', () => { const p = P.resolvePersonality('g', { archetype: 'grappler' }); const r = S.seeded(3);
  let g = 0; for (let i = 0; i < 200; i++) if (P.pickOption(p, { foeStun: .5, dist: 1 }, r).option === 'grab') g++; assert.ok(g > 120, g); });
t('simulate deterministic', () => assert.deepEqual(S.simulateMatch('a', 'b', { seed: 9 }), S.simulateMatch('a', 'b', { seed: 9 })));
t('simulate best of 3', () => { const m = S.simulateMatch('a', 'b', { seed: 4 }); assert.equal(Math.max(...m.wins), 2); });
t('spirit label canon', () => { assert.equal(SP.spiritLabel('en-US'), '魂 ACTION'); assert.equal(SP.spiritLabel('ja-JP'), '魂アクション');
  assert.ok(!/heat action/i.test(JSON.stringify(SP.SPIRIT_LABEL))); assert.match(SP.SPIRIT_FONT_STACK, /Noto Sans JP/); });
t('spirit needs gauge', () => assert.equal(SP.availableSpirit({ foeDowned: true, dist: 1 }), null));
t('spirit wall', () => assert.equal(SP.availableSpirit({ urgeOn: true, foeWall: .5, dist: 1 }).id, 'wall-crush'));
t('spirit consumes gauge once', () => { const a = { _urgeOn: true }; const s = { urgeOn: true, foeDowned: true, dist: 1 };
  assert.equal(SP.trySpirit(a, s).id, 'ground-stomp'); assert.equal(a._urgeOn, false); assert.equal(SP.trySpirit(a, { ...s, spiritUsed: a._spiritUsed }), null); });
t('spirit clip show-only', () => { globalThis.__WH_PRIVATE_ASSETS = true; globalThis.__WH_SHOW_CLIPS = { spirit: { 'wall-crush': 'h1' } };
  assert.equal(SP.trySpirit({}, { urgeOn: true, foeWall: .2, dist: 1 }).clip.showOnly, true); delete globalThis.__WH_PRIVATE_ASSETS; delete globalThis.__WH_SHOW_CLIPS; });
t('grab struggle breaks grip', () => { const g = new G.GrabHold(); g.grab('L', 'foe', 'armL'); let out = []; for (let i = 0; i < 60 && !out.length; i++) out = g.update(.1, 1); assert.equal(out[0].reason, 'broken'); });
t('two-hand grip lasts longer', () => { const a = new G.GrabHold(), b = new G.GrabHold(); a.grab('L', 1); b.grab('L', 1); b.grab('R', 1); a.update(1); b.update(1); assert.ok(b.grip.L > a.grip.L); });
t('throw impulse + leg leverage', () => { const g = new G.GrabHold(); g.grab('L', 1, 'legL'); const r = g.release({ x: 1, y: 0, z: 0 }, 10); assert.equal(r[0].impulse.x, 12.5); assert.ok(!g.holding()); });
t('applyRelease hits bodies', () => { let hit = 0; assert.equal(G.applyRelease([{ target: 1, limb: 'torso', impulse: {} }], () => ({ applyImpulse: () => hit++ })), 1); assert.equal(hit, 1); });
t('no invalid limb', () => assert.equal(new G.GrabHold().grab('L', 1, 'tail'), false));

t('fp priority 100% chain always follows up', () => { const p = { priority: [{ trigger: '1', followUp: '1,2', pct: { low: 100, mid: 100, high: 100 } }] };
  assert.equal(P.resolvePriority(p, '1', 0, () => .999), '1,2'); assert.equal(P.resolvePriority(p, '1', .9, () => .999), '1,2'); });
t('fp priority 0% chain never follows up', () => { const p = { priority: [{ trigger: '1', followUp: '1,2', pct: { low: 0, mid: 0, high: 0 } }] };
  assert.equal(P.resolvePriority(p, '1', 0, () => 0), null); assert.equal(P.resolvePriority(p, '2', 0, () => 0), null); });
t('fp priority first wrestling batch wired', () => { for (const id of ['bannon', 'bf-el-toro-de-oro', 'bf-pablo', 'bf-finxsse', 'vainabel'])
  assert.ok(P.resolvePersonality(id).priority.length > 0, id); assert.deepEqual(P.resolvePersonality('x').priority, []); });
t('fp priority lane B stub roster wired', () => { const ids = ["bf-aaron-ruben", "bf-brutus", "bf-cipher", "bf-cody", "bf-echo", "bf-edwin-kennedy", "bf-hall-nighter", "bf-hollow", "bf-jager", "bf-kobra", "bf-maime", "bf-master-sensei", "bf-onyx", "bf-stan-combs", "bf-static", "bf-stick-up", "bf-tarzanian-devil", "bf-titan", "bf-triple-xxx", "bf-tyneshia", "bf-viper", "bf-wreck-patterson", "cainelias"];
  for (const id of ids) assert.equal(P.resolvePersonality(id).priority.length, 2, id); });

const pub = await C.loadPrivateParts(async () => ({ parts: [{ slot: 'head', glb: 'a.glb', canon: true }] }));
assert.deepEqual(pub, []); n++;
globalThis.__WH_PRIVATE_ASSETS = true;
const priv = await C.loadPrivateParts(async () => ({ parts: [{ slot: 'head', glb: 'a.glb', canon: true }, { slot: 'head', glb: 'b.glb', canon: false }, { slot: 'x', glb: 'c.glb', canon: true }] }));
assert.equal(priv.length, 1); n++;
console.log(`wiring.test: ${n} passed`);
