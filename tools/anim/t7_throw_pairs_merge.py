#!/usr/bin/env python3
"""tools/anim/t7_throw_pairs_merge.py (2026-12-09): add a fresh t7_throw_pairs_export.py run's NEW inputs, chain
links and clips to the shipped throws/ dir, keeping every shipped entry and clip file byte-identical.

Why: the shipped throws/ dir carries later edits that a full re-export would undo (clip files with a trailing
newline, contacts.json / index.json, hand-added clips). A merge only appends what is new:
  * inputs: an input absent from the shipped pairs.json (e.g. d/f+2+4 Reverse Special Stretch Bomb);
  * chains: a chain entry (keyed by parent motion id) absent from the shipped table;
  * --update: the named shipped inputs are replaced by the new export's entry;
  * clips: a clip key absent from the shipped table, and its <key>.json file copied over.
Anything present in both is left alone; --check reports differences in shared entries without writing.

    python3 tools/anim/t7_throw_pairs_merge.py --new /tmp/export --into game/assets/anim/t7/king/throws [--write]
"""
import argparse, json, os, shutil, sys

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--new', required=True); ap.add_argument('--into', required=True); ap.add_argument('--write', action='store_true')
    ap.add_argument('--update', default='', help="';'-separated shipped inputs to REPLACE with the new export's entry "
                    "(e.g. 'd+1+3;d+2+4' when the exporter gained a situation)")
    a = ap.parse_args()
    N = json.load(open(os.path.join(a.new, 'pairs.json'))); P = os.path.join(a.into, 'pairs.json'); S = json.load(open(P))
    if N.get('graph_sha256') != S.get('graph_sha256'): sys.exit('graph sha differs: re-export against the shipped graph')
    add_in = sorted(set(N['inputs']) - set(S['inputs'])); add_ch = sorted(set(N['chains']) - set(S['chains']), key=int)
    add_cl = sorted(set(N['clips']) - set(S['clips']))
    shared_diff = [k for k in N['inputs'] if k in S['inputs'] and N['inputs'][k] != S['inputs'][k]] + \
        ['chain ' + k for k in N['chains'] if k in S['chains'] and N['chains'][k] != S['chains'][k]]
    for k in add_cl:
        if not os.path.exists(os.path.join(a.new, k + '.json')): sys.exit('clip file missing in --new: ' + k)
    print('MERGE inputs +%d %s, chains +%d, clips +%d; shared entries that differ (kept as shipped): %s'
          % (len(add_in), add_in, len(add_ch), len(add_cl), shared_diff or 'none'))
    if not a.write: return
    upd = [k for k in a.update.split(';') if k]
    for k in upd:
        if k not in N['inputs'] or k not in S['inputs']: sys.exit('--update %s: not in both tables' % k)
        S['inputs'][k] = N['inputs'][k]
    if upd: print('replaced inputs', upd)
    for k in add_in: S['inputs'][k] = N['inputs'][k]
    for k in add_ch: S['chains'][k] = N['chains'][k]
    for k in add_cl:
        S['clips'][k] = N['clips'][k]; dst = os.path.join(a.into, k + '.json'); src = os.path.join(a.new, k + '.json')
        if os.path.exists(dst):  # already on disk (another table uses it): keep the shipped bytes if it is the same clip
            if json.load(open(dst)) != json.load(open(src)): sys.exit('clip %s on disk differs from the export' % k)
            S['clips'][k] = dict(N['clips'][k], bytes=os.path.getsize(dst)); import hashlib
            S['clips'][k]['sha256'] = hashlib.sha256(open(dst, 'rb').read()).hexdigest(); continue
        shutil.copyfile(src, dst)
    raw = open(P).read()
    out = json.dumps(S, indent=1, sort_keys=True) + ('\n' if raw.endswith('\n') else '')  # the exporter's own layout
    open(P, 'w').write(out); print('wrote', P)

if __name__ == '__main__':
    main()
