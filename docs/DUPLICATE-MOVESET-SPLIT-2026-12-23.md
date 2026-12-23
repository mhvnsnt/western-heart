# Western Heart — Duplicate moveset split prep, 2026-12-23

**Status: PREP ONLY. No wiring, no lock.** Every assignment below is a
best-fit proposal pending owner approval of the canon-primary rule.
Nothing in this doc changes `t7_codes.json`, any pack, or any roster entry.
Source-base names are internal provenance labels only, never shipped names,
faces, costumes or canon.

## The rule proposed for owner approval

> Fighters do not share a moveset base. Where two WH fighters sit on one
> base, the canon primary keeps it; the other fighter is assigned an
> unshared base, best-fit by canon/bio, and wired only after owner
> approval, a rig gate pass on that fighter's own model, and frame data
> held for that bank.

## Canon primaries (keep their base — owner-directed, not re-litigated here)

| Base bank | Canon primary | Who moves off it |
|---|---|---|
| `jin` (+ `dvj` devil form) | **DEMONIO** | Rin |
| `yos` Yoshimitsu | **PHANTOM** (Ghost Blade Soul) | Rin (PR #1999 seated Rin here — superseded by this rule) |
| `bry` Bryan | **SKULL** (Punisher Soul, vessel of Retsu) | Retsu |
| `hei` Heihachi | **DIABLO** | — (Master Sensei's stub donor *label* says Heihachi; his base is the `nsb` Leroy blend, PR #1989 — label cleanup owed, no split) |
| `edd` Eddy | **KING TYRANT** (Showman King, vessel of Kai) | Kai, Star |
| `xia` Xiaoyu | **SAKURA** (Idol Soul) | Star (listed under `xia` *and* holding an Eddy pack — double-mapped today) |
| `ste` Steve | **ZUI** — sole | nobody; the monk friend is not named/held/wired (PR #2001, board 0/1), so no split exists to make |
| `pau` Paul | **TOU vs GYOU — owner call pending** (see §3) | one of Tou/Gyou |

Canon note: Skull is the vessel of Retsu, King Tyrant the vessel of Kai,
Star the second splinter of Kai (CANON.md). The duplicates are therefore
story-true, which is exactly why the split must be deliberate: vessel and
soul keep the *relationship*, they stop sharing the *kit*.

## 1. Proposed assignments — Rin / Retsu / Kai / Star

Pool = the 15 baked-but-unwired T7 banks, minus banks already locked:
`dvj` → Demonio devil form, `nsb` → Master Sensei blend, `fen` → Okashii
Gyoza (PR #2005, Feng ALL). That leaves 12 unshared banks for these 4
proposals plus every other no-moveset fighter — see competition note §4.
T8-only bases are **not** in the pool: T8 frame data is held (43 chars)
but T8 meshes/clips are 0 (PR #2005), so a T8 base cannot be wired today.

| Fighter | Proposed unshared base | Why it fits (canon/bio first) | Frame data | Alternate |
|---|---|---|---|---|
| **RIN** — Protagonist Soul; Truth silhouette (white featureless childlike humanoid, grin, crouch); equivalent exchange | `knm` Kunimitsu | Small veiled trickster: stance, phantom-step, teleport rushdown, short-blade toll-taking. Only bank whose proportions suit Rin's small Truth body and whose kit reads as a toll exacted, not a martial art — Phantom keeps the sword/teleport chair (`yos`), Rin gets the *other* phantom grammar without sharing it. Largest clip bank of the 15 (730/731). | **MISSING** — derive/source first, never invent; 1 clip quarantined (`motbin_429`) stays quarantined | `ita` Claudio (exorcist, starburst charge — Truth/gate oath; frame held, 98) if owner wants frame-held over proportion fit |
| **RETSU** — Violent Soul; Destruction room made flesh; heavy, scarred | `crz` Gigas | Massive armored grappler who walks through hits: destruction as mass, not technique. Deliberately *not* `kaz` — Diablo (`hei`) and Demonio (`jin`) already hold the Mishima chairs; a third Mishima kit would re-duplicate the family feel even on an unshared bank. | Held (103) | `mar` Marduk (tackle-and-mount brutality, deepest throw bank; frame held) if Gigas proportions fail Retsu's rig gate |
| **KAI** — Sea Soul; fluid, rhythmic, unstoppable; finds every opening | `mrz` Noctis | Warp + summoned arsenal: water is never where the strike lands, and the sea carries everything it has taken — borrowed weapons returned with a memory is Kai's tide made mechanical. Young male rig proportions fit Kai's own body; King Tyrant keeps the capoeira showmanship, Kai keeps the current underneath it. | Held (106) | `leo` Leo (rooted Bajiquan advance, elbow/shoulder power; frame held, 167) if owner wants grounded flow over warp |
| **STAR** — Current Soul, second splinter of Kai; grace, flow, the undertow | `elz` Eliza | Meter-fed aerial predator: dive-kick rushdown that builds as it flows — the current gathering until it pulls you under. Female rig proportions fit Star; resolves her double-mapping (`xia` listing + Eddy pack) by giving her a bank that is hers alone, leaving Sakura sole on `xia`. | Held (87) | `knm` if Rin takes `ita` instead (only one of Rin/Star can hold `knm` — owner picks the pairing) |

Denominators, honestly: proposed 4/4, owner-approved 0/4, wired 0/4,
rig-gate-clean on new bank 0/4, frame data held 3/4 (`knm` missing).
Wired codes stay 36/51 until a gated pack lands — this doc moves no
percentage.

## 2. What wiring would take (after owner approval, per fighter)

1. Owner approves the rule + each pairing (or swaps in an alternate).
2. Frame data for `knm` sourced/derived — no invented frame data.
3. Retarget the bank onto the fighter's own model; rig gate on that model
   (Rin's Truth GLB, Retsu/Kai/Star own bodies — no substitute models).
4. Build the fighter's pack from the new bank; rename every move to WH
   canon names; strip source imagery (transfer-map rule).
5. Remove the old duplicate mapping (`jin`/`bry`/`edd`/`xia` listings and
   Star's Eddy pack) in the same change that lands the new pack, so no
   fighter is ever left kitless or double-mapped.
6. In-engine fighting proof per fighter before any "wired" claim.

## 3. Paul Tou vs Gyou — owner call pending (no proposal locked)

Facts: `tou` holds a gated Paul pack (75 moves / 49 clips); `gyou` has no
pack row and also appears under Hwoarang in the INDEX — Gyou's current
depth is unverified. Tou = Fighting Soul, Gyou = Moving Soul.

- **Option A — Tou keeps `pau`** (least rework: gated pack already his),
  Gyou takes an unshared bank. Best-fit candidate: `nsd` Lidia (stance
  karate, constant forward motion — the Moving Soul; frame data MISSING)
  or `leo` if Kai doesn't take it as alternate.
- **Option B — Gyou keeps `pau`**, Tou takes an unshared bank
  (candidate `mar`/`kaz` power kits) and Tou's gated Paul pack is retired
  or re-homed — strictly more work, only if canon says Paul is Gyou's.

Lean, not a lock: Option A, on rework cost alone. Owner decides on canon.

## 4. Competition and conflicts — read before approving

- The 12-bank unshared pool is also the pool for every other no-moveset /
  stub fighter. PR #1994 assigned these banks to 13 draft originals; owner
  reversed that (draft suggestions only, PR #1990) and directed bases to
  existing no-moveset characters best-fit by canon/bio. Approving §1
  therefore spends 4 of 12 banks on Rin/Retsu/Kai/Star ahead of that
  queue — justified only because these four are core souls currently
  *sharing* kits, but it is a priority call for the owner, not a free one.
- PR #1994's secondary shared-donor suggestions touching `knm`/`crz`/
  `mrz`/`elz` must be re-pointed if §1 is approved (a primary bank is no
  longer a shared donor). Those suggestions are recommendations, 0 wired,
  so nothing breaks — they just cannot both stand.
- `fen` is excluded from the pool (Gyoza lock, PR #2005); PR #1994's
  Tieshan-on-`fen` draft suggestion is superseded by that lock.
- Rin-on-`yos` in PR #1999 is superseded by Phantom's canon-primary claim
  if the owner approves this rule; #1999's Truth model work stands either
  way, only the base assignment changes.

## Owner decisions owed

1. Approve / amend the canon-primary rule.
2. Approve / swap the four pairings in §1 (incl. the Rin `knm`-vs-`ita`
   frame-data trade, which also decides Star's alternate).
3. Paul: Tou or Gyou (§3).
4. Priority: these four ahead of the other no-moveset fighters for the
   12-bank pool (§4), or queue order instead.

— Muse Cape (duplicate-split lane)
