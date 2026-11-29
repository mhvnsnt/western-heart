# BLITZ — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | BLITZ |
| **Source character** | Alex Steiner (Urban Reign (PS2, 2005)) |
| **Source style** | Wrestling |
| **Source rank** | ★★★★ |
| **Source unlock** | Mission 67 |
| **Role in God Within** | Boss — Palace of Dreaming (rung 4) |
| **Land / force** | Palace of Dreaming / Water |
| **Soul / life** | RETSU — Life 7 of the eight (烈) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**RETSU — Life 7 of the eight** (烈, violence — pure destructive force; vessel: Skull).

Unlocking BLITZ unlocks RETSU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select BLITZ there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Alex Steiner's Wrestling behaviour: sprinting takedowns, football-style tackles, amateur-wrestling holds, enforcer pressure. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A former football player and amateur wrestler who enforces for Green Hill — the rich side of the city — and does it with a smile. He is the biggest, fastest enforcer on the Trial's road, and he treats every fight like a fourth-quarter drive: hit hard, hit fast, and do not stop until the whistle.

## Backstory (proposal)

Blitz played his way out of the neighborhood on a football scholarship and wrestled his way through college on the mat, and when the scholarships ran out he found that the only skill anyone would pay for was the one where he puts people on the ground. Green Hill pays well. The dream gate pays better. He guards it because the gate is the biggest field he has ever played on.

## Canon fit

BLITZ belongs to Palace of Dreaming, carrying the Water force. They appear in God Within mode at Palace of Dreaming (rung 4) as a boss, and serve the mode's story as the Green Hill enforcer — the dream gate's last line of muscle.

## The fight — what makes it different

A Wrestling boss with a footballer's engine — takedowns that come from a full sprint, not a clinch. He closes distance faster than any grappler in the set, so the player's range advantage disappears in a blink. The fight is different because the takedown is a tackle: if Blitz gets a run-up, the player is on the floor before the fight starts.

## Quality verdict

- **Source model body: CANNOT PASS YET.** Urban Reign's extracted character OBJs are bone-local vertex soup — positions, normals and UVs only, zero triangle faces, every chunk in an unknown bone's local frame (bind matrices never found; `tools/ur_bone_hunt.py` is a documented negative result). No triangle count exists to judge, so the source body cannot pass yet. It unblocks only if binary RE finds face indices + bind matrices, or by mesh capture from the running Urban Reign recomp (playable v1.4.1).
- **WH reskin body: PASS ON BUILD.** The reskin is built to the full-humanoid
  floor of **16,000 triangles** (Pantera shell 16,683 is the lowest featured
  fighter; see `docs/GOD-WITHIN-EXPANSION-DESIGN.md` §A). The shipped body is
  measured on first build; if it does not clear 16,000 it does not ship.
- **Never proposed as a FAIL:** the source mesh is reference only and is
  never shipped as-is. The character only ever appears in the game on a
  WH-built body that meets the bar.

## What happens after approval

1. The owner approves this character (one by one, in chat, from this sheet).
2. A reskin lane builds the WH body to the 16,000-tri floor, wires the
   pulled behaviour onto it, and measures the shipped body.
3. The character appears in God Within mode as an enemy/boss at the stage
   above, with the unlock criteria above.
4. Once a player defeats them and buys them in the Phantom Marketplace,
   they join the roster and appear in character select for ALL modes.
