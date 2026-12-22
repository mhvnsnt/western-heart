# Western Heart — FightingEngine + OpenKumite evaluation — 2026-12-22

**Repo:** `mhvnsnt/western-heart` · **Board:** `docs/PROGRESS-BOARD-2026-12-21.md`
(task basis main `decefbd4`; main had moved 52 commits ahead when this lane
checked, so this landing is built on current main, not on `decefbd4`).
**Registry:** `docs/engines-registry-2026-12-22.json` (machine-readable twin of
this doc). **Rule for both engines:** accelerant only. Nothing here replaces
approved material — Pantera throws/rig (owner APPROVED PERFECT, locked floor),
announcer vocal chain DEFAULT ON with plain-voice toggle, arena real-asset
49/49. No board percentage moves on this doc; percentages move only on merged
proof, per the board.

## Owner research, verbatim as relayed 2026-12-22

> FightingEngine aka 3D MUGEN by Hanmin Cho/Min Yasa1, fightingengine.com,
> YouTube tag battle Jin vs Link/Shenlong/Yugo, free release announced 25 Dec
> 2026 (not out Dec22), native engine+online netcode, character/moveset
> management, import characters any game/own, train AI RL GPU, automatic
> extraction moves/framedata/hitboxes claimed, open-source promised.
> OpenKumite already out MIT Rust v0.10 github.com/openkumite/openkumite
> deterministic 60Hz rollback Tekken3/Tag/4 cross-fight own-disc conversion.

Owner direction for this lane: evaluate both for Western Heart 100%;
OpenKumite pull/audit systems (simulation/hitboxes/rollback/converter) and
wire what fits without replacing approved material; FightingEngine
watch/pull on the 25 Dec release day, audit license/source/import format from
public sources, plan roster/moves/announcer/arena import; honest
not-out-yet state, claims vs verified; legitimate routes only, no sign-in
homework, no purchases.

## Verdict in one paragraph

**OpenKumite is real, out, MIT, and auditable today** (v0.11.0 published
2026-12-21, newer than the v0.10 in the owner research; source read this lane
via the GitHub API, text only — nothing built or run). Its value to Western
Heart is **architecture, not assets**: a deterministic 60 Hz simulation split
from rendering, a rollback driver contract (save / restore / checksum /
deterministic step), input-only replays, animated hitbox volumes, and an
own-disc converter + pack-manifest/fingerprint pattern. Western Heart is a JS
game; OpenKumite is Rust + wgpu. **Do not port the game into it and do not
copy Rust into the JS tree.** Wire the contracts into Western Heart's own
match core in the order below, gated per piece.
**FightingEngine is not out.** As of 2026-12-22 there is no download, no
license text, no source, and no import-format spec in public sources — only
the site, the tag-battle video, the creator's devlog, and community reposts.
Everything beyond "free release announced for 25 Dec 2026" is a claim until
release day. The Dec 25 pull plan below is ready to execute that day; until
then it changes no Western Heart plan and blocks nothing.

## 1. OpenKumite — verified from source (2026-12-22)

Source: `github.com/openkumite/openkumite`, MIT (`LICENSE-MIT`, copyright
portvex), workspace version 0.11.0, releases v0.10.0 (2026-12-17) and
v0.11.0 (2026-12-21) with Linux/Windows/macOS/Android/web builds + SHA256SUMS.
Repository contains no game data; conversion runs on the player's device from
their own disc. That own-disc posture is the legitimate route and the only
route this lane endorses.

Verified systems (read in source/docs, not just README claims):

