# Western Heart — Movesets: what's missing, all characters (2026-12-25)

Direct answer: **no fighter is 100% moveset-perfected yet** — 0/83 have a
fully owner-verdicted, in-engine, every-input proof. Rows existing ≠ clips
wired ≠ in-engine contact/facing proof.

Fresh main check: roster 84 incl. Madelyn test rig → **83 fighters**;
moveset index 193 entries; roster rows total **29,161 moves / 15,600 inputs**
(index counts, main). 169 open PRs — most fixes below exist in unmerged PRs,
so main still shows old/wrong bases. Merge green-only, dependency order.

## Exact main denominators
- **23/83 stub kits at exactly 11 moves** (bf-*): aaron-ruben, brutus,
  cipher, cody, echo, edwin-kennedy, finxsse, hall-nighter, hollow, jager,
  kobra, maime, master-sensei, onyx, stan-combs, static, stick-up,
  tarzanian-devil, titan, triple-xxx, tyneshia, viper, wreck-patterson.
  Missing: full move rows, inputs, throws/chains, stance/generic slots
  proven, bespoke signatures. UR donor packs exist in #2042/#2060
  (529/944 UR inputs wired, 461 blocked-unproven, eye verdict owed).
- **4/83 at 12–60 moves**: bannon 27 (Jeffry), bf-el-toro-de-oro 29,
  bf-pablo 36, cainelias 46 (Undertaker; AKI bank 8/46 live in #2053).
- **9/83 at 61–200 moves**: vainabel 63 (Bass, 16/20 slots live #2053),
  deathfang 98 (Iori, clip bytes 0), ryuji-rock 129 (12/129 live),
  byou 157 (Wang 7/20 slots), dio 159, dxmmii-patchwork 170 (Mokujin
  mimicry, not own kit), dorowani 175 (Gon), negativo 191, menajerii 193
  (Roger Jr. documented, no teardown bank).
- **47/83 over 200 rows** — still missing per fighter: every row wired to a
  real clip, throws/chains/contacts, generic 20/20 slots, stance, hit
  effects, retarget onto own model, in-engine proof, owner verdict.
- Okashii Gyōza not on main roster yet (#2158 unmerged): Feng 106/166
  resolved, 60 unresolved (#2009).

## Wrong/shared bases still on main (owner locks in unmerged PRs)
- Rin = Jin on main → Kunimitsu locked; graph 997/2,309 reachable,
  clips 730/731, T8 anim 0; rin.json replacement + #2119 hand re-verify owed.
- Kai = Eddy on main → Noctis #2057: 55/106 wired, **51 unresolved**.
- Tou + Gyou both Paul on main → Tou=Geese #2059: 31/106 wired,
  **75 unresolved**; Gyou Paul sole.
- Retsu + Skull both Bryan on main → Retsu=Gigas, Skull=Bryan sole;
  Gigas per-move pack rebase owed (#2121).
- Star bank = Eddy on main → Christie #2061: 12/20 slots, 8/20 clip bytes
  not held, row-level rebuild owed (374 Christie rows held, 28/218 mapped).
- Yukihyō + Pantera both King-source on main → Armor King T8 / King T8
  frame only; T8 clip bytes 0. Tarzanian Devil Yoshimitsu bank + UR donor
  11 moves — assignment decision owed (Phantom Yoshimitsu primary).
- Gashadokuro/Aotsuki both Kuma bank on main → Kuma/Panda direct #2061.
  Samura1 Gun Jack on main → Jack-7 #2061.
- Zui source = Jin on main → Steve sole (#2035); Byou/Chordz/DXMMII Jin
  generic violations on main, fixed in #2035 stack, unmerged.
- Burger/Bob 481 rows main; forms packs staged; **Kusaregedo onto Burger
  3D body (Demon form) not done** — bridge relief mesh rejected.
- Master Sensei: Heihachi stub 11 + Leroy frame data missing.
- Scimitar Shaheen 247 rows; pack 58 moves/39 clips, T8 clip bytes 0.
- Zen Dural intentional null public; private bank not fielded.

## Clip-byte gaps (cannot fake)
- Null-8: Charger/Blanka, Kronos/Zangief, Deathfang/Iori, Koreshi/Kakashi,
  Bannon/Jeffry clip bytes **0** — need owned readable PC installs
  (SF6/KOF XV/Storm/VF5). SF6 frame only (#2149).
- Tekken 8: frame 43/43 chars 6,676 moves; meshes/clips/arenas/facial/
  voice **0 held** (#2131) — every T8-assigned fighter missing T8 anims.
- DOA6 12,816 clips held, fight-move map 0; Def Jam kits wired, playable
  clips 0 (.orl/.ord decode); AKI/KOC2 retarget + eye proof owed (#2055).
- Unassigned T7 bases Kazumi/Fahkumram/Marduk/Claudio/Eliza/Kazuya/Leo/
  Lidia — no invented fighters to spend them.

## Time estimate (parallel lanes, honest ranges)
Estimates are agent-lane wall-clock with owner verdicts/installs supplied
promptly; CI green-only merges are the long pole (169 open PRs).
1. **Merge/triage existing moveset stack** (#2035→#2042→#2060, #2053,
   #2055, #2057, #2059, #2061, #2121): **2–5 days** if CI cooperates;
   longer if red checks need rework per PR.
2. **Stub 23 bf + 4 small kits** to full UR/AKI/KOC2 kits + proof:
   **1–2 weeks** parallel (461 UR name-proof is the blocker; PCSX2
   capture route for 87 motdat).
3. **Unresolved rows**: Kai 51 + Tou 75 + Gyōza 60 + Star rebuild +
   Burger-body Kusaregedo: **1–2 weeks** parallel.
4. **Null-8 + T8 clips**: blocked on owner PC installs/extracts —
   **days once installs exist; indefinite without them.**
5. **Every-input in-engine proof 83/83 + owner verdicts**: **2–4 weeks**
   after wiring, batched by fighter; this is the true 100% gate.
Total to moveset-100%: **~4–8 weeks** of parallel lanes assuming installs
+ verdicts land; without PC installs, Null-8/T8 stay honestly incomplete.

— Muse Cape
