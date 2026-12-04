# SILENCE — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SILENCE |
| **Source character** | Ryuji (Urban Reign (PS2, 2005)) |
| **Source style** | Samurai Sword |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 99 |
| **Role in God Within** | Enemy — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking SILENCE unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SILENCE there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Ryuji's Samurai Sword behaviour: slow deliberate sword cuts, total silence, intimidation presence, no telegraphs. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The Mushin-Kai's enforcer — a tall, silent man who intimidates with total silence. He does not threaten, does not boast, does not speak. He stands, he watches, and when the time comes, he draws. Fighters who have faced him say the silence is worse than the sword, because the silence never tells you when the sword is coming.

## Backstory (proposal)

Silence is the tallest man in the Mushin-Kai and the quietest, and that is the whole point of him. He stands behind the boss, says nothing, and lets his size do the talking — until the talking is done and the sword comes out, and then the size stops being the point and the silence starts being the weapon. He guards the shrine because the shrine is where the syndicate's silence lives.

## Canon fit

SILENCE belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a enemy, and serve the mode's story as the Mushin-Kai's silent enforcer — the tallest, quietest man in the syndicate.

## The fight — what makes it different

A Samurai Sword enemy — the silent enforcer's duel. His sword work is slow, deliberate, and terrifying: every cut is a decision, and every decision is final. The fight is different because the opponent gives nothing away: Silence does not telegraph, does not taunt, does not react — the player has to fight the sword, not the man.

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
