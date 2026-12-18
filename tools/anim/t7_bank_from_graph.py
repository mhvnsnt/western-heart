#!/usr/bin/env python3
"""t7_bank_from_graph.py: build a fighter's generic-action bank (game/assets/anim/t3/<bank>/, wh-anim/1 slot files)
from its Tekken 7 base's OWN clips already converted in game/assets/anim/t7/<code>/graph-clips/.

Why (2026-12-14): tools/anim/t7_generic_bank_bake.py needs T7_EXE + Blender + the private GRE mothead. The roster
batch already converted every clip a base's motbin reaches into <code>/graph-clips/ (TKMovesets2 native path), and
those clips are byte-for-byte the same frames the baker writes: t3/raven/t3_neutral.json (baked) and
frv/graph-clips rotsm_123 (Nj_sKAM00_) have identical rotations and 160 identical root frames. So a bank is the
base's own state moves, looked up by name in <code>/graph.json and copied out of graph-clips. Nothing authored,
nothing borrowed from another character.

Slots (T3_CLIP_DEFS; same motbin basis as t7_generic_bank_bake.py): pass each slot's motbin move name. Two state
moves every T7 character shares come from common.arc (sGrd_YC00G guard, sDm_Aokimid00 standing hit). When the
code's graph-clips lacks one, it is taken from an existing bank slot whose t7_source is that same common.arc clip
(same file, same clip number: the clip T7 itself plays for every character), and the slot records where it came
from.

usage: python3 tools/anim/t7_bank_from_graph.py --code mrx --fighter dio --bank akuma \
         --character 'Akuma (Tekken 7, mrx)' --slot t3_neutral=Mx_sKAM00_ ... [--dry]
"""
import argparse, glob, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
T7 = os.path.join(REPO, 'game/assets/anim/t7')
T3 = os.path.join(REPO, 'game/assets/anim/t3')
LOOP = {'t3_neutral', 't3_walk_fwd', 't3_walk_back', 't3_crouch_hold', 't3_block'}


def common_from_banks(clip_no, skip_dir=None):
    """An existing bank slot holding common.arc clip <clip_no> (T7's shared clip), or None."""
    for p in sorted(glob.glob(os.path.join(T3, '*', 't3_*.json'))):
        if skip_dir and os.path.dirname(os.path.abspath(p)) == os.path.abspath(skip_dir):
            continue
        try:
            d = json.load(open(p))
        except Exception:
            continue
        s = d.get('t7_source') or {}
        if os.path.basename(str(s.get('file', '')).split(' ')[0]) == 'common.arc' and s.get('clip') == clip_no and d.get('format') == 'wh-anim/1':
            return p, d
    return None, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--code', required=True); ap.add_argument('--fighter', required=True)
    ap.add_argument('--bank', required=True); ap.add_argument('--character', required=True)
    ap.add_argument('--slot', action='append', default=[], help='t3_slot=MotbinMoveName')
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    D = os.path.join(T7, a.code)
    g = json.load(open(os.path.join(D, 'graph.json')))
    mv = {m['name']: m for m in g['moves']}
    idx = json.load(open(os.path.join(D, 'graph-clips', 'index.json')))
    shards = {}
    out = os.path.join(T3, a.bank)
    report = {}
    for spec in a.slot:
        slot, name = spec.split('=', 1)
        m = mv.get(name)
        if not m:
            raise SystemExit(f'{slot}: {name} is not a move in {a.code}/graph.json')
        key = f"{m['bank']}_{m['clip']}"
        e = idx['clips'].get(key)
        src = None
        if e:
            sh = e['shard']
            if sh not in shards:
                shards[sh] = json.load(open(os.path.join(D, 'graph-clips', f'clips.{sh:02d}.json')))['clips']
            clip = json.loads(json.dumps(shards[sh][key]))
            src = f'{a.code}/graph-clips {key}'
        elif m['bank'] == 'common':
            p, clip = common_from_banks(m['clip'], out)
            if not clip:
                raise SystemExit(f'{slot}: {name} -> {key} is in no graph-clips and no bank holds common.arc clip {m["clip"]}')
            clip = json.loads(json.dumps(clip))
            src = f'common.arc clip {m["clip"]} (T7 shared clip; copied from {os.path.relpath(p, REPO)})'
        else:
            raise SystemExit(f'{slot}: {name} -> {key} has no converted clip in {a.code}/graph-clips')
        clip.pop('root_motion_fwd_m', None)
        clip['for_fighter'] = a.fighter
        clip['character'] = a.character
        clip['loop'] = slot in LOOP
        ts = dict(clip.get('t7_source') or {})
        ts['moves'] = [name]
        ts['bank_from_graph'] = {'tool': 'tools/anim/t7_bank_from_graph.py', 'code': a.code, 'source': src}
        clip['t7_source'] = ts
        report[slot] = {'move': name, 'anim': m.get('anim'), 'source': src, 'frames': len(clip['root_t'])}
        if not a.dry:
            os.makedirs(out, exist_ok=True)
            json.dump(clip, open(os.path.join(out, slot + '.json'), 'w'), separators=(',', ':'))
    if not a.dry:
        sk = json.load(open(os.path.join(D, 'skeleton.json')))
        json.dump(sk, open(os.path.join(out, 'skeleton.json'), 'w'), indent=1)
    json.dump(report, sys.stdout, indent=1); print()


if __name__ == '__main__':
    main()
