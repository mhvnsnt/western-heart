# Western Heart — unassigned fighters and unassigned moveset bases (2026-12-26)

— Muse Cape

Main audited: `c08867eaf2ad73d364a18147d4905b7202f1dadd`.
Registry: `game/data/unassigned-movesets-20261226.json`.
Gate: `game/tests/unassigned-movesets.test.mjs`.

## Direct answer

**20 Western Heart fighters still have no unique primary moveset assigned
to them.** They are on 11-move stub kits fed by shared Tekken 3 banks and
Urban Reign donors. A shared donor is not “somebody's moveset” — nobody
owns it, and fighters are not supposed to share kits.

**Onyx is one of the 20.** Right now Onyx is an 11-move stub on the T3
Bryan bank with Urban Reign donor `ur-char056`. No unique primary has been
assigned to her yet.

The 20: Aaron Ruben, Brutus, Cipher, Cody, Echo, Edwin Kennedy,
Hall Nighter, Hollow, Jager, Kobra, Maime, Onyx, Stan Combs, Static,
Stick-Up, Titan, Triple XXX, Tyneshia, Viper, Wreck Patterson.

Four of them already have Virtua Fighter candidates recorded in
`game/data/moveset-library/claimed-map.json`, **not locked**:
Aaron Ruben → Akira Yuki, Cipher → Goh Hinogami, Cody → Jacky Bryant,
Jager → Vanessa Lewis.

## Assigned, but still stub / small / bytes missing

These fighters do have somebody assigned; the kit is just not finished:

- Finxsse = Lei-Fei (owner-locked), Master Sensei = Leroy Smith blend,
  Tarzanian Devil = Yoshimitsu bank + Urban Reign donor (owner decision
  owed: keep it or take a different/full base — Phantom is Yoshimitsu
  primary). All three are still 11-move stubs.
- Bannon = Jeffry McWild (27 rows, clip bytes 0), El Toro de Oro = Wolf
  Hawkfield (29), Pablo = El Blaze (36). The El Toro / Pablo / Finxsse
  Virtua Fighter assignments are owner-locked from 2026-10-22.
- Charger = Blanka, Kronos = Zangief + Golem, Deathfang = Iori Yagami,
  Koreshi = Kakashi — assigned, clip bytes 0 until readable owned PC
  installs land.
- Zen (Dural intentional null) and DXMMII (Mokujin mimicry) have no own
  kit by design. They are not counted in the 20.

Denominator note: `FULL_ROSTER` on main has 85 entries including Madelyn
(test rig, excluded) and Okashii Gyōza (Feng Wei assigned). The Dec 26
audits still report selectable 84 / fighters 83 with Okashii's bake
pending, so this audit does not inflate the fighter denominator.

## Tekken bases nobody has been assigned

**12 named Tekken bases are unassigned in total.**

Tekken 7 held banks (graph/clips in repo, ready to assign now) — **8**:
Kazumi Mishima, Fahkumram, Craig Marduk, Claudio Serafino, Eliza,
Kazuya Mishima, Leo Kliesen, Lidia Sobieska.
(Fahkumram and Lidia frame data were marked missing in the best-fit
audit; the banks themselves are held.)

Tekken 8-only additions, frame data only, clip bytes 0 — **4**:
Azucena, Clive Rosfield, Reina, Victor Chevalier.

Claudio, Fahkumram, Kazuya, Leo and Lidia appear in both lists, which is
why 8 + 4 = 12, not 17. Jack-8 is not counted: Samura1 already holds the
Jack family base. Devil Jin is Demonio's devil form.

Honest discrepancy, named not rounded: docs claim Tekken 8 frame data
43/43 characters, but `game/data/t8_frame_tables.json` on main contains
41 characters. The unassigned list above is computed from the 41 actually
in the file.

## Other games: unassigned pools, honestly graded

