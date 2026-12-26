#!/usr/bin/env python3
"""Build T7 alt-bank wire.json for the 15 unwired bases (Dec 23, 2026).

Per code: stance press commands (evaluable, damaging, SIMPLE input,
first row per input = engine precedence) + string walk to depth 5,
exactly the selection tools/moveset-merge/t7_fighter_wire.py uses.
Moves carry motbin damage + first active frame; clip keys verified
against graph-clips/index.json (shard recorded so the runtime loader
fetches only shards it needs). No clip bytes copied: clips stay in
graph-clips/, the bank references them.
"""
import json, os, re, subprocess, sys

ROOT = os.path.expanduser('~/workspace/wh-tekken50-dec23')
STAGE = os.path.join(ROOT, 'stage')
CACHE = os.path.join(ROOT, 'cache')
os.makedirs(CACHE, exist_ok=True)

# code -> (host, kind, evidence)
BANKS = {
 'ita': ('t7-ita', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'dvj': ('demonio', 'alternate', 'registry Dec23: demonio devil form; Jin base stays default'),
 'elz': ('t7-elz', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'nsc': ('t7-nsc', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'fen': ('okashii-gyoza', 'primary', 'owner lock PR #2005/#2009 Okashii Gyoza = Feng all; supersedes birodo file claim'),
 'mry': ('t7-mry', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'crz': ('retsu', 'alternate', 'owner lock Dec23 PR #2031 Retsu = Gigas everything; supersedes kronos candidate'),
 'kzm': ('megami', 'alternate', 'registry Dec23: megami alternate; Jun base stays default'),
 'kaz': ('diablo', 'alternate', 'registry Dec23: diablo alternate; Heihachi base stays default'),
 'knm': ('rin', 'alternate', 'owner lock Dec23 PR #2026/#2035 Rin = Kunimitsu everything; supersedes koreshi candidate'),
 'leo': ('t7-leo', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'nsb': ('t7-nsb', 'standalone-template', 'registry Dec23: Kevin not assigned without owner; standalone bank'),
 'nsd': ('t7-nsd', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
 'mar': ('jotei', 'template-host-claim', 'registry Dec23: file fighter_field=jotei; no roster fighter yet, template bank'),
 'mrz': ('t7-mrz', 'standalone-template', 'registry Dec23: no WH base; permanent host owner choice'),
}
SIMPLE = re.compile(r'^(?:(d/f|d/b|u/f|u/b|f|b|d|u)\+)?[1-4](?:\+[1-4])*$')

def fetch(path, cache_name):
    p = os.path.join(CACHE, cache_name)
    if os.path.exists(p) and os.path.getsize(p) > 0:
        return json.load(open(p))
    r = subprocess.run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw',
                        f'repos/mhvnsnt/western-heart/contents/{path}'],
                       capture_output=True)
    if r.returncode != 0:
        raise SystemExit(f'fetch {path} failed: {r.stderr[:300]}')
    open(p, 'wb').write(r.stdout)
    return json.loads(r.stdout)

def norm(n):
    return re.sub(r'^(\*|n)\+', '', n.strip())

def clip_key(m):
    b, c = m.get('bank'), m.get('clip')
    if c is None: return None
    return {'rotsm': 'rotsm', 'common': 'common', 'motbin': 'motbin', 'mot': 'motbin'}.get(b, b) + f'_{c}'

summary = {}
for code, (host, kind, evidence) in BANKS.items():
    base = f'game/assets/anim/t7/{code}'
    commands = fetch(f'{base}/graph.commands.json', f'{code}-commands.json')
    graph = fetch(f'{base}/graph.json', f'{code}-graph.json')
    index = fetch(f'{base}/graph-clips/index.json', f'{code}-index.json')
    gmoves = {m['name']: m for m in graph['moves']}
    clips_idx = index['clips']
    moves, skipped = {}, {}
    starts, seen = [], set()
    for e in commands.get('stance_press_commands_evaluable', []):
        inp = norm(e['notation'])
        if SIMPLE.match(inp) and inp not in seen and (e.get('damage') or 0) > 0 and e.get('first_active'):
            seen.add(inp); starts.append((inp, e['to'], e))
    def add(key, inp, to, dmg, su, src):
        g = gmoves.get(to)
        if not g:
            skipped[key] = f'motbin move {to} not in graph'; return
        ck = clip_key(g)
        if not ck or ck not in clips_idx:
            skipped[key] = f'clip {ck} not in graph-clips index'; return
        moves[key] = {'clip': ck, 'shard': clips_idx[ck]['shard'], 'frames': clips_idx[ck]['frames'],
                      'input': inp, 'motbin_move': to, 'damage': int(dmg),
                      'active_frames': [g.get('first_active'), g.get('last_active')],
                      'first_active': int(su), 'source': src}
    for inp, to, e in starts:
        add(f'{inp}~t7.{code}', inp, to, e['damage'], e['first_active'],
            f"neutral stance cancel row {e['row']}")
    # string walk (t7_fighter_wire.add_string_rows logic)
    out_rows = {}
    for e in commands['all']:
        if e['kind'] == 'press' and e['status'] == 'evaluable':
            out_rows.setdefault(e['from'], []).append(e)
    have = {inp for inp, _, _ in starts}
    frontier = [([s_inp], s_to) for s_inp, s_to, _ in starts]
    for depth in range(1, 5):
        nxt = []
        for path, mv in frontier:
            seen_inp = set()
            for e in out_rows.get(mv, []):
                inp = norm(e['notation'])
                if not SIMPLE.match(inp) or inp in seen_inp: continue
                seen_inp.add(inp)
                m = gmoves.get(e['to'])
                if not m or not (m.get('damage') or 0) > 0 or not m.get('first_active') or e['to'] == mv: continue
                full = ','.join(path + [inp])
                nxt.append((path + [inp], e['to']))
                if full in have: continue
                have.add(full)
                add(f'{full}~t7.{code}', full, e['to'], m['damage'], m['first_active'],
                    f"string walk, cancel row {e['row']} of {mv}")
        frontier = nxt
    # throws listing
    r = subprocess.run(['gh', 'api', f'repos/mhvnsnt/western-heart/contents/{base}/throws',
                        '--jq', '.[].name'], capture_output=True, text=True)
    throw_files = r.stdout.split() if r.returncode == 0 else []
    wire = {
        'format': 'wh-t7-alt-bank/1', 'code': code, 'dir': code,
        'host': host, 'kind': kind, 'evidence': evidence,
        'stance': 'stance.json', 'skeleton': 'skeleton.json',
        'graph_moves': len(graph['moves']), 'graph_clips': index['clip_count'],
        'throws': {'pairs': 'throws/pairs.json' if 'pairs.json' in throw_files else None,
                   'contacts': 'throws/contacts.json' if 'contacts.json' in throw_files else None,
                   'chains': 'throws/chains.json' if 'chains.json' in throw_files else None,
                   'files': len(throw_files)},
        'moves_wired': len(moves),
        'clips_referenced': len({m['clip'] for m in moves.values()}),
        'shards_needed': sorted({m['shard'] for m in moves.values()}),
        'selection': 'stance press evaluable damaging SIMPLE first-per-input + string walk depth<=5 (t7_fighter_wire.py selection); damage/active exact motbin',
        'skipped': skipped, 'moves': moves,
    }
    out = os.path.join(STAGE, base, 'alt-bank.json')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(wire, open(out, 'w'), indent=1)
    summary[code] = {'host': host, 'kind': kind, 'moves': len(moves),
                     'clips': wire['clips_referenced'], 'shards': wire['shards_needed'],
                     'graph_moves': wire['graph_moves'], 'graph_clips': wire['graph_clips'],
                     'throw_files': len(throw_files), 'skipped': len(skipped)}
    print(code, host, kind, 'moves', len(moves), 'clips', wire['clips_referenced'],
          'graph', wire['graph_moves'], '/', wire['graph_clips'], 'throws files', len(throw_files),
          'skipped', len(skipped), flush=True)

json.dump(summary, open(os.path.join(ROOT, 'alt-bank-summary.json'), 'w'), indent=1)
print('TOTAL moves', sum(s['moves'] for s in summary.values()),
      'clips', sum(s['clips'] for s in summary.values()))
