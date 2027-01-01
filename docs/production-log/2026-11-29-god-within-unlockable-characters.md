# 2026-11-29 — God Within mode-only unlockable characters (design + roster)

Owner orders 2026-11-29 ~10:45 CST (the unlock system) and ~11:02 CST (the
nine souls / eight lives). Written locally, held from the branch — the
branch tip is gutted (push.sh base_tree bug; repair lane restoring it). This
entry and the docs push when the parent clears the branch.

## What was designed

The WWE GameCube shop loop, rebuilt on the shard economy: earn shards in God
Within mode (fights, Rank S, voyages, dreams) → meet a mode-only character
as an enemy or boss → defeat them (the defeat opens their listing) → buy
them in the Trader's Phantom Marketplace → they join the roster and appear
in character select for ALL modes. Default is defeat AND money in
combination; defeat-only / money-only per character is the owner's call.
Once bought, bought forever — soul-bound to the player, surviving death,
reincarnation and new playthroughs. Price tiers are proposals (Street 2,500
/ Contender 5,000 / Major 10,000 / Boss 25,000 / Legend 50,000 shards),
anchored to WrestleMania XIX's $5,000 tutorial payout and $200–$500 arenas
against the mode's 100,000-shard completion payout. The owner sets the real
numbers.

## The nine souls (owner design ~11:02 CST)

God Within mode IS living through the lives of the nine souls. The eight
lives (TOU, JIN, SHA, GYOU, ZEN, BYOU, RETSU, KAI) are the playthrough /
unlock order; RIN returns on the ninth life. Every unlockable belongs to
one of the eight lives, and its sheet says which one — by nature (TOU the
pit brawlers, JIN the swordsmen, SHA the crossers, GYOU the movers, ZEN the
masters, BYOU the broken, RETSU violence-as-a-trade, KAI the traveling
circuit). The soul is not the rung. Unlocking a character unlocks that
soul's story in this mode, and the story carries into the other modes: select
them there, or reincarnate as them, and you are playing their story anyway.
BYOU is the sick soul AND soul 6. Byou is the spirit, the lizard; Zui is the
vessel, the monk — same being, two forms.

## The roster — 148 characters, one sheet each

- Urban Reign: 57 (59 profiles named in FAQ v2.6, minus Paul Phoenix and
  Marshall Law — no Tekken character appears in WH). FAQ says 60; one
  unaccounted, flagged.
- Def Jam Vendetta: 46 (12 rappers + 31 originals + D-Mob + Dabo + S-Word).
  18 return in FFNY; their Vendetta sheets carry the return note.
- Def Jam: Fight for NY: 45 new (63 named on the cast list vs "usually
  listed at 69" — six unaccounted, flagged).
- WWE: qualification report only — no full sheets yet. 2K26 Bannon renders
  pass the bar (17,984–99,837 tris) but are Bannon-repo assets, not WWE game
  files; raw 2K26 files unlocated (TeraBox pull restart is the owner's
  call); SvR / 2K13–16 unmeasured; GameCube models below bar, their unlock
  system is the template.

Quality bar (expansion doc §A): full-humanoid floor 16,000 tris (Pantera
shell 16,683 is the lowest featured fighter). Every sheet carries two
verdict lines — source body CANNOT PASS YET (UR OBJs are zero-face vertex
soup; Def Jam has no model files on disk) and WH reskin body PASS ON BUILD
(built to 16,000, measured on first build). No FAIL is ever proposed.

## First three characters ready to show him

1. **RONIN** (Brad Hawk, All-Round) — boss, Final Shrine rung 5, soul RETSU
   Life 7. Defeat as a final boss + 50,000 shards (Tier 5 Legend).
2. **LIAN** (Shun Ying Lee, Kung Fu + sword) — boss, Octagonal Shrine rung 3,
   soul JIN Life 2. Defeat as a boss + 25,000 shards (Tier 4 Boss).
3. **HELLION** (Glen Kluger, Power) — boss, Plains of Chi-U pits rung 2,
   soul TOU Life 1. Defeat as a boss + 25,000 shards (Tier 4 Boss).

## Decisions the owner has to make

Prices (per tier or per character); defeat-vs-money combinations
(defeat-only / money-only per character); Rank gates beyond the secret
character MAYOR (Rank S + 1,000 shards); each character one by one; the WWE
TeraBox pull restart; UR's 60th character and FFNY's six missing names.

## Files (local, held)

- `docs/GOD-WITHIN-UNLOCKABLE-CHARACTERS.md` (50,300 B) — system + index.
- `docs/god-within-unlockables/*.md` (148 sheets).
- Workdir: `~/workspace/_god-within-unlockable-characters-20261129/`
  (system-template.md, generate.py, data/*.json, out/).
