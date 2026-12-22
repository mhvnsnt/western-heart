# Xbox / Steam verified inventory — what each title supplies Western Heart (2026-12-21)

Owner instruction relayed 2026-12-21 02:58 CST: verified Xbox/Steam inventory
shared to Western Heart; no own sign-ins in this chat (saved/browser sign-ins
handled via main chat); pull Western Heart needs, land proof. Nothing held
hostage locally; everything pushed to the repo.

Companion machine-readable manifest:
`docs/xbox-steam-inventory-western-heart-2026-12-21.json`
Cross-repo source registry: `mhvnsnt/Bannon-game`
`docs/XBOX_STEAM_MODDING_REGISTRY_2026-12-20.md`
(blob SHA bb19fe931cc7d365dd3052068db6b32af7463ed3, read 2026-12-21).
Western Heart base read for this doc: main
`01b2574c314d7e01c633395aba85c4c1dcaf071c`.

## Honest state law

**Owned is not in hand.** "Verified owned" below means the title was verified
in the owner's Xbox/Steam library by the main chat. It does NOT mean game
files are extracted, in this repo, or wireable today. "Held in repo" means
material verified present in an owner repo path named here. Never claim a pull
that is not verified in a repo with manifest/hash/read-back.

## Verified inventory (source: main-chat verification, relayed 2026-12-21)

### Xbox
| Title | Edition / packs | Supplies Western Heart | State |
|---|---|---|---|
| WWE 2K26 | Monday Night War Edition + Season/Ringside packs 1-6 + Street Fighter pack | Wrestling systems: paired grapple/strike banks, ring/arena/crowd, create-a-fighter parts, entrances, referee logic reference | Owned on Xbox; retail files NOT in hand from Xbox copy. Held 2K material lives in owner repos (below). Extraction route is PC/Steam copy + CakeTools/CakeView per Bannon registry, or already-held banks. |
| GTA VI | Ultimate | World/layout reference: Leonida layout, stage/world dressing reference, Save Garage catalogue/schema | Owned on Xbox. Held material = saves/layout/catalogue/schema only; 0 RAGE code/meshes/animation clips held. Xbox package is encrypted; no readable RPF9 archive held. |
| UFC 6 | Ultimate | Striking/grappling reference: clinch, takedown, ground game, stamina/health systems reference | Owned on Xbox; no held retail files verified in repos. Frostbite extraction (Frosty/FMT) unverified for UFC until tested against an owned install. |
| TEKKEN 8 | Standard edition (owner 2026-12-21 22:51 CST: just bought on Xbox, Standard so far; will get the pass another way later — DLC/pass characters NOT owned yet) | Next-gen fighting supply/reference: moves/animations, characters, arenas/stages, and Heat/engager systems reference for Western Heart roster/moveset expansion beyond the Tekken 7 base | Owned on Xbox (Standard); owned is not in hand — Xbox install is encrypted, no readable install or T8 files held in any repo. Extraction route: Tekken 8 modding-community tools/data (UE5 pak / FModel-style routes) and/or a readable owned-copy install supplied via main; never claim T8 meshes/clips pulled until verified in a repo with manifest/hash/read-back. DLC characters not owned yet — do not plan on pass content until the owner confirms the pass is acquired. |
| Game Pass Ultimate | subscription, active to Jan 12, 2027; Series X on account | Access route to additional titles while subscribed | Active to 2027-01-12 per owner addendum 03:01 CST. Subscription access is not ownership and not files in hand. |

