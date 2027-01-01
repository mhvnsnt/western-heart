import {readFileSync} from 'node:fs'; import assert from 'node:assert';
const root=new URL('../../',import.meta.url);
const reg=JSON.parse(readFileSync(new URL('data-sources/wire-all-20261223.json',root)));
assert.equal(reg.format,'wh-wire-all/1');
for(const k of ['tekken8','nioh','doa','duplicate_split']) assert.ok(reg.sources[k],k);
let rows=0;
for(const [f,code] of [['rin','knm'],['retsu','crz'],['kai','mrz'],['star','elz']]){
 const p=JSON.parse(readFileSync(new URL(`game/assets/movesets/${f}-split.json`,root)));
 assert.equal(p.t7_code,code); assert.equal(p.selectable,false);
 assert.equal(Object.keys(p.moves).length,p.counts.overlay_rows); rows+=p.counts.overlay_rows;
 const w=JSON.parse(readFileSync(new URL(`game/assets/anim/t7/${code}/wire.json`,root)));
 assert.equal(w.fighters[f].moves_wired,p.counts.overlay_rows);
}
assert.equal(rows,481); console.log('wire-all PASS rows',rows);
