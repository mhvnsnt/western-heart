#!/usr/bin/env python3
"""t7_fighter_wire.py: wire one Western Heart fighter to its Tekken 7 base the way Pantera was wired from King,
generalized to any code in tools/anim/t7_codes.json. Pantera stays on its own lane (king/, pantera.json); this tool
refuses --fighter pantera.

Per fighter:
  1. FULL SOURCE MOVESET: every damaging press command of the base's neutral stance (graph.commands.json
     stance_press_commands_evaluable, decoded by the roster batch from the base's own motbin) that the fighter's
     moveset has no row for is ADDED as a row carrying the motbin's exact damage + first active frame
     (t7_damage_raw / t7_startup_frames, t7_source 'motbin <code>'). Existing rows are never changed or removed,
     so the fighter's WH canon extras stay as they are.
  2. RESOLVE: tools/anim/t7_move_resolve.py (--strings --motions) maps every row with T7 frame data to the motbin
     move its input reaches through the base's own cancel graph AND whose damage + first active frame match.
  3. PACK: mapped rows -> <t7dir>/moves.pack.json (one fighter on the code) or moves.<fighter>.pack.json (shared
     code), format wh-t7-moves/1 (the format ensureT7Moves reads). Clips come from <t7dir>/graph-clips/, the clips the
     roster batch already converted with the community TKMovesets2 pose path (no re-bake, no Blender, no T7_EXE).
     Damage = the motbin move's own damage (exact T7; the throw remainder rule lives in the runtime, #1877).
  4. wire.json: <t7dir>/wire.json lists, per fighter, the pack, the throw table (throws/pairs.json, exported from the
     same motbin with its break windows) and the receiver-lift contacts (throws/contacts.json when built), for the
     generic runtime paths and the t7-fighter-parity workflow.

usage: python3 tools/moveset-merge/t7_fighter_wire.py --fighter yukihyo [--code aki] --mothead <GRE mothead dir>
           [--t7root game/assets/anim/t7] [--movesets game/assets/movesets] [--dry]
"""
import argparse, json, os, re, subprocess, sys, tempfile, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
FPS = 60

def norm_notation(n):
    """graph.commands notation -> WH moveset input: '*+1' -> '1', 'n+1+2' -> '1+2'."""
    n = n.strip()
    n = re.sub(r'^(\*|n)\+', '', n)
    return n

SIMPLE = re.compile(r'^(?:(d/f|d/b|u/f|u/b|f|b|d|u)\+)?[1-4](?:\+[1-4])*$')

def codes_table():
    return json.load(open(os.path.join(REPO, 'tools/anim/t7_codes.json')))['codes']

def code_for(fighter, codes):
    for c, e in codes.items():
        if fighter in e.get('wh', []): return c, e
    raise SystemExit(f'{fighter}: no T7 code in tools/anim/t7_codes.json')

def _row(code, name, inp, t7cmd, to, dmg, su, src):
    return {
        'name': f"{to} ({name} T7)", 'input': inp, 'input_slots': [inp],
        't7_source': f'motbin {code} ({src})', 't7_move': to, 't7_command': t7cmd,
        't7_damage_raw': str(dmg), 't7_startup_frames': str(su),
        'startup': round(su / FPS, 4), 'active': 0.017, 'recovery': 0.467, 'damage': int(dmg),
        'limb': 'legR' if re.search(r'[34]$', inp) else 'armR', 'heavy': dmg >= 20,
        'knock': 5.0 if dmg >= 20 else 2.2, 'soulGain': 12 if dmg >= 20 else 8,
        'move_class': 'strike', 't7_wire': 'tools/moveset-merge/t7_fighter_wire.py (full source moveset)',
    }

