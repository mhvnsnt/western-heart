#!/usr/bin/env python3
"""Burger exact standing light/medium/heavy from his own Bob T7 pack.

t7_bob generic bank had no light/medium/heavy, so Burger fell back to the
shared bryan bank (jump-punch generic light). His own bob-graph moves pack
already holds the exact standing moves, verified by input path from
Ft_sKAM00_ + exact T7 frame data:
  light  = standing 1  Ft_lp00 rotsm_326 (dmg 7, first active 10)
  medium = standing 3  Ft_lk00 rotsm_354 (dmg 14, first active 18)
  heavy  = standing 4  Ft_rk00 rotsm_356 (dmg 15, first active 13)
Same convention as t7_lee/t7_negan (lp00/lk00/rk00). Clips are copied
byte-for-byte in wh-anim/1 form; no authored motion.
Usage: burger_bob_generic_slots.py <moves.pack.json>
"""
import json, sys, os
pack = json.load(open(sys.argv[1]))
out = os.path.join(os.path.dirname(__file__), '../../game/assets/anim/t3/t7_bob')
for slot, key in [('light','1~t7.bob'),('medium','3~t7.bob'),('heavy','4~t7.bob')]:
    mv = pack['moves'][key]
    clip = dict(pack['clips'][mv['clip']])
    clip['generic_slot'] = {'slot': slot, 'input': mv['input'],
        'motbin_move': mv['motbin_move'], 'motbin_id': mv['motbin_id'],
        'pack_clip': mv['clip'], 'verified': mv['verified'],
        'extracted_by': 'tools/anim/burger_bob_generic_slots.py'}
    p = os.path.normpath(os.path.join(out, f't3_{slot}.json'))
    json.dump(clip, open(p,'w'))
    print(p, mv['motbin_move'], len(clip['rot_xyzw']['Hips']), 'frames')
