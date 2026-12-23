# DRAFT SUGGESTIONS ONLY — NOT IN GAME (owner verdict 2026-12-22)
> Repo suggestions only. Not roster/selectable; do not wire without explicit owner verdict. Art not liked by owner. Bases go to existing no-moveset characters best-fit by canon/bio instead. See docs/DRAFT-SUGGESTIONS-13-ORIGINALS-20261222.md.
> — Muse Cape (draft-suggestions lane)

# Western Heart — Base-assign lane C part 2: 6 NEW originals (2026-12-22)

Owner direction: create NEW WH-universe characters on the baked-but-unassigned
rig banks, reskin/replace models, keep rigs/animations. Source names below are
internal provenance only — display identity, face, costume, insignia and canon
are WH-original. Basis: `showcase-audit/` (FIGHTER-AUDIT-TEKKEN-20261222,
board 84 roster / 15 baked unassigned / wired 36/50).

## Honest denominators (this lane, denominator = 6)
- Designed (name/title/style/canon/reskin spec): **6/6**
- Concept showcase images (eye-checked, original art): **6/6** — concept only, 0/6 in-engine
- Replacement models built: **0/6** · rig/dynamic gate on new models: **0/6**
- Selectable in roster: **0/6** (registry `selectable:false`; FULL_ROSTER 84 untouched — no gate break, no other-lane overwrite)
- T7_MOVES wired: **0/6** (banks baked/gated upstream; wiring per UNWIRED15-JOIN, renamed)
- Frame-data held: **4/6** (leo/mar/kaz/mrz); **knm + nsd NO frame-data** — no frames/notation invented for them
- Owner verdict: **0/6**

| WH original | Title | Rig bank | Style | Frame data | Graph / baked clips | Overlay | Throws |
|---|---|---|---|---|---|---|---|
| MOTH VEIL (`mothveil`) | The Lantern Thief Soul | t7/knm | Veiled Short-Blade / Phantom Step | **NO** | 2309 / 730/731 | 185 | 8 pairs (7 contact, 1 release/quarantine-adjacent — verify) |
| SOLENNE BRAM (`solenne-bram`) | The Rooted Sun Soul | t7/leo | Root-and-Bell Bajiquan (Eight Extremes) | YES | 2258 / 634/634 | 167 | 5 pairs (5 contact) |
| BRONCO HALE (`bronco-hale`) | The Dust-Tackle Soul | t7/mar | Pit Vale Tudo / Dust Wrestling | YES | 2365 / 671/671 | 210 | 15 pairs (15 contact) |
| KADE VORNE (`kade-vorne`) | The Iron Verdict Soul | t7/kaz | Verdict Karate | YES | 2333 / 626/626 | 125 | 6 pairs (6 contact) |
| ELIO FENN (`elio-fenn`) | The Borrowed Crown Soul | t7/mrz | Warp-Blade / Borrowed Arsenal | YES | 2099 / 573/573 | 106 | 6 pairs (6 contact) |
| ZOFIA RENN (`zofia-renn`) | The Standing Law Soul | t7/nsd | Standing-Law Karate (stance karate) | **NO** | 2272 / 671/671 | 157 | 6 pairs (6 contact) |

