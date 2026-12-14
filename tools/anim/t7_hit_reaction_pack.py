#!/usr/bin/env python3
"""t7_hit_reaction_pack.py: ship the clips the real T7 hit reactions need as one shared pack the game loads
(game/js/t3anims.js ensureT7HitReactions), plus a compact runtime table.

Input: game/assets/anim/t7/hit-reactions.json (tools/anim/t7_hit_reactions.py: per T7-pack move, the 12 reaction
situations -> victim clip chain, decoded from the attacker's own motbin). In Tekken 7 the victim plays reaction
moves out of the ATTACKER's move table, so a rotsm_<n> clip belongs to the attacker base's own arc and a
common_<n> clip is common.arc clip n (the same animation for every character).

Clip records are COPIED byte-for-value from already-baked banks, never re-baked or substituted:
  - every game/assets/anim/t7/<dir>/graph-clips/ bank (common_<n> from any dir; rotsm_<n> only from the attacker's
    own dir);
  - optional --cache DIR [--cache-dir T7DIR]: a t7_graph_bake.py / t7_tkm_bake.py bake cache (<bank>_<clip>.json
    files) whose clips were baked on T7DIR's skeleton.
A clip with no baked record is listed in `missing`; the runtime keeps its current reaction for that situation.

Output (game/assets/anim/t7/hit-reactions/):
  index.json   format wh-t7-hit-reaction-pack/1: slots order, chains (lists of pack keys), table
               {fighter: {moveKey: [chain index per slot, -1 = none]}}, clips {packKey: {dir, shard}}, shards, missing
  clips.NN.json  {clips: {packKey: wh-anim/1 record}} shards of at most --shard-bytes
Pack keys: 'common_<n>' or '<attacker dir>/rotsm_<n>'. Each record keeps its source dir so the game retargets it
with that dir's skeleton.json (two skeleton variants exist across the T7 dirs).
usage: python3 tools/anim/t7_hit_reaction_pack.py [--cache DIR --cache-dir assets/anim/t7/king/] [--shard-bytes 6000000]
"""
import hashlib, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T7 = os.path.join(ROOT, 'game', 'assets', 'anim', 't7')
OUT = os.path.join(T7, 'hit-reactions')
SLOTS = ['front', 'crouch', 'counter', 'crouch_counter', 'left', 'crouch_left', 'right', 'crouch_right',
         'back', 'crouch_back', 'block', 'crouch_block']
