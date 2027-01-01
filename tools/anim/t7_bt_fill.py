#!/usr/bin/env python3
"""t7_bt_fill.py (2026-12-09): Pantera = King T7 BACK-TURNED moves, filled from the motbin (pull-in-first, no hand list).

Inputs:
  <inventory.json>   tools/anim/t7_bt_inventory.mjs output: the neutral stance's back-turned cancel rows evaluated in list
                     order by the game's interpreter (first true row per input), with each target move's damage, first /
                     last active frame, hit level word and bank/clip
  --motbin kinmot.json  the decoded King motbin (hit_conditions -> reactions): each move's opponent reaction list
  <t7 dir>           game/assets/anim/t7/king (moves.pack.json, graph-clips/)
  <moveset>          game/assets/movesets/pantera.json

Writes (deterministic, idempotent):
  * inventory: 'reaction' per move (default / crouch / counter hit / left / right / back-turned / block move names);
  * moves.pack.json: a pack move for every damaging BT strike the pack lacks (clip copied from graph-clips), keyed by the
    WH notation; existing pack BT moves get 'reaction' added; nothing else changes;
  * pantera.json: a strike row + slot for each new BT input (startup / active from the T7 frames, recovery from the
    clip length, damage = T7 graph damage, hit word = the T7 hit level word), plus 'reaction' on every BT row.
Throw-class rows (damage 16384: BT 1+3 / 2+4 = ThrmvBB2_L0 / R0) are NOT rows here: they are the self_backturned
entries of throws/pairs.json, played by the 1+3 / 2+4 slots when Pantera is back-turned. Jump rows (BT u/f, u, u/b + 2/3/4)
lead to airborne intermediates with no damage of their own and are reported, not filled.
usage: python3 tools/anim/t7_bt_fill.py <inventory.json> game/assets/anim/t7/king game/assets/movesets/pantera.json --motbin <kinmot.json> [--dry]
"""
import json, re, sys

def load(path):
    with open(path) as f: return json.load(f, parse_int=lambda t: -0.0 if t == '-0' else int(t))

def wh_notation(n):
    # 'BT.d/b|d|d/f+1' -> 'BT.d+1' (any down); 'BT.b|n|f+1' / 'BT.b|n|f|u/b|u|u/f+1+2' -> 'BT.1' / 'BT.1+2' (any non-down)
    m = re.match(r'^BT\.(?:([a-z/|]+)\+)?([1-4](?:\+[1-4])*)$', n)
    if not m: return None
    d, b = m.group(1), m.group(2)
    if not d: return 'BT.' + b
    ds = set(d.split('|'))
    if ds == {'d/b', 'd', 'd/f'}: return 'BT.d+' + b
    if 'n' in ds: return 'BT.' + b
    if len(ds) == 1: return 'BT.' + d + '+' + b
    return None

REACT_KEYS = [('default', 'default_moveid'), ('crouch', 'crouch_moveid'), ('counter_hit', 'counterhit_moveid'),
              ('crouch_counter_hit', 'crouch_counterhit_moveid'), ('left', 'left_side_moveid'), ('right', 'right_side_moveid'),
              ('backturned', 'backturned_moveid'), ('block', 'block_moveid'), ('crouch_block', 'crouch_block_moveid')]

VERIFIED = ("walk from {n} + back-turned rows (req 72 / 81, tools/anim/t7_bt_inventory.mjs, first true row in list order): "
            "{notation} -> {motbin_move}; damage {damage}, first active {first_active} from graph.json")

def _req_list(K, idx):
    out = []
    while idx < len(K['requirements']):
        c = K['requirements'][idx]['condition']
        if c == 881: break
        out.append([c, K['requirements'][idx]['param']]); idx += 1
    return out

def _react_names(K, h):
    mv = K['moves']; rr = K['reactions'][h['reactions_idx']]
    return {k: (mv[rr[f]]['name'] if isinstance(rr.get(f), int) and 0 < rr[f] < len(mv) else None) for k, f in REACT_KEYS}

