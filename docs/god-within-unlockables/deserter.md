# DESERTER — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | DESERTER |
| **Source character** | Douglas McKinzie (Urban Reign (PS2, 2005)) |
| **Source style** | Submission |
| **Source rank** | ★★★★★ |
| **Source unlock** | Chapter 2 free mode, all B+ ranks or better |
| **Role in God Within** | Boss — Helix Palace (rung 1) |
| **Land / force** | Helix Palace / Metal |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking DESERTER unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select DESERTER there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Douglas McKinzie's Submission behaviour: brutal submission holds, limb breaks, takedowns, military hand-to-hand chaos. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The leader of the Shadow Platoon — a former military commander discharged for abandoning his post, who turned his disgrace into an army. He fights with brute force and total chaos: no style, no honor, just the fastest way to put a man on the ground and keep him there. His men follow him because he has never once asked them to do something he would not do himself.

## Backstory (proposal)

Deserter walked away from his post in the middle of a war and never once looked back, and the Shadow Platoon was born in that walk — soldiers who had seen what orders were worth and decided to write their own. He runs the Platoon the way he ran his squad: with brutal efficiency, no sentiment, and a willingness to do what no one else will. He holds the palace gate because the gate is where the army's road ends and the Trial's road begins.

## Canon fit

DESERTER belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a boss, and serve the mode's story as the Shadow Platoon's commander — the disgraced officer who turned his disgrace into an army.

## The fight — what makes it different

A Submission boss — the Platoon's commander and the most dangerous grappler in the Urban Reign set. His fight is holds, breaks, and submissions: if he gets a limb, he keeps it. The fight is different because the danger is the ground: Deserter's whole game is taking the fight down, and the player who lets him is fighting on his terms.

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
