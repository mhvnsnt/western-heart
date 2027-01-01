# Verification — weapons/Inferno fielded Dec 27 2026

Deliverables: proof/weapons-inferno-field-dec27.mp4,
proof/weapons-inferno-field-dec27-panel.jpg,
game/assets/weapons/{chair,table,ladder,thumbtacks,kendo,sledgehammer,bat}.glb,
game/js/weapons-inferno-field.js, docs/WEAPONS-INFERNO-FIELDED-2026-12-27.md.

Method: in-engine capture (Playwright + THREE, real prop GLBs +
PR #2232 fire renderer + real fighter model), scripted Tekken
1+2 pickup / 1 swing-hit / 4 drop / table setup+slam / ladder
climb; log pickup-chair, weapon-hit (p2 200->192), setup-table,
table-slam, climb-ladder, heat 0->18, max flame 0.55->1.38m.
Eye-checked panel frames: fighters standing, chair held, ladder/
kendo/bat/sledgehammer fielded, Inferno fire roaring.
Unit test test/weapons-inferno-field-dec27.test.mjs PASS.

SHA-256:
b64af86cb31fd49eb64412a30ba5fe3be38f5879bc2764deb5a5abc7decaf81a  staged/proof-weapons.mp4
01ec6308dbce9970b88d304ed8730e82ba2bda79180958c631ca3381b85f74f6  staged/proof-panel.jpg
51501ca19802cf502ba22f5b8c346678f61209453c1cd0d41af4bb99f6a541fc  staged/assets/weapons/bat.glb
6c59da9dc4b4964b966c269e4de644914bf7e862e16d0b09ba237e9bb8d6b831  staged/assets/weapons/chair.glb
64e8dc544815ff0f1de539e85f9a979bc79ad857c12a1329ab4533d5dacd4918  staged/assets/weapons/kendo.glb
8ab0b64769693b57ba212610b93cd8442a1511f6464cb3c983f82f422f9708f1  staged/assets/weapons/ladder.glb
5e89d343f028665d0c293bad484d5b377aa43f7015423ad791cd461f440b2b30  staged/assets/weapons/sledgehammer.glb
ba28864176c7299ac94a233e537c03ef3ffa95eaa6376ed2784caa83fb2f7ed9  staged/assets/weapons/table.glb
c5bf454f7e0d9fda42adfaf145425dfb46149884f588e77fb99367727a62c214  staged/assets/weapons/thumbtacks.glb

— Muse Fringe