def reaction(K, move_id):
    """The move's hit-condition list is walked in order, as T7 does: each entry has a requirement list (ended by 881)
    and the first entry whose requirements hold gives the reaction. The unconditional entry (empty list) is the
    reaction on a plain standing / crouching defender; conditional entries before it are kept under 'conditional'
    with their raw requirement conditions (for example King's jump punches: condition 614 -> dwup_hei_xe)."""
    x = K['moves'][move_id]; k = x['hit_condition_idx']; cond = []
    while k < len(K['hit_conditions']):
        h = K['hit_conditions'][k]; req = _req_list(K, h['requirements_idx'])
        if not req:
            out = _react_names(K, h); out['hit_condition_damage'] = h['damage']
            if cond: out['conditional'] = cond
            return out
        cond.append({'requirements': req, 'default': _react_names(K, h)['default'], 'damage': h['damage']}); k += 1
    raise SystemExit('no unconditional hit condition for move %d' % move_id)

def react_class(name):
    """T7 common reaction move naming: aDw_* airborne down (launch), sDw_ / cDw_ / dw_* down (knockdown),
    sDm_ / cDm_* standing / crouching damage (hitstun). Anything else (dwup_*, character moves) stays unclassified."""
    if not name: return None
    if name.startswith('aDw_'): return 'launch'
    if name.startswith(('sDw_', 'cDw_', 'dw_')): return 'down'
    if name.startswith(('sDm_', 'cDm_')): return 'hit'
    return None

def apply_reaction(row, rt, rep, key):
    """WH reaction from the T7 reaction list: receiveHit knocks down on knock >= 6 / launch / (counter && knockdown)."""
    d, ch = react_class(rt.get('default')), react_class(rt.get('counter_hit'))
    before = {k: row.get(k) for k in ('knock', 'launch', 'knockdown')}
    if d == 'launch': row['launch'] = True
    elif d == 'down': row['knock'] = max(6.0, float(row.get('knock') or 0)); row.pop('launch', None)
    elif d == 'hit':
        if (row.get('knock') or 0) >= 6: row['knock'] = 5.0
        row.pop('launch', None)
        if ch == 'down': row['knockdown'] = True
        else: row.pop('knockdown', None)
    row['reaction_class_t7'] = {'default': d, 'counter_hit': ch}
    after = {k: row.get(k) for k in ('knock', 'launch', 'knockdown')}
    if after != before: rep['reaction_rows_changed'].append([key, before, after, rt.get('default'), rt.get('counter_hit')])

