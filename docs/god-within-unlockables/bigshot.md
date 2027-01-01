# BIGSHOT — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | BIGSHOT |
| **Source character** | Seth (Urban Reign (PS2, 2005)) |
| **Source style** | Power |
| **Source rank** | ★★★ |
| **Source unlock** | Available from the start (Hell's Legions) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking BIGSHOT unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select BIGSHOT there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Seth's Power behaviour: big showy telegraphed power attacks, arrogant stance work, high damage on clean hits. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Legion rider who is absolutely convinced he is the elite of the gang — better bred, better dressed, better than the rest. He is none of those things, but he fights like a man who believes it, and belief is worth something in a fight. The gang lets him believe it. It keeps him dangerous.

## Backstory (proposal)

Bigshot joined the Legions because he wanted to be somebody important, and the Legions were the only crew that would take a man whose only skill was thinking he was important. He fights in the pits because the pits are the one place where pretending to be elite and being elite look the same for about thirty seconds — and thirty seconds is all he needs.

## Canon fit

BIGSHOT belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Legion rider who thinks he is the elite — the pits' deluded aristocrat.

## The fight — what makes it different

A Power enemy with delusions of grandeur — flashy, arrogant, and genuinely dangerous. His attacks are big, showy, and telegraphed, but they hit hard enough that the telegraph does not matter. The fight is different because the opening is obvious and the punishment for missing it is severe.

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
