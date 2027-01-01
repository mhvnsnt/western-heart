# Western Heart — other games fully extracted/decoded/decrypted denominator (2026-12-26)

— Muse Cape

## Direct answer

Tekken 8 is not the only missing source, and no other game has a legal,
complete, already-converted drop-in pack either: **0/18**. The modding
communities already solved the extractors/decoders/converters for every
route below. What is missing is source bytes: **7 held-partial** (batch
now, no install), **1 downloadable**, **10 tool-only** (converter ready,
readable owned PC install is the unlock — Xbox copies are encrypted and
cannot be read). Once bytes exist, **8/9 stages are automatic**:
extract/decode → canonical mesh/skeleton/clip/graph → bone-role map →
FightingEngine retarget_bridge → exact input/name join
(states/cancels/reactions/throws/targeting) → WH identity reskin →
character/stage bundle → headless every-input proof. Only owner eye
verdict is human. That replaces per-fighter hand-tooling.

Companion: Tekken 8 (frame 43/43 held; mesh/clip/rig/arena/facial/voice
bytes 0) is the T8-full-pull lane, same unlock.

## Denominator: 18 finish-critical routes

| Game | Pri | Status | WH need | Held | Missing bytes | Community extractor/converter | Unlock |
|---|---|---|---|---|---|---|---|
| Tekken 7 / TTT2 / Tekken 3 | P0 | held-partial | most assigned bases, reactions/throws/targeting | graph 51/51 codes, large clip banks, T3 1989 anims | exact joins for remaining rows; T8-quality replacements | held motbin/graph + TKMovesets2 | none - batch exact-name join now |
| Dead or Alive 6 / 5 | P0 | held-partial | holds/strike-throw-hold, Critical Stun, Danger Zones, Christie-adjacent motion | DOA6 12816 clips, DOA4 GLBs | number->move map, fight-move wiring 0/12816 | rdbtool + g1mtools / Project-G1M (g1m/g1a) | build number->move map from held data; owned PC for gaps |
| Urban Reign | P0 | held-partial | bf-* stub fighters (23 stub kits) | 944 motions, 529 inputs wired | 461 blocked-unproven inputs, name proof | held motdat + PCSX2 capture for 87 name-only | name-proof batch, no new install |
| AKI No Mercy / VPW2 | P0 | held-partial | grapple grammar, Cain/wrestling | 5762 clips wired, converter built, 1395 named moves | identity/retarget completion | held AKI converter | none - batch retarget now |
| Def Jam: Fight for NY | P0 | held-partial | style kits, blazin, arena/crowd | 10734 files, 1082 style rows wired | playable clips 0: .orl/.ord motion decode | held WAZA converter; .orl/.ord decoder owed | decoder work on held bytes, no install |
| Fire Pro Wrestling World / KOC2 | P1 | held-partial | CPU logic/personality, priority attacks | F3 wired 28 fighters/58 chains, KOC2 5090 clips/2926 moves | full CPU/sim wiring | held data | none - wire now |
| Samurai Shodown V/VI (Kusaregedo) | P0 | held-partial | Burger Yokai forms | 819 sprites, 361 actions, frame data | 3D clip bytes 0 - no 3D Kusaregedo exists in any SamSho | held MUGEN/SSVI decode | retarget timing/hitboxes onto Burger 3D body; no install can give 3D |
| KayKit / Quaternius / CMU CC0 + Mixamo | P1 | downloadable | ship-safe generic motion, auto-rig fill | catalogued | download + pack | direct download | pull now; never label as named retail moveset |
| Street Fighter 6 | P0 | tool-only-owned-pc | Charger=Blanka, Kronos=Zangief clips/rigs | frame/audit data only, clip bytes 0 | mesh/rig/clips/facial/arena bytes | REE.PAK.Tool/RETool + RE Mesh Editor/Asset Library + MMDK moveset dictionary | readable owned PC SF6 install |
| King of Fighters XV | P0 | tool-only-owned-pc | Deathfang=Iori | audit only, clip bytes 0 | mesh/rig/clips bytes | FModel/umodel (UE4) | readable owned PC KOF XV install |
| Virtua Fighter 5 R.E.V.O. | P0 | tool-only-owned-pc | Bannon=Jeffry | audit only, clip bytes 0 | mesh/rig/clips; Dragon Engine .par decode proof | Dragon Engine .par route (RGG modding tools) | readable owned PC VF5 install |
| Naruto Ultimate Ninja Storm | P0 | tool-only-owned-pc | Koreshi=Kakashi | audit only, clip bytes 0 | mesh/rig/clips bytes | FModel/umodel (UE4) | readable owned PC Storm install |
| WWE 2K26 (+2K25/24 back-catalog) | P0 | tool-only-owned-pc | Cain=Undertaker, wrestling, entrances, announcer, crowd, CAW, arenas | BANNON-lane extracts partial; WH clip bytes not complete | full models/rigs/moves/entrances/arenas/announcer | CakeView/CakeTools + WWE2K_MDL Blender addon + Gorilla Model Formatter (2K19-25->2K26) | readable owned PC WWE 2K26 install (Steam); Xbox copy is encrypted |
| Dragon Ball Sparking! ZERO | P0 | tool-only-owned-pc | Liminal Chamber Map006 arena 9/9 categories | interim Sketchfab CC-BY china reskin wired; Map006 bytes 0/9 | Map006 geometry/materials/lighting/collision/breakables/audio/fx/data/spawn | umodel UE5.1 + FModel (morphs) + SZModLib/StageAPI | readable owned PC Sparking! ZERO install |
| SoulCalibur VI | P1 | tool-only-owned-pc | weapon fighters, arena, ring-out | 0 bytes held | mesh/rig/clips/arena | FModel/umodel UE4.17 | readable owned PC SCVI install |
| Mortal Kombat 1 / Injustice 2 | P1 | tool-only-owned-pc | blood/fatal reactions, arena interactables | liquid-gamefx clean-room only, bytes 0 | mesh/rig/clips/facial/arena | umodel ACL build + custom UE (MK1), Gildor IJ2 tools | readable owned PC MK1/IJ2 install |
| Yakuza / Like a Dragon + Judgment | P1 | tool-only-owned-pc | Heat actions, street arena density, brawler grammar | teardown docs only, 0 game data | chara/motion/stage .par bytes | Dragon Engine .par + GMT/GMD loaders, RGG modding wiki structure | readable owned PC LAD/Judgment install |
| Nioh / Nioh 2 | P1 | tool-only-owned-pc | stance/Ki, yokai motion | 0 held / 0 wired | g1m/g1a mesh+anim bytes | Project-G1M (same Koei Tecmo g1m family as DOA6) | readable owned PC Nioh install |

