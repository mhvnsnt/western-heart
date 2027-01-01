# SAMBA — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SAMBA |
| **Source character** | Kelly Bowman (Urban Reign (PS2, 2005)) |
| **Source style** | Capoeira |
| **Source rank** | ★★ |
| **Source unlock** | Chapter 1 free mode, all C+ ranks or better |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | GYOU — Life 4 of the eight (行) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**GYOU — Life 4 of the eight** (行, motion itself — cannot stop moving; vessel: unvesseled — everywhere already (a splinter is trapped in Cyborg X)).

Unlocking SAMBA unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SAMBA there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Kelly Bowman's Capoeira behaviour: fast low ginga, spinning floor kicks, crowd-feeding showmanship, paired fighting with her brother. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

Ginga's younger sister and the pits' second capoeira — brash, loud, and just as impossible to ignore as her brother. She fights the same way he does: low, spinning, upside-down, and smiling. The crowd loves her because she is the showman and the little sister at once, and the pits love her because she never once backs down.

## Backstory (proposal)

Samba is Ginga's younger sister, and she grew up watching her brother turn fights into dances — so she learned the dance too, and then she learned the fight underneath it. She fights in the pits because her brother fights in the pits, and she would rather fight beside him than watch him fight alone. She worries about her boyfriend the way fighters worry about everything that is not the fight: quietly, and all the time.

## Canon fit

SAMBA belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as Ginga's younger sister — the pits' second capoeira, dancing beside her brother.

## The fight — what makes it different

A Capoeira enemy — the second dancer. Her ginga is faster than her brother's and her kicks are lower, and she fights best when the crowd is loud. The fight is different because it is a duet: Samba's patterns are built to pair with Ginga's, and when the two of them fight the player at once, the dance becomes a trap.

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