- **Virtua Fighter 5** — locked: Bannon/Jeffry, El Toro/Wolf,
  Finxsse/Lei-Fei, Pablo/El Blaze. Candidates not locked: Aaron/Akira,
  Cipher/Goh, Cody/Jacky, Jager/Vanessa. Held template rows unassigned:
  Akira 20, Sarah Bryant 14, Kage-Maru 14. Full VF clip bytes 0; a
  readable owned PC VF5 R.E.V.O. install unlocks the whole roster.
- **Dead or Alive 6** — 31 stance banks held/retargeted; Bass Armstrong
  is assigned to Vain Abel, leaving **30 unassigned stance banks**:
  Ayane, Bayman, Brad Wong, Christie (DOA), Diego, Eliot, Hayabusa,
  Hayate, Helena Douglas, Hitomi, Honoka, Jann Lee, Kasumi, Kokoro,
  Kula Diamond, Leifang, Lisa Hamilton, Mai Shiranui, Marie Rose, Mila,
  Momiji, NiCO, Nyotengu, Phase 4, Rachel, Raidou, Rig, Tamaki,
  Tina Armstrong, Zack. Fight moves mapped **0** of the claimed 12,816
  clips — the number-to-move map is owed, and a later held-batch audit
  marked that clip count unverified/not on main. Stance-only today.
- **Urban Reign** — 944 motions, 529 inputs wired, 461 blocked-unproven.
  This is the donor pool already feeding the stub fighters; finishing
  the name-proof is one route to completing their kits without assigning
  a retail character.
- **AKI No Mercy / VPW2** — 53 wrestler identities extracted, 1,395
  named moves. Undertaker is assigned to Cain Elias; The Rock is part of
  Cornerstone's hybrid. The rest is a shared grapple pool, not 51 ready
  per-fighter kits.
- **Def Jam: Fight for NY** — 142 fighter rows, 1,082 WAZA rows, five
  style kits (STF/MAR/WRE/SUB/KIC), playable clips **0** because the
  `.orl`/`.ord` motion bytes are absent. Fighter/style assignment is
  owner-owed.
- **Fire Pro / King of Colosseum II** — 2,926 distinct KOC2 moves /
  5,090 converted clips claimed, shared move and CPU pool, no named
  primary assignment. Later held-batch audit marked the counts
  unverified.
- **Samurai Shodown** — Kusaregedo is assigned to Burger's forms as
  timing/hitboxes only; no 3D Kusaregedo exists in any Samurai Shodown.

## Tool-only games: rosters exist, bytes held 0

Street Fighter 6 (Charger=Blanka, Kronos=Zangief assigned), King of
Fighters XV (Deathfang=Iori), Virtua Fighter 5 R.E.V.O., Naruto Storm
(Koreshi=Kakashi), WWE 2K26 (Cain=Undertaker), Sparking! ZERO (Liminal
Chamber arena), SoulCalibur VI, Mortal Kombat 1 / Injustice 2, Yakuza /
Like a Dragon, Nioh 2 — plus Tekken 8. Every other character in those
games is unassigned to a Western Heart fighter, but none of their
movesets can go in until a readable owned PC install is extracted.
Complete already-converted pack: **0/18** routes.

## What can actually be assigned today

1. **8 full Tekken 7 banks** — the only complete held primary kits with
   nobody on them.
2. **4 Tekken 8-only frame-only bases** — rows/inputs can be built now,
   clips stay UNMAPPED until Tekken 8 bytes land.
3. **30 DOA6 stance banks** — stance today, full kit after the
   number-to-move map.
4. **4 Virtua Fighter candidates** already recorded, awaiting lock.
5. Urban Reign / AKI / Def Jam / KOC2 shared pools for the wrestling
   side of the roster.

Owner decision owed: pick primaries for the 20 from the pools above, or
keep their Urban Reign donor identity and finish those kits to full.
This audit locks no assignment and invents no canon.

— Muse Cape
