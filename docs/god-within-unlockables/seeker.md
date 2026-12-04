# SEEKER — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SEEKER |
| **Source character** | Reggie Boone (Urban Reign (PS2, 2005)) |
| **Source style** | Karate |
| **Source rank** | ★★★ |
| **Source unlock** | Available from the start (Kadonashi Dojo apprentice) |
| **Role in God Within** | Enemy — Central Mountain dojo (rung 2) |
| **Land / force** | Central Mountain / Earth |
| **Soul / life** | ZEN — Life 5 of the eight (禅) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**ZEN — Life 5 of the eight** (禅, stillness — barely moves, doesn't need to; vessel: unvesseled — refused the trial).

Unlocking SEEKER unlocks ZEN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SEEKER there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Reggie Boone's Karate behaviour: textbook strikes, honest guard, disciplined footwork, ascetic patience. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A dojo apprentice who joined seeking something the city could not give him — discipline, stillness, a reason to get up in the morning. He trains like a monk and fights like a man who has given up everything except the next strike. He is not the dojo's best fighter. He is its most devoted.

## Backstory (proposal)

Seeker came to the mountain with nothing but a bag and a question, and the dojo answered the question by giving him a broom, a gi, and a thousand repetitions. He stayed because the mountain does not lie: you are either getting better or you are not, and Seeker gets better every day. He guards the dojo's lower gate because the lower gate is where devotion is tested first.

## Canon fit

SEEKER belongs to Central Mountain, carrying the Earth force. They appear in God Within mode at Central Mountain dojo (rung 2) as a enemy, and serve the mode's story as the dojo's ascetic apprentice — the Trial's test of devotion.

## The fight — what makes it different

A Karate enemy — clean, disciplined, and predictable in the best way. His strikes are textbook, his guard is honest, and he never cheats. The fight is different because it is a fundamentals check: Seeker does everything right and nothing extra, so the player wins by being better at the basics, not by finding a trick.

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
