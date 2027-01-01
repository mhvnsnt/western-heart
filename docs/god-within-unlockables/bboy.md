# BBOY — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | BBOY |
| **Source character** | Nas-Tiii (Urban Reign (PS2, 2005)) |
| **Source style** | Street |
| **Source rank** | ★ |
| **Source unlock** | Mission 30 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | GYOU — Life 4 of the eight (行) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**GYOU — Life 4 of the eight** (行, motion itself — cannot stop moving; vessel: unvesseled — everywhere already (a splinter is trapped in Cyborg X)).

Unlocking BBOY unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select BBOY there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Nas-Tiii's Street behaviour: breakdance-inspired movement, floor attacks, spinning kicks, unpredictable low angles. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A b-boy from the 'color' gang who fights the way he dances: on the floor, on his hands, spinning, and always moving. He is not the strongest fighter in the pits — he is the one nobody can catch. The Zaps keep him around because a crew needs a dancer the way a song needs a break.

## Backstory (proposal)

Bboy learned to break before he learned to fight, and the pits were the first place that ever paid him for either. He joined the 'color' gang because they were the only crew that let a dancer be a fighter too. He fights in the pits because the pits are the only stage that never asks him to stop moving.

## Canon fit

BBOY belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Zaps b-boy — the pits' youngest street fighter, dancing between the blows.

## The fight — what makes it different

A Street enemy with breakdance movement — floor spins, handstands, and kicks that come from below the player's guard. The fight is different because the target is on the floor half the time: Bboy's attacks come from angles a standing fighter never trains for.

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
