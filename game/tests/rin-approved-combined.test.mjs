// Rin canonical approved-base gate — FAILS if base is not the approved
// combined hash, or goo / unapproved arm weights / black exterior cavity
// return. Owner rule 2026-12-23: approved = locked base for all lanes.
// — Muse Cape
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert';
const dir = new URL('../../roster/rin/source/', import.meta.url);
const man = JSON.parse(readFileSync(new URL('rin-approved-combined-manifest.json', dir)));
assert.equal(man.canonical, true, 'canonical approved base');
assert.equal(man.approved_base.sha256, 'cd59bd39e46909603a77024963af09034b30ea1e10f1b429467132bc52e7e936', 'approved v19 base hash locked');
const parts = readdirSync(dir).filter(f => f.startsWith('rin-approved-combined.glb.part')).sort();
assert.equal(parts.length, man.parts, 'part count');
const buf = Buffer.concat(parts.map(p => readFileSync(new URL(p, dir))));
assert.equal(buf.length, man.bytes, 'bytes');
assert.equal(createHash('sha256').update(buf).digest('hex'), man.sha256, 'approved combined hash — any other base FAILS');
const ln = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + ln).toString());
assert.ok(!g.meshes.some(m => /goo/i.test(m.name||'') && m.primitives?.length), 'no goo mesh');
assert.ok(!g.animations.some(a => /goo/i.test(a.name||'')), 'no goo clip');
assert.equal(man['weight_changed_arm_hand_verts_absz_gt_0.13'], 0, 'approved v15 arm/hand weights untouched (no v13 football)');
assert.equal(man['weight_changed_leg_verts_y_lt_0.20'], 0, 'approved v11 legs untouched');
assert.ok(g.meshes.some(m => m.name === 'oral_cavity_bag_sealed_v19'), 'v19 sealed contained bag');
assert.ok(man.body_prims_skin_cavity_white[1] > 20000, 'whole mouth interior black incl black gums');
assert.ok(man.teeth_faces_preserved > 100000, 'teeth intact');
assert.equal(man.aperture_faces_cut_mouth_line_only, 10293, 'aperture only narrow mouth line, gum fill retained');
assert.ok(man.magenta_cavity_pixels.back < 2000, 'no black exterior back head');
assert.ok(man.magenta_cavity_pixels.back_low < 200, 'no black back neck');
assert.ok(man.magenta_cavity_pixels.front > 40000, 'mouth interior black front');
assert.equal(g.skins[0].joints.length, 73, 'joints');
assert.ok(g.animations.some(a => a.name === 'kunimitsu_stance'), 'kunimitsu stance');
assert.ok(g.animations.some(a => a.name === 'creepy_extreme_jaw_open'), 'extreme jaw on v19');
console.log('rin-approved-combined gate PASS');
