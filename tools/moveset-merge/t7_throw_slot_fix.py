#!/usr/bin/env python3
"""tools/moveset-merge/t7_throw_slot_fix.py: give an input back to its base's own real T7 strike, where the slot table
fires a throw that has no clip of its own.

Why (2026-11-11, seen in the game by eye): Gyou's f+2 slot fires the T8 row 'Phoenix Hook, Tiger Claw' (hit level
'h,t', a hit-throw). merge_sources ranks a T8 base row above a T7 base row ("signature > T8 base > T7 base > ..."),
so the T8 row won the slot. For a strike that order is harmless: the game plays the T7 move pack's clip through its
input fallback (t3anims.js t7MoveClip) and only the frame data comes from the T8 row. A throw never takes a strike
clip (fighter.js: "a throw keeps the throw path"), and a T8 throw has no clip. So the game showed a Tekken 3 throw
stand-in ('match': Paul's T3 throw attempt, a 3.3 m running leap) instead of Paul's f+2. Meanwhile Paul's own T7 f+2
row ('f+2~t7.paul', exact T7 frame data) has its real clip in the pack. Owner standing order: work from the top-level
sources (T7/T5), judged by eye.

Rule: a slot is re-pointed ONLY when all of these hold:
  * its row is a throw or hit-throw (isGrab / throw / move_class 'throw' / last hit level 't') from T8
    (merge_source 't8:...' / t8_source / t8_id / t8_anim_removed_*), OR a T8 row whose throw flags were
    already cleared but the slam-class knock (>= 6) from the throw is still on the row;
  * the fighter's T7 move pack (T7_MOVES in game/js/t3anims.js) maps that same input to a row of the same moveset;
  * that pack row is a strike: the pack never holds throws.
  A second --write on a file that already has a t7_throw_slot_fix block appends to it.
The slot then fires the pack row. The T8 row stays in the file under its own key; nothing is removed. Only the
file is written back in its own byte layout, so the diff is only the changed slot lines plus a 't7_throw_slot_fix'
block that records each change.

    python3 tools/moveset-merge/t7_throw_slot_fix.py                 # report every T7-pack fighter; exit 1 if any
    python3 tools/moveset-merge/t7_throw_slot_fix.py --only gyou --write

--throws (2026-12-04, Pantera grapples): point each throw input of a T7_THROW_FIGHTERS fighter (fighter.js) at a
row built from that fighter's T7 throw table (<T7 dir>/throws/pairs.json, tools/anim/t7_throw_pairs_export.py):
row '<input>~t7.throw' with the attempt's own frame data (startup = first active / 60, active = last - first + 1,
recovery = attempt frames - last active), the front throw's T7 damage, the T7 escape buttons, isGrab/throw/
unblockable and a 't7_throw' provenance block. The previous slot row stays in the file under its own key; nothing
is removed. Inputs the table has but the moveset has no slot for get a slot. --keep lists inputs whose slot is a
canon extra and must not move (owner, 2026-12-04: Honest Hold on 1+4 / P+K stays; King T7 has no throw there).

    python3 tools/moveset-merge/t7_throw_slot_fix.py --throws --only pantera [--inputs '1+3;2+4'] --write

--throws throw dirs (2026-12-30, Ryusan): a fighter's throw table does not always sit under its
T7_MOVES pack dir (Ryusan's pack is luckychloe/, her throw pairs are dnc/throws/pairs.json, the
same split game/js/t7-throw-clips.js T7_THROW_DIRS and dnc/wire.json record), so T7_THROW_DIRS
below maps fighter -> base dir for the table + row name; fighters not listed keep their pack dir.
"""
import argparse
import json
import os
import re
import sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def t7_moves_table():
    s = open(os.path.join(REPO, 'game/js/t3anims.js'), encoding='utf-8').read()
    body = re.search(r'export const T7_MOVES = \{([\s\S]*?)\n\};', s).group(1)
    return {fid: (d, pk or 'moves.pack.json') for fid, d, pk in
            re.findall(r"^\s+([a-z0-9_-]+): \{ bank: '[a-z0-9_]+', dir: '([^']+)'(?:, pack: '([^']+)')? \}", body, re.M)}


def is_t8_provenance(m):
    # T8 provenance is merge_source 't8:...' on some rows, and t8_source / t8_id /
    # t8_anim_removed_* on others (Pantera's df+3+4 Frankensteiner and uf+1+2
    # Executioner Drop have the flags but no merge_source, so they used to be missed).
    return (str(m.get('merge_source') or '').startswith('t8:')
            or bool(m.get('t8_source')) or bool(m.get('t8_id'))
            or any(k.startswith('t8_anim_removed') for k in m))


