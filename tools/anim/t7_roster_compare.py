#!/usr/bin/env python3
"""t7_roster_compare.py: check a t7_roster_batch.sh output dir against a shipped dir (king/) within a tolerance.

Standard (owner decision 2026-12-04): every number within 1e-5; the provenance labels may differ
(the batch records TKMovesets2 as decoder/applier where king/ records the Blender bake).

  python3 tools/anim/t7_roster_compare.py --shipped game/assets/anim/t7/king --batch <scratch>/king \
      [--tol 1e-5] [--report tools/anim/t7-roster-kingcheck.json]

Compared per file (JSON, recursively): same keys, same list lengths, same strings, numbers |a-b| <= tol.
graph-clips/ is compared per clip (the shard a clip lands in depends on byte sizes, so shard files and
index byte counts are not compared). Ignored keys (provenance): see PROVENANCE_KEYS.
Files only in the shipped dir must be listed in SHIPPED_ONLY_OK (older lanes the batch does not make).
Exit 0 = within standard, 1 = drift (printed + in the report). The batch output itself is never written
into the shipped dir.
"""
import argparse, glob, hashlib, json, os, sys

PROVENANCE_KEYS = {'applier', 't7_source', 'source_skeleton', 'sha256', 'bytes', 'shard'}
SHIPPED_ONLY_OK = {
    'moves.pack.json': 'Pantera pack fill (t7_pack_graph_fill.py), not part of the per-character layout',
    'throws/index.json': 'Pantera 1+3/2+4 throw lane (2026-11-20, be690342), superseded by throws/pairs.json',
    'throws/rotsm_716.json': 'same 2026-11-20 Pantera throw lane',
    'throws/rotsm_718.json': 'same 2026-11-20 Pantera throw lane',
}
SHARD_FILES = ('graph-clips/',)


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def walk(a, b, path, st, tol):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k in PROVENANCE_KEYS:
                continue
            if k not in a or k not in b:
                st['problems'].append('%s/%s only in %s' % (path, k, 'batch' if k not in a else 'shipped')); continue
            walk(a[k], b[k], path + '/' + k, st, tol)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            st['problems'].append('%s length %d vs %d' % (path, len(a), len(b))); return
        for x, y in zip(a, b):
            walk(x, y, path, st, tol)
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and not isinstance(b, bool):
        st['numbers'] += 1
        d = abs(a - b)
        if d > 0:
            st['differing'] += 1
        st['max_abs_diff'] = max(st['max_abs_diff'], d)
        if d > tol + 1e-9:
            st['problems'].append('%s |%r - %r| = %.3g > %g' % (path, a, b, d, tol))
    elif a != b:
        st['problems'].append('%s %r vs %r' % (path, str(a)[:60], str(b)[:60]))


def load_clips(d):
    clips = {}
    for f in sorted(glob.glob(os.path.join(d, 'graph-clips', 'clips.*.json'))):
        clips.update(json.load(open(f))['clips'])
    return clips


def compare(shipped, batch, tol=1e-5):
    rel = lambda root: {os.path.relpath(os.path.join(r, f), root) for r, _, fs in os.walk(root) for f in fs}
    S, B = rel(shipped), rel(batch)
    report = {'format': 'wh-t7-roster-compare/1', 'tolerance': tol, 'provenance_keys_ignored': sorted(PROVENANCE_KEYS),
              'files': {}, 'shipped_only': {}, 'batch_only': sorted(B - S), 'problems': []}
    for f in sorted(S - B):
        if f in SHIPPED_ONLY_OK:
            report['shipped_only'][f] = SHIPPED_ONLY_OK[f]
        else:
            report['problems'].append('%s missing from batch output' % f)
    def one(name, a, b, extra=None):
        st = {'numbers': 0, 'differing': 0, 'max_abs_diff': 0.0, 'problems': []}
        walk(a, b, '', st, tol)
        ent = {'numbers': st['numbers'], 'differing_numbers': st['differing'], 'max_abs_diff': st['max_abs_diff'],
               'byte_identical': False, 'problems': st['problems'][:20], 'problem_count': len(st['problems'])}
        if extra: ent.update(extra)
        report['files'][name] = ent
        report['problems'] += ['%s: %s' % (name, p) for p in st['problems'][:20]]
    sc, bc = load_clips(shipped), load_clips(batch)
    if sc or bc:
        if set(sc) != set(bc):
            report['problems'].append('graph-clips clip ids differ: only shipped %s, only batch %s'
                                      % (sorted(set(sc) - set(bc))[:10], sorted(set(bc) - set(sc))[:10]))
        one('graph-clips/* (per clip)', {k: sc[k] for k in sorted(set(sc) & set(bc))},
            {k: bc[k] for k in sorted(set(sc) & set(bc))}, {'clips': len(sc)})
    for f in sorted(S & B):
        if f.startswith(SHARD_FILES):
            continue
        a, b = os.path.join(shipped, f), os.path.join(batch, f)
        if open(a, 'rb').read() == open(b, 'rb').read():
            report['files'][f] = {'byte_identical': True}; continue
        one(f, json.load(open(a)), json.load(open(b)))
    report['shipped_sha256'] = {f: sha(os.path.join(shipped, f)) for f in sorted(S)}
    report['ok'] = not report['problems']
    return report


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--shipped', required=True); ap.add_argument('--batch', required=True)
    ap.add_argument('--tol', type=float, default=1e-5); ap.add_argument('--report')
    a = ap.parse_args()
    r = compare(a.shipped, a.batch, a.tol)
    r['shipped_dir'] = a.shipped
    if a.report:
        json.dump(r, open(a.report, 'w'), indent=1, sort_keys=True); open(a.report, 'a').write('\n')
    ident = sum(1 for v in r['files'].values() if v.get('byte_identical'))
    mx = max([v.get('max_abs_diff', 0) for v in r['files'].values()] + [0])
    print('%s: %d files compared (%d byte-identical), max |diff| %.3g (tol %g), shipped-only %d (allowed), batch-only %s, problems %d'
          % ('OK' if r['ok'] else 'DRIFT', len(r['files']), ident, mx, a.tol, len(r['shipped_only']), r['batch_only'], len(r['problems'])))
    for p in r['problems'][:30]:
        print('  ', p)
    sys.exit(0 if r['ok'] else 1)


if __name__ == '__main__':
    main()
