# Western Heart — free Tekken bases for the 19 who need movesets (2026-12-26)

— Muse Cape

## Direct answer

Yes — more than the 7 free Tekken 7 bases, but not quite 19 distinct
Tekken kits. **17 distinct free Tekken bases** exist across Tekken 7,
Tekken 8, and legacy Tekken. That leaves a **shortfall of 2** against
the 19 fighters who still need a unique primary (Onyx is out — Eliza
locked/wired PR #2210).

## The 19

Aaron Ruben, Brutus, Cipher, Cody, Echo, Edwin Kennedy, Hall Nighter,
Hollow, Jager, Kobra, Maime, Stan Combs, Static, Stick-Up, Titan,
Triple XXX, Tyneshia, Viper, Wreck Patterson.

## Tier 1 — Tekken 7 held full banks, assignable now (7)

Kazumi Mishima, Fahkumram, Craig Marduk, Claudio Serafino,
Kazuya Mishima, Leo Kliesen, Lidia Sobieska.
(Eliza was the 8th; Onyx took her.)

## Tier 2 — Tekken 8-only, frame data held, clip bytes 0 (5)

Azucena, Clive Rosfield, Reina, Victor Chevalier, **Miary Zo**.
Frame rows held in `docs/t7t8-reference/frame-data-t8-full/` (43
characters + generic). The prior audit (PR #2209) read
`game/data/t8_frame_tables.json` (41 characters) and missed Miary Zo.
Rows/inputs can be built now; clips stay UNMAPPED until a readable
owned PC Tekken 8 install is extracted. Not free: Kunimitsu (Rin),
Roger Jr. (Menajerii), Jun (Megami), Anna, Heihachi (Diablo),
Eddy (King Tyrant), Armor King (Yukihyō), Bob (Burger), Feng (Gyōza).

## Tier 3 — Legacy Tekken distinct kits, anim bank held (5)

Bruce Irvin, Michelle Chang, Forest Law, Jinpachi Mishima, Unknown.
Banks held at `game/assets/anim/t3/{bruce,michelle,forest,jinpachi,unknown}`.
These are real distinct kits from Tekken 2/3/5/Tag-era games, but
older and smaller than a Tekken 7 bank — each needs a completion pass
(throws/chains/generics) before it counts as a full primary.
Not free: Baek (Kevin), Wang (Byou), Gon (Dorowani), True Ogre,
Bosconovitch, Lei (Rave), Julia (Nightwolf), Marshall Law
(Buffalo Bill), Raven/Master Raven family (Pond).

## Math

7 + 5 + 5 = **17 distinct free Tekken bases vs 19 needed = short 2.**

## Tier 4 — held but clone/variant, not recommended (7)

Angel, Alex, Sebastian, Slim Bob, Miharu Hirano, Violet, Tiger Jackson.
Banks held, but these are variant kits of bases already assigned
(Devil Kazuya / Roger / Lili / Bob / Xiaoyu / Lee / Eddy). Using them
as primaries breaks the no-shared-movesets rule in spirit unless
heavily differentiated. Combot (mimic, DXMMII's job) and
P-Jack/Gun Jack (Jack family, Samura1) excluded outright.
Legacy with no held bank: Azazel, Nancy-MI847J, Jaycee,
Kunimitsu I, Armor King I.

## Covering the last 2+

Other-game pools already audited (PR #2209): Dead or Alive 6 has 30
unassigned stance banks; Virtua Fighter candidates are recorded for
Aaron (Akira), Cipher (Goh), Cody (Jacky), Jager (Vanessa), not
locked; Urban Reign / AKI / Def Jam / KOC2 shared pools remain.
So 19 primaries are coverable — just not from distinct Tekken kits
alone.

No assignment is locked or invented by this audit. V picks primaries.
Perfected stays 0/83.

— Muse Cape