def is_t8_throw(m):
    lvl = str(m.get('hit_level') or '').split(',')[-1].strip().lower()
    grab = m.get('isGrab') or m.get('throw') or m.get('move_class') == 'throw' or lvl.startswith('t')
    return bool(grab) and is_t8_provenance(m)


def leftover_t8_throw_knock(m):
    """T8 row whose throw/isGrab flags were already cleared (so is_t8_throw is
    false) but the slam-class knock (>= 6) from the throw is still on the row.
    A T7 strike on this input then gets FLOOR_BREAK_BONUS on a cracked floor
    (Pantera b+2,4 / Olympia Slam kept knock 6.5 after the throw flags were
    cleared; King T7 is Kg_AmericaRK, a mid kick, knock 5)."""
    if is_t8_throw(m) or not is_t8_provenance(m):
        return False
    try:
        knock = float(m.get('knock') if m.get('knock') is not None else 0)
    except (TypeError, ValueError):
        knock = 0
    return knock >= 6


def should_reslot(m):
    return is_t8_throw(m) or leftover_t8_throw_knock(m)


def findings(fid, pack_path):
    msf = os.path.join(REPO, 'game/assets/movesets/%s.json' % fid)
    if not os.path.exists(msf) or not os.path.exists(pack_path):
        return None, []
    raw = open(msf, encoding='utf-8').read()
    ms = json.loads(raw)
    pack = json.load(open(pack_path, encoding='utf-8'))
    by_input = {}
    for k, v in pack['moves'].items():
        inp = v.get('input')
        cur = by_input.get(inp)
        # Prefer an explicit T7 pack row (~t7.) so the game plays the named source clip
        # (k_sjprl00_DVD) rather than the same motion under a rotsm_<id> alias.
        if not cur or ('~t7.' in k and '~t7.' not in (cur or '')):
            by_input[inp] = k
    out = []
    for n, k in (ms.get('slots') or {}).items():
        m = ms['moves'].get(k) or {}
        t7 = by_input.get(n)
        if not t7 or t7 == k or t7 not in ms['moves'] or not should_reslot(m):
            continue
        reason = 'leftover_t8_throw_knock' if leftover_t8_throw_knock(m) else 't8_throw_no_clip'
        out.append({'slot': n, 'from': k, 'from_name': m.get('name'), 'from_hit_level': m.get('hit_level'),
                    'to': t7, 'to_motbin': pack['moves'][t7].get('motbin_move'), 'to_clip': pack['moves'][t7].get('clip'),
                    'reason': reason, 'from_knock': m.get('knock')})
    return (msf, raw, ms), out


def same_format(data, raw):
    """(indent, ensure_ascii, trailing) that reproduce the file byte for byte, so a rewrite keeps its layout."""
    for ind in (2, 1, 4):
        for ea in (True, False):
            for nl in ('\n', ''):
                if json.dumps(data, indent=ind, ensure_ascii=ea) + nl == raw:
                    return ind, ea, nl
    raise SystemExit('cannot reproduce the file layout byte for byte; refusing to rewrite it')


def rewrite(msf, raw, ms, changes, note):
    """Re-point the slots and append a provenance block, written back in the file's own layout (the diff is only
    the changed slot lines and the new block)."""
    ind, ea, nl = same_format(ms, raw)
    for c in changes:
        assert ms['slots'][c['slot']] == c['from']
        ms['slots'][c['slot']] = c['to']
    block = ms.get('t7_throw_slot_fix')
    if block:
        # Second (and later) pass: keep the earlier reslotted list and append.
        seen = {(r.get('slot'), r.get('from'), r.get('to')) for r in (block.get('reslotted') or [])}
        new = [c for c in changes if (c['slot'], c['from'], c['to']) not in seen]
        block.setdefault('reslotted', []).extend(new)
        block.setdefault('passes', []).append({'date': '2026-11-27', 'why': note, 'reslotted': new})
        block['tool'] = 'tools/moveset-merge/t7_throw_slot_fix.py'
    else:
        ms['t7_throw_slot_fix'] = {'date': '2026-11-27', 'tool': 'tools/moveset-merge/t7_throw_slot_fix.py', 'why': note,
                                   'reslotted': changes}
    open(msf, 'w', encoding='utf-8').write(json.dumps(ms, indent=ind, ensure_ascii=ea) + nl)


def num(x):
    return int(x) if float(x).is_integer() else x


