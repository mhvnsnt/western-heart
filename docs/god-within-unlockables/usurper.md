# USURPER — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | USURPER |
| **Source character** | Lin Fong Lee (Urban Reign (PS2, 2005)) |
| **Source style** | Kung Fu (Baguazhang) |
| **Source rank** | ★★★★★ |
| **Source unlock** | Chapter 3 free mode, all C+ ranks or better |
| **Role in God Within** | Boss — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking USURPER unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select USURPER there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Lin Fong Lee's Kung Fu behaviour: aggressive baguazhang, overwhelming flurries, ruthless pressure, usurper's ambition. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

Lian's younger brother and the most dangerous man in Chinatown — a fighter who wants his sister's seat and is willing to take it by force. He is stronger, faster, and more ruthless than anyone in the quarter, and the only reason he does not rule it is that his sister is still standing. He fights like a man who is already king in his own mind.

## Backstory (proposal)

Usurper is Lian's younger brother, and he has spent his whole life in her shadow — watching her take the quarter, the sword, and the respect that he believes should have been his. He is stronger than she is, faster than she is, and more ruthless than she is. The only thing he is not is the leader. He guards the shrine's lower gate because it is the closest he can get to her seat without taking it — yet.

## Canon fit

USURPER belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a boss, and serve the mode's story as Lian's younger brother — the man who wants his sister's seat and will take it by force.

## The fight — what makes it different

A Kung Fu boss — the usurper's fight: stronger and faster than his sister, but without her discipline. His baguazhang is wild, aggressive, and overwhelming, and his strikes come in flurries that do not stop. The fight is different because it is a family fight: Usurper's whole style is built to beat Lian, and the player has to survive a style designed to kill a master.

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
