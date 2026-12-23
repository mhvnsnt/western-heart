#!/usr/bin/env python3
"""Bake Cain/Undertaker + Ryuji/Rock own banks from held No Mercy clips.

Source: teardown/aki-n64/clips/nomercy/<key>__P1|P2.json (AKI N64 decode,
pose-joint positions, named moves in teardown/aki-n64/maps/nomercy-map.json).
Conversion: pose joints -> WH bones; per-bone world quat = shortest arc
from rest segment dir to pose segment dir, local = parent^-1 * world.
Twist about the segment axis is unobserved in position data and stays at
rest (disclosed). FK reconstruction error vs source joints is measured
into each bank-manifest. P2 receiver clips convert identically into
pairs/ (live pair playback still owed; P1 slots are live-bound).
Rights: retail game motion, internal reference only; not for sale.
-- Muse Cape (null8-wire lane)
Usage: nomercy_bank_bake.py <clips_dir> <out_root>
"""
import json, math, os, sys, hashlib

# WH bone -> (parent, pose joint, segment-target pose joint or None)
BONES = [
 ('Root', None, 'pelvis', 'spineLow'), ('Hips', 'Root', 'pelvis', 'spineLow'),
 ('Spine', 'Hips', 'spineLow', 'spineMid'), ('Chest', 'Spine', 'spineMid', 'neck'),
 ('Neck', 'Chest', 'neck', 'head'), ('Head', 'Neck', 'head', None),
 ('LeftShoulder', 'Chest', 'chest', 'shL'), ('LeftArm', 'LeftShoulder', 'shL', 'elL'),
 ('LeftForeArm', 'LeftArm', 'elL', 'haL'), ('LeftHand', 'LeftForeArm', 'haL', None),
 ('RightShoulder', 'Chest', 'chest', 'shR'), ('RightArm', 'RightShoulder', 'shR', 'elR'),
 ('RightForeArm', 'RightArm', 'elR', 'haR'), ('RightHand', 'RightForeArm', 'haR', None),
 ('LeftUpLeg', 'Hips', 'hipL', 'knL'), ('LeftLeg', 'LeftUpLeg', 'knL', 'ftL'),
 ('LeftFoot', 'LeftLeg', 'ftL', 'toL'), ('LeftToeBase', 'LeftFoot', 'toL', None),
 ('RightUpLeg', 'Hips', 'hipR', 'knR'), ('RightLeg', 'RightUpLeg', 'knR', 'ftR'),
 ('RightFoot', 'RightLeg', 'ftR', 'toR'), ('RightToeBase', 'RightFoot', 'toR', None),
]
# Authored neutral rest (WH axes: x left, y up, z fwd), segment dirs only
# are load-bearing; disclosed approximation, not motion data.
REST = {'Root':[0,1.03,0],'Hips':[0,1.06,0],'Spine':[0,1.18,0.01],'Chest':[0,1.32,0.03],
 'Neck':[0,1.54,0.04],'Head':[0,1.68,0.05],'LeftShoulder':[0.08,1.50,0.03],
 'LeftArm':[0.29,1.50,0.03],'LeftForeArm':[0.52,1.50,0.03],'LeftHand':[0.80,1.50,0.03],
 'RightShoulder':[-0.08,1.50,0.03],'RightArm':[-0.29,1.50,0.03],
 'RightForeArm':[-0.52,1.50,0.03],'RightHand':[-0.80,1.50,0.03],
 'LeftUpLeg':[0.11,1.03,0],'LeftLeg':[0.11,0.56,0.01],'LeftFoot':[0.11,0.01,0.01],
 'LeftToeBase':[0.11,0.01,0.30],'RightUpLeg':[-0.11,1.03,0],'RightLeg':[-0.11,0.56,0.01],
 'RightFoot':[-0.11,0.01,0.01],'RightToeBase':[-0.11,0.01,0.30]}
# Segment lengths measured (median) from held AKI pose joints, 2026-12-23.
REST_SEG = {  # bone -> rest segment end joint name (child in REST space)
 'Root':'Hips','Hips':'Spine','Spine':'Chest','Chest':'Neck','Neck':'Head',
 'LeftShoulder':'LeftArm','LeftArm':'LeftForeArm','LeftForeArm':'LeftHand',
 'RightShoulder':'RightArm','RightArm':'RightForeArm','RightForeArm':'RightHand',
 'LeftUpLeg':'LeftLeg','LeftLeg':'LeftFoot','LeftFoot':'LeftToeBase',
 'RightUpLeg':'RightLeg','RightLeg':'RightFoot','RightFoot':'RightToeBase'}

