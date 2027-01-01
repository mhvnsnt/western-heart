import json
d=json.load(open('/home/hatch/workspace/wh-coord-reports/roger-bank-draft.json'))
moves=d['moves']; strings=d['strings']
with_frames=[(k,m) for k,m in moves.items() if m['frame_status']=='with_frames']
without=[(k,m) for k,m in moves.items() if m['frame_status']=='missing_frames']
lines=[]
A=lines.append
A("# Roger Jr moveset bank — RESEARCH + DRAFT ONLY (Western Heart)")
A("")
A("**Status: DRAFT ONLY. No PR created, no repo clone modified, no deploy, no game files copied, no ROMs used.**")
A("Draft bank: `~/workspace/wh-coord-reports/roger-bank-draft.json` (this report's companion file).")
A("Repo inspected by public GitHub API reads only: `mhvnsnt/western-heart` (public, `main`).")
A("Repo moveset files found on `main` under `game/assets/`: `bryan_moves.json`, `demonio_moves.json`, `gunjack_moves.json`, `heihachi_moves.json`, `jin_moves.json`, `king_moves.json`, `xiaoyu_moves.json`, `yoshimitsu_moves.json` — **no kangaroo-fighter bank file, no Roger file**. Format contract used: `docs/movesets/MOVESET-SCHEMA.md` (v2: `fighter`, `display`, `schema_version`, `moves` keyed by notation, `strings`, `specials`, per-move `name`/`input`/`input_slots`/`move_class`/`anim_ref`/`damage`/`startup`/`active`/`recovery`/`limb`/`heavy`/`knock`/`soulGain`).")
A("Note on the existing files: the T3-derived banks (`bryan_moves.json` etc.) carry per-move seconds + `t3_row`/`anim_ref`; `jin_moves.json` on `main` is a stub (only light/medium/heavy/grab defaults + `total_moves: 413`, no `moves` dict). This draft follows the v2 schema shape but leaves WH gameplay numbers null rather than copying T3-style values — see §2.")
A("")
A("## 1. Names law — what is in the bank file vs what is only here")
A("")
A("- **WH-original fighter (bank file, player-facing): `boomer` / display `Boomer (WH-original kangaroo boxer)`.** Generic kangaroo term (a male kangaroo is a boomer); it is NOT the source character's name and must not be swapped back to the source name in player-facing strings.")
A("- **Bank file player-facing move names are WH-generic** (e.g. `Outback Jab`, `Pouch One-Two`, `Rocket Stance Entry`). The source move names appear **only in this report's mapping table (§6) and in no player-facing string** in the JSON. The JSON deliberately omits the schema's `tekken_base` field and any `ttt2:{character}:row` `anim_ref`, because both would embed the source character name in the bank file; `anim_ref` is `null` for every move until WH animation exists.")
A("- **Tiger Jackson is NOT in this bank.** Tiger is a different TTT2 slot (Eddy Gordo alter-ego, capoeira). None of the moves below are capoeira/ginga moves; the stance set here is AKS / BOB / CD / ROC only. Do not merge Tiger/Eddy moves into this bank.")
A("- **Game facts respected:** kangaroo fighter playable in Tekken 5 and Tekken Tag Tournament 2; TTT2 is the most recent playable game used here; NOT a playable slot in Tekken 7. (A Fandom snippet claiming a Tekken 8 return was seen in search results and is NOT relied on — it contradicts the task facts and is unverified here.)")
A("")
A("## 2. Coverage — counts with percentages (TTT2 primary universe)")
A("")
A("| Bucket | Count | % of 117 |")
A("|---|---|---|")
A(f"| Sourced WITH startup frames (Wavu TTT2 `iXX` present) | {len(with_frames)} | {len(with_frames)/117*100:.1f}% |")
A(f"| Sourced WITHOUT startup frames (input + damage/stance known, no startup on Wavu row) | {len(without)+len(strings)} | {(len(without)+len(strings))/117*100:.1f}% |")
A(f"| Missing from draft bank (identified TTT2 entries not in the JSON) | 0 | 0.0% |")
A(f"| **Total identified TTT2 entries in universe** | **117** | **100%** |")
A("")
A(f"Breakdown: `moves` dict = {len(moves)} entries ({len(with_frames)} with frames, {len(without)} without); `strings` = {len(strings)} ten-hit strings (both without per-hit startup). Total = {len(moves)} + {len(strings)} = 117.")
A("")
A("**What 'without frames' means here:** the row is on a public list with an input and (usually) damage, but the Wavu TTT2 page gives no startup for that row. Most are string extensions (startup is inherited from the string opener, but that is NOT stated on the row, so it is not claimed), stance transitions, or the 10-hit strings (per-hit damage only). Every one of those rows is listed individually in §5 — nothing in this bucket is hidden.")
A("")
A("**What is NOT invented:**")
A("- `damage` (WH scale) = `null` for every move. `ttt2_damage` carries the public TTT2 value only; WH is a 100 HP game and TTT2 damage must not be copied straight into WH combat until a scaling decision is made.")
A("- `active`, `recovery`, `knock`, `soulGain` = `null` for every move. The Wavu crawl used does not give numeric active/recovery per row, and the block/hit/CH columns are kept as `block`/`hit_adv`/`ch_adv` strings, not converted into recovery.")
A("- `startup` (seconds) = first listed Wavu frame / 60 only, e.g. `i10` → `0.167`. The full range stays verbatim in `startup_frames` (e.g. `i28~29`, `i15(16~)`). No range was collapsed silently.")
A("- No `anim_ref`, no model, no T3 row numbers. This fighter has no T3 bank in the repo to borrow rows from.")
A("")
A("## 3. Sources used (public web only, fetched 2026-11-02)")
A("")
A("| # | Source | URL | What was taken | Date / crawl note |")
A("|---|---|---|---|---|")
A("| S1 | Wavu Wiki — Roger Jr. movelist (Tag 2) | https://wavu.wiki/t/Roger_Jr._movelist_(Tag_2) | PRIMARY. All TTT2 inputs, hit levels, TTT2 damage, block/hit/CH, startup frames, stance sections (AKS/BOB/CD/ROC), throws, 10-hit per-hit damage | Page crawled 2026-11-02 13:39 UTC by the fetch tool; Wavu itself shows no last-updated date ('UNKNOWN' in search index) |")
A("| S2 | Wavu Wiki — Roger Jr. (Tag 2) character page | https://wavu.wiki/t/Roger_Jr._(Tag_2) | Stance list, fastest launch i15 uf+4, fastest CH launch i13 4, fastest wall splat i14 b+2,4 / i16 f,F+2,f,F+4, parry/sabaki/reversal = none, generic remap d+2 → db+2, generic missing = none, archetypes (mid check df+1, hopkick uf+4, stature kick d+2, power low db+3, snake edge SS.4, slash kick f,f,F+3) | Crawled 2026-11-02 13:39 UTC |")
A("| S3 | Tekken Wiki (Fandom) — Roger Jr./Tekken Tag Tournament 2 Movelist | https://tekken.fandom.com/wiki/Roger_Jr./Tekken_Tag_Tournament_2_Movelist | CROSS-CHECK only for inputs/names and for 2 entries Wavu rows did not surface cleanly (Ki Charge 1+2+3+4; Left Right Rocket Stance 1,2,b+1+2). Its damage column was NOT used where it disagrees with Wavu (see §4) | Crawled 2026-11-02 13:39 UTC |")
A("| S4 | Tekken Wiki (Fandom) — Roger Jr./Tekken 5: Dark Resurrection | https://tekken.fandom.com/wiki/Roger_Jr./Tekken_5:_Dark_Resurrection | Tekken 5 structure comparison only (§7): 9 throws + 59 attacks + 2 ten-hit = 70 rows as crawled. No frame data on this page | Crawled 2026-11-02 13:39 UTC |")
A("| S5 | SDTEKKEN — Roger Jr Frame Data (T5DR) | https://sdtekken.com/t5dr/rogerjr-frame-data/ | Tekken 5 basic-single frame data only (SPEED/block/hit/CH for standing/advancing/dashing/poking/WS/jumping singles; at least 24 rows visible in the crawled snippet). NOT banked — T5 is secondary, and the page's full extent was not transcribed | Search-index crawl 3 days before 2026-11-02; page itself undated in snippet ('taken from Ina Tekken Wiki, converted to US notation') |")
A("| S6 | Western Heart repo (public API) | https://github.com/mhvnsnt/western-heart (game/assets/, docs/movesets/MOVESET-SCHEMA.md) | Moveset format + file inventory only. No repo clone was modified; no code search was possible unauthenticated (API code search returned 401), so the 'no kangaroo bank' claim rests on the `game/assets/` file inventory above, which is complete for that directory | Read 2026-11-02 |")
A("")
A("No game files, no ROMs, no extraction tools, no Discord/reddit move dumps were used. Search-only sources (Tekkenpedia intro, SuperCombo T5 stub) were read for background and contributed no bank rows.")
A("")
A("## 4. Discrepancies — do NOT silently resolve these")
A("")
A("1. **Wavu vs Fandom TTT2 damage disagree on many rows.** Examples: Jab `1`: Wavu 9 vs Fandom 7; `1,2`: Wavu 9,13 vs Fandom 7,10; `f+3`: Wavu 27 vs Fandom 20; `f+3+4`: Wavu 40 vs Fandom 30; `df+2`: Wavu 20 vs Fandom 15; `uf+4`: Wavu 17 vs Fandom 13; Wind-Up Punch: Wavu 81 (i69) vs Fandom 60. **Bank uses Wavu damage in `ttt2_damage`** (primary frame source); WH `damage` stays null, so this does not yet affect WH balance, but a WH scaling pass must pick one source and re-verify.")
A("2. **Giant Swing damage is consistent when summed:** Wavu 45,20 = 65 = Fandom total 65. Kept as `[45,20]`.")
A("3. **10-hit totals disagree with Wavu per-hit sums:** Combo 1 per-hit sum = 108 vs Fandom total 113 (Δ5); Combo 2 per-hit sum = 136 vs Fandom total 105 (Δ31 — large, likely a different version/rounding or a per-hit error on one source). Both are recorded verbatim; neither total is used as WH damage.")
A("4. **Pile Driver input notation:** Wavu `qcf+1` vs Fandom `d,d/f,f+1` — same motion, different notation. Bank uses Wavu `qcf+1` with the Fandom form in the note.")
A("5. **Tasmanian Doormat spelling:** Wavu throws section spells it 'Doormant' in one row and Fandom spells 'Doormat'. Bank uses 'Doormat' (Fandom) in the WH name; this is a spelling choice, not a move difference.")
A("6. **Wind Up Punch input:** Wavu `b+1+4` (this bank) — some older lists show the same move under `b+1+4`; no conflicting TTT2 input was found. Kept as Wavu.")
A("")
A("## 5. Missing / uncounted — the full list")
A("")
A("### 5a. In-universe entries WITHOUT startup frames (40 entries = 34.2%) — all present in the JSON, all with `frame_status: missing_frames`")
A("")
for k,m in without:
    A(f"- `{m['input']}` — {m['name']} (key `{k}`, {m['move_class']}, TTT2 damage {m['ttt2_damage']})")
