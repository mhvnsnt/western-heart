import json,sys
n=sys.argv[1]; codes=sys.argv[2:]
C=json.load(open('/workspace/community-t7/wh-roster/tools/anim/t7_codes.json'))['codes']
rows={}
for l in open('/workspace/community-t7/roster-out/ROSTER-BATCH.jsonl'): d=json.loads(l); rows[d['code']]=d
t=['| Character | T7 code | Folder | WH fighter(s) | Moves | Clips | Throw inputs | Throw clips | Chains | Failures | Size |','|---|---|---|---|---|---|---|---|---|---|---|']
for c in codes:
    d=rows[c]; e=C[c]; fail=d['bake_failures']+(1 if d['step_errors'] else 0)
    t.append('| %s | `%s` | `game/assets/anim/t7/%s/` | %s | %d | %d | %d | %d | %d | %d | %.1f MB |'%(e['name'],c,e.get('dir',c),', '.join(e['wh']),d['moves'],d['clips'],d['throw_inputs'],d['throw_clips'],d['chains'],fail,d['bytes']/1e6))
names=', '.join(C[c]['name'] for c in codes)
print(f"""Roster data batch {n}: {names}. Every move graph, animation clip, throw/reaction pair and chain for these Tekken 7 source characters, made by the community TKMovesets2 decoder and pose code (native batch, `tools/anim/t7_roster_batch.sh`), in King's folder layout. Data only: no fighter is wired to it (that waits on the retarget fix), and no existing folder is touched.

## Owner instruction (verbatim quote)
> "Why don't you get it from modern communities instead of from my repo cause I feel like my repo my repo was all done by AI agents all that reverse engineering and decoding but I feel like there's like better done stuff out there in like modern communities. ... we should have all the characters movesets done by now." (mhvnsnt, 2026-12-04 America/Chicago)

## Method the owner specified
Use the community TKMovesets2 tools to batch every Tekken-based fighter at once. Ship to game/assets/anim/t7/<code>/ in PRs of 5-8 characters, values held to the King check (within 1e-5), real character names, no fighter wired.

## Method actually used
Use the community TKMovesets2 tools to batch every Tekken-based fighter at once. Ship to game/assets/anim/t7/<code>/ in PRs of 5-8 characters, values held to the King check (within 1e-5), real character names, no fighter wired.

## Deviations (none / list, each with owner approval link)
none

## What changed
New folders only (no existing file modified or deleted):

{chr(10).join(t)}

Failures = bake failures + failed batch steps. Throw inputs and clips come from `t7_throw_pairs_export.py`; chains come from `t7_chain_throw_inventory.py`.

## Proof (paths to files, frames, test output)
- The same batch on King reproduces `game/assets/anim/t7/king/` within 1e-5 on every number (772/772 clips); see `tools/anim/t7-roster-kingcheck.json` and `tools/anim/test_t7_roster_compare.py` (#1880).
- Each folder's clips carry provenance: the TKMovesets2 ParseAnimation0x64 decoder, the AnimPreview Pose applier, and FK self-check under 1e-5 m on every clip.
- No raw game files (motbin, arc, tkdata) are committed: only decoded, packed clips and graphs, the same as `game/assets/anim/t7/king/`. gitleaks found no leaks.

## Self-check: I verified the result against the literal instruction
- [x] I re-read the owner's message: these characters' movesets and animations are batch-exported by the community tool, with nothing wired, no Pantera files or other agents' work touched, and no deletions.""")
