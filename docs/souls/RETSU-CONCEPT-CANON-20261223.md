# Retsu — owner concept art canon (2026-12-23)

Owner (V) uploaded concept art and is generating the model in Tripo 3D himself.
This design is now Retsu's canon look. It supersedes the placeholder state
(Bryan donor body, `game/assets/models/retsu-body.glb`) and the earlier
text-only description (charcoal/molten-crack destruction sprite) — the dark
charcoal read survives, now as blackened samurai armor.

## Identity (unchanged canon)
- RETSU 烈 — Nine Souls fragment, violence/intensity itself, Destruction
  room, Metal. Vessel is **Skull** (demon paint).
- Moves owner-locked 2026-12-23: **Retsu = Gigas** (everything that comes
  with him — animations, hit effects). Skull sole Bryan. PR #2031.
- No generic Jin/Steve/Bryan fallback. Zui sole Steve, Demonio sole Jin.

## Design — base form (`concept/retsu-base-tpose.jpg`, T-pose)
- Dark/blackened samurai armor, full plate: spiked pauldrons, lamellar
  skirt tassets, rope belt, armored greaves/boots, clawed gauntlets.
- Horned demon helm: tall curved purple-black horns, long black hair,
  masked face, **glowing purple eyes with purple flame/energy trails**
  (effect layer, not baked into mesh — same rule as Rin aura).
- **Chest face** — the signature: torso is a second face.
  - Two round target eyes on pecs: blue/yellow/red concentric rings.
  - White glowing orb between/above them (third eye / core).
  - Gold nose at sternum.
  - Vertical red oval mouth on abdomen, white outline — closed in base
    form, **opens** in close-up (`concept/retsu-chest-face-closeup.png`):
    dark oral cavity, big red tongue. Chest mouth needs aperture/jaw/
    tongue rig like Rin mouth surgery, GNM-measured placement.
- Black ooze variant (`concept/retsu-base-tpose-ooze.jpg`): black goo
  dripping from arms/skirt, puddles at feet — liquid-library black-ooze
  preset, effect layer, never baked.

## Design — spider/tentacle form (`concept/retsu-spider-tentacle-form.jpg`)
- Same base body/armor/chest face, plus:
  - 6 black spider limbs from back/sides (3 per side), jointed, spiked,
    bladed claw tips, ooze dripping.
  - 4 dark purple tentacles with suckers curling from back/hips.
- Transformation/form state, own rig chains + colliders per extra limb,
  self-collision vs body/armor. Form trigger/cost = owner call, owed.

## Files (owner uploads, byte-identical copies, sha256)
| Repo path | Source upload | Size | sha256 (first 16) |
|---|---|---|---|
| `roster/retsu/concept/retsu-base-tpose.jpg` | 1000187116_1_5x9n.jpg | 1536×2048 | fb6d7825b24505ca |
| `roster/retsu/concept/retsu-spider-tentacle-form.jpg` | 1000187115_2_5xcz.jpg | 1536×2048 | b378d89298891e71 |
| `roster/retsu/concept/retsu-chest-face-closeup.png` | 1000187117_3_bg58.png | 921×2048 | ffe77953b76b2de8 |
| `roster/retsu/concept/retsu-base-tpose-ooze.jpg` | 1000187122_4_bexo.jpg | 1536×2048 | ad7bce68f741ee58 |

## Status denominators (honest)
- Concept art held: **4/4**. Canon design locked: **1/1**.
- Tripo model: **0/1 in repo** — owner generating; intake pipeline prepped
  (`RETSU-TRIPO-INTAKE-PIPELINE.md`), runs when share link/GLB arrives.
- Rig/card/Gigas wiring on new body: **0/1**, blocked on model only.
  Gigas moves/stance data already held/wired (PR #2031).
- Current in-game card still renders Bryan donor — wrong, known, replaced
  only by recapture of the real model. Do not present donor as Retsu.

— Muse Cape
