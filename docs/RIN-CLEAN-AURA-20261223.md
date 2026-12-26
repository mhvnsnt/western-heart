# Rin Tripo clean like source + Tekken aura — 2026-12-23

Owner: proof still looked broken vs Tripo preview; black aura coating wrong.

## Clean render
Previous proof: dim env + ACES crush + no mip/SSAA = gray mottled.
Now `render_clean.py`: bright studio IBL (env 0.95), exposure up, normal
strength 0.45, 1024 mip-filtered textures, 1600px SSAA -> 800.
Source vs ours mean |diff| 0.93/255. Same full-res topology/texture/material.
Mouth sock/tongue/uvula recessed 0.02 (GLB v3) so closed grin teeth read
clean; aperture + tongue + goo show on mouth-open.
GLB v3 sha256 6fc4c98fee7d48db2509e4d53834c925f2b971488af6e61c1cb768f9fbf52cbb
(parts: cat part0* > glb).

## Aura (Tekken study)
Tekken 7/8 Rage/Heat/devil auras are not coatings: normal-expanded shell,
fresnel edge alpha, upward flame-noise breakup, rising ember particles,
body clean underneath. `game/js/aura-shell.js` implements that (skinned
shell sharing body skeleton + 900 particles); black-violet for Rin.
Proof panel 4 is the same math in post (rim band + particles).

Honest: headless Chrome WebGL policy-blocked in this VM, so proof is
high-quality CPU PBR, not in-engine capture; aura shader ships for engine
verdict. — Muse Cape
