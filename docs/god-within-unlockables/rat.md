# RAT — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | RAT |
| **Source character** | Ye Wei Cheng (Urban Reign (PS2, 2005)) |
| **Source style** | Kung Fu |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 99 |
| **Role in God Within** | Enemy — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking RAT unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select RAT there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Ye Wei Cheng's Kung Fu behaviour: quick dirty strikes from unexpected angles, cheap shots, betrayal timing, menace energy. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

Usurper's friend and Chinatown's rat — a menace who would sell out anyone, including the people who feed him. He is quick, vicious, and utterly without loyalty, and the only reason he survives is that he is useful to men who are worse than he is. Fighters who trust him regret it. Fighters who do not trust him still lose to him.

## Backstory (proposal)

Rat is Usurper's best friend and Chinatown's most reliable menace — a man who would betray his parents, his siblings, and his friends, and has, more than once. He stays in Usurper's circle because the circle protects him, and the circle keeps him because a man who will betray anyone is useful to a man who plans to betray his sister. He fights in the shrine because the shrine is where betrayals happen.

## Canon fit

RAT belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a enemy, and serve the mode's story as Usurper's friend and Chinatown's rat — the man who would betray anyone.

## The fight — what makes it different

A Kung Fu enemy — a rat's fight: quick, dirty, and always from the side. His strikes come from angles nobody expects, and his favorite move is the one that hits while the player is looking at someone else. The fight is different because the opponent does not fight fair: Rat's whole game is the cheap shot, and the player has to expect it.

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
