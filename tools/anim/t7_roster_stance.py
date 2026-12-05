#!/usr/bin/env python3
"""t7_roster_stance.py: write <dir>/stance.json = the graph's stance move clip from the bake cache (loop true), the
same wh-anim/1 clip t7_c8_stance_bake.py writes for king/stance.json. usage: --dir <t7 dir> --cache <bake cache>"""
import argparse, json, os, sys
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--cache', required=True)
a = ap.parse_args()
g = json.load(open(os.path.join(a.dir, 'graph.json'))); m = g['moves'][g['stance']]
p = os.path.join(a.cache, '%s_%s.json' % (m['bank'], m['clip']))
if not os.path.exists(p): sys.exit('stance clip %s not baked' % p)
d = json.load(open(p)); d['loop'] = True
json.dump(d, open(os.path.join(a.dir, 'stance.json'), 'w'), separators=(',', ':'))
print('stance', m['name'], m['bank'], m['clip'])
