# Roger Jr moveset bank — RESEARCH + DRAFT ONLY (Western Heart)

**Status: DRAFT ONLY. No PR created, no repo clone modified, no deploy, no game files copied, no ROMs used.**
Draft bank: `~/workspace/wh-coord-reports/roger-bank-draft.json` (this report's companion file).
Repo inspected by public GitHub API reads only: `mhvnsnt/western-heart` (public, `main`).
Repo moveset files found on `main` under `game/assets/`: `bryan_moves.json`, `demonio_moves.json`, `gunjack_moves.json`, `heihachi_moves.json`, `jin_moves.json`, `king_moves.json`, `xiaoyu_moves.json`, `yoshimitsu_moves.json` — **no kangaroo-fighter bank file, no Roger file**. Format contract used: `docs/movesets/MOVESET-SCHEMA.md` (v2: `fighter`, `display`, `schema_version`, `moves` keyed by notation, `strings`, `specials`, per-move `name`/`input`/`input_slots`/`move_class`/`anim_ref`/`damage`/`startup`/`active`/`recovery`/`limb`/`heavy`/`knock`/`soulGain`).
Note on the existing files: the T3-derived banks (`bryan_moves.json` etc.) carry per-move seconds + `t3_row`/`anim_ref`; `jin_moves.json` on `main` is a stub (only light/medium/heavy/grab defaults + `total_moves: 413`, no `moves` dict). This draft follows the v2 schema shape but leaves WH gameplay numbers null rather than copying T3-style values — see §2.

## 1. Names law — what is in the bank file vs what is only here

- **WH-original fighter (bank file, player-facing): `boomer` / display `Boomer (WH-original kangaroo boxer)`.** Generic kangaroo term (a male kangaroo is a boomer); it is NOT the source character's name and must not be swapped back to the source name in player-facing strings.
- **Bank file player-facing move names are WH-generic** (e.g. `Outback Jab`, `Pouch One-Two`, `Rocket Stance Entry`). The source move names appear **only in this report's mapping table (§9) and in no player-facing string** in the JSON. The JSON deliberately omits the schema's `tekken_base` field and any `ttt2:{character}:row` `anim_ref`, because both would embed the source character name in the bank file; `anim_ref` is `null` for every move until WH animation exists.
- **Tiger Jackson is NOT in this bank.** Tiger is a different TTT2 slot (Eddy Gordo alter-ego, capoeira). None of the moves below are capoeira/ginga moves; the stance set here is AKS / BOB / CD / ROC only. Do not merge Tiger/Eddy moves into this bank.
- **Game facts respected:** kangaroo fighter playable in Tekken 5 and Tekken Tag Tournament 2; TTT2 is the most recent playable game used here; NOT a playable slot in Tekken 7. (A Fandom snippet claiming a Tekken 8 return was seen in search results and is NOT relied on — it contradicts the task facts and is unverified here.)

## 2. Coverage — counts with percentages (TTT2 primary universe)

| Bucket | Count | % of 117 |
|---|---|---|
| Sourced WITH startup frames (Wavu TTT2 `iXX` present) | 77 | 65.8% |
| Sourced WITHOUT startup frames (input + damage/stance known, no startup on Wavu row) | 40 | 34.2% |
| Missing from draft bank (identified TTT2 entries not in the JSON) | 0 | 0.0% |
| **Total identified TTT2 entries in universe** | **117** | **100%** |

Breakdown: `moves` dict = 115 entries (77 with frames, 38 without); `strings` = 2 ten-hit strings (both without per-hit startup). Total = 115 + 2 = 117.

**What 'without frames' means here:** the row is on a public list with an input and (usually) damage, but the Wavu TTT2 page gives no startup for that row. Most are string extensions (startup is inherited from the string opener, but that is NOT stated on the row, so it is not claimed), stance transitions, or the 10-hit strings (per-hit damage only). Every one of those rows is listed individually in §5 — nothing in this bucket is hidden.

**What is NOT invented:**
- `damage` (WH scale) = `null` for every move. `ttt2_damage` carries the public TTT2 value only; WH is a 100 HP game and TTT2 damage must not be copied straight into WH combat until a scaling decision is made.
- `active`, `recovery`, `knock`, `soulGain` = `null` for every move. The Wavu crawl used does not give numeric active/recovery per row, and the block/hit/CH columns are kept as `block`/`hit_adv`/`ch_adv` strings, not converted into recovery.
- `startup` (seconds) = first listed Wavu frame / 60 only, e.g. `i10` → `0.167`. The full range stays verbatim in `startup_frames` (e.g. `i28~29`, `i15(16~)`). No range was collapsed silently.
- No `anim_ref`, no model, no T3 row numbers. This fighter has no T3 bank in the repo to borrow rows from.

## 3. Sources used (public web only, fetched 2026-11-02)

| # | Source | URL | What was taken | Date / crawl note |
|---|---|---|---|---|
| S1 | Wavu Wiki — Roger Jr. movelist (Tag 2) | https://wavu.wiki/t/Roger_Jr._movelist_(Tag_2) | PRIMARY. All TTT2 inputs, hit levels, TTT2 damage, block/hit/CH, startup frames, stance sections (AKS/BOB/CD/ROC), throws, 10-hit per-hit damage | Page crawled 2026-11-02 13:39 UTC by the fetch tool; Wavu itself shows no last-updated date ('UNKNOWN' in search index) |
| S2 | Wavu Wiki — Roger Jr. (Tag 2) character page | https://wavu.wiki/t/Roger_Jr._(Tag_2) | Stance list, fastest launch i15 uf+4, fastest CH launch i13 4, fastest wall splat i14 b+2,4 / i16 f,F+2,f,F+4, parry/sabaki/reversal = none, generic remap d+2 → db+2, generic missing = none, archetypes (mid check df+1, hopkick uf+4, stature kick d+2, power low db+3, snake edge SS.4, slash kick f,f,F+3) | Crawled 2026-11-02 13:39 UTC |
| S3 | Tekken Wiki (Fandom) — Roger Jr./Tekken Tag Tournament 2 Movelist | https://tekken.fandom.com/wiki/Roger_Jr./Tekken_Tag_Tournament_2_Movelist | CROSS-CHECK only for inputs/names and for 2 entries Wavu rows did not surface cleanly (Ki Charge 1+2+3+4; Left Right Rocket Stance 1,2,b+1+2). Its damage column was NOT used where it disagrees with Wavu (see §4) | Crawled 2026-11-02 13:39 UTC |
| S4 | Tekken Wiki (Fandom) — Roger Jr./Tekken 5: Dark Resurrection | https://tekken.fandom.com/wiki/Roger_Jr./Tekken_5:_Dark_Resurrection | Tekken 5 structure comparison only (§7): 9 throws + 59 attacks + 2 ten-hit = 70 rows as crawled. No frame data on this page | Crawled 2026-11-02 13:39 UTC |
| S5 | SDTEKKEN — Roger Jr Frame Data (T5DR) | https://sdtekken.com/t5dr/rogerjr-frame-data/ | Tekken 5 basic-single frame data only (SPEED/block/hit/CH for standing/advancing/dashing/poking/WS/jumping singles; at least 24 rows visible in the crawled snippet). NOT banked — T5 is secondary, and the page's full extent was not transcribed | Search-index crawl 3 days before 2026-11-02; page itself undated in snippet ('taken from Ina Tekken Wiki, converted to US notation') |
| S6 | Western Heart repo (public API) | https://github.com/mhvnsnt/western-heart (game/assets/, docs/movesets/MOVESET-SCHEMA.md) | Moveset format + file inventory only. No repo clone was modified; no code search was possible unauthenticated (API code search returned 401), so the 'no kangaroo bank' claim rests on the `game/assets/` file inventory above, which is complete for that directory | Read 2026-11-02 |

No game files, no ROMs, no extraction tools, no Discord/reddit move dumps were used. Search-only sources (Tekkenpedia intro, SuperCombo T5 stub) were read for background and contributed no bank rows.

## 4. Discrepancies — do NOT silently resolve these

1. **Wavu vs Fandom TTT2 damage disagree on many rows.** Examples: Jab `1`: Wavu 9 vs Fandom 7; `1,2`: Wavu 9,13 vs Fandom 7,10; `f+3`: Wavu 27 vs Fandom 20; `f+3+4`: Wavu 40 vs Fandom 30; `df+2`: Wavu 20 vs Fandom 15; `uf+4`: Wavu 17 vs Fandom 13; Wind-Up Punch: Wavu 81 (i69) vs Fandom 60. **Bank uses Wavu damage in `ttt2_damage`** (primary frame source); WH `damage` stays null, so this does not yet affect WH balance, but a WH scaling pass must pick one source and re-verify.
2. **Giant Swing damage is consistent when summed:** Wavu 45,20 = 65 = Fandom total 65. Kept as `[45,20]`.
3. **10-hit totals disagree with Wavu per-hit sums:** Combo 1 per-hit sum = 108 vs Fandom total 113 (Δ5); Combo 2 per-hit sum = 136 vs Fandom total 105 (Δ31 — large, likely a different version/rounding or a per-hit error on one source). Both are recorded verbatim; neither total is used as WH damage.
4. **Pile Driver input notation:** Wavu `qcf+1` vs Fandom `d,d/f,f+1` — same motion, different notation. Bank uses Wavu `qcf+1` with the Fandom form in the note.
5. **Tasmanian Doormat spelling:** Wavu throws section spells it 'Doormant' in one row and Fandom spells 'Doormat'. Bank uses 'Doormat' (Fandom) in the WH name; this is a spelling choice, not a move difference.
6. **Wind Up Punch input:** Wavu `b+1+4` (this bank) — some older lists show the same move under `b+1+4`; no conflicting TTT2 input was found. Kept as Wavu.

## 5. Missing / uncounted — the full list

### 5a. In-universe entries WITHOUT startup frames (40 entries = 34.2%) — all present in the JSON, all with `frame_status: missing_frames`

- `1,2` — Pouch One-Two (key `1,2`, string, TTT2 damage [9, 13])
- `1,2,1` — Pouch Body Blow (key `1,2,1`, string, TTT2 damage [9, 13, 24])
- `1,2,2` — Pouch High Arrow (key `1,2,2`, string, TTT2 damage [9, 13, 32])
- `1,2,3` — Joey Hop Combo (key `1,2,3`, string, TTT2 damage [9, 13, 32])
- `1,2,b+1+2` — Pouch Rocket Entry (key `1,2,b+1+2`, string, TTT2 damage [9, 13])
- `2,1` — Cross Uppercut (key `2,1`, string, TTT2 damage [16, 16])
- `1+2,3` — Double Spin Tail Kick (key `1+2,3`, string, TTT2 damage [13, 18, 32])
- `1+2,4` — Double Spin Low Sweep (key `1+2,4`, string, TTT2 damage [13, 18, 22])
- `f+4,3` — Back-Turn Hop Kick Follow (key `f+4,3`, string, TTT2 damage [10, 20])
- `f+4,3,2` — Red Rock Combo (key `f+4,3,2`, string, TTT2 damage [10, 20, 27])
- `f+1+2,2` — Heavy Outback Punch Follow (key `f+1+2,2`, string, TTT2 damage [21, 29])
- `df+1,2` — Elbow Slap Combo (key `df+1,2`, string, TTT2 damage [20, 16])
- `df+3,3` — Double Tail Flail (key `df+3,3`, string, TTT2 damage [20, 27])
- `d+1,n,2` — Crouch Jab Uppercut (key `d+1,n,2`, string, TTT2 damage [6, 17])
- `d+1+2,1+2` — Double Roundhouse Mid (key `d+1+2,1+2`, string, TTT2 damage [17, 17, 10, 10])
- `d+1+2,1+2,2` — Full Roundhouse Finish (key `d+1+2,1+2,2`, string, TTT2 damage [17, 17, 10, 10, 48])
- `b+2,3` — Back-Step Low Follow (key `b+2,3`, string, TTT2 damage [20, 18])
- `b+2,3,3+4` — Space Comet Finish (key `b+2,3,3+4`, string, TTT2 damage [20, 18, 22])
- `b+2,4` — Space Walk Kick (key `b+2,4`, string, TTT2 damage [20, 27])
- `uf+3,3` — Helicopter Kick Follow (key `uf+3,3`, string, TTT2 damage [27, 27])
- `WS+2,2` — Boomerang Punch (key `WS+2,2`, string, TTT2 damage [16, 31])
- `WS+3,3` — Spring Stomp Kick (key `WS+3,3`, string, TTT2 damage [17, 16])
- `WS+3,3*` — Charged Stomp Kick (key `WS+3,3*`, string, TTT2 damage [17, 33])
- `db+4,1` — AKS Side Roll (key `db+4,1`, special, TTT2 damage [13])
- `db+4,3` — AKS Kick Open (key `db+4,3`, string, TTT2 damage [13, 12])
- `db+4,3,4` — AKS Kick Mid (key `db+4,3,4`, string, TTT2 damage [13, 12, 10])
- `db+4,3,4,1` — AKS Side Roll Mid (key `db+4,3,4,1`, special, TTT2 damage [13, 12, 10])
- `db+4,3,4,3` — AKS Kick Third (key `db+4,3,4,3`, string, TTT2 damage [13, 12, 10, 9])
- `db+4,3,4,b` — AKS Backroll Exit (key `db+4,3,4,b`, special, TTT2 damage [13, 12, 10])
- `db+4,3,4,3,4` — Animal Kick Rush (key `db+4,3,4,3,4`, string, TTT2 damage [13, 12, 10, 9, 8])
- `db+4,3,4,3,4,b` — Animal Kick Rush Backroll (key `db+4,3,4,3,4,b`, special, TTT2 damage [13, 12, 10, 9, 8])
- `b+3+4` — Bobbing Dance Entry (key `b+3+4`, special, TTT2 damage [])
- `f,n,d,df` — Crouch Dash Entry (key `f,n,d,df`, special, TTT2 damage [])
- `b+1+2` — Rocket Stance Entry (key `b+1+2`, special, TTT2 damage [])
- `WR+4,2` — Running Spinning Uppercut (key `WR+4,2`, string, TTT2 damage [29, 13])
- `WR+4,4` — Running Low Follow (key `WR+4,4`, string, TTT2 damage [29, 9])
- `WR+4,4,4` — Running Stagger Kicks (key `WR+4,4,4`, string, TTT2 damage [29, 9, 9])
- `1+2+3+4` — Ki Charge (key `1+2+3+4`, special, TTT2 damage [])
- `b+1,2,1,4,3,3,3,4,3,2` — Boomer Ten-Hit Combo 1 (strings entry, per-hit damage only, no per-hit startup)
- `b+1,2,1,4,3,3,3+4,2,1+2` — Boomer Ten-Hit Combo 2 (strings entry, per-hit damage only, no per-hit startup)

### 5b. NOT in the 117 denominator (uncounted, do not add to the percentages without re-baselining)

- **1 ambiguous Wavu crawl row:** an unnamed `f+2,2` row (damage 16, +0/+6/+6, i10 note 'f+2 is i12, 20 damage') appears in the Wavu crawl between the 1,2 strings and Jab Uppercut, with no move name. It was NOT counted and NOT banked — it may be a formatting artefact of the crawl or a real string whose name was lost. Needs a clean re-read of the Wavu page before it is added.
- **Generic TTT2 universal moves:** Wavu character page says generic remap `d+2 → db+2` and generic missing = `none`, but the Roger page does not enumerate the generic set (generic jabs, generic throws, get-up, sidestep attacks beyond SS.4, etc.). Those moves are real but unenumerated here — count unknown, so they are excluded rather than guessed.
- **TTT2 tag-system moves:** Tag Assault, tag throws, tag crash / partner-specific interactions are not on the movelist page and are not in this bank. WH has no tag system in this draft; if WH ever adds tag play, this is a separate owed piece.
- **TTT2-only vs T5-only version differences are not 'missing':** see §7. A move that changed input/damage between T5 and TTT2 is counted once, under its TTT2 form.
- **WH-owed, not source-missing:** WH damage scaling, active/recovery frames, knock/soulGain tuning, animation clips (`anim_ref`), model/rig, and any WH-original replacement for the unblockable Wind-Up Punch balance — all owed, none invented here.

## 6. Stance structure (TTT2, from Wavu S1+S2)

| Stance | Entry | WH draft label | Contents in bank | Notes |
|---|---|---|---|---|
| AKS — Animal Kick Stance | `db+4` (also a 13-dmg mid hit, i21) | Tail-Rush Stance | Entry + 8 follow-ups (side rolls, kick chain to Animal Kick Rush, backroll exits) | Also entered from `f+3+4` and `ub+3`; ROC Road Roller can transition to AKS with `3+4` after hit 1 or 2 |
| BOB — Bobbing Dance | `b+3+4` (transition only, no damage/frames) | Bobbing Dance | 2 attacks, each with a charged variant (Windmill Punch, Galaxy Uppercut) | Charged variants have much later parenthetical startups (i10(90~), i18(108~)) |
| CD — Crouch Dash | `f,n,d,df` (transition only) | Crouch Dash | 2 attacks (Uppercut i21, Smash i16) | Mishima-style crouch dash; cannot be buffered; cancel to sidestep (u/d) or block (b) |
| ROC — Rocket Stance | `b+1+2` (transition only) | Rocket Stance | 8 entries: 4 wind-ups, Road Roller, Hip Press, Road Runner, Running Start (to CD) | Also entered from `1,2,b+1+2` |
| Back-turned / sidestep / running | — | — | SS.4, BT.3+4, BT.d+3, WR.4 + 3 WR follow-ups | WR moves need 3+ steps beforehand |
| — | — | — | Parry / sabaki / reversal: none (Wavu character page) | |

## 7. Tekken 5 structure (secondary, Fandom T5:DR list S4 + SDTEKKEN frames S5)

- **T5:DR list as crawled: 70 rows = 9 throws + 59 attacks + 2 ten-hit combos.** Throws are the same 9 as TTT2 (same inputs, same escapes; Giant Swing damage 65 in both).
- **T5 frame data exists publicly but only for basics:** SDTEKKEN (S5) gives SPEED/block/hit/CH for single-input standing/advancing/dashing/poking/WS/jumping moves (e.g. `1`: 8f, `2`: 10f, `3`: 16f, `4`: 13f, `f+3`: 26f, `df+1`: 14f, `WS+4`: 11f in the snippet). It does NOT give a full string/stance frame table, so T5 was not used to fill TTT2 gaps — mixing T5 frames into a TTT2 bank would be version contamination.
- **Key T5 → TTT2 changes visible in the two Fandom lists (list-completeness caveat: Fandom lists may omit moves, so absence on a list is not proof of absence in-game):**
  - `f+1+2` Gigaton: T5 single hit (25) → TTT2 string `f+1+2,2` (16,22 on Fandom; 21,29 on Wavu).
  - Exploder: T5 `f+3+4` (25, high) → TTT2 `f,F+3+4` dash version (33 on Wavu).
  - Animal Drop Kick: T5 `b+3+4` (30) → TTT2 `f+3+4` (40 on Wavu) with AKS transition; TTT2 `b+3+4` becomes the BOB stance entry instead.
  - ROC.2: T5 'Wind-up Uppercut' (22, mid) → TTT2 'Wind-up Straight' (40 on Wavu, high).
  - `df+2`: T5 'Animal Slap' (12) → TTT2 'Bandicoot Bomb' (20 on Wavu).
  - TTT2 adds entries not on the T5 list as crawled: Dingo Kick (BT.d+3), Boomerang Punch (WS+2,2), WS+1/WS+2 singles, `db+3+4` Generation Uppercut, `f+4` chain, `df+3` chain, and the full AKS/BOB/CD/ROC stance tables as structured on Wavu. Some of these may exist in T5 under different list coverage — treat as 'not on the T5 list as crawled', not as 'did not exist in T5'.
  - Ten-hit totals differ by version: T5 Fandom 89 / 99 vs TTT2 Fandom 113 / 105 (and vs Wavu per-hit sums 108 / 136 — see §4).

## 8. Draft JSON structure (what a landing pass would receive)

```
fighter: boomer | display: Boomer (WH-original kangaroo boxer) | schema_version: 2 | draft: true
stances: [AKS, BOB, CD, ROC] (+ back-turned/sidestep/running as move rows)
moves: 115 entries keyed by notation (unique keys where one input maps to several throws/sides,
       e.g. 1+3 / 1+3_left / 1+3_back; df+3+4_close / df+3+4_far)
strings: 2 ten-hit strings with per-hit damage arrays
specials: [] (stance entries live in moves with move_class 'special')
per move: name (WH-generic), input, input_slots, move_class, limb, hit_level,
          ttt2_damage[], damage=null, startup_frames, startup (sec, first frame/60),
          active=null, recovery=null, block/hit_adv/ch_adv, heavy=false,
          knock=null, soulGain=null, anim_ref=null, stance, frame_status, note
```
**Landing checklist (NOT done here, for the parent/coordinator):** resolve §4 damage-source choice; decide WH damage scaling (TTT2 → WH 100 HP); fill active/recovery from a source that actually publishes them or mark them WH-tuned; create WH animation refs; decide the Wind-Up Punch unblockable's WH balance; re-read Wavu for the ambiguous `f+2,2` row; enumerate generic moves if WH wants them; only then open a PR (this task forbids PRs).

## 9. Full source → WH mapping table (docs only — source names do not appear in the JSON)

| Source move (TTT2, Wavu/Fandom) | Input | WH bank name | Startup | TTT2 dmg (Wavu) | Frames? |
|---|---|---|---|---|---|
| Jab | `1` | Outback Jab | i10 | [9] | with |
| Left Right Combo | `1,2` | Pouch One-Two | — | [9, 13] | WITHOUT |
| Left Right Body Blow | `1,2,1` | Pouch Body Blow | — | [9, 13, 24] | WITHOUT |
| Left Right Arrow | `1,2,2` | Pouch High Arrow | — | [9, 13, 32] | WITHOUT |
| One Two Kangaroo Combo | `1,2,3` | Joey Hop Combo | — | [9, 13, 32] | WITHOUT |
| Left Right Rocket Stance | `1,2,b+1+2` | Pouch Rocket Entry | — | [9, 13] | WITHOUT |
| Jab Uppercut | `2,1` | Cross Uppercut | — | [16, 16] | WITHOUT |
| (unnamed single kick) | `3` | High Hop Kick | i16 | [32] | with |
| Spinning Tail Whip | `3~4` | Spinning Tail Whip | i28~29,i33~34 | [10, 21] | with |
| (magic 4, unnamed) | `4` | Magic Hop Kick | i13 | [27] | with |
| Double Spin | `1+2` | Double Spin Punch | i13,i20~21 | [13, 18] | with |
| Double Spin Castanet Kick | `1+2,3` | Double Spin Tail Kick | — | [13, 18, 32] | WITHOUT |
| Double Spin Animal Sweep | `1+2,4` | Double Spin Low Sweep | — | [13, 18, 22] | WITHOUT |
| Castanet Kick | `3+4` | Tail Castanet Kick | i22 | [32] | with |
| Outback Stomp | `f+3` | Outback Stomp | i26 | [27] | with |
| (unnamed f+4) | `f+4` | Back-Turn Hop Kick | i16~17 | [10] | with |
| (f+4,3 extension) | `f+4,3` | Back-Turn Hop Kick Follow | — | [10, 20] | WITHOUT |
| Ayer's Rock | `f+4,3,2` | Red Rock Combo | — | [10, 20, 27] | WITHOUT |
| (unnamed f+1+2) | `f+1+2` | Heavy Outback Punch | i24~25 | [21] | with |
| Animal Gigaton Punch | `f+1+2,2` | Heavy Outback Punch Follow | — | [21, 29] | WITHOUT |
| Animal Drop Kick | `f+3+4` | Flying Drop Kick | i25 | [40] | with |
| df+1 | `df+1` | Elbow Check | i14~15 | [20] | with |
| Elbow Slap Combo | `df+1,2` | Elbow Slap Combo | — | [20, 16] | WITHOUT |
| Bandicoot Bomb | `df+2` | Bandicoot Bomb | i15 | [20] | with |
| Tail Flail | `df+3` | Tail Flail | i19~21 | [20] | with |
| Double Tail Flail | `df+3,3` | Double Tail Flail | — | [20, 27] | WITHOUT |
| Right Cross Kick | `df+4` | Cross Kick | i12 | [18] | with |
| Animal Headbutt | `df+1+2` | Skull Headbutt | i15 | [20] | with |
| Animal Rampage (close) | `df+3+4` | Close Rampage Throw | i28 | [20, 30] | with |
| Animal Rampage (far) | `df+3+4` | Far Rampage Strike | i29~35 | [20] | with |
| d+1 / FC.1 | `d+1` | Crouch Jab | i10 | [6] | with |
| Jab Uppercut (crouch) | `d+1,n,2` | Crouch Jab Uppercut | — | [6, 17] | WITHOUT |
| Diving Low Punch | `d+2` | Diving Low Punch | i18 | [22] | with |
| d+1+2 | `d+1+2` | Double Roundhouse Open | i17,i23 | [17, 17] | with |
| d+1+2,1+2 | `d+1+2,1+2` | Double Roundhouse Mid | — | [17, 17, 10, 10] | WITHOUT |
| Animal Roundhouse | `d+1+2,1+2,2` | Full Roundhouse Finish | — | [17, 17, 10, 10, 48] | WITHOUT |
| Tail Mopping | `d+3+4` | Tail Mop | i16 | [17] | with |
| Tail Tripper | `db+3` | Tail Tripper | i20 | [16] | with |
| Kangaroo Attack | `db+1+2` | Kangaroo Charge Attack | i23~33 | [43] | with |
| Generation Uppercut | `db+3+4` | Generation Uppercut | i30 | [33] | with |
| b+2 | `b+2` | Back-Step Punch | i14 | [20] | with |
| b+2,3 | `b+2,3` | Back-Step Low Follow | — | [20, 18] | WITHOUT |
| Space Comet | `b+2,3,3+4` | Space Comet Finish | — | [20, 18, 22] | WITHOUT |
| Space Walk | `b+2,4` | Space Walk Kick | — | [20, 27] | WITHOUT |
| Reverse Bicycle Kick | `b+3` | Reverse Bicycle Kick | i16 | [22] | with |
| Spinning Snap Kick | `b+4` | Spinning Snap Kick | i27~28 | [27] | with |
| Wind Up Punch | `b+1+4` | Wind-Up Power Punch | i69 | [81] | with |
| Animal Yo-Yo | `ub+3` | Animal Yo-Yo | i16,i31,i72 | [13, 27, 16] | with |
| Elbow Drop | `uf+2` | Elbow Drop | i47~52 | [47] | with |
| Helicopter Kick | `uf+3` | Helicopter Kick | i25~26 | [27] | with |
| Helicopter Kick (extension) | `uf+3,3` | Helicopter Kick Follow | — | [27, 27] | WITHOUT |
| Rising Toe Kick | `uf+4` | Rising Toe Kick (Hopkick) | i15~16 | [17] | with |
| Capital Punishment | `uf+1+2` | Capital Punishment Dive | i35~36 | [33] | with |
| Kangaroo Stomp | `uf+3+4` | Kangaroo Stomp Dive | i31~34 | [33] | with |
| Sliding Hook | `f,F+2` | Sliding Hook | i15(16~) | [33] | with |
| Konvict Kick | `f,F+4` | Konvict Kick | i15(16~) | [33] | with |
| Head First Lunge | `f,F+1+2` | Head-First Lunge | i20~39 | [20] | with |
| Exploder | `f,F+3+4` | Exploder Dash | i28~30 | [33] | with |
| Rolling Toe Drop | `b,B+4` | Rolling Toe Drop | i37~38 | [40] | with |
| Baiame's Spear | `f,f,F+3` | Baiame Spear Run | i23(26~) | [40] | with |
| Running Exploder | `f,f,F+3+4` | Running Exploder | i28~29 | [54] | with |
| Crouching Uppercut | `FC.df+2` | Crouching Uppercut | i16 | [31] | with |
| Tail Mopping (crouch) | `FC.df+4` | Crouch Tail Mop | i21 | [27] | with |
| ws1 | `WS+1` | Rising Jab | i12 | [16] | with |
| ws2 | `WS+2` | Rising Punch | i14 | [16] | with |
| Boomerang Punch | `WS+2,2` | Boomerang Punch | — | [16, 31] | WITHOUT |
| ws3 | `WS+3` | Rising Stomp | i15~16 | [17] | with |
| Spring Stomp Kick | `WS+3,3` | Spring Stomp Kick | — | [17, 16] | WITHOUT |
| Charged Stomp Kick | `WS+3,3*` | Charged Stomp Kick | — | [17, 33] | WITHOUT |
| Toe Smash | `WS+4` | Toe Smash | i11~12 | [27] | with |
| Animal Kick Stance | `db+4` | Animal Kick Stance Entry | i21 | [13] | with |
| AKS side roll | `db+4,1` | AKS Side Roll | — | [13] | WITHOUT |
| AKS 3 | `db+4,3` | AKS Kick Open | — | [13, 12] | WITHOUT |
| AKS 3,4 | `db+4,3,4` | AKS Kick Mid | — | [13, 12, 10] | WITHOUT |
| AKS side roll (mid) | `db+4,3,4,1` | AKS Side Roll Mid | — | [13, 12, 10] | WITHOUT |
| AKS 3rd kick | `db+4,3,4,3` | AKS Kick Third | — | [13, 12, 10, 9] | WITHOUT |
| AKS backroll | `db+4,3,4,b` | AKS Backroll Exit | — | [13, 12, 10] | WITHOUT |
| Animal Kick Rush | `db+4,3,4,3,4` | Animal Kick Rush | — | [13, 12, 10, 9, 8] | WITHOUT |
| Animal Kick Rush backroll | `db+4,3,4,3,4,b` | Animal Kick Rush Backroll | — | [13, 12, 10, 9, 8] | WITHOUT |
| Bobbing Dance | `b+3+4` | Bobbing Dance Entry | — | [] | WITHOUT |
| Windmill Punch (BOB) | `b+3+4,1` | Bobbing Windmill Punch | i10(20~) | [33] | with |
| Windmill Punch (BOB, charged) | `b+3+4,1*` | Bobbing Windmill Punch (Charged) | i10(90~) | [39] | with |
| Galaxy Uppercut (BOB) | `b+3+4,2` | Bobbing Galaxy Uppercut | i18(28~) | [35] | with |
| Galaxy Uppercut (BOB, charged) | `b+3+4,2*` | Bobbing Galaxy Uppercut (Charged) | i18(108~) | [42, 3] | with |
| Crouch Dash | `f,n,d,df` | Crouch Dash Entry | — | [] | WITHOUT |
| Animal Uppercut | `f,n,d,df+1` | Crouch Dash Uppercut | i21(24~) | [54] | with |
| Animal Smash | `f,n,d,df+1+2` | Crouch Dash Smash | i16(19~) | [31] | with |
| Rocket Stance | `b+1+2` | Rocket Stance Entry | — | [] | WITHOUT |
| Wind-up Hook (ROC) | `b+1+2,1` | Rocket Wind-Up Hook | i28~29 | [35] | with |
| Wind-up Straight (ROC) | `b+1+2,2` | Rocket Wind-Up Straight | i16(28~) | [40] | with |
| Wind-up Low Kick (ROC) | `b+1+2,3` | Rocket Wind-Up Low Kick | i18(30~) | [21] | with |
| Wind-up Middle Kick (ROC) | `b+1+2,4` | Rocket Wind-Up Middle Kick | i17(29~) | [20] | with |
| Road Roller (ROC) | `b+1+2,1+2` | Rocket Road Roller | i18~19,i35~36,i51~52 | [14, 16, 27] | with |
| Wind-up Hip Press (ROC) | `b+1+2,3+4` | Rocket Hip Press | i14~15 | [29] | with |
| Road Runner (ROC) | `b+1+2,f` | Rocket Road Runner | i42~52 | [40] | with |
| Running Start (ROC) | `b+1+2,df` | Rocket Running Start | i48 | [] | with |
| Animal Sweep | `SS+4` | Sidestep Sweep | i22~23 | [22] | with |
| Shrimp Kick | `BT+3+4` | Shrimp Kick (Back Turned) | i14~15 | [33] | with |
| Dingo Kick | `BT+d+3` | Dingo Kick (Back Turned) | i17~18 | [21] | with |
| WR.4 | `WR+4` | Running Low Kick | i14 | [29] | with |
| Spinning Uppercut (WR) | `WR+4,2` | Running Spinning Uppercut | — | [29, 13] | WITHOUT |
| WR.4,4 | `WR+4,4` | Running Low Follow | — | [29, 9] | WITHOUT |
| Stagger Kicks (WR) | `WR+4,4,4` | Running Stagger Kicks | — | [29, 9, 9] | WITHOUT |
| Ki Charge | `1+2+3+4` | Ki Charge | — | [] | WITHOUT |
| Head Stomp | `1+3` | Head Stomp (Front) | i12~14 | [35] | with |
| Tasmanian Doormat | `2+4` | Tasmanian Doormat (Front) | i12~14 | [35] | with |
| Head Stomp (forward) | `f+1+3` | Head Stomp (Forward) | i15~17 | [35] | with |
| Tasmanian Doormat (forward) | `f+2+4` | Tasmanian Doormat (Forward) | i15~17 | [35] | with |
| Animal Face Crusher | `1+3` | Animal Face Crusher (Left) | i12~14 | [40] | with |
| Animal Rolling Arm Lock | `2+4` | Animal Rolling Arm Lock (Right) | i12~14 | [40] | with |
| Reverse Neck Throw | `1+3` | Reverse Neck Throw (Back) | i12~14 | [50] | with |
| Tombstone Pile Driver | `db,f+2+4` | Tombstone Pile Driver | i11 | [58] | with |
| DDT | `db,db+1+2` | DDT Throw | i11 | [45] | with |
| Pile Driver | `qcf+1` | Pile Driver | i11 | [40] | with |
| Giant Swing | `f,hcf+1` | Giant Swing | i10 | [45, 20] | with |
| 10 Hit Combo | `b+1,2,1,4,3,3,3,4,3,2` | Boomer Ten-Hit Combo 1 | — | per-hit, see §4 | WITHOUT |
| 10 Hit Combo | `b+1,2,1,4,3,3,3+4,2,1+2` | Boomer Ten-Hit Combo 2 | — | per-hit, see §4 | WITHOUT |

## 10. What was NOT done (per task limits)

- No PR created, no branch, no repo clone created or modified (the existing `~/workspace/wh-sparse` directory was not touched).
- No deploy, no game-file copying, no ROMs, no extraction.
- No Tiger/Eddy moves included; no source character name in the bank file's player-facing strings.
- No frame data invented: active/recovery/WH damage/knock/soulGain are null, and §5a lists every frame-less row.

