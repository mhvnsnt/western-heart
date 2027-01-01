# RIOT — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | RIOT |
| **Source character** | Napalm 99 (Urban Reign (PS2, 2005)) |
| **Source style** | Mighty |
| **Source rank** | ★★★★★ |
| **Source unlock** | Chapter 2 free mode, all C+ ranks or better |
| **Role in God Within** | Boss — Helix Palace (rung 1) |
| **Land / force** | Helix Palace / Metal |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking RIOT unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select RIOT there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Napalm 99's Mighty behaviour: enormous heavy strikes, huge health pool, rage that builds through the fight, ex-convict brawling. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The leader of the Outlaws — an ex-convict and a radical who loves violence and social disorder the way other men love peace. He built his gang out of men the world threw away, and he fights for them the way a general fights for his army: first, hardest, and without mercy. The palace gate is his because he took it.

## Backstory (proposal)

Riot did his time and came out of it with a crew, a code, and a hatred of everything the world outside the walls stands for. The Outlaws are his family now — men who were thrown away and decided to throw something back. He took the Helix Palace gate because the palace is everything he hates: clean, ordered, and built on the backs of men like him. He guards it so that everyone who climbs has to look him in the eye first.

## Canon fit

RIOT belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a boss, and serve the mode's story as the Outlaws' leader — the ex-convict radical who holds the palace gate.

## The fight — what makes it different

A Mighty boss — the strongest pure brawler in the Urban Reign set. His strikes are enormous, his health is enormous, and his rage is a mechanic: the longer the fight runs, the harder he hits. The fight is different because it is a race: Riot gets stronger as the fight goes on, so the player has to end it fast or get buried.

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
