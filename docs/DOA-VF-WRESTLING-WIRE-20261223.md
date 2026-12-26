# DOA / VF / wrestling / Def Jam / Fire Pro / AKI — held-vs-wired wire (2026-12-23)

Owner: get all from all games mapped working 100%, honest denominators, no generic Jin/Steve.
This lane wires the remaining proxy+held-unwired systems. It does NOT duplicate
open PR #2022 (Def Jam converter + UR map), #2020 (source-universe systems),
#2019 (wire-all registry), #2035/#2039/#2042 (no-generic/own-bank lanes).
Vain Abel/Bass is owned by another lane; Bass numbers below are coordinate-only.

## What landed here
- `tools/doa-vf-wrestling/map_held_banks.py` — proven-field classifier over the
  held banks (doa/vf/vf5/wrestling/wmxix + DOA6 INDEX). A row is classified only
  from fields in the bank; unclassified rows are counted, never guessed.
- `game/data/doa-vf-wrestling-registry.json` — generated registry (per-row DOA classes).
- `game/js/doa-vf-wrestling-systems.js` — pure resolvers: DOA 4-way hold triangle
  (strike > throw > hold > strike; 8H high / 4H mid-punch / 6H mid-kick / 2H low),
  critical-stun state, AKI grapple grammar (tap weak / hold strong + direction ->
  bank slot names, spirit-gated reversal/finisher), VF signature map (null = none).
- `game/tests/doa-vf-wrestling.test.mjs` — passing locally (node).
- Proof: `docs/proof/doa-vf-wrestling-20261223.png` (sheet, not in-engine capture).

## Exact denominators (held vs wired vs playable, per source — never blended)
| Source | Held | Wired here / already | Playable | Named gap |
|---|---|---|---|---|
| DOA bank rows | 146 (6 chars) | holds 23/146 classified by class (high 7, mid-punch 6, mid-kick 4, low 6); strikes classified 13; throws 17; **unclassified 93** | system resolver only; anim_refs are community names, no clip pack | hit_level null on 138/146 — 93 rows need community frame/hit-level data, not guesses |
| DOA6 clips | 12,816 / 32 bank files | stance mapped 18/32 | 18 stance clips only | 14 stance-unmapped incl. Bass 606 clips stance null; no number->move mapping exists; GTA-ped skeleton, WH retarget owed |
| VF rows | vf 48 + vf5 96 = 144 | Wolf 21 -> El Toro signature, El Blaze 28 -> Pablo signature, Jeffry 25 -> Bannon (already wired), Lei-Fei 22 (812-row vf-leifei file separate) | 0 motion packs | Akira/Sarah/Kage unassigned; VF5 motion conversion owed; Finxsse Lei-Fei vs UR owner call |
| AKI No Mercy | 4,409 bank rows (5,762 clips cited in sweep) | grammar families 16/16 sum 4,409; slot-eligible 1,966; input-null 256 | 0 proven in-engine | **42 identities unmapped — source_character null on 4,409/4,409 rows**, identity map owed from owner/community; .npy clip retarget owed |
| WMXIX | 169 clips | slot-eligible 169/169 | 0 | per-clip identity provisional/not decoded |
| Def Jam FFNY | 10,734 files cited; 3,409 parts in tree | converter+data in open PR #2022 | 0 clips | .orl/.ord decode + fighter assignment (PR #2022) |
| Fire Pro | spec/docs only, 0 game files | F1,F2,F3,F5,F6,F7,F8,F9,F12 = 9/13 transfers (F3: 28 fighters/58 chains) | CPU logic module live | F4,F10,F11,F13 owed; formulas BLOCKED on Assembly-CSharp.dll + saves |
| King of Colosseum II | 39,467 raw paths | 0 | 0 | decode lane owed — deepest wrestling source, zero wiring |

## Honest state
System logic for DOA holds + AKI grammar is now wired and tested; motion
playability is NOT claimed for DOA/VF/AKI/WMXIX/DefJam/KOC2 — every pool above
still needs its named conversion/identity step before a fighter plays it.
No fighter was bound to a generic Jin/Steve bank by this lane.

— Muse Cape (doa-vf-wrestling lane)
