# Onyx attire reorder + street unused — 2026-12-26

Owner: other three are her main attires; arms-down fourth marked unused for
now, try automated clean cut to lift arms cleaner. Sheet order: top-left
attire 1, top-right attire 2, bottom-left attire 3, bottom-right attire 4.

## Order (quadrants)
- Attire 1 SPIKED (top-left base) — main, default model `bf-onyx`
- Attire 2 CORSET (top-right) — main
- Attire 3 STRAIGHTJACKET (bottom-left) — main
- Attire 4 STREET (bottom-right, arms-down walking statue) — UNUSED,
  `pending: true` hides it from the picker until owner verdict

GLBs are the exact clean-rigged files from the other-outfits lane, remapped
to the new slots (hashes in registry); street is the exact R4 cleaned GLB
(continuous arm-chain field, head tilt kept, old card exact alternate).

## Automated clean cut attempt — measured, NOT shipped
Segment-distance arm/body margin, smoothstep transition band, arm-chain-only
vs body-strip weight blend, head core exact; swept bonus/band. Best cut
guard strain p95 1.154 / tris>1.5x 597 vs source 1.114 / 463 — cut-only is
worse than source, so it was not shipped. The R4 street already in slot 4
is the cleaner arm-lift (guard tris>1.5x 7, PR #2197 lane). Street stays
unused pending owner eye verdict; no quality drop, geometry/texture exact.

Proof: `docs/proof/onyx-attire-reorder/` reorder sheet (guard, quadrant
order) + street guard. Software proof, not in-engine; dynamic-clean
unchanged 19/83, claimed 0 new.

— Muse Cape
