# ECHO — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | ECHO |
| **Source character** | Yan Jun Kwan (Urban Reign (PS2, 2005)) |
| **Source style** | Kung Fu |
| **Source rank** | ★★★★ |
| **Source unlock** | Mission 99 |
| **Role in God Within** | Enemy — Octagonal Shrine (rung 3) |
| **Land / force** | Octagonal Shrine / Earth |
| **Soul / life** | JIN — Life 2 of the eight (刃) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat on their home rung + 10,000 shards (Tier 3 Major) |

## The soul — which life they belong to

**JIN — Life 2 of the eight** (刃, the blade — precise, ritual, terrifying; vessel: Phantom).

Unlocking ECHO unlocks JIN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select ECHO there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Yan Jun Kwan's Kung Fu behaviour: mirroring footwork, paired combinations, anticipation timing, same-wavelength fighting. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Chinatown fighter on Usurper's exact wavelength — the man who finishes his sentences and his combinations. He is not the strongest in the circle or the fastest, but he is the most in sync: fight him and you are fighting Usurper's style twice, once from each side. The circle keeps him because a usurper needs an echo.

## Backstory (proposal)

Echo is Usurper's man the way a shadow is a man's shadow — always there, always the same wavelength, always moving when he moves. He came up with Usurper and stayed with him, and the two of them fight like one fighter with four arms. He guards the shrine because Usurper guards the shrine, and Echo goes where Usurper goes.

## Canon fit

ECHO belongs to Octagonal Shrine, carrying the Earth force. They appear in God Within mode at Octagonal Shrine (rung 3) as a enemy, and serve the mode's story as Usurper's echo — the man who fights on his exact wavelength.

## The fight — what makes it different

A Kung Fu enemy — an echo's fight: he mirrors the player's movements, matching range and rhythm the way a shadow matches a body. His strikes come in pairs with Usurper's style, and his timing is built on anticipation. The fight is different because the opponent is a mirror: Echo reads the player's rhythm and gives it back.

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
