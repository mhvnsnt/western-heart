# GINGA — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | GINGA |
| **Source character** | Chris Bowman (Urban Reign (PS2, 2005)) |
| **Source style** | Capoeira |
| **Source rank** | ★★★★ |
| **Source unlock** | Mission 46 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | GYOU — Life 4 of the eight (行) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat on their home rung + 10,000 shards (Tier 3 Major) |

## The soul — which life they belong to

**GYOU — Life 4 of the eight** (行, motion itself — cannot stop moving; vessel: unvesseled — everywhere already (a splinter is trapped in Cyborg X)).

Unlocking GINGA unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select GINGA there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Chris Bowman's Capoeira behaviour: the ginga sway, spinning kicks, floor work, cartwheel attacks, constant motion. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A middle-class kid who fell in love with capoeira and never fell out of it. Brash, loud, and impossible to ignore, he fights like the roda is always watching — because in the pits, it is. He is the showman of the Plains: every fight is a performance, and the crowd decides whether it was a good one.

## Backstory (proposal)

Ginga learned capoeira in a community hall and brought it to the street, where nobody had ever seen a fighter move like that — low, spinning, upside-down, and smiling. The pits adopted him because crowds love a showman, and the Trader keeps him because a showman fills the yard. His little sister fights beside him now, and he would rather lose every fight he ever fights than let her lose one.

## Canon fit

GINGA belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the capoeira showman of the pits — the fighter who turns a brawl into a dance.

## The fight — what makes it different

A Capoeira enemy — the most mobile fighter in the set. His ginga sway never stops, his kicks come from the floor, and his cartwheel kicks change his position faster than the player can track. The fight is different because the target never stays where it was: Ginga's whole style is built on not being where the punch lands.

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
