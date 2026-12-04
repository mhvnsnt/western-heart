# TURNCOAT — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | TURNCOAT |
| **Source character** | Ray Cooper (Urban Reign (PS2, 2005)) |
| **Source style** | Submission |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 70 |
| **Role in God Within** | Enemy — Helix Palace (rung 1) |
| **Land / force** | Helix Palace / Metal |
| **Soul / life** | BYOU — Life 6 of the eight (病) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**BYOU — Life 6 of the eight** (病, sickness — moves wrong, unreadable; vessel: Zui, the vessel, the monk (Byou's own form is the lizard spirit-body, GLB pending)).

Unlocking TURNCOAT unlocks BYOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select TURNCOAT there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Ray Cooper's Submission behaviour: dirty holds, early breaks, attacks on the reset, betrayal timing. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Shadow Platoon soldier and a former forces man who tried to kill his own friend — the one thing in his past that nobody in the Platoon will talk about, and the one thing everyone knows. He fights like a man with nothing left to lose, because he has already lost the only thing that mattered: the trust of the men he fought beside.

## Backstory (proposal)

Turncoat was a soldier once, and a friend once, and both of those things ended the night he tried to kill a man he had shared a foxhole with. The Platoon took him because the Platoon does not ask about the past — it asks about the next order. He fights in the palace because the palace is the last place in the world that will have him, and he guards it the way a man guards the last thing he has.

## Canon fit

TURNCOAT belongs to Helix Palace, carrying the Metal force. They appear in God Within mode at Helix Palace (rung 1) as a enemy, and serve the mode's story as a Shadow Platoon soldier who tried to kill his own friend — the last man the palace will have.

## The fight — what makes it different

A Submission enemy — a traitor's fight: fast, dirty, and without a single clean move. His holds are illegal in every book, his breaks are early, and his timing is built on betrayal — he attacks when the player expects a reset. The fight is different because the danger is the fake-out: Turncoat's whole game is the moment the player relaxes.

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
