# God Within — Mode-Only Unlockable Characters

Owner order 2026-11-29 ~10:45 CST. Status: **design + proposed roster, on the
branch, not merged.** Nothing here is built. Nothing here is canon until the
owner says so — every name, bio, backstory and price on every sheet is a
PROPOSAL, and he approves each character one by one.

Companion docs: `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` (the inventory —
what T5 has, what is wired now) and `docs/GOD-WITHIN-EXPANSION-DESIGN.md`
(the quality bar, the expanded enemy/boss/stage designs, the economy
deep-dive). This doc does not repeat them; it designs the unlock system and
indexes the characters it unlocks.

**How to read the buckets — they are never mixed:**

| Bucket | Meaning |
|---|---|
| **WIRED** | Built on the branch, proven playing. |
| **DESIGNED** | Written down as a design only. No code, no build, not playable. |
| **PROPOSAL** | This doc's new proposal. The owner's call. Never presented as decided. |
| **MISSING / GAP** | Not here. Named plainly with the exact reason and the path to close it. |

**Canon verdicts — every proposed element carries one (owner correction
~10:48 CST):**

| Verdict | Meaning |
|---|---|
| **FITS** | Fits Western Heart + Eastern Mind canon as proposed. |
| **NEEDS CANON REWORK** | The idea does not fit WH/Eastern Mind canon as framed. It needs a rework (or a drop) before it can be built. Never presented as decided. |
| **ON HOLD** | The owner has not approved the idea. It stays parked until he calls it. |

---

## 1. The system, in the owner's words

Our canon selectable characters exist, AND this mode has characters that ONLY
appear in this mode — as enemies and bosses. When you beat/defeat them in the
mode, or do certain things, or earn a certain amount of money (in
combination), it unlocks the ability to BUY them with in-game money — like
the old WWE GameCube games (WrestleMania XIX, Day of Reckoning: earn money
from matches, spend it in the shop to buy wrestlers/arenas, then they are
usable everywhere). Once bought, they show up in the character select and
are pickable in the OTHER modes too.

Reskin characters from Urban Reign first, show them to him one by one
individually, give them character names for this game/universe, bios,
backstories, canon — then they appear as enemies and bosses with certain
unlock criteria.

### The nine souls and the eight lives (owner design 2026-11-29 ~11:02 CST)

God Within mode **IS living through the lives of the nine souls**. It is how
you get the characters who are not already on the character select: play the
mode, live the life, unlock the soul — then that fighter joins the select
and can be picked in the other modes too.

The order of the eight lives is the **playthrough/unlock order**:

| Life | Soul | Kanji | Nature | Vessel |
|---|---|---|---|---|
| 1 | TOU | 闘 | Battle itself — exists only to fight | Pantera |
| 2 | JIN | 刃 | The blade — precise, ritual, terrifying | Phantom |
| 3 | SHA | 沙 | Sand — flows, erodes, surrounds | Saku Ra (bloom) + Kinpo (thorn) + Awa Pop (bubble) |
| 4 | GYOU | 行 | Motion itself — cannot stop moving | Unvesseled (a splinter is trapped in Cyborg X) |
| 5 | ZEN | 禅 | Stillness — barely moves, doesn't need to | Unvesseled — refused the trial |
| 6 | BYOU | 病 | Sickness — moves wrong, unreadable | Zui, the vessel, the monk |
| 7 | RETSU | 烈 | Violence — pure destructive force | Skull |
| 8 | KAI | 海 | The sea — rhythmic, unstoppable | King Tyrant (tide) + Star (current) |

**RIN returns on the ninth life**, when all eight are lived. (RIN 凛 —
dignified, cold, self-possessed; vessel Demonio.)

