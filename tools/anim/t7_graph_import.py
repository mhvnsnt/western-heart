#!/usr/bin/env python3
"""t7_graph_import.py: import a Tekken 7 character's COMPLETE move graph (every move, every cancel incl. group
cancels, input sequences, requirements, aliases, hit data, animation refs) from its motbin into one runtime graph
the game interprets directly (game/js/t7graph.js). Source-driven and whole-bank: nothing is hand-picked, every source
identifier is retained (move index + name, cancel/group index, requirement index, sequence index, extradata index).

Decoding (each verified, see docs/proof/2026-11-10/t7-full-graph/README.md):
  - cancel command: low 32 bits direction mask (bits 1..9 = d/b d d/f b n f u/b u u/f, 0 = any; TKMovesets2
    Editor_t7_Commands.cpp getCommandString, Kiloutre a1b1917a), high 32 bits the button command 0xMMNNHHPP
    (TekkenMods "Input Extradata" button-command layout, documented for Tekken 8): PP = buttons PRESSED (bits 0..3 =
    1..4, bit 4 = RA), HH = buttons that must be HELD (0x02 = 1 .. 0x10 = 4), NN = buttons that must NOT be held
    (0x04 = 1 .. 0x20 = 4), MM = input mode (0x40 = at least the PP buttons, 0x20 = any one of them, 0x80 = direction
    only). Every one of King's 15,212 T7 command rows fits that layout: MM is 0x40 or 0x20 exactly when PP is set,
    0x00 otherwise (state rows), and HH / NN only appear on button-less rows (31 / 6 rows) — the T7 consistency check
    is in docs/proof/2026-11-10/t7-graph-adapter/README.md. wh-t7-graph/1 kept only PP and a 0x40 'press' bit, so its
    627 MM=0x20 rows read as HELD and its HH / NN rows lost the held / not-held test: fixed here (wh-t7-graph/2).
    0x8000 = AUTO, 0x8001 / 0x8002 = double-tap f / b (their targets are Kg_sDASHF / sDASH_00B; same values in the
    TekkenMods cancel table), other 0x8003..0x800A engine specials kept raw (meaning not proven), 0x800B = group-cancel
    ref, 0x800C = group end, 0x800D..0x8FFF = input sequence (cmd - 0x800D);
  - group cancels: 40-byte <QQQIIIHH rows (cmd, req, extradata, start, end, starting_frame, move, option);
  - input sequences: {input_window_frames, input_amount, input_idx} -> inputs {direction, button}, chronological;
  - requirements: {condition, param} rows ending at condition 881;
  - move ids >= 0x8000 are aliases: motbin header u16[148] at 0x28 (TekkenMovesetExtractor motbinExport.py T7 layout);
  - anim bank: anim_id & 0xC000 -> 0x4000 <code>rotsm.arc, 0x8000 common.arc, 0 <code>mot.bin.
Kept raw on purpose (meaning not decoded, never guessed): cancel_extradata values, cancel option, unknown
requirement conditions.

usage: python3 tools/anim/t7_graph_import.py --mothead <GRE>/teardown/tekken7-steam/tkdata/mothead --code kin \
         --out game/assets/anim/t7/king/graph.json [--coverage docs/proof/.../coverage.json] \
         [--reactions game/assets/anim/t7/king/graph.reactions.json]

Reaction-list pass (--reactions, 2026-12-04): graph.json keeps only cancels, so the throw RECEIVER (the move the
opponent plays) is not in it. T7 delivers it through the throw motion's HitCondition -> ReactionList (TekkenMods
'Reaction List'; TKMovesets2 tk_reaction; both receiver and throw motion live in the THROWER's moveset). For every
throw-class move (hit-condition damage 0x4000) this pass records each throw-hit connect cancel (requirement conditions
3..34, names from TKMovesets2 editor_t7_requirements), the throw motion it reaches, that motion's ReactionList receiver,
the receiver's escape cancels (Esc_* moves) and the escape's own ReactionList partner, plus the raw damage properties
(0x821b Enable Scaled Damage amount, 0x821c Hit (Opponent) / 0x821d Hit (Self) with their raw starting frames;
TKMovesets2 editor_t7_properties). It writes graph.reactions.json and leaves graph.json byte-identical.
Deterministic: same inputs -> byte-identical output (the source sha256s are recorded in the file)."""
import argparse, hashlib, json, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from t7_move_resolve import Motbin  # noqa: E402  (clip(): bank/clip/format of an anim_id)

