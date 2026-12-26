# Scimitar card correction — 2026-12-23

Owner correct: image shown was NOT Scimitar select card. It was stale `docs/qa/roster-cards/card_scimitar.png` — MODEL PENDING black silhouette (lion-like, Pantera/Demonio-looking), not Scimitar.

Actual select portrait: `game/assets/portraits/scimitar.png` (115,238 bytes on main), loaded by `game/js/preload.js` CARD_DIR=`assets/portraits`, `${id}.png`. Copper/gold armored man, spiked pauldron, right hand picture-left twisted — the hand owner flagged. Assignment in game is correct; wrong file was shown in chat / stale QA card must not be used as proof.

## Silhouette/wrong-card audit (main tree)
- `docs/qa/roster-cards/`: 26 entries, 23 `card_*.png`
- Zero-byte cards: `card_pantera.png`, `card_zui.png`, `promo_strip.png`
- Remaining 20 card_* are ~963-995KB template-size MODEL PENDING-era QA cards — treat ALL as stale, never select proof
- `game/assets/portraits/`: 196 entries, authoritative select portraits
- Fix: proof uses portraits/ only; stale QA cards flagged here, deletion/regen owed in recapture lane (not deleted blind — QA history)

Proof: `docs/proof/scimitar-cardfix-20261223/scimitar-correct-card-proof.png`

— Muse Cape
