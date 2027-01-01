# WRANGLER — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | WRANGLER |
| **Source character** | Jake Hudson (Urban Reign (PS2, 2005)) |
| **Source style** | Wrestling |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (muscle-for-hire) |
| **Role in God Within** | Boss — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking WRANGLER unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select WRANGLER there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Jake Hudson's Wrestling behaviour: takedowns, clinch holds, suplexes and slams, amateur-wrestling mat control. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A former amateur wrestler turned muscle-for-hire, and the best-paid pair of hands in the Plains. He does not pick sides — he picks paychecks — and his paycheck right now says: stand in the pits and stop everybody who comes through. He has never been stopped. He has never been paid to lose, either.

## Backstory (proposal)

Wrangler wrestled his way through school on a scholarship and out of school on a handshake, and discovered that the only thing amateur wrestling ever taught him that pays is how to put a man on the ground and keep him there. He hires out to whoever is paying, and right now the Trader is paying. He does not care about the Trial, the shrine, or the souls. He cares about the mat, and the mat is his.

## Canon fit

WRANGLER belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a boss, and serve the mode's story as the Plains' hired muscle — the pit boss you pay to go away, or beat to move on.

## The fight — what makes it different

A Wrestling boss — the grappler of the set. His fight is takedowns, holds and slams: if he gets his hands on the player, the player is on the ground, and the ground is where he wins. The fight is different because the danger is not the strike, it is the grab — the player has to fight at range or learn to break a hold under pressure.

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
