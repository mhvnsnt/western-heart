#!/usr/bin/env python3
"""t7_throw_pairs_export.py: ship a fighter's Tekken 7 THROW PAIRS (attempt, throw motion, receiver, escape pair) as
standalone clip files + one pair table the game reads (game/js/t7-throw-clips.js). Pull-in-first: every value comes
from already-imported data, nothing is typed per throw.

Inputs (all produced by the existing T7 import / bake tools):
  <dir>/graph.json            tools/anim/t7_graph_import.py
  <dir>/graph.reactions.json  tools/anim/t7_graph_import.py --reactions (throw motion -> ReactionList receiver ->
                              escape pair, raw damage properties)
  <dir>/graph.commands.json   tools/anim/t7_graph_commands.mjs (which input, from the neutral stance, reaches which
                              throw-class move, and under which requirement)
  --cache                     tools/anim/t7_graph_bake.py --reactions cache (one wh-anim/1 file per clip, FK-checked)
Outputs (into --out, e.g. <dir>/throws/):
  <bank>_<clip>.json          the clip, exactly as tools/anim/t7_graph_pack.py ships a graph clip (rotations/root_t
                              copied from the bake cache; loop false; anim_set FIGHT; root_motion_fwd_m from the raw
                              T7 root channel)
  pairs.json                  wh-t7-throw-pairs/1: per neutral input, the attempt(s) with their stance requirement,
                              and per situation (front/back/left/right, standing) the thrower motion, the receiver,
                              the T7 damage events and the escapes.

Damage events (TKMovesets2 editor_t7_properties): 0x821b 'Enable Scaled Damage' sets the amount; 0x821c 'Hit with
Scaled Damage (Opponent)' on the thrower motion and 0x821d '... (Self)' on the receiver deal amount * value / 100 at
that frame of that clip; a 0x821c/0x821d row with value 0 deals the remainder of the amount. A motion with no such property deals its hit-condition damage at the receiver's last frame
(recorded as 'hitcond'). Escape buttons: requirement 131/132/133 ('Pressed ONLY Left Punch' / 'Right Punch' /
'Left + Right Punch', TKMovesets2 editor_t7_requirements) or the escape cancel's own pressed buttons.
Stance requirements kept for the runtime: 72 'Character Backturned', 99 'Opponent facing Backwards'. Rows gated on
609 'Has Item' or 126 'Opponent is downed' are listed in 'skipped' (not neutral standing throws).

usage: T7_EXE=<exe> python3 tools/anim/t7_throw_pairs_export.py --dir game/assets/anim/t7/king --cache <bake cache> \
         --mothead <GRE mothead> --code kin --out game/assets/anim/t7/king/throws
"""
import argparse, hashlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

SITS = ('front', 'back', 'left', 'right')
STATE_REQ = {72: 'self_backturned', 99: 'opponent_backturned'}
SKIP_REQ = {609: 'has item', 126: 'opponent downed'}
BTN = {131: '1', 132: '2', 133: '1+2'}
AMOUNT, HIT_OPP, HIT_SELF = 0x821b, 0x821c, 0x821d


def sha(b): return hashlib.sha256(b).hexdigest()


def norm(n):
    return n[2:] if n.startswith('*+') else n


def events(clip, who):
    """[{who, frame, amount}] from the clip's raw damage properties."""
    out, amt, dealt = [], None, 0.0
    for f, pid, val in clip['damage_props']:
        if pid == AMOUNT: amt, dealt = val, 0.0
        elif pid in (HIT_OPP, HIT_SELF) and amt is not None:
            # value 0 closes the list and deals the REMAINDER of the amount (published T7 data: Argentina Backbreaker
            # 40 = 50% at f140 + rest at f142; Triple Arm Breaker 30; Rolling Death Cradle 26 + 44 = 70)
            x = round(amt * val / 100, 3) if val else round(amt - dealt, 3)
            if x <= 0: continue
            if f >= 0x8000: sys.exit('%s: damage hit on flagged frame 0x%x (not interpreted)' % (clip['name'], f))
            out.append({'who': who, 'frame': f, 'amount': x, 'prop': hex(pid)}); dealt += x
    return out


