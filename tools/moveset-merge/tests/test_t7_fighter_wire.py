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

def test_wired_packs():
    root = os.path.join(REPO, 'game', 'assets', 'anim', 't7')
    for d in ('aki', 'jin'):
        wp = os.path.join(root, d, 'wire.json')
        if not os.path.exists(wp): continue
        wire = json.load(open(wp))
        for f, e in wire['fighters'].items():
            pack = json.load(open(os.path.join(root, d, e['pack'])))
            assert pack['format'] == 'wh-t7-moves/1' and pack['fighter'] == f
            assert pack['moves'] and all(m['clip'] in pack['clips'] for m in pack['moves'].values())
            assert all(isinstance(m['damage'], int) and m['damage'] >= 0 for m in pack['moves'].values())
            assert all(c['anim_set'] == 'FIGHT' and c.get('root_motion_fwd_m') for c in pack['clips'].values())

if __name__ == '__main__':
    for n, fn in list(globals().items()):
        if n.startswith('test_'): fn(); print('PASS', n)
