# Dio / Charger source-game models (2026-12-23)

Owner 14:22 CST: Charger/Dio extremely broken models/rigs; pull the
models/rigs from the 3D games they come from — Street Fighter Blanka 3D
(SF6 canon) for Charger, the Tekken guy Dio is based/built on for Dio.
Source-exact model+rig+weights, reskin identity Charger/Dio, wire
moves/select, named in-arena 3D proof, PR batched [skip netlify],
honest held state if not held + exact pull route.

## Dio — base identified, source model HELD and now default

- Canon: CANON.md:834 owner-locked — "Street Fighter's Akuma as he
  appears in Tekken 7 … Akuma base." Tekken 7 file identity: **mrx**
  (AGENT_COMMS wave 3: mrx Akuma; teardown/tekken7-steam mrx parts +
  mothead held in repo). Prior Akuma/mrx notes verified, not guessed.
- Held source model: `game/assets/models/dio.glb` (45.2 MB) — Akuma
  source port, 174-joint source rig (face/hair/helper bones), 27,011
  verts, symmetric T-pose, toes +Z, source weights. It was laddered
  BACK as Attire 2 behind the Tripo Jade God (the broken default the
  owner keeps seeing).
- This PR: source Akuma leads as **ATTIRE 1 · SOURCE AKUMA (T7 MRX)**,
  roster default model `dio`, Jade God kept as Attire 2 (0 deletions).
  Packed CDN-fit copy `roster/dio/attires/attire1/source/
  dio-a1-akuma-source-packed.glb` (15.2 MB): WebP texture re-encode +
  gltfpack meshopt only — rig, weights, geometry source-exact,
  original dio.glb untouched in repo. Identity reskin = DIO name/
  select/moves already wired (base Akuma, akuma bank, mrx pack).
- Proof: `proof/dio-charger-sourcemodels-20261223/panel.png` +
  `dio-source-arena.mp4` (packed GLB, in-ring bind/stance-punch
  front+side/kick-twist, eye-checked: no slabs, no detached chunks,
  hair/gi attached). your_files copies:
  western-heart-dio-charger-sourcemodels-20261223-panel.png / .mp4.
- Clean % does NOT move on this PR: clean stays 19/83 = 22.9% on main
  (PR #2012 stricter gate 16/83) until the 60 Hz roster gate re-runs
  on the merged batch and the owner eye-checks Dio in game.

## Charger — SF6 Blanka source NOT held, exact pull route

- Canon: Charger = Blanka replacement (owner 2026-10-20/23,
  roster/blanka/CANON.md obsolete pointer; fighter.js charger:'bryan'
  plays Blanka's bank). SF6 source character Blanka, code **esf015**
  (docs/CHARGER-SF6-REGISTRY-2026-12-23.md on main).
- NOT held: any SF6 files, Blanka mesh/rig/weights, motlist clips.
  The only held Blanka model (`roster/blanka/attires/attire1/model.glb`)
  is an unrigged Sketchfab statue — banned as a source substitute, not
  used. Current Charger Tripo model stays as-is (still NOT clean)
  until the SF6 extract lands; no fake source claim.
- Exact pull route (owned/community decoded, top-level tools):
  1. Owned Steam PC SF6 copy required (modding-standard route;
     SF6 ownership UNKNOWN — not in the Dec 21 Steam vil3m inventory;
     Xbox copy encrypted, not an extraction route; no purchase
     without owner money word).
  2. Unpack `re_chunk_000.pak` (+ patch paks) with RETool + Ekey file
     list / REE.PAK.Tool; extract only `natives/stm/product/model/
     esf/esf015/001/…` + charparam esf015 paths.
  3. Mesh/rig/weights + `.motlist` clips via Noesis fmt_RE_MESH
     plugin or REE Content Editor (glTF export, retarget); MMDK name
     map for ATK_5LP standing light first, then full kit per registry.
  4. Land as Charger Attire 1 source model (identity reskin Charger),
     60 Hz audit, named arena proof, then clean re-gate.
- Alternative if owner authorises: a legitimate community-decoded
  esf015 pack he names — none pulled without that word.

## Board (all 7, Dec 23)

1. Announcer 100%, ear verdict pending.
2. Match smoother approved direction; in-game 3D Kumite/knockdown/fx
   proof owed a fresh plain yes.
3. Tekken bases 50/50, wired 36/50, assignments for the 15 his.
4. Wrestling 100%, device playtest owed.
5. Arena 49/49 real-asset, eye verdict pending.
6. Menus 6/6 proven.
7. Roster 84/84 selectable, clean 19/83 = 22.9% on main (PR #2012
   stricter 16/83, batch merge/re-gate pending). Charger/Dio/Burger
   NOT clean. This PR makes Dio's source Akuma the default model;
   Charger SF6 source pull route above is the named next step.