BANKS = {
 'nomercy_undertaker': {
  'slots': {'light':'nm_no_mercy_undertaker_punch','grab':'nm_no_mercy_tombstone_piledriver',
            'heavy':'nm_no_mercy_chokeslam_01','medium':'nm_no_mercy_last_ride',
            'intro':'nm_no_mercy_undertaker_01','win':'nm_no_mercy_undertaker_02'},
  'pairs': ['nm_no_mercy_tombstone_piledriver','nm_no_mercy_last_ride','nm_no_mercy_chokeslam_01',
            'nm_chokeslam_from_hell_01','nm_no_mercy_two_handed_chokeslam','nm_swinging_chokeslam']},
 'nomercy_rock': {
  'slots': {'light':'nm_rock_punch','grab':'nm_no_mercy_rock_bottom',
            'heavy':'nm_rock_spinebuster','medium':'nm_no_mercy_people_s_elbow',
            'intro':'nm_rock_01'},
  'pairs': ['nm_no_mercy_rock_bottom','nm_no_mercy_sharpshooter','nm_no_mercy_people_s_elbow',
            'nm_rock_spinebuster','nm_rock_stomp','nm_rock_spinning_ddt']},
}
FILE = {'light':'t3_light','medium':'t3_medium','heavy':'t3_heavy','grab':'t3_grab',
        'intro':'t3_stance','win':'t3_win_rp'}

def sub(a,b): return [a[i]-b[i] for i in range(3)]
def norm(v):
    n = math.sqrt(sum(x*x for x in v)) or 1.0; return [x/n for x in v]
