# Rin Original Eastern Mind Card — 2026-12-25

Owner asked for the very original first Rin character select card, taken from Eastern Mind.

## Audit (repo history, game/assets/portraits/rin.png)
- 2026-10-14 `1215827b02` first portrait at this path: 256x384, near-blank white render (sha256 a95c7bf5...), not Eastern Mind art.
- 2026-11-08 `d575ff519e` nine-souls unhide portrait: blond human model render.
- 2026-11-22 `980cf26a52` re-capture from demonio-a1 (vessel model).
- **2026-11-22 `2229b08ded` "Replace rin.png with the real Rin bitmap from D_SUMIE b036"** — the Eastern Mind Rin bitmap: 320x320, 17765 bytes, sha256 1af702280c4199f442fefa9a22ee885ab621f3d04b533287ae950383bbff3294. This is the original Eastern Mind card owner remembered.
- 2026-12-23 `78756fd9ab` clean portrait batch, then `673ea4af87` Truth v1 seated card (now V1 alternate).

## Saved
- `game/assets/portraits/rin-alt-eastern-mind-original.png` byte-identical to commit 2229b08ded version, wired as third alternate in select-cards.js (default zoom-head, V2 standing, V1 seated unchanged).
- Proof copy `docs/proof/rin-original-card/rin-alt-eastern-mind-original.png`.
- Test `game/tests/rin-card-alternates.test.mjs` asserts 3 alternates incl. Eastern Mind label.

— Muse Cape
