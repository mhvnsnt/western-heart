# Rin + Zui Bake Lock — owner perfect 2026-12-24

Owner: "Okay perfect now all of that is stuff you need to bake into their
models so it doesn't regress right." Then: first picture (Rin zoom head)
= character select card; old card = secondary alternate, new = default.

## Answer: did Rin already have a card?
Yes — `game/assets/portraits/rin.png` (900x900, sha256 72287282…) was
wired as default via `select-screen.js` `assets/portraits/${id}.png` +
`select-cards.js` default, roster id `rin`. But it was the OLD v2 seated
model card. It is now the **secondary alternate**
(`rin-alt-old-v2.png`, byte-identical), never default again.

## Rin — new approved base (baked)
- Jaw-crack candidate promoted: sha256
  `eb17f233411b971ca8ff92cc8266bd7884dd58caa839073f79e7d491445de0cc`,
  297,668,788 B, 30 split parts in `roster/rin/source/`
  (`rin-approved-baked.glb.part00..29`, concat byte-identical verified).
- Baked in: weld-weights coincident harmonization (spread 0.9843→0),
  Laplacian smooth-weights jaw edge 0.7098→0.0984, mouth-bag inset 5mm,
  mouth/tongue colour lock exact, source tangents, 4096 PBR, seam law.
- Supersedes approved-combined `7c463ee8…` (pre-jaw-fix). Never regress.
- Manifest `roster/rin/source/rin-quality-manifest.json` v5 + hash gate.
- In-game: `rin-body` → baked parts loader (`game/js/baked-models.js` +
  `assets.js`), size gate enforced, hash in registry/manifest.
- Card default: `game/assets/portraits/rin.png` = zoom-head first
  picture, exact crop byte-identical 860x880 sha256 `b0f20e20…`,
  no resample. Alternate: `rin-alt-old-v2.png` sha256 `72287282…`.
  Wired in `select-cards.js` CARD_CONFIG.rin + RIN_CARD_LOCK.

## Zui — quality/seam/tangent bake approved
- Source had NO TANGENT (sha256 `471ebf9c…`, 31,721,680 B). Baked GLB:
  MikkTSpace UV-gradient TANGENT attribute written into the GLB
  (1,575,851 verts, 464 fallback, unit length), source topology/
  textures/weights untouched, `extras.whBakeLock` recorded.
- Baked sha256 `6925308e8576cfa96d6c0ecb1844d43f07b03813cc9033b3efa1de55ec7ae378`,
  56,935,920 B, 6 split parts in `roster/zui/source/`.
- Manifest `roster/zui/source/zui-quality-manifest.json` v3 + hash gate.
- In-game: `zui-attire1` → baked parts loader. Tangent-less source
  superseded, never go back. Default +X tangent banned (PIPELINE_LAW).

## No-regress gates
`quality-lock.js` BAKE_REGISTRY both approvedBase; `baked-models.test.mjs`
asserts registry↔manifest hash/parts/bytes + card default/alternate;
`quality-lock.test.mjs` updated. Runtime ooze/aura never baked.
Proof: `docs/proof/rin-zui-bake-lock/` audit + card default/alternate +
opening video. Software proof labelled not in-engine; in-engine capture
+ CI green merge owed. Merge green-only, stacked on #2138 via #2141.

— Muse Cape
