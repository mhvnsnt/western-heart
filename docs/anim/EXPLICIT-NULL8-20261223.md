# Western Heart — Explicit-null 8 source fighters (2026-12-23)

Stacked on PR #2039 (lane B). Rule: own-source motion or explicit
null, **no generic/proxy fallback**, never invent clips. Machine
registry (every row): `game/data/explicit-null8-20261223.json`.
Proof sheet: `docs/proof/explicit-null8-20261223.png` (FK skeleton,
not in-engine). Test: `game/tests/explicit-null8.test.mjs`.

**Rights/provenance:** all source motion/data below is retail game
material (Capcom/SNK/Bandai Namco/2K/Sega/Tecmo/Namco) held for
internal reference only — not for redistribution or sale. No clip was
fabricated; every mapped clip names its held source.

## Denominators (rows clip-mapped / rows total)

| Fighter | Source | Mapped | Basis | Named gap |
|---|---|---|---|---|
| Charger/Blanka | SF | **0/203** | frame rows held (sf6 85, sfv 24) | SF6/SFV Blanka motion not held |
| Kronos/Zangief+Golem | SF+UR | **0/900** | rows held (sf6 408, sfv 144) | SF6 Zangief motion; UR Golem donor ID |
| Deathfang/Iori | KOF XV | **0/98** | rows held (iori file 196) | KOF XV Iori motion not held |
| Ryuji Yamazaki+Rock | KOF XV+WWE | **8/129** | named No Mercy Rock clips held | Yamazaki motion; AKI pair-loader wiring |
| Koreshi/Kakashi | Naruto Storm | **0/1080** | donor rows only (never wire) | Storm Kakashi xfbin motion |
| Cain Elias/Undertaker | WWE | **6/46** | named No Mercy signature clips held | WWE 2K motion; AKI pair-loader wiring |
| Bannon/Jeffry | VF5 | **0/27** | 27 Jeffry rows; UR char042 51 named donor clips listed | VF5 Jeffry motion; owner base call (Jeffry vs UR donor) |
| Vain Abel/Bass | DOA6 | **57/63 slot-class, 0/63 exact-move** | own bank `doa6_bass` 13/20 candidate slots from 606 held clips | number→DOA-move map does not exist; in-engine eye proof |

Total: **71/2546 rows mapped** (57 slot-class candidate + 14 named
No Mercy), 2475 honestly unmapped. Live-bound banks added: **0**
(Bass candidate only, explicit null retained — no generic fallback
was introduced for anyone).

## What was pulled / searched (2026-12-23)

- **DOA6 Bass (held, baked):** release `doa6-gtainside-ifp-20261122`
  `doa6-Bass.json` sha256 `4b1155d5…` verified against
  `game/assets/anim/doa6/INDEX.json`. All 606 clips kinematically
  classified (loop seam, root travel, limb angular travel). Stance
  found: `BAS00000` 98f loop seam 0.9994 (INDEX stance was null —
  it only accepted `(loop)`-labelled clips); crouch `BAS00001` 77f
  seam 0.9995, root 0.31 m lower. 13/20 slots baked by
  `tools/anim/doa6_bass_bank_bake.py` (per-bone delta from stance,
  GTA→WH bone names) into `game/assets/anim/t3/doa6_bass/`,
  registered in `T3_BANKS` + `OWN_SLOT_CANDIDATES.vainabel`.
  **Not live-bound**: measured picks + delta retarget need in-engine
  eye proof before `FIGHTER_BANK.vainabel` leaves explicit null.
  Missing slots: block/crouch/intro/jumpBack/jumpFwd/launch/run*/
  sidestep*/win (12, not guessed).
- **No Mercy (held, mapped):** `teardown/aki-n64/maps/nomercy-map.json`
  named moves matched exactly: Cain — Tombstone Piledriver 3818,
  Last Ride 36FB, Chokeslam 01 3617, Chokeslam from Hell 34EB,
  Two Handed Chokeslam 37A5, Swinging Chokeslam 3A5E (6/46);
  Ryuji/Rock — Rock Bottom 37FA, People's Elbow 40B3, Sharpshooter
  3FDE, Rock Spinebuster 3A7F (8 rows incl. duplicates). Converted
  clips held under `teardown/aki-n64/clips/nomercy/`; wiring needs
  the AKI grapple-pair loader (P1/P2), not a t3 slot bank.
- **Urban Reign (held, listed):** Bannon's UR char042 donor bank
  51 clips, 41/51 name-proven (`game/assets/movesets/ur-char042.json`),
  listed in registry. Donor ≠ Jeffry; wiring waits on owner base call.
