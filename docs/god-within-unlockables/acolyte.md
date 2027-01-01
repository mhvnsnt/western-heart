# ACOLYTE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | ACOLYTE |
| **Source character** | Busta (Urban Reign (PS2, 2005)) |
| **Source style** | Rush |
| **Source rank** | ★★ |
| **Source unlock** | Mission 30 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | GYOU — Life 4 of the eight (行) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**GYOU — Life 4 of the eight** (行, motion itself — cannot stop moving; vessel: unvesseled — everywhere already (a splinter is trapped in Cyborg X)).

Unlocking ACOLYTE unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select ACOLYTE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Busta's Rush behaviour: relentless devoted rushes, clinch work, no self-preservation, crew-loyalty aggression. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Zaps fighter who worships the Warden as his master and fights like it — with total devotion, total loyalty, and no thought for himself. He is not the crew's best fighter. He is its most faithful, and faithful fighters do not run. Ever.

## Backstory (proposal)

Acolyte had nothing and no one before the Zaps took him in, and the Warden gave him both a family and a purpose. He repays that debt the only way he knows how: by standing where the Warden tells him to stand and fighting whoever the Warden tells him to fight. He is in the pits because the Warden is in the pits, and where the Warden goes, Acolyte follows.

## Canon fit

ACOLYTE belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the Zaps' devoted follower — the man who worships the Warden and fights like it.

## The fight — what makes it different

A Rush enemy — a devotee's fight: relentless, fearless, and utterly without self-preservation. His attacks are straightforward rushes and clinches, and he does not stop when he is hurt — he stops when the Warden tells him to. The fight is different because the opponent does not care about winning; he cares about serving.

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
