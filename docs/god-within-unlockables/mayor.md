# MAYOR — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | MAYOR |
| **Source character** | William Bordin (Urban Reign (PS2, 2005)) |
| **Source style** | Amateur (no style) |
| **Source rank** | 0 stars (Amateur) |
| **Source unlock** | All missions in free mode, S ranks |
| **Role in God Within** | Boss — Final Shrine (secret) (rung 5) |
| **Land / force** | Final Shrine / Water |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss (Rank S clear required) + 1,000 shards (Tier 1 Street) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking MAYOR unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select MAYOR there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

William Bordin's Amateur behaviour: a patchwork of stolen moves from every style in the set — one jab from Boxing, one kick from Karate, one hold from Submission — fought by a man with no style of his own. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

The Mayor of Green Harbor and the owner of the city's biggest private security firm — a man obsessed with wealth and power, and the only character in the set with no fighting style at all. He does not fight. He has people for that. But he is standing in the Final Shrine, in a suit, with a smile, and he is not leaving until the player proves they are worth more than his money. He is the joke. He is also the hardest fight in the game.

## Backstory (proposal)

Mayor built Green Harbor's wealth the way he built his security firm: by owning the doors, the guards, and the people who walk through them. He is the richest man in the city and the most powerful, and he wants more — more money, more power, more of everything, forever. He appears in the Final Shrine because the shrine is the one door he has never owned, and the Mayor has never once met a door he did not want to own.

## Canon fit

MAYOR belongs to Final Shrine, carrying the Water force. They appear in God Within mode at Final Shrine (secret) (rung 5) as a boss, and serve the mode's story as the secret boss of the Final Shrine — the richest man in the city, standing in the one door he has never owned.

## The fight — what makes it different

The secret boss — the joke that is not a joke. Mayor has no style, no rank, and no business being in the Final Shrine, which is exactly why beating him requires a Rank S clear: the fight is a perfect-play test, not a brawl. His moves are stolen from every style in the set — a jab from the gym, a kick from the dojo, a hold from the Platoon — because a man who owns the city owns its fighting styles too. The price is a joke (1,000 shards) because the fight is the price.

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
