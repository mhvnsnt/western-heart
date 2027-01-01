# Rin locked aura on approved combined base — 2026-12-23

Owner: "Now add the aura from earlier" (after approving rin-approved-combined).

## Locked aura (unchanged from earlier approval)
Tekken-style after-effect, NOT a baked coating: normal-expanded fresnel rim
shell + flame-noise alpha at the silhouette + 900 rising particles, black
core / violet rim, body clean underneath. `game/js/aura-shell.js` (locked
params verbatim, on/off toggle added) + `game/js/rin-aura.js`
(`attachRinAura(bodyMesh)`, pinned to approved base hash).

## Approved-base lock honoured
- Base: OWNER-APPROVED `rin-approved-combined.glb` (PR #2099)
  sha256 `7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b` — **byte-identical, GLB not modified**.
- No regression: approved v15 arms / v14 hands / v19 mouth / black gums /
  goo-deleted all untouched; aura lives only in runtime JS.
- Gate `game/tests/rin-aura-approved.test.mjs` FAILS on base-hash drift,
  goo return, arm-weight change, or locked-aura param drift.

## Proof (software render, not in-engine)
`docs/proof/rin-aura-approved-proof.png` aura ON/OFF same frame;
`docs/proof/rin-aura-approved-animated.gif` stance loop aura on.
Same shader math composited over approved-combined render frames
(`docs/render_aura.py`). Audit: body interior 155,468 px,
max on-vs-off diff 4/255 (edge rim only) — body clean.

Honest owed: in-engine capture + owner eye verdict; CI green merge.
Stacked on PR #2099 branch; merge green-only.

— Muse Cape
