# WRENCH — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | WRENCH |
| **Source character** | Torque (Urban Reign (PS2, 2005)) |
| **Source style** | Power |
| **Source rank** | ★★ |
| **Source unlock** | Available from the start (Hell's Legions henchman) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking WRENCH unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select WRENCH there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Torque's Power behaviour: heavy methodical swings, solid guard, high stamina, mechanic's patience. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

Hellion's henchman and the Legions' mechanic — the man who keeps the bikes running and the rivals not running. Big, loyal, and built like the machines he fixes, he fights the way he works: with heavy tools, no wasted motion, and a complete refusal to stop until the job is done.

## Backstory (proposal)

Wrench fixed his first bike before he could legally ride one, and the Legions were the only crew that paid a mechanic in respect instead of just cash. Hellion took him on because a gang that cannot keep its bikes running cannot keep its territory. He fights in the pits because the boss fights in the pits, and Wrench goes where the boss goes.

## Canon fit

WRENCH belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as Hellion's right-hand wrench — the Legion's mechanic and muscle.

## The fight — what makes it different

A Power enemy — a heavy, methodical brawler who treats the fight like a repair job: break the opponent down piece by piece. His swings are slow but his guard is solid, and he does not get tired. The fight is different because it is a war of attrition: Wrench does not beat the player fast, he beats the player eventually.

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
