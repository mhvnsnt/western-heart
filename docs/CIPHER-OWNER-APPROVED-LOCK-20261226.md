# Cipher owner-approved fixed lock (2026-12-26)

Owner verdict: "Okay Cypher is looking good and fixed."

Cipher's body-fixed model and new default card in PR #2203 are therefore the
approved base. Do not regress, recapture, reweight, or replace them without
explicit owner instruction naming Cipher. The stretched mouth/head remain
exact (head-weight max diff 0.0 in `cipher-body-fix-20261226.json`); the old
card remains saved exact as alternate in PR #2195/#2193.

Locked hashes (gate: `game/tests/cipher-approved-lock.test.mjs`, registry:
`game/data/cipher-approved-lock-20261226.json`):

- Model `roster/bf-cipher/attires/attire1/model-rigged.glb`
  sha256 `a2ea5a1bdd72458095e5c8733578c35fdb26ffd4e5dcbd1e7237d135e427f074`
- Card `game/assets/portraits/bf-cipher.png`
  sha256 `702df5e40da5bd7f9f949a12f51ef4705c015ceab7af344d7d97cf8c92aba9ae`
- Old card alternate sha256
  `64cc2952dc86f3a56be495e4d49f62e58dcf717e086c9ad560549630151df239`

Proof: `docs/proof/cipher-approved-lock/cipher-approved-old-vs-new.png`
(same old-vs-new proof the owner approved). Honest limit unchanged: software
Cycles proof, not in-engine capture; dynamic-clean denominator unchanged
until in-engine proof. Approval locks this base; it does not claim in-engine.

— Muse Cape
