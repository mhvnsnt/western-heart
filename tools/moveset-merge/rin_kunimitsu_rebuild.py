#!/usr/bin/env python3
"""Rin -> Kunimitsu (owner lock 2026-12-23, duplicate-split: Rin does NOT get Jin; Demonio sole Jin).
Rebuild game/assets/movesets/rin.json moves from the held T7 Kunimitsu source moveset
(game/assets/movesets/t7-kunimitsu.json, 185 frame rows) in WH row shape, keeping Rin's
WH signature/canon rows. Jin/T3/T8-Jin rows are removed, never layered. The Kunimitsu
move pack is then built by tools/moveset-merge/t7_fighter_wire.py --fighter rin --graph
--slot-free (knm graph-clips already held). — Muse Cape (lane C)"""
import json, os, re, sys
REPO = sys.argv[1] if len(sys.argv) > 1 else '.'
src = json.load(open(os.path.join(REPO, 'game/assets/movesets/t7-kunimitsu.json')))
rin_p = os.path.join(REPO, 'game/assets/movesets/rin.json')
rin = json.load(open(rin_p))

def limb(inp):
    m = re.findall(r'[1-4]', inp)
    return {'1': 'armL', '2': 'armR', '3': 'legL', '4': 'legR'}.get(m[-1], 'armR') if m else 'armR'

moves, strings, specials, slots = {}, [], [], {}
# WH signatures first (canon, kept verbatim)
for k, v in rin['moves'].items():
    if v.get('move_class') == 'signature':
        moves[k] = v
for key, r in src['moves'].items():
    inp = str(r['input']).replace(' ', '')
    dmg_raw = str(r.get('damage_raw') or r.get('damage') or 0)
    first_dmg = int(re.search(r'-?\d+', dmg_raw).group()) if re.search(r'-?\d+', dmg_raw) else 0
    # string rows: frame data is for the whole string; the last hit's damage is what a
    # bracketed step row verifies. Keep whole-string damage_raw for provenance and set
    # t7_damage_raw to the last hit so --strings resolution can verify the final step
    # only when t7_command is bracketed below.
    hits = [h for h in re.findall(r'-?\d+', dmg_raw)]
    is_string = ',' in inp and all(re.fullmatch(r'([du]/?[fb]|[dubf])?\+?[1-4](\+[1-4])*', s) for s in inp.split(','))
    throw = 'throw' in str(r.get('on_hit', '')).lower() and '+' in inp and not is_string
    row = {
        'name': r.get('name') or inp, 'input': inp, 'input_slots': [inp],
        'startup': r.get('startup') if r.get('startup') is not None else 0.25,
        'active': 0.017, 'recovery': 0.467,
        'damage': first_dmg, 'damage_raw': dmg_raw,
        'limb': limb(inp), 'heavy': first_dmg >= 20,
        'knock': 5.0 if first_dmg >= 20 else 2.2, 'soulGain': 12 if first_dmg >= 20 else 8,
        'hit_level': r.get('hit_level'), 'on_block': r.get('on_block'),
        'on_hit': r.get('on_hit'), 'on_ch': r.get('on_ch'),
        'anim_ref': r.get('anim_ref'),
        'move_class': 'throw' if throw else ('string' if is_string else 'strike'),
        't7_source': 't7-kunimitsu source moveset (WH frame table x MVL x motbin group-walk, FILL 2 2026-11-06)',
        't7_move_id': (r.get('t7') or {}).get('id'),
        't7_command': r['input'],
        't7_damage_raw': dmg_raw,
        't7_startup_frames': str(r['startup_frames']) if r.get('startup_frames') else None,
        'notes': r.get('notes'),
    }
    if is_string:
        # Full-string frame row: t7_command stays the whole string (source startup is first-hit).
        # Bracketed step rows with exact per-step data are added by t7_fighter_wire.py's string
        # walk; this row plays their clip via the runtime byString input match.
        strings.append({'input': inp, 'hits': inp.split(',')})
    if re.search(r'(qcf|qcb|hcb|hcf|SET|KAT|BT|WS|FC|SS|rage|or )', inp):
        specials.append({'input': inp, 'damage': first_dmg, 'throw': bool(throw)})
        if row['move_class'] == 'strike': row['move_class'] = 'special'
    k = f'{inp}~t7.knm'
    n = 2
    while k in moves:
        k = f'{inp}~t7.knm.{n}'; n += 1
    moves[k] = row
    if re.fullmatch(r'([du]/?[fb]|[dubf])?\+?[1-4](\+[1-4])*', inp) and inp not in slots:
        slots[inp] = k
for k, v in moves.items():
    if v.get('move_class') == 'signature' and v.get('input') in ('1+2', 'b+1'):
        slots.setdefault(v['input'], k)

out = {
    'fighter': 'rin', 'display': 'RIN', 'tekken_base': 'Kunimitsu', 't3_source': 'kunimitsu',
    'proxy': False, 'variant': 2,
    'canon_note': 'Rin = Kunimitsu kit (owner lock 2026-12-23 duplicate-split; Rin does NOT get Jin, Demonio sole Jin). '
                  'Rebuilt 2026-12-23 lane C from held t7-kunimitsu source moveset (185 rows) + WH signatures; '
                  'Jin/T3/T8-Jin rows removed. Move pack: game/assets/anim/t7/knm/moves.pack.json '
                  '(t7_fighter_wire.py --fighter rin --graph --slot-free). — Muse Cape',
    'frame_convention': 'T7 60fps -> seconds; damage = T7 raw first hit (damage_raw = full string)',
    'moves': moves, 'strings': strings, 'specials': specials, 'slots': slots,
    'canon_moves': rin.get('canon_moves', []), 'canon_wiring': rin.get('canon_wiring'),
}
json.dump(out, open(rin_p, 'w'), ensure_ascii=False, indent=1)
print(f"rin rebuilt: {len(moves)} moves ({sum(1 for v in moves.values() if v.get('move_class')=='signature')} signatures), "
      f"{len(strings)} strings, {len(specials)} specials, {len(slots)} slots")
