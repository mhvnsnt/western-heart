# HELLION — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | HELLION |
| **Source character** | Glen Kluger (Urban Reign (PS2, 2005)) |
| **Source style** | Power |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (Hell's Legions leader) |
| **Role in God Within** | Boss — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking HELLION unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select HELLION there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Glen Kluger's Power behaviour: heavy swings, high damage, armored advances that do not flinch on light hits, gang-boss crowd presence. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The leader of Hell's Legions and the loudest man in the Plains. He dresses like the sixties never ended, rides like the road owes him money, and runs his gang like a family that settles arguments with fists. He is not the strongest fighter in the pits — he is the one nobody else will challenge, because he never stops coming.

## Backstory (proposal)

Hellion built the Legions out of riders and drifters who had nowhere else to go, and he keeps them together by being the first man into every fight and the last man standing in it. The pits are his church: every new fighter in the Plains has to go through his boys, and then through him. He took the post at the Plains gate because the gate is where the crowds are, and Hellion has never once turned down a crowd.

## Canon fit

HELLION belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a boss, and serve the mode's story as the biker-king of the Plains pits — the first gang boss the player has to go through.

## The fight — what makes it different

A Power boss — slow, huge, and impossible to ignore. His swings are wide and his armor is real: light hits do not flinch him, so the player has to commit to real damage or get run over. The fight is different because it is a crowd fight: his Legion boys pile in around the edges, and the player has to manage the boss and the mob at once.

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