**BYOU is the sick soul AND soul 6** — confirmed by the owner 2026-11-29.
**Byou is the spirit, the lizard; Zui is the vessel, the monk — same being,
two forms. Do not conflate them.** (Zui is the monk who carries the sick
soul; Byou's own form is the lizard spirit-body, GLB pending.)

Every unlockable in this doc belongs to one of the eight lives, and their
sheet says which one. The rule (proposal): the soul is **whose life the
character belongs to, by nature** — TOU takes the pit brawlers, JIN the
swordsmen, SHA the crossers and exiles, GYOU the dancers and the fast ones,
ZEN the masters and the disciplined, BYOU the broken and the discarded,
RETSU those who chose violence as a trade, KAI the traveling circuit and
the marketplace. **The soul is not the rung:** a BYOU character can guard
the first gate, because when you are living BYOU's life, that is where you
meet them. The unlock order is the order of the lives, not the order of the
rungs. Every soul assignment in this doc is a proposal — the owner and the
story lane correct it one by one.

Unlocking a character unlocks **that soul's story** in this mode — and the
story and canon carry into their story mode in the OTHER modes: when you
select the character there, or when you reincarnate as them, you are playing
their story anyway. The mode is the way in; the other modes are the same
story, continued. (Full universe + per-fighter stories:
`docs/GOD-WITHIN-STORY-AND-CANON.md` §1.4 and §5.2 — this doc is the
unlock system, not the story; where the two overlap, the story doc is the
source for canon.)

Soul distribution across the 148 unlockables (proposal): TOU 33, KAI 37,
JIN 18, BYOU 18, GYOU 13, ZEN 11, RETSU 10, SHA 8. KAI holds the whole
traveling circuit; SHA holds few, because exiles are rare.

## 2. Where the template comes from (grounded)

The loop is not invented — it is the WWE GameCube shop system, rebuilt on
the shard economy the mode already has:

- **WrestleMania XIX (GameCube, 2003).** Revenge mode earns cash; the cash
  is spent at the **WWE ShopZone** (modelled after WWE's merch store) on
  superstars, arenas, extra skills/attributes, and create-a-wrestler
  parts, clothing and moves. **Bosses unlock by BEATING them:** complete the
  last mission of a Revenge stage and the boss you faced becomes available
  in exhibition; each stage completion unlocks a Boss plus more revenge
  stages; repeat runs unlock a random new Boss each time. Completing the
  tutorial pays **$5,000**. Arenas cost **$200–$500** (Heat / House Show
  $200; SummerSlam / Royal Rumble / No Way Out $400; Unforgiven / No Mercy /
  WrestleMania / Survivor Series / Armageddon $500).
- **WWE Day of Reckoning (GameCube, 2004).** Story mode earns cash for the
  same ShopZone: clothes, moves, templates, pay-per-view arenas, weapons.
  **Legends unlock by story stage:** Andre the Giant = beat Stage 1
  (Developmental); Brutus Beefcake + Greg Valentine = beat Stage 2 (Sunday
  Night Heat); Bret Hart = beat Stage 3 (WrestleMania XX). Tutorial lectures
  pay $20,000 for 30 of 33 completed.
- **Def Jam: Fight for NY (2004) itself.** Winning matches unlocks the
  fighter defeated, as well as their Blazin' Move, and often the jewelry —
  defeat-to-unlock is native to the source, not grafted onto it.

The God Within version keeps the same shape and swaps the currency: cash
becomes **shards** (the mode's shared WHIdentity wallet — see the inventory
doc §C), the ShopZone becomes the **Trader's Phantom Marketplace** (rung 6,
already wired), and the Revenge stages become the mode's **rungs and
stages**.

## 3. The loop

1. **Earn shards in God Within mode.** Fights, Rank S clears, voyages, and
   dreams all pay shards into the shared wallet (the mode completion payout
   is 100,000 shards per character — see the expansion doc §H for the
   economy deep-dive; this doc does not re-number the economy).
2. **Meet the mode-only character.** They appear only inside God Within
   mode — as a street enemy, a stage enemy, or a boss — at the stage and
   rung listed on their sheet. They do not appear in character select, and
   they do not appear in any other mode, until they are unlocked.
3. **Defeat them.** The defeat condition on their sheet is the gate: beat
   them once, beat them on their home rung, or beat them as the boss of
   their fight. Meeting the condition does not give you the character — it
   makes their **listing appear in the Phantom Marketplace**.
4. **Buy them in the shop.** The Trader sells the listing for the shard
   price on their sheet. Paying is the purchase.
5. **They join the roster.** Once bought, the character appears in
   character select for **ALL modes** — God Within, story, versus, arcade —
   and can also be picked as a vessel in God Within mode itself. And their
   story comes with them: unlocking a character unlocks that soul's story
   in this mode, and the story and canon carry into their story mode in the
   other modes — when you select them there, or when you reincarnate as
   them, you are playing their story anyway (§1, the nine souls).

## 4. Defeat + money, in combination

The owner's rule is that the two requirements combine. The default shape,
per character, is **BOTH**: the defeat condition opens the listing, the
shard price buys it. Neither half alone gives you the character.

- **Defeat-only** (no shard cost) and **money-only** (buy without fighting
  them) are both possible shapes for a character — a story reward, or a
  Trader special — but neither is the default, and neither is assigned to
  any character in this doc. The owner sets that per character, one by one.
- **What counts as "defeated":**
  - *Beat them once* — any rung where they appear as an enemy. Tiers 1–2.
  - *Beat them on their home rung* — the fight has to happen at their
    stage. Tier 3.
  - *Beat them as a boss* — the boss fight, not a random mob appearance.
    Tiers 4–5.
  - A Rank condition can be added on top (the secret character on this
    roster needs a Rank S clear). The owner decides whether Rank gates
    apply anywhere else.
- **Persistence — once bought, bought forever.** The purchase is
  soul-bound to the player, not to the vessel: it survives death,
  reincarnation into a new vessel, and new playthroughs. You never pay
  twice for the same character, and a character you bought never leaves
  the roster.

## 5. Price tiers (PROPOSAL — the owner sets the numbers)

Anchored to the grounded numbers above: the WM XIX tutorial paid $5,000
(the first money a player ever holds), arenas ran $200–$500, and the God
Within mode completion payout is 100,000 shards. The tiers below are
proposals scaled to that payout — the owner sets the real numbers.

| Tier | Name | Who | Defeat condition | Price (proposal) |
|---|---|---|---|---|
| 1 | Street | Minor enemies, ★–★★ | Beat once | 2,500 shards |
| 2 | Contender | ★★★ fighters | Beat once | 5,000 shards |
| 3 | Major | ★★★★ fighters | Beat on home rung | 10,000 shards |
| 4 | Boss | ★★★★★ / bosses | Beat as a boss | 25,000 shards |
| 5 | Legend | Final-boss tier | Beat as a final boss | 50,000 shards |

A full mode completion (100,000 shards) buys roughly four Tier 4 bosses,
or twenty Tier 2 contenders, or one Legend plus one Boss plus two
Contenders — before the economy deep-dive in the expansion doc says
otherwise. The secret character (Tier 1 price, Rank S gate) is the
exception that proves the tiers are about the fight, not the money.

## 6. The quality bar (measured, not eyeballed)

Owner law (2026-11-29): enemy and boss models must meet or exceed the
quality of the models already in the game — measured by polygon/triangle
counts, judged against the current roster. **KoC2 and VPW2 models are
EXCLUDED** — never proposed. (See `docs/GOD-WITHIN-EXPANSION-DESIGN.md`
§A for the full measurement table; this section states the rule the sheets
follow.)

- **FULL HUMANOID BAR: 16,000 triangles.** The lowest featured fighter is
  the Pantera shell at 16,683. A humanoid enemy or boss must clear 16,000
  to stand next to the roster.
- **SMALL / CREATURE FLOOR: 5,000 triangles.** The smallest in-game body
  is Baek at 5,361.
- **THE CEILING IS NOT THE BAR.** Megami at 2,186,137 triangles and the
  ~1.9M dense sculpts are the ceiling. A new body needs 16,000, not 2M.
- **Every sheet carries two verdict lines:**
  1. *Source model body* — Urban Reign and Def Jam sources are **CANNOT
     PASS YET**: UR's extracted OBJs are bone-local vertex soup (zero
     triangle faces, bind matrices never found); Def Jam has no model files
     on disk at all. No triangle count exists to judge. The source mesh is
     reference only and is **never shipped as-is**.
  2. *WH reskin body* — **PASS ON BUILD**: the reskin is built fresh to
     the 16,000 floor and measured on first build. If it does not clear
     16,000, it does not ship.
