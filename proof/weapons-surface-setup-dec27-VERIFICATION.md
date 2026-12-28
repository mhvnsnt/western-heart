# Weapons surface/setup proof verification — 2026-12-27

PARTIAL: in-engine proof + test pass; owner eye + device owed.

- Video: `proof/weapons-surface-setup-dec27.mp4` (1280x720, 14 s,
  stepped headless Chromium/SwiftShader, real prop GLBs + fighter
  model, real-dimension ring: mat 7.28 m @ y0.012, apron 8.7 m
  @ y0.006, posts/ropes ±3.95 m).
- Sequence: pull table from under ring at apron edge → pickup/carry
  → set up in ring (leg bones unfold, feet on mat) → slam through
  → pull ladder out → carry → stand up → climb rung by rung →
  ladder dive.
- Logged rendered underside: chair/kendo/bat ground@apron y=0.006,
  table setup@mat y=0.012, broken@mat y=0.012, ladder setup@mat
  y=0.012. No floating vertical table, no phasing through ring.
- Test: `test/weapons-inferno-field-dec27.test.mjs` PASS locally
  (availability modes, surface sensing, anti-spam interrupt,
  retrieve/carry/setup/slam, corner lean, ladder climb/dive,
  cage bring-in, rope stop, Inferno flame).
- Eye-checked panel frames: carry, table setup with legs, ladder
  standing, climb/dive. Labels in this doc only, none burned in.

— Muse Fringe

- Panel file: `proof/weapons-surface-setup-dec27-panel.jpg`
- Video file: `proof/weapons-surface-setup-dec27.mp4`
- Panel SHA-256: `34f59b2150e6fe8074ea8f5891cfe87e3e31128e37c14728926a75bad0beade5`
- Video SHA-256: `eb5054c4d50cdb6cc2c920224acc8a2e4349c0c1294ecaa0978a96fafd7014f2`
