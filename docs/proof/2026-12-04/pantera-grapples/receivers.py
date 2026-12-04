#!/usr/bin/env python3
"""Resolve each King T7 throw motion's receiver via HitCondition -> ReactionList (TekkenMods 'Reaction List';
TKMovesets2 tk_reaction), and the receiver's break cancels. Input: kinmot.json made by GRE
teardown/tekken7-steam/tkdata/mothead/t7_motbin_to_json.py from kinmot.bin (sha256 48f9c91f...c729).
usage: python3 receivers.py <kinmot.json>   (updates king_throw_pairs.json next to this file)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
k = json.load(open(sys.argv[1])); M = k['moves']; raw = k['raw']
HC, RX, RQ, RM = raw['hit_conditions'], raw['reactions'], raw['requirements'], raw['moves']
KEYS = ('standing_moveid', 'default_moveid', 'crouch_moveid', 'counterhit_moveid',
        'left_side_moveid', 'right_side_moveid', 'backturned_moveid')
N = {m['name']: m for m in M}
def hclist(i):
    out = []
    while i < len(HC):
        out.append(HC[i])
        if RQ[HC[i]['requirements_idx']]['condition'] == 881: break  # list terminator
        i += 1
    return out
pp = os.path.join(HERE, 'king_throw_pairs.json'); pairs = json.load(open(pp))
for p in pairs:
    n = N[p['thrower']]; rec = set(); dm = []
    for h in hclist(RM[n['id']]['hit_condition_idx']):
        r = RX[h['reactions_idx']]; dm.append(h['damage'])
        rec |= {M[r[kk]]['name'] for kk in KEYS if r[kk] < len(M) and r[kk] not in (0, 554)}
    p['receiver_via_reaction_list'] = sorted(rec); p['hitcond_damage'] = dm
    y = N[sorted(rec)[0]]
    p['receiver_anim'] = y['anim']; p['receiver_anim_id'] = y['anim_id']
    p['break_cancels'] = [(c['input'], c['window'], M[c['move_id']]['name'] if c['move_id'] < len(M) else c['move_id'])
                          for c in y['cancels'] if c['input'] or 'Esc' in str(M[c['move_id']]['name'] if c['move_id'] < len(M) else '')]
json.dump(pairs, open(pp, 'w'), indent=1)
print(len(pairs), 'rows resolved')
