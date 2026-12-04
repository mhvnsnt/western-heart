#!/usr/bin/env python3
"""t7_chain_throw_inventory.py: list a T7 fighter's CHAIN THROWS (throw -> follow-up throw links) from the already
imported runtime graph. Read-only; wires nothing. Pull-in-first: every value comes from graph.json /
graph.props.json / graph.reactions.json / graph.commands.json (tools/anim/t7_graph_import.py, t7_graph_props.py,
t7_graph_commands.mjs).

Link = a cancel on a thrower motion (*_n) whose cmd is an input sequence (0x800D + seq index, TKMovesets2 /
TekkenMovesetExtractor layout) or a direct button cancel into another *_n motion. Sequence inputs are chronological;
mode 128 = release, 0 = intermediate press, 64 = final press. Buttons: 1=1(LP) 2=2(RP) 4=3(LK) 8=4(RK).
Damage per link: 0x821b Enable Scaled Damage x 0x821c (on *_n) / 0x821d (on *_y) percent, else the motion's
hit-condition damage (flagged 'hitcond' — NOT always dealt in T7, e.g. Throw Away Feint). Value 0 on 0x821c/0x821d deals
the remainder of the amount; damage on moves reached through the motion's end transition (e.g. Giant Swing finisher
Kg_Wgs5A -> Kg_Wgs5B) is included.
Escape per link: cancels on the receiver (*_y) gated on requirement 131/132/133 (Pressed ONLY 1 / 2 / 1+2;
TKMovesets2 editor_t7_requirements), with their frame window.
usage: t7_chain_throw_inventory.py --dir game/assets/anim/t7/king [--json out.json]
"""
import argparse, json, os

BTN = {1: '1', 2: '2', 4: '3', 8: '4'}
ESC_REQ = {131: '1', 132: '2', 133: '1+2'}
AMOUNT, HIT_OPP, HIT_SELF = 0x821b, 0x821c, 0x821d
DIRS = {2: 'd/b', 4: 'd', 8: 'd/f', 16: 'b', 32: 'n', 64: 'f', 128: 'u/b', 256: 'u', 512: 'u/f'}


def btn(b):
    return '+'.join(BTN[k] for k in (1, 2, 4, 8) if b & k)