def cross(a,b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def arc(a,b):  # shortest-arc quat xyzw rotating unit a to unit b
    a,b = norm(a),norm(b); d = sum(a[i]*b[i] for i in range(3))
    if d > 0.999999: return [0,0,0,1]
    if d < -0.999999:
        ax = norm(cross(a,[1,0,0]) if abs(a[0])<0.9 else cross(a,[0,1,0]))
        return ax+[0]
    c = cross(a,b); q = c+[1+d]; n = math.sqrt(sum(x*x for x in q))
    return [x/n for x in q]
def qmul(a,b):
    x,y,z,w=a; X,Y,Z,W=b
    return [w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W, w*W-x*X-y*Y-z*Z]
def qinv(q): return [-q[0],-q[1],-q[2],q[3]]
def wh(v): return [v[2], v[1], v[0]]  # pose (fwd,up,left) -> WH (left,up,fwd)

def convert(src, bank, slot, key, side):
    rot = {b[0]: [] for b in BONES}; root_t = []; errs = []
    for fr in src['keys']:
        pose = fr['pose']; world = {}
        for name,parent,joint,target in BONES:
            if target and joint in pose and target in pose:
                rest_dir = sub(REST[REST_SEG[name]], REST[name])
                pose_dir = wh(sub(pose[target], pose[joint]))
                world[name] = arc(rest_dir, pose_dir)
            else:
                world[name] = world.get(parent, [0,0,0,1])
            local = qmul(qinv(world[parent]), world[name]) if parent else world[name]
            rot[name].append([round(v,6) for v in local])
        p0 = src['keys'][0]['pose']['pelvis']; p = pose['pelvis']
        root_t.append([round(v,6) for v in wh(sub(p,p0))])
    fps = round(len(src['keys'])/src['dur']) if src.get('dur') else 60
    return {'format':'wh-anim/1','fps':float(fps),
      'anim_set':'SHOW' if slot in ('intro','win') else 'FIGHT',
      'bones':[b[0] for b in BONES],'rot_xyzw':rot,'root_t':root_t,
      'loop': slot=='win','bank':bank,'slot':slot,
      'source':{'game':'WWF No Mercy (AKI/THQ, N64)','clip':key,'side':side,
        'held':'teardown/aki-n64/clips/nomercy/%s__%s.json'% (key,side),
        'conversion':'pose joints -> shortest-arc segment quats (twist at rest, disclosed)',
        'rights':'retail game motion, internal reference only; not for redistribution/sale'}}

def fk_error(clip, src):
    """Mean joint-position error (m) of FK vs source pose, segment-mapped."""
    total = 0.0; count = 0
    for fi,fr in enumerate(src['keys']):
        G={}; X={}
        for name,parent,joint,target in BONES:
            q = clip['rot_xyzw'][name][min(fi,len(clip['rot_xyzw'][name])-1)]
            if parent:
                G[name]=qmul(G[parent],q)
                off = sub(REST[name],REST[parent])
                x,y,z,w = G[parent]
                tx,ty,tz = 2*(y*off[2]-z*off[1]),2*(z*off[0]-x*off[2]),2*(x*off[1]-y*off[0])
                r=[off[0]+w*tx+(y*tz-z*ty),off[1]+w*ty+(z*tx-x*tz),off[2]+w*tz+(x*ty-y*tx)]
                X[name]=[X[parent][i]+r[i] for i in range(3)]
            else:
                G[name]=q; X[name]=[REST[name][i]+clip['root_t'][fi][i] for i in range(3)]
        base = wh(sub(fr['pose']['pelvis'], src['keys'][0]['pose']['pelvis']))
        for name,parent,joint,target in BONES:
            if joint in fr['pose'] and name not in ('Root','LeftShoulder','RightShoulder'):
                want = [REST['Hips'][i]+base[i]+wh(sub(fr['pose'][joint],fr['pose']['pelvis']))[i] for i in range(3)]
                total += math.dist(X[name],want); count += 1
    return round(total/max(count,1),4)

def main():
    clips_dir, out_root = sys.argv[1], sys.argv[2]
    for bank, spec in BANKS.items():
        out = os.path.join(out_root, bank); os.makedirs(os.path.join(out,'pairs'), exist_ok=True)
        manifest = {'format':'wh-nomercy-bank/1','bank':bank,'live_bound':True,
          'slots':{},'pairs':{},'missing_slots_note':'stance/walks/block/hit/ko etc not in named No Mercy set; embedded fallback, never generic'}
        for slot,key in spec['slots'].items():
            src = json.load(open(os.path.join(clips_dir, key+'__P1.json')))
            clip = convert(src,bank,slot,key,'P1')
            p = os.path.join(out, FILE[slot]+'.json')
            json.dump(clip, open(p,'w'), separators=(',',':'))
            manifest['slots'][slot] = {'clip':key,'file':FILE[slot]+'.json',
              'frames':len(clip['root_t']),'fk_mean_err_m':fk_error(clip,src),
              'sha256':hashlib.sha256(open(p,'rb').read()).hexdigest()}
        for key in spec['pairs']:
            for side in ('P1','P2'):
                f = os.path.join(clips_dir, key+'__'+side+'.json')
                if not os.path.exists(f) or os.path.getsize(f) < 1000:
                    manifest['pairs'].setdefault(key,{})[side] = None; continue
                src = json.load(open(f)); clip = convert(src,bank,'pair',key,side)
                p = os.path.join(out,'pairs',key+'__'+side+'.json')
                json.dump(clip, open(p,'w'), separators=(',',':'))
                manifest['pairs'].setdefault(key,{})[side] = {
                  'file':'pairs/'+key+'__'+side+'.json','frames':len(clip['root_t']),
                  'fk_mean_err_m':fk_error(clip,src)}
        skel = {'format':'wh-anim-skel/1','tool':'tools/anim/nomercy_bank_bake.py',
          'note':'Neutral rest dirs (authored approximation, disclosed); clip quats are shortest-arc segment rotations from AKI pose joints. Faces +Z, left = +X.',
          'root':'Root','root_rest_y':1.03,
          'joints':[{'name':n,'parent':p,'rest':REST[n]} for n,p,_,_ in BONES]}
        json.dump(skel, open(os.path.join(out,'skeleton.json'),'w'), indent=1)
        json.dump(manifest, open(os.path.join(out,'bank-manifest.json'),'w'), indent=1)
        print(bank, manifest['slots'].keys(),
              'fk_err', [v['fk_mean_err_m'] for v in manifest['slots'].values()])

if __name__ == '__main__': main()