- **Never propose a FAIL.** No sheet proposes shipping an unmeasured source
  mesh, and no sheet proposes a body below the bar.

## 7. The reskin rule (standing)

Behaviour and moveset are pulled; body, name and canon become WH-original
— the same pattern as the existing reskin map (`lane-c-reskin-map.md`) and
the Sato integration (Sato characters replaced by WH characters, never
cloned). That rule does three jobs at once:

1. It keeps every unlockable at roster quality, because the body is built
   to the bar instead of inherited from a PS2-era mesh.
2. It keeps real people out of the game as themselves: a Def Jam artist's
   fighting style is pulled, the artist is not. The WH character is a new
   person who fights that way. No rapper, wrestler or actor appears in
   Western Heart under their own name or likeness.
3. It keeps Tekken out: Urban Reign's Paul Phoenix and Marshall Law are
   **excluded** — no Tekken character appears in WH, and their slots are
   already WH roster slots.

Canon verdicts on the sheets follow the owner's ~10:48 CST correction:
every character is marked FITS, NEEDS CANON REWORK, or ON HOLD. A reskinned
character whose WH name, land and force fit the Trial is FITS; anything
that needs a rework before it can be built is marked, never smuggled in.

**What is NOT in this lane:** no model reskinning (that happens per
character only AFTER he approves that character one by one — a later build
lane); no code changes; no changes to the economy numbers (the expansion
lane owns the economy deep-dive — referenced, not duplicated).

## 8. The roster — 148 characters

One file per character under `docs/god-within-unlockables/`. The owner is
shown each character one by one, individually, from its own file. Status
is tracked per character: proposed / shown to owner / approved / reskinned /
unlocked-in-game.

### Urban Reign — 57 characters