def esc_button(e):
    b = [BTN[c] for c, _ in e['req'] if c in BTN]
    if b: return b[0]
    m = e['buttons']
    return '+'.join(str(i + 1) for i in range(4) if m & (1 << i)) or None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ('--dir', '--cache', '--mothead', '--code', '--out'): ap.add_argument(k, required=True)
    ap.add_argument('--fighter', default='pantera'); ap.add_argument('--stance', default=None)
    a = ap.parse_args()
    gb = open(os.path.join(a.dir, 'graph.json'), 'rb').read(); g = json.loads(gb)
    rb = open(os.path.join(a.dir, 'graph.reactions.json'), 'rb').read(); R = json.loads(rb)
    C = json.load(open(os.path.join(a.dir, 'graph.commands.json')))
    if R['graph_sha256'] != sha(gb) or C['graph_sha256'] != sha(gb): sys.exit('graph / reactions / commands disagree')
    stance = a.stance or C['stance']
    T = {t['name']: t for t in R['throws']}
    need, inputs, skipped = set(), {}, []
    for row in C['all']:
        if row['from'] != stance or row['to'] not in T or row['status'] == 'known-false': continue
        req = g['requirements'].get(str(row['req']), [])
        conds = {c for c, _ in req}
        if conds & set(SKIP_REQ):
            skipped.append({'row': row['row'], 'input': norm(row['notation']), 'to': row['to'],
                            'why': [SKIP_REQ[c] for c in conds & set(SKIP_REQ)]}); continue
        unknown = set(row.get('unknown') or []) - set(STATE_REQ)
        if row['status'] == 'unknown' and unknown:
            skipped.append({'row': row['row'], 'input': norm(row['notation']), 'to': row['to'],
                            'why': ['unknown condition %s' % sorted(unknown)]}); continue
        t = T[row['to']]
        sits = {}
        for c in t['connects']:
            if c['situation'] not in SITS or c['situation'] in sits or len(c['receiver']) != 1: continue
            mo, rc = c['thrower_motion'], c['receiver'][0]
            ev = events(mo, 'thrower') + events(rc, 'receiver')
            if not ev and mo['hitcond_damage']:
                ev = [{'who': 'receiver', 'frame': None, 'amount': mo['hitcond_damage'], 'prop': 'hitcond'}]
            escs = []
            for e in c['escapes']:
                if len(e['thrower_escape']) != 1: continue
                escs.append({'button': esc_button(e), 'window': e['window'],
                             'escaper': {k: e['escaper_motion'][k] for k in ('id', 'name', 'key')},
                             'thrower': {k: e['thrower_escape'][0][k] for k in ('id', 'name', 'key')}})
                need.update([e['escaper_motion']['key'], e['thrower_escape'][0]['key']])
            # one entry per button (the data lists the same escape once per accepted button)
            seen, uniq = set(), []
            for e in escs:
                k = (e['button'], e['escaper']['key'])
                if k not in seen: seen.add(k); uniq.append(e)
            sits[c['situation']] = {'req': c['req'], 'window': c['window'],
                                    'motion': {k: mo[k] for k in ('id', 'name', 'key', 'anim')},
                                    'receiver': {k: rc[k] for k in ('id', 'name', 'key', 'anim')},
                                    'damage': {'total': round(sum(x['amount'] for x in ev), 3), 'events': ev},
                                    'escapes': uniq}
            need.update([mo['key'], rc['key']])
        att = {'id': t['id'], 'name': t['name'], 'key': t['key'], 'first_active': t['first_active'],
               'last_active': t['last_active']}
        need.add(t['key'])
        state = sorted({STATE_REQ[c] for c in conds if c in STATE_REQ})
        ent = {'row': row['row'], 'attempt': att, 'requires': state, 'situations': sits}
        lst = inputs.setdefault(norm(row['notation']), [])
        if not any(x['attempt']['id'] == att['id'] and x['requires'] == state for x in lst): lst.append(ent)
    os.makedirs(a.out, exist_ok=True)
    import t7_graph_pack as P
    arcs = {'rotsm': os.path.join(a.mothead, 'mask/%srotsm.arc' % a.code), 'common': os.path.join(a.mothead, 'mask/common.arc')}
    clips = {}
    for k in sorted(need):
        d = json.load(open(os.path.join(a.cache, k + '.json')))
        if not (d.get('fk_selfcheck_max_m', 1) <= 1e-5): sys.exit('%s: FK self-check %r' % (k, d.get('fk_selfcheck_max_m')))
        bank, clip = k.rsplit('_', 1)
        _, fwd = P.root_channel((k, arcs[bank], int(clip), a.cache))
        if len(fwd) != len(d['root_t']): sys.exit('%s: root channel length' % k)
        d['loop'] = False; d['anim_set'] = 'FIGHT'; d['root_motion_fwd_m'] = fwd
        p = os.path.join(a.out, k + '.json')
        if os.path.exists(p):  # already shipped (Lane 5 files): keep the bytes, verify they are the same motion
            old = json.load(open(p))
            if old['rot_xyzw'] != d['rot_xyzw'] or old['root_t'] != d['root_t']: sys.exit('%s: shipped file differs from bake' % k)
            body = open(p, 'rb').read()
        else:
            body = json.dumps(d, separators=(',', ':'), sort_keys=True).encode(); open(p, 'wb').write(body)
        clips[k] = {'frames': len(d['root_t']), 'bytes': len(body), 'sha256': sha(body),
                    'anim': d['t7_source'].get('anim'), 'moves': d['t7_source'].get('moves')}
    # frame counts onto the table
    for lst in inputs.values():
        for e in lst:
            e['attempt']['frames'] = clips[e['attempt']['key']]['frames']
            for s in e['situations'].values():
                for r in ('motion', 'receiver'): s[r]['frames'] = clips[s[r]['key']]['frames']
                for x in s['escapes']:
                    for r in ('escaper', 'thrower'): x[r]['frames'] = clips[x[r]['key']]['frames']
    out = {'format': 'wh-t7-throw-pairs/1', 'fighter': a.fighter, 'fps': 60, 'stance': stance,
           'graph_sha256': sha(gb), 'reactions_sha256': sha(rb),
           'roles': 'attacker plays attempt, then (on connect) situations[s].motion; the opponent plays '
                    'situations[s].receiver from the same frame, both in the shared pair frame (root_t x = pair '
                    'forward axis, receiver at the origin facing the thrower). On escape the escaper (the thrown '
                    'fighter) plays escapes[i].escaper and the attacker escapes[i].thrower.',
           'inputs': dict(sorted(inputs.items())), 'skipped': skipped, 'clips': clips}
    json.dump(out, open(os.path.join(a.out, 'pairs.json'), 'w'), indent=1, sort_keys=True)
    print('THROW_PAIRS inputs', len(inputs), 'entries', sum(len(v) for v in inputs.values()), 'clips', len(clips),
          'bytes', sum(c['bytes'] for c in clips.values()), 'skipped', len(skipped))


if __name__ == '__main__':
    main()
