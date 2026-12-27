# Scimitar / Shaheen check (2026-12-23)

- Roster/select: scimitar SCIMITAR Desert Blade, base Shaheen, 83-fighter roster; portrait game/assets/portraits/scimitar.png.
- Model: owner Tripo roster/scimitar/attires/attire1/source/scimitar-a1-rigged.glb (23.2 MB) via assets.js.
- Moveset: game/assets/movesets/scimitar.json 247 moves, t3_source shaheen, T7+T8 merged; in MOVESET_IDS.
- Shaheen anim held: game/assets/anim/t7/arb/ stance, moves.pack 58 moves/39 clips, graph 2099 rows, throws/contacts/chains; T7 clip-map 41 resolved/16 unmapped, T8 15 mapped/4 unmapped name-only.
- Bug: shaheen absent SOURCE_TO_BANK, no FIGHTER_BANK/own-slot -> bank null -> _bindT3 early-return -> arb layer never loaded.
- Fix: FIGHTER_BANK scimitar jin (skeleton bank T7 maps declare). Generic slots jin-bank until t7_shaheen baked; same class kinpo/waterfall/cyborgx/michiko.
- Proof docs/proof/scimitar-shaheen-20261223.png, NOT in-engine capture (repo code not run, execution-risk check).

— Muse Cape
