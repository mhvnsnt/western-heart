# RONIN — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | RONIN |
| **Source character** | Brad Hawk (Urban Reign (PS2, 2005)) |
| **Source style** | All-Round |
| **Source rank** | ★★★★★ |
| **Source unlock** | Available from the start (Urban Reign protagonist) |
| **Role in God Within** | Boss — Final Shrine (rung 5) |
| **Land / force** | Final Shrine / Water |
| **Soul / life** | RETSU — Life 7 of the eight (烈) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a final boss + 50,000 shards (Tier 5 Legend) |

## The soul — which life they belong to

**RETSU — Life 7 of the eight** (烈, violence — pure destructive force; vessel: Skull).

Unlocking RONIN unlocks RETSU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select RONIN there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Brad Hawk's All-Round behaviour: balanced punch/kick/grapple strings, no style weakness, adaptive AI that punishes repeated moves. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A professional brawler-for-hire with no gang, no master and no past he will talk about. He takes jobs, finishes them, and walks away. Every gang in Green Harbor has tried to hire him; every gang has learned what happens when the job is done and he is still standing there.

## Backstory (proposal)

Ronin came up through the fighting pits the way a blade comes up through a whetstone — job after job, no loyalties, no debts. The Trader found him between contracts and offered him the one job no professional turns down: guard the Final Shrine, and fight everyone who climbs the road to it. He took it because it was the only job left that could still teach him something.

## Canon fit

RONIN belongs to Final Shrine, carrying the Water force. They appear in God Within mode at Final Shrine (rung 5) as a boss, and serve the mode's story as the last professional standing between the player and the Assembled Soul — the road's final test.

## The fight — what makes it different

The final boss of the Urban Reign set. He fights All-Round — no weakness, no tell, every range covered — and he adapts: the longer the fight runs, the more he reads the player's habits and punishes the move they lean on. No gimmick, no trick; the fight is different because it is honest, and honest is the hardest fight in the mode.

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
