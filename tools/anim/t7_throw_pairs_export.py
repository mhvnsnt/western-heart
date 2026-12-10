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

# air_front_faceup (2026-12-09): requirement condition 27 'Throw Hit Air Front (face up)', King's Double Heel Hold
# (Kg_AirWaki_n) from d+1+3 / d+2+4 on an airborne opponent; fighter.js picks it while the receiver is off the ground
# front_crouch (2026-12-09): condition 7 'Throw Hit Front (crouching)', King's d+1+3 Knuckle Bomb / d+2+4 vs a croucher
SITS = ('front', 'back', 'left', 'right', 'front_crouch', 'air_front_faceup')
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


PRESS = {1: '1', 2: '2', 4: '3', 8: '4'}   # input-sequence / cancel button bits (TKMovesets2 layout)
DIRS = {2: 'd/b', 4: 'd', 8: 'd/f', 16: 'b', 32: '', 64: 'f', 128: 'u/b', 256: 'u', 512: 'u/f'}


def chord(b):
    return '+'.join(PRESS[k] for k in (1, 2, 4, 8) if b & k)


def seq_presses(seq):
    """input sequence -> chronological press list ('1+2', '4', 'd/f+1'); mode 128 = release step (skipped),
    0 = intermediate press, 64 = final press (TekkenMovesetExtractor / TKMovesets2 input-sequence layout)."""
    out = []
    for d, b, mode, *_ in seq['inputs']:
        if mode == 128 and not b: continue
        dt, t = DIRS.get(d, str(d)), chord(b)
        out.append((dt + '+' + t) if dt and t else (dt or t))
    return out


def esc_button(e):
    b = [BTN[c] for c, _ in e['req'] if c in BTN]
    if b: return b[0]
    m = e['buttons']
    return '+'.join(str(i + 1) for i in range(4) if m & (1 << i)) or None


