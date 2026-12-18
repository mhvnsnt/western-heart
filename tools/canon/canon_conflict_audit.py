#!/usr/bin/env python3
"""tools/canon/canon_conflict_audit.py — one table of every roster fighter's base character as each record states it.

Records compared: roster-full.js `base`, CANON.md "Owner-locked" line, the fighter's moveset file (`tekken_base`,
`t3_source`, and which characters its move rows actually come from), tools/moveset-merge/bases.json overrides,
fighter.js FIGHTER_BANK, t3anims.js T7_MOVES dir. A fighter is flagged when the characters its moves come from are
not its stated base. Report only: it changes nothing.  Usage: python3 tools/canon/canon_conflict_audit.py [--md OUT]
"""
import collections, json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
ALIAS = {'eddy gordo': 'eddy', 'christie monteiro': 'christie', 'ling xiaoyu': 'xiaoyu', 'paul phoenix': 'paul',
         'king': 'king', 'armor king': 'armorking', 'jin kazama': 'jin', 'heihachi mishima': 'heihachi',
         'bryan fury': 'bryan', 'julia chang': 'julia', 'nina williams': 'nina', 'anna williams': 'anna',
         'lei wulong': 'lei', 'marshall law': 'law', 'forest law': 'forestlaw', 'gun jack': 'gunjack', 'jack-8': 'gunjack',
         'jack-7': 'gunjack', 'kuma': 'kuma', 'panda': 'kuma', 'hwoarang': 'hwoarang', 'yoshimitsu': 'yoshimitsu',
         'steve fox': 'steve', 'asuka kazama': 'asuka', 'lars alexandersson': 'lars', 'lee chaolan': 'lee',
         'miguel': 'miguel', 'sergei dragunov': 'dragunov', 'devil jin': 'jin', 'kazuya mishima': 'kazuya',
         'bob': 'bob', 'akuma': 'akuma', 'alisa bosconovitch': 'alisa', 'katarina alves': 'katarina',
         'lucky chloe': 'luckychloe', 'raven': 'raven', 'negan': 'negan', 'ganryu': 'ganryu', 'leo': 'leo',
         'shaheen': 'shaheen', 'zafina': 'zafina', 'lili': 'lili', 'feng wei': 'feng', 'bruce irvin': 'bruce'}
FAM = {'xia': 'xiaoyu', 'edd': 'eddy', 'pau': 'paul', 'hwo': 'hwoarang', 'jac': 'gunjack', 'jack-7': 'gunjack',
       'jack-8': 'gunjack', 'armorking': 'armorking', 'armor_king': 'armorking', 'demonio': 'jin', 'devil_jin': 'jin',
       'deviljin': 'jin', 'forestlaw': 'law', 'panda': 'kuma', 'bob': 'bob', 'bob_satsuma': 'bob', 'steve_fox': 'steve',
       'lin_xiaoyu': 'xiaoyu', 'lei_wulong': 'lei', 'mrx': 'akuma', 'luckychloe': 'luckychloe'}
def norm(x):
    x = (x or '').strip().lower(); x = re.sub(r'\(.*?\)', '', x).strip()
    return ALIAS.get(x, FAM.get(x, x.split()[0] if x else ''))
def fam(src):
    s = str(src).lower()
    m = re.match(r'(?:t[378]|ttt2)[:.]([a-z_\-0-9]+)', s) or re.search(r't[378]\.([a-z_\-]+)', s)
    w = m.group(1) if m else s.split(':')[0]
    w = re.split(r'[_\-:]', w)[0] if w not in FAM else w
    return FAM.get(w, w)
roster = {}
for m in re.finditer(r"\{ id: '([^']+)', name: '([^']+)'[^}]*?base: '([^']*)'", (R/'game/js/roster-full.js').read_text()):
    roster[m.group(1)] = (m.group(2), m.group(3))
canon = (R/'CANON.md').read_text()
bases = json.loads((R/'tools/moveset-merge/bases.json').read_text())['override']
fj = (R/'game/js/fighter.js').read_text(); fb = dict(re.findall(r"\b([\w-]+): '([\w]+)'", fj[fj.find('const FIGHTER_BANK'):fj.find('};', fj.find('const FIGHTER_BANK'))]))
ta = (R/'game/js/t3anims.js').read_text(); t7m = {}
for k, d in re.findall(r"\n  ([\w-]+): \{ bank: '\w+', dir: 'assets/anim/t7/([\w-]+)/'", ta[ta.find('export const T7_MOVES'):]): t7m.setdefault(k, d)
rows = []
for fid, (name, rbase) in roster.items():
    p = R/f'game/assets/movesets/{fid}.json'
    ms = json.loads(p.read_text()) if p.exists() else {}
    mv = ms.get('moves') or {}; mv = mv if isinstance(mv, dict) else dict(enumerate(mv))
    c = collections.Counter()
    for m in mv.values():
        if not isinstance(m, dict) or m.get('wh_original') or m.get('move_class') == 'signature': continue
        src = m.get('merge_source') or m.get('t7_source') or (('t3:' + m['t3_source']) if m.get('t3_source') else '') or (m.get('anim_t3') or {}).get('bank') or ''
        if isinstance(src, dict): src = src.get('dataset') or src.get('id') or json.dumps(src)
        if src: c[fam(src)] += 1
    sec = re.search(r'\n#+ [^\n]*' + re.escape(name) + r'[^\n]*\n(.*?)(?=\n#+ |\Z)', canon, re.S | re.I)
    ol = re.search(r'\*\*Owner-locked:\*\*([^\n]*)', sec.group(1)) if sec else None
    want = norm(rbase)
    top = c.most_common(4)
    tot = sum(c.values()) or 1
    off = [(k, n) for k, n in top if k != want and n / tot >= 0.15]
    rows.append(dict(id=fid, name=name, roster_base=rbase, canon_locked=(ol.group(1).strip()[:120] if ol else ''),
                     file_base=ms.get('tekken_base'), t3_source=ms.get('t3_source'), override=(bases.get(fid) or {}).get('t7'),
                     bank=fb.get(fid), t7dir=t7m.get(fid), moves=len(mv), sources=top, flag=bool(off) and want != ''))
if '--md' in sys.argv:
    out = Path(sys.argv[sys.argv.index('--md') + 1]); L = ['| fighter | roster base | CANON owner-locked | file base | moves come from | bank | T7 dir | flag |', '|---|---|---|---|---|---|---|---|']
    for r in rows: L.append(f"| {r['name']} (`{r['id']}`) | {r['roster_base']} | {r['canon_locked']} | {r['file_base']} | {', '.join(f'{k} {n}' for k,n in r['sources'])} | {r['bank']} | {r['t7dir']} | {'**CHECK**' if r['flag'] else ''} |")
    out.write_text('\n'.join(L) + '\n')
for r in rows:
    if r['flag']: print(r['id'], '|', r['roster_base'], '|', r['file_base'], '|', r['sources'], '| bank', r['bank'], '| t7', r['t7dir'], '| CANON:', r['canon_locked'][:80])
print(len(rows), 'fighters;', sum(r['flag'] for r in rows), 'flagged')
