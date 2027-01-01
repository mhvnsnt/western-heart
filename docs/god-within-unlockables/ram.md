# RAM — God Within unlockable

> **STATUS: PROPOSED** — shown to the owner: no. Approved: no. Reskinned: no.
> Unlocked in-game: no. Every name, bio, backstory and canon line on this
> sheet is a PROPOSAL. The owner approves each character one by one; nothing
> here is canon until he says so.


| | |
|---|---|
| **WH name (proposed)** | RAM |
| **Source character** | Booma (Urban Reign (PS2, 2005)) |
| **Source style** | Boxing |
| **Source rank** | ★★★ |
| **Source unlock** | Mission 30 |
| **Role in God Within** | Enemy — Plains of Chi-U pits (rung 2) |
| **Land / force** | Plains of Chi-U / Fire |
| **Soul / life** | TOU — Life 1 of the eight (闘) |
| **Canon verdict** | FITS |
| **Unlock criteria** | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) |

## The soul — which life they belong to

**TOU — Life 1 of the eight** (闘, battle itself — exists only to fight; vessel: Pantera).

Unlocking RAM unlocks TOU's story in God Within mode — and that
story and canon carry into their story mode in the other modes: when you
select RAM there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Owner design 2026-11-29 ~11:02 CST — see the system doc
§1. The eight lives are the playthrough/unlock order; RIN returns on the
ninth life, when all eight are lived.)

## What is pulled (behaviour / moveset)

Booma's Boxing behaviour: forward-pressure boxing, heavy inside hooks, absorbs punishment without flinching, bloody-minded aggression. The body, name and story are WH-original.

The body, name and canon are WH-original — built fresh to the roster bar.
Nothing of the source character's look, name or story is cloned.

## Bio (proposal)

A Westside Gym trainee with a bloody-minded streak a mile wide. He does not box — he rams. He walks through jabs, eats crosses, and keeps coming until the other man is on the canvas or the bell saves him. The gym loves him. The gym also tapes his hands twice as tight as everyone else's.

## Backstory (proposal)

Ram came to the gym because he was too angry for the street and too strong for the jobs that were hiring, and Palooka gave him a bag and a rule: you hit the bag, not the people. He has been hitting the bag ever since, and the bag has never once hit back — which is why the pits are the only place he can find out what he is really made of. He fights because the bag cannot fight back, and he needs to know what happens when something does.

## Canon fit

RAM belongs to Plains of Chi-U, carrying the Fire force. They appear in God Within mode at Plains of Chi-U pits (rung 2) as a enemy, and serve the mode's story as the Westside Gym's bloody-minded trainee — the pits' battering ram.

## The fight — what makes it different

A Boxing enemy — a battering ram in gloves. He walks forward through punishment and throws heavy hooks from inside the player's guard. The fight is different because defense does not stop him: Ram eats the player's best shots and keeps coming, so the player has to either hit harder or move smarter.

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