# fighter -> (T7 base dir under game/, row-name label); default is the T7_MOVES pack dir.
T7_THROW_DIRS = {
    'pantera': ('assets/anim/t7/king/', 'KING'),
    'ryusan': ('assets/anim/t7/dnc/', 'LUCKY CHLOE'),
    'yukihyo': ('assets/anim/t7/aki/', 'YUKIHYŌ'),
    'torch': ('assets/anim/t7/ann/', 'TORCH'),
    'scimitar': ('assets/anim/t7/arb/', 'SCIMITAR'),
    'cyborgx': ('assets/anim/t7/asa/', 'CYBORG X'),
    'kinpo': ('assets/anim/t7/ask/', 'KINPO'),
    'burger': ('assets/anim/t7/bob-graph/', 'BURGER'),
    'slice': ('assets/anim/t7/dra/', 'SLICE'),
    'kai': ('assets/anim/t7/edd/', 'KAI'),
    'kingtyrant': ('assets/anim/t7/edd/', 'KING TYRANT'),
    'star': ('assets/anim/t7/edd/', 'STAR'),
    'okashii-gyoza': ('assets/anim/t7/fen/', 'OKASHII GYOZA'),
    'pond': ('assets/anim/t7/frv/', 'POND'),
    'samura1': ('assets/anim/t7/jac/', 'SAM-UR-A1'),
    'demonio': ('assets/anim/t7/jin/', 'DEMONIO'),
    'rin': ('assets/anim/t7/jin/', 'RIN'),
    'buffalo-bill': ('assets/anim/t7/law/', 'BUFFALO BILL'),
    'rave': ('assets/anim/t7/lei/', 'RAVE'),
    'silvertongue': ('assets/anim/t7/lil/', 'SILVERTONGUE'),
    'michiko': ('assets/anim/t7/ltn/', 'MICHIKO'),
    'bruno': ('assets/anim/t7/mig/', 'BRUNO'),
    'dio': ('assets/anim/t7/mrx/', 'DIO'),
    'waterfall': ('assets/anim/t7/mut/', 'WATERFALL'),
    'awapop': ('assets/anim/t7/nin/', 'AWA POP'),
    'tou': ('assets/anim/t7/pau/', 'TOU'),
    'zui': ('assets/anim/t7/ste/', 'ZUI'),
    'mariposa-monarch': ('assets/anim/t7/zaf/', 'MARIPOSA MONARCH'),
}


def t7_throw_fighters():
    s = open(os.path.join(REPO, 'game/js/fighter.js'), encoding='utf-8').read()
    return set(re.findall(r"'([a-z0-9_-]+)'", re.search(r'export const T7_THROW_FIGHTERS = new Set\(\[([^\]]*)\]\)', s).group(1)))


def throw_findings(fid, t7dir, inputs=None, keep=()):
    msf = os.path.join(REPO, 'game/assets/movesets/%s.json' % fid)
    tab = os.path.join(REPO, 'game', t7dir, 'throws/pairs.json')
    if not os.path.exists(msf) or not os.path.exists(tab):
        return None, []
    raw = open(msf, encoding='utf-8').read(); ms = json.loads(raw)
    T = json.load(open(tab, encoding='utf-8'))
    out = []
    for inp, lst in sorted(T['inputs'].items()):
        if (inputs and inp not in inputs) or inp in keep:
            continue
        plain = [e for e in lst if not e.get('requires') and e['situations'].get('front')]
        e = plain[0] if plain else next((x for x in lst if x['situations'].get('front')), None)
        # 2026-12-09: a throw with no standing front pair but a crouching / airborne one (King's d+1+3 / d+2+4: Knuckle
        # Bomb vs a croucher, Double Heel Hold vs an airborne receiver) slots on that pair
        rep = 'front'
        if not e:
            for rep in ('front_crouch', 'air_front_faceup'):
                e = next((x for x in lst if not x.get('requires') and x['situations'].get(rep)), None)
                if e: break
        if not e:
            continue  # no front, crouching or air pair: reported, never slotted
        at, fr = e['attempt'], e['situations'][rep]
        key = inp + '~t7.throw'
        row = {'name': '%s T7 %s (%s)' % (T7_THROW_DIRS.get(fid, (None, 'T7'))[1], fr['motion']['name'], at['name']), 'input': inp,
               'startup': round(at['first_active'] / 60, 4), 'active': round((at['last_active'] - at['first_active'] + 1) / 60, 4),
               'recovery': round(max(0, at['frames'] - at['last_active']) / 60, 4),
               'damage': num(fr['damage']['total']), 'limb': 'both', 'heavy': True, 'knock': 0, 'soulGain': 13,
               'hit_level': 't', 'move_class': 'throw', 'throw': True, 'unblockable': True, 'isGrab': True,
               'throw_break': '|'.join(dict.fromkeys(x['button'] for x in fr['escapes'] if x['button'])) or 'none',
               'anim_ref': 't7throw:%s' % at['key'], 'input_slots': [inp],
               't7_throw': {'table': os.path.normpath('game/%s/throws/pairs.json' % t7dir), 'attempt': at['name'], 'attempt_key': at['key'],
                            'requires': e.get('requires') or [], 'front_motion': fr['motion']['name'],
                            'front_receiver': fr['receiver']['name'], 'front_damage': num(fr['damage']['total']),
                            'situations': sorted(e['situations'])}}
        cur = (ms.get('slots') or {}).get(inp)
        if cur == key and ms['moves'].get(key) == row:
            continue
        out.append({'slot': inp, 'from': cur, 'from_name': (ms['moves'].get(cur) or {}).get('name') if cur else None,
                    'to': key, 'row': row, 'reason': 't7_throw_pair'})
    return (msf, raw, ms), out


