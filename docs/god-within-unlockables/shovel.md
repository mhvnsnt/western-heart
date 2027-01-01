# SHOVEL — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SHOVEL |
| **Source character** | Grave Digga' (Urban Reign (PS2, 2005)) |
| **Source style** | Boxing |
| **Source rank** | ★★ |
| **Source unlock** | Mission 30 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking SHOVEL unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SHOVEL there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Grave Digga's Boxing behaviour: short honest combinations, methodical pressure, no wasted punches, quiet endurance. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Westside Gym trainee with a past full of petty crimes and a future he is trying to dig out of the ground. He came to the gym because Palooka does not ask about the past — he asks about the jab. Shovel's jab is getting better. His past is getting smaller. The pits are the test of both.

## Backstory (proposal)

Shovel spent his youth taking what was not his and running from what was, until the gym gave him a bag to hit and a reason to stop running. He trains in the mornings and works in the afternoons, and every fight in the pits is another shovelful of the old life going into the ground. He fights because the gym believed in him before he believed in himself.

## Canon fit

SHOVEL belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Westside Gym trainee with a past — the pits' quiet digger.

## The fight — what makes it different

A Boxing enemy — quiet, methodical, and harder than he looks. His combinations are short and honest, and he never wastes a punch. The fight is different because it is a grind: Shovel does not make mistakes, does not get tired, and does not give the player anything for free.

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