AUTO, GROUP_REF, GROUP_END, SEQ0, SEQ_MAX = 0x8000, 0x800B, 0x800C, 0x800D, 0x8FFF
REQ_END = 881
PRESS = 0x40000000


def btn_fields(b):
    """0xMMNNHHPP -> (pressed mask, mode, held mask, not-held mask) in WH button bits (1 = 1, 2 = 2, 4 = 3, 8 = 4, 16 = RA)."""
    return b & 0x1F, (b >> 24) & 0xFF, ((b >> 8) & 0xFF) >> 1, ((b >> 16) & 0xFF) >> 2


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--mothead', required=True); ap.add_argument('--code', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--coverage'); ap.add_argument('--reactions')
    a = ap.parse_args()
    mb = Motbin(a.mothead, a.code)
    G = mb.G; raw = mb.js['raw']
    jpath = G + 'json/' + mb._json_name(); bpath = G + 'bin/%smot.bin' % a.code
    binb = open(bpath, 'rb').read()
    aliases = list(struct.unpack_from('<148H', binb, 0x28))
    mv, C, CE, R, HC = raw['moves'], raw['cancels'], raw['cancel_extradata'], raw['requirements'], raw['hit_conditions']
    seqs, inputs = raw['input_sequences'], raw['inputs']

    # requirements: index -> [[cond, param], ...] up to (excluding) the 881 terminator
    req_cache = {}
    def reqs(i):
        if i not in req_cache:
            out, j = [], i
            while j < len(R) and R[j]['condition'] != REQ_END:
                out.append([R[j]['condition'], R[j]['param']]); j += 1
            req_cache[i] = out
        return req_cache[i]

    def cancel_row(d, b, req, xd, ds, de, sf, mid, opt, grp):
        # [cmd, dir_mask, pressed(0..4 bits), mode(MM), seq(-1|idx), req_idx, start, end, starting_frame, to, option,
        #  extradata_value(raw), group_row(-1|idx), held mask, not-held mask, button command raw]
        seq = d - SEQ0 if SEQ0 <= d <= SEQ_MAX else -1
        pp, mode, held, nheld = btn_fields(b)
        return [d, d if d < AUTO else 0, pp, mode, seq, req, ds, de, sf, mid, opt,
                CE[xd]['value'] if 0 <= xd < len(CE) else None, grp, held, nheld, b]

    moves = []
    for i, m in enumerate(mv):
        rows, j = [], m['cancel_idx']
        while j < len(C):
            c = C[j]; d = c['direction']
            if d == GROUP_REF:
                k = c['move_id']
                while k < len(mb.groups):
                    cmd, greq, gxd, gds, gde, gsf, gmid, gopt = mb.groups[k]
                    gd = cmd & 0xFFFFFFFF
                    if gd == GROUP_END: break
                    rows.append(cancel_row(gd, cmd >> 32, greq, gxd, gds, gde, gsf, gmid, gopt, k)); k += 1
            else:
                rows.append(cancel_row(d, c['button'], c['requirements_idx'], c['extradata_idx'], c['detection_start'],
                                       c['detection_end'], c['starting_frame'], c['move_id'], c['cancel_option'], -1))
            if d == AUTO: break
            j += 1
        mm = mb.moves[i]; clip = mb.clip(mm)
        hc = HC[m['hit_condition_idx']] if 0 <= m['hit_condition_idx'] < len(HC) else None
        moves.append({'id': i, 'name': m['name'], 'anim': m['anim_name'], 'anim_id': m['anim_id'],
                      'bank': clip.get('bank'), 'clip': clip.get('clip'), 'fmt': clip.get('fmt'),
                      'len': m['anim_len'], 'first_active': m['first_active_frame'], 'last_active': m['last_active_frame'],
                      'hitlevel': m['hitlevel'], 'damage': hc['damage'] if hc else 0, 'transition': m['transition'],
                      'airborne': [m['airborne_start'], m['airborne_end']], 'cancels': rows})
    used_reqs = sorted({r[5] for m in moves for r in m['cancels']})
    graph = {'format': 'wh-t7-graph/2', 'code': a.code,
             'source': {'json': os.path.basename(jpath), 'json_sha256': sha(jpath), 'bin_sha256': sha(bpath),
                        'decoder_refs': ['TKMovesets2 a1b1917a Editor_t7_Commands.cpp (direction bits, specials)',
                                         'TekkenMods Input Extradata (button command 0xMMNNHHPP, Tekken 8 doc; T7 values consistent)',
                                         'TekkenMovesetExtractor motbinExport.py (alias table 0x28 u16[148])']},
             'cancel_fields': ['cmd', 'dir', 'buttons', 'mode', 'seq', 'req', 'start', 'end', 'starting_frame', 'to',
                               'option', 'extradata', 'group_row', 'held', 'not_held', 'button_raw'],
             'sequence_input_fields': ['dir', 'buttons', 'mode', 'held', 'not_held', 'button_raw'],
             'aliases': aliases, 'stance': aliases[1],
             'requirements': {str(i): reqs(i) for i in used_reqs},
             'sequences': [{'window': s['input_window_frames'], 'inputs': [[e['direction'], *btn_fields(e['button']),
                            e['button']] for e in inputs[s['input_idx']:s['input_idx'] + s['input_amount']]]}
                           for s in seqs],
             'moves': moves}
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w') as f: json.dump(graph, f, separators=(',', ':'), sort_keys=True)
    ncan = sum(len(m['cancels']) for m in moves)
    print('graph', a.out, 'moves', len(moves), 'cancel rows (groups inlined)', ncan, 'requirements', len(used_reqs),
          'sequences', len(seqs), 'bytes', os.path.getsize(a.out))
    if a.coverage: coverage(graph, a.coverage)
    if a.reactions: reactions(graph, raw, a.reactions)


