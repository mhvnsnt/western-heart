# Rin — mouth baked permanently into the model (2026-12-23)

## How it stays on him forever
The aperture, Google GNM mouth sock, sealed black oral-cavity lining,
shiny black-gray tongue, and uvula are **meshes inside the canonical GLB
itself** (`roster/rin/source/rin-tripo-baked.glb`, stored as `.part00`–`.part05`
because of GitHub's blob size limit; `cat rin-tripo-baked.glb.part* >
rin-tripo-baked.glb` reassembles byte-identically). They are not runtime
attachments, not a separate overlay, and not re-added by code at load —
any engine that loads the model loads the mouth with it. The aperture is
faces cut from the body mesh along his measured teeth linework (existing
teeth/gums kept); jaw/tongue/tongueTip/mouthCorner joints and the
mouth_open/talk/creepy_tongue/creepy_smile/tongue_wag clips are in the
same file. Black aura stays an engine after-effect (owner-locked) and ooze
simulation stays in the liquid system; the goo mesh/clip are in the GLB.

## What stops it being broken, taken off, or lost
1. `roster/rin/source/rin-baked-manifest.json` — sha256 of the whole GLB
   and of every part, plus the baked mesh/joint/animation inventory.
2. `game/tests/rin-baked-mouth-gate.test.mjs` — reassembles the parts,
   verifies every hash, parses the GLB, and **fails** if the aperture,
   GNM sock, cavity lining, tongue, uvula, jaw/tongue/corner joints, or
   mouth animations are missing, or if the model bytes changed without
   the manifest being updated in the same PR.
3. Rule in the manifest: never replace this model with the raw Tripo
   statue or a simplified/flat-shaded rebuild; any new Rin model must
   pass the gate and update the manifest sha256 in the same PR.
4. Once merged to main, it is in every clone/agent/side-chat view of the
   repo — no local-only copy to lose.

Merge green-only. — Muse Cape
