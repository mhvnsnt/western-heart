#!/usr/bin/env python3
"""Pantera's real King T7 show clips (round intros kg_s00..kg_s04, win poses kg_w00 / kg_w01) into the t7_king bank.

Input: the graph-bake cache clips rotsm_1131..rotsm_1137 (wh-anim/1, already converted from kinrotsm.arc
0x64 through the game's own sampler by tools/anim/t7_anim64_to_c8.py -- the same converter and format as every
other clip in game/assets/anim/t3/t7_king/). Nothing is re-authored: frames, bones and root motion are copied as
they are. Each output is tagged "anim_set": "SHOW" (SHOW-ANIMATION LOCK, t3anims.js), so the anim gate keeps it out
of FIGHT; t3anims.js T7_SHOW_CLIPS loads it and fighter.js plays it only in the round-1 intro / victory states.

  python3 tools/anim/t7_show_bank.py <graph-bake-cache dir> game/assets/anim/t3/t7_king
"""
import json, os, sys

SHOW = [  # (output file, T7 anim, kinrotsm clip, slot)
    ('show_kg_s00.json', 'kg_s00', 1131, 'intro_t7'),
    ('show_kg_s01.json', 'kg_s01', 1132, 'intro_t7'),
    ('show_kg_s02.json', 'kg_s02', 1133, 'intro_t7'),
    ('show_kg_s03.json', 'kg_s03', 1134, 'intro_t7'),
    ('show_kg_s04.json', 'kg_s04', 1135, 'intro_t7'),
    ('show_kg_w00.json', 'kg_w00', 1136, 'win_t7'),
    ('show_kg_w01.json', 'kg_w01', 1137, 'win_t7'),
]


def main(cache, out):
    for fn, anim, clip, slot in SHOW:
        d = json.load(open(os.path.join(cache, 'rotsm_%d.json' % clip)))
        src = d.get('t7_source') or {}
        if src.get('clip') != clip or not str(src.get('anim', '')).startswith(anim):
            sys.exit('rotsm_%d: t7_source is %r, expected %s' % (clip, src, anim))
        if d.get('format') != 'wh-anim/1':
            sys.exit('rotsm_%d: format %r' % (clip, d.get('format')))
        d['anim_set'] = 'SHOW'
        d['loop'] = False
        d['show_slot'] = slot
        d['t7_show_anim'] = anim
        d['baked_by'] = 'tools/anim/t7_show_bank.py (copy of the graph-bake cache clip; frames untouched)'
        with open(os.path.join(out, fn), 'w') as f:
            json.dump(d, f, separators=(',', ':'))
        n = len(d['root_t'])
        print('%s  %s rotsm_%d  %d frames (%.2f s)' % (fn, anim, clip, n, n / d['fps']))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
