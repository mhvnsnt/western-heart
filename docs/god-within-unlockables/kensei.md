# KENSEI — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | KENSEI |
| **Source character** | Shinkai (Urban Reign (PS2, 2005)) |
| **Source style** | Master (Sword) |
| **Source rank** | ★★★★★ |
| **Source unlock** | All missions in free mode, A+ ranks |
| **Role in God Within** | Boss — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a final boss + 50,000 shards (Tier 5 Legend) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking KENSEI unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select KENSEI there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Shinkai's Master behaviour: iaido sword draws, one-cut decisions, master-level footwork, sixty-five years of swordsmanship. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The ringleader of the Mushin-Kai Yakuza and a master swordsman of sixty-five years. He is not a gangster — he is a swordsman who happens to run a syndicate, and his syndicate runs on the same code his blade does: one cut, one decision, no second chances. Fighters come to the shrine to test themselves against him. The shrine keeps their swords.

## Backstory (proposal)

Kensei has held a sword for sixty-five years, and for sixty of them nobody in Green Harbor has beaten him with one. The Mushin-Kai is his now — the old Yakuza built on his blade and his word — and he holds the shrine's upper gate because the shrine is the only place left in the city where a swordsman is still a swordsman. He has outlived his rivals, his enemies, and most of his friends. The sword is all that is left. The sword is enough.

## Canon fit

KENSEI belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a boss, and serve the mode's story as the Mushin-Kai's sword saint — the shrine's final test of the blade.

## The fight — what makes it different

The final boss of the Urban Reign set alongside Ronin — the sword master. His katana changes the whole fight: the player cannot trade blows with a blade, cannot block it like a fist, and cannot get close without eating a cut. The fight is different because it is a duel: one swordsman, one challenger, and a shrine full of the swords of everyone who lost.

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