Urban Reign (PS2, 2005): 100 missions, nine fighting styles, a partner
system, and a roster of street gangs fighting for control of Green Harbor.
Fifty-nine profiles are named in the game's FAQ (v2.6); the FAQ text says
sixty, one is unaccounted for — flagged, not invented. Minus the two Tekken
guests (Paul Phoenix, Marshall Law — excluded, §7), **57 sheets**.

The street gangs fight in the Plains of Chi-U street pits and the Phantom
Marketplace; the dojo, the shrine and the mountain hold the masters; the
palace holds the Outlaws and the Shadow Platoon.

| WH name | Source | Soul / life | Role | Stage (rung) | Unlock criteria | Status |
|---|---|---|---|---|---|---|
| [RONIN](god-within-unlockables/ronin.md) | Brad Hawk | RETSU (Life 7) | boss | Final Shrine (rung 5) | Defeat as a final boss + 50,000 shards (Tier 5 Legend) | proposed |
| [LIAN](god-within-unlockables/lian.md) | Shun Ying Lee | JIN (Life 2) | boss | Octagonal Shrine (rung 3) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [HELLION](god-within-unlockables/hellion.md) | Glen Kluger | TOU (Life 1) | boss | Plains of Chi-U pits (rung 2) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [SHIHAN](god-within-unlockables/shihan.md) | Kadonashi | ZEN (Life 5) | boss | Central Mountain dojo (rung 2) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [PALOOKA](god-within-unlockables/palooka.md) | Grimm | TOU (Life 1) | boss | Plains of Chi-U pits (rung 2) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [WARDEN](god-within-unlockables/warden.md) | Dwayne Davis | TOU (Life 1) | boss | Plains of Chi-U pits (rung 2) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [WRANGLER](god-within-unlockables/wrangler.md) | Jake Hudson | TOU (Life 1) | boss | Plains of Chi-U pits (rung 2) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [SIAM](god-within-unlockables/siam.md) | Tong Yoon Bulsook | SHA (Life 3) | enemy | Palace of Dreaming (rung 4) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [GINGA](god-within-unlockables/ginga.md) | Chris Bowman | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [HWARANG](god-within-unlockables/hwarang.md) | Dae-Suk Park | ZEN (Life 5) | boss | Palace of Dreaming (rung 4) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [BLITZ](god-within-unlockables/blitz.md) | Alex Steiner | RETSU (Life 7) | boss | Palace of Dreaming (rung 4) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [BBOY](god-within-unlockables/bboy.md) | Nas-Tiii | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [HYPE](god-within-unlockables/hype.md) | Em Cee | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [BIGDEAL](god-within-unlockables/bigdeal.md) | Real Deal | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [BULLHORN](god-within-unlockables/bullhorn.md) | Ty | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [WRENCH](god-within-unlockables/wrench.md) | Torque | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [FUSE](god-within-unlockables/fuse.md) | Rod | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [BIGSHOT](god-within-unlockables/bigshot.md) | Seth | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SEEKER](god-within-unlockables/seeker.md) | Reggie Boone | ZEN (Life 5) | enemy | Central Mountain dojo (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [VHS](god-within-unlockables/vhs.md) | Zach Parker | ZEN (Life 5) | enemy | Central Mountain dojo (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [DEVOTEE](god-within-unlockables/devotee.md) | Colin Gardner | ZEN (Life 5) | enemy | Central Mountain dojo (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [COYOTE](god-within-unlockables/coyote.md) | Miguel Estevez | SHA (Life 3) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [RUMBLE](god-within-unlockables/rumble.md) | Ramon Perez | SHA (Life 3) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SNAP](god-within-unlockables/snap.md) | Jose Ramirez | SHA (Life 3) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MULE](god-within-unlockables/mule.md) | Emilio Sanchez | SHA (Life 3) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [PROSPECT](god-within-unlockables/prospect.md) | BK | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SHOVEL](god-within-unlockables/shovel.md) | Grave Digga' | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SARGE](god-within-unlockables/sarge.md) | Bones | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [RAM](god-within-unlockables/ram.md) | Booma | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [ACOLYTE](god-within-unlockables/acolyte.md) | Busta | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [TANGLE](god-within-unlockables/tangle.md) | Spider | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [BRUISE](god-within-unlockables/bruise.md) | Pain Killah | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [STRAY](god-within-unlockables/stray.md) | KG | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [RIOT](god-within-unlockables/riot.md) | Napalm 99 | BYOU (Life 6) | boss | Helix Palace (rung 1) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [LIFER](god-within-unlockables/lifer.md) | GD-05 | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [YARD](god-within-unlockables/yard.md) | DR-88 | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [REPEAT](god-within-unlockables/repeat.md) | FK-71 | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [FRESHOUT](god-within-unlockables/freshout.md) | PT-22 | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [DESERTER](god-within-unlockables/deserter.md) | Douglas McKinzie | BYOU (Life 6) | boss | Helix Palace (rung 1) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [HOLLOW](god-within-unlockables/hollow.md) | Jack Bain | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [TURNCOAT](god-within-unlockables/turncoat.md) | Ray Cooper | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CONVOY](god-within-unlockables/convoy.md) | Dillan Anderson | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CIPHER](god-within-unlockables/cipher.md) | Samuel Taylor | BYOU (Life 6) | enemy | Helix Palace (rung 1) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [KENSEI](god-within-unlockables/kensei.md) | Shinkai | JIN (Life 2) | boss | Octagonal Shrine (rung 3) | Defeat as a final boss + 50,000 shards (Tier 5 Legend) | proposed |
| [SUIT](god-within-unlockables/suit.md) | Riki | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SHAKEDOWN](god-within-unlockables/shakedown.md) | Masa | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [ERRAND](god-within-unlockables/errand.md) | Hiro | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SILENCE](god-within-unlockables/silence.md) | Ryuji | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [USURPER](god-within-unlockables/usurper.md) | Lin Fong Lee | JIN (Life 2) | boss | Octagonal Shrine (rung 3) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [RAT](god-within-unlockables/rat.md) | Ye Wei Cheng | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MERCENARY](god-within-unlockables/mercenary.md) | Sha Ying Lai | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [ECHO](god-within-unlockables/echo.md) | Yan Jun Kwan | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [HUSK](god-within-unlockables/husk.md) | Golem | BYOU (Life 6) | boss | Palace of Dreaming (rung 4) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [MIRROR](god-within-unlockables/mirror.md) | Lilian Evans | JIN (Life 2) | enemy | Octagonal Shrine (rung 3) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SAMBA](god-within-unlockables/samba.md) | Kelly Bowman | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SWEETHEART](god-within-unlockables/sweetheart.md) | Vera Ross | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MAYOR](god-within-unlockables/mayor.md) | William Bordin | BYOU (Life 6) | boss | Final Shrine (secret) (rung 5) | Defeat as a boss (Rank S clear required) + 1,000 shards (Tier 1 Street) | proposed |

