# WARDEN — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | WARDEN |
| **Source character** | Dwayne Davis (Urban Reign (PS2, 2005)) |
| **Source style** | Rush |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (Zaps leader) |
| **Role in God Within** | Boss — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking WARDEN unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select WARDEN there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Dwayne Davis's Rush behaviour: relentless forward pressure, clinch work, short explosive bursts, crew-leader presence. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The all-powerful leader of the Zaps and the man who holds the Plains block together. He values his homeboys above everything, and his homeboys would walk through fire for him — most of them already have. He does not lead by fear. He leads by being the first man through the door, every time.

## Backstory (proposal)

Warden grew up on the block he now runs, and he runs it the way a warden runs a yard: everybody eats, everybody has a post, and nobody disrespects the house. The Zaps are his family in every sense that counts. He took the pits' gate because the gate is where his boys fight, and a leader who is not at the gate is not a leader.

## Canon fit

WARDEN belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a boss, and serve the mode's story as the Zaps' leader — the man who holds the Plains block like a yard.

## The fight — what makes it different

A Rush boss — constant forward pressure, no retreat, no reset. He does not give the player room to breathe; the fight is a wall of advances, clinches and short bursts. The fight is different because it is a loyalty fight: his Zaps boys fight alongside him, and breaking the boss means breaking the crew's nerve first.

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
