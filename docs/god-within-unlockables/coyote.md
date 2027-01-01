# COYOTE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | COYOTE |
| **Source character** | Miguel Estevez (Urban Reign (PS2, 2005)) |
| **Source style** | Power |
| **Source rank** | ★★ |
| **Source unlock** | Available from the start (Outsiders) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | SHA — Life 3 of the eight (沙) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**SHA — Life 3 of the eight** (沙, sand — flows, erodes, surrounds; vessel: Saku Ra (bloom) + Kinpo (thorn) + Awa Pop (bubble)).

Unlocking COYOTE unlocks SHA's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select COYOTE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Miguel Estevez's Power behaviour: patient circling, explosive committed rushes, territory-holder's defense. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The trailblazer of the Outsiders — the Cuban crew carving out a corner of the Plains. He got the crew across and into the city, and he keeps them there by being the man nobody wants to cross. He fights like a man who has already crossed one border and is not afraid of another.

## Backstory (proposal)

Coyote led the Outsiders into Green Harbor the way his namesake leads a pack across the desert: at night, quietly, and all the way. He took the Plains corner because it was the only ground nobody else wanted, and he has held it ever since because nobody else wants to pay the price of taking it. He fights in the pits because the pits are where territory is decided.

## Canon fit

COYOTE belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the Outsiders' trailblazer — the man who got the crew across and into the Plains.

## The fight — what makes it different

A Power enemy — a trailblazer's fight: patient, watchful, and explosive when the opening comes. He circles, waits, and then commits everything to one rush. The fight is different because the danger is all in one moment: survive the rush and he is ordinary; miss it and he is on top of you.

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