| System | Where | What is actually there |
|---|---|---|
| Deterministic sim | `crates/kumite_sim/` (28 files) | "Deterministic 60 Hz fight simulation driven only by the converted JSON game data (no renderer)"; `detmath.rs` portable float maths, `input.rs`, `melee.rs`, `crossover.rs`, tests `tekken_tag.rs`, `camera.rs` |
| Rollback / netplay | `crates/kumite_net/` (19 files) | UDP + WebRTC transports, room protocol, input prediction, rollback driver (`driver.rs`, ggrs =0.13.0 pinned) and lockstep driver with desync detection; `docs/engine.md` states the contract: save state + hashes must include every value the next tick reads, device I/O outside the callback, callback may run more than once per displayed frame |
| Hitboxes | `crates/kumite_game/src/soulcalibur2/collision.rs`, crossover docs | Animated hitboxes / weapon volumes, attack windows, paired throw poses; cross-fight adapter maps each game's buttons and uses the source discipline's attack windows |
| Cross-fight | `docs/crossover.md`, `crates/kumite_game/src/crossover/` | 2–4 player local, 2-player rollback online (experimental); fighters from Tekken 3 / Tag / 4, VF4E, DOA2, Bloody Roar 1–3, Tobal 2, Soulcalibur II in one match under shared health rules; arena supplies floor/walls/lighting/music |
| Converters | org repos, all MIT except `kumite_converter` Apache-2.0 | `ok_tekken3_converter`, `ok_tekken_tag_converter`, `ok_tekken4_converter`, `ok_tekken2_converter`, `ok_vf4_converter`, `ok_doa2_converter`, `ok_br1/2_converter`, `ok_tobal2_converter`, `ok_soulcalibur2_converter`, `ok_converter_common`; output is skinned glTF + PNG + JSON game data + WAV/FLAC; `convert_resumable` writes `manifest.json` with the fingerprint online play compares; interrupted conversion resumes |
| Game stages | README table | Tekken 3, Tekken Tag Tournament, Tekken 4 = full game; VF4E / DOA2 / Bloody Roar 1–3 = alpha; Tobal 2 = playable prototype; Soulcalibur II = native prototype. Own-disc only, exact disc revisions named (e.g. Tekken 3 USA SLUS-00402) |
| Replays | `app/src/replay.rs`, `crates/kumite_game/tests/replay.rs`, `tekken_tag_rollback.rs` | Matches saved as replays; replay seek tests; rollback tests incl. 2/4/8-input driver tests |

Claims vs verified for OpenKumite: the headline claims (deterministic 60 Hz,
rollback, own-disc conversion, cross-fight) are **backed by source layout,
pinned dependencies, tests, and dated releases**. Not verified this lane:
runtime behaviour (nothing was built/run — a fresh Western Heart checkout
failed the runtime execution-risk check this lane, so this audit is
API/text-only, same route the board already records for earlier lanes), and
frame-exact fidelity to the original games. Treat "1:1 as the original" as
the project's claim, not a measured fact here.

### What wires into Western Heart, in order (contracts, not code copies)

Board context: announcer 100%, menus/modes 100%, wrestling 8/8, arena
real-asset 49/49, Tekken 7 graph bases gated 35/35 (22,863 clips), roster
84/84 selectable with dynamic-clean 16/84 = 19.0%, playable-match proof
owner-judged separately. The gaps OpenKumite actually helps with are
**match-core determinism, hitbox data, replay, and eventually online** —
none of which is a current board zero, so this is upgrade-on-top work, never
a reason to pause roster-clean or unwired-15 work.

1. **Deterministic tick split (first, smallest, highest value).** Adopt the
   `kumite_sim` boundary in Western Heart's own JS: fight state advances in
   fixed 60 Hz ticks driven only by (state, both players' inputs, move
   data); rendering/animation/announcer read state, never write it. Gate:
   same input script replayed twice produces identical per-tick checksums
   for a full Pantera vs Tobi round; approved Pantera throws unchanged
   (checksum harness is additive, throws untouched).
