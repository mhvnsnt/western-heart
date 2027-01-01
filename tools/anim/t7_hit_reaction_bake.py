#!/usr/bin/env python3
"""t7_hit_reaction_bake.py: bake every clip the real T7 hit reactions need that no repo bank has baked yet, through
the repo's own native community path (tools/anim/t7_tkm_bake.py bake_batch: TKMovesets2 decoder + AnimPreview::Pose
on the mannequin, then t7_c8_stance_bake.convert; FK self-check, failures recorded, never substituted).

Reads game/assets/anim/t7/hit-reactions/index.json `missing` (pack keys 'common_<n>' / '<dir>/rotsm_<n>') and each
clip's format + anim name from the decoded graph.json files. common.arc clips bake once into <cache>/common/,
rotsm and motbin clips into <cache>/<dir>/ (each from the attacker dir's own <code>rotsm.arc; two dirs on one T7 code share it). Then run tools/anim/t7_hit_reaction_pack.py
--bake-cache <cache> to pack them.
usage: python3 tools/anim/t7_hit_reaction_bake.py --tkm-bake <tkm_bake> --mannequin-bin <mannequin.bin> --cache <dir>
         [--mothead teardown/tekken7-steam/tkdata/mothead] [--jobs 4]
"""
import argparse, json, os, sys
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import t7_tkm_bake as TB  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(HERE))
T7 = os.path.join(ROOT, 'game', 'assets', 'anim', 't7')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--tkm-bake', required=True); ap.add_argument('--mannequin-bin', required=True)
    ap.add_argument('--cache', required=True)
    ap.add_argument('--mothead', default=os.path.join(ROOT, 'teardown', 'tekken7-steam', 'tkdata', 'mothead'))
    ap.add_argument('--jobs', type=int, default=4); ap.add_argument('--batch', type=int, default=20)
    a = ap.parse_args()
    idx = json.load(open(os.path.join(T7, 'hit-reactions', 'index.json')))
    src = json.load(open(os.path.join(T7, 'hit-reactions.json')))
    # every clip the decoded reactions use, minus the ones already packed from repo banks
    want, dir_code = set(), {}
    for fr in src['fighters'].values():
        dn = fr['dir'].strip('/').split('/')[-1]
        dir_code[dn] = fr['motbin']
        for mv in fr['moves'].values():
            for ch in mv['slots'].values():
                for c in ch: want.add(c if c.startswith('common_') else f'{dn}/{c}')
    want -= set(idx['clips'])
    # (dir or None, bank, clip) -> (fmt, anim, move name), from the decoded graphs
    info, codes = {}, {}
    for d in sorted(os.listdir(T7)):
        gp = os.path.join(T7, d, 'graph.json')
        if not os.path.exists(gp): continue
        g = json.load(open(gp)); codes[d] = g.get('code')
        for m in g['moves']:
            if m.get('clip') is None or m['clip'] < 0: continue
            k = ('common_%d' % m['clip']) if m['bank'] == 'common' else ((g.get('code'), '%s_%d' % (m['bank'], m['clip'])) if m['bank'] in ('rotsm', 'motbin') else None)
            if k and k not in info: info[k] = (m['fmt'], m['anim'], m['name'])
    groups = {}  # cache subdir -> items
    shas, unknown = {}, []
    for k in sorted(want):
        ik = k if k.startswith('common_') else (dir_code.get(k.split('/')[0]), k.split('/')[1])
        if ik not in info: unknown.append(k); continue
        fmt, anim, name = info[ik]
        if k.startswith('common_'):
            sub, arc, clip = 'common', os.path.join(a.mothead, 'mask', 'common.arc'), int(k.split('_')[1])
        else:
            d, ck = k.split('/'); code = dir_code.get(d)
            arcf = f'mask/{code}rotsm.arc' if ck.startswith('rotsm_') else f'bin/{code}mot.bin'
            sub, arc, clip = d, os.path.join(a.mothead, arcf), int(ck.split('_')[1])
        if fmt not in ('0x64', '0xC8') or not os.path.exists(arc): unknown.append(k); continue
        cache = os.path.join(a.cache, sub)
        os.makedirs(os.path.join(cache, 'root'), exist_ok=True)
        nm = k.split('/')[-1]
        if os.path.exists(os.path.join(cache, nm + '.json')): continue
        if arc not in shas: shas[arc] = TB.sha256(arc)
        groups.setdefault(sub, []).append((nm, arc, clip, anim, name, fmt))
    jobs = []
    for sub, items in groups.items():
        for i in range(0, len(items), a.batch):
            jobs.append((a.tkm_bake, a.mannequin_bin, items[i:i + a.batch], os.path.join(a.cache, sub),
                         'Tekken 7 hit reaction (victim clip)', 'all', shas))
    done = fail = 0
    with ProcessPoolExecutor(a.jobs) as ex, open(os.path.join(a.cache, 'bake-log.jsonl'), 'a') as log:
        for res in ex.map(TB.bake_batch, jobs):
            for name, ok, msg in res:
                log.write(json.dumps({'clip': name, 'ok': ok, 'msg': msg, 'backend': 'tkm'}) + '\n')
                done += ok; fail += (not ok)
    print(json.dumps({'baked': done, 'failed': fail, 'no_source': unknown, 'wanted': len(want)}))


if __name__ == '__main__':
    main()
