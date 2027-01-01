# Western Heart — OpenKumite wire-in — 2026-12-22

**Owner words (verbatim as relayed):** Dec22 18:01 CST "go get all
OpenKumite/MUGEN3D/Tekken7/8/everything mentioned, pull in wire up";
18:02 "pull movesets/animations/arena-building methods/systems/characters
stuff; actual models only if reskinning into WH characters — model fitting
identity/moveset/rig of WH character can come reskinned alternate attire.
Registry model->WH character/attire candidates fit evidence, no random
dumping"; 18:04 "also heat effects, camera effects, all different type
stuff pull Tekken etc he can't name".

**Basis:** board `docs/PROGRESS-BOARD-2026-12-21.md`, `AGENT_COMMS.md`,
engines wire order PR #1974 (main `d08017ca`), `docs/PIPELINE-LAW.md`
read before OpenKumite work. Approved material untouched: Pantera throws
APPROVED, announcer chain DEFAULT, roster 84/84 selectable, dynamic-clean
19/83, arena 49/49. **No board percentage moves.**

## Pulled + audited

OpenKumite **v0.11.0** (`github.com/openkumite/openkumite`, commit
`20af14ed`, MIT, copyright portvex) cloned and read this lane; not
built/run, no disc data held or pulled, no Rust vendored (PIPELINE-LAW:
engine systems only). Simulation (`kumite_sim`: deterministic 60 Hz,
mm units, renderer-free), hitboxes (animated volumes, hit≠push),
rollback (`kumite_net/driver.rs` Snapshot save/restore/checksum/step,
prediction, desync detection, silent re-sim), converter (own-disc →
glTF+JSON, resumable manifest fingerprint — **not wired**, solves neither
T7 unwired-15 nor roster-clean), cross-fight (arena supplies
floor/walls/lighting/music; shared-health rules **not** wired over WH
wrestling/announcer). FightingEngine: not out, Dec 25 plan stands,
embargo respected, no leak hunting.

## Wired (additive, WH-owned JS)

`game/js/kumite-core.js` + `test/kumite-core.test.mjs` (**9/9** `node
--test`, run on the new module; full-repo checkout/test was blocked by
the runtime execution-risk check this lane, same as PR #1974 recorded —
CI on the PR is the full-suite gate). Nothing imports it yet: **game.js
integration 0/1** is the named next gate, so no approved path changes.

- **Wired-here 6/14 systems:** deterministic 60 Hz integer-mm tick,
  snapshot/checksum, input-only replay (mutation diverges at the exact
  tick), rollback session (predict → late-confirm → silent re-sim →
  converges to lockstep checksum, desync named), per-frame hitbox
  volumes from frame data, **Heat** (meter/activation/drain/+15% —
  WH had no heat system; search 0 hits), hitstop 6f/4f (WH live table),
  KO slow-mo.
- **Event-only 8/14** (deterministic events; existing WH presentation
  consumes): rage (≤25%, `rage.js` keeps art/drive), camera
  shake/FOV-punch (`fight-camera-math.js`/`camdirector.js`), hit sparks
  (`hitfx.js`), KO + announcer cue (chain DEFAULT, plain toggle kept),
  particles (`gpu-particles.js`), lighting flash, sound cues, UI juice.
- **Movesets/animations:** move-table schema validator
  (startup/active/recovery/damage/level/hitbox) over held T7/T8 frame
  data; no new clips claimed. **Arena methods:** `validateArenaDef`
  contract (floor/walls/lighting/music + sim bounds); 49/49 untouched.
- **Reskin registry** (`docs/openkumite-wire-registry-2026-12-22.json`):
  Pantera template already-wired/untouched; T7 unwired-15 = candidates
  only, owner WH assignment owed, 0 models imported; OpenKumite
  fighters not imported (own-disc, systems only). No random dumping.

## Proof

`proof/openkumite-wire-dec22/kumite-core-60hz.mp4` +
`contact-sheet.png` — schematic sim debug view (not a game render),
eye-checked: HEAT orange tick 41, yellow hitbox volume overlapping the
hurtbox with spark at contact ticks 61/121/181, RAGE red, KO + slow-mo
+ announcer cue tick 181, per-tick checksums printed.

## Gaps / ranked next

1. game.js integration gate: drive one Pantera vs Tobi round through
   kumite-core pads/checksums side-by-side with the live loop; throws
   and announcer unchanged, owner eye verdict.
2. Event consumers: hitfx/camdirector/gpu-particles subscribe to the
   event stream (presentation only).
3. Owner WH assignment for unwired-15 → reskin/attire fit evidence per
   character (rig bones, proportions, moveset identity) before any model.
4. Dec 25 FightingEngine pull per PR #1974 plan. Online transport
   (WebRTC) only after 1–2; rollback core is ready for it.