2. **Snapshot / checksum / input-only replay.** Adopt the `kumite_net`
   driver contract: `save()`, `restore()`, `checksum()`, `step(inputs)` with
   the rule that the snapshot includes every value the next tick reads.
   Replay file = initial state + per-tick inputs + checksums, nothing else.
   This also gives the 60 Hz frame audit a deterministic re-run route.
   Gate: recorded replay re-simulates to identical checksums; a one-input
   mutation diverges at exactly the mutated tick.
3. **Hitbox volumes from held data.** Adopt the animated-volume model
   (per-move, per-frame attack volumes + pushboxes, attack windows from
   frame data) populated from data Western Heart already holds: Tekken 7
   frame data / contacts (`contacts.json` per graph base) and Tekken 8
   frame data 43/43. No new extraction claimed; volumes are authored from
   held frame/contact data and eye-checked against the locked Pantera
   throw reels. Gate: hitbox debug view over Pantera throws matches the
   approved contact frames; no approved clip changes.
4. **Rollback online (after 1–2 pass).** GGRS-style prediction/rollback on
   top of the snapshot contract, 2-player first, WebRTC transport pattern
   from `kumite_net` (room + matchbox-style signalling is a design
   reference, not a dependency to copy). Gate: two-client local test with
   injected latency, zero desyncs over a full match, announcer chain and
   arena untouched. Online is a new mode; it does not gate the seven items.
5. **Converter / pack-manifest pattern (reference only).** The
   `convert_resumable` + `manifest.json` fingerprint pattern is the model
   for any future own-disc pack Western Heart ships (resumable steps,
   fingerprint compared before online play, no game data in the repo).
   The Tekken 3/Tag/4 converters themselves do **not** solve Western
   Heart's named gaps: unwired-15 needs Tekken 7 graph bake + owner WH
   assignment, roster-clean needs rig/weight fixes to the Pantera standard.
   Do not present OpenKumite conversion as progress on either.

Explicitly **not** wiring: Rust/wgpu renderer, console-format decoders,
alpha-game fight logic (VF4E/DOA2/Bloody Roar), cross-fight shared-health
rules over Western Heart's wrestling/announcer systems, and any converted
game data (none held, none pulled, own-disc only if the owner ever directs
a pack).

## 2. FightingEngine — claims vs verified (2026-12-22, not out)

Public sources checked this lane: `fightingengine.com`, the YouTube
tag-battle video (`Lko4SWLXVEU`, description dated in search index
2026-12-20 crawl), creator devlog `hanmincho.com/my-own-3d-fighting-game.html`,
and community reposts (MUGEN Multiverse forum 2026-11-04, Facebook/Instagram
reels Nov 2026). No sign-in, no purchase, nothing downloaded — there is
nothing to download yet.

| Claim | Source | State 2026-12-22 |
|---|---|---|
| Free release 25 Dec 2026 | YouTube description: "FightingEngine will be released as FREE 3d fighting game engine on 25 December, 2026"; forum + reposts agree | **Announced, not out.** Site today says only "released for free soon" |
| Native isolated engine, build your own fighting game, create any characters | fightingengine.com (crawled 2026-12-22) | Claim on official site; no build to test |
| Online netcode | Forum summary of site + video overlay text "Fully native engine + online netcode" | Claim; no protocol/rollback detail public |
| Character/moveset management | Forum summary of site | Claim; no format spec public |
| Import characters from any game or add your own | Video overlay + reposts; tag battle shows Jin / Link / Shenlong / Yugo (Tekken / Zelda / Bloody Roar) with wireframe hitboxes, 34-hit / 176-damage combo | Footage is consistent with imported models+moves in one engine; **how** (format, rig requirements, moveset authoring) is not public |
| Train your own AI, RL environment, GPU compatible | Video overlay; site: began as a faster environment for the creator's Tekken AI project | Origin story corroborated on site; RL API not public |
| Automatic extraction of moves / frame data / hitboxes | Author replies in repost comments (second-hand) | **Weakest-sourced claim.** No primary spec found; treat as unproven until release |
| Open-source | Author replies in repost comments ("code will be open-source") | **Promised, not published.** No repo, no license text found 2026-12-22 |
| Hitboxes/pushboxes, frame advantage, high/mid/low, directional evasion, reaction branches, air-combo catch-height blending, occlusion fading, weapon system | Creator devlog (primary) | Credible devlog detail with formulas (e.g. air-reaction offset fade over 75.8% of clip); still pre-release, unverifiable against a build |

