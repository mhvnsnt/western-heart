# Okashii Gyoza face/head twist fix (owner Dec 24, 2026 02:04 CST)

Owner on the fingers video: face/head getting twisted/deformed from the
source fix. (Blink + talk mouth aperture / GNM blink is a separate lane.)

## Diagnosis (measured, not guessed)
- Bind pose identity, inverse-bind matrices exact, Neck pivot y=1.46,
  Head pivot y=1.54: joint orientation / bind pose were NOT the cause.
- Cause: shoulder/chest weight leakage into skull and jaw from the
  original weight transfer. Skull left half mean LeftShoulder 12.2%
  (max 52%), right half RightShoulder 8.6%; jaw band LeftShoulder
  15-16% vs RightShoulder 4.3% (asymmetric); face-front Chest 8.2%;
  crown (y>=1.55) only 93.5% Head with 6.5% shoulders.
- Feng Wei clips rotate shoulders 15-43 deg, Neck ~22 deg, Head ~33 deg
  (stance head-turn is legitimate Feng), so leaked verts shear the
  face/jaw/beard asymmetrically. Visible in proof panel column 1.

## Fix (source-exact, minimal)
- Reweight only the head/neck column (Head+Neck weight >= 0.10),
  height-faded so trapezius/shoulder blend below the jaw is kept:
  skull y>=1.55 rigid Head 100%; Head share smoothstep 1.42-1.54 on
  z-adjusted height (jaw/beard follow Head, back of neck follows Neck);
  Chest faded out above neck base; shoulder leakage stripped above
  the jaw; 3 Laplacian smoothing iterations; coincident (UV-seam)
  verts weight-synced so no cracks.
- Geometry, textures, UV, skeleton, clips, wiring byte-identical.
  Only JOINTS_0 / WEIGHTS_0 accessors patched in place; model stays
  24,807,100 bytes. Waist/arm/finger weights untouched (mass deltas
  only Head +1699 / Neck -316 / Chest -81 / LShoulder -897 /
  RShoulder -405 vert-equivalents).
- Model sha256 before `1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec`
  after `e4f2459f15da839d7c32b2eceff5ae2a7169ac3eb5e1609c13b803f9f39ffc77`. LOCK.json updated (hash + weight masses + headfix
  record); gate `tools/gate_okashii_lock.py` reads the hash from LOCK.

## Measured result (edge-stretch p95 log-dev, mean of 7 Feng clips)
| region | before | after |
|---|---|---|
| head | 0.319 | 0.290 |
| face | 0.300 | 0.219 |
| neck central | 0.350 | 0.381 |
| trapezius | 0.408 | 0.516 |
| waist | 0.596 | 0.596 (identical) |
| left arm | 0.417 | 0.417 (identical) |

Leakage after: crown y>=1.55 Head 100%, shoulders 0%. y>=1.50 Head
90.6%, LeftShoulder 0.9%, RightShoulder 0.2% (was 83.7 / 5.2 / 3.9%).
Honest residual: neck/trapezius boundary stretch rises modestly where
the shoulder blend was removed above the jaw; eye-checked in panel and
video - no crack, no sash pull, shoulders/trap look natural.

## Proof (no words)
- `proof/okashii-headfix-dec24/panel.png` sha256 `3d38863373268b2429f164f13112f6d54abb30db944ef82e6d4166b0fcd330c5`: rows
  stance/light/walk; columns before-front | after-front | after-3/4 |
  after-side face closeups.
- `proof/okashii-headfix-dec24/headfix.mp4` sha256 `dbf8374d0b622567999d43b71571f3ae40d8cbd1517fe6d34403522e35b3decb`: 7.0s
  face-tracking stance/light/walk/heavy, no text.

Stacked on PR #2134 (lock). Merge order #2092 -> #2110 -> #2130 ->
#2134 -> this. [skip netlify], 0 deletions.

— Muse Fringe
