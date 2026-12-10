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
                if full in have: continue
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

def insert_rows(txt, added):
    """Append rows at the end of the top-level "moves" object as text, so every existing byte stays as it was."""
    asc = '\\u' in txt
    i = txt.index('"moves"', 0)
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
        i = txt.index('"moves"', i + 1)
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
    for sh in idx['shards']:
        out.update(json.load(open(os.path.join(t7dir, 'graph-clips', sh['file'])))['clips'])
    return out, idx

def clip_key(r):
    b = r.get('bank'); c = r.get('clip')
    if c is None: return None
    return {'rotsm': 'rotsm', 'common': 'common', 'motbin': 'motbin', 'mot': 'motbin'}.get(b, b) + f'_{c}'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--fighter', required=True); ap.add_argument('--code')
    ap.add_argument('--mothead', required=True)
    ap.add_argument('--t7root', default=os.path.join(REPO, 'game/assets/anim/t7'))
    ap.add_argument('--movesets', default=os.path.join(REPO, 'game/assets/movesets'))
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    if a.fighter == 'pantera': raise SystemExit('pantera is wired on its own lane (king/, pantera.json); not touched here')
    codes = codes_table()
    code, ent = (a.code, codes[a.code]) if a.code else code_for(a.fighter, codes)
    dname = 'king' if code == 'kin' else ent.get('dir', code)
    t7dir = os.path.join(a.t7root, dname)
    shared = len([w for w in ent.get('wh', []) if re.fullmatch(r'[a-z0-9-]+', w)]) > 1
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
        subprocess.run([sys.executable, os.path.join(REPO, 'tools/anim/t7_move_resolve.py'), a.mothead, code, tmp_ms, res_p,
                        '--strings', '--motions'], check=True, stdout=subprocess.DEVNULL)
        res = json.load(open(res_p))
    clips, idx = load_clips(t7dir)
    moves, pclips, skipped = {}, {}, {}
    prec = 0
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
                       'resolver': 'tools/anim/t7_move_resolve.py --strings --motions',
                       'clips': f'{dname}/graph-clips (roster batch: TKMovesets2 native pose, tools/anim/t7_roster_batch.sh)',
                       'graph_sha256': idx.get('graph_sha256'), 'wire': 'tools/moveset-merge/t7_fighter_wire.py'},
            'skipped': skipped, 'moves': moves, 'clips': pclips}
    throws = os.path.join(t7dir, 'throws')
    wire_p = os.path.join(t7dir, 'wire.json')
    wire = json.load(open(wire_p)) if os.path.exists(wire_p) else {'format': 'wh-t7-wire/1', 'code': code, 'dir': dname, 'fighters': {}}
    wire['fighters'][a.fighter] = {'pack': pack_name, 'moveset': f'game/assets/movesets/{a.fighter}.json',
        'throws': 'throws/pairs.json' if os.path.exists(os.path.join(throws, 'pairs.json')) else None,
        'chains': 'throws/chains.json' if os.path.exists(os.path.join(throws, 'chains.json')) else None,
        'contacts': 'throws/contacts.json' if os.path.exists(os.path.join(throws, 'contacts.json')) else None,
        'exact_damage': True, 'source_rows_added': sum(1 for r in moveset['moves'].values() if isinstance(r, dict) and r.get('t7_wire')), 'moves_wired': len(moves), 'clips': len(pclips)}
    rep.update({'resolve_stats': res.get('stats'), 'ambiguous_resolved_by_precedence': prec, 'moves_wired': len(moves), 'clips': len(pclips), 'skipped': len(skipped), 'pack': os.path.join(dname, pack_name)})
    if not a.dry:
        json.dump(pack, open(os.path.join(t7dir, pack_name), 'w'), separators=(',', ':'))
        json.dump(wire, open(wire_p, 'w'), indent=1)
        if added:
            txt = open(msp, encoding='utf-8').read()
            open(msp, 'w', encoding='utf-8').write(insert_rows(txt, added))
    print(json.dumps(rep, indent=1))

if __name__ == '__main__':
    main()
