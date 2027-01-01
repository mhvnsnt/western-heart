# FUSE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | FUSE |
| **Source character** | Rod (Urban Reign (PS2, 2005)) |
| **Source style** | Street |
| **Source rank** | ★ |
| **Source unlock** | Available from the start (Hell's Legions) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking FUSE unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select FUSE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Rod's Street behaviour: explosive burst attacks with no wind-up, hair-trigger aggression, reset-and-wait tempo. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Legion rider with the shortest fuse in the Plains. He blows up at nothing — a look, a word, a wrong step — and once he blows, he does not stop until somebody is on the ground. The gang keeps him on a short leash and points him at the people they want gone.

## Backstory (proposal)

Fuse was always the kid who got into fights over nothing, and the Legions were the first crew that ever treated that as a skill instead of a problem. Hellion gave him a bike and a post at the pits, and Fuse has been the pits' fastest temper ever since. He fights because fighting is the only time the noise in his head stops.

## Canon fit

FUSE belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Legion rider with a short fuse — the pits' fastest temper.

## The fight — what makes it different

A Street enemy who explodes — literally: his attacks come in sudden furious bursts with no wind-up, then he resets and waits for the next trigger. The fight is different because the tempo is all spikes: long quiet stretches, then a flurry the player has to survive without panicking.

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