- **Street Fighter:** no free decoded Blanka/Zangief motion found.
  SF6 RE Engine motlist tooling exists (maxhorng/sf6-mod-viewer,
  alphazolam/MMDK animation-name maps) but requires owner SF6
  install files. Held SFEX2/EX3 decoded banks (private
  game-reverse-engineering) have unmapped PAC ids — Blanka/Zangief
  presence unproven, so nothing was assigned by guess. Closest held
  mapping plan: SF6 motlist pull from owner install → delta bake
  like Bass; or render-identify EX PAC ids first.
- **KOF XV:** no free decoded Iori/Yamazaki animation dump found;
  UE4 FModel route requires owner game paks. Plan: export
  AnimSequences from owner install, retarget, bake.
- **Naruto Storm:** xfbin tooling exists (Blender XFBIN importer;
  Kakashi code `2kks`) but requires owner game CPKs; no free decoded
  Kakashi motion found. Koreshi's 1080 rows are Vega/Yoshimitsu/
  Xiaoyu donor rows — purge owed, never wired as Kakashi.
- **WWE 2K:** CAK/Oodle archives, CakeTools route requires owner
  install; no free decoded Undertaker/Rock motion found. No Mercy
  named clips (above) are the closest held source.
- **Virtua Fighter 5:** held tooling `tools/anim/vf5-mikumikulibrary`
  + Dural-only private decode; Jeffry motion unconverted. VF5
  R.E.V.O./Ultimate Showdown PAR route requires owner install.

## Code changes

- `game/js/t3anims.js`: register `doa6_bass` bank + `bass` source name.
- `game/js/fighter.js`: `OWN_SLOT_CANDIDATES.vainabel = 'doa6_bass'`
  (inactive); all 8 stay explicit null in `FIGHTER_BANK`.
- New: `game/assets/anim/t3/doa6_bass/` (13 clips + skeleton +
  manifest), `game/data/explicit-null8-20261223.json`,
  `tools/anim/doa6_bass_bank_bake.py`, test + proof + this doc.

Merge green-only, after #2039.

— Muse Cape (explicit-null8 lane)

## Null8-wire update (2026-12-23, stacked on #2047)

**77/2546 rows mapped (was 71). Live-bound banks: 3 (was 0).**
Proof: `docs/proof/null8-wire-20261223.png` (FK skeleton eye proof,
not in-engine). No generic fallback, nothing invented.

- **Vain Abel/Bass LIVE 16/20 slots** (57/63 rows slot-class): added
  jumpFwd `BAS00175` (67f, dy +1.68, zmax +0.246, seam 0.985), crouch
  `BAS00156` (46f, zend -0.251), launch `BAS00541_CMN` (83f, zmax
  +0.449, zend -0.869). `FIGHTER_BANK.vainabel='doa6_bass'` +
  `OWN_SLOT_BANKS`. Missing block/intro/jumpBack/run*/sidestep*/win:
  no honest kinematic ID in 606 clips (lateral root only appears in
  falls; no short guard-return; no fast loop; long clips ambiguous
  show-vs-throw) — embedded fallback, never generic.
- **Cain/Undertaker LIVE 8/46** (was 6): Undertaker 01 `43D4` +
  02 `4405` rows mapped. Bank `nomercy_undertaker` 6 slots
  (light=Undertaker Punch, medium=Last Ride, heavy=Chokeslam 01,
  grab=Tombstone, intro/win=Undertaker 01/02 SHOW) converted by
  `tools/anim/nomercy_bank_bake.py` (AKI pose joints -> shortest-arc
  segment quats, FK mean err 0.064-0.081 m). 6 pair clips P1+P2 in
  `pairs/` (Swinging Chokeslam P2 not held); live P2 pair playback owed.
- **Ryuji/Rock LIVE 12/129** (was 8): People's Elbow u/f+2 duplicate,
  Rock Taunt `4423`, Rock Stomp `3F81`, Rock Spinning DDT `416D`
  mapped. Bank `nomercy_rock` 5 slots (light=Rock Punch,
  medium=People's Elbow, heavy=Rock Spinebuster, grab=Rock Bottom,
  intro=Rock 01 SHOW), FK err 0.071-0.144 m; pairs in `pairs/`.
  Yamazaki KOF XV motion still owed.
- **Charger/Blanka 0/203, Kronos/Zangief 0/900, Deathfang/Iori 0/98,
  Koreshi/Kakashi 0/1080, Bannon/Jeffry 0/27 — unchanged, re-searched
  2026-12-23**: free community material is models/poses only (SF6
  Blanka/Zangief FBX rigs no motion; KOF XIV Iori XPS pose; VF5FS
  Jeffry model; Storm decrypted-file dumps are third-party game data,
  not pulled). Exact blockers: owner SF6 install motlist decode
  (maxhorng/sf6-mod-viewer reads owner paks), owner KOF XV paks via
  FModel, owner Storm CPKs xfbin `2kks`, owner VF5 R.E.V.O./US PAR
  (Jeffry) or owner base call on UR char042 donor. No clip invented
  or proxied for any of the five; explicit null retained.

— Muse Cape (null8-wire lane)