Honest state: a real-looking pre-release engine with a dated free-release
announcement and a thoughtful devlog, wrapped in community hype that runs
ahead of the primary sources. The two claims Western Heart cares most about
— automatic moves/frame-data/hitbox extraction and open source — are exactly
the two with no primary documentation yet.

### Dec 25 release-day pull plan (execute 2026-12-25, legitimate routes only)

1. **Watch:** fightingengine.com + the YouTube channel + any repo link the
   site/video description posts that day. No sign-in homework: if the
   download sits behind an account wall, record that fact and use only a
   public mirror the creator links; no purchases, ever, for this evaluation.
2. **Pull + hash:** download the free release exactly as published, record
   URL, byte size, sha256, version/date strings; land the hash + provenance
   in this registry before running anything. Scan before execution; first
   run in isolation, no Western Heart assets in the same folder.
3. **License/source audit (before any import):** read the shipped license
   text verbatim — free-to-use vs open-source are different things; record
   whether source is included, under what license, and whether character
   packs made with it can ship in Western Heart. If no license ships, the
   engine is evaluation-only until terms are public. Do not give the
   creator specifics of Western Heart in any outreach.
4. **Import-format audit:** document the character package format from the
   release itself (model format, skeleton/bone naming, animation format,
   moveset/frame-data/hitbox files, stage format, announcer/audio hooks if
   any). Test the automatic-extraction claim against one known quantity:
   a character whose frame data Western Heart already holds, compared
   number-for-number.
5. **Pilot import, Pantera first, approved material untouched:** import
   Pantera (rig + one throw + stance/walk) into FightingEngine as a
   throwaway pilot pack; eye-check against the approved throw reel
   (contacts, facing, clean model through the animation). Western Heart's
   own build does not change. Pass = contacts/facing/cleanliness match;
   fail = named defects, pilot struck, no roster work follows.
6. **Roster/moves/announcer/arena import plan (only if pilot passes):**
   roster = per-fighter pack from held GLB + bank, gated by the existing
   dynamic-clean standard (16/84 today — FightingEngine does not fix rigs);
   moves = moveset files generated from held Tekken 7/8 frame data, never
   re-extracted by an unproven tool; announcer = chain-default clips mapped
   to engine triggers if hooks exist, plain-voice toggle preserved, Sun Ra
   canon unchanged; arena = one real-asset stage (49/49 set) as pilot,
   crowd/lighting compared side-by-side. Each piece lands as its own gated
   proof or not at all.
7. **Report same day:** claims-vs-verified updated with release evidence,
   registry + board + AGENT_COMMS appended, staging swept. If 25 Dec passes
   with no release, record that plainly and re-check weekly — no chasing,
   no substitute engine presented as FightingEngine.

## Ranked next steps

1. **Deterministic tick + checksum harness** in Western Heart's match core
   (OpenKumite contract, own JS), gated on Pantera vs Tobi replay identity.
   This is the one piece that also strengthens the 60 Hz audit.
2. **Hitbox debug volumes from held frame/contact data**, eye-checked over
   the approved Pantera throw reels; no approved clip changes.
3. **Dec 25 FightingEngine pull** per the plan above; license first, pilot
   Pantera only, nothing replaces approved material.
4. **Rollback online** only after steps 1–2 pass; new mode, does not gate
   the seven board items.
5. Roster-clean (16/84) and unwired-15 bake/assignment continue on their
   existing routes — neither engine is a shortcut for them, and neither
   board percentage moves until their own proof lands.
