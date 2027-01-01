# DEVOTEE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | DEVOTEE |
| **Source character** | Colin Gardner (Urban Reign (PS2, 2005)) |
| **Source style** | Karate |
| **Source rank** | ★★ |
| **Source unlock** | Available from the start (Kadonashi Dojo) |
| **Role in God Within** | Enemy — Central Mountain dojo (rung 2) |
| **Land / force** | Central Mountain / Earth |
| **Soul / life** | ZEN — Life 5 of the eight (禅) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**ZEN — Life 5 of the eight** (禅, stillness — barely moves, doesn't need to; vessel: unvesseled — refused the trial).

Unlocking DEVOTEE unlocks ZEN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select DEVOTEE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Colin Gardner's Karate behaviour: steady textbook karate, perfect timing, no mistakes, quiet endurance. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A dojo student who joined at a friend's invitation and stayed because the dojo gave him something no invitation ever had: a reason. His devotion runs deeper than his talent — he is not the fastest or the strongest in the dojo, but he is the one who never misses a morning, never skips a repetition, never quits.

## Backstory (proposal)

Devotee came to the mountain because a friend said the dojo would change him, and the friend was right — just slower than either of them expected. He has been training for years now, and every year the mountain takes a little more of the boy who arrived and gives back a little more of the fighter he is becoming. He guards the dojo's gate because the gate is where the change is tested.

## Canon fit

DEVOTEE belongs to Central Mountain, carrying the Earth force. They appear in God Within mode at Central Mountain dojo (rung 2) as a enemy, and serve the mode's story as the dojo's invited student — the fighter whose devotion runs deeper than his talent.

## The fight — what makes it different

A Karate enemy — steady, unflashy, and harder to beat than he looks. His strikes are not fast, but they are always there, always on time, always in the right place. The fight is different because there is no trick to find: Devotee wins by never making a mistake, and the player wins by making him make one.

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
