#!/usr/bin/env python3
"""Real Tekken 7 hit reactions for every wired T7 move (2026-12-14).

For each fighter in game/js/t3anims.js T7_MOVES, reads its base's own moveset binary
(teardown/tekken7-steam/tkdata/mothead/bin/<code>mot.bin, parsed by
tools/extract/t7/t7_motbin_to_json.py) and follows, for every move in the fighter's pack:

  move.hit_condition_idx -> hit_conditions[] (until the unconditional entry, requirement 881)
  -> reactions[reactions_idx] -> the victim move for each situation
     (front, crouch, counter hit, crouch counter hit, left side, right side, back turned,
      their crouching variants, block, crouch block)
  -> that move's animation -> its clip in common.arc (common_<n>, shared by every T7 character)
     or in the base's own <code>rotsm.arc (rotsm_<n>), followed through the move's transition
     for up to 3 more damage moves (the stagger / fall / getting-up chain).

Writes game/assets/anim/t7/hit-reactions.json: per fighter, per pack move key, the situation
-> clip chain, plus the unconditional entry's pushback values. Nothing is authored or guessed:
a situation whose victim move has no animation in the decoded graphs is left out.

usage: python3 tools/anim/t7_hit_reactions.py [--out game/assets/anim/t7/hit-reactions.json]
"""
import json, os, re, struct, subprocess, sys, hashlib, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BIN = os.path.join(ROOT, 'teardown/tekken7-steam/tkdata/mothead/bin')
T7 = os.path.join(ROOT, 'game/assets/anim/t7')
PARSER = os.path.join(ROOT, 'tools/extract/t7/t7_motbin_to_json.py')
REQ_END = 881          # T7 requirement list terminator (Structs_t7.h / TKMovesets2 constants)
STANCE_ALIAS = 0x8001  # transition back to the stance alias ends a reaction chain
SLOTS = [('front', 'default_moveid'), ('crouch', 'crouch_moveid'), ('counter', 'counterhit_moveid'),
         ('crouch_counter', 'crouch_counterhit_moveid'), ('left', 'left_side_moveid'),
         ('crouch_left', 'crouch_left_side_moveid'), ('right', 'right_side_moveid'),
         ('crouch_right', 'crouch_right_side_moveid'), ('back', 'backturned_moveid'),
         ('crouch_back', 'crouch_backturned_moveid'), ('block', 'block_moveid'),
         ('crouch_block', 'crouch_block_moveid')]


def t7_moves_table():
    src = open(os.path.join(ROOT, 'game/js/t3anims.js'), encoding='utf8').read()
    body = re.search(r'export const T7_MOVES = \{([\s\S]*?)\n\};', src).group(1)
    out = {}
    for m in re.finditer(r"^\s*'?([\w-]+)'?:\s*\{\s*bank:\s*'(\w+)',\s*dir:\s*'assets/anim/t7/([\w-]+)/'(?:,\s*pack:\s*'([\w.-]+)')?", body, re.M):
        out[m.group(1)] = {'bank': m.group(2), 'dir': m.group(3), 'pack': m.group(4) or 'moves.pack.json'}
    return out


def motbin_code(d, pack):
    g = os.path.join(T7, d, 'graph.json')
    if os.path.exists(g):
        js = json.load(open(g))['source'].get('json', '')
        m = re.match(r'([a-z0-9]{3})mot\.json', js)
        if m: return m.group(1)
    src = pack.get('source') or {}
    s = json.dumps(src)
    m = re.search(r'([a-z0-9]{3})mot\.json', s) or re.search(r'json/([a-z0-9]{3})\.json', s)
    return m.group(1) if m else None


def anim_table():
    """anim name -> clip key, from every decoded graph in the repo (common.arc indices are shared)."""
    common, rotsm = {}, {}
    for d in sorted(os.listdir(T7)):
        g = os.path.join(T7, d, 'graph.json')
        if not os.path.exists(g): continue
        gj = json.load(open(g))
        code = motbin_code(d, {})
        for mv in gj['moves']:
            if mv.get('clip') is None or mv.get('clip', -1) < 0: continue
            if mv['bank'] == 'common': common.setdefault(mv['anim'], 'common_%d' % mv['clip'])
            elif mv['bank'] in ('rotsm', 'motbin') and code:
                rotsm.setdefault((code, mv['anim']), '%s_%d' % (mv['bank'], mv['clip']))
    return common, rotsm


