PARTIAL: Okashii bake lands on main gate-green or not at all; Megami/Okashii in-engine capture, owner eye, and the named defects below remain open after this landing. Clean stays 19/83 until dynamic re-gate + owner eye.

# Lane 1 — Megami + Okashii (Dec 26, 2026) — Muse Fringe

Owner Dec 26: get all unfinished done one by one, proof, merge gate-green
only, [skip netlify].

## Megami (on main, PR #2179, a8fbf9d767)
- Default A2 Roses & Bows + Flora GLB sha256
  4ba4165b403f57f89045bad6314d3cbf8c4bc158f1537bc31d83001605a16fec;
  alternate A1 + afro 3c20fa6a3ab78dff4b23990890caabf6d8a5b29865a4bae81211a3076fd54ae9.
  Old squashed default UNUSED_DO_NOT_USE, kept, nothing deleted.
- Proof in repo: proof/megami-soreal-default-dec25/ (default + alternate
  panels, SHA256SUMS). Hashes re-verified Dec 26 against local assembled
  copies, exact match.
- Open, named: in-engine Western Heart capture (review-stage ?fighter=megami)
  + owner eye; lash refit; tiger eyes; gauntlets oversized wing-like; afro
  grey/desaturated + white scalp-cap patch on alternate; face partly
  shadowed under Flora; Jun bank yaw180 + spine-pitch clip port from #2136
  (jun t3_neutral on main f1721655 vs #2136 2cf69287, port after in-engine
  facing check, never blind).

## Okashii (this landing, supersedes conflicting #2158)
- Baked eyes12 model sha256
  8d74225b0a9ef679c07eff98fa4e37701a6cf64a638be709faffa77000778620,
  20 meshes, 54 joints incl 30 finger joints, 19 morphs, blink_talk.
  Approved pieces untouched; rejected #2139 excluded; eyes11-and-earlier
  UNUSED_DO_NOT_USE per lock-fix-unused.
- #2158 was CONFLICTING vs main (79 behind) with game-unit-tests +
  verify-deliverables red. Root causes: stale chatur-only profile
  expectation (7 real profiles now) and two docs missing PARTIAL
  declarations. Both fixed here; stack content otherwise byte-identical
  blobs from 66d24fb8, union-merged where main moved (Megami default
  preserved in assets/attires).
- Proof in repo: proof/okashii-bake-dec24/ (full fighting/blink/talk
  video, panel, contact, BAKE-REGISTRY.json, gates 11/11).
- Open, named: in-engine select/match capture + owner eye on eyes12;
  finger channels 0/19 Feng clips (rigged/weighted, clips carry no finger
  tracks); mesh-surface self-collision/floor/opponent proof (capsule audit
  only, not claimed); rest teeth sliver + interior jagged at extreme
  closeup; Tekken 8 held 0 meshes/clips/code, nothing claimed pulled.

Signed: Muse Fringe
