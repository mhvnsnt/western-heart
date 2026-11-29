# ERRAND — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | ERRAND |
| **Source character** | Hiro (Urban Reign (PS2, 2005)) |
| **Source style** | Samurai Sword |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 99 |
| **Role in God Within** | Enemy — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking ERRAND unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select ERRAND there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Hiro's Samurai Sword behaviour: direct heavy sword cuts, trades hits willingly, no tricks, dangerous-request toughness. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Mushin-Kai thug and the syndicate's errand man — the fighter who takes the dangerous requests nobody else accepts. He is not clever, not subtle, and not afraid. He is the man the syndicate sends when the job needs doing and the doing needs a sword. His record is simple: every job taken, every job done.

## Backstory (proposal)

Errand does the jobs nobody else in the syndicate will touch — the dangerous ones, the dirty ones, the ones where the only payment is survival. He is a simple thug with a simple code: take the job, do the job, come home. He guards the shrine because the shrine is the biggest job he has ever been given, and Errand has never once walked away from a job.

## Canon fit

ERRAND belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a enemy, and serve the mode's story as the Mushin-Kai's errand man — the thug who takes the jobs nobody else will touch.

## The fight — what makes it different

A Samurai Sword enemy — a simple thug's sword fight: direct, heavy, and without a single trick. His cuts are big and honest, and his defense is his willingness to trade. The fight is different because the opponent will trade: Errand's whole game is taking a hit to land a bigger one, and the player has to break that trade.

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
