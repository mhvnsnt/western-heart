# FRESHOUT — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | FRESHOUT |
| **Source character** | PT-22 (Urban Reign (PS2, 2005)) |
| **Source style** | Mighty |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 70 |
| **Role in God Within** | Enemy — Helix Palace (rung 1) |
| **Land / force** | Helix Palace / Metal |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking FRESHOUT unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select FRESHOUT there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

PT-22's Mighty behaviour: big unpolished power attacks, raw enthusiasm, green defense, fresh-out hunger. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

An Outlaw fresh out of prison — four months free, four months fighting, and still learning what freedom tastes like. He went from juvie to the big house to the street, and the Outlaws are the first family he has ever had. He fights like a man who has just discovered he can fight for something other than survival.

## Backstory (proposal)

Freshout went from juvenile hall to the big house to the street in four months flat, and the Outlaws were the first people who ever offered him something that was not a cell. He has been out for four months. He has been fighting for four months. He fights in the palace because Riot gave him a post and a purpose, and Freshout has never had either one before.

## Canon fit

FRESHOUT belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a enemy, and serve the mode's story as an Outlaw four months out of prison — the newest, hungriest man on the palace gate.

## The fight — what makes it different

A Mighty enemy — young, fresh, and hungry. His attacks are big and unpolished, his defense is barely there, and his enthusiasm makes up for both. The fight is different because the opponent is still learning: Freshout's patterns are raw and readable, but his power is real, and one clean hit changes the whole fight.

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
