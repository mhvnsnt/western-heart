# VHS — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | VHS |
| **Source character** | Zach Parker (Urban Reign (PS2, 2005)) |
| **Source style** | Karate |
| **Source rank** | ★★ |
| **Source unlock** | Available from the start (Kadonashi Dojo) |
| **Role in God Within** | Enemy — Central Mountain dojo (rung 2) |
| **Land / force** | Central Mountain / Earth |
| **Soul / life** | ZEN — Life 5 of the eight (禅) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**ZEN — Life 5 of the eight** (禅, stillness — barely moves, doesn't need to; vessel: unvesseled — refused the trial).

Unlocking VHS unlocks ZEN's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select VHS there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Zach Parker's Karate behaviour: aggressive karate, combinations copied from recorded fights, odd old-school timing. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A dojo student who joined because of a martial arts video he saw once and never forgot. He learned his first kata from a screen, his second from a book, and his third from Shihan himself — who took one look at the kid rewinding a tape in the corner and decided the dojo could use a student who wanted it that badly.

## Backstory (proposal)

VHS grew up on tapes: grainy, tracking-wobbled tapes of fighters he had never met, doing things he had never seen. He joined the dojo the week he turned old enough to travel to the mountain, and he has been rewinding ever since — every loss, every lesson, every strike, played back until it makes sense. He guards the dojo's gate because the gate is where the tapes come true.

## Canon fit

VHS belongs to Central Mountain, carrying the Earth force. They appear in God Within mode at Central Mountain dojo (rung 2) as a enemy, and serve the mode's story as the dojo's video-tape student — the fighter who learned karate from a screen.

## The fight — what makes it different

A Karate enemy with video-tape timing — his combinations are copied from old fights, so they are odd, old-fashioned, and hard to read. His rhythm is not a dojo rhythm, it is a tape rhythm: pause, rewind, play. The fight is different because his patterns come from another era's fights.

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
