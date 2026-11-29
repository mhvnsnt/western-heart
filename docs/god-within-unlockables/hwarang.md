# HWARANG — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | HWARANG |
| **Source character** | Dae-Suk Park (Urban Reign (PS2, 2005)) |
| **Source style** | Tae Kwon Do |
| **Source rank** | ★★★★ |
| **Source unlock** | Mission 60 |
| **Role in God Within** | Boss — Palace of Dreaming (rung 4) |
| **Land / force** | Palace of Dreaming / Water |
| **Soul / life** | ZEN — Life 5 of the eight (禅) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**ZEN — Life 5 of the eight** (禅, stillness — barely moves, doesn't need to; vessel: unvesseled — refused the trial).

Unlocking HWARANG unlocks ZEN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select HWARANG there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Dae-Suk Park's Tae Kwon Do behaviour: long-range kicks, spinning kicks, jumping kicks, keep-away footwork. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A taekwondo master who dresses like the night and fights like a storm. A gothic loner with no gang and no interest in one, he haunts the dream palace the way a ghost haunts a house — because it is his, and everyone else is just visiting. His kicks are the longest weapons in the mode.

## Backstory (proposal)

Hwarang learned taekwondo the old way — the way of the Hwarang warriors, who fought on horseback and on foot and never once fought fair. He came to the dream palace because the palace is the one place where a loner is not asked to explain himself, and he stayed because the gate needed a guard who could kick a man off the road without ever letting him get close.

## Canon fit

HWARANG belongs to Palace of Dreaming, carrying the Water force. They appear in God Within mode at Palace of Dreaming (rung 4) as a boss, and serve the mode's story as the gothic loner who guards the dream gate — the Trial's test of reach.

## The fight — what makes it different

A Tae Kwon Do boss — the reach fighter. His kicks cover distances no fist can match, and his spinning kicks punish anyone who tries to close the gap carelessly. The fight is different because the whole question is distance: get inside and he is ordinary; stay outside and he is a storm.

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
