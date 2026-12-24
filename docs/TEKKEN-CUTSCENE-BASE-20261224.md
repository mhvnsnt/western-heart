# Tekken cutscene base — Rin vs Zui (2026-12-24)

Owner: both facing screen with no camera is wrong. Tekken story scenes:
characters face each other, camera angles, animations, whole interacting
scene, realtime in-engine rendering, seamless into fight. Pull the full
Tekken base, put WH story/characters on top, alter from there.

## Method (commercial/retail grammar, clean-room)
Tekken 8 story (The Dark Awakens): realtime cinematics weaving fights
together, mid-cutscene QTEs affecting round start, camera snapping to
punchy angles during banter, seamless cutscene<->gameplay transitions,
60fps UE5 no Nanite/Lumen. Grammar wired in
`game/js/tekken-cutscene-base.js`: establishing profile two-shot dolly,
over-the-shoulder both ways, close-ups, low angle crane, orbit, ease into
fight framing; dialogue exchange, QTE window, ROUND 1/FIGHT control handoff.
Facing law: p1 +X toward p2, p2 -X toward p1 — never both to screen.

## Held denominator (exact, audited #2131)
- T8 frame data 43/43 chars; T8 cutscene clip bytes 0; T8 pre-fight clip
  bytes 0; T8 meshes/arenas 0 (Xbox encrypted, no readable PC install).
- Held and used: T7 Steve boyt_kamae stance 94f (Zui), Kunimitsu stance +
  creepy_smile mouth/head idle in locked Rin GLB, actual Rin/Zui models.
- No proprietary Tekken cutscene animation claimed or faked. Actual T8
  bytes owed: readable PC install/community export route in #2131.

## Proof
`docs/proof/tekken-cutscene-base/rin-zui-cutscene-base.mp4` + posters:
true perspective camera over skinned actual GLB geometry, shot list above.
Software point-splat render, NOT in-engine; in-engine capture owed.
Test `game/tests/tekken-cutscene-base.test.mjs` PASS (facing, shot grammar,
camera moves >=5 beats, dialogue/QTE/handoff, honest denominator).

— Muse Cape