### Def Jam Vendetta — 46 characters

Def Jam Vendetta (2003): the underground fight circuit run by D-Mob. Four
story protagonists, twelve rappers (plus two Japan-only rappers), thirty-one
original fighters, and the boss himself. **46 sheets.** The circuit fights
in the Phantom Marketplace and the Plains of Chi-U pits — the underground
league, rebuilt as a WH fighting pit.

| WH name | Source | Soul / life | Role | Stage (rung) | Unlock criteria | Status |
|---|---|---|---|---|---|---|
| [KINGPIN](god-within-unlockables/kingpin.md) | D-Mob | RETSU (Life 7) | boss | Phantom Marketplace (rung 6) | Defeat as a final boss + 50,000 shards (Tier 5 Legend) | proposed |
| [LYRIC](god-within-unlockables/lyric.md) | Method Man | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [FUNKY](god-within-unlockables/funky.md) | Redman | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [MOTORMOUTH](god-within-unlockables/motormouth.md) | Ludacris | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [GRIMY](god-within-unlockables/grimy.md) | N.O.R.E. | RETSU (Life 7) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [DON](god-within-unlockables/don.md) | Capone | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [TRILL](god-within-unlockables/trill.md) | Scarface | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [STARK](god-within-unlockables/stark.md) | Ghostface Killah | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [WORDSMITH](god-within-unlockables/wordsmith.md) | Keith Murray | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [DUB](god-within-unlockables/dub.md) | WC | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MOOD](god-within-unlockables/mood.md) | Joe Budden | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [TURNTABLE](god-within-unlockables/turntable.md) | Funkmaster Flex | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SHOGUN](god-within-unlockables/shogun.md) | Dabo | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [BUSHIDO](god-within-unlockables/bushido.md) | S-Word | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [AWOL](god-within-unlockables/awol.md) | Briggs | BYOU (Life 6) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [THROTTLE](god-within-unlockables/throttle.md) | Proof | GYOU (Life 4) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [SUMO](god-within-unlockables/sumo.md) | Tank | TOU (Life 1) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [SCRATCH](god-within-unlockables/scratch.md) | Spider | GYOU (Life 4) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [FIXER](god-within-unlockables/fixer.md) | Manny | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SUGAR](god-within-unlockables/sugar.md) | Carla | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [VU](god-within-unlockables/vu.md) | Deja | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [PEARL](god-within-unlockables/pearl.md) | Opal | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [DIME](god-within-unlockables/dime.md) | Penny | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MELODY](god-within-unlockables/melody.md) | Arii | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [HYENA](god-within-unlockables/hyena.md) | Chukklez | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [CROSS](god-within-unlockables/cross.md) | Cruz | TOU (Life 1) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [G-MAN](god-within-unlockables/g-man.md) | Dan G | TOU (Life 1) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MENACE](god-within-unlockables/menace.md) | Deebo | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [WYRM](god-within-unlockables/wyrm.md) | Drake | JIN (Life 2) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MIGRAINE](god-within-unlockables/migraine.md) | Headache | BYOU (Life 6) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [CRIB](god-within-unlockables/crib.md) | House | TOU (Life 1) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [GLACIER](god-within-unlockables/glacier.md) | Iceberg | ZEN (Life 5) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [KATANA](god-within-unlockables/katana.md) | Masa | JIN (Life 2) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [EXODUS](god-within-unlockables/exodus.md) | Moses | SHA (Life 3) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [NINTH](god-within-unlockables/ninth.md) | Nyne | TOU (Life 1) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [WIRE](god-within-unlockables/wire.md) | Omar | JIN (Life 2) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [RUNT](god-within-unlockables/runt.md) | Peewee | BYOU (Life 6) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [PICKPOCKET](god-within-unlockables/pickpocket.md) | Pockets | JIN (Life 2) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [EDGE](god-within-unlockables/edge.md) | Razor | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SCUFF](god-within-unlockables/scuff.md) | Ruffneck | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [DOODLE](god-within-unlockables/doodle.md) | Sketch | GYOU (Life 4) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [BLIZZARD](god-within-unlockables/blizzard.md) | Snowman | TOU (Life 1) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [FORGE](god-within-unlockables/forge.md) | Steel | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [FLOW](god-within-unlockables/flow.md) | T'ai | ZEN (Life 5) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [SULTAN](god-within-unlockables/sultan.md) | Zaheer | ZEN (Life 5) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [HOWLER](god-within-unlockables/howler.md) | DMX | RETSU (Life 7) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |

### Def Jam: Fight for NY — 45 characters (new in FFNY)

Fight for NY (2004): D-Mob's crew against Crow's crew for New York, plus
the open fighters and the girlfriends. Sixty-three fighters are named on
the cast list; the game is usually listed at sixty-nine — a six-name gap,
flagged, not invented. Eighteen of the sixty-three already have Vendetta
sheets (they keep those sheets, with an FFNY-return note); **45 new
sheets** here. The created Hero is the player, not an unlockable — excluded.

| WH name | Source | Soul / life | Role | Stage (rung) | Unlock criteria | Status |
|---|---|---|---|---|---|---|
| [RAVEN](god-within-unlockables/raven.md) | Crow (Snoop Dogg) | RETSU (Life 7) | boss | Phantom Marketplace (rung 6) | Defeat as a final boss + 50,000 shards (Tier 5 Legend) | proposed |
| [DEFECTOR](god-within-unlockables/defector.md) | Sticky Fingaz | BYOU (Life 6) | boss | Phantom Marketplace (rung 6) | Defeat as a boss + 25,000 shards (Tier 4 Boss) | proposed |
| [BEAT](god-within-unlockables/beat.md) | Comp | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [BANDIT](god-within-unlockables/bandit.md) | Erick Sermon | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CLOCK](god-within-unlockables/clock.md) | Flava Flav | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [TOLL](god-within-unlockables/toll.md) | Freeway | BYOU (Life 6) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [BLACKFLAG](god-within-unlockables/blackflag.md) | Henry Rollins | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [ROC](god-within-unlockables/roc.md) | Memphis Bleek | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CRADLE](god-within-unlockables/cradle.md) | Baby Chris | BYOU (Life 6) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [GRACE](god-within-unlockables/grace.md) | Bless | ZEN (Life 5) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [PRESTO](god-within-unlockables/presto.md) | Magic (Busta Rhymes) | RETSU (Life 7) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [TERROR](god-within-unlockables/terror.md) | Crack (Fat Joe) | RETSU (Life 7) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [MACHETE](god-within-unlockables/machete.md) | Trejo (Danny Trejo) | JIN (Life 2) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [GRINDER](god-within-unlockables/grinder.md) | Bone Crusher | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SPARX](god-within-unlockables/sparx.md) | Bubba Sparxxx | GYOU (Life 4) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [WINDMILL](god-within-unlockables/windmill.md) | Crazy Legs | GYOU (Life 4) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MISSISSIPPI](god-within-unlockables/mississippi.md) | David Banner | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [TUSK](god-within-unlockables/tusk.md) | Elephant Man | SHA (Life 3) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [FAM](god-within-unlockables/fam.md) | Fam-Lay | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MAYHEM](god-within-unlockables/mayhem.md) | Havoc | RETSU (Life 7) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [OG](god-within-unlockables/og.md) | Ice-T | RETSU (Life 7) | enemy | Phantom Marketplace (rung 6) | Defeat on their home rung + 10,000 shards (Tier 3 Major) | proposed |
| [CLOVER](god-within-unlockables/clover.md) | Lil' Flip | GYOU (Life 4) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MACK](god-within-unlockables/mack.md) | Mack 10 | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [HOLLYWOOD](god-within-unlockables/hollywood.md) | O.E. (Omar Epps) | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [INFAMOUS](god-within-unlockables/infamous.md) | Prodigy | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [DUTTY](god-within-unlockables/dutty.md) | Sean Paul | SHA (Life 3) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [STORYTELLER](god-within-unlockables/storyteller.md) | Slick Rick | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [GFUNK](god-within-unlockables/gfunk.md) | Warren G | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [RIDE](god-within-unlockables/ride.md) | Xzibit | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [BRAT](god-within-unlockables/brat.md) | Baxter | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [BOLO](god-within-unlockables/bolo.md) | Bo | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [JADE](god-within-unlockables/jade.md) | Chiang | JIN (Life 2) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CHOMP](god-within-unlockables/chomp.md) | Meca | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CAESAR](god-within-unlockables/caesar.md) | Rome | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SAINT](god-within-unlockables/saint.md) | Santos | ZEN (Life 5) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [CRANIUM](god-within-unlockables/cranium.md) | Skull | JIN (Life 2) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [MANTA](god-within-unlockables/manta.md) | Stingray | TOU (Life 1) | enemy | Plains of Chi-U pits (rung 2) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [CIRCUIT](god-within-unlockables/circuit.md) | Teck | ZEN (Life 5) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [SLEIGHT](god-within-unlockables/sleight.md) | Trick | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 5,000 shards (Tier 2 Contender) | proposed |
| [VOLTAGE](god-within-unlockables/voltage.md) | Carmen Electra | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [CINDER](god-within-unlockables/cinder.md) | Cindy J | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [RUNWAY](god-within-unlockables/runway.md) | Kimora | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [QUEENBEE](god-within-unlockables/queenbee.md) | Lil' Kim | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [DIVA](god-within-unlockables/diva.md) | Shaniqua | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |
| [MISS](god-within-unlockables/miss.md) | Shawnna | KAI (Life 8) | enemy | Phantom Marketplace (rung 6) | Defeat once in God Within mode + 2,500 shards (Tier 1 Street) | proposed |