def R_name(R, mid):
    for l in R.get('chains', []):
        if l['from'] == mid: return l['from_name']
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ('--dir', '--cache', '--mothead', '--code', '--out'): ap.add_argument(k, required=True)
    ap.add_argument('--fighter', default='pantera'); ap.add_argument('--stance', default=None)
    ap.add_argument('--via', action='append', default=[],
                    help="MOVE=NOTATION: also ship the throw a non-neutral move cancels into on that press (e.g. "
                         "'Kg_shoryu01=*+1+4', King's Arm Breaker from crouch dash); the input is the move's own "
                         'command from --pack (moves.pack.json input path) + the press')
    ap.add_argument('--pack', default=None, help='moves.pack.json (input path of each motbin move, for --via)')
    ap.add_argument('--hop', action='append', default=[],
                    help="MOVE: a neutral press reaches MOVE, which is not a throw but state-cancels (no input, req 0) "
                         "into a throw-class move at a fixed frame, e.g. King's Reverse Arm Slam: d/f+1+3 -> "
                         "Kg_hadoh02B, '*' at f20 -> Thrmv_B2_04 (active f12) = T7 startup 32. Ships ONE attempt clip "
                         "= MOVE frames 1..cancel_frame then the throw move's frames (both raw baked clips, root "
                         "channel continued), first/last active shifted by cancel_frame")
    ap.add_argument('--chain-roots', default='', help="comma list of throw motions whose chain links "
                    "(graph.reactions.json 'chains') ship, e.g. Kg_com01_n (Arm Breaker chain)")
    a = ap.parse_args()
    gb = open(os.path.join(a.dir, 'graph.json'), 'rb').read(); g = json.loads(gb)
    rb = open(os.path.join(a.dir, 'graph.reactions.json'), 'rb').read(); R = json.loads(rb)
    C = json.load(open(os.path.join(a.dir, 'graph.commands.json')))
    if R['graph_sha256'] != sha(gb) or C['graph_sha256'] != sha(gb): sys.exit('graph / reactions / commands disagree')
    stance = a.stance or C['stance']
    T = {t['name']: t for t in R['throws']}
    need, inputs, skipped = set(), {}, []
    via = {}
    for v in a.via:
        mvn, nt = v.split('=', 1); via.setdefault(mvn, set()).add(nt)
    pack_inputs = {}
    if via:
        PK = json.load(open(a.pack))['moves']
        for m in PK.values():
            if m.get('motbin_move') in via: pack_inputs.setdefault(m['motbin_move'], set()).add(m['input'])
    rows = []
    for row in C['all']:
        if row['from'] == stance: rows.append((row, norm(row['notation'])))
        elif row['notation'] in via.get(row['from'], ()):
            for pi in sorted(pack_inputs.get(row['from'], ())):
                # a pack input that ends on a button press (Jaguar Step '3+4') is a separate press before the throw
                # press -> ',' ('3+4,1+4'); one that ends on a direction (crouch dash 'f,n,d,D/F') takes the buttons
                # on that direction -> '+' ('f,n,d,D/F+1+4'). BT.* pack inputs (back-turned variants) are not shipped.
                if pi.startswith('BT.'): continue
                last = pi.split(',')[-1]
                rows.append((row, pi + (',' if last[-1:].isdigit() else '+') + norm(row['notation'])))
    # hop moves (--hop): the neutral row's target state-cancels into a throw-class move (graph.commands.json 'state'
    # row from the hop move, req 0, evaluable) -> treat the row as reaching that throw, via the hop
    hops = {}
    MV = {m['name']: m for m in g['moves']}
    for hn in a.hop:
        st = [r for r in C['all'] if r['from'] == hn and r['kind'] == 'state' and r['req'] == 0
              and r['status'] == 'evaluable' and r['to'] in T]
        if len(st) != 1: sys.exit('--hop %s: expected one req-0 state cancel into a throw-class move, got %r' % (hn, st))
        hm = MV[hn]
        hops[hn] = {'id': hm['id'], 'name': hn, 'key': '%s_%d' % (hm['bank'], hm['clip']), 'anim': hm['anim'],
                    'cancel_frame': st[0]['cancel_frame'], 'window': st[0]['window'], 'to': st[0]['to']}
    hop_clips = {}
    for row, notation in rows:
        hop = hops.get(row['to']) if row['from'] == stance else None
        if hop: row = dict(row, to=hop['to'], hop=hop)
        if row['to'] not in T or row['status'] == 'known-false': continue
        req = g['requirements'].get(str(row['req']), [])
        conds = {c for c, _ in req}
        if conds & set(SKIP_REQ):
            skipped.append({'row': row['row'], 'input': notation, 'to': row['to'],
                            'why': [SKIP_REQ[c] for c in conds & set(SKIP_REQ)]}); continue
        unknown = set(row.get('unknown') or []) - set(STATE_REQ)
        if row['status'] == 'unknown' and unknown:
            skipped.append({'row': row['row'], 'input': notation, 'to': row['to'],
                            'why': ['unknown condition %s' % sorted(unknown)]}); continue
        t = T[row['to']]
        sits = {}
        for c in t['connects']:
            if c['situation'] not in SITS or c['situation'] in sits or len(c['receiver']) != 1: continue
            # an air / crouch connect ships only when its requirement is that condition alone: King's Kg_AirWallF (req 2618 =
            # 27 + conditions 201 / 163, a wall air throw) needs more than "opponent airborne" -> not shipped
            if (c['situation'].startswith('air_') or c['situation'].endswith('_crouch')) and len(g['requirements'].get(str(c['req']), [])) != 1: continue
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
        if row.get('hop'):
            h = row['hop']; cf = h['cancel_frame']
            hk = 'hop_%s_f%d_%s' % (h['key'], cf, t['key'])
            hop_clips[hk] = (h['key'], cf, t['key'])
            att = dict(att, key=hk, first_active=t['first_active'] + cf, last_active=t['last_active'] + cf,
                       hop={k: h[k] for k in ('id', 'name', 'key', 'anim', 'cancel_frame', 'window')},
                       throw_move_key=t['key'])
        else:
            need.add(t['key'])
        state = sorted({STATE_REQ[c] for c in conds if c in STATE_REQ})
        ent = {'row': row['row'], 'attempt': att, 'requires': state, 'situations': sits}
        if row['from'] != stance: ent['via'] = {'from': row['from'], 'press': norm(row['notation']), 'window': row['window']}
        lst = inputs.setdefault(notation, [])
        if not any(x['attempt']['id'] == att['id'] and x['requires'] == state for x in lst): lst.append(ent)
    # chain links (graph.reactions.json 'chains', t7_graph_import.py --reactions): from each --chain-roots motion,
    # every link the motbin has, keyed by the motion it cancels. Per link: the presses in order (input sequence) or
    # the button, the parent frame window the presses must fall in, the frame the link fires, the next pair (motion +
    # receiver), its T7 damage events (same rules as a throw; NO hit-condition fallback: a link with no damage
    # property deals 0, e.g. King's rope Feint) and its escapes.
    chains = {}
    roots = [x for x in a.chain_roots.split(',') if x]
    if roots:
        by_from = {}
        for l in R.get('chains', []): by_from.setdefault(l['from'], []).append(l)
        names = {l['from_name']: l['from'] for l in R.get('chains', [])}
        todo = [names[r] for r in roots if r in names]
        missing = [r for r in roots if r not in names]
        if missing: sys.exit('chain roots with no links: %s' % missing)
        while todo:
            n = todo.pop(0)
            if str(n) in chains or n not in by_from: continue
            out = []
            for l in by_from[n]:
                if len(l['receiver']) != 1: continue
                mo, rc = l['motion'], l['receiver'][0]
                ev = events(mo, 'thrower') + events(rc, 'receiver')
                escs, seen = [], set()
                for e in l['escapes']:
                    if len(e['thrower_escape']) != 1: continue
                    b = esc_button(e)
                    if (b, e['escaper_motion']['key']) in seen: continue
                    seen.add((b, e['escaper_motion']['key']))
                    escs.append({'button': b, 'window': e['window'],
                                 'escaper': {k: e['escaper_motion'][k] for k in ('id', 'name', 'key')},
                                 'thrower': {k: e['thrower_escape'][0][k] for k in ('id', 'name', 'key')}})
                    need.update([e['escaper_motion']['key'], e['thrower_escape'][0]['key']])
                ent = {'kind': l['kind'], 'req': l['req'], 'cancel_window': l['cancel_window'],
                       'cancel_frame': l['cancel_frame'],
                       'presses': seq_presses(l['sequence']) if l['sequence'] else ([chord(l['buttons'])] if l['kind'] == 'button' else []),
                       'seq_window': l['sequence']['window'] if l['sequence'] else None,
                       'motion': {k: mo[k] for k in ('id', 'name', 'key', 'anim')},
                       'receiver': {k: rc[k] for k in ('id', 'name', 'key', 'anim')},
                       'damage': {'total': round(sum(x['amount'] for x in ev), 3), 'events': ev}, 'escapes': escs}
                need.update([mo['key'], rc['key']]); out.append(ent); todo.append(mo['id'])
            chains[str(n)] = {'from': R_name(R, n), 'links': out}
    os.makedirs(a.out, exist_ok=True)
    import t7_graph_pack as P
    arcs = {b: os.path.join(a.mothead, f.format(code=a.code)) for b, f in P.ARC.items()}  # rotsm, common + motbin-bank throws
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
    # hop attempt clips: hop move frames 1..cancel_frame (T7: the cancel executes on that frame, the throw move's
    # frame 1 is the next frame), then every frame of the throw move; root channel continues from the hop's f<cf>
    for hk, (k1, cf, k2) in sorted(hop_clips.items()):
        d1 = json.load(open(os.path.join(a.cache, k1 + '.json'))); d2 = json.load(open(os.path.join(a.cache, k2 + '.json')))
        if d1['bones'] != d2['bones']: sys.exit('%s: bone lists differ' % hk)
        if len(d1['root_t']) < cf: sys.exit('%s: hop clip shorter than cancel frame' % hk)
        f1 = P.root_channel((k1, arcs[k1.rsplit('_', 1)[0]], int(k1.rsplit('_', 1)[1]), a.cache))[1]
        f2 = P.root_channel((k2, arcs[k2.rsplit('_', 1)[0]], int(k2.rsplit('_', 1)[1]), a.cache))[1]
        base = f1[cf - 1]
        d = {k: v for k, v in d2.items() if k not in ('rot_xyzw', 'root_t', 't7_source')}
        d['rot_xyzw'] = {b: d1['rot_xyzw'][b][:cf] + d2['rot_xyzw'][b] for b in d1['bones']}
        # hips track continues from the hop's last frame (x = forward, z = lateral; y = height kept as baked)
        ox, oz = d1['root_t'][cf - 1][0] - d2['root_t'][0][0], d1['root_t'][cf - 1][2] - d2['root_t'][0][2]
        d['root_t'] = d1['root_t'][:cf] + [[round(t[0] + ox, 6), t[1], round(t[2] + oz, 6)] for t in d2['root_t']]
        d['root_motion_fwd_m'] = f1[:cf] + [round(base + x, 5) for x in f2]
        d['t7_source'] = {'hop': {'clip': k1, 'frames': [1, cf], 't7_source': d1['t7_source']},
                          'then': {'clip': k2, 't7_source': d2['t7_source']},
                          'anim': '%s>%s' % (d1['t7_source'].get('anim'), d2['t7_source'].get('anim')),
                          'moves': (d1['t7_source'].get('moves') or []) + (d2['t7_source'].get('moves') or [])}
        d['loop'] = False; d['anim_set'] = 'FIGHT'
        body = json.dumps(d, separators=(',', ':'), sort_keys=True).encode()
        p = os.path.join(a.out, hk + '.json')
        if os.path.exists(p) and open(p, 'rb').read() != body: sys.exit('%s: shipped file differs' % hk)
        open(p, 'wb').write(body)
        clips[hk] = {'frames': len(d['root_t']), 'bytes': len(body), 'sha256': sha(body), 'anim': d['t7_source']['anim'],
                     'moves': d['t7_source']['moves'], 'hop': [k1, cf, k2]}
    # frame counts onto the table
    for ch in chains.values():
        for l in ch['links']:
            for r in ('motion', 'receiver'): l[r]['frames'] = clips[l[r]['key']]['frames']
            for x in l['escapes']:
                for r in ('escaper', 'thrower'): x[r]['frames'] = clips[x[r]['key']]['frames']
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
    if chains:
        out['chains'] = dict(sorted(chains.items()))
        out['chain_roles'] = ('chains[<motion id>].links: while the attacker plays that throw motion, the presses '
                              'completed in order inside cancel_window (parent frames) queue the link; at cancel_frame '
                              'both fighters cut to the link pair (motion / receiver) in the same pair frame. kind '
                              "'end' links fire with no input when the parent clip ends. Damage = events only, no "
                              'hit-condition fallback.')
    json.dump(out, open(os.path.join(a.out, 'pairs.json'), 'w'), indent=1, sort_keys=True)
    print('THROW_PAIRS inputs', len(inputs), 'entries', sum(len(v) for v in inputs.values()), 'clips', len(clips),
          'bytes', sum(c['bytes'] for c in clips.values()), 'skipped', len(skipped))


if __name__ == '__main__':
    main()
