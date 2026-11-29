# STRAY — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | STRAY |
| **Source character** | KG (Urban Reign (PS2, 2005)) |
| **Source style** | Rush |
| **Source rank** | ★★ |
| **Source unlock** | Mission 30 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | GYOU — Life 4 of the eight (行) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**GYOU — Life 4 of the eight** (行, motion itself — cannot stop moving; vessel: unvesseled — everywhere already (a splinter is trapped in Cyborg X)).

Unlocking STRAY unlocks GYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select STRAY there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

KG's Rush behaviour: fast hungry bursts, reckless aggression, no regard for defense, never-quits pressure. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Zaps fighter with no family of his own — the Warden is his father figure, and the crew is his home. He grew up on the streets and learned to fight the way strays learn everything: fast, hungry, and with nothing to lose. He is the crew's youngest true believer, and he fights like it.

## Backstory (proposal)

Stray had no family and no home before the Warden took him in, and the Warden is the closest thing to a father he has ever had. He fights in the pits because the pits are where his family fights, and a stray who has finally found a home does not leave it — he defends it.

## Canon fit

STRAY belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as a Zaps stray the Warden took in — the crew's youngest true believer.

## The fight — what makes it different

A Rush enemy — hungry, fast, and reckless. His attacks are quick bursts with no regard for defense, and he keeps coming even when he is clearly beaten. The fight is different because the opponent has nothing to lose: Stray's aggression never drops, no matter how far behind he is.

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
