#!/usr/bin/env python3
"""tools/canon/strip_character_rows.py — take one character's move rows off a fighter that isn't built on them.

Owner 2026-12-14: "Zayu is supposed to go to Sakura ... And then Christy goes to Star" and "any corruptions or
misconceptions ... clear it up based off of that". Several fighters carry Xiaoyu rows from the 2026-10 T3 proxy layer
(King Tyrant = Eddy, Nightwolf = Julia, Silvertongue = Lili). This writes a base copy of the fighter's file without
the named character's rows, then runs tools/moveset-merge/rebase_moveset.py (which archives the old file byte-for-byte,
keeps the fighter's own signatures and canon, and drops dangling slots).

  python3 tools/canon/strip_character_rows.py --fighter kingtyrant --drop xiaoyu --keep eddy --display "KING TYRANT"
"""
import argparse, datetime, json, re, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser(); ap.add_argument('--fighter', required=True); ap.add_argument('--drop', required=True)
ap.add_argument('--keep', required=True); ap.add_argument('--display', required=True); ap.add_argument('--quote', action='append', default=[])
a = ap.parse_args()
p = R/f'game/assets/movesets/{a.fighter}.json'; d = json.loads(p.read_text())
mv = d['moves']; drop = re.compile(rf'(^|[:.\s]){re.escape(a.drop)}([:._\s]|$)', re.I)
def is_drop(m):
    if not isinstance(m, dict) or m.get('wh_original') or m.get('move_class') == 'signature': return False
    src = str(m.get('merge_source') or m.get('t7_source') or m.get('source') or m.get('t3_source') or '')
    return bool(drop.search(src))
base = dict(d); base['moves'] = {k: m for k, m in mv.items() if not is_drop(m)}
if base.get('t3_source') == a.drop: base['t3_source'] = a.keep
for k in ('t3_bank', 't3_bank_rows', 't3_bank_attack_rows'):
    if a.drop in str(base.get(k, '')): base.pop(k, None)
base['slots'] = {n: k for n, k in (d.get('slots') or {}).items() if k in base['moves']}
tmp = Path(tempfile.mkdtemp())/f'{a.fighter}-base.json'; tmp.write_text(json.dumps(base, ensure_ascii=False))
today = datetime.date.today().isoformat(); arch = R/f'docs/archive/movesets/{a.fighter}-pre-{a.drop}-strip-{today}.json'
cmd = [sys.executable, str(R/'tools/moveset-merge/rebase_moveset.py'), '--old', str(p), '--base', str(tmp), '--keep', a.keep,
       '--fighter', a.fighter, '--display', a.display, '--archive', str(arch), '--out', str(p)]
for q in a.quote: cmd += ['--owner-quote', q]
subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)
d = json.loads(p.read_text()); d['rebase']['date'] = today
d['rebase']['old_file_archived_as'] = str(arch.relative_to(R)); d['rebase']['base_file'] = f'{a.fighter}.json without its {a.drop} rows (tools/canon/strip_character_rows.py)'
p.write_text(json.dumps(d, indent=1, ensure_ascii=False))
print(a.fighter, 'moves', len(mv), '->', len(d['moves']), '| dropped', sum(1 for m in mv.values() if is_drop(m)), a.drop, 'rows')
