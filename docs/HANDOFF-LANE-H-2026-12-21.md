# Handoff — Lane H (Pantera complete moveset proof) — 2026-12-21

## PARTIAL — shortfalls first
- This is skeleton-QA clip proof, viewed by lane — NOT game-frame proof
  (3D bodies/arena/camera/HUD). Game-frame per-move proof needs the
  headless-game lane (parent); no live browser in this lane.
- Pantera entry denominator 901 moves; clip-proven held clips:
  101/101 pack clips (178 move keys) + 267/267 throw clips
  (16 contact pairs in mirror contacts.json + 235 solo). Entries NOT
  clip-proven, named/quarantined: 30 UNMAPPED:t7-clip-pending,
  104 t8 entries (no t8 clips held), 294 t3 entries (rows.pack.json
  256 rows, encoded q payload — decoder named in-file, not rendered
  here), 6 wh signature entries (no clip held). 3 pack move keys
  skipped by in-game plausibility gate (named in census.json).
- Mirror contacts.json holds 16 pairs; lane 3/F staged gate is
  86/86 (85 contact + 1 release-verified) — that newer gate
  supersedes the mirror count; re-render pairs from lane-3 landed
  contacts when it merges. No Pantera wave found merged on main at
  check time (latest merges #1946 handoff, #1944 arena/roster;
  #1947 lane3 + #1948 lane B open; announcer demo conflict is
  lane B's, not duplicated here).
- Roster: 0/84 fighters fully proven in game frame; 1/84 at
  clip level (Pantera, partial per above).

## Ordered
Boss 2026-12-21 14:20 CST: prove Pantera's COMPLETE moveset, every
move, on screen, then same proof for rest of roster. Tekken base;
held decoded material first; grapples only on contact, receiver
reaction at measured contact; PARTIAL headline; Baker banned
(absent everywhere in this lane). Proof staging only, no repo writes.

## Delivered (stage/, repo paths preserved)
- proof/laneH-pantera-20261221/census.json — denominator census.
- proof/laneH-pantera-20261221/pantera-A-pack-{1,2,3}.gif (+sheets)
  — 101/101 pack clips full-length, labeled clip + move keys.
- proof/laneH-pantera-20261221/pantera-B-throwpairs-1.gif (+sheet)
  — 16/16 mirror contact pairs, both bodies shared pair frame,
  measured contact frame/gap/joints labeled per pair.
- proof/laneH-pantera-20261221/pantera-C-throwsolo-*.gif (+sheets)
  — remaining 235/235 throw clips full-length solo.
- docs/HANDOFF-LANE-H-2026-12-21.md — this file.
- PR-BODY.md + MANIFEST at wh-laneH/ (gate format, SHA-256).

## Census (held data, pantera.json tekken_base=King)
901 moves: strike 384, special 207, throw 165, string 139,
signature 6. anim_ref: t7 448, t3 294, t8 104, UNMAPPED 30,
t7throw 19, wh 6. specials 116 (65 throw), strings 81, slots 414.
Held clips: king moves.pack 101 clips/178 keys; throws 267 clips.
Grapple types (Tekken-way): throw-class 165 entries / 143 throw-flag;
paired receiver clips exist for the 267 throw clip set; submission/
slam/throw classification per pair lives in lane-3 gate.json (86
pairs) — fold in at landing, do not re-derive here.

## Verified how
Own FK renderer on held skeleton.json + clip rot_xyzw/root_t
(rest-identity convention); every batch GIF full-length per clip
(every 2nd frame, 30fps playback, title card per clip); contact
sheets viewed by lane: pack fighters upright/correct limb chains,
throw pairs show grip at labeled contact frame + receiver reaction
(grounded/lifted/down states). Gates per clip in render report:
finite root_t, frame counts, root travel/y-range; no NaN clips.
Quarantine list above is exact, from census.json unmapped[].

## Roster proof plan (prioritize by data completeness)
45 moveset files held vs 84 roster. Anim packs held: king (Pantera,
done clip-level), jin moves.demonio.pack (53 clips/76 keys) next —
demonio family (718/683/686/1063 entries). Then stance-only T7 bases
(xiaoyu sakura/sha, lili, steve zui, asuka kinpo, lars chordz, lee,
zafina mariposa, armor-king, marduk, bob, julia nightwolf, shaheen
scimitar) need move packs pulled before proof; fighters with no
moveset file (84-45=39) need movesets first. Same batch method per
fighter; game-frame pass per fighter by headless lane after.

## Next steps
1. Parent lands staging; headless lane runs game-frame per-move
   proof for Pantera (901-entry denominator, quarantine named).
2. Re-render throw pairs from lane-3 landed 86-pair contacts.
3. Demonio clip proof next (jin pack), then pack pulls per plan.
4. Decode t3 rows.pack q payload (decoder named in-file) to close
   294 t3 entries; pull t8 clips or drop t8 entries by owner call;
   30 UNMAPPED need t7 clips named in census.