def resolve(graph, mid):
    return graph['aliases'][mid - 0x8000] if mid >= 0x8000 and mid - 0x8000 < len(graph['aliases']) else mid


def coverage(graph, out):
    """Reachability from the stance over the whole graph, edges split by requirement class, plus clip formats."""
    conds = {}
    for k, rows in graph['requirements'].items():
        conds[k] = sorted({c for c, _ in rows})
    seen, order, q = set(), [], [graph['stance']] + [resolve(graph, 0x8000 + i) for i in range(len(graph['aliases']))]
    gated_only = set()
    free_seen = set(); fq = [graph['stance']]
    while fq:  # requirement-free reachability (every requirement on the path is 'always')
        m = fq.pop()
        if m in free_seen or m >= len(graph['moves']): continue
        free_seen.add(m)
        for r in graph['moves'][m]['cancels']:
            if not graph['requirements'].get(str(r[5])) or all(c == 0 for c, _ in graph['requirements'][str(r[5])]):
                fq.append(resolve(graph, r[9]))
        fq.append(resolve(graph, graph['moves'][m]['transition']))
    while q:
        m = q.pop()
        if m in seen or m >= len(graph['moves']): continue
        seen.add(m); order.append(m)
        for r in graph['moves'][m]['cancels']: q.append(resolve(graph, r[9]))
        q.append(resolve(graph, graph['moves'][m]['transition']))
    fmts = {}
    for m in seen: fmts[graph['moves'][m]['fmt']] = fmts.get(graph['moves'][m]['fmt'], 0) + 1
    anims = sorted({(graph['moves'][m]['bank'], graph['moves'][m]['clip']) for m in seen}, key=str)
    allc = {}
    for rows in graph['requirements'].values():
        for c, _ in rows: allc[c] = allc.get(c, 0) + 1
    modes, specials = {}, {}
    for m in graph['moves']:
        for r in m['cancels']:
            if r[0] < 0x8000: modes['0x%02x' % r[3]] = modes.get('0x%02x' % r[3], 0) + 1
            elif 0x8000 < r[0] < 0x800D: specials['0x%04x' % r[0]] = specials.get('0x%04x' % r[0], 0) + 1
    rep = {'moves_total': len(graph['moves']), 'command_modes': dict(sorted(modes.items())),
           'engine_special_rows': dict(sorted(specials.items())), 'reachable_any_requirement': len(seen),
           'reachable_requirement_free': len(free_seen), 'unreachable': len(graph['moves']) - len(seen),
           'reachable_clip_formats': fmts, 'reachable_unique_clips': len(anims),
           'requirement_conditions_used': dict(sorted(allc.items())),
           'reachable_moves': sorted(seen),
           'reachable_clips': [[b, c, f] for (b, c), f in sorted({(graph['moves'][m]['bank'], graph['moves'][m]['clip']):
                               graph['moves'][m]['fmt'] for m in seen}.items(), key=str)]}
    json.dump(rep, open(out, 'w'), indent=1, sort_keys=True)
    print('coverage', json.dumps({k: v for k, v in rep.items() if k not in ('requirement_conditions_used', 'reachable_moves', 'reachable_clips')}))


