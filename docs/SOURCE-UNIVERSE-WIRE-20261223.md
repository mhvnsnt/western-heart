# Western Heart — Source-universe wire, rest-of-list lane (2026-12-23)

PR #2018 whole list, priority order. Coordinated lanes NOT duplicated:
Def Jam / Urban Reign / Tekken 8 / Nioh / DOA stay with their lanes
(registry rows marked `other-lane`). Owner authorized modding
extracted/decoded + already-created internet material to fill gaps;
retail extracted assets remain internal-reference only per PR #2018
rights rule, so retail rows wire as clean-room systems (WH-original
code from documented design shape) and asset extraction is named as a
blocker where it is not held — never faked.

## Denominators (43 registry rows, machine-readable in
`docs/source-universe-registry.json`)

- **system-wired 28/43** — clean-room system in
  `game/js/source-universe.js`, covered by
  `test/source-universe.test.mjs` (10 tests). Importable and tested;
  hooking each resolver into the live fight loop is the next
  integration step and is NOT claimed here.
- **held 3/43** — assets verified on main, retarget/conversion owed:
  KayKit+Quaternius CC0 (UAL glTF+FBX, KayKit parts/accessories),
  Kenney CC0 + ambientCG CC0 PBR (Poly Haven 0 held, HDRI pull open),
  CMU Mocap 16/2,605 fighting BVH.
- **blocked 8/43** — exact blockers in registry: Mixamo (Adobe ID +
  packed-only), Footsies/Botsies (GPL study-only), MediaPipe/FreeMoCap
  (tool/footage), Godot sidecar (tooling decision), ActorCore + AI
  mocap (paid, $0 rule), Sekiro/Elden/DMC/Bayonetta/NG decoded anims
  (timing-study only, none held), skip-for-shipping row (licenses).
- **other-lane 4/43** — DOA holds, Def Jam, Nioh, coordinated-lanes row.

By priority: P0 9 rows (5 system-wired incl. pre-existing Fire Pro
F1–F12/F3, 2 held, 1 blocked Mixamo, 1 other-lane DOA) · P1 17 rows
(12 system-wired, 1 held CMU, 2 blocked, 2 other-lane) · P2 15 rows
(11 system-wired, 4 blocked) · skip 1 · coord 1.

## Wired this PR (priority order)

P0: AKI grapple grammar (weak/strong×direction, spirit, reversal
window, limb damage/submission) · procedural layer (two-bone IK,
look-at, breathing, spring bone, directional hit impulse) · CC0
registry with verified held paths · Yakuza-shape heat grammar
(prop×style, extends `spirit-actions.js`) + style switch · WWE/AEW
entrance beats + announcer spot-call queue.
P1: SoulCalibur 8-way run/ring-out/guard impact · VF frame advantage
+ punish finder · Bloody Roar form-transform gate · Sifu posture/parry
· God Hand custom combo chains · AAW spot-calls/creator validation ·
Ikemen-shape trigger evaluator · GGPO-pattern rollback ring +
checksum · Skyrim skills-by-use · Persona confidant availability ·
Nemesis-shape seeded rival generator (patent caution) · Spore
part-grammar CAW derivation.
P2: armor-break · team-up attack · 4P arena scoring · weapon-duel
stance · free-roam grapple positions · sidestep weapon counter ·
dojo drill · crowd wave · created-fighter validation · brawler-mode
blueprint. Sleeping Dogs env finishes covered by heat grammar.

## Honest gaps / next steps

1. Fight-loop integration per resolver (this PR = systems + tests +
   registry, not loop hookup).
2. Retarget Quaternius UAL + CMU BVH (16) to WH skeleton — stance
   fallback fix; KayKit anim pack itself not held (parts/accessories are).
3. Poly Haven HDRI pull; Mixamo Adobe-ID packed-only pull.
4. Fire Pro real values blocked on owner-PC `Assembly-CSharp.dll` +
   saves; Yakuza/Skyrim/Spore retail data blocked on owner-PC files.
5. Deterministic sim split before rollback goes live in netplay.

Proof: `docs/source-universe-wire-proof.png`,
`test/source-universe.test.mjs` (10 passed locally, node).

— Muse Cape (source-universe wire lane)
