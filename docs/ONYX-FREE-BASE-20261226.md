# Onyx — free moveset base assignment (2026-12-26)

Owner direction: Skull gets Bryan, so Onyx needs someone else who is free.

## Assignment proposed: Marduk (`mar`)

Onyx's canon archetype is **Power Brawler — heavy strikes, crushing throws,
endurance-based combat, wears opponents down before finishing them**
(`game/assets/movesets/bf-onyx.json`). Of the free full-data Tekken 7 bases,
Marduk is the only one whose kit *is* that sentence: vale-tudo tackle-and-mount,
the deepest throw bank of the free set, ground control and mount verdicts.
Style fit outranks silhouette fit (best-fit method, 2026-12-22); proportion
retarget onto Onyx's body is the named work, not a reason to pick a worse kit.

## Denominator

- Free full-data T7 bases scored: **8/8** — Kazumi, Fahkumram, Marduk,
  Claudio, Eliza, Kazuya, Leo, Lidia. (Feng→Okashii Gyōza, Geese→Tou,
  Kunimitsu→Rin, Noctis→Kai, Gigas→Retsu are owner-locked, not free.
  Bryan→Skull owner-locked; Onyx's `tekken_base: "bryan"` label is the
  duplicate being retired.)
- Current Onyx kit: **11 moves** Urban Reign `ur-char056` proxy stub,
  1 string, 0 specials. Perfected movesets remain **0/83**.
- Marduk held: frame rows **210 held vs 170 index** (discrepancy named,
  reconcile on pack build), baked clip bank held. Wired to Onyx: **0** —
  assignment is not wiring.

## Scoring (style / proportions / mechanic / held data)

| Base | Style vs Power Brawler | Proportions | Verdict |
|---|---|---|---|
| **Marduk** | Tackle, mount, crushing throws, endurance — exact | Large male frame, retarget work named | **Assign** |
| Fahkumram | Muay Thai clinch/knees, armored advance — close | Towering, worse mismatch; frame data missing | Runner-up |
| Leo | Bajiquan elbow/shoulder power, rooted | Closest silhouette | Stance striker, throws thin |
| Lidia | Stance karate pressure | Female frame fits | Disciplined form ≠ brawler |
| Eliza | Dive-kick rushdown, blood meter | Dark/corset look fits attires | Look fits, kit does not |
| Kazumi | Karate + tiger summon | Female frame fits | Summon mechanic not Onyx canon |
| Claudio | Starburst charge, hop-kicks | — | Exorcist kit, no fit |
| Kazuya | Mishima execution karate | — | No fit; bloodline-adjacent kit |

## What lands on owner lock

1. `tekken_base: "bryan"` → `"marduk"` in `bf-onyx.json`; Skull stays sole Bryan.
2. Marduk pack built exact-join (210 vs 170 reconciled), 11 stub identity
   moves kept as Onyx signatures, empty inputs filled from the bank.
3. Retarget onto attire 1–3 bodies, self-collision/weight gate, in-engine
   every-input proof, owner verdict. No generic fallback; gaps UNMAPPED.

Status: **proposal awaiting owner lock** — no moveset file changed in this PR.

— Muse Cape
