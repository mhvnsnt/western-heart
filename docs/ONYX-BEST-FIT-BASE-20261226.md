# Onyx — best-fit free Tekken base (2026-12-26)

## Recommendation: **Eliza** — OWNER-LOCKED 2026-12-26 (see ONYX-ELIZA-LOCK-20261226.md)

Owner asked which free base fits Onyx best. V picked Eliza on 2026-12-26; wired in this PR. Skull keeps Bryan; Onyx's current `tekken_base:
"bryan"` label duplicates Skull while her actual clips are the Urban
Reign `ur-char056` 11-move Power Brawler stub.

### Why Eliza fits Onyx

- **Look/canon:** Onyx is a gothic clown woman — white face paint, head
  tilt, spiked corset (attire 1), corset (attire 2), straightjacket
  (attire 3), street (attire 4, unused). Eliza is Tekken's gothic
  vampire woman in a corset-style outfit. No other free base matches
  her silhouette, attires, or creepy head-tilt presentation.
- **Body:** female, similar build — her 58-joint rig and attires retarget
  onto Eliza's motion without the male-heavyweight proportion fight
  Marduk/Fahkumram/Kazuya would cause.
- **Fight identity:** Onyx is a Power Brawler — heavy strikes, crushing
  throws, endurance, wears opponents down. Eliza's kit is built on
  draining endurance: blood-drink throws that heal her, heavy
  Bloody Horns launchers, dive-kick pressure, and a sleep state that
  trades vulnerability for power. "Wear them down, then finish them"
  is literally her game plan, reskinned from blood to Onyx's own
  dark/clown identity.
- **Held and assignable today:** Eliza is one of the 8 unassigned
  Tekken 7 banks already in repo — `game/assets/movesets/t7-eliza.json`
  holds **87 moves** (plus the LP/RP/LK/RK graph file), frame data held.
  No PC-install wait, unlike the Tekken 8-only names.

### Runners-up, honestly

- **Lidia Sobieska** — best pure-power alternative: female karate,
  heavy strikes, held T7 bank. But disciplined prime-minister karate
  fights Onyx's gothic-clown/straightjacket identity, and her throws
  are not crushing/draining.
- **Craig Marduk** — best style-only match (Vale Tudo, crushing throws,
  endurance) but a huge male heavyweight body; retarget onto Onyx's
  attires would read wrong and fight her proportions.
- **Kazumi Mishima** — female and supernatural (tiger/devil), but
  elegant Mishima karate; the tiger summon does not fit Onyx and
  would need replacing, not reskinning.
- **Reina** (Tekken 8-only) — female Mishima power with a devil side,
  strong on paper, but clip bytes held are **0**; not assignable today.
- Fahkumram (giant Muay Thai), Kazuya (male Mishima), Leo (bajiquan,
  lighter/faster), Claudio (exorcist, star-magic), Azucena/Victor/
  Clive (T8-only, bytes 0) — weaker fit or not held.

### What assigning Eliza would mean

- Onyx primary base = Eliza (87 held moves wired to her rig/attires,
  own-bank stance/idle, generic fallback banned, UNMAPPED explicit).
- Bryan label removed from Onyx; Skull stays sole Bryan.
- Urban Reign Power Brawler stub retired as primary (kept as provenance).
- Blood/sleep mechanics reskinned to Onyx identity, not copied as-is.
- Owner eye verdict on stance/card in-engine before bake/lock.

Denominator unchanged until V locks it: 20 fighters without a unique
primary (Onyx one of them), 12 unassigned Tekken bases, 8 held T7,
perfected movesets 0/83.

— Muse Cape
