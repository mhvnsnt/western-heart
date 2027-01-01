"""King batch check: the native roster batch reproduces game/assets/anim/t7/king/ within 1e-5.

The batch needs the private T7 game files, so CI cannot re-run it. Instead:
  1. the comparator is tested on synthetic data (within / beyond tolerance, missing files, provenance);
  2. the committed report tools/anim/t7-roster-kingcheck.json (written by
     t7_roster_compare.py --shipped game/assets/anim/t7/king --batch <batch king output>) must say ok at
     tol <= 1e-5, and its recorded sha256 of every king/ file must equal the king/ files in this checkout,
     so the report is proven to be about today's king/ (if king/ changes, re-run the batch + compare).
Run: python3 -m unittest discover -s tools/anim -p 'test_t7_roster_compare.py' -v
"""
import hashlib, json, os, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import t7_roster_compare as C  # noqa: E402

KING = os.path.join(ROOT, 'game', 'assets', 'anim', 't7', 'king')
REPORT = os.path.join(HERE, 't7-roster-kingcheck.json')


def write(d, rel, obj):
    p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(obj, open(p, 'w'))


class Comparator(unittest.TestCase):
    def pair(self, a, b, rel='stance.json'):
        s, t = tempfile.mkdtemp(), tempfile.mkdtemp()
        write(s, rel, a); write(t, rel, b)
        return C.compare(s, t, 1e-5)

    def test_within_tolerance(self):
        r = self.pair({'root_t': [[0.1, 0.2, 0.3]]}, {'root_t': [[0.100001, 0.20001, 0.3]]})
        self.assertTrue(r['ok'], r['problems'])

    def test_beyond_tolerance(self):
        r = self.pair({'root_t': [[0.1]]}, {'root_t': [[0.10003]]})
        self.assertFalse(r['ok'])

    def test_provenance_ignored_but_names_checked(self):
        r = self.pair({'applier': {'repo': 'a'}, 'character': 'King (Tekken 7)'},
                      {'applier': {'repo': 'b'}, 'character': 'King (Tekken 7)'})
        self.assertTrue(r['ok'], r['problems'])
        r = self.pair({'character': 'King (Tekken 7)'}, {'character': 'kin (Tekken 7)'})
        self.assertFalse(r['ok'])

    def test_missing_file_and_length(self):
        s, t = tempfile.mkdtemp(), tempfile.mkdtemp()
        write(s, 'graph.json', {}); write(s, 'stance.json', {'a': [1, 2]}); write(t, 'stance.json', {'a': [1]})
        r = C.compare(s, t, 1e-5)
        self.assertFalse(r['ok'])
        self.assertTrue(any('graph.json missing' in p for p in r['problems']))

    def test_clips_compared_per_clip_not_per_shard(self):
        s, t = tempfile.mkdtemp(), tempfile.mkdtemp()
        write(s, 'graph-clips/clips.00.json', {'clips': {'a': {'v': [1.0]}, 'b': {'v': [2.0]}}})
        write(t, 'graph-clips/clips.00.json', {'clips': {'a': {'v': [1.0]}}})
        write(t, 'graph-clips/clips.01.json', {'clips': {'b': {'v': [2.000004]}}})
        self.assertTrue(C.compare(s, t, 1e-5)['ok'])


class KingReport(unittest.TestCase):
    def test_report_ok_and_about_this_king(self):
        r = json.load(open(REPORT))
        self.assertTrue(r['ok'], r['problems'][:5])
        self.assertLessEqual(r['tolerance'], 1e-5)
        self.assertEqual(r['problems'], [])
        clips = r['files']['graph-clips/* (per clip)']
        self.assertGreater(clips['clips'], 700)
        self.assertLessEqual(max(v.get('max_abs_diff', 0) for v in r['files'].values()), 1e-5 + 1e-9)
        if not os.path.isdir(KING):
            self.skipTest('king/ not in this checkout')
        here = {os.path.relpath(os.path.join(a, f), KING) for a, _, fs in os.walk(KING) for f in fs}
        self.assertEqual(sorted(here), sorted(r['shipped_sha256']), 'king/ file list changed: re-run the batch + compare')
        for f, h in r['shipped_sha256'].items():
            self.assertEqual(hashlib.sha256(open(os.path.join(KING, f), 'rb').read()).hexdigest(), h,
                             '%s changed since the check: re-run t7_roster_batch.sh --codes kin + t7_roster_compare.py' % f)


if __name__ == '__main__':
    unittest.main()
