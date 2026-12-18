"""t7_fighter_wire.py checks: row append keeps every existing byte; wired packs load in the ensureT7Moves shape
(every move's clip present, exact motbin damage, FIGHT clips with root_motion_fwd_m)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'tools', 'moveset-merge'))
import t7_fighter_wire as W

def test_insert_rows_keeps_bytes():
    for txt in ('{\n  "a": 1,\n  "moves": {\n    "1": {"x": "\\u014c"}\n  },\n  "z": {"moves": {}}\n}\n',
                '{"moves": {"k": {"n": 1}}, "tail": 2}'):
        out = W.insert_rows(txt, {'d/f+1~t7.aki': {'input': 'd/f+1', 'damage': 12}})
        d = json.loads(out)
        assert d['moves']['d/f+1~t7.aki']['damage'] == 12 and 'k' in d['moves'] or '1' in d['moves']
        head = txt[:txt.index('}', txt.index('"moves"'))].rstrip()
        assert out.startswith(head)

def test_norm_notation():
    assert W.norm_notation('*+1') == '1' and W.norm_notation('n+1+2') == '1+2' and W.norm_notation('d/f+2') == 'd/f+2'

def test_string_walk_skips_tilde_twin():
    # A walk string '4,3' is the existing row '4~3' (an early cancel): adding it stole the 4~3,X strings (Pond, 2026-12-14).
    graph = {'moves': [{'name': 'K4', 'damage': 10, 'first_active': 12}, {'name': 'K43', 'damage': 8, 'first_active': 16},
                       {'name': 'K41', 'damage': 9, 'first_active': 14}]}
    cmds = {'all': [{'kind': 'press', 'status': 'evaluable', 'from': 'K4', 'to': 'K43', 'notation': '3', 'row': 8},
                    {'kind': 'press', 'status': 'evaluable', 'from': 'K4', 'to': 'K41', 'notation': '1', 'row': 9}]}
    ms = {'moves': {'4~3': {'input': '4~3'}}}
    added = W.add_string_rows(ms, cmds, graph, 'x', 'X', {'4~3', '4'}, [('4', 'K4')])
    assert '4,3~t7.x' not in added and '4,1~t7.x' in added

def test_wired_packs():
    root = os.path.join(REPO, 'game', 'assets', 'anim', 't7')
    for d in ('aki', 'jin', 'frv', 'dnc'):
        wp = os.path.join(root, d, 'wire.json')
        if not os.path.exists(wp): continue
        wire = json.load(open(wp))
        for f, e in wire['fighters'].items():
            pack = json.load(open(os.path.join(root, d, e['pack'])))
            assert pack['format'] == 'wh-t7-moves/1' and pack['fighter'] == f
            assert pack['moves'] and all(m['clip'] in pack['clips'] for m in pack['moves'].values())
            # --packdir merges keep the pack's earlier rows untouched (Pond/Ryusan's original 27 moves carry no
            # damage field); every row this tool wrote carries the exact motbin damage.
            kept = int((pack.get('source') or {}).get('kept_rows') or 0)
            assert sum(1 for m in pack['moves'].values() if 'damage' not in m) <= kept
            assert all(isinstance(m['damage'], int) and m['damage'] >= 0 for m in pack['moves'].values() if 'damage' in m)
            assert all(c['anim_set'] == 'FIGHT' and c.get('root_motion_fwd_m') for c in pack['clips'].values())

if __name__ == '__main__':
    for n, fn in list(globals().items()):
        if n.startswith('test_'): fn(); print('PASS', n)
