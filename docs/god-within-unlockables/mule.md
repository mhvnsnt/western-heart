# MULE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | MULE |
| **Source character** | Emilio Sanchez (Urban Reign (PS2, 2005)) |
| **Source style** | Street |
| **Source rank** | ★★ |
| **Source unlock** | Available from the start (Outsiders) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | SHA — Life 3 of the eight (沙) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**SHA — Life 3 of the eight** (沙, sand — flows, erodes, surrounds; vessel: Saku Ra (bloom) + Kinpo (thorn) + Awa Pop (bubble)).

Unlocking MULE unlocks SHA's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select MULE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Emilio Sanchez's Street behaviour: heavy labor-built strength, simple powerful strikes, immovable guard, family-driven endurance. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

An Outsider with a big family and a body built by hard physical labor. He did not learn to fight in a gym — he learned it on job sites, carrying what two men could not, and the pits were the first place anyone ever paid him for the strength he already had. He fights for his family, and family is the only reason he needs.

## Backstory (proposal)

Mule works the jobs nobody else wants — the heavy lifting, the long hours, the work that breaks backs — and he sends every coin home to a family that counts on him. The Outsiders took him in because a crew needs a man who can carry the weight, and Mule carries everything: the crew's gear, the crew's wounded, and the crew's debts. He fights in the pits because the pits pay, and his family eats.

## Canon fit

MULE belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the Outsiders' workhorse — the big family man who carries the crew on his back.

## The fight — what makes it different

A Street enemy built like a workhorse — slow, strong, and impossible to move. His attacks are simple and heavy, and his guard is a wall of muscle and patience. The fight is different because it is a strength test: Mule does not dodge, does not feint, and does not quit — the player has to outlast him or outthink him.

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
