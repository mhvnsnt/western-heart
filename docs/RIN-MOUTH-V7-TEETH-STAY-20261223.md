# Rin mouth v7 — teeth stay, no holes, GNM tongue/sock — 2026-12-23

Owner: v6 mesh deformation + holes in teeth on open; teeth must stay,
tongue aperture + Google GNM mouth sock/uvula in mouth, black shiny
color, creepy animated smile/face/tongue (his only features).

## Root causes (measured)
- v6 cut ALL dark linework between gum curves (43,006 faces): gum lines +
  vertical separators = holes through both teeth rows on open.
- Jaw corner taper deformed outer lower teeth; goo drips sat on teeth.
- GNM sock oversized/front: black oval covering tongue.

## V7 fix (build_v7.py, original Tripo topology/texture preserved)
- Aperture cuts ONLY narrow measured mouth line: 10,293 faces.
  Every teeth/separator/gum face kept — teeth stay on open.
- Entire lower teeth row rigid jaw (full grin width); taper only in
  chin skin below lower gum. Upper teeth/skull/ears 100% head.
- GNM mouth_sock enlarged + recessed: black cavity fills aperture,
  no pink inner shell center. Shiny black-gray tongue (rough 0.08,
  clearcoat/specular/IOR 1.45) with tongueTip gradient weights,
  small black uvula recessed. Goo moved to chin, never on teeth.
- New joints: mouthCorner_L/R (animated smile widen/lift), tongueTip.
- Clips: mouth_open, talk, creepy_tongue, goo_ooze, grin_taunt,
  creepy_smile (jaw+corners+tongue+tip+head), tongue_wag, stance, crouch.
- Aura shell locked unchanged, after-effect only.

GLB v7 sha256 in gen/rin-mouth-audit-v7.json, 6 parts cat part0* > glb.
Proof: proof/mouth-v7/ sheet + creepy gif. CPU PBR, not in-engine;
small pink inner-shell patches at extreme corners remain; tongue
black-on-black subtle. In-engine verdict owed.
— Muse Cape
