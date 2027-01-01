# BOLO — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | BOLO |
| **Source character** | Bo (Def Jam: Fight for NY (2004)) |
| **Source style** | Kickboxer |
| **Source rank** | Fighter (FFNY) |
| **Source unlock** | Playable in FFNY (story/arcade) |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking BOLO unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select BOLO there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Bo's behaviour: circular swinging kickboxing, heavy roundhouse kicks, weight-as-weapon, bolo momentum. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Plains fighter and a bolo — heavy, round, and completely without fear. He fights the way a bolo swings: in circles, with weight, and with a complete understanding of the fact that the circle always comes back around. The crowd respects him because he is the heaviest thing in the Plains, and the fighters fear him because a circle does not stop, and neither does he.

## Backstory (proposal)

Bolo came to the circuit because the circuit was the only place where a bolo could be a man — and Bolo has always been a bolo. He fights in the Plains because the Plains are where the bolos prove they can swing, and Bolo has been swinging since the day he walked in. He is heavy, round, and completely without fear, and the fighters who face him learn that a bolo is not a blade. It is a weight.

## Canon fit

BOLO belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the Plains' bolo — heavy, round, and completely without fear.

## The fight — what makes it different

A Kickboxer — a bolo's fight. His kicks swing in circles, and his footwork is a weight the player cannot move. The fight is different because the opponent is a circle: Bolo's whole game is the swing, and the player has to survive a fighter who always comes back around.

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
