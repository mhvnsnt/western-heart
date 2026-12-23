#!/usr/bin/env python3
"""Delete old procedural goo drip from Rin v20; new 3D ooze attaches later as sim, not baked.
Removes only goo_black_ooze node/mesh/material + goo_ooze clip, zeroes its buffer ranges.
All other geometry/accessors/rig/mouth/tongue/uvula/clips preserved. — Muse Cape"""
import json,struct,hashlib,os
SRC=os.path.expanduser("~/workspace/western-heart/rin-mouth-wall-v20/gen/rin-mouth-wall-v20.glb")
OUT=os.path.expanduser("~/workspace/western-heart/rin-nogoo-v20/gen/rin-nogoo-v20.glb")
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln])
off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=bytearray(d[off+8:off+8+bln])
def isgoo(x): return any(k in (x.get('name') or '').lower() for k in ('goo','ooze','drip'))
gn=[i for i,n in enumerate(g['nodes']) if isgoo(n)]; gm=[i for i,m in enumerate(g['meshes']) if isgoo(m)]
gt=[i for i,m in enumerate(g['materials']) if isgoo(m)]; ga=[i for i,a in enumerate(g['animations']) if isgoo(a)]
print('goo node/mesh/mat/anim',gn,gm,gt,ga)
# zero goo geometry + clip bytes
acc=set()
for mi in gm:
 for pr in g['meshes'][mi]['primitives']:
  acc.update(pr['attributes'].values()); acc.add(pr['indices'])
  print('goo verts',g['accessors'][pr['attributes']['POSITION']]['count'],'idx',g['accessors'][pr['indices']]['count'],
        'pos min/max',g['accessors'][pr['attributes']['POSITION']].get('min'),g['accessors'][pr['attributes']['POSITION']].get('max'))
for ai in ga:
 for s in g['animations'][ai]['samplers']: acc.add(s['input']); acc.add(s['output'])
zeroed=0
for bv_i in sorted(set(g['accessors'][a]['bufferView'] for a in acc)):
 bv=g['bufferViews'][bv_i]
 if bv.get('buffer',0)==0:
  o=bv.get('byteOffset',0); buf[o:o+bv['byteLength']]=b'\x00'*bv['byteLength']; zeroed+=bv['byteLength']
print('zeroed goo bytes',zeroed)
def remap(n,drop):
 m={};k=0
 for i in range(n):
  if i not in drop: m[i]=k;k+=1
 return m
nmap=remap(len(g['nodes']),set(gn)); mmap=remap(len(g['meshes']),set(gm)); tmap=remap(len(g['materials']),set(gt))
g['nodes']=[n for i,n in enumerate(g['nodes']) if i not in gn]
for n in g['nodes']:
 if 'children' in n: n['children']=[nmap[c] for c in n['children'] if c in nmap]
 if 'mesh' in n: n['mesh']=mmap[n['mesh']]
g['meshes']=[m for i,m in enumerate(g['meshes']) if i not in gm]
for m in g['meshes']:
 for pr in m['primitives']:
  if 'material' in pr: pr['material']=tmap[pr['material']]
g['materials']=[m for i,m in enumerate(g['materials']) if i not in gt]
g['animations']=[a for i,a in enumerate(g['animations']) if i not in ga]
for a in g['animations']:
 for c in a['channels']: c['target']['node']=nmap[c['target']['node']]
for s in g.get('skins',[]):
 s['joints']=[nmap[j] for j in s['joints']]
 if 'skeleton' in s: s['skeleton']=nmap[s['skeleton']]
for sc in g.get('scenes',[]): sc['nodes']=[nmap[n] for n in sc['nodes'] if n in nmap]
g.setdefault('extras',{})['rin_goo_removed']='old procedural goo_black_ooze mesh/node/material + goo_ooze clip deleted 2026-12-23; new 3D ooze sim attaches later, not baked — Muse Cape'
js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\x00')+bytes(buf)
open(OUT,'wb').write(out)
for i in range(0,len(out),8500000): open(f"{OUT}.part{i//8500000:02d}",'wb').write(out[i:i+8500000])
print(OUT,len(out),hashlib.sha256(out).hexdigest(),'parts',(len(out)+8499999)//8500000)
print('meshes',[m['name'] for m in g['meshes']]); print('anims',[a['name'] for a in g['animations']])
assert not any(isgoo(x) for x in g['nodes']+g['meshes']+g['materials']+g['animations'])
