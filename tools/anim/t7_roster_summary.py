#!/usr/bin/env python3
"""t7_roster_summary.py: one JSON line per T7 code for t7_roster_batch.sh: moves, clips, throws, chains, failures, bytes."""
import argparse, json, os
ap = argparse.ArgumentParser()
for k in ('--dir', '--cache', '--code', '--character', '--fighter', '--seconds', '--errors'): ap.add_argument(k, default='')
a = ap.parse_args()
def load(*p):
    try: return json.load(open(os.path.join(a.dir, *p)))
    except Exception: return None
g = load('graph.json') or {}; ix = load('graph-clips', 'index.json') or {}; pairs = load('throws', 'pairs.json') or {}
chains = load('throws', 'chains.json'); fails = 0
lp = os.path.join(a.cache, 'bake-log.jsonl')
if os.path.exists(lp):
    for line in open(lp):
        r = json.loads(line); fails += (not r.get('ok'))
size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(a.dir) for f in fs)
nchain = len(chains.get('links', chains.get('chains', []))) if isinstance(chains, dict) else (len(chains) if chains else 0)
print(json.dumps({'code': a.code, 'character': a.character, 'fighter': a.fighter, 'moves': len(g.get('moves', [])),
                  'clips': ix.get('clip_count', 0), 'throw_inputs': len(pairs.get('inputs', {})),
                  'throw_clips': len(pairs.get('clips', {})), 'chains': nchain, 'bake_failures': fails,
                  'step_errors': a.errors, 'bytes': size, 'seconds': int(a.seconds or 0)}))
