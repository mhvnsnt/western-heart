# Western Heart — universal T8 transfer wired in runtime + visual proof — 2026-12-31
— Muse Fringe

Owner Dec 31: "A text dump doesn't count as proof" and why was the Tekken 8
universal decoded/extracted transfer skipped from full wiring.

## Skip named plain
PR #2269 landed the pipeline (`game/js/t8-universal-transfer.js`) + data,
but nothing in the game imported it. That was the skip.

## Wired now (PR #2270)
`registerMoveset` in `game/js/movesets.js` — the one door every fight/editor
moveset load passes — runs `applyUniversalTransfer` over every row of every
fighter: exact held clip stays exact; missing/broken rows borrow a labelled
GENERIC-INTERIM same-fighter donor (anim_ref donor-filled, canon/t8
placeholder preserved in `universal.canonRef`); no-donor rows stay missing
with a named reason; receiver pairing + reaction/property/crush per row;
counts on `data._universal` + `window.__WH_UNIVERSAL`.
Gate: `test/t8-universal-runtime.test.mjs`.

## Visual proof (actual game, hosted CI run 52993065960)
Ryusan / Phantom / Saku Ra vs Pantera, real inputs 1/2/3/4 + 1+3, frames in
menu-touch-shots artifact `universal-visual/` + meta.json. Eye-checked:
Ryusan textured (11/13 materials with map, patterned pants, no white glow),
kicks/throws play; Phantom and Saku Ra attacks play, Pantera hp drops.
Universal counts in-engine: Ryusan 210 exact / 116 generic / 326 total;
Pantera 761/165/926; Phantom 715/329/1044; Saku Ra 583/206/789; missing 0,
broken 0 in all four (donor-filled, exact never inflated).
Rin pairing TIMED OUT loading in CI (300s, fight never started) — named
defect, next-character load fix owed; Rin not counted in this proof.

## Honest denominator
T8 content bytes still 0/7 classes (meshes/clips/arenas/audio/joint
limits/IK/Niagara): readable owned PC copy = owner money word, nothing
bought, no piracy/credentials/AES keys. Frame/property transfer is
43 chars + generic / 6,681 moves; exact clips are held-bank only.

## Board
Roster clean 20/84 (Ryusan 21, Rin 22 candidates, re-gate/eye owed);
universal runtime wiring done, every-input proof owed; Rin CI load timeout;
fight list 0/21; weapons system 0/9; arena clean/T8 0/51; burn 782.

— Muse Fringe
