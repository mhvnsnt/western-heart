# Rin mouth v8 — black rear cavity, sealed mouth-bag — 2026-12-23

Owner: white visible way in back of mouth on open (not teeth).
Industry-standard fix = sealed oral cavity / mouth bag, not painting texture.

## Root cause (measured)
- White = inner shell/backface of Tripo head seen through aperture.
- V7 GNM mouth_sock game-frame 0.249w x 0.082h x 0.064d, unsealed rim,
  shallow rear: view rays passed around/behind it to white inner head.
- Pink corner patches = inner-shell flaps at grin corners.

## V8 fix (build_v8.py, Tripo topology/texture/teeth/tongue v7 unchanged)
1. GNM mouth_sock enlarged full grin width/height, deep to pharynx
   (scale 3.2/2.5/2.4, center recessed), near-black wet material.
2. Black oral-cavity lining shell (open-front, double-sided, tapered
   inside jaw silhouette) sealing sides/top/bottom/rear.
3. Cavity material assignment: 24,109 body faces inside mouth box with
   inward normals (inner shell) split to black cavity primitive sharing
   attributes; teeth fronts untouched.
- Aura shell locked unchanged, after-effect only.

GLB v8 sha256 a488e344127bab08394c41fb19244675fe4d8ccc2b938c95f3022c8094a331a4,
6 parts cat part0* > glb. Proof proof/mouth-v8/ sheet: panel2 v7 white rear,
panel4 v8 open black rear, pink corner flaps gone. CPU PBR, not in-engine;
in-engine verdict owed. Tongue black-on-black subtle, wet highlight visible.
— Muse Cape
