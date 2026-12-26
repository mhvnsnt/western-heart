# Okashii Gyoza clean render, no text (owner Dec 24, 2026 00:25 CST)

PARTIAL: clean-render proof landed in the Okashii stack; in-engine select/match capture and owner eye on the baked eyes12 default remain open (named in docs/LANE1-MEGAMI-OKASHII-DEC26.md).

Owner: the Gyoza video has little holes, looks made of molecules; make him
clean like the source/image (bald bearded heavyset monk, third eye, patterned
sash, blue dragon/cloud pants, wraps), resend video with NO words/text on
screen, moving + attacks animations.

## Exact root cause: the proof render, not the model
The PR #2110 proof video was a **point-splat render**: every 2nd vertex drawn
as a 3x3 dot cloud, with BEFORE/AFTER text burned in. That dot cloud is the
"molecules / little holes" the owner saw. The panel used flat per-face colour
sampled at each triangle's centroid from a 1024px downscale of the texture,
which speckled the dragon pants and sash into shards.

The model itself (PR #2092 correct Tripo monk, PR #2110 waist/arm fix,
53 joints, Feng Wei t7_fen bank) audited exact this lane:
- 158,666 verts / 285,002 tris, sha256 `1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec`
- Welded by position: **boundary edges 0, non-manifold edges 0** (closed
  manifold; the 31,966 index-boundary edges are UV-seam duplicate verts,
  31,962 coincident verts, weight-synced in PR #2110)
- Seam crack opening in posed Feng frames: max 0.0 mm sampled
- Degenerate tris 0; 6 zero-area sliver tris from the PR #2110 hole fill
  (collinear, invisible, kept so the welded surface stays closed);
  13 isolated verts (not referenced by any tri, invisible)
- UV 0..1, weights sum 1.0, base-colour map 4096x4096 eye-checked: bald
  bearded face, third eye, white patterned sash, blue dragon/cloud pants,
  black/white wraps. No substitute model, no texture change needed.

## Fix: solid render, no text
New solid rasterizer (proof tooling, `proof/okashii-clean-dec24/`):
per-pixel perspective-correct UV interpolation, bilinear sampling of the full
4096 base-colour map, smooth-normal lighting, z-buffer, 2x supersampling,
contact shadow, arena backdrop. **No words/text anywhere in video or panel.**
Same model bytes as PR #2110 head, same 53 joints, same Feng bank; skinning
is the game clip data (t3_*.json) applied to the shipped weights.

Video: 1280x720, 30 fps, 251 frames: Feng neutral stance,
walk forward, dash, sidestep, light, medium, heavy attacks, back to stance,
camera following root motion, 5-frame blends between clips.
- `proof/okashii-clean-dec24/proof.mp4` sha256 `cf2f49f57568c9fc8878d55d516d4d22e88391389e9e941358cbf4fc07e5ffc2`
- `proof/okashii-clean-dec24/panel.png` sha256 `98a0a3899c9047cbad743a3c55db3f11f3f51a424c887de53421f9e4d61bd1cd` (front/side/back
  stance, light, heavy, walk, face/third-eye, waist/sash, arm/wraps closeups)
- `proof/okashii-clean-dec24/audit.json` exact counts above

Eye-check: solid surface everywhere, no holes, no speckle; third eye, beard,
patterned sash, dragon/cloud pants and wraps read clean in motion and in
closeups. Roster/clean counts unchanged pending owner eye.

## Honest limits
Backdrop is a rendered arena-style stage for the proof, not an in-engine
capture; in-engine gate still owed from PR #2110 (fresh checkout
execution-risk block, owner fresh yes needed to process that checkout).
Model bytes unchanged in this lane, so nothing in game changes until
#2092/#2110 merge.

— Muse Fringe
