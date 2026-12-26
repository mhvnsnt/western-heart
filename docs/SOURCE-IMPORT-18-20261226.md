# Western Heart — source import wiring, all 18 routes (2026-12-26)

Owner direction: pull everything from all 18 games — fully extracted,
decoded and decrypted assets, files and code — wire it in, reskin
characters/arenas to Western Heart identity where needed.

## Direct answer, plain

There is no complete already-extracted/decoded/decrypted pack for any of
these games that can simply be downloaded and dropped in: **0/18 in
hand**. Modding communities built the extractors/decoders/converters;
the missing piece on 10 routes is the readable owned PC install the
tools run against (console copies are encrypted). What this lane wires
is the receiving end for all 18 at once, so the day each install exists,
one extractor run feeds straight into the game pipeline with no
hand-tooling and no per-fighter rebuild:

```text
readable owned install / provenance community export / licensed download
→ maintained extractor/decoder (manifests merged in PR #2192)
→ tools/source-import-18/intake.mjs  (hash + classify + copy + manifest)
→ six intake slots per route (108 total)
→ canonical mesh/skeleton/clip graph → bone-role map → retarget
→ exact join (states/cancels/reactions/throws/targeting)
→ Western Heart identity reskin → bundle → headless every-input proof
→ owner eye verdict
```

## Denominators (exact, unchanged where bytes are owed)

- Routes **18** = 7 held-partial + 1 downloadable + 10 tool-only-owned-PC.
- Intake wiring **18/18 routes, 108/108 slots** (6 categories each:
  character-mesh-rig, animation-moves, arena-stage, materials-textures,
  audio-voice-facial, code-system-data).
- Complete converted pack in hand **0/18**; proven in-engine routes
  **0/18**; dynamic clean **19/83**; perfected **0/83**.
- Companion Tekken 8 is **not** counted in the 18: frame data 43/43
  chars / 6,676 moves held, mesh/clip/rig/arena/facial/voice bytes 0,
  same owned-PC unlock (PR #2188).

## The 18 routes and their Western Heart reskin targets

| # | Game | Status | Bytes | Reskin target |
|---|---|---|---|---|
| 1 | Tekken 7 / TTT2 / Tekken 3 | held-partial | graph 51/51, large clip banks; exact joins owed | roster assigned bases, legacy arenas |
| 2 | Dead or Alive 6 / 5 | held-partial | 146 named moves verified on main; 12,816-clip claim unverified | Star, hold system, danger-zone arenas |
| 3 | Urban Reign | held-partial | 944 motions claimed; 461 inputs blocked-unproven | bf-* stub fighters (23) |
| 4 | AKI No Mercy / VPW2 | held-partial | converter/clips claimed, unverified on main | Cain Elias, wrestling roster |
| 5 | Def Jam: Fight for NY | held-partial | 3,418 paths on main; .orl/.ord bytes 0 | style-kit fighters, crowd arenas |
| 6 | Fire Pro Wrestling World / KOC2 | held-partial | CPU/priority tables not on main | CPU personalities, priority attacks |
| 7 | Samurai Shodown V/VI (Kusaregedo) | held-partial | sprites/actions/frame held; **no 3D source exists in any entry** | Burger SPEED DEMON / THE MOUTH / DEMON forms (timing retarget onto Burger body) |
| 8 | KayKit / Quaternius / CMU + Mixamo | downloadable | 6 files / 2,141,117 B vendored (PR #2192); Mixamo packed-only, 0 raw bytes | ship-safe generic fill only, never a named fighter |
| 9 | Street Fighter 6 | tool-only | 0 | Charger (Blanka), Kronos (Zangief) |
| 10 | King of Fighters XV | tool-only | 0 | Deathfang (Iori) |
| 11 | Virtua Fighter 5 R.E.V.O. | tool-only | 0 | Bannon (Jeffry) |
| 12 | Naruto Ultimate Ninja Storm | tool-only | 0 | Koreshi (Kakashi) |
| 13 | WWE 2K26 | tool-only | 0 (full extractor Patreon-gated; $0 route TheLab) | Cain Elias (Undertaker), wrestling entrances/announcer/crowd/creator, arenas |
| 14 | Dragon Ball Sparking! ZERO | tool-only | Map006 0/9 categories | Liminal Chamber arena (CC-BY interim wired) |
| 15 | SoulCalibur VI | tool-only | 0 | weapon fighters/arenas |
| 16 | Mortal Kombat 1 / Injustice 2 | tool-only | 0 | blood/reaction/facial systems |
| 17 | Yakuza / Like a Dragon + Judgment | tool-only | 0 | Heat actions, street arenas |
| 18 | Nioh / Nioh 2 | tool-only | 0 | stance/Ki system |

## Law enforced by the gate

- Generic fallback for a named fighter: **banned**, fails validation.
- Missing bytes stay **UNMAPPED explicit**; unknown extract extensions
  classify UNMAPPED, never guessed into a category.
- No pirated packs, no recorded decryption/AES keys (gate scans for
  key-like values; intake refuses key-like files).
- Tool-only routes cannot claim bytes in the registry until the owned
  install extract actually lands through intake with hashes.
- Retail material is internal reference with provenance; what ships is
  Western Heart identity reskin / clean-room / CC0.

## Files

- Registry: `game/data/source-import-18-20261226.json`
- Wiring/gate: `game/js/source-import-18.js`
- Test: `game/tests/source-import-18.test.mjs`
- Intake tool: `tools/source-import-18/intake.mjs`
  (`node tools/source-import-18/intake.mjs <route-code> <extracted-dir> [--copy]`)

## Proof

- `node game/tests/source-import-18.test.mjs` →
  `PASS routes=18 slots=108 heldPartial=7 downloadable=1 toolOnly=10 completePack=0 genericFallback=banned`
- Intake scanner exercised on a fixture extract folder (hash, classify,
  UNMAPPED explicit, key-like file refused) — output in PR body.

Merge green-only, never past red. — Muse Cape