Machine registry: `game/data/other-games-extract-denominator.json`
Gate: `game/tests/other-games-extract.test.mjs`

## Not needed as clip sources (do not chase installs)

Skyrim, Sifu/God Hand, Bloody Roar, Persona/Nemesis/Spore are
systems/grammar reference only — docs/teardowns already cover them.
Burger forms come from Bob + Kusaregedo timing retargeted onto Burger's
own 3D body; no 3D Kusaregedo exists in any Samurai Shodown to extract.

## Merge/finish order (fastest first)

1. **Now, no install:** batch held-partial 7 — T7 exact joins, DOA
   number→move map, Urban Reign 461 name-proof, AKI retarget, Def Jam
   .orl/.ord decode on held bytes, FirePro/KOC2 wiring, Kusaregedo→Burger
   body retarget. Plus CC0/Mixamo pull.
2. **One PC-install day unlocks 10 routes at once:** SF6, KOF XV, VF5,
   Storm, WWE 2K26, Sparking! ZERO, SCVI, MK1/IJ2, Yakuza, Nioh 2
   (+ Tekken 8). Each is one extractor run for the whole roster/arena
   set, not per-move work.
3. Every route: UNMAPPED explicit until bytes land, generic fallback
   banned, headless every-input proof + owner verdict before perfected.

## Rights

Retail extracts are internal reference with provenance. Shippable output
is Western Heart identity, clean-room systems, CC0/licensed material.
No encryption keys are recorded in this repo.

— Muse Cape
