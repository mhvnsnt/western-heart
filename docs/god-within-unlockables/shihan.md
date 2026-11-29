# SHIHAN — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SHIHAN |
| **Source character** | Kadonashi (Urban Reign (PS2, 2005)) |
| **Source style** | Karate |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (Kadonashi Dojo grandmaster) |
| **Role in God Within** | Boss — Central Mountain dojo (rung 2) |
| **Land / force** | Central Mountain / Earth |
| **Soul / life** | ZEN — Life 5 of the eight (禅) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**ZEN — Life 5 of the eight** (禅, stillness — barely moves, doesn't need to; vessel: unvesseled — refused the trial).

Unlocking SHIHAN unlocks ZEN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SHIHAN there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Kadonashi's Karate behaviour: precise short-range strikes, stop-hits, counters off the opponent's commitment, disciplined footwork. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The grandmaster of the mountain dojo and the oldest living authority on the Trial's fighting arts. His karate is not flashy — it is exact. One strike, one step, one breath, and the fight is over before the opponent understands what happened. His students worship him. His enemies study him. Neither group has ever beaten him.

## Backstory (proposal)

Shihan founded the dojo on the mountain's root because the mountain does not move, and neither does a master. He took on students the way the mountain takes on snow: slowly, and only the ones who stay. When the Trial's road opened through his mountain, he did not move — the road goes through his dojo now, and every climber fights the grandmaster or turns back. He has never once raised his voice. He has never once needed to.

## Canon fit

SHIHAN belongs to Central Mountain, carrying the Earth force. They appear in God Within mode at Central Mountain dojo (rung 2) as a boss, and serve the mode's story as the grandmaster of the mountain dojo — the Trial's test of discipline.

## The fight — what makes it different

A Karate boss built on precision, not power. His strikes are short, fast, and perfectly placed — the player who blocks lazily eats a counter, and the player who rushes in eats a stop-hit. The fight is different because it is a lesson: Shihan telegraphs nothing, but he also never wastes a motion, so the whole fight reads like a kata the player has to learn in real time.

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
