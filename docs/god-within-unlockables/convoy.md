# CONVOY — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | CONVOY |
| **Source character** | Dillan Anderson (Urban Reign (PS2, 2005)) |
| **Source style** | Submission |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 70 |
| **Role in God Within** | Enemy — Helix Palace (rung 1) |
| **Land / force** | Helix Palace / Metal |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking CONVOY unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select CONVOY there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Dillan Anderson's Submission behaviour: steady grinding holds, workmanlike pressure, endless endurance, transport-corps grit. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Shadow Platoon soldier from the transport corps — the man who drove the supplies and never got to fight the war. He is ashamed of never seeing combat, and he makes up for it by being the hardest-fighting man in the Platoon. He does not have the most talent. He has the most to prove, and he fights like it.

## Backstory (proposal)

Convoy drove supply trucks through the worst roads the army had, and he did it without a single complaint and without a single combat medal — which is the thing he has never forgiven himself for. The Platoon gave him a post where the supplies matter and the fighting is close enough to touch. He guards the palace gate because the gate is the one place where a transport man finally gets to fight the war he was never sent to.

## Canon fit

CONVOY belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a enemy, and serve the mode's story as a Shadow Platoon transport man who never saw combat — the hardest-fighting soldier in the Platoon.

## The fight — what makes it different

A Submission enemy — a supply man's fight: steady, grinding, and built to last. His holds are workmanlike and his pressure never drops, because Convoy's whole career was about keeping the supplies moving no matter what. The fight is different because it is an endurance test: Convoy does not beat the player fast, he beats the player by never stopping.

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