def add_string_rows(moveset, commands, graph, code, name, have, starts, max_len=5, walked=None):
    """Strings from the motbin: from each neutral press move, follow the FIRST evaluable press cancel per input
    (cancel-list precedence) to a damaging move, up to max_len hits. Row t7_command is the bracketed step form
    t7_move_resolve.py --strings verifies ('(1), (2), 1' = the third hit of 1,2,1)."""
    moves = {m['name']: m for m in graph['moves']}
    out_rows = {}
    for e in commands['all']:
        if e['kind'] == 'press' and e['status'] == 'evaluable':
            out_rows.setdefault(e['from'], []).append(e)
    added = {}
    # 'X~Y' (an early/instant cancel: Master Raven's 4~3) is the same press pair as the walk's 'X,Y'. A string row
    # 'X,Y' beside an existing 'X~Y' row stole the input and left the moveset's 4~3,1 / 4~3,3 / 4~3,4 unreachable
    # (test/full-movelist-combos.test.mjs, Pond 230 -> 227), so a walk string that an existing tilde row already
    # spells is covered, not new.
    tilde = {h.replace('~', ',') for h in have if '~' in h}
    frontier = [([s_inp], s_to) for s_inp, s_to in starts]
    for depth in range(1, max_len):
        nxt = []
        for path, mv in frontier:
            seen = set()
            for e in out_rows.get(mv, []):
                inp = norm_notation(e['notation'])
                if not SIMPLE.match(inp) or inp in seen: continue
                seen.add(inp)
                m = moves.get(e['to'])
                if not m or not (m.get('damage') or 0) > 0 or not m.get('first_active') or e['to'] == mv: continue
                full = ','.join(path + [inp])
                nxt.append((path + [inp], e['to']))
                if walked is not None: walked.setdefault(full, e['to'])
                if full in have or full in tilde: continue
                key = f'{full}~t7.{code}'
                if key in moveset['moves'] or key in added: continue
                t7cmd = ', '.join([f'({x})' for x in path] + [inp])
                added[key] = _row(code, name, full, t7cmd, e['to'], m['damage'], m['first_active'],
                                  f'string walk, cancel row {e["row"]} of {mv}')
                have.add(full)
        frontier = nxt
    return added

def add_source_rows(moveset, commands, code, name):
    have = set()
    for r in moveset['moves'].values():
        if isinstance(r, dict):
            for s in [r.get('input')] + list(r.get('input_slots') or []):
                if s: have.add(s.replace(' ', ''))
    added = {}
    for e in commands.get('stance_press_commands_evaluable', []):
        inp = norm_notation(e['notation'])
        if not SIMPLE.match(inp) or inp in have or not (e.get('damage') or 0) > 0 or not e.get('first_active'): continue
        key = f'{inp}~t7.{code}'
        if key in moveset['moves'] or key in added: continue
        added[key] = _row(code, name, inp, inp, e['to'], e['damage'], int(e['first_active']),
                          f'neutral stance cancel row {e["row"]}')
        have.add(inp)
    return added, have

def insert_rows(txt, added, obj='moves'):
    """Append rows at the end of the top-level "<obj>" object ("moves", or "slots" for --slot-free) as text, so every
    existing byte stays as it was."""
    asc = '\\u' in txt
    i = txt.index(f'"{obj}"', 0)
    while True:  # the top-level key: depth 1
        depth, k, ins = 0, 0, False
        for k in range(i):
            ch = txt[k]
            if ins:
                if ch == '\\': continue
            if ch == '"' and (k == 0 or txt[k - 1] != '\\'): ins = not ins
            elif not ins and ch in '{[': depth += 1
            elif not ins and ch in '}]': depth -= 1
        if depth == 1: break
        i = txt.index(f'"{obj}"', i + 1)
    j = txt.index('{', i); depth, ins, k = 0, False, j
    while True:
        ch = txt[k]
        if ins:
            if ch == '\\': k += 2; continue
            if ch == '"': ins = False
        elif ch == '"': ins = True
        elif ch == '{': depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0: break
        k += 1
    m = re.search(r'\n([ \t]+)"', txt[j:k]); ind = m.group(1) if m else '  '
    step = ind[:len(ind) // 2] or ' '
    body = ',\n'.join(ind + json.dumps(key, ensure_ascii=asc) + ': ' +
                       json.dumps(row, ensure_ascii=asc, indent=len(step)).replace('\n', '\n' + ind) for key, row in added.items())
    head = txt[:k].rstrip()
    out = head + (',' if not head.endswith('{') else '') + '\n' + body + '\n' + ind[:-len(step)] + txt[k:]
    json.loads(out)
    return out

def load_clips(t7dir):
    idx = json.load(open(os.path.join(t7dir, 'graph-clips', 'index.json')))
    out = {}
    # older graph-clips indexes (frv / dnc, 2026-11) list each clip's shard number instead of a 'shards' table
    files = [sh['file'] for sh in idx['shards']] if 'shards' in idx else \
        ['clips.%02d.json' % n for n in sorted({c['shard'] for c in idx['clips'].values()})]
    for f in files:
        out.update(json.load(open(os.path.join(t7dir, 'graph-clips', f)))['clips'])
    return out, idx

def _qmul(a, b):
    return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
            a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]

