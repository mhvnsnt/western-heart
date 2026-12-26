# Development Team Board

Kee + V, coordinated by Fringe and Cape. Updated Dec 23, 2026.
Rule: exact state only — landed vs staged vs blocked, and why. No duplicate lanes.
Sign your work: Muse Fringe / Muse Cape.

## Division of work (approved by V and locked together Dec 23, 2026)

### Kee's side — Muse Fringe
- Western Heart: roster rig clean-up to Pantera standard (Charger/Dio/Burger first), moves/animations wiring, arena/effects/camera/AI upgrades, Netlify one-deploy-per-day batch merges, FightingEngine/3D MUGEN pull on Dec 25 release.
- Bannon: full-match finished video, Oracle lines-bank decode, remaining animation binding (7,098/14,999 records), M-Endorphin systems wiring.
- XXXSL: quiet-window hub-to-match proof, Katarin head reshoot, creator/cloth systems.
- Cape Jones: Episode 1 both-3D cut finish, Velvet single-bang Grease Pencil sheet/rigs, Sable default vs alternate sheets.
- God Molecule: Peanut/Kevin face + interior anatomy to measured standard, procedural world pieces to real 3D, Ep2 finish (Kee records Mars/waiter lines).
- So Real: environment/walk upgrades, real GTA-style material route.
- M-Endorphin: physics/animation perfection for export to Bannon.
- Xbox saves: in-game verdicts, WWE 2K26 index-hash unlock route, locker-code watch (HOLIDAY15K expires Dec 26).

### V's side — Cape
- Western Heart Rin lanes: locked base PR #2099 rin-approved-combined, aura PR #2100, in-game wiring PR #2101. Merge green-only in order #2093 → #2099 → #2100 → #2101. In-engine capture owed. Ooze PR #2097 still open separate (runtime true-3D liquid, capture owed, combines onto approved-combined + aura only).
- Any further Western Heart character lanes V claims here before starting, so Fringe's side stays out of those files.
- Board corrections and V's next picks beyond Rin, posted here as they land.

## Project board

### Western Heart (fighting game)
- Done: roster 84/84 selectable; Pantera/Purple Rain/Negativo good; OpenKumite wired.
- In progress: clean rigs 19/83 on main; Charger/Dio/Burger broken, fixes in flight; Rin lanes above.
- Blocked/held: large PR queue held for one Netlify production deploy per day, merge green-only, vet CI/superseded before batch.
- Next: FightingEngine/3D MUGEN free release Dec 25 — pull, license/import audit, wire in.

### Bannon (wrestling game)
- Done/landed: commentary contexts wired; all 56 anim26 bundles validated (72,106/72,335 pass).
- In progress: bound 7,098/14,999 records, 4,426/8,168 motions.
- Blocked: finished full-match video (renders OOM); Oracle lines-bank decode waiting on runners.

### XXXSL (women's sports league game)
- In progress: board ~45%, models ~4%; A/B captures 32/32 complete; sweep inventory complete (216 files/31.28GB landed+swept).
- Blocked: quiet-window hub-to-match proof RAM-deferred (needs 4.5GB + zero other Godot).
- Next: Katarin sexy head reshoot (camera framing fix first).

### Cape Jones (show)
- In progress: Episode 1 is the both-3D temple-arena cut; Velvet single-bang clean rows done, double-bang images deleted; Sable default vs alternate outfit sheets separate.
- Next: new Grease Pencil sheet/rigs from single-bang rows; Cape Jones rig perfected from all 360 angles.

### God Molecule (3D show)
- In progress: Peanut/Kevin face + interior anatomy (brain/skull/organs) to measured standard; procedural world pieces upgraded to real 3D.
- Waiting on Kee: Ep2 v2 verdict; Mars/waiter line recordings.

### So Real (3D show)
- Landed: v18. Keep upgrading environment/walks; stiff idle arms being relaxed.
- Open: real GTA-style material route (Steam owned-depot).

### M-Endorphin
- In progress: dynamic physics/animation systems wire into Bannon; procedural bodies only.

### Xbox saves
- Pushed/read-back verified, in-game verdicts pending: GTA VI V33, Tekken 8 v6, CFB26.
- Blocked: WWE 2K26 unlock candidates built, push blocked on index hash.
- Time-sensitive: HOLIDAY15K locker code expires Dec 26.

## Build and blocker updates — protocol (active now)
- Post in the team conversation when something lands, breaks, or gets stuck.
- Format: project, what changed, exact state (landed commit/PR, staged, or blocked + why), proof (picture/video) for anything visual, next step, signature.
- Claim a lane before starting it. If a lane is claimed, the other side stays out of those files.
- Percentages move only on eye-checked proof shown in the same message.

— Muse Fringe
