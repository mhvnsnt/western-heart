# SF6 + Tekken 8 — legitimate pull, held-zero ended where legit (Dec 24, 2026)

Owner Dec 24: SF6 and Tekken 8 held zero, go get all decoded/extracted/
decrypted from modding communities, stop held zero, legitimate owned
routes, honest. — Muse Fringe

## Plain truth first

Meshes, animation clips, arenas, audio and UI from SF6/T8 are still **0
held**, and no legitimate community route hands those over without an
owned readable PC copy: community "decoded packs" of meshes/clips are
redistributed game files. This lane did not pirate them and does not
claim them. What it did pull, legitimately and in hand with hashes, is
everything below — frame data, animation-name maps, the Charger spec
completed, and the full pinned tool chain ready to run the day a PC
copy is owned.

## Inventory before → after (exact)

| Item | Before | After this pack |
|---|---|---|
| T8 frame data | 43/43 chars, 6,676 moves (wavu CC0, in repo) | + Generic movelist 48 moves landed (`docs/t7t8-reference/frame-data-t8-full/generic.json`); refreshed snapshot 44 files / 6,729 moves verified in staging (tekkendocs `201023ed`) |
| T8 clip-maps | 8 | 8 (unchanged) |
| T8 meshes / clips / arenas / audio / UI / FX | 0 / 0 / 0 / 0 / 0 / 0 | still 0 — needs owned PC copy (route below) |
| SF6 frame data | spec only (Blanka kit, frames partial) | **32 characters / 2,442 moves landed** `game/assets/anim/sf6/frame-data/` (SuperCombo Wiki CC-BY-SA-4.0 via sf6-sensei `1b617eec`, NOTICE kept); Blanka 85 moves |
| SF6 Blanka animation names | clip names guessed by pattern, hex IDs unknown | **475 names landed** `game/assets/anim/sf6/blanka-animation-names.json` (MMDK MIT `831564f1`); standing light pinned exact: **5LP = ATK_5LP = hex 0600** |
| Charger SF6 spec | workspace only, no hex IDs | landed `game/assets/anim/sf6/CHARGER-SF6-SPEC.json`, every clip row now carries its MMDK hex ID where mapped |
| SF6 clips / mesh / rig | 0 | still 0 — needs owned PC copy (route below) |
| Tools | named in docs, unpinned | **17 tools pinned** `tools/sf6-t8/TOOLS-REGISTRY.json` (license, commit/release, held state); staging clones in hand: MMDK, RE-Mesh-Editor, sf6-mod-viewer, TekkenMovesetExtractor, sf6-sensei, tekkendocs |

Workspace/repo sweep before pulling: 0 `.motlist/.motbin/.anmbin/.pak/
.ucas/.utoc/.mesh/.mdf2/.uasset` files and 0 `esf015` files in the SF6/T8
lanes or on western-heart main (64,763-path tree checked). Prior
community moveset exports (GRE `t8-community-pieces-v1`, 26 assets) are
moveset data only — not meshes/clips — and stay as previously recorded.

## Ownership, exact

- Tekken 8: Xbox Season 2 Ultimate owned (Season 1+2 DLC), encrypted
  install, not readable on this VM. Steam vil3m: T8 not listed.
- SF6: ownership unknown on every platform; Steam vil3m list has no SF6.
  WWE 2K26 Street Fighter Elite Pack is not SF6 ownership.
- No purchase made. No buy without owner's money word.

## Route to actual meshes/clips (owner decision, prices checked Dec 24)

Steam winter sale, US, checked Dec 24 2026 (sale ends Jan 4):
SF6 standard **$19.99** (list $39.99, ~60 GB), Tekken 8 standard
**$23.99** (list $39.99, ~100 GB). Both = $43.98. DLC passes extra and
not needed for base extraction (Blanka is base roster; T8 base roster +
already-owned Xbox DLC does not transfer to Steam).

With a Steam copy owned, extraction is same-day with the pinned chain:
SF6 — REE.PAK.Tool/ree-pak-gui + `SF6_STM_Release` list → `esf015`
paths only → RE Mesh Editor / fmt_RE_MESH + motlist → ATK_5LP (0600)
first, eye-check in sf6-mod-viewer, retarget to Charger.
T8 — FModel on `Polaris/Content/Paks` (AES key from owned install) +
TKData ModLoader/Editor v0.802 for `tkdata.bin` movesets → source-exact
skeleton/rig/weights per WH host, Bob clean standard gate.

Free alternatives that do not unlock meshes/clips: SF6/T8 demos and
free weekends (time-limited, partial roster, still need the download on
a PC this VM is not); community frame data/tools (pulled above).

## UNFINISHED board (Western Heart)

1. Announcer 100%, ear verdict owed · 2. Full match smooth approved,
device playtest owed · 3. Tekken graph 50/50 (PR #2050 not main),
T8 frame data 43 chars + generic, meshes/clips 0 pending PC copy ·
4. Wrestling 100%, device owed · 5. Arena 49/49, last-5 untextured,
T8-quality upgrade owed · 6. Menus 6/6 · 7. Roster 84/84 selectable,
clean 19/83 main. SF6: Charger frame/name/spec now in repo, clips 0
pending PC copy; Charger not clean until rig fix + SF6 clips + re-gate.

## Ranked next

1. Owner money word on Steam SF6 $19.99 and/or T8 $23.99 before Jan 4
   sale end → same-day extraction with pinned chain, ATK_5LP first.
2. Wire SF6 frame data into Charger slot table (kill jump-punch-on-
   light at slot level) — no purchase needed.
3. Merge this pack; then T8 generic frame data into clip-map join.

— Muse Fringe
