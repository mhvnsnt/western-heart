#!/usr/bin/env python3
"""Bake Vain Abel / Bass Armstrong own bank from held DOA6 clips.

Source: doa6-Bass.json (release doa6-gtainside-ifp-20261122, sha256
4b1155d5...), 606 numbered clips on GTA:SA ped skeleton, no
number->DOA-move mapping exists. Slot picks below are MEASURED
kinematic candidates (loop seam, root travel, limb angular travel),
never claimed as named DOA moves. Conversion: per-bone local delta
from stance frame 0 (BAS00000), GTA->WH bone names, root axes
(x lateral, y fwd, z up) -> WH (x left, y up, z fwd). Live-bound null8-wire 2026-12-23 after FK eye proof (16/20 slots).
Rights: retail game motion, internal reference only; do not ship/sell.
-- Muse Cape (explicit-null8 lane)
"""
import json, math, os, sys, hashlib

SRC = sys.argv[1] if len(sys.argv) > 1 else 'data/doa6-Bass.json'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'push/game/assets/anim/t3/doa6_bass'
PICKS = {  # slot: (clip, measured basis)
 'stance':    ('BAS/Normal/BAS00000_BAS', '98f loop seam 0.9994, root travel 0'),
 'crouchHold':('BAS/Normal/BAS00001_BAS', '77f loop seam 0.9995, root z -0.31 below stance'),
 'walkFwd':   ('BAS/Normal/BAS00181_BAS', '64f seam 0.9885, root dy +1.85 fwd'),
 'walkBack':  ('BAS/Normal/BAS00447_CMN', '74f seam 0.9865, root dy -1.47 back (DOA common)'),
 'dash':      ('BAS/Normal/BAS05000_BAS', '62f root dy +1.77 fwd burst'),
 'backdash':  ('BAS/Normal/BAS00098_BAS', '68f root dy -1.73 back burst'),
 'light':     ('BAS/Normal/BAS00363_BAS', '38f arm travel 313deg, seam 0.9804'),
 'medium':    ('BAS/Normal/BAS00167_BAS', '42f arm travel 227deg, seam 0.9836'),
 'heavy':     ('BAS/Normal/BAS00220_BAS', '51f leg travel 499deg > arm 413 (kick-class)'),
 'grab':      ('BAS/Normal/BAS00486_BAS', '92f arm travel 527deg, dy +0.53 (grapple-length)'),
 'hit':       ('BAS/Normal/BAS00613_CMN', '44f root dy -1.32 knockback (DOA common reaction)'),
 'ko':        ('BAS/Normal/BAS00605_CMN', '79f ends root z -0.91 down (DOA common)'),
 'jumpUp':    ('BAS/Normal/BAS00643_CMN', '68f root z max +0.46 airborne (DOA common)'),
 'jumpFwd':   ('BAS/Normal/BAS00175_BAS', '67f seam 0.985, root dy +1.68 fwd, z max +0.246 airborne'),
 'crouch':    ('BAS/Normal/BAS00156_BAS', '46f root dy 0, z ends -0.251 (stand->crouch transition)'),
 'launch':    ('BAS/Normal/BAS00541_CMN', '83f z max +0.449 airborne, ends z -0.869 down (DOA common launched)'),
}
FILE = {'stance':'t3_neutral','crouchHold':'t3_crouch_hold','walkFwd':'t3_walk_fwd',
 'walkBack':'t3_walk_back','dash':'t3_dash_fwd','backdash':'t3_backdash','light':'t3_light',
 'medium':'t3_medium','heavy':'t3_heavy','grab':'t3_grab','hit':'t3_hit','ko':'t3_ko',
 'jumpUp':'t3_jump_up','jumpFwd':'t3_jump_fwd','crouch':'t3_crouch','launch':'t3_hit_launch'}
BONE = {'Normal':'Root','Pelvis':'Hips','Spine 1':'Spine','Spine 2':'Chest','Neck':'Neck',
 'Head':'Head','Bip01 L Clavicle':'LeftShoulder','L UpperArm':'LeftArm','L ForeArm':'LeftForeArm',
 'L Hand':'LeftHand','Bip01 R Clavicle':'RightShoulder','R UpperArm':'RightArm',
 'R ForeArm':'RightForeArm','R Hand':'RightHand','L Thigh':'LeftUpLeg','L Calf':'LeftLeg',
 'L Foot':'LeftFoot','L Toe0':'LeftToeBase','R Thigh':'RightUpLeg','R Calf':'RightLeg',
 'R Foot':'RightFoot','R Toe0':'RightToeBase'}