def _qrot(q, v):
    x, y, z, w = q
    tx, ty, tz = 2*(y*v[2]-z*v[1]), 2*(z*v[0]-x*v[2]), 2*(x*v[1]-y*v[0])
    return [v[0]+w*tx+(y*tz-z*ty), v[1]+w*ty+(z*tx-x*tz), v[2]+w*tz+(x*ty-y*tx)]

def implausible(clip, skel):
    """The in-game plausibility gate of test/t7-moves-0x64.test.mjs (same FK, same limits): upright start (head
    > hips + 0.2 m), every joint above -0.08 m, no joint jumping >= 1.5 m relative to the hips in one frame.
    Returns the reason a clip fails, or None. (2026-12-14: a --packdir merge into a tested pack skips these.)"""
    J = skel['joints']; R = {j['name']: j['rest'] for j in J}; P = {j['name']: j['parent'] for j in J}
    def pose(f):
        G, X = {}, {}
        for j in J:
            n = j['name']; q = clip['rot_xyzw'][n][f]; p = P[n]
            if not p: G[n] = q; X[n] = clip['root_t'][f]; continue
            G[n] = _qmul(G[p], q)
            o = _qrot(G[p], [R[n][k]-R[p][k] for k in range(3)])
            X[n] = [X[p][k]+o[k] for k in range(3)]
        return X
    X0 = pose(0)
    if not X0['Head'][1] > X0['Hips'][1] + 0.2: return 'plausibility gate: does not start upright'
    prev = None
    for f in range(len(clip['root_t'])):
        X = pose(f)
        low = min(v[1] for v in X.values())
        if not low > -0.08: return f'plausibility gate: a joint {low:.2f} m below the floor on frame {f}'
        if prev:
            for n in X:
                if n == 'Hips': continue
                d = sum((X[n][k]-X['Hips'][k]-(prev[n][k]-prev['Hips'][k]))**2 for k in range(3)) ** 0.5
                if not d < 1.5: return f'plausibility gate: {n} jumps {d:.2f} m on frame {f}'
        prev = X
    return None

