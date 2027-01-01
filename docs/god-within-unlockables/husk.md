# HUSK — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | HUSK |
| **Source character** | Golem (Urban Reign (PS2, 2005)) |
| **Source style** | Mighty |
| **Source rank** | ★★★★★ |
| **Source unlock** | Chapter 3 free mode, all B+ ranks or better |
| **Role in God Within** | Boss — Palace of Dreaming (rung 4) |
| **Land / force** | Palace of Dreaming / Water |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking HUSK unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select HUSK there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Golem's Mighty behaviour: enormous heavy strikes, huge health, no-rules underground fighting, monster presence. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A former professional wrestler who killed an opponent in the ring and never fought clean again. He went underground, where the fights are bare and the rules are none, and became a monster — devoid of all sense of pride and humanity, a husk of the man he was. He is the biggest, most feared fighter in the dream palace, and the only one nobody will spar with.

## Backstory (proposal)

Husk was a wrestler once, with a name and a career and a crowd that chanted it. Then came the match where his opponent did not get up — and Husk never got up either, not really. He left the ring, left the name, and went underground, where the fights have no rules and no crowds and no one asks what happened. The dream palace took him in because the palace takes the ones who cannot go back. He guards the dream gate because the gate is the last place where a man who killed a man can still be a man.

## Canon fit

HUSK belongs to Palace of Dreaming, carrying the Water force. They appear in God Within mode at Palace of Dreaming (rung 4) as a boss, and serve the mode's story as the dream palace's monster — the wrestler who killed a man in the ring and never came back.

## The fight — what makes it different

A Mighty boss — the monster of the dream palace. His strikes are enormous, his health is enormous, and his fight has no rules: he grabs, he slams, he does whatever it takes. The fight is different because it is a horror fight: Husk does not fight like a man, he fights like a force, and the player has to survive a monster, not outbox a fighter.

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
