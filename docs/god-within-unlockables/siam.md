# SIAM — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SIAM |
| **Source character** | Tong Yoon Bulsook (Urban Reign (PS2, 2005)) |
| **Source style** | Muay Thai |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (lone wolf) |
| **Role in God Within** | Enemy — Palace of Dreaming (rung 4) |
| **Land / force** | Palace of Dreaming / Water |
| **Soul / life** | SHA — Life 3 of the eight (沙) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat on their home rung + 10,000 shards (Tier 3 Major) |

## The soul — which life they belong to

**SHA — Life 3 of the eight** (沙, sand — flows, erodes, surrounds; vessel: Saku Ra (bloom) + Kinpo (thorn) + Awa Pop (bubble)).

Unlocking SIAM unlocks SHA's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SIAM there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Tong Yoon Bulsook's Muay Thai behaviour: elbow/knee/shin strikes, the plum clinch, devastating close-range knees. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A lone wolf who fights Muay Thai the way the art was meant to be fought: elbows, knees, shins, and no apologies. He belongs to no gang, owes no one, and answers to no one. Fighters who meet him in the dream palace remember the knees. They do not remember his name — he never gives it.

## Backstory (proposal)

Siam walked away from every gym, gang and master who ever tried to claim him, and the dream palace is where walkers like him end up: a place that belongs to nobody, where a man can fight for the fight itself. The palace keeps him because he is the purest thing in it — a fighter with no cause, no crowd, and no fear. He stays because nobody has ever given him a reason to leave.

## Canon fit

SIAM belongs to Palace of Dreaming, carrying the Water force. They appear in God Within mode at Palace of Dreaming (rung 4) as a enemy, and serve the mode's story as the lone wolf of the dream palace — a fighter with no gang, no master, and nothing to lose.

## The fight — what makes it different

A Muay Thai enemy — the art of eight limbs, and every limb hurts. His clinch is the danger: once he locks the player's head, the knees come in threes. The fight is different because the range is wrong for a brawler — he is most dangerous at arm's length and closer, and the player has to either stay out or break the clinch fast.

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
