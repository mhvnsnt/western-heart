import json,os,base64
import numpy as np
BASE='/home/hatch/workspace/western-heart-megami-dec23/repo/game/assets/anim/t3/jun/'
# Whole-character yaw180: premultiply ROOT (Hips) local by Y180 quat (0,1,0,0):
# q' = (0,1,0,0)*(x,y,z,w) = (z, w, -x, -y)  [quaternion mul xyzw]
def rootflip(q):
    x,y,z,w=q; return [z,w,-x,-y]
for fn in sorted(os.listdir(BASE)):
    if fn.startswith('t3_') and fn.endswith('.json'):
        d=json.load(open(BASE+fn))
        if 'rot_xyzw' not in d: continue
        d['rot_xyzw']['Hips']=[rootflip(q) for q in d['rot_xyzw']['Hips']]
        d['root_t']=[[-r[0],r[1],-r[2]] for r in d['root_t']]
        d['rebake_note']=(d.get('rebake_note','')+' | 2026-12-24 Megami lane: whole-bank yaw180 facing correction (bank measured facing -Z in canonical +Z frame: head/hands/feet behind hips; root-only rigid yaw, frames/segments/locals unchanged).').strip()
        json.dump(d,open(BASE+fn,'w'),separators=(',',':')); print(fn)
pack=json.load(open(BASE+'rows.pack.json')); bones=pack['bones']; hi=bones.index('Hips')
def b64i16(s): return np.frombuffer(base64.b64decode(s),dtype='<i2')
def enc(a): return base64.b64encode(np.clip(np.round(a),-32767,32767).astype('<i2').tobytes()).decode()
for key,rec in pack['rows'].items():
    q=b64i16(rec['q']).reshape(rec['n'],len(bones),4).astype(float)
    h=q[:,hi].copy(); q[:,hi,0]=h[:,2]; q[:,hi,1]=h[:,3]; q[:,hi,2]=-h[:,0]; q[:,hi,3]=-h[:,1]
    rec['q']=enc(q.reshape(-1))
    rec['rx']=enc(-b64i16(rec['rx']).astype(float)); rec['rz']=enc(-b64i16(rec['rz']).astype(float))
pack['rebake_note']=(pack.get('rebake_note','')+' | 2026-12-24 yaw180 facing correction (root-only), same as bank clips.')
json.dump(pack,open(BASE+'rows.pack.json','w'),separators=(',',':')); print('rows',len(pack['rows']))