def seq_text(s):
    out = []
    for d, b, mode, *_ in s['inputs']:
        if mode == 128 and not b: continue  # release step
        dt = DIRS.get(d, str(d)) if d != 32 else ''
        t = btn(b)
        out.append((dt + '+' + t) if dt and t else (dt or t))
    return ', '.join(out)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--json'); ap.add_argument('--md')
    a = ap.parse_args()
    G = json.load(open(os.path.join(a.dir, 'graph.json'))); g, S, R = G['moves'], G['sequences'], G['requirements']
    P = json.load(open(os.path.join(a.dir, 'graph.props.json')))['moves']
    C = json.load(open(os.path.join(a.dir, 'graph.commands.json')))
    RX = json.load(open(os.path.join(a.dir, 'graph.reactions.json')))['throws']
    rec_of = {}
    for t in RX:
        for c in t['connects']:
            rec_of.setdefault(c['thrower_motion']['id'], [x['id'] for x in c['receiver']])

    def receiver(n):
        if n in rec_of: return rec_of[n]
        nm = g[n]['name']
        if nm.endswith('_n') and n + 1 < len(g) and g[n + 1]['name'] == nm[:-2] + '_y': return [n + 1]
        return []

    def dmg(mid, who):
        """0x821b sets the amount; each 0x821c/0x821d deals amount*value/100 at its frame; value 0 deals the
        REMAINDER of the amount (checked against published T7 data: Triple Arm Breaker 30, Rolling Death Cradle 70)."""
        amt, dealt, ev = None, 0.0, []
        for _, f, pid, val in P[mid]['extra']:
            if pid == AMOUNT: amt, dealt = val, 0.0
            elif pid in (HIT_OPP, HIT_SELF) and amt is not None:
                x = round(amt * val / 100, 3) if val else round(amt - dealt, 3)
                if x > 0: ev.append({'who': who, 'move': g[mid]['name'], 'frame': f, 'amount': x}); dealt += x
        return ev

    def chain(mid):
        """the motion plus the moves it flows into through its end transition (cmd 0x8000, no requirement)."""
        out, seen = [], set()
        while 0 <= mid < len(g) and mid not in seen:
            seen.add(mid); out.append(mid)
            nxt = [c[9] for c in g[mid]['cancels'] if c[0] == 0x8000 and c[5] == 0 and c[9] < len(g)]
            if not nxt: break
            mid = nxt[0]
        return out

    def link_damage(n):
        ev = [e for m in chain(n) for e in dmg(m, 'thrower')]
        ev += [e for y in receiver(n) for m in chain(y) for e in dmg(m, 'receiver')]
        if ev: return round(sum(e['amount'] for e in ev), 3), 'props', ev
        hc = [g[m]['damage'] for m in chain(n) if 0 < g[m]['damage'] < 0x4000]
        return (hc[0] if hc else 0), 'hitcond', []

    def escapes(n):
        out = []
        for y in receiver(n):
            for c in g[y]['cancels']:
                conds = [cc for cc, _ in R.get(str(c[5]), [])]
                b = [ESC_REQ[cc] for cc in conds if cc in ESC_REQ]
                if b and c[9] < len(g):
                    out.append({'button': b[0], 'window': [c[6], c[7]], 'to': g[c[9]]['name']})
        return out

    def links(n):
        out = []
        for c in g[n]['cancels']:
            to = c[9]
            if to >= len(g) or not g[to]['name'].endswith('_n') or g[to]['name'].startswith(('Esc', 'nuke')): continue
            if 0x800D <= c[0] < 0x9000:
                s = S[c[0] - 0x800D]; inp, win = seq_text(s), s['window']
            elif c[2]:
                inp, win = btn(c[2]), None
            else:
                continue
            if any(o['to'] == to and o['input'] == inp for o in out): continue  # same link under another requirement
            out.append({'to': to, 'input': inp, 'cancel_window': [c[6], c[7]], 'cancel_frame': c[8], 'seq_window': win, 'req': c[5]})
        return out

    # roots: throw motions with links that are not themselves link targets
    targets, motions = set(), set(rec_of)
    for i, v in enumerate(g):
        if v['name'].endswith('_n'): motions.add(i)
    has = {n: links(n) for n in motions}
    for n, ls in has.items():
        for l in ls: targets.add(l['to'])
    roots = sorted(n for n, ls in has.items() if ls and n not in targets)
    # how each root is reached (attempt -> situation) and the attempt's neutral command
    cmd_by_to = {}
    for r in C['all']:
        cmd_by_to.setdefault(r['to'], set()).add(r['notation'])
    attempt_of = {}
    for t in RX:
        for c in t['connects']:
            attempt_of.setdefault(c['thrower_motion']['id'], []).append(
                {'attempt': t['name'], 'situation': c['situation'], 'commands': sorted(cmd_by_to.get(t['name'], []))[:6]})

    def walk(n, depth, seen):
        d, kind, ev = link_damage(n)
        node = {'id': n, 'name': g[n]['name'], 'anim': g[n]['anim'], 'receiver': [g[y]['name'] for y in receiver(n)],
                'damage': d, 'damage_source': kind, 'escapes': escapes(n), 'next': []}
        if depth < 8:
            for l in has.get(n, []):
                if l['to'] in seen: continue
                node['next'].append(dict(l, node=walk(l['to'], depth + 1, seen | {l['to']})))
        return node

    out = [{'root': walk(r, 0, {r}), 'reached_by': attempt_of.get(r, [])} for r in roots]

    def dealt_before(node, frame):
        """damage of node already dealt when the link cancels it at `frame` (events flagged 0x8000+ = on entry)."""
        _, _, ev = link_damage(node['id'])
        own = [e for e in ev if e['move'] in (g[node['id']]['name'], *node['receiver'])]
        if not ev: return node['damage'] if frame >= len(g) else 0
        return round(sum(e['amount'] for e in own if e['frame'] >= 0x8000 or e['frame'] <= frame), 3)

    def annotate(node, acc):
        node['path_total_if_finished'] = round(acc + node['damage'], 3)
        for l in node['next']:
            got = dealt_before(node, l['cancel_frame'])
            l['parent_damage_dealt_before_cancel'] = got
            annotate(l['node'], acc + got)
    for r in out: annotate(r['root'], 0)
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

    def pr(node, ind, acc):
        e = '; '.join('%s f%d-%d' % (x['button'], *x['window']) for x in node['escapes']) or 'none'
        print('%s%s [%s] link dmg %s (%s) | path total if it ends here %s | esc %s' % ('  ' * ind, node['name'],
              ','.join(node['receiver']), node['damage'], node['damage_source'], node['path_total_if_finished'], e))
        for l in node['next']:
            print('%s  -> %s  input window f%d-%d, cancels at f%d%s (parent dmg dealt before cancel %s)' % (
                '  ' * ind, l['input'], *l['cancel_window'], l['cancel_frame'],
                (' seq %d' % l['seq_window']) if l['seq_window'] else '', l['parent_damage_dealt_before_cancel']))
            pr(l['node'], ind + 2, acc)
    if a.md:
        L = []
        def md(node, ind, seen):
            e = ', '.join('%s (f%d-%d)' % (x['button'], *x['window']) for x in node['escapes']) or 'no break'
            L.append('%s- **%s** (receiver %s): %s dmg%s; break %s; total if the chain ends here **%s**' % (
                '  ' * ind, node['name'], ', '.join(node['receiver']) or '-', node['damage'],
                '' if node['damage_source'] == 'props' else ' (hit-condition value, see notes)', e, node['path_total_if_finished']))
            for l in node['next']:
                L.append('%s  - then `%s` (input window f%d-%d of %s, link fires f%d; %s of its damage already dealt)' % (
                    '  ' * ind, l['input'], l['cancel_window'][0], l['cancel_window'][1], node['name'], l['cancel_frame'],
                    l['parent_damage_dealt_before_cancel']))
                md(l['node'], ind + 2, seen)
        for r in out:
            how = '; '.join('%s %s via %s' % (x['situation'], x['attempt'], '/'.join(x['commands']) or '?') for x in r['reached_by']) or 'not a neutral attempt'
            L.append('\n#### %s (`%s`)\nReached by: %s\n' % (r['root']['name'], r['root']['anim'], how))
            md(r['root'], 0, set())
        open(a.md, 'w').write('\n'.join(L) + '\n')
    for r in out:
        print('=== ROOT', r['root']['name'], r['reached_by'])
        pr(r['root'], 0, 0)


if __name__ == '__main__':
    main()
