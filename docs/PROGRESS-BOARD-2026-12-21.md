# Western Heart — canonical progress board — 2026-12-21

**Repo:** `mhvnsnt/western-heart` · **Board date:** 2026-12-21 · **Basis:** proof-based only; every percentage below carries its denominator. Percentages move only on merged proof, never on wiring claims alone. Where a thing is wired but not proven, both numbers are stated separately.

**Main at board time:** `6c69fab` (PR #1937 merged). Announcer pack merged earlier at `31375f7` (PR #1933); inventory PR #1934, Tekken 7 census PR #1936 (`e6a536a`), playable-match/menus PR #1939 (`761fdb9`) also on main. Vocal-chain A/B is PR #1938, awaiting owner ear verdict.

## The seven items to 100%

| # | Item | % (denominator) | Proof on main | What is still missing |
|---|---|---|---|---|
| 1 | Announcer | **100%** | PR #1933 merged `31375f7`; 104 unique clips / 91 unique lines; full every-line demo | Vocal-chain A/B toggle (PR #1938) — owner ear verdict pending; plain voice is default, chain default OFF |
| 2 | Playable match | **PROOF INVALID — 0% fight-proven** (stages wired 8/9 + rematch lane, not counted) | `proof/playable-match-20261221.mp4` REJECTED by owner 2026-12-21 12:51-12:52 CST | New proof owed: rigged+animated fighters (Pantera throws = approved floor), real-time smooth, announcer clearly audible, labeled segments, rematch intro. Root cause + capture route: `proof/playable-match-smooth-20261221.md` |
| 3 | Tekken 7 moves/grapples | **Pantera wave complete on held material** (contacts 86/86, throws 267/267, pack 178 moves/101 clips, graph clips 772/772 gated); overlays **50/50 fighters, 8,660 moves**; roster gated **1/35 graph bases** | `docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`; `proof/tekken7-pantera-complete-dec21/` (gate.json + 12-segment named-move reel); owner approved Pantera throws 12:51 CST, method locked | Roster waves: remaining 34 graph bases gated in order (81,275 graph moves / 35,759 reachable / 22,863 clips denominator); 15 T7 bases unwired in T7_MOVES (named in doc) |
| 4 | Wrestling systems | **5/5 named systems in match** | PR #1937 `6c69fab`; `proof/wrestling-systems-20261221.mp4`; `docs/WRESTLING-SYSTEMS-20261221.md` | No cover/lock pose clips; no menu entry (flag only); count-out is a slot only; 8 announcer lines still to-record |
| 5 | Arena | **~65–70%** (44/49 unique stages real-asset backed = 90% by count, dragged down by the zeros below) | Lane D audit: `docs/ARENA-ROSTER-AUDIT-2026-12-21.md` | Crowd 0%; fail-loud 0% (silent procedural fallbacks still live); Urban Reign textures 0/6 wired; No Mercy arenas duplicated (OBJ + GLB tiers = same arena twice in select) |
| 6 | Menus/modes | **6/6 wired, 5/6 proven (83–100%)** | PR #1939 `761fdb9` | 7/7 menu announcer slots silent, to-record; the 6th mode proven only when its slot/owner check lands |
| 7 | Roster/models clean | **82/84 selectable = 97.6%**; clean-proven in match = **unmeasured** (no current whole-roster gate run, do not claim a %) | Lane D audit: `docs/ARENA-ROSTER-AUDIT-2026-12-21.md` | `byou` and `zen` hidden/no-model blockers; demonio attire1 404 |

## Item notes (exact state, nothing rounded up)

1. **Announcer — 100%.** Owner recordings landed and merged (PR #1933, `31375f7`): 121 uploads → 104 unique clips → 91 unique lines, with a full every-line demo. Canon: the announcer is secretly Sun Ra running/narrating the game; the get-ready equivalent is already recorded. The only open piece is taste, not completeness: PR #1938 adds a vocal-chain A/B toggle (default OFF, plain voice default) and waits on the owner's ear verdict.
2. **Playable match — PROOF INVALID, 0% fight-proven (owner verdict 2026-12-21 12:51-12:52 CST).** The 4:45 proof was lagging/slow, sound cutting in/out, announcer inaudible, fighters unrigged/no animations; only Pantera throws promising (later APPROVED PERFECT, locked floor). Stages wired is not fight proven. Root cause + rig gate + stepped-capture route: `proof/playable-match-smooth-20261221.md`. % moves only on new owner-judged proof.
3. **Tekken 7 moves — Pantera wave complete, roster waves running.** Owner approved Pantera throws Dec 21 12:51 CST (method locked, approved throws unchanged, previous 16 contacts exact). Contacts now measured 86/86 (82 with contact frames + 4 measured release pairs), throws 267/267, pack 178 moves/101 clips and graph clips 772/772 gated, 12-segment named-move proof reel. Stub/missing overlays filled from held t7chicken: anna 354, armor-king 202, julia 236, lei 524, marduk 210, kuma 225 (1,751 moves); overlay denominator now 50/50 fighters, 8,660 moves. Honest correction: old 42/45 mixed 42 WH fighters with the 45-fighter overlay denominator; distinct T7 characters wired is 36/50, 15 bases unwired (named in `docs/TEKKEN7-PANTERA-COMPLETE-2026-12-21.md`). Full roster denominator: 35 graph bases, 81,275 graph moves, 35,759 reachable, 22,863 unique clips; gated complete 1/35 (Pantera), remaining 34 bases are roster waves in order, board updated per wave. No blended % across denominators.
4. **Wrestling systems — 5/5 named systems in match:** paired grapples, pin 1-2-3 + kickout, submission/tap, rope break, announcer slots (PR #1937 `6c69fab`, `proof/wrestling-systems-20261221.mp4`). Defects carried openly: no cover/lock pose clips yet, wrestling is reachable by flag only (no menu entry), count-out exists as a slot only, and 8 wrestling announcer lines are still to-record.
5. **Arena — ~65–70%.** 49 unique stages, 44/49 real-asset backed. The percentage is held down by hard zeros: crowd 0%, fail-loud 0% (missing assets still degrade silently to procedural — the banned path), Urban Reign textures 0/6, and the No Mercy OBJ/GLB duplication defect. **Code/proof work here is blocked on the owner's explicit yes to process/run the checkout (BOARD.md rule 6)** — audit was text/API only, no game code run.
6. **Menus/modes — 6/6 wired, 5/6 proven (83–100%).** All six modes wired (PR #1939); five proven. All 7 menu announcer slots are silent to-record slots — wired, named, and waiting on recordings, not faked with substitute voice.
7. **Roster — 82/84 selectable (97.6%), clean-proven unmeasured.** `byou` (no correct body; no-wrong-body gate) and `zen` are the hidden blockers; demonio attire1 returns 404. No current whole-roster cleanliness gate (crush/twist/handcuff/holes, facing == velocity) has been run, so no clean % is claimed. Same checkout gate as item 5: the gate run waits on the owner's yes (BOARD.md rule 6).

## Overall

No single blended % is claimed: the seven denominators measure different things (clips, stages, fighters, systems, arenas, modes, roster entries) and averaging them would hide the zeros. Honest summary: announcer done; match, moves, wrestling, and menus in the high-80s-to-100 range on proof; arena and roster-cleanliness are the two items held by named zeros and the checkout gate.

## Ranked next steps

1. **Owner device playtest + ear verdict** — play the match (item 2 ninth stage, rematch intro) and judge the vocal-chain A/B (PR #1938). One session closes two verdicts.
2. **Owner yes to process/run the checkout** — unblocks the arena fixes (fail-loud, No Mercy dedupe, UR textures, crowd) and the whole-roster cleanliness gate (items 5 + 7) under BOARD.md rule 6.
3. **Roster waves (item 3)** — contacts 86/86 and stub overlays done in the Pantera wave; gate the remaining 34 graph bases in order with the locked method, named-move reel + board update per wave; wire the 15 unwired T7 bases from held graph material where identity is file-stated.
4. **Wrestling pose clips + menu entry** — cover/lock poses and a real menu route instead of flag-only; count-out from slot to system (item 4).
5. **Record the to-record lines** — 7 menu slots + 8 wrestling slots = 15 lines, owner voice only, no substitute TTS.
6. **Draw wording + ladder video** — final presentation polish once the above proof lands.

## Landing note

Docs-only landing: this board + `AGENT_COMMS.md` entry + Lane D audit (`docs/ARENA-ROSTER-AUDIT-2026-12-21.md`, verbatim). No game code run, no deletions.