### Steam
| Title | Supplies Western Heart | State |
|---|---|---|
| TEKKEN 7 | THE base: skeleton-exact rig, movesets, character models, stages, customization parts | Owned on Steam. Held: `mhvnsnt/teardown-tekken7`, Tekken 7 SK_CH_* GLBs in owner repos, and in this repo `game/assets/models/` (80 entries read 2026-12-21), `game/assets/*_moves.json`, `teardown/TEKKEN-TEARDOWN-SPEC.md`, `teardown/TEARDOWN-PART-E-WIREABLE-INVENTORY.md`. Route for more: own Steam paks -> FModel/UModel glTF, skeleton-exact, never guessed mapping. |
| WWE 2K22 (nWo edition) / 2K20 Digital Deluxe / 2K19 Digital Deluxe | Wrestling banks/arenas/parts from earlier generations; 2K19 arena batches already worked in Bannon-game | Owned on Steam. Held work: Bannon-game `docs/ARENA_2K19_BATCH1_2026-12-15.md`, `ARENA_2K19_BATCH2_2026-12-15.md`, `LANE4_RETARGETED_2K19_2026-12-15.md`. |
| Wrestling Empire | Wrestling systems reference: booking, match flow, career structure | Owned on Steam; systems reference only, no files pulled. |
| Fire Pro Wrestling World | Wrestling logic reference: CPU logic, match pacing, edit/wrestler creation | Owned on Steam; held work: Bannon-game `docs/FIREPRO_BATCH_2026-12-15.md`. |
| Gang Beasts | Physics reference: floppy-body grappling, throw/climb physics feel | Owned on Steam; reference only, no files pulled. |

Steam account `vil3m`, 90 licenses (owner addendum 03:01 CST), including
Brawlhalla. No GTA on Steam — GTA VI is Xbox-only in this inventory; do not
plan a Steam GTA extraction route. Steam Mobile approval is only for a cloud
re-check; ownership is already verified and no code is needed. Memory-only
titles (e.g. Toribash) are NOT listed as verified here; add them only when
the main chat verifies them in-library.

Main chat already broadcast this inventory + saved-browser access to So Real,
God Molecule, Cape Jones, Western Heart, Bannon, M-Endorphin and XXXSL.
Western Heart lane uses saved sign-ins via main/browser; no own sign-in
homework in this lane.

## Update 2026-12-21 22:51 CST — TEKKEN 8 Xbox Standard owned

Owner bought TEKKEN 8 on Xbox on 2026-12-21. Edition is **Standard so far**;
the owner will get the pass another way later, so **DLC/pass characters are
not owned yet** — no agent may list pass characters/content as owned or plan
extraction of them until the owner confirms the pass is acquired.

Western Heart mapping: moves/animations and characters (roster/moveset
expansion beyond the Tekken 7 base, incl. any T8-only fighters in the
Standard roster), arenas/stages reference, and Heat/engager systems
reference. Honest state: **owned, not in hand** — the Xbox install is
encrypted and no readable T8 install, meshes, or animation clips are held in
any owner repo. Extraction routes when needed: (1) Tekken 8 modding-community
tools/data (UE5 pak / FModel-style extraction routes the community uses),
landed with manifest/hash/read-back; (2) a readable owned-copy install
supplied via main chat. Xbox copy alone does not yield files. Tekken 7
remains the wired base (board item 3, 35/35 graph bases gated); T8 is a
supply/reference addition, not a base swap, until the owner directs one.

## Already held / wireable for Western Heart (verified paths, 2026-12-21)

- Tekken base in this repo: `game/assets/models/` (Pantera, Cape Jones, King
  Tyrant, Jin, Lili, Baek, etc.), moves JSONs (`king_moves.json`,
  `heihachi_moves.json`, `bryan_moves.json`, `yoshimitsu_moves.json`,
  `xiaoyu_moves.json`, `gunjack_moves.json`, `demonio_moves.json`),
  `moveset-library/` (MANIFEST, MOVES-LIBRARY, HIT_REACTIONS, clips,
  movesets), `teardown/` Tekken teardown set (77 entries).
- Stages in this repo: `game/assets/stages/` (eastern-mind, mat-legends,
  no-mercy, pink-narwhal, sf-ex, sunra, t3, ur), `stages/cape-house/`.
  Arena drafts only under `arenas/drafts/` — real 2K ring/arena/crowd kit is
  still a need (below), not held here yet.
- WWE/wrestling held in owner repos: `mhvnsnt/Bannon` (archive),
  `mhvnsnt/Bannon-game` (working; arena batches, retargeted 2K19, Fire Pro
  batch, Xbox/Steam registry), `mhvnsnt/WWE-2k-repo`,
  `mhvnsnt/WWE-2k26-bf100-wave2`, `mhvnsnt/wwe-wrestler-models`,
  `mhvnsnt/M-Endorphin` (dynamic-physics wrestling; registry 2,479).
