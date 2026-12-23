# Scimitar right-hand untwist (2026-12-23)

Owner: character card perfect except his right hand (picture left)
"twisted backwards like a candy wrapper". Fix that only.

## Diagnosis
- Bind skeleton is mirrored-symmetric (Right/Left arm chains mirror);
  twist is in the posed stance roll, not bind/weights.
- Shipped portrait: right palm to camera, thumb down/lateral, wrist
  pinched. Older capture (stance-showcase) shows thumb medial = target.

## Fix
`PreviewPane.applyHandUntwist()` in `game/js/select-screen.js`:
measured per frame after mixer/aim — thumb-base/pinky-base axis rolled
about elbow->wrist axis until thumb side faces body midline, split
50/50 RightForeArm/RightHand (no wrist pinch), no-op <35deg, cap
160deg, Scimitar only. `game/js/portrait-capture.js` calls it before
capture and records `handUntwistDeg` in the manifest.

## Honest proof status
Before frames + zoom in `proof/scimitar-handfix-proof.png`.
Recapture NOT run in this lane (repo code execution-risk check);
run `node tools/portraits/capture.mjs scimitar` and verify new card
by eye + handUntwistDeg before merge. Merge green-only.

— Muse Cape