### WWE — qualification report (no full sheets yet)

No WWE character gets a full sheet in this doc, because no WWE model is
verified in-hand and measured as passing — and a sheet is a promise to show
the owner a character. What is verified:

| Source | Measured | Verdict |
|---|---|---|
| **WWE 2K26 — Bannon renders** (bannon 17,984; viper 17,997; neville 60,954; ronye 99,837 tris) | Yes — Bannon render dir, 2026-11-29 | **PASS** the 16,000 floor — but these are Bannon-repo assets (Bannon characters on the 2K26 rig), not WWE game files, and Bannon assets are not pulled into Western Heart. The PASS proves the 2K26 pipeline's output clears the bar; it does not put a WWE star in the game. |
| **WWE 2K26 — raw game files** (bakedfile01/03.cak, fg-01.bin, .mcd sets) | No | **UNLOCATED** — the Bannon audit (PR #625) records them still unlocated; the pull route is TeraBox `/WesternHeart/teardowns/wwe2k/` via the browser lane. The TeraBox pull died 2026-11-27 when its sign-in window expired; the restart route is the owner's call, unanswered. Until the pull lands and the models are measured, no 2K26 WWE star gets a sheet. |
| **WWE SvR 2007–2011 / WWE 13/14/15 (X360-era recomps)** | No | **NOT MEASURED** — no model files on disk. Era-typical counts sit below the Adri-class bar as direct models, and the only open model-extraction route is the paid X-Rey v5.1 tool ($15, NOT approved — no spend without his say-so). Unblocks: mesh capture from the running recomps, then measure. |
| **WWE GameCube — WrestleMania XIX / Day of Reckoning** | No (models below bar) | **SYSTEM ONLY** — the models are below the bar, but their UNLOCK SYSTEM is the template for this whole doc (§2). The template is already in. |

When a WWE source verifies PASS, its characters get sheets the same way:
source, WH name, bio, backstory, canon fit, role, unlock criteria, quality
verdict. Until then, WWE stays a qualification report, not a roster.

## 9. Gaps and flags (named plainly)

- **Urban Reign's 60th character:** the FAQ text says sixty characters;
  fifty-nine profiles are named. One is unaccounted for. Flagged, not
  invented — if it is found, it gets a sheet.
- **Fight for NY's 69:** the game is usually listed at sixty-nine
  fighters; sixty-three are named on the cast list. Six names are
  unaccounted for. Flagged, not invented.
- **Urban Reign source bodies:** unmeasurable on disk (zero-face OBJs).
  Unblocks: binary RE on the char PPKs, or mesh capture from the running
  recomp. Until then, every UR sheet's source-body line reads CANNOT PASS
  YET and the shipped body is the WH reskin.
- **Def Jam source bodies:** no model files on disk. Unblocks: extraction
  via DefJam-Modding-Tools, or mesh capture from the running recomps.
- **Vendetta / FFNY per-character styles:** assigned from the games'
  five-style system (Streetfighter / Kickboxer / Martial Arts / Wrestling /
  Submission) as working approximations for the reskin lane to confirm at
  build time — the roster names and the behaviours are verified; the exact
  style label per character is not asserted as source fact.
- **Soul assignments:** every sheet names the soul/life its character
  belongs to, by the nature rule in §1 (proposal). The story lane's canon
  is the source for the souls themselves (`docs/GOD-WITHIN-STORY-AND-CANON.md`
  §1.4); where a soul assignment conflicts with the story lane's canon, the
  story lane wins and the sheet is corrected.
- **WWE 2K26 raw files:** unlocated (see §8). The TeraBox pull restart is
  the owner's call.
- **The industry-sources lane** (`docs/GOD-WITHIN-INDUSTRY-SOURCES.md`,
  in progress) is surveying more commercial games for progression/unlock
  systems. This doc is the God Within unlock system itself; where the two
  overlap, the industry doc is the source for outside systems.

## 10. Decisions the owner has to make

1. **Prices.** The tiers in §5 are proposals (2,500 / 5,000 / 10,000 /
   25,000 / 50,000 shards). He sets the real numbers — per tier, or per
   character.
2. **Defeat-vs-money combinations.** The default is BOTH (defeat opens the
   listing, shards buy it). He can call any character defeat-only or
   money-only, one by one.
3. **Rank gates.** Only the secret character (MAYOR) carries a Rank S gate
   in this doc. He decides whether Rank gates apply anywhere else.
4. **Each character, one by one.** Every sheet is a proposal. He is shown
   them individually and approves, reworks, or drops each one. No character
   is reskinned until he approves that character.
5. **The WWE pull.** Whether to restart the TeraBox pull for the raw 2K26
   files (fresh sign-in card, or his phone browser where he is probably
   already signed in) — the route that unblocks WWE sheets.
6. **The unaccounted names.** UR's 60th character and FFNY's six missing
   names — whether to chase them or let them stand as flags.

## Sources

- `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` — inventory (§C wired mode,
  §D translation, §E RPG elements, §F gaps).
- `docs/GOD-WITHIN-EXPANSION-DESIGN.md` — the quality bar + measurement
  table (§A), expanded enemies/bosses/stages, economy deep-dive (§H).
- `game/js/godwithin.js` — anchors, rungs, GODWITHIN_COMBAT (Urban Reign
  10 rows + Def Jam 8 rows as data).
- `~/workspace/_decomp-recomp-harvest-20261120/DECOMP-RECOMP-INVENTORY.md`
  — Urban Reign recomp v1.4.1 + Def Jam sources (where the characters live).
- `~/workspace/urban-reign-defjam-research/RESEARCH_REPORT.md`
  (2026-10-05) — UR 100 missions / 9 archetypes / partner system; FFNY 5
  styles, momentum/Blazin', 9 match types, crowd as weapon, shops, crib hub.
- `~/workspace/_god-within-wireup-wh-20261126/lane-c-reskin-map.md` — the
  reskin map (behaviour pulled, body/name/canon WH-original).
- Urban Reign roster: GameFAQs FAQ v2.6 by Kevin Dinglasan (supercheats
  mirror) — §9 profiles, styles, star ratings, original unlock methods.
- Def Jam Vendetta roster: sorceress.games character guide (46 playable).
- Def Jam: Fight for NY roster: Def Jam Games Wiki cast list (63 named).
- WWE GameCube unlock systems: WrestleMania XIX ShopZone / Revenge-mode
  boss unlocks; Day of Reckoning ShopZone / story-stage Legends — verified
  via web search 2026-11-29.
- Triangle counts: `count_tris.py` (this lane) + `glb_count.py`
  (expansion lane) — pure-stdlib GLB parsers, index count / 3 per
  primitive. Adri-final.glb 40,674 tris (22,852 verts, 16,141,532 B);
  Megami final combine v2 2,186,137 tris (1,501,516 verts, 143,584,388 B).
