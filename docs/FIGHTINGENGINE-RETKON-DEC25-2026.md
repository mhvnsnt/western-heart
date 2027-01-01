# Western Heart — FightingEngine / RETKON Dec 25 pull verdict — 2026-12-25

Signed: Muse Fringe. Repo `mhvnsnt/western-heart`, main `45b6b18f` at check.
Builds on `docs/MUGEN3D-PULL-REGISTRY-2026-12-22.md` (PR #1991/#2000 prep).

## Owner order

2026-12-25 01:08 CST owner sent https://youtu.be/q-d2WGyepTw and said it
should be out, pull it in and wire everything from it.

## Verdict, plain: neither engine is out yet — held 0 for both

That link is **RETKON**, a separate 3D MUGEN from Hanmin Cho's
**FightingEngine**. Checked 2026-12-25 01:08–01:10 CST (07:08 UTC),
legitimate public routes only, no purchases, no sign-in homework, no mirrors.

### RETKON (owner link)

- Video: https://www.youtube.com/watch?v=q-d2WGyepTw — "RETKON - 3D MUGEN -
  BRAWLING Stages Gameplay", latest channel upload, description future
  tense: "a beta of this will be out there… more cool shit coming soon for
  yall to see and play". No download link in the description.
- Earlier: https://www.youtube.com/watch?v=OUzxXwb1VLQ "ALPHA BUILD IS
  COMING SOON"; https://www.youtube.com/watch?v=SCC23s3l7rA "boutta release
  this on gofile, mediafire" — intention only, no URL posted.
- https://ko-fi.com/yungbartsimpson fetched: support page, no shop file.
- GitHub/itch/GameJolt/ModDB: no RETKON build. License: none. Import spec:
  none (workflow claims only: AI-rigged ports, Blender decomp alternative).
- One unverified surface: the truncated Linktree in descriptions needs a
  live-browser open to rule out completely. Named, not guessed.
- **Held: 0 builds, 0 source, 0 docs.**

### FightingEngine (Hanmin Cho, announced Dec 25)

- https://fightingengine.com fetched 2026-12-25 07:08 UTC still says:
  "This will be released for free soon. Just like MUGEN, it is yours to use
  however you want. It runs on a native isolated engine."
- Announcement https://www.youtube.com/watch?v=Lko4SWLXVEU promised free
  release 25 December 2026; as of this morning the site has not flipped to
  a download. Discord link truncated in fetched text, invite not publicly
  recoverable — unverified surface, named.
- License: only the site wording above. Free-to-use is not a license text;
  "open-source" is a second-hand comment claim, unproven. No import spec,
  no file names/sizes, because no build is posted.
- Lookalikes struck, do not pull as FightingEngine: Fist First Fighting
  Engine (2D), Arena Fighter Engine, Platform Fighter Engine, Online
  Fighting Engine (GameMaker), Ikemen GO (2D, MIT, systems reference only).
- **Held: 0 builds, 0 source, 0 docs.**

## What is wired now (pilot, ready for the drop)

- `game/js/mugen3d-export.js` — validated pilot-package builder. Pure
  function, no engine calls, no compatibility claim. License gate stays
  `evaluation-only-no-license-text` until real license text ships.
  Assumptions A1–A6 carried as unconfirmed, to be confirmed/refuted from
  the release itself.
- `game/data/mugen3d/pilot-pantera.json` — Pantera pilot (approved throws
  floor, referenced only), announcer manifest with chain DEFAULT ON +
  plain toggle + Sun Ra canon, Octagonal Shrine arena reference.
- `tools/ci/mugen3d-export.test.mjs` — 4/4 pass: held-0 honesty, license
  gate, RETKON variant, no silent fallback on missing fields.
- Reskin rule unchanged: external models only as reskinned alternate
  attires for a named Western Heart character with fit evidence; RETKON's
  copyrighted roster dumps default to do-not-import.

## When it drops (same day, in order)

1. Recheck https://fightingengine.com and the RETKON channel/Ko-fi later
   today — a Dec 25 release can post later in the developer's day.
2. Official host only; record URL/bytes/sha256 before running; isolated
   first run.
3. License text verbatim before any import; no license = evaluation only.
4. Format audit vs A1–A6; extraction claims tested number-for-number
   against held T7/T8 frame data.
5. Pantera pilot eye-checked vs approved reel, Western Heart build
   unchanged; only on pass, roster packs gated dynamic-clean, announcer
   triggers mapped, one arena side-by-side.

## Western Heart unfinished board

- FightingEngine/RETKON: not out Dec 25 morning, held 0, pilot wired,
  recheck later today + Linktree/Discord live-browser surfaces
- Okashii verdict/in-engine, merge stack gate-green, finger channels
- Batch conflicts/red gates, merge green, re-gate; clean 19/83 main → 83/83
- Arena all-49 Tekken 8 quality, Megami/Dio/Chatur, universal collision
- Charger/Burger, SF6/T8 pull, announcer ear/device verdicts

— Muse Fringe

## Recheck 2026-12-25 01:56–01:58 CST (07:57 UTC) — still not out

Signed: Muse Fringe. Second same-day check, legitimate public routes only,
no purchase, no sign-in homework, no mirrors.

- https://fightingengine.com fetched fresh 2026-12-25 07:57 UTC, full text:
  "This will be released for free soon. Just like MUGEN, it is yours to use
  however you want. It runs on a native isolated engine. Create any kind of
  characters of your own and build your own fighting game!" No download link,
  no file name/size/hash, no license text, no import spec on the page.
- https://hanmincho.com/my-own-3d-fighting-game.html fetched same minute:
  identical "released for free soon" text, no download.
- Search for min2hound/FightingEngine download/GitHub release: only the
  Nov 2026 announcement ("released as FREE ... on 25 December, 2026",
  https://www.youtube.com/watch?v=Lko4SWLXVEU) and lookalikes (Online
  Fighting Engine GameMaker, Universal Fighting Engine 2 paid Unity asset).
  No official Dec 25 build found.
- RETKON https://www.youtube.com/watch?v=q-d2WGyepTw description re-fetched
  (crawl 2026-12-25 04:54 UTC): "a beta of this will be out there ... more
  cool shit coming soon for yall to see and play the updated version".
  Future tense, no download URL (only ko-fi/bandcamp/linktree socials).
  Earlier alpha/gofile-mediafire statements remain intention only.
- **Held counts unchanged, exact: FightingEngine 0 builds / 0 source /
  0 license text / 0 import spec. RETKON 0 builds / 0 source / 0 license
  text / 0 import spec. Nothing pulled, nothing claimed held.**
- Pilot re-run local: `node --test` both copies 8/8 pass (4 unique).
- Named recheck: later Dec 25 (developer-day release can post after
  02:00 CST) and Dec 26 morning; surfaces: fightingengine.com,
  hanmincho.com page, RETKON channel/Ko-fi. Unverified surfaces still:
  FightingEngine Discord + RETKON Linktree need live-browser open to rule
  out completely; not guessed, no sign-in homework handed to owner.
- Netlify: this update [skip netlify]; batch 20:00 CST or 5+ eligible.

— Muse Fringe

## PULLED 2026-12-25 10:14 CST owner yes — FightingEngine 0.1.0 held

Signed: Muse Fringe. Supersedes "not out / held 0" above for
FightingEngine only. RETKON still held 0.

- Owner video https://www.youtube.com/watch?v=oLV5bR26z_E is the release
  video embedded on https://fightingengine.com. Download page:
  Windows 0.1.0, 173 MB, Linux/Mac coming soon, unsigned installer warning.
- Official host only: github.com/ssencho/FightingEngine-Releases v0.1.0
  `FightingEngine-0.1.0-Win64-Setup.exe`, 181,862,324 bytes, SHA-256
  `4bbee70d4ee75dc33542341038dd8494479d905e7eb07951a0ed27c51319bd42`
  = published hash exact. NSIS extracted sandboxed with 7-Zip 26.06;
  installer never executed. 4,149 files / 431,513,723 bytes held locally.
- License held verbatim (`LICENSE.txt`): FightingEngine Software License
  1.0 — may create/edit/test/play incl. commercial, keep rights to own
  work, may publish/sell games/match packs/characters/stages/screenpacks,
  may include templates and sample scripts. Editor/player/native tools
  proprietary: may NOT copy into a release, redistribute installer, or
  sublicense; players need own copy for match packs. Blender add-on
  GPL-3.0+. Bundled assets per-asset (FightMan voice CC0, screenpack
  CC0/OFL, round calls CC-BY-3.0/MIT). **No binaries committed to repo.**
- Held content exact: 1 character FightMan (+ blaze form; 158 states,
  158 commands, 113 poses, 35 rules, 11 attacks: elbow, high_kick,
  lk_low, low_kick16, nj_2k, nj_p, nj_pp, nj_pppp, nj_stomp, side_kick,
  ws_kick), 1 stage TrappedUnderIce, 1 screenpack Default, SDK 27 guide
  docs + presets (movement, default reactions, camera Duel/Follow-1P/2P,
  universal body/push), Blender rig add-on zip. No Jin/Link roster in
  0.1.0 — trailers are not the shipped roster. Online play not yet.
- Formats wired: `Characters/<Name>/character.json` + `fighter.json`
  skeleton nodes + `character.fedef/.festate/.fecmd/.fepose/.ferules`
  readable text; `roster.json`/`scene.json` schemas in registry
  `game/data/mugen3d/fightingengine-0.1.0-registry.json`;
  `buildFightingEngineRoster()` in `game/js/mugen3d-export.js`, tests 5/5.
  Assumptions: A1/A3/A4/A5 confirmed, A2 refuted (fighter.json, not
  glTF/FBX), A6 partial (round calls/audio banks; announcer in-engine
  proof owed — Windows-only build, owner no PC, Linux coming soon).
- Owner mapping rule applied: FightMan has no existing Western Heart
  moveset host, so he becomes an owner character by reskin with moveset
  kept (identity/name owner choice, not invented) and/or universal
  template base; movement/reactions/commands/camera attach roster-wide.
  TrappedUnderIce = arena format reference for Western Heart arena
  fleshing; story mode builds on match-pack/roster/scene formats next.
- Owed: in-engine Pantera pilot eye-check (needs Windows or Linux build),
  FightMan reskin identity, arena/story fleshing, RETKON recheck.

— Muse Fringe

## Why not all 4,149 files dumped into Western Heart — 2026-12-25 11:05 CST

Owner: Western Heart is 3D MUGEN with owner characters — import bases,
reskin to WH identity (or attach to the WH character already carrying that
moveset), keep animations/moves. Correct, and now wired that way.

License exact (LICENSE.txt, FightingEngine Software License 1.0):
- Sec.2: keep rights to own work; publish/sell games, match packs,
  characters, stages, screen packs; include templates and sample scripts.
  Bundled assets: per-asset license applies.
- Sec.3: editor, player and native tools are proprietary — may NOT copy
  them into a release, redistribute the installer, or sublicense. Players
  need their own copy to run a match pack.
- Sec.4: Blender add-on GPL-3.0+; third-party components own licenses.

So dumping all 4,149 into the public repo = redistributing the proprietary
editor/player/Runtime (3,355 files, 355MB, mostly Windows binaries +
bundled Python/Qt) — license forbids it, and Windows .exe files do nothing
inside the web game anyway. Instead every file is wired by manifest:
`game/data/mugen3d/fightingengine-0.1.0-file-manifest.json` — all 4,149
paths/sizes/SHA-256 classified: proprietary-no-redistribute 3,355;
sample-character-reskin-base 545 (FightMan); sample-stage 25
(TrappedUnderIce); screenpack 36; template/sample includable 61;
SDK docs 43; per-asset licensed 64 (CC0 voice, CC-BY/MIT round calls);
license/attribution 14; manual 2; root config 3; GPL add-on 1.
`buildReskinImportPlan()` in `game/js/mugen3d-export.js` encodes the owner
reskin/attach rule; tests 7/7. Import route: held local install / player's
own copy -> reskin character+moveset+arena -> WH match pack. Easy import
comes from the formats/templates/presets, not from copying the editor.

— Muse Fringe
