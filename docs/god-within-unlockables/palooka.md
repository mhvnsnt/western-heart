# PALOOKA — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | PALOOKA |
| **Source character** | Grimm (Urban Reign (PS2, 2005)) |
| **Source style** | Boxing |
| **Source rank** | ★★★★ |
| **Source unlock** | Available from the start (Westside Gym head) |
| **Role in God Within** | Boss — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking PALOOKA unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select PALOOKA there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Grimm's Boxing behaviour: jab/cross/hook combinations, head movement, ring footwork, pro-wrestling toughness. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

An ex-boxer who fought his way out of the professional ranks and into the gym business, and now runs the Westside Gym like a second chance factory. He trains kids nobody else will train, and he fights like a man who has already lost everything once and is not afraid of losing it again. His jab is still the best in the Plains.

## Backstory (proposal)

Palooka's pro career ended the way most of them end — one fight too many, one payday that never came. He took the gym job because the gym was the only place that ever told him the truth, and he stayed because the kids kept showing up. The Trader offered him the pits' boxing corner; he took it because a gym without a fight in it is just a room with bags in it.

## Canon fit

PALOOKA belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a boss, and serve the mode's story as the ex-champion who runs the Plains boxing gym — the pits' test of heart.

## The fight — what makes it different

A Boxing boss — the purest puncher in the set. No kicks, no throws, no tricks: just a jab, a cross, a hook, and footwork that never stops moving. The fight is different because it is a boxing match inside a brawler mode: the player has to win the jab war before anything else works, and Palooka's guard is a wall until it is broken down.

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