## Wiring (safe, additive)
- `docs/suggestions/lane-c-originals-registry.js` — DRAFT `LANE_C_ORIGINALS` registry (moved out of game/js/, imported by nothing) (model:null, selectable:false).
- `test/base-assign-lane-c.test.mjs` — gate: 6 unique, banks exact, none selectable, knm/nsd frame-data flags.
- Promotion path per fighter: build replacement model on bank skeleton → dynamic/rig gate →
  T7_MOVES join wiring under WH move names → stance/reel/fight showcase in-engine → owner verdict →
  only then add to FULL_ROSTER (84→90 denominator change is an owner/board decision, not this lane's).

### MOTH VEIL — The Lantern Thief Soul
- **Land:** Palace of Dreaming (Mon-chien) — Water · **Style:** Veiled Short-Blade / Phantom Step · **Archetype:** Trickster / stance-teleport rushdown
- **Canon:** A paper-moth thief who steals lit soul-lanterns from the Dreaming Palace so the dead cannot find their way back to a face. She does not kill souls; she misfiles them. The trial calls her because one stolen lantern is her own, and she no longer remembers which face it lights.
- **Personality:** Soft-spoken, apologetic, ruthless. Bows before she cuts. Keeps every stolen name folded inside her sleeve.
- **Reskin/replace (keep rig+animations `t7/knm`):** REPLACE model: tall hooded veil of layered indigo paper-cloth, blank moth-eye mask (two pale discs, no animal ears, no fox imagery), silver throat-lantern, asymmetrical sleeve hiding the blade arm, bare lower legs with paper ankle-wraps. Short blade becomes a lantern-knife: broad, dull-edged, glowing seam. No source hair, mask, costume, insignia or colourway.
- **WH signature move names (design; wiring per join rows):** Lantern Cut, Moth Step, Folded Name, Sleeve Ambush, Dreaming Spiral, Misfiled Soul (throw)
- **Honesty note:** NO frame-data file held (audit): move names above are WH design names only; notation/frames must be sourced/joined before T7_MOVES wiring. 1 quarantined clip knm motbin_429 (FK 1.4e-05) stays quarantined.
- **Showcase:** `showcase/mothveil-concept.png` + `showcase/mothveil-card.png` (concept art, NOT in-engine/model proof)

### SOLENNE BRAM — The Rooted Sun Soul
- **Land:** Tree of Life (Ming-ken) — Wood · **Style:** Root-and-Bell Bajiquan (Eight Extremes) · **Archetype:** Stance pressure / elbow-shoulder power
- **Canon:** A bell-founder's apprentice from the Tree of Life who casts a small bronze bell for every soul that ripens and falls. She fights to hear what a soul sounds like when struck honestly — root first, then the bell. Her own bell has never rung.
- **Personality:** Warm, stubborn, embarrassingly sincere. Plants her feet, apologises to the ground, then drives an elbow through the argument.
- **Reskin/replace (keep rig+animations `t7/leo`):** REPLACE model: cropped ochre work-jacket with rolled sleeves, bronze bell at the belt (rings on stance entry — audio hook), root-braid hair tied with green cord, canvas wraps, heavy flat shoes. Broad shoulders, grounded stance silhouette. No source hair/face/costume/insignia.
- **WH signature move names (design; wiring per join rows):** Root Elbow, Bell Shoulder, Eight Extremes Advance, Sunrise Stance, Falling Fruit Palm, Cast Bell (throw)
- **Honesty note:** Overlay/frame join exists per audit counts; T7_MOVES still not wired — wiring follows UNWIRED15-JOIN rows for leo, renamed to WH names above.
- **Showcase:** `showcase/solenne-bram-concept.png` + `showcase/solenne-bram-card.png` (concept art, NOT in-engine/model proof)

### BRONCO HALE — The Dust-Tackle Soul
- **Land:** Plains of Chi-U (Shi-chieng) — Fire · **Style:** Pit Vale Tudo / Dust Wrestling · **Archetype:** Grappler / tackle-and-mount bully
- **Canon:** A pit-fighter from the scorched plains who believes every argument ends on the ground, where the dust decides. He tackled a Fire Tower priest mid-sermon and has been reborn apologising ever since — badly, and only with his forehead.
- **Personality:** Boastful, tender-hearted, zero impulse control. Cries at other people's victories. Headbutts his own shadow for practice.
- **Reskin/replace (keep rig+animations `t7/mar`):** REPLACE model: massive dust-wrestler build kept for rig proportions, rust-red open vest, bone-white hand wraps, cracked leather knee pads, shaved head with a single dust-streak, no tattoos copied from any source, no singlet/insignia. Mount/tackle silhouettes unchanged — identity is costume/face/voice, not the rig.
- **WH signature move names (design; wiring per join rows):** Dust Tackle, Mount Verdict, Forehead Sermon, Pit Clinch, Ground Confession, Plains Burial (throw)
- **Honesty note:** CONFLICT TO CLEAR: audit records a no-file pattern claim marduk→jotei (not an assignment). Bronco Hale is this lane's new-original assignment per owner direction Dec 22; jotei claim must be explicitly retired by owner before selectable. Overlay count conflict: audit table 210 vs INDEX 170 — denominator flagged, not blended.
- **Showcase:** `showcase/bronco-hale-concept.png` + `showcase/bronco-hale-card.png` (concept art, NOT in-engine/model proof)

### KADE VORNE — The Iron Verdict Soul
- **Land:** Octagonal Shrine Par-fang (Central Mountain) — Earth · **Style:** Verdict Karate · **Archetype:** Executioner / electric-uppercut punisher
- **Canon:** The shrine court's headsman: when a soul refuses reincarnation, Kade Vorne delivers the verdict that sends it back. He has executed his own past faces so many times he keeps their names in an iron ledger — and one page is blank, in his handwriting, dated tomorrow.
- **Personality:** Cold, procedural, quietly terrified of mercy. Speaks in verdicts. Never raises his voice; the uppercut does it.
- **Reskin/replace (keep rig+animations `t7/kaz`):** REPLACE model: shaved head, iron circlet, long charcoal court coat with crimson lining, one iron gauntlet (verdict hand), high collar, no source hairstyle/scar/costume/insignia, no devil/gene imagery (canon Law 1/2: no source-devil sense). Electric effect recoloured iron-white/red 'verdict spark', not source-purple.
- **WH signature move names (design; wiring per join rows):** Storm Verdict (electric uppercut), Ledger Palm, Court Advance, Iron Sweep, Blank Page, Headsman's Fall (throw)
- **Honesty note:** Canon guard: NOT a bloodline/devil-gene character; kit is moveset data only, identity is WH-original. T7_MOVES wiring follows kaz join rows, renamed.
- **Showcase:** `showcase/kade-vorne-concept.png` + `showcase/kade-vorne-card.png` (concept art, NOT in-engine/model proof)

### ELIO FENN — The Borrowed Crown Soul
- **Land:** Helix Palace (Yui-wang) — Metal · **Style:** Warp-Blade / Borrowed Arsenal · **Archetype:** Mobile weapons / warp punisher
- **Canon:** Heir to a ferry-throne in the Helix Palace who refused his crown and now borrows the weapons of dead fighters, returning each one with interest: a memory of his own. Every warp costs him a year he cannot account for. The arsenal is nearly full. He is nearly empty.
- **Personality:** Sleepy, kind, devastatingly casual about dying. Naps between rounds. Thanks opponents' weapons by name.
- **Reskin/replace (keep rig+animations `t7/mrz`):** REPLACE model: midnight ferryman coat with teal warp-seams, silver circlet worn as a bracelet (crown refused), mismatched borrowed-weapon silhouettes re-modelled as WH relics (oar-blade, bell-spear, ledger-axe), dark bob with teal underlayer. No source hair/face/costume/insignia or franchise weapon shapes.
- **WH signature move names (design; wiring per join rows):** Ferryman's Warp, Oar-Blade Return, Borrowed Bell, Crown Refused, Arsenal Interest, Last Ferry (throw)
- **Honesty note:** Warp/weapon-summon effects are WH 'borrowed arsenal' VFX (teal seams), not source crystal/armiger presentation. T7_MOVES wiring follows mrz join rows, renamed.
- **Showcase:** `showcase/elio-fenn-concept.png` + `showcase/elio-fenn-card.png` (concept art, NOT in-engine/model proof)

### ZOFIA RENN — The Standing Law Soul
- **Land:** Octagonal Shrine Par-fang (Central Mountain) — Earth · **Style:** Standing-Law Karate (stance karate) · **Archetype:** Stance karate / disciplined pressure
- **Canon:** Magistrate of the shrine's outer court, where souls queue to dispute their reincarnation. Zofia Renn hears every case standing, decides every case standing, and has never once sat in the judge's chair — sitting, she says, is how law becomes furniture.
- **Personality:** Formal, dry, incorruptible, secretly funny. Bows to opponents, then dismantles them like paperwork.
- **Reskin/replace (keep rig+animations `t7/nsd`):** REPLACE model: white formal gi-coat with crimson sash and gold court cord, long dark braid, bare feet with court ankle-cords, upright stance silhouette. No source hair/face/costume, no national/political insignia or office imagery.
- **WH signature move names (design; wiring per join rows):** Standing Verdict, Outer Court Stance, Paperwork Palm, Queue Advance, Seated Law Refused, Magistrate's Fall (throw)
- **Honesty note:** NO frame-data file held (audit) + nsb/nsc/nsd rotsm.arc byte-identical in GRE: throw-mask provenance must be verified, not assumed, before wiring. Move names are WH design names only.
- **Showcase:** `showcase/zofia-renn-concept.png` + `showcase/zofia-renn-card.png` (concept art, NOT in-engine/model proof)

## Blockers / owner calls
1. mar: retire/confirm no-file pattern claim marduk→jotei vs BRONCO HALE.
2. knm/nsd: source frame data before move wiring; nsd throw-mask provenance (rotsm.arc identical nsb/nsc/nsd).
3. knm quarantined clip motbin_429 stays quarantined.
4. mar overlay denominator conflict 210 (audit) vs 170 (INDEX) — reconcile upstream.
5. Concept PNGs are local `~/workspace/western-heart/base-assign/lane-c/showcase/`; binary upload to repo proof/ needs browser/batch route (snapshot push is UTF-8 only).

— Muse Cape (base-assign lane C)