THROW_HIT = {3: 'front', 4: 'back', 5: 'left', 6: 'right', 7: 'front_crouch', 8: 'back_crouch', 9: 'left_crouch',
             10: 'right_crouch', 11: 'front_faceup', 12: 'back_faceup', 13: 'left_faceup', 14: 'right_faceup',
             15: 'front_facedown', 16: 'back_facedown', 17: 'left_facedown', 18: 'right_facedown',
             27: 'air_front_faceup', 28: 'air_back_faceup', 29: 'air_left_faceup', 30: 'air_right_faceup',
             31: 'air_front_facedown', 32: 'air_back_facedown', 33: 'air_left_facedown', 34: 'air_right_facedown'}
THROW_CLASS = 0x4000
REACTION_KEYS = ('default_moveid', 'standing_moveid', 'crouch_moveid', 'counterhit_moveid', 'crouch_counterhit_moveid',
                 'left_side_moveid', 'crouch_left_side_moveid', 'right_side_moveid', 'crouch_right_side_moveid',
                 'backturned_moveid', 'crouch_backturned_moveid', 'block_moveid', 'crouch_block_moveid')
DMG_AMOUNT, DMG_HIT_OPP, DMG_HIT_SELF = 0x821b, 0x821c, 0x821d
ESC_BTN_REQ = (131, 132, 133)  # TKMovesets2 editor_t7_requirements: Pressed ONLY Left / Right / Left + Right Punch