def clip_key(r):
    b = r.get('bank'); c = r.get('clip')
    if c is None: return None
    return {'rotsm': 'rotsm', 'common': 'common', 'motbin': 'motbin', 'mot': 'motbin'}.get(b, b) + f'_{c}'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--fighter', required=True); ap.add_argument('--code')
    ap.add_argument('--mothead', help='GRE mothead dir (private teardown); or use --graph')
    # 2026-12-14: resolve on the fighter's imported graph already in this repo (<t7dir>/graph.json,
    # tools/anim/t7_graph_motbin.py) when the private mothead is not on hand
    ap.add_argument('--graph', action='store_true', help='resolve on <t7dir>/graph.json instead of --mothead')
    # 2026-12-14: write the pack into the dir the fighter's T7_MOVES entry already loads (e.g. pond -> raven/, whose
    # skeleton.json is the same mannequin rest pose as frv/), merging: rows already in that pack keep their entries
    # and clips untouched; only new rows are added
    ap.add_argument('--packdir', help='dir under --t7root to write/merge the pack into (default: the code dir)')
    ap.add_argument('--t7root', default=os.path.join(REPO, 'game/assets/anim/t7'))
    ap.add_argument('--movesets', default=os.path.join(REPO, 'game/assets/movesets'))
    # 2026-12-14: a wired row keyed 'u+3+4~t7.frv' is slotted by none of movesets.js _prepare's passes, so with no
    # "slots" entry it never fires (Pond's 52 / Ryusan's 90 new rows all resolved to nothing). --slot-free adds
    # slots[input] = key for every pack-wired row whose input reaches NO move today (tools/moveset-merge/
    # free_inputs.mjs loads the moveset the way the game does) — fill-only, so no input that already fires changes.
    ap.add_argument('--slot-free', action='store_true', help='slot pack-wired rows whose input fires nothing today')
    ap.add_argument('--dry', action='store_true')
    # 2026-12-14: only the slot step, on a fighter wired earlier (its pack and rows stay exactly as they are)
    ap.add_argument('--slot-only', action='store_true', help='run --slot-free on the existing wired pack; resolve nothing')
    a = ap.parse_args()
    if a.slot_only:
        for wp in sorted(__import__('glob').glob(os.path.join(a.t7root, '*', 'wire.json'))):
            e = json.load(open(wp)).get('fighters', {}).get(a.fighter)
            if not e: continue
            pack = json.load(open(os.path.normpath(os.path.join(os.path.dirname(wp), e['pack']))))
            n = slot_free(a.fighter, os.path.join(a.movesets, a.fighter + '.json'), pack['moves'], a.dry)
            print(json.dumps({'fighter': a.fighter, 'wire': os.path.relpath(wp, REPO), 'slotted_free_inputs': n}))
            return
        raise SystemExit(f'{a.fighter}: no wire.json entry')
    if not (a.mothead or a.graph): raise SystemExit('give --mothead or --graph')
    if a.fighter == 'pantera': raise SystemExit('pantera is wired on its own lane (king/, pantera.json); not touched here')
    codes = codes_table()
    code, ent = (a.code, codes[a.code]) if a.code else code_for(a.fighter, codes)
    dname = 'king' if code == 'kin' else ent.get('dir', code)
    t7dir = os.path.join(a.t7root, dname)
    shared = len([w for w in ent.get('wh', []) if re.fullmatch(r'[a-z0-9-]+', w)]) > 1 or a.fighter not in ent.get('wh', [])
    pack_name = f'moves.{a.fighter}.pack.json' if shared else 'moves.pack.json'
    msp = os.path.join(a.movesets, f'{a.fighter}.json')
    moveset = json.load(open(msp))
    commands = json.load(open(os.path.join(t7dir, 'graph.commands.json')))
    added, have = add_source_rows(moveset, commands, code, ent['name'])
    graph = json.load(open(os.path.join(t7dir, 'graph.json')))
    starts, seen = [], set()
    for e in commands.get('stance_press_commands_evaluable', []):  # first row per input wins (precedence)
        inp = norm_notation(e['notation'])
        if SIMPLE.match(inp) and inp not in seen and (e.get('damage') or 0) > 0: seen.add(inp); starts.append((inp, e['to']))
    walked = {inp: to for inp, to in starts}
    added.update(add_string_rows(moveset, commands, graph, code, ent['name'], have, starts, walked=walked))
    gmoves = {m['name']: m for m in graph['moves']}
    moveset['moves'].update(added)
    rep = {'fighter': a.fighter, 'code': code, 'dir': dname, 'rows_added': len(added), 'rows_kept': len(moveset['moves']) - len(added)}
    with tempfile.TemporaryDirectory() as td:
        tmp_ms = os.path.join(td, f'{a.fighter}.json'); json.dump(moveset, open(tmp_ms, 'w'), ensure_ascii=False, indent=2)
        res_p = os.path.join(td, 'resolve.json')
        src = os.path.join(t7dir, 'graph.json') if a.graph else a.mothead
        subprocess.run([sys.executable, os.path.join(REPO, 'tools/anim/t7_move_resolve.py'), src, code, tmp_ms, res_p,
                        '--strings', '--motions', '--contexts'], check=True, stdout=subprocess.DEVNULL)
        res = json.load(open(res_p))
    clips, idx = load_clips(t7dir)
    moves, pclips, skipped = {}, {}, {}
    prec = 0
    gate = {}
    skel = json.load(open(os.path.join(t7dir, 'skeleton.json')))
    for key, r in res['rows'].items():
        if r.get('status') == 'ambiguous':
            # the resolver follows every candidate of a bracketed prefix (walk / other-stance moves too); the engine takes
            # the FIRST evaluable cancel row per input, which the string walk followed: map when that move is verified
            sk = re.sub(r'[()\s]', '', str(r.get('t7_command') or ''))
            mv = walked.get(sk)
            if mv and mv in (r.get('verified_candidates') or []) and mv in gmoves:
                g = gmoves[mv]
                r = dict(r, status='mapped', motbin_move=mv, motbin_id=g.get('id'), anim=g.get('anim'),
                         active_frames=[g.get('first_active'), g.get('last_active')], bank=g.get('bank'), clip=g.get('clip'),
                         precedence='first evaluable cancel row per input (t7_fighter_wire string walk)')
                prec += 1
        if r.get('status') != 'mapped': skipped[key] = r.get('status'); continue
        ck = clip_key(r)
        if not ck or ck not in clips: skipped[key] = f'clip {ck} not in graph-clips'; continue
        if a.packdir:
            if ck not in gate: gate[ck] = implausible(clips[ck], skel)
            if gate[ck]: skipped[key] = gate[ck]; continue
        row = moveset['moves'].get(key) or {}
        moves[key] = {'clip': ck, 'input': row.get('input'), 't7_command': r.get('t7_command'), 'motbin_move': r['motbin_move'],
                      'motbin_id': r.get('motbin_id'), 'active_frames': r.get('active_frames'), 'damage': r.get('damage'),
                      'first_active': r.get('startup'), 'kind': r.get('kind', 'single'),
                      'verified': f"input path from {res.get('stance')} + exact T7 frame data (damage {r.get('damage')}, first active frame {r.get('startup')})"}
        if ck not in pclips:
            c = dict(clips[ck]); c['for_fighter'] = a.fighter; pclips[ck] = c
    pack = {'format': 'wh-t7-moves/1', 'fps': FPS, 'fighter': a.fighter, 'character': f"{ent['name']} (Tekken 7)", 'anim_set': 'FIGHT',
            'skeleton': 'skeleton.json',
            'source': {'motbin': f'teardown/tekken7-steam/tkdata/mothead/json/{code}mot.json (private GRE repo)',
                       'resolver': 'tools/anim/t7_move_resolve.py --strings --motions --contexts',
                       'clips': f'{dname}/graph-clips (roster batch: TKMovesets2 native pose, tools/anim/t7_roster_batch.sh)',
                       'graph_sha256': idx.get('graph_sha256'), 'wire': 'tools/moveset-merge/t7_fighter_wire.py'},
            'skipped': skipped, 'moves': moves, 'clips': pclips}
    if a.graph:
        pack['source']['motbin'] = f'{dname}/graph.json (imported motbin graph, tools/anim/t7_graph_motbin.py)'
    pdir = os.path.join(a.t7root, a.packdir) if a.packdir else t7dir
    if a.packdir:
        old_p = os.path.join(pdir, pack_name)
        if os.path.exists(old_p):
            old = json.load(open(old_p))
            kept = 0
            for k, mv in old.get('moves', {}).items():
                pack['moves'][k] = mv; kept += 1
                if mv.get('clip') in old.get('clips', {}): pack['clips'][mv['clip']] = old['clips'][mv['clip']]
            pack['moves'] = {k: pack['moves'][k] for k in [*old.get('moves', {}), *[k for k in pack['moves'] if k not in old.get('moves', {})]]}
            used = {m['clip'] for m in pack['moves'].values()}
            pack['clips'] = {c: d for c, d in pack['clips'].items() if c in used}
            for k in list(pack['skipped']):
                if k in pack['moves']: del pack['skipped'][k]
            for k, v in (old.get('skipped') or {}).items(): pack['skipped'].setdefault(k, v)
            os_ = old.get('source') or {}
            base = os_.get('kept_from_existing_pack') if 'kept_from_existing_pack' in os_ else os_
            base_rows = os_.get('kept_rows', kept) if 'kept_from_existing_pack' in os_ else kept
            pack['source'] = {'kept_from_existing_pack': base, 'added': pack['source'], 'kept_rows': base_rows}
            for f in ('character', 'skeleton'):
                if old.get(f): pack[f] = old[f]
        moves, pclips = pack['moves'], pack['clips']
    throws = os.path.join(t7dir, 'throws')
    wire_p = os.path.join(t7dir, 'wire.json')
    wire = json.load(open(wire_p)) if os.path.exists(wire_p) else {'format': 'wh-t7-wire/1', 'code': code, 'dir': dname, 'fighters': {}}
    wire['fighters'][a.fighter] = {'pack': os.path.relpath(os.path.join(pdir, pack_name), t7dir), 'moveset': f'game/assets/movesets/{a.fighter}.json',
        'throws': 'throws/pairs.json' if os.path.exists(os.path.join(throws, 'pairs.json')) else None,
        'chains': 'throws/chains.json' if os.path.exists(os.path.join(throws, 'chains.json')) else None,
        'contacts': 'throws/contacts.json' if os.path.exists(os.path.join(throws, 'contacts.json')) else None,
        'exact_damage': True, 'source_rows_added': sum(1 for r in moveset['moves'].values() if isinstance(r, dict) and r.get('t7_wire')), 'moves_wired': len(moves), 'clips': len(pclips)}
    rep.update({'resolve_stats': res.get('stats'), 'ambiguous_resolved_by_precedence': prec, 'moves_wired': len(moves), 'clips': len(pclips), 'skipped': len(skipped), 'pack': os.path.relpath(os.path.join(pdir, pack_name), a.t7root)})
    if not a.dry:
        json.dump(pack, open(os.path.join(pdir, pack_name), 'w'), separators=(',', ':'))
        json.dump(wire, open(wire_p, 'w'), indent=1)
        if added:
            txt = open(msp, encoding='utf-8').read()
            open(msp, 'w', encoding='utf-8').write(insert_rows(txt, added))
        if a.slot_free:
            rep['slotted_free_inputs'] = slot_free(a.fighter, msp, moves)
    print(json.dumps(rep, indent=1))

def slot_free(fighter, msp, pack_moves, dry=False):
    """slots[input] = key for every pack-wired row (t7_wire, with a clip in the pack) whose input reaches no move
    today (free_inputs.mjs loads the moveset the way the game does). Fill-only. Returns the count slotted."""
    ms_now = json.load(open(msp, encoding='utf-8'))
    keys = [k for k, r in ms_now['moves'].items() if isinstance(r, dict) and r.get('t7_wire') and k in pack_moves]
    free = {}
    if keys:
        outp = subprocess.run(['node', os.path.join(REPO, 'tools/moveset-merge/free_inputs.mjs'), fighter, *keys],
                              capture_output=True, text=True, check=True).stdout.strip().splitlines()
        free = json.loads(outp[-1]) if outp else {}
    free = {i: k for i, k in free.items() if i not in (ms_now.get('slots') or {})}
    if free and not dry:
        txt = open(msp, encoding='utf-8').read()
        open(msp, 'w', encoding='utf-8').write(insert_rows(txt, free, 'slots'))
    return len(free)

if __name__ == '__main__':
    main()