# Authored stance-direction skeleton (guard pose dirs, disclosed: NOT
# motion data; retarget swing-aligns target rest dirs onto these).
JOINTS = [
 ('Root',None,[0,0.95,0]),('Hips','Root',[0,0.98,0]),('Spine','Hips',[0,1.12,0.02]),
 ('Chest','Spine',[0,1.30,0.04]),('Neck','Chest',[0,1.52,0.05]),('Head','Neck',[0,1.66,0.06]),
 ('LeftShoulder','Chest',[0.10,1.48,0.04]),('LeftArm','LeftShoulder',[0.24,1.34,0.14]),
 ('LeftForeArm','LeftArm',[0.30,1.16,0.34]),('LeftHand','LeftForeArm',[0.26,1.30,0.50]),
 ('RightShoulder','Chest',[-0.10,1.48,0.04]),('RightArm','RightShoulder',[-0.24,1.36,0.10]),
 ('RightForeArm','RightArm',[-0.28,1.20,0.30]),('RightHand','RightForeArm',[-0.22,1.34,0.46]),
 ('LeftUpLeg','Hips',[0.11,0.92,0.10]),('LeftLeg','LeftUpLeg',[0.13,0.50,0.16]),
 ('LeftFoot','LeftLeg',[0.13,0.10,0.10]),('LeftToeBase','LeftFoot',[0.13,0.04,0.26]),
 ('RightUpLeg','Hips',[-0.11,0.92,-0.12]),('RightLeg','RightUpLeg',[-0.14,0.52,-0.20]),
 ('RightFoot','RightLeg',[-0.14,0.10,-0.26]),('RightToeBase','RightFoot',[-0.14,0.04,-0.10])]

def qmul(a,b):
 x,y,z,w=a; X,Y,Z,W=b
 return [w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W, w*W-x*X-y*Y-z*Z]
def qinv(q): return [-q[0],-q[1],-q[2],q[3]]

def main():
 bank = json.load(open(SRC)); clips = bank['clips']
 stance = clips[PICKS['stance'][0]]
 rest = {b: stance['rot_xyzw'][b][0] for b in BONE}
 os.makedirs(OUT, exist_ok=True)
 manifest = {}
 for slot,(key,basis) in PICKS.items():
  c = clips[key]; rot = {}
  for gb,wb in BONE.items():
   qs = c['rot_xyzw'][gb]
   rot[wb] = [[round(v,6) for v in qmul(qinv(rest[gb]), q)] for q in qs]
  rt = c.get('root_t') or [[0,0,0]]
  root_t = [[round(r[0]-rt[0][0],6), round(r[2]-rt[0][2],6), round(r[1]-rt[0][1],6)] for r in rt]
  out = {'format':'wh-anim/1','fps':c['fps'],'anim_set':'FIGHT',
   'bones':[wb for wb in BONE.values()],'rot_xyzw':rot,'root_t':root_t,
   'loop': slot in ('stance','crouchHold','walkFwd','walkBack'),
   'bank':'doa6_bass','slot':slot,
   'source':{'game':'Dead or Alive 6 (Team Ninja, 2019)',
     'pack':'GTAinside DOA6->GTA:SA .ifp by GTAV06, release doa6-gtainside-ifp-20261122',
     'clip':key,'measured_basis':basis,
     'conversion':'per-bone local delta from BAS00000 stance frame 0; GTA->WH bone names; root axes remapped',
     'rights':'retail game motion, internal reference only; not for redistribution/sale',
     'status':'measured slot pick, not a named DOA move; live-bound null8-wire after FK eye proof'}}
  p = os.path.join(OUT, FILE[slot]+'.json')
  json.dump(out, open(p,'w'), separators=(',',':'))
  manifest[slot] = {'clip':key,'basis':basis,'frames':len(root_t),'file':FILE[slot]+'.json',
    'sha256':hashlib.sha256(open(p,'rb').read()).hexdigest()}
 skel = {'format':'wh-anim-skel/1','tool':'tools/anim/doa6_bass_bank_bake.py',
  'note':'Stance-direction skeleton for doa6_bass candidate bank. Joint dirs are an authored guard-pose approximation (disclosed, not motion data); clip quats are per-bone deltas from DOA6 Bass stance BAS00000 frame 0. Faces +Z, character left = +X.',
  'root':'Root','root_rest_y':0.95,
  'joints':[{'name':n,'parent':p,'rest':r} for n,p,r in JOINTS]}
 json.dump(skel, open(os.path.join(OUT,'skeleton.json'),'w'), indent=1)
 json.dump({'format':'wh-doa6-bass-bank/1','slots_wired_candidate':f"{len(PICKS)}/20",
   'slots_missing':['block','intro','jumpBack','runA','runB','runStart','sidestepA','sidestepB','win'],'live_bound':True,'activation':'null8-wire 2026-12-23: FK eye proof docs/proof/null8-wire-20261223.png; missing slots fall to embedded, never generic',
   'slot_denominator_note':'16/20 lane-B convention; 16/25 T3_CLIP_DEFS actions',
   'clips_held':len(clips),'picks':manifest}, open(os.path.join(OUT,'bank-manifest.json'),'w'), indent=1)
 print('baked',len(PICKS),'slots ->',OUT)

if __name__=='__main__': main()
