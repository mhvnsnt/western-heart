# SHAKEDOWN — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SHAKEDOWN |
| **Source character** | Masa (Urban Reign (PS2, 2005)) |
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

Unlocking SHAKEDOWN unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SHAKEDOWN there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Masa's Samurai Sword behaviour: heavy patient sword cuts, immovable guard, collector's pressure. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The Mushin-Kai's hefty collector — the man who comes to your door when the syndicate is owed. He does not threaten. He does not have to. His size does the talking, his sword does the collecting, and his feuds with the other families are the stuff of shrine legend. He fights the way he collects: patiently, and then all at once.

## Backstory (proposal)

Shakedown has been the Mushin-Kai's collector for longer than anyone in the syndicate can remember, and the collection is always the same: a visit, a conversation, and a payment. He is big, quiet, and very good at making people understand that the payment is the easy part. He guards the shrine because the shrine is where the syndicate's debts are settled, and Shakedown settles debts.

## Canon fit

SHAKEDOWN belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a enemy, and serve the mode's story as the Mushin-Kai's collector — the man who settles the syndicate's debts.

## The fight — what makes it different

A Samurai Sword enemy — the collector's fight: patient, heavy, and inevitable. His sword work is slow and powerful, and his guard is a wall of bulk and discipline. The fight is different because the pressure never stops: Shakedown does not rush, does not retreat, and does not let the player breathe.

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
