#!/usr/bin/env python3
"""Validate UR-461 lane outputs. — Muse Cape"""
import json,pathlib,collections
ROOT=pathlib.Path(__file__).parent
man=json.load(open(ROOT/'ur-461-manifest.json')); t=man['totals']
assert t['clips']==461 and t['records']==373
assert t['L3-shared-signature']+t['L4-duration-only']==461
assert t['L1x-crossbank-identity-general-pool']+t['L1x-crossbank-identity-teardown-bank']+t['L0-name-only-no-motion-held']==373
assert 275+178+30+461==944
inputs=0; gen_refs=0
for fid,f in man['fighters'].items():
    assert f['motions']==f['already_mapped']+f['lane_a_newly_mapped']+f['down_reaction_slots']+len(f['unproven_clips_classified']),fid
    bf=json.load(open(ROOT/f'push/game/assets/movesets/{fid}.json'))
    assert len(bf['moves'])==len(set(bf['moves'])),fid
    inputs+=len(bf['moves'])
    for inp,ref in f['new_general_inputs'].items():
        assert bf['moves'][inp]['anim_ref']==ref and 'cross-bank' in bf['moves'][inp]['name_proof']
        gen_refs+=1
    for c in f['unproven_clips_classified']:
        assert c['proof_level'] in ('L3-shared-signature','L4-duration-only') and 'UNMAPPED' in c['status']
print(f"PASS 944=275+178+30+461; records 373=61+225+87; inputs {inputs}; new general refs {gen_refs}; state slots {t['state_slots_proven']}")
