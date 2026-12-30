# Western Heart — Charger SF6 Source Registry (2026-12-23)

Owner order Dec 23 10:25 CST: Charger moves come from the most recent 3D
Street Fighter game = Street Fighter 6. Owner plain yes Dec 23 10:26 CST:
run Western Heart repo code, animation decode, arena proof render, git/PR
landing (Netlify batch guard, batched, fewest taps).

## Character pick — NOT uncertain, canon already assigns it

- `game/js/fighter.js` (union2 checkout, read-only): 
  `// CHARGER (owner 2026-10-20): Blanka replacement — plays Blanka's bryan bank.`
  `charger: 'bryan', 'charger-attire2': 'bryan'`, and `blanka: 'bryan'`.
- Moves-perfect audit Dec 23 (`docs/MOVES-PERFECT-AUDIT-2026-12-23.md`):
  Charger | Blanka (SF) | 203 rows | no T7_MOVES entry, no T7 stance, no
  pack; plays Bryan T3 bank; 109/203 rows are sf6/sfv refs resolved only
  via anim_t3 Bryan stand-ins; slots 0 / strings 0; facing -Z.
- So the SF6 source character is **Blanka**. No owner pick needed unless he
  wants to override his own Oct 20 assignment. Fit check: Blanka is SF6's
  big feral brawler (10000 HP, rolling/electric kit) — matches Charger
  identity/rig class; the other big-brawler SF6 candidates (Zangief esf006,
  Marisa esf017, E. Honda esf020) are already separate Western Heart
  identities or wrong kit (grappler/sumo), and none has canon support.

## SF6 Blanka identity in game files

- Character code **esf015** (community code list: esf001 Ryu, esf006
  Zangief, esf013 A.K.I., esf015 Blanka, esf021 Jamie, esf022 Akuma).
  Source: https://www.nexusmods.com/streetfighter6/mods/1890
- Model path pattern: `natives/stm/product/model/esf/esf015/001/…`
  (costume folders 001+), charparam: `natives/stm/product/charparam/esf/esf015/…`
  with `esf015v0X.scn.20` scene files. Exact suffixes must be read from the
  extracted pak file list, never guessed (renamed suffix = file never loads).

## Standing light — exact (the current defect: light fires jump-punch)

SF6 Blanka Standing Light Punch = **5LP**, internal animation name
**`ATK_5LP`** in the MMDK naming system (prefixes: `BAS_` basic states,
`ATK_` attacks e.g. `ATK_5LP`/`ATK_2HK`, `SPA_` specials, `DMG_` damage,
`NGS/NGA/NGD_` guard). MMDK maps 4-digit hex animation IDs to these names
per character (`PlayerData/<Char>/<Char> Names.json`); Blanka's hex ID for
ATK_5LP must be read from his Names.json / motlist at extraction time —
do not invent it.
Source: https://deepwiki.com/alphazolam/MMDK/3.1-animation-system

Frame data (Capcom official + community, agreeing):
- 5LP: startup 5, active 5–7 (3f), recovery 10, total 17, damage 300,
  on hit +3, on block −3, cancel: special/SA, guard High, 20% starter scaling.
- Standing Light Kick 5LK (if WH light maps to kick): startup 4, active
  4–7, recovery 7, total 14, damage 300, +5/−2, chain+special cancel.
- Jumping Light Punch j.LP (what Charger wrongly fires now): startup 4,
  active 5, landing recovery 3, damage 300 — different clip, `ATK_8LP`-class
  air naming in MMDK convention (8 = jump direction); verify exact string
  in Blanka Names.json.
Sources: https://www.streetfighter.com/6/character/blanka/frame ,
https://dood.gg/en/street-fighter-6/blanka/frames/ ,
https://www.gamemall.org/en/games/feature/street-fighter-6/characters/blanka/data?tab=tables

## Full SF6 Blanka kit to wire (inputs, numpad)

Normals: 5LP 5MP 5HP 5LK 5MK 5HK, 2LP 2MP 2HP 2LK 2MK 2HK, j.LP j.MP
j.HP j.LK j.MK j.HK. Unique: Rock Crusher 6MP, Double Knee Bombs 6MK,
Wild Edge 4MK, Wild Nail 6HP, Amazon River Run 3HP, Coward Crouch 2PP
(> Wild Lift / Raid Jump), Surprise Forward Hop 6KKK, Surprise Back Hop 4KKK.
Specials: Electric Thunder 214P (OD 214PP), Rolling Attack [4]6P,
Vertical Rolling Attack [2]8K, Backstep Rolling Attack 63214K, Aerial
Rolling Attack [4]6P (air), Wild Hunt 236K, Blanka-chan Bomb 22P,
Rolling Cannon (direction+P during roll, Lightning Beast only).
Supers: SA1 Shout of Earth 236236P, SA2 Lightning Beast 214214P (install),
SA3 Ground Shave Cannonball 236236K. Throws: Wild Fang (fwd), Jungle Flip
(back), Wild Bites (air).
Key frames: Electric Thunder startup 10 active 2>2>2 recovery 17 dmg 800;
Light Rolling [4]6LP startup 10 active 11 dmg 1000; Vertical [2]8LK
startup 8 active 19 dmg 1200; Shout of Earth startup 8 dmg 2000.
Sources: https://gamerant.com/street-fighter-6-sf6-blanka-guide-move-list-combos-tips-counters/ ,
https://diamondlobby.com/street-fighter-6/sf6-frame-data/ ,
https://fightlabfgc.com/games/sf6/blanka

