// Rin no-goo gate: old procedural drip must never return. — Muse Cape
import {readFileSync,readdirSync} from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert';
const dir=new URL('../../roster/rin/source/',import.meta.url);
const parts=readdirSync(dir).filter(f=>f.startsWith('rin-nogoo-v20.glb.part')).sort();
assert.equal(parts.length,21,'21 parts');
const buf=Buffer.concat(parts.map(p=>readFileSync(new URL(p,dir))));
const man=JSON.parse(readFileSync(new URL('rin-nogoo-v20-manifest.json',dir),'utf8'));
assert.equal(buf.length,man.bytes);assert.equal(createHash('sha256').update(buf).digest('hex'),man.sha256);
const ln=buf.readUInt32LE(12);const g=JSON.parse(buf.subarray(20,20+ln).toString());
for(const k of ['nodes','meshes','materials','animations'])
  for(const x of g[k]) assert.ok(!/goo|ooze|drip/i.test(x.name||''),`${k} ${x.name} must not exist`);
assert.equal(g.meshes.length,5);assert.ok(g.animations.some(a=>a.name==='kunimitsu_stance'));
assert.ok(g.meshes.some(m=>/tongue/.test(m.name))&&g.meshes.some(m=>/uvula/.test(m.name)));
console.log('rin-nogoo-v20 gate PASS');
