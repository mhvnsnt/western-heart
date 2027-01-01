# SUMO — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | SUMO |
| **Source character** | Tank (Def Jam Vendetta (2003)) |
| **Source style** | Wrestling |
| **Source rank** | Story protagonist |
| **Source unlock** | Story protagonist — playable from the start of their story |
| **Role in God Within** | Boss — Phantom Marketplace (rung 6) |
| **Land / force** | Phantom Marketplace / Trade |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat as a boss + 25,000 shards (Tier 4 Boss) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking SUMO unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select SUMO there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Tank's behaviour: sumo-power wrestling, immovable stance, overwhelming takedowns and holds, mountain presence. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A story protagonist and a huge Japanese fighter — the biggest man in the circuit, and the quietest. He does not boast, does not taunt, and does not hurry. He stands, he waits, and when the fight comes to him, he ends it. The crowd loves him because he is a mountain, and the fighters fear him because mountains do not lose.

## Backstory (proposal)

Sumo is the biggest man in the circuit and the quietest, and the two facts are related: a man that big does not need to talk. He came to the pits from across the sea, and he stayed because the pits are the only place where being the biggest man in the room is a job and not a problem. He fights the way a mountain fights: he does not move, and everything that hits him breaks.

## Canon fit

SUMO belongs to Phantom Marketplace, trading under the Trader's element. They appear in God Within mode at Phantom Marketplace (rung 6) as a boss, and serve the mode's story as the biggest man in the circuit — the mountain that does not move.

## The fight — what makes it different

A Wrestling boss — a mountain's fight. His grappling is sumo power: immovable, overwhelming, and final. His takedowns do not just put the player down — they put the player down hard, and his holds are the weight of the whole man. The fight is different because the opponent does not move: Sumo's whole game is the mountain, and the player has to move the mountain or go around it.

## Quality verdict

- **Source model body: CANNOT PASS YET.** No Def Jam model files exist on disk (defjam-work holds build `.o`/`.bin`/XML only). The FFNY teardown (FIGHTER.XML, 142 fighters, 7,948 CAW files) lives in game-reverse-engineering, not on disk. No triangle count exists to judge, so the source body cannot pass yet. It unblocks via DefJam-Modding-Tools extraction or mesh capture from the running FFNY/Vendetta recomps, then measured the same way.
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