def throw_rewrite(msf, raw, ms, changes):
    ind, ea, nl = same_format(ms, raw)
    for c in changes:
        ms['moves'][c['to']] = c['row']
        ms.setdefault('slots', {})[c['slot']] = c['to']
    block = ms.setdefault('t7_throw_slot_fix', {})
    block.setdefault('passes', []).append({
        'date': '2026-12-30', 'reason': 't7_throw_pair',
        'why': "the throw input fires the fighter's T7 base throw: attempt clip, then the T7 throw pair (attacker "
               'throw motion + opponent ReactionList receiver), T7 damage and escapes, from throws/pairs.json',
        'reslotted': [{k: c[k] for k in ('slot', 'from', 'from_name', 'to')} for c in changes]})
    block['tool'] = 'tools/moveset-merge/t7_throw_slot_fix.py'
    open(msf, 'w', encoding='utf-8').write(json.dumps(ms, indent=ind, ensure_ascii=ea) + nl)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--only', default='')
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--throws', action='store_true'); ap.add_argument('--inputs', default='')
    ap.add_argument('--keep', default='1+4;P+K')  # ';'-separated: inputs contain commas
    a = ap.parse_args()
    only = {x for x in a.only.split(',') if x}
    if a.throws:
        inputs = {x for x in a.inputs.split(';') if x} or None
        keep = {x for x in a.keep.split(';') if x}
        tf = t7_throw_fighters(); total = 0
        for fid, (d, pk) in sorted(t7_moves_table().items()):
            if fid not in tf or (only and fid not in only):
                continue
            ctx, out = throw_findings(fid, T7_THROW_DIRS.get(fid, (d,))[0], inputs, keep)
            for c in out:
                total += 1
                print('%-10s slot %-18s %s (%s) -> %s (%s, dmg %s, break %s)' % (fid, c['slot'], c['from'], c['from_name'],
                      c['to'], c['row']['t7_throw']['attempt'], c['row']['damage'], c['row']['throw_break']))
            if out and a.write:
                throw_rewrite(*ctx, out); print('  wrote', os.path.relpath(ctx[0], REPO))
        if not a.write and total:
            sys.exit(1)
        return
    notes = {
        't8_throw_no_clip': ('a T8 throw/hit-throw held this input but has no clip (the game showed a T3 throw '
                             "stand-in); the fighter's own T7 strike on the same input has its real clip in the "
                             'T7 move pack'),
        'leftover_t8_throw_knock': ('a T8 throw row had its throw/isGrab flags cleared but kept slam-class knock '
                                    '(>= 6), so a T7 strike on this input still awarded FLOOR_BREAK_BONUS; the slot '
                                    "now fires the fighter's own T7 pack strike on the same input"),
    }
    total = 0
    for fid, (d, pk) in sorted(t7_moves_table().items()):
        if only and fid not in only:
            continue
        ctx, out = findings(fid, os.path.join(REPO, 'game', d, pk))
        for c in out:
            total += 1
            print('%-12s slot %-10s %s (%s, %s, knock=%s, %s) -> %s (%s, %s)' % (
                fid, c['slot'], c['from'], c['from_name'], c['from_hit_level'], c.get('from_knock'),
                c.get('reason'), c['to'], c['to_motbin'], c['to_clip']))
        if out and a.write:
            reasons = {c.get('reason') or 't8_throw_no_clip' for c in out}
            note = ' '.join(notes[r] for r in sorted(reasons) if r in notes)
            rewrite(*ctx, out, note)
            print('  wrote', os.path.relpath(ctx[0], REPO))
    if not a.write and total:
        sys.exit(1)


if __name__ == '__main__':
    main()
