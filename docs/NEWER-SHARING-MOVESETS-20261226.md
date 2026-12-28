# Western Heart — newer characters still sharing movesets (2026-12-26)

— Muse Cape

Main audited: `6ac3f8f978c4255ebafdb648b36a184f11baace3`.
Source: `game/js/roster-full.js` Brutal Fist pull-in entries (2026-11-08)
plus the unassigned-movesets audit (PR #2209).
Registry: `game/data/newer-sharing-movesets-20261226.json`.
Gate: `game/tests/newer-sharing-movesets.test.mjs`.

## Direct answer

The newer Brutal Fist cohort is **26 fighters**. Of those, **23/26 are
still on shared 11-move stub kits** — a shared Tekken 3 bank plus an
Urban Reign donor each. That is not a unique connected moveset.

- **20/23 have no unique primary assigned at all** — they need somebody
  assigned *and* that kit connected.
- **3/23 have somebody assigned but are still stubs** — Finxsse
  (Lei-Fei), Master Sensei (Leroy Smith blend), Tarzanian Devil
  (owner decision owed: keep donor kit or different/full base;
  Phantom is Yoshimitsu primary). They need connection/completion.
- **3/26 are assigned and past stub size**, not counted above:
  Bannon (Jeffry McWild, 27 rows), El Toro de Oro (Wolf Hawkfield, 29),
  Pablo (El Blaze, 36). Still small/incomplete, clip bytes owed.

Fighter denominator stays **83** (Madelyn test rig excluded).
Perfected movesets remain **0/83** — no every-input in-engine
owner-verdicted proof yet. This audit locks no assignment and
invents no canon; V picks the primaries.

## Who is sharing which bank (23 stub fighters, 6 shared banks)

- **King bank (5)** — Aaron Ruben `ur-char002`, Brutus `ur-char032`,
  Hall Nighter `ur-char058`, Titan `ur-char001`,
  Wreck Patterson `ur-char031`. Pantera is King primary.
- **Bryan bank (5)** — Jager `ur-char044`, Kobra `ur-char043`,
  Onyx `ur-char056`, Static `ur-char054`, Viper `ur-char021`.
  Skull is Bryan primary — this is why Onyx needs somebody else.
- **Xiaoyu bank (4)** — Cipher `ur-char045`, Echo `ur-char046`,
  Finxsse `ur-char060` (Lei-Fei assigned), Stick-Up `ur-char059`.
- **Jin bank (4)** — Cody `ur-char022`, Maime `ur-char020`,
  Stan Combs `ur-char055`, Tyneshia `ur-char057`.
  Demonio is Jin sole.
- **Yoshimitsu bank (3)** — Hollow `ur-char063`,
  Tarzanian Devil `ur-char041` (decision owed),
  Triple XXX `ur-char062`. Phantom is Yoshimitsu primary.
- **Heihachi bank (2)** — Edwin Kennedy `ur-char061`,
  Master Sensei `ur-char016` (Leroy blend assigned).

## The 20 needing a unique primary assigned + connected

Aaron Ruben, Brutus, Cipher, Cody, Echo, Edwin Kennedy, Hall Nighter,
Hollow, Jager, Kobra, Maime, Onyx, Stan Combs, Static, Stick-Up,
Titan, Triple XXX, Tyneshia, Viper, Wreck Patterson.

Recorded Virtua Fighter candidates, **not locked**: Aaron Ruben →
Akira Yuki, Cipher → Goh Hinogami, Cody → Jacky Bryant,
Jager → Vanessa Lewis.

Free held Tekken 7 banks ready to assign now (8): Kazumi Mishima,
Fahkumram, Craig Marduk, Claudio Serafino, Eliza, Kazuya Mishima,
Leo Kliesen, Lidia Sobieska. Tekken 8-only frame-only (4): Azucena,
Clive Rosfield, Reina, Victor Chevalier — clip bytes 0.
See PR #2209 for the full unassigned-base denominator.

## Not sharing / not in this count

Okashii Gyōza has Feng Wei assigned. Retsu (Gigas) and Kai (Noctis)
have owner-locked primaries. Zen (intentional null) and DXMMII
(Mokujin mimicry) have no own kit by design and are not counted.

— Muse Cape
