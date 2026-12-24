# Western Heart — Bake Approved Only (2026-12-24)

Owner rule verbatim: only bake into fully approved/fixed models, not still-broken ones. Audit approved vs broken first, bake approved only, broken list fix owed.

## Denominator
- Fighters **83** (Madelyn test rig excluded)
- Approved bake candidate: **1/83** — Rin (approved combined+aura+idle; hand/industry bake PR #2119 candidate, approved base preserved, owner verdict on candidate)
- Not fully approved, bake held: **2** — Retsu, Kai (Tripo bodies wired PR #2121; transformation/ooze/retarget verdict owed)
- Broken/unresolved fix owed: **31** — zen, demonio, phantom, diablo, skull, kinpo, waterfall, burger, scimitar, dio, michiko, star, thor, slice, docfrank, charger, dorowani, chatur, pond, ryusan, tobi, megami, menajerii, kronos, deathfang, koreshi, rave, vainabel, chordz, gashadokuro, aotsuki
- Unverified not approved, bake held: **49** — model wired, GLB parse + owner eye verdict owed before any bake

## Gate
No GLB bake, missing-part addition, or candidate generation for held/broken fighters until fixed + owner-approved. Runtime ooze/aura/liquid/particles stay attachable, never baked, on all.
Full table: `game/data/bake-approved-only.json`. Test: `game/tests/bake-approved-only.test.mjs`.

— Muse Cape
