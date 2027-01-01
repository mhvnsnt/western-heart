# TANGLE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | TANGLE |
| **Source character** | Spider (Urban Reign (PS2, 2005)) |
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

Unlocking TANGLE unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select TANGLE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Spider's Rush behaviour: clinch chains, hold-and-wear-down grappling, childhood-crew loyalty fighting. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Zaps fighter and a childhood friend of the Warden's — one of the three who grew up together on the block. He fights like a man who knows his brothers are watching: fast, loyal, and always in the middle of it. The crew calls him the web because once he gets his hands on you, you are not getting out.

## Backstory (proposal)

Tangle grew up on the same block as the Warden and KG, and the three of them have been a crew since they were kids stealing fruit from the market stalls. The Zaps gave him a family before he had a name for one. He fights in the pits because the pits are where the crew fights, and Tangle has never once fought anywhere his brothers were not.

## Canon fit

TANGLE belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Zaps childhood friend — the web of the crew's clinch game.

## The fight — what makes it different

A Rush enemy — a web of clinches and holds. His fight is about the grab: once Tangle gets a hand on the player, the holds chain together and the player has to break out or get worn down. The fight is different because the danger is the clinch, not the strike — the player has to keep the fight at arm's length.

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