- GTA held: `mhvnsnt/chimera-save-garage` et al. — saves/layout/catalogue/
  schema only, as stated above.
- Announcer pack (owner voice, Sun Ra canon) lands via PR #1933 separately;
  this doc does not duplicate or touch that lane.

## Western Heart needs, ranked, with exact route + blocker

1. **Tekken 7 skeleton-exact completeness** (every roster skeleton/moveset
   the game uses, WH_Skeleton bind matrices byte-identical per
   `ASSET-PIPELINE.md`). Route: own Steam TEKKEN 7 paks -> FModel/UModel
   glTF + textures -> graft by joint name, validator + material audit +
   side-by-side renders. Blocker: needs main-chat Steam session/install
   access; no sign-ins in this lane.
2. **WWE 2K26 paired animation banks** (grapple/strike pairs with exact
   pairing/facing/contact) for wrestling systems. Route: already-held banks
   in Bannon/Bannon-game first; bf01 extraction (bakedfile01 + Oodle +
   Aurora + key) per Bannon registry. Blocker: extraction lane + gates;
   Xbox copy alone does not yield files.
3. **Real ring/arena/crowd kit** (2K-parts arena, textured shell, crowd,
   referee) replacing drafts. Route: held Bannon-game arena material +
   2K19 batches -> convert -> texmap -> in-game proof. Blocker: shell
   texture conversion + wiring proof, not ownership.
4. **Create-a-fighter parts library** (WWE parts taxonomy fitted per body).
   Route: held pac/ch material in owner repos -> parts registry -> fitted
   proof worn. Blocker: fitting/gate work.
5. **UFC 6 striking/grappling reference capture** (systems/feel, then files
   only if extraction verifies). Route: reference study now; Frosty/FMT
   test only against an owned install supplied via main. Blocker: UFC
   extraction unverified; Xbox copy encrypted.
6. **GTA VI world/layout reference for stages** (Leonida layout dressing).
   Route: Save Garage layout/catalogue already held; readable own-copy
   install required for meshes. Blocker: no readable RPF9 archive held;
   never claim GTA meshes pulled.
7. **Fire Pro / Wrestling Empire systems wiring** (CPU logic, pacing,
   booking flow) as design reference into match flow. Route: docs already
   held (Fire Pro batch); implement + playtest. Blocker: none for reference;
   code work only.
8. **Gang Beasts physics feel** for grapple/throw variance on top of
   source-exact animation (M-Endorphin layer). Route: reference + physics
   tuning with cleanliness gates. Blocker: none for reference.
9. **Street Fighter pack content (WWE 2K26 DLC)** — parts/attires reference
   once a PC extraction route exists. Blocker: same as #2.
10. **Game Pass catalogue sweep** for other fighting/wrestling titles while
    subscribed. Route: main-chat library check. Blocker: main-chat session.
11. **TEKKEN 8 (Xbox Standard, owned 2026-12-21) moves/characters/arenas**
    as expansion supply beyond the Tekken 7 base. Route: modding-community
    UE5 pak/FModel-style extraction and/or readable owned-copy install via
    main, gated under the locked Pantera standard before wiring. Blocker:
    Xbox install encrypted, no readable files held; DLC/pass characters not
    owned yet (pass to be gotten another way later, per owner).

## Rules carried with this inventory

- No sign-ins, purchases, or pirated downloads in this lane. Extraction only
  from the owner's own copies via documented routes when main supplies
  access. No passwords/keys/credential values in repos, ever.
- Source-exact first, physics/variants on top; exact pairing/facing/contact
  from files; only file-given names; unknown stays unknown.
- Models stay clean every frame; gate FAIL is never shown as progress.
- Land in repo main same session with manifests/hashes, verified by
  read-back; nothing hostage locally; sweep staging after verification.

## Proof for this landing

- This doc + JSON manifest landed by PR, merged to main, read back from
  origin/main (merge commit recorded in PR + report to owner).
- Inventory source labeled (main-chat verification relayed 2026-12-21);
  held paths above were read from the repos on 2026-12-21, not assumed.
