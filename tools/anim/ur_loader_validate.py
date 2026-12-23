#!/usr/bin/env python3
"""Validate staged UR loader tree: refs resolve, packs decode, denominators.
Own validator over staged files; no repo code executed. — Muse Cape"""
import base64, glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'push')
fails = []
def chk(cond, msg):
    if not cond: fails.append(msg)
idx = json.load(open(f'{ROOT}/game/assets/movesets/index.json'))
packs = {}
for d in sorted(glob.glob(f'{ROOT}/game/assets/anim/ur-*')):
    name = os.path.basename(d)
    skel = json.load(open(f'{d}/skeleton.json'))
    pack = json.load(open(f'{d}/rows.pack.json'))
    clips = json.load(open(f'{d}/clips.json'))
    chk(skel['format'] == 'wh-anim-skel/1' and len(skel['joints']) == 22, f'{name} skeleton')
    chk(pack['format'] == 'wh-anim-pack/1' and len(pack['bones']) == 22, f'{name} pack bones')
    for row, rec in pack['rows'].items():
        q = base64.b64decode(rec['q'])
        chk(len(q) == rec['n'] * 22 * 4 * 2, f'{name} row {row} q length')
        chk(len(base64.b64decode(rec['ry'])) == rec['n'] * 2, f'{name} row {row} ry length')
    packs[name] = {'rows': set(pack['rows']), 'clips': {c['name'] for c in clips['clips']},
                   'slots': clips.get('slots', {}), 'bank': pack['bank']}
inputs = ur_own = ur_gen = vf = other = 0
fighters = 0
for f in sorted(glob.glob(f'{ROOT}/game/assets/movesets/bf-*.json')):
    d = json.load(open(f))
    if d['fighter'] == 'bf-bannon': continue
    fighters += 1
    chk(d['fighter'] in idx['fighters'], f"{d['fighter']} in index.fighters")
    donor = d['donor']
    chk(donor in packs, f'{donor} pack exists')
    chk(packs[donor]['bank'] == f"pmot{donor[-3:]}.ppk", f'{donor} bank identity')
    for mv in d['moves'].values():
        inputs += 1
        r = mv.get('anim_ref', '')
        m = re.match(r'ur:(ur-char\d+|general_normal|general_weapon|general_30frame):ur_m(\d+)$', r)
        if m:
            bank = 'ur-' + m.group(1).replace('_', '-') if m.group(1).startswith('general') else m.group(1)
            if m.group(1).startswith('general'): ur_gen += 1
            else:
                ur_own += 1
                chk(bank == donor, f"{d['fighter']} own-donor isolation {r}")
            chk(str(int(m.group(2))) in packs[bank]['rows'], f'{r} resolves in {bank}')
        elif r.startswith('vf:'): vf += 1
        else: other += 1
    for s in d['own_bank']['state_slots_proven_crossbank']:
        m = re.match(r'ur:(general_\w+):ur_m(\d+)$', s['anim_ref'])
        bank = 'ur-' + m.group(1).replace('_', '-')
        chk(str(int(m.group(2))) in packs[bank]['rows'], f"state slot {s['anim_ref']} resolves")
man = json.load(open(f'{ROOT}/docs/anim/UR-PACK-BAKE-MANIFEST-20261223.json'))
print(f"fighters {fighters}/25 inputs {inputs} ur_own {ur_own} ur_general {ur_gen} vf {vf} other {other}")
print(f"clips baked {man['totals']['clips_baked']} frames {man['totals']['frames_baked']} slots {man['totals']['slot_counts_of_25']}")
print('FAIL' if fails else 'PASS', len(fails))
for x in fails[:20]: print(' -', x)
sys.exit(1 if fails else 0)