LIMB = {'1': 'armL', '2': 'armR', '3': 'legL', '4': 'legR'}

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    inv_path, d, msf = a[0], a[1], a[2]; dry = '--dry' in sys.argv
    K = json.load(open(sys.argv[sys.argv.index('--motbin') + 1]))['raw']
    inv = json.load(open(inv_path)); pack_path = f'{d}/moves.pack.json'; pack = load(pack_path)
    gidx = json.load(open(f'{d}/graph-clips/index.json')); ms = json.load(open(msf))
    shards = {}
    def clip(bank, idx):
        key = f'{bank}_{idx}'
        if key in pack['clips']: return key, pack['clips'][key]
        ent = gidx['clips'].get(key)
        if not ent: return None, None
        sh = ent['shard']
        if sh not in shards: shards[sh] = load(f"{d}/graph-clips/{gidx['shards'][sh]['file']}")
        c = shards[sh]['clips'].get(key)
        if c is None: return None, None
        pack['clips'][key] = c; rep['clips_copied'].append(key); return key, c
    rep = {'pack_added': [], 'rows_added': [], 'reaction_set': 0, 'reaction_rows_changed': [], 'clips_copied': [], 'skipped': []}
    by_wh = {}
    for m in inv['moves']:
        m['reaction'] = reaction(K, m['motbin_id'])
        w = wh_notation(m['notation']); m['wh_notation'] = w
        if not w: rep['skipped'].append([m['notation'], m['motbin_move'], 'notation not mapped']); continue
        if w in by_wh: continue
        by_wh[w] = m
    for w, m in sorted(by_wh.items()):
        if m['damage'] == 16384: rep['skipped'].append([w, m['motbin_move'], 'throw: throws/pairs.json self_backturned entry']); continue
        if not m['damage']: rep['skipped'].append([w, m['motbin_move'], 'no damage of its own (jump / step intermediate)']); continue
        tgt = ms['slots'].get(w)
        if tgt and tgt != w and tgt in pack['moves']:  # the slot already plays another row's pack move (BT.2 -> BT.1, same T7 move)
            if pack['moves'][tgt].get('motbin_move') == m['motbin_move']: pack['moves'][tgt]['reaction'] = m['reaction']; rep['reaction_set'] += 1
            else: rep['skipped'].append([w, m['motbin_move'], 'slot plays ' + tgt + ' = ' + str(pack['moves'][tgt].get('motbin_move'))])
            continue
        pm = next((k for k, v in pack['moves'].items() if v.get('input') == w), None)
        if pm:
            if pack['moves'][pm].get('motbin_move') != m['motbin_move']: rep['skipped'].append([w, m['motbin_move'], 'pack has ' + pack['moves'][pm].get('motbin_move')])
            pack['moves'][pm]['reaction'] = m['reaction']; rep['reaction_set'] += 1
            if pack['moves'][pm].get('filled_by') == 'tools/anim/t7_bt_fill.py':  # this tool's own row: keep its record current
                pack['moves'][pm]['verified'] = VERIFIED.format(n=inv['neutral'], **m)
        else:
            ck, c = clip(m['bank'], m['clip'])
            if not ck: rep['skipped'].append([w, m['motbin_move'], 'clip not in graph-clips']); continue
            pack['moves'][w] = {'clip': ck, 'input': w, 't7_command': m['notation'], 'motbin_move': m['motbin_move'], 'motbin_id': m['motbin_id'],
                                'active_frames': [m['first_active'], m['last_active'] or m['first_active']], 'damage': m['damage'], 'first_active': m['first_active'],
                                'reaction': m['reaction'],
                                'verified': VERIFIED.format(n=inv['neutral'], **m),
                                'filled_by': 'tools/anim/t7_bt_fill.py'}
            pm = w; rep['pack_added'].append([w, m['motbin_move'], ck])
        # moveset row + slot
        frames = (gidx['clips'].get(f"{m['bank']}_{m['clip']}") or {}).get('frames') or 0
        fa, la = m['first_active'], (m['last_active'] or m['first_active'])
        row = ms['moves'].get(w)
        if row is None and w not in ms['slots']:
            btn = w.split('+')[-1] if re.search(r'\+[1-4]$', w) else '1'
            parts = [p for p in re.findall(r'[1-4]', w.split('.', 1)[1].split('+', 1)[-1] if '+' in w else w)]
            limb = LIMB[parts[-1]] if len(parts) == 1 else ('both' if len(parts) > 1 else 'armL')
            ms['moves'][w] = {'name': f"BT {w[3:]} ({m['motbin_move']})", 'input': w, 'startup': round(fa / 60, 3), 'active': round((la - fa + 1) / 60, 3),
                              'recovery': round(max(1, frames - la) / 60, 3), 'damage': m['damage'], 'limb': limb, 'heavy': False, 'knock': 2.2, 'soulGain': 7,
                              'anim_ref': f't7:king:{w}', 'input_slots': [w], 'move_class': 'strike',
                              't7_motbin_move': m['motbin_move'], 't7_hit_level_word': m['hitlevel'], 'reaction_t7': m['reaction'],
                              'merge_source': 't7:motbin:' + m['motbin_move'], 'filled_by': 'tools/anim/t7_bt_fill.py'}
            ms['slots'][w] = w
            ms.setdefault('hit_words', {})[w] = int(m['hitlevel'], 16)
            rep['rows_added'].append([w, m['motbin_move'], m['damage'], m['hitlevel']])
            apply_reaction(ms['moves'][w], m['reaction'], rep, w)
        else:
            key = ms['slots'].get(w, w)
            if key in ms['moves']: ms['moves'][key]['reaction_t7'] = m['reaction']; apply_reaction(ms['moves'][key], m['reaction'], rep, key)
    print(json.dumps(rep, indent=1))
    if not dry:
        with open(pack_path, 'w') as f: json.dump(pack, f, separators=(',', ':'), sort_keys=False)
        with open(msf, 'w') as f: json.dump(ms, f, indent=1, ensure_ascii=False); f.write('\n')
        with open(inv_path, 'w') as f: json.dump(inv, f, indent=1)

if __name__ == '__main__':
    main()
