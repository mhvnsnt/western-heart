# LIFER — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | LIFER |
| **Source character** | GD-05 (Urban Reign (PS2, 2005)) |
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

Unlocking LIFER unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select LIFER there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

GD-05's Mighty behaviour: heavy prison-yard brawling, wall-like guard, loyal second-in-command fighting. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

Riot's right hand and the Outlaws' second-in-command — a man who met the boss in prison and never left his side. Big, loyal, and built like the walls that held him, he fights the way he lives: next to Riot, between Riot and whatever is coming. The Outlaws trust him because Riot trusts him. That is enough.

## Backstory (proposal)

Lifer met Riot in the prison yard, over a weight bench and a disagreement that ended with both of them in the infirmary and both of them laughing about it. They have been right hands ever since — through the release, through the crew, through the palace gate. He fights in the palace because Riot fights in the palace, and Lifer has never once let his brother fight alone.

## Canon fit

LIFER belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a enemy, and serve the mode's story as Riot's right hand — the Outlaw who met the boss in prison and never left.

## The fight — what makes it different

A Mighty enemy — a prison-yard brawler. His attacks are heavy, his guard is a wall, and he fights best when his back is to something solid. The fight is different because it is a two-man fight even when it looks like one: Lifer fights like Riot is watching, and the player's best opening is the moment Lifer forgets that.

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