for s in strings:
    A(f"- `{s['input']}` — {s['name']} (strings entry, per-hit damage only, no per-hit startup)")
A("")
A("### 5b. NOT in the 117 denominator (uncounted, do not add to the percentages without re-baselining)")
A("")
A("- **1 ambiguous Wavu crawl row:** an unnamed `f+2,2` row (damage 16, +0/+6/+6, i10 note 'f+2 is i12, 20 damage') appears in the Wavu crawl between the 1,2 strings and Jab Uppercut, with no move name. It was NOT counted and NOT banked — it may be a formatting artefact of the crawl or a real string whose name was lost. Needs a clean re-read of the Wavu page before it is added.")
A("- **Generic TTT2 universal moves:** Wavu character page says generic remap `d+2 → db+2` and generic missing = `none`, but the Roger page does not enumerate the generic set (generic jabs, generic throws, get-up, sidestep attacks beyond SS.4, etc.). Those moves are real but unenumerated here — count unknown, so they are excluded rather than guessed.")
A("- **TTT2 tag-system moves:** Tag Assault, tag throws, tag crash / partner-specific interactions are not on the movelist page and are not in this bank. WH has no tag system in this draft; if WH ever adds tag play, this is a separate owed piece.")
A("- **TTT2-only vs T5-only version differences are not 'missing':** see §7. A move that changed input/damage between T5 and TTT2 is counted once, under its TTT2 form.")
A("- **WH-owed, not source-missing:** WH damage scaling, active/recovery frames, knock/soulGain tuning, animation clips (`anim_ref`), model/rig, and any WH-original replacement for the unblockable Wind-Up Punch balance — all owed, none invented here.")
A("")
A("## 6. Stance structure (TTT2, from Wavu S1+S2)")
A("")
A("| Stance | Entry | WH draft label | Contents in bank | Notes |")
A("|---|---|---|---|---|")
A("| AKS — Animal Kick Stance | `db+4` (also a 13-dmg mid hit, i21) | Tail-Rush Stance | Entry + 8 follow-ups (side rolls, kick chain to Animal Kick Rush, backroll exits) | Also entered from `f+3+4` and `ub+3`; ROC Road Roller can transition to AKS with `3+4` after hit 1 or 2 |")
A("| BOB — Bobbing Dance | `b+3+4` (transition only, no damage/frames) | Bobbing Dance | 2 attacks, each with a charged variant (Windmill Punch, Galaxy Uppercut) | Charged variants have much later parenthetical startups (i10(90~), i18(108~)) |")
A("| CD — Crouch Dash | `f,n,d,df` (transition only) | Crouch Dash | 2 attacks (Uppercut i21, Smash i16) | Mishima-style crouch dash; cannot be buffered; cancel to sidestep (u/d) or block (b) |")
A("| ROC — Rocket Stance | `b+1+2` (transition only) | Rocket Stance | 8 entries: 4 wind-ups, Road Roller, Hip Press, Road Runner, Running Start (to CD) | Also entered from `1,2,b+1+2` |")
A("| Back-turned / sidestep / running | — | — | SS.4, BT.3+4, BT.d+3, WR.4 + 3 WR follow-ups | WR moves need 3+ steps beforehand |")
A("| — | — | — | Parry / sabaki / reversal: none (Wavu character page) | |")
A("")
A("## 7. Tekken 5 structure (secondary, Fandom T5:DR list S4 + SDTEKKEN frames S5)")
A("")
A("- **T5:DR list as crawled: 70 rows = 9 throws + 59 attacks + 2 ten-hit combos.** Throws are the same 9 as TTT2 (same inputs, same escapes; Giant Swing damage 65 in both).")
A("- **T5 frame data exists publicly but only for basics:** SDTEKKEN (S5) gives SPEED/block/hit/CH for single-input standing/advancing/dashing/poking/WS/jumping moves (e.g. `1`: 8f, `2`: 10f, `3`: 16f, `4`: 13f, `f+3`: 26f, `df+1`: 14f, `WS+4`: 11f in the snippet). It does NOT give a full string/stance frame table, so T5 was not used to fill TTT2 gaps — mixing T5 frames into a TTT2 bank would be version contamination.")
A("- **Key T5 → TTT2 changes visible in the two Fandom lists (list-completeness caveat: Fandom lists may omit moves, so absence on a list is not proof of absence in-game):**")
A("  - `f+1+2` Gigaton: T5 single hit (25) → TTT2 string `f+1+2,2` (16,22 on Fandom; 21,29 on Wavu).")
A("  - Exploder: T5 `f+3+4` (25, high) → TTT2 `f,F+3+4` dash version (33 on Wavu).")
A("  - Animal Drop Kick: T5 `b+3+4` (30) → TTT2 `f+3+4` (40 on Wavu) with AKS transition; TTT2 `b+3+4` becomes the BOB stance entry instead.")
A("  - ROC.2: T5 'Wind-up Uppercut' (22, mid) → TTT2 'Wind-up Straight' (40 on Wavu, high).")
A("  - `df+2`: T5 'Animal Slap' (12) → TTT2 'Bandicoot Bomb' (20 on Wavu).")
A("  - TTT2 adds entries not on the T5 list as crawled: Dingo Kick (BT.d+3), Boomerang Punch (WS+2,2), WS+1/WS+2 singles, `db+3+4` Generation Uppercut, `f+4` chain, `df+3` chain, and the full AKS/BOB/CD/ROC stance tables as structured on Wavu. Some of these may exist in T5 under different list coverage — treat as 'not on the T5 list as crawled', not as 'did not exist in T5'.")
A("  - Ten-hit totals differ by version: T5 Fandom 89 / 99 vs TTT2 Fandom 113 / 105 (and vs Wavu per-hit sums 108 / 136 — see §4).")
A("")
A("## 8. Draft JSON structure (what a landing pass would receive)")
A("")
A("```")
A("fighter: boomer | display: Boomer (WH-original kangaroo boxer) | schema_version: 2 | draft: true")
A("stances: [AKS, BOB, CD, ROC] (+ back-turned/sidestep/running as move rows)")
A("moves: 115 entries keyed by notation (unique keys where one input maps to several throws/sides,")
A("       e.g. 1+3 / 1+3_left / 1+3_back; df+3+4_close / df+3+4_far)")
A("strings: 2 ten-hit strings with per-hit damage arrays")
A("specials: [] (stance entries live in moves with move_class 'special')")
A("per move: name (WH-generic), input, input_slots, move_class, limb, hit_level,")
A("          ttt2_damage[], damage=null, startup_frames, startup (sec, first frame/60),")
A("          active=null, recovery=null, block/hit_adv/ch_adv, heavy=false,")
A("          knock=null, soulGain=null, anim_ref=null, stance, frame_status, note")
A("```")
A("**Landing checklist (NOT done here, for the parent/coordinator):** resolve §4 damage-source choice; decide WH damage scaling (TTT2 → WH 100 HP); fill active/recovery from a source that actually publishes them or mark them WH-tuned; create WH animation refs; decide the Wind-Up Punch unblockable's WH balance; re-read Wavu for the ambiguous `f+2,2` row; enumerate generic moves if WH wants them; only then open a PR (this task forbids PRs).")
A("")
A("## 9. Full source → WH mapping table (docs only — source names do not appear in the JSON)")
A("")
A("| Source move (TTT2, Wavu/Fandom) | Input | WH bank name | Startup | TTT2 dmg (Wavu) | Frames? |")
A("|---|---|---|---|---|---|")
# source names: need manual mapping — reconstruct from moves order with known source names
src={
 "1":"Jab","1,2":"Left Right Combo","1,2,1":"Left Right Body Blow","1,2,2":"Left Right Arrow","1,2,3":"One Two Kangaroo Combo",
 "1,2,b+1+2":"Left Right Rocket Stance","2,1":"Jab Uppercut","3":"(unnamed single kick)","3~4":"Spinning Tail Whip","4":"(magic 4, unnamed)",
 "1+2":"Double Spin","1+2,3":"Double Spin Castanet Kick","1+2,4":"Double Spin Animal Sweep","3+4":"Castanet Kick",
 "f+3":"Outback Stomp","f+4":"(unnamed f+4)","f+4,3":"(f+4,3 extension)","f+4,3,2":"Ayer's Rock","f+1+2":"(unnamed f+1+2)",
 "f+1+2,2":"Animal Gigaton Punch","f+3+4":"Animal Drop Kick","df+1":"df+1","df+1,2":"Elbow Slap Combo",
 "df+2":"Bandicoot Bomb","df+3":"Tail Flail","df+3,3":"Double Tail Flail","df+4":"Right Cross Kick","df+1+2":"Animal Headbutt",
 "df+3+4_close":"Animal Rampage (close)","df+3+4_far":"Animal Rampage (far)","d+1":"d+1 / FC.1","d+1,n,2":"Jab Uppercut (crouch)",
 "d+2":"Diving Low Punch","d+1+2":"d+1+2","d+1+2,1+2":"d+1+2,1+2","d+1+2,1+2,2":"Animal Roundhouse","d+3+4":"Tail Mopping",
 "db+3":"Tail Tripper","db+1+2":"Kangaroo Attack","db+3+4":"Generation Uppercut","b+2":"b+2","b+2,3":"b+2,3","b+2,3,3+4":"Space Comet",
 "b+2,4":"Space Walk","b+3":"Reverse Bicycle Kick","b+4":"Spinning Snap Kick","b+1+4":"Wind Up Punch","ub+3":"Animal Yo-Yo",
 "uf+2":"Elbow Drop","uf+3":"Helicopter Kick","uf+3,3":"Helicopter Kick (extension)","uf+4":"Rising Toe Kick","uf+1+2":"Capital Punishment",
 "uf+3+4":"Kangaroo Stomp","f,F+2":"Sliding Hook","f,F+4":"Konvict Kick","f,F+1+2":"Head First Lunge","f,F+3+4":"Exploder",
 "b,B+4":"Rolling Toe Drop","f,f,F+3":"Baiame's Spear","f,f,F+3+4":"Running Exploder","FC.df+2":"Crouching Uppercut",
 "FC.df+4":"Tail Mopping (crouch)","WS+1":"ws1","WS+2":"ws2","WS+2,2":"Boomerang Punch","WS+3":"ws3","WS+3,3":"Spring Stomp Kick",
 "WS+3,3*":"Charged Stomp Kick","WS+4":"Toe Smash","db+4":"Animal Kick Stance","db+4,1":"AKS side roll","db+4,3":"AKS 3",
 "db+4,3,4":"AKS 3,4","db+4,3,4,1":"AKS side roll (mid)","db+4,3,4,3":"AKS 3rd kick","db+4,3,4,b":"AKS backroll",
 "db+4,3,4,3,4":"Animal Kick Rush","db+4,3,4,3,4,b":"Animal Kick Rush backroll","b+3+4":"Bobbing Dance",
 "b+3+4,1":"Windmill Punch (BOB)","b+3+4,1*":"Windmill Punch (BOB, charged)","b+3+4,2":"Galaxy Uppercut (BOB)",
 "b+3+4,2*":"Galaxy Uppercut (BOB, charged)","f,n,d,df":"Crouch Dash","f,n,d,df+1":"Animal Uppercut","f,n,d,df+1+2":"Animal Smash",
 "b+1+2":"Rocket Stance","b+1+2,1":"Wind-up Hook (ROC)","b+1+2,2":"Wind-up Straight (ROC)","b+1+2,3":"Wind-up Low Kick (ROC)",
 "b+1+2,4":"Wind-up Middle Kick (ROC)","b+1+2,1+2":"Road Roller (ROC)","b+1+2,3+4":"Wind-up Hip Press (ROC)",
 "b+1+2,f":"Road Runner (ROC)","b+1+2,df":"Running Start (ROC)","SS+4":"Animal Sweep","BT+3+4":"Shrimp Kick","BT+d+3":"Dingo Kick",
 "WR+4":"WR.4","WR+4,2":"Spinning Uppercut (WR)","WR+4,4":"WR.4,4","WR+4,4,4":"Stagger Kicks (WR)","1+2+3+4":"Ki Charge",
 "1+3":"Head Stomp","2+4":"Tasmanian Doormat","f+1+3":"Head Stomp (forward)","f+2+4":"Tasmanian Doormat (forward)",
 "1+3_left":"Animal Face Crusher","2+4_right":"Animal Rolling Arm Lock","1+3_back":"Reverse Neck Throw",
 "db,f+2+4":"Tombstone Pile Driver","db,db+1+2":"DDT","qcf+1":"Pile Driver","f,hcf+1":"Giant Swing",
}
for k,m in moves.items():
    s=src.get(k,"?")
    A(f"| {s} | `{m['input']}` | {m['name']} | {m['startup_frames'] or '—'} | {m['ttt2_damage']} | {'with' if m['frame_status']=='with_frames' else 'WITHOUT'} |")
for s in strings:
    A(f"| 10 Hit Combo | `{s['input']}` | {s['name']} | — | per-hit, see §4 | WITHOUT |")
A("")
A("## 10. What was NOT done (per task limits)")
A("")
A("- No PR created, no branch, no repo clone created or modified (the existing `~/workspace/wh-sparse` directory was not touched).")
A("- No deploy, no game-file copying, no ROMs, no extraction.")
A("- No Tiger/Eddy moves included; no source character name in the bank file's player-facing strings.")
A("- No frame data invented: active/recovery/WH damage/knock/soulGain are null, and §5a lists every frame-less row.")
A("")
open('/home/hatch/workspace/wh-coord-reports/roger-bank-report.md','w').write("\n".join(lines)+"\n")
print("report written", len(lines), "lines")