def parse_bin(code, tmp):
    b = os.path.join(BIN, code + 'mot.bin')
    out = os.path.join(tmp, code + 'mot.json')
    if not os.path.exists(out):
        subprocess.run([sys.executable, PARSER, b, out], check=True, stdout=subprocess.DEVNULL)
    raw = json.load(open(out))['raw']
    data = open(b, 'rb').read()
    aliases = list(struct.unpack_from('<148H', data, 0x28))
    return raw, aliases, hashlib.sha256(data).hexdigest()


def main():
    out_path = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(T7, 'hit-reactions.json')
    common, rotsm = anim_table()
    tmp = tempfile.mkdtemp(prefix='t7hr_')
    fighters, sources, stats = {}, {}, {'moves': 0, 'with_reactions': 0, 'slots': 0, 'unresolved_slots': 0}
    clips_used = set()
    no_hit = {}
    unresolved = {}
    for fid, d in t7_moves_table().items():
        pack = json.load(open(os.path.join(T7, d['dir'], d['pack'])))
        code = motbin_code(d['dir'], pack)
        if not code or not os.path.exists(os.path.join(BIN, code + 'mot.bin')):
            print(f'{fid}: no motbin for {d["dir"]}', file=sys.stderr); continue
        raw, aliases, sha = parse_bin(code, tmp)
        sources[code] = {'bin': f'teardown/tekken7-steam/tkdata/mothead/bin/{code}mot.bin', 'sha256': sha}
        moves = raw['moves']

        def real_id(mid):
            if mid >= 0x8000 and mid - 0x8000 < len(aliases): return aliases[mid - 0x8000]
            return mid

        def clip_for(mid):
            mid = real_id(mid)
            if not (0 <= mid < len(moves)): return None, None
            a = moves[mid]['anim_name']
            return common.get(a) or rotsm.get((code, a)), moves[mid]

        def chain(mid):
            keys, seen = [], set()
            while mid and len(keys) < 4 and mid not in seen:
                seen.add(mid)
                key, mv = clip_for(mid)
                if not key: break
                keys.append(key)
                nxt = mv.get('transition', 0)
                if nxt == STANCE_ALIAS or nxt == mid: break
                nmv = clip_for(nxt)[1]
                if not nmv or not re.match(r's(Dm|Dw|Ko|Gd|Hk|Fl|Dn)', nmv.get('name', '')): break
                mid = nxt
            return keys

        rows = {}
        no_hit[fid] = {}
        for key, pm in (pack.get('moves') or {}).items():
            stats['moves'] += 1
            mid = pm.get('motbin_id')
            if mid is None or not (0 <= mid < len(moves)): continue
            hci = moves[mid].get('hit_condition_idx', 0)
            via = None
            if not hci:
                # A move with no hit condition of its own. A run state hits through its collision move: the
                # no-button cancel the run's own cancel list takes into an attack when the runner reaches the
                # opponent (King: sRUN__01F -> Co_runtac00, sRUN__02F/03F -> Co_runspA00). Follow the run's
                # transitions (up to 4 states) and take the LAST such collision (full-speed run), as T7 does once
                # the run is up to speed. Any other move without a hit condition (walk, step, stance, taunt)
                # cannot hit in T7, so it has no reaction to give: listed in no_hit with its motbin name.
                col, cur, seen = None, mid, set()
                while cur is not None and cur not in seen and len(seen) < 4 and 0 <= cur < len(moves):
                    seen.add(cur)
                    ci = moves[cur].get('cancel_idx', 0)
                    while ci < len(raw['cancels']):
                        cx = raw['cancels'][ci]
                        if cx['direction'] == 0x8000 and cx['button'] == 0 and cx['requirements_idx'] == 0 and cx['move_id'] == 0: break
                        tgt = real_id(cx['move_id'])
                        if (cx['button'] == 0 and cx['direction'] == 0 and cx['requirements_idx'] and 0 <= tgt < len(moves)
                                and tgt != cur and moves[tgt].get('hit_condition_idx', 0)
                                and re.search(r'run', moves[cur].get('name', ''), re.I)):
                            col = tgt
                        ci += 1
                        if cx['direction'] == 0x8000: break
                    nxt = real_id(moves[cur].get('transition', 0))
                    cur = nxt if nxt and nxt != STANCE_ALIAS else None
                if col is None:
                    no_hit[fid][key] = moves[mid].get('name', '')
                    continue
                via = {'motbin_id': col, 'name': moves[col].get('name', ''), 'rule': 'run collision'}
                hci = moves[col]['hit_condition_idx']
            hcs, i = [], hci
            while i < len(raw['hit_conditions']) and len(hcs) < 12:
                hc = raw['hit_conditions'][i]
                req = raw['requirements'][hc['requirements_idx']] if hc['requirements_idx'] < len(raw['requirements']) else None
                last = req is None or req['condition'] == REQ_END
                hcs.append((hc, None if last else req['condition'], last))
                if last: break
                i += 1
            hc, _, _ = hcs[-1]  # the unconditional entry: what a normal standing/crouching opponent gets
            r = raw['reactions'][hc['reactions_idx']]
            slots = {}
            for name, field in SLOTS:
                mvid = r.get(field, 0)
                if not mvid: continue
                stats['slots'] += 1
                c = chain(mvid)
                if c: slots[name] = c; clips_used.update(c)
                else:
                    stats['unresolved_slots'] += 1
                    rm = real_id(mvid)
                    an = moves[rm]['anim_name'] if 0 <= rm < len(moves) else f'move {mvid} out of range'
                    unresolved[f'{code}:{an}'] = unresolved.get(f'{code}:{an}', 0) + 1
            if not slots: continue
            stats['with_reactions'] += 1
            rows[key] = {'motbin_id': mid, 'damage': hc['damage'], 'slots': slots, **({'via': via} if via else {}),
                         'push': {'front': r['front_pushback'], 'back': r['backturned_pushback'],
                                  'left': r['left_side_pushback'], 'right': r['right_side_pushback'],
                                  'counter': r['front_counterhit_pushback'], 'block': r['block_pushback'],
                                  'vertical': r['vertical_pushback']},
                         'conditional': [c for (_, c, last) in hcs if not last]}
        fighters[fid] = {'dir': d['dir'], 'motbin': code, 'moves': rows, 'no_hit': no_hit[fid]}
        print(f'{fid:18} {code} {len(rows):4}/{len(pack.get("moves") or {})} moves with real reactions', file=sys.stderr)
    doc = {'format': 'wh-t7-hit-reactions/1',
           'tool': 'tools/anim/t7_hit_reactions.py',
           'parser': 'tools/extract/t7/t7_motbin_to_json.py (TKMovesets2 Structs_t7.h layout)',
           'semantics': 'slots[situation] = victim clip chain (clip keys of graph-clips/ banks; common_<n> = common.arc clip n, '
                        'the same animation in every T7 character; rotsm_<n> / motbin_<n> = the attacker base\'s own rotsm.arc / mot.bin). Picked from the '
                        'move\'s unconditional hit condition. push = the reaction record\'s pushback indices, raw.',
           'sources': sources, 'stats': {**stats, 'no_hit_moves': sum(len(v) for v in no_hit.values()),
                     'hitting_moves': stats['moves'] - sum(len(v) for v in no_hit.values())}, 'clips_used': sorted(clips_used), 'unresolved': unresolved, 'fighters': fighters}
    with open(out_path, 'w') as f:
        json.dump(doc, f, separators=(',', ':'), sort_keys=True)
    print(json.dumps(stats), len(clips_used), 'clips', file=sys.stderr)


if __name__ == '__main__':
    main()
