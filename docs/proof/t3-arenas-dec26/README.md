# T3 arenas fixed-exporter proof — Dec 26 2026 — Muse Fringe

Labeled contact sheet only (`t3-arenas-contact-sheet.jpg`); labels are on
the sheet, never burned into frames. All 15 T3 arenas captured in-engine
(real `game/stage-test.html`, headless Chromium/SwiftShader, remote asset
worker + jsDelivr blocked, status overlay hidden): errorCount=0 each
(a,b,c,d,e,f,g,i,j,k,l,m,n,t,u). Eye-check: coherent upright readable
backdrops, floor edge on the fighting plane, jumbled squares gone.

Exporter: fixed `docs/arenas/t3-texture-pipeline/build_t3_atlas.py`
(VRAM 1024x512 halfwords verbatim, per-GPU-mode sampling, PSX 0x0000 ->
alpha 0, 15-bit expand `(c<<3)|(c>>2)`), re-run on held TEKKEN3.BNS:
15/15 stages, missing_clut=0, panorama OBJs byte-identical.
Broken exporter preserved as `build_t3_atlas.UNUSED_DO_NOT_USE.py`
(lock-fix-unused); arenas are NOT unused.
Hash lock: `tools/exporter-gate/exporter_registry.json`
`t3_lock_2026_12_26` (exporter + 15 atlas sha256), gate-enforced.
Builder: Y/Z flip, shell y=0, unlit PSX modulation + alphaTest 0.5,
hidePlatform, neutral floor tint.
Remainder: interim real-PBR floor (stage lighting tints it in frame);
per-stage T3 floor TIM extraction from the stage ARC is the follow-up.

— Muse Fringe