def reactions(graph, raw, out):
    """graph.reactions.json: thrower -> throw motion -> receiver (+ escape pair) for every throw-class move."""
    mv, HC, RX, R, EP = raw['moves'], raw['hit_conditions'], raw['reactions'], raw['requirements'], raw['extra_move_properties']
    G = graph['moves']
    placeholder = {i for i, m in enumerate(mv) if set(m['name']) <= {'_'}}  # '___________' empty reaction slot

    def hc_rows(i):
        rows = []
        while 0 <= i < len(HC):
            h = HC[i]; rx = RX[h['reactions_idx']] if 0 <= h['reactions_idx'] < len(RX) else {}
            got = {k: rx[k] for k in REACTION_KEYS if k in rx and 0 < rx[k] < len(mv) and rx[k] not in placeholder}
            req = []
            j = h['requirements_idx']
            while 0 <= j < len(R) and R[j]['condition'] != REQ_END: req.append([R[j]['condition'], R[j]['param']]); j += 1
            rows.append({'damage': h['damage'], 'req': req, 'reactions': got})
            if not req: break
            i += 1
        return rows

    def receiver_of(mid):
        ids = sorted({v for r in hc_rows(mv[mid]['hit_condition_idx']) for v in r['reactions'].values()})
        return ids

    def props(mid):
        rows, i = [], mv[mid]['extra_prop_idx']
        while 0 <= i < len(EP):
            e = EP[i]
            if not e['id'] and not e['starting_frame'] and not e['value']: break
            if e['id'] in (DMG_AMOUNT, DMG_HIT_OPP, DMG_HIT_SELF): rows.append([e['starting_frame'], e['id'], e['value']])
            i += 1
        return rows

    def clip(mid):
        m = G[mid]
        return {'id': mid, 'name': m['name'], 'anim': m['anim'], 'bank': m['bank'], 'clip': m['clip'], 'fmt': m['fmt'],
                'key': '%s_%s' % (m['bank'], m['clip']) if m['clip'] is not None else None,
                'hitcond_damage': m['damage'], 'damage_props': props(mid)}

    throws, need = [], set()
    for t in G:
        if t['damage'] != THROW_CLASS: continue
        conns = []
        for r in t['cancels']:
            req = graph['requirements'].get(str(r[5]), [])
            sit = [THROW_HIT[c] for c, _ in req if c in THROW_HIT]
            if not sit: continue
            n = resolve(graph, r[9])
            if n >= len(G): continue
            rec = receiver_of(n)
            row = {'situation': sit[0], 'req': r[5], 'window': [r[6], r[7]], 'thrower_motion': clip(n),
                   'receiver': [clip(x) for x in rec], 'escapes': []}
            need.add(n); need.update(rec)
            for y in rec:
                for c in G[y]['cancels']:
                    e = resolve(graph, c[9])
                    if e >= len(G): continue
                    ereq = graph['requirements'].get(str(c[5]))
                    if ereq is None:
                        j, ereq = c[5], []
                        while 0 <= j < len(R) and R[j]['condition'] != REQ_END: ereq.append([R[j]['condition'], R[j]['param']]); j += 1
                    # an escape is a receiver cancel into an Esc_* move, or (2026-12-04) one gated on a throw-break
                    # button requirement (131/132/133 'Pressed ONLY ...'): King's command throws break into the shared
                    # nuke30_n / nuke36_n escape (Bco_nuke_n), which the name test alone missed
                    if G[e]['name'].startswith('Esc') or any(cnd in ESC_BTN_REQ for cnd, _ in ereq):
                        partner = receiver_of(e)
                        row['escapes'].append({'from_receiver': y, 'req': ereq, 'window': [c[6], c[7]],
                                               'buttons': c[2], 'button_raw': c[15],
                                               'escaper_motion': clip(e), 'thrower_escape': [clip(x) for x in partner]})
                        need.add(e); need.update(partner)
            conns.append(row)
        throws.append({'id': t['id'], 'name': t['name'], 'anim': t['anim'], 'key': '%s_%s' % (t['bank'], t['clip']),
                       'first_active': t['first_active'], 'last_active': t['last_active'], 'connects': conns})

    # Chain throws (2026-12-04): a link is a cancel on a throw motion (or on a link motion) into another move that
    # has its OWN ReactionList receiver (raw HitCondition -> ReactionList, same test as the connects above), fired by
    # an input sequence (cmd 0x800D + seq index; TKMovesets2 / TekkenMovesetExtractor layout) or a direct button
    # press. A motion's end transition (cmd 0x8000, no requirement) into a non-alias move with its own receiver
    # (e.g. Rolling Death Cradle Kg_com07_n -> Kg_com08_n) is kept as an input-less link ('kind': 'end'), so the
    # runtime plays both parts the same way. Aliases (>= 0x8000) are the generic end states and stop the walk.
    def escapes_of(recv):
        out = []
        for y in recv:
            for c in G[y]['cancels']:
                e = resolve(graph, c[9])
                if e >= len(G): continue
                ereq = graph['requirements'].get(str(c[5]))
                if ereq is None:
                    j, ereq = c[5], []
                    while 0 <= j < len(R) and R[j]['condition'] != REQ_END: ereq.append([R[j]['condition'], R[j]['param']]); j += 1
                if G[e]['name'].startswith('Esc') or any(cnd in ESC_BTN_REQ for cnd, _ in ereq):
                    partner = receiver_of(e)
                    out.append({'from_receiver': y, 'req': ereq, 'window': [c[6], c[7]], 'buttons': c[2],
                                'button_raw': c[15], 'escaper_motion': clip(e), 'thrower_escape': [clip(x) for x in partner]})
                    need.add(e); need.update(partner)
        return out

    chains, todo, walked = [], sorted({c['thrower_motion']['id'] for t in throws for c in t['connects']}), set()
    while todo:
        n = todo.pop(0)
        if n in walked: continue
        walked.add(n)
        for r in G[n]['cancels']:
            cmd = r[0]
            if 0x800D <= cmd < 0x9000: kind = 'seq'
            elif cmd == 0x8000 and r[5] == 0 and r[9] < 0x8000: kind = 'end'
            elif cmd == 0 and r[2]: kind = 'button'
            else: continue
            to = resolve(graph, r[9])
            if to >= len(G) or to == n: continue
            if kind != 'end' and G[to]['damage'] == THROW_CLASS: continue  # a new throw attempt, not a link
            rec = receiver_of(to)
            if not rec: continue
            req = graph['requirements'].get(str(r[5]), [])
            seq = graph['sequences'][cmd - 0x800D] if kind == 'seq' and cmd - 0x800D < len(graph['sequences']) else None
            chains.append({'from': n, 'from_name': G[n]['name'], 'kind': kind, 'req': r[5], 'req_conds': req,
                           'cancel_window': [r[6], r[7]], 'cancel_frame': r[8], 'buttons': r[2],
                           'sequence': ({'index': cmd - 0x800D, **seq} if seq else None),
                           'motion': clip(to), 'receiver': [clip(x) for x in rec], 'escapes': escapes_of(rec)})
            need.add(to); need.update(rec)
            todo.append(to)
    rep = {'format': 'wh-t7-graph-reactions/1', 'graph_sha256': hashlib.sha256(json.dumps(graph, separators=(',', ':'), sort_keys=True).encode()).hexdigest(),
           'source': graph['source'],
           'semantics': {'path': 'throw motion HitCondition -> ReactionList -> receiver move (TekkenMods Reaction List; TKMovesets2 tk_reaction)',
                         'situations': 'TKMovesets2 editor_t7_requirements conditions 3..34 (Throw Hit <dir> (<posture>))',
                         'damage_props': '[starting_frame_raw, id, value]: 0x821b Enable Scaled Damage (amount), 0x821c Hit with Scaled Damage (Opponent) (percent), 0x821d Hit with Scaled Damage (Self) (percent); TKMovesets2 editor_t7_properties. starting_frame flag bits kept raw.',
                         'roles': 'thrower plays the throw-class move then thrower_motion; the opponent plays receiver; on escape the escaper plays escaper_motion and the thrower thrower_escape'},
           'throws': throws, 'chains': chains,
           'clips_to_bake': sorted({'%s_%s' % (G[m]['bank'], G[m]['clip']) for m in need if G[m]['clip'] is not None}),
           'moves_to_bake': sorted(need)}
    with open(out, 'w') as f: json.dump(rep, f, indent=1, sort_keys=True)
    print('reactions', out, 'throw-class moves', len(throws), 'connects', sum(len(t['connects']) for t in throws),
          'chain links', len(chains), 'clips', len(rep['clips_to_bake']))


if __name__ == '__main__':
    main()