FORMAT = 'wh-t7-hit-reaction-pack/1'


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    shard_bytes = int(arg('--shard-bytes', 6000000))
    cache, cache_dir = arg('--cache'), arg('--cache-dir')
    src = json.load(open(os.path.join(T7, 'hit-reactions.json')))

    # where each baked clip lives: (dir, clip key) -> shard file
    baked = {}
    for d in sorted(os.listdir(T7)):
        p = os.path.join(T7, d, 'graph-clips', 'index.json')
        if not os.path.exists(p): continue
        idx = json.load(open(p))
        for sh in idx['shards']:
            for k in sh['clips']: baked[(d, k)] = os.path.join(T7, d, 'graph-clips', sh['file'])

    def dir_name(full):  # 'assets/anim/t7/kai/' -> 'kai'
        return full.strip('/').split('/')[-1]

    # resolve every chain to pack keys + a source
    need = {}  # packKey -> (srcDir, clipKey, shardPath or cacheFile)
    missing = set()
    common_src = {}
    for (d, k), f in baked.items():
        if k.startswith('common_'): common_src.setdefault(k, (d, f))
    cache_files = {}
    if cache:
        cd = dir_name(cache_dir)
        for fn in os.listdir(cache):
            if fn.endswith('.json') and '_' in fn and fn.split('_')[0] in ('common', 'rotsm', 'motbin'):
                cache_files[fn[:-5]] = (cd, os.path.join(cache, fn))

    chains, chain_ix, table = [], {}, {}
    for fid, fr in sorted(src['fighters'].items()):
        adir = dir_name(fr['dir'])
        rows = {}
        for mk, mv in sorted(fr['moves'].items()):
            row = []
            for s in SLOTS:
                keys = []
                for ck in mv['slots'].get(s, []):
                    pk = ck if ck.startswith('common_') else f'{adir}/{ck}'
                    if pk not in need:
                        if ck.startswith('common_') and ck in common_src:
                            need[pk] = (common_src[ck][0], ck, common_src[ck][1])
                        elif not ck.startswith('common_') and (adir, ck) in baked:
                            need[pk] = (adir, ck, baked[(adir, ck)])
                        elif ck.startswith('common_') and ck in cache_files:
                            need[pk] = (cache_files[ck][0], ck, cache_files[ck][1])
                    if pk not in need:
                        missing.add(pk); break  # a chain stops at its first clip with no baked record
                    keys.append(pk)
                if not keys: row.append(-1); continue
                t = tuple(keys)
                if t not in chain_ix: chain_ix[t] = len(chains); chains.append(list(t))
                row.append(chain_ix[t])
            if any(i >= 0 for i in row): rows[mk] = row
        table[fid] = rows

    # load records (one shard file read at a time)
    by_file = {}
    for pk, (d, ck, f) in need.items(): by_file.setdefault(f, []).append((pk, d, ck))
    records = {}
    for f, items in sorted(by_file.items()):
        doc = json.load(open(f))
        clips = doc.get('clips', doc)
        for pk, d, ck in items:
            rec = clips.get(ck) if ck in clips else (doc if doc.get('format') == 'wh-anim/1' else None)
            if rec is None: missing.add(pk); continue
            rec = dict(rec); rec['wh_source_dir'] = f'assets/anim/t7/{d}/'
            records[pk] = rec
    for t in list(chain_ix):
        pass

    os.makedirs(OUT, exist_ok=True)
    for fn in os.listdir(OUT):
        if fn.startswith('clips.') and fn.endswith('.json'): os.remove(os.path.join(OUT, fn))
    shards, cur, cur_b, clip_ix = [], {}, 0, {}

    def flush():
        nonlocal cur, cur_b
        if not cur: return
        fn = f'clips.{len(shards):02d}.json'
        body = json.dumps({'format': FORMAT, 'shard': len(shards), 'clips': cur}, separators=(',', ':'), sort_keys=True)
        open(os.path.join(OUT, fn), 'w').write(body)
        shards.append({'file': fn, 'bytes': len(body), 'sha256': hashlib.sha256(body.encode()).hexdigest(),
                       'clips': sorted(cur)})
        for k in cur: clip_ix[k] = {'dir': cur[k]['wh_source_dir'], 'shard': len(shards) - 1}
        cur, cur_b = {}, 0

    for pk in sorted(records):
        b = len(json.dumps(records[pk], separators=(',', ':')))
        if cur and cur_b + b > shard_bytes: flush()
        cur[pk] = records[pk]; cur_b += b
    flush()

    moves = sum(len(v) for v in table.values())
    slot_refs = sum(1 for v in table.values() for r in v.values() for i in r if i >= 0)
    idx = {'format': FORMAT, 'tool': 'tools/anim/t7_hit_reaction_pack.py', 'source': 'game/assets/anim/t7/hit-reactions.json',
           'source_sha256': hashlib.sha256(open(os.path.join(T7, 'hit-reactions.json'), 'rb').read()).hexdigest(),
           'slots': SLOTS, 'chains': chains, 'table': table, 'clips': clip_ix, 'shards': shards,
           'missing': sorted(missing),
           'stats': {'moves_with_a_baked_reaction': moves, 'slots_with_a_baked_clip': slot_refs,
                     'clips_packed': len(records), 'clips_missing': len(missing),
                     'source_moves_with_reactions': src['stats']['with_reactions'], 'source_slots': src['stats']['slots']}}
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump(idx, f, separators=(',', ':'), sort_keys=True)
    print(json.dumps(idx['stats']))


if __name__ == '__main__':
    main()