Machine-readable wiring spec: `charger-sf6-moveset.json` beside this doc
(same schema family as game/assets/movesets/dio.json: fighter/display/
source/strings/specials/frame_convention), standing light pinned exact,
every row carries its SF6 input + MMDK clip name pattern + frame data
where verified; unverified frame rows marked `frames: null` — fill from
Capcom frame page at wire time, never invent.

## Extraction route (community decoded, top-level tools)

SF6 is RE Engine; assets in `re_chunk_000.pak` (+ patch paks, newest wins).
1. Owned copy required: Steam PC copy is the modding-standard route
   (file lists are Steam-tagged `SF6_STM_Release`). PS4 list exists
   (`SF6_PS4_Release`, CUSA31498); Xbox Series copy is encrypted like his
   other Xbox installs — not an extraction route.
2. Unpack: RETool (Fluffy, fluffyquack.com/tools) + Ekey file list, or
   REE.PAK.Tool (https://github.com/Ekey/REE.PAK.Tool), or RE Asset
   Library (Blender). Extract only `esf015` paths, not the whole pak.
3. Animations: `.motlist` files; Noesis + fmt_RE_MESH plugin
   (https://github.com/alphazolam/fmt_RE_MESH-Noesis-Plugin, SF6 mesh
   .230110883 / tex .143230113 supported, "Select Animation" loads motlist,
   `-fbxmultitake` export, fix FBX fps 25→1 then set 60 in Blender), or
   REE Content Editor (https://github.com/Ryanco11/REE-Content-Editor,
   .motlist read/write, animation preview, glTF import/export, retargeting),
   or RE Mesh Editor Blender addon (native mesh/mdf2). REFramework +
   MMDK (alphazolam) gives the hex-ID ↔ ATK_/SPA_ name mapping and
   moveset data structure in-game.
4. Viewer/check: maxhorng/sf6-mod-viewer (GPL-3.0, reads paks read-only,
   every motion list + facial) — good for eye-checking ATK_5LP before export.
5. Retarget motlist clips onto Charger rig (same clean standard as
   Pantera; Charger rig axis/crush fix is PR #2010/#2012 territory — clips
   land on the fixed rig, 60Hz audit, facing == velocity, -Z record
   re-measured from render).
Wiki: https://github.com/Havens-Night/REEngine-Modding-Documentation/wiki
Extract guide: https://github.com/Havens-Night/REEngine-Modding-Documentation/wiki/Extracting-Game-Files

## Honest held state

- Held now: canon assignment (Blanka), 203-row Charger moveset with
  109 sf6/sfv refs, Bryan fallback bank, frame data + clip naming above.
- NOT held: any SF6 game files, motlist clips, Blanka mesh/rig, hex IDs.
- Owner owns the Street Fighter Elite Pack in WWE 2K26 — that is WWE
  content, not SF6 ownership. SF6 ownership on any platform is UNKNOWN;
  do not claim it. Extraction needs his owned Steam (preferred) or PS4
  copy, or a legitimate community-decoded Blanka pack he authorises
  pulling. No purchase without his money word; check Steam library
  (vil3m, 90 licenses Dec 21 inventory — SF6 not in the recorded list)
  before any buy talk.

## Wiring plan (landing lane, owner yes Dec 23 10:26 CST)

1. Land `charger-sf6-moveset.json` as `game/assets/movesets/charger.json`
   (first Charger moveset file; today only dio.json/burger.json exist in
   the union2 checkout) + string table built from SF6 kit above.
2. fighter.js: `charger: 'bryan'` → SF6 bank key once clips exist; until
   clips land keep Bryan fallback but pin standing light slot to the
   standing-light row (kill the jump-punch-on-light defect at slot level,
   named in proof).
3. Decode esf015 motlists → ATK_5LP first, arena proof render named
   `western-heart-charger-sf6-standing-light-20261223.mp4`, eye-check
   front/side, 60Hz audit; then full kit wave.
4. Git/PR: single batched PR, `[skip netlify]` unless it is the day's one
   production deploy (batch at/after 20:00 CST or 5+ eligible PRs).
   This subagent did not run repo code or git inside the flagged checkout
   and did not land a PR — landing belongs to the parent lane holding the
   owner yes + repo route. Nothing here claims clips in hand.

## Board impact

Moves item: Charger source now named exact (SF6 Blanka esf015, ATK_5LP
standing light) instead of Bryan stand-in; wired count does not move
until clips decode + arena proof passes owner eye. Clean % unchanged
(19/83 on main) — Charger still NOT clean until rig fix + SF6 clips +
re-gate. No other board item moves on this doc alone.
