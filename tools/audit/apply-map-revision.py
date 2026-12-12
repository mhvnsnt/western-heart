#!/usr/bin/env python3
"""Apply the remaining HEARTMIND-REDUX-MAPPING.md revision edits (rows 21-29,
tally, Counts, legend, S6, row notes, open questions, Sources) from the
revision agent's report (2026-11-08 ~12:44). Rows 16-20 + revision note +
status line already landed in the file. Every replacement asserts exactly
one match; the file is written ONLY if all assertions pass.
"""
import re
import sys

PATH = "/home/hatch/workspace/western-heart-audit/HEARTMIND-REDUX-MAPPING.md"

NEW_ROWS = {
    21: "| 21 | **Kunimitsu** (CID 102) | **POND** (`pond`) | Style `Ninjutsu / Still Water`, base `Raven` (`roster-full.js` L251). POND is the roster's only female ninja and the only Ninjutsu-styled fighter; Kunimitsu is a female ninja (sword, teleportation). Author note: Kunimitsu's rig \"still has weight-painting rough spots\" (`TEKKEN-TEARDOWN-SPEC.md` L446) — our model replaces it anyway. | Kunimitsu's Redux slot (CID 102) | Pond has 1 attire (base model only — not in `ATTIRE_VARIANTS`). 2nd/3rd attires do not exist yet for her. | **No CANON.md section for Pond** — no WH canon layer recorded. (Roster identity: Raven's WH replacement, swamp boundary watcher, found Dorowani as an egg.) | **UNMEASURED** — no CANON.md section, no personal HeartMind story (generic frame). A bio/backstory would settle it. | PROPOSED |",
    22: "| 22 | **Cammy** (CID 31) | **MICHIKO** (`michiko`) | Style `Savate` — a kicking art (`roster-full.js` L150); `CANON.md` §6 MICHIKO (L707): \"Katarina Alves' savate — the Brazilian kickboxer's confident, powerful legs, all leverage and swagger\". Cammy's game is kicks (Spiral Arrow, Cannon Spike); Michiko's whole kit is the kickboxer's legs. The v1 closest options were SILVERTONGUE (Acrobatic Elegance) / MICHIKO — Michiko is the pick because Cammy's game is kicking, not acrobatics. Author note: \"Cammy's throws can slide at the start\" (`TEKKEN-TEARDOWN-SPEC.md` L446). | Cammy's Redux slot (CID 31) | Michiko's 3 attires: 1 Bone Goddess (Tripo), 2 Biker Chick (Tripo), 3 Classic. `attires.js`. | `CANON.md` §6 MICHIKO (L707) — the outlaw soul, Fire element, \"Thrones are just chairs with better marketing.\" No transformations recorded. | CANON.md §6 backstory beats (the wanderer who refuses the ladder). No personal HeartMind story yet — generic frame. | PROPOSED |",
    23: "| 23 | **Leon** (CID 0, stock slot) | **SCIMITAR** (`scimitar`) | Style `Military`, base `Shaheen` (`roster-full.js`); `CANON.md` §6 SCIMITAR (L614): \"Shaheen's military precision — the disciplined soldier's body, the desert warrior's economy\". Leon is a special agent / soldier; Scimitar is the roster's military fighter. Note: Leon's Redux files are the most incomplete of the 29 — model 34.5% coverage, package 42.3% (`URMOD-EXTRACTION.md` §3). | Leon's Redux slot (CID 0) | Scimitar has 1 attire (base model only — not in `ATTIRE_VARIANTS`). 2nd/3rd attires do not exist yet for him. | `CANON.md` §6 SCIMITAR (L614) — the Trader's vizier, born in the Phantom Marketplace; Metal element. No transformations recorded. | CANON.md §6 backstory beats. No personal HeartMind story yet — generic frame. | PROPOSED |",
    24: "| 24 | **CJ / Carl Johnson** (CID 97, stock slot) | **KOBRA** (`bf-kobra`) | Role `Street Fighter / Chaos Agent`; fightingStyle \"Street Fighter / Chaos. Dirty tactics, unpredictable combos, and raw aggression.\" (`bannonRoster.ts` L464-475); T3 bank `bryan` (brawler) (`donor-map.json`: tekken_base `bryan`, donor `ur-char043`). CJ is a Grove Street gangster whose game is street fighting; Kobra is the roster's street fighter — the label matches the game directly. **Change from v1:** the v1 closest options were BUFFALO BILL (Street Brawler) / TYNESHIA (Street Queen) — Kobra is the pick because his style is named \"Street Fighter\" and his game is dirty street aggression, where Buffalo Bill is a power brawler and Tyneshia is a technical brawler. | CJ's Redux slot (CID 97) | Kobra has 1 attire (base model only — BF, not in `ATTIRE_VARIANTS`). 2nd/3rd attires do not exist yet for him. | BF canon: street-hardened chaos agent, payback `Kobra Kai` (`bannonRoster.ts` L464-475). **No CANON.md section for Kobra** — no WH canon layer recorded. | **UNMEASURED** — no CANON.md section, no personal HeartMind story (generic frame from roster/BF identity). A bio/backstory would settle it. | PROPOSED |",
    25: "| 25 | **Kiryu** (CID 46) | **BANNON** (`bf-bannon`) | Role `Protagonist / Power Wrestler`; fightingStyle \"Power Wrestling / Technical Hybrid. Explosive grapples, heavy strikes, and high-impact throws.\" (`bannonRoster.ts` L98-109); personality \"Quiet, intensely focused on philosophy and numerology... Hates pretense.\" T3 bank `king` — the grappler's bank (`roster-full.js`, bf-bannon comment; `donor-map.json`: tekken_base `king`, donor `ur-char042`). `CANON.md` §9 BANNON (L1421): \"the physical nucleus and absolute force of the Bannon Engine — raw physics, unmatched grit. A redeemed anti-hero who shed control and found true loyalty\"; \"Force is honest. Control is the lie.\" Kiryu is Yakuza's quiet, honorable protagonist, a street brawler with wrestling throws — the protagonist + honor + power-wrestling match. **Change from v1:** the v1 closest was BUFFALO BILL (Street Brawler) — Bannon is the pick because Kiryu's fit is protagonist + honor + power wrestling, not just street brawling. Note: Kiryu's model + package are the only 2 of the 8 exactly-extracted files that are a matched pair (exact bytes on disk, `URMOD-EXTRACTION.md` §3). | Kiryu's Redux slot (CID 46) | Bannon has 1 attire (base model only — BF, not in `ATTIRE_VARIANTS`). 2nd/3rd attires do not exist yet for him. | `CANON.md` §9 BANNON (L1421) — The Engine Soul; Ashlane canon, payback `Beast Mode`; Element Earth. No transformations recorded. | CANON.md §9 backstory beats (the redeemed anti-hero; the trial recognized him, it did not recruit him). No personal HeartMind story yet — generic frame. | PROPOSED |",
    26: "| 26 | **Snake** (CID 96) | **SLICE** (`slice`) | Style `Commando Sambo`, base `Dragunov` (`roster-full.js`); `CANON.md` SLICE (L1264), owner's words verbatim: \"Dragonuv is SLICE, a maniacal secret agent who slices up his enemies with his blade like chops and strikes, usually wearing a skull mask to hide his identity and scars\". Snake is a special-forces secret agent; Slice is the roster's secret-agent commando. Author note: \"Snake's up SPA now does damage\" (`TEKKEN-TEARDOWN-SPEC.md` L446) — his Redux kit has a damaging up SPA. | Snake's Redux slot (CID 96) | Slice's 2 attires: 1 Skull Mask (owner Tripo), 2 Beret. `attires.js`. | `CANON.md` SLICE (L1264) — backstory, soul assignment, and trial role still open (owner's material to come). No transformations recorded. | **UNMEASURED** beyond the naming/concept — CANON.md says backstory still open. Generic frame. | PROPOSED |",
    27: "| 27 | **Renamon** (CID 100) | **DOROWANI** (`dorowani`) | Base `Gon`, style `Beast Brawler`, archetype Rushdown (`roster-full.js`); Dorowani is a mud-croc kappa-yokai — a yokai beast like Renamon's fox-spirit nature — small, fast, goofy, fire breath; Gon's T3 kit is a quick agile dino. Renamon is a lithe fox Digimon — agile, ninja-like kicks; the yokai-beast + small/fast + agile axes carry the fit. **Change from v1:** the v1 closest was MENAJERII (Beast Instinct / Spirit-Walk) — weak, beast style only. Dorowani is the pick because he's a yokai beast (kappa) with a quick agile dino's kit, where Menajerii is a big power grappler. Author note: Renamon's model has the largest single gap of any guest model (485,376 B missing, `URMOD-EXTRACTION-FOLLOWON.md`) — our model replaces it anyway. **\"Gusher\" note — see row note below.** | Renamon's Redux slot (CID 100) | Dorowani has 1 attire (base model only — not in `ATTIRE_VARIANTS`). 2nd/3rd attires do not exist yet for him. | **No CANON.md section for Dorowani** — no WH canon layer recorded. (Roster identity: Gon's WH replacement, mud-croc kappa-yokai, found by Pond as an egg.) | **UNMEASURED** — no CANON.md section, no personal HeartMind story (generic frame). A bio/backstory would settle it. | PROPOSED |",
    28: "| 28 | **Vergence** (CID 99) | **DXMMII** (`dxmmii-patchwork`) | Base `Mokujin`, style `Mimicry`, archetype Trickster (`roster-full.js`); `CANON.md` §7 DXMMII (L1059): \"Mokujin was a wooden dummy that learned to fight by copying everyone it faced — no style of its own, every style at once. DXMMII is what happened when the dummy kept the copies and started *mixing* them.\" Vergence has no recorded style, no home game, nothing on file — the guest with no defined style goes to the fighter whose style IS having no style of his own. Package has an embedded model VMD (50 nodes, `URMOD-EXTRACTION.md` §3). | Vergence's Redux slot (CID 99) | DXMMII's 3 slots: 1 Tripo Default, 2 Patchwork DJ, 3 Blockhead. `attires.js`. | `CANON.md` §7 DXMMII (L1059) — the remix, DJ, patchwork body; \"Chaos with a tempo.\" No transformations recorded. | CANON.md §7 backstory beats. No personal HeartMind story yet — generic frame. | PROPOSED |",
    29: "| 29 | **Ricardo** (CID 105) | **NO CLEAN FIT — Jay's call** | Redux original — no style, no home game, no bio on file anywhere checked (extraction docs, `TEKKEN-TEARDOWN-SPEC.md` L213-214, `INVENTORY.md`, portraits list) — only that he gets his own select slot + Fighter Files page and his idles were fixed to be grounded. There is no defensible basis to attach him to any of the 85 fighters, so the row stays open rather than forcing a match. Closest: BRUNO (Matador — Spanish name-region + Brawler style; weak, name-region only) / PABLO (BF; Spanish name + Mythic Powerhouse / Bull of the Ring; weak, name only). | None until Jay picks. | None until Jay picks. | None until Jay picks. | **UNMEASURED** — no fighter assigned yet. | NO CLEAN FIT |",
}

NEW_TALLY = "**Tally: 4 CONFIRMED + 24 PROPOSED (10 source matches + 1 source-adjacent (Armor Queen) + 2 donor-data + 11 newly resolved) + 1 NO CLEAN FIT (Ricardo) = 29 guests.**"

NEW_NAMED = "**Fighters named in this map: 27** (26 take a guest as a fighter + DEMONIO takes Jin's AND Devil Jin's Redux data as donor data)."
NEW_NAMED_LIST = """**27 fighters named in this map** (26 take a guest as a fighter + DEMONIO takes Jin's AND Devil Jin's Redux data as donor data):

`pantera`, `baek-master-white` (KEVIN), `burger`, `bf-stick-up` (STICK-UP), `kinpo`, `skull`, `star`, `tobi`, `samura1`, `awapop`, `zui`, `phantom`, `diablo`, `purplerain`, `yukihyo`, `demonio` (Jin + Devil Jin donor recipient), `dio`, `buffalo-bill`, `bf-tyneshia` (TYNESHIA), `pond`, `michiko`, `scimitar`, `bf-kobra` (KOBRA), `bf-bannon` (BANNON), `slice`, `dorowani`, `dxmmii-patchwork` (DXMMII)."""

NEW_WH_OTHERS = "- WH others (28): `sakura`, `waterfall`, `kingtyrant`, `nightwolf`, `cyborgx`, `torch`, `bruno`, `negativo`, `thor`, `docfrank`, `mariposa-monarch`, `charger`, `chatur`, `ryusan`, `megami`, `menajerii`, `kronos`, `deathfang`, `ryuji`, `ryuji-rock` (CORNERSTONE), `koreshi`, `rave`, `vainabel`, `cainelias`, `chordz`, `gashadokuro`, `aotsuki`, `silvertongue`"

NEW_BF = "- Brutal Fist (22): `bf-aaron-ruben`, `bf-brutus`, `bf-cipher`, `bf-cody`, `bf-echo`, `bf-edwin-kennedy`, `bf-el-toro-de-oro`, `bf-finxsse`, `bf-hall-nighter`, `bf-hollow`, `bf-jager`, `bf-maime`, `bf-master-sensei`, `bf-onyx`, `bf-pablo`, `bf-stan-combs`, `bf-static`, `bf-tarzanian-devil`, `bf-titan`, `bf-triple-xxx`, `bf-viper`, `bf-wreck-patterson`"

NEW_DONOR_NOTE = """### Rows 16 + 17 — the donor rows (canon law)

Devil Jin + Jin are **donor data only, NEVER characters** (Canon Laws 1 + 2, in the repo via merged PR #1648). Their Redux movesets never get a select slot, a model, or a portrait in our game. **Jay's order 2026-11-08 ~12:43: BOTH feed DEMONIO's brawler kit** — Devil Jin's Redux moveset + Jin's Redux moveset both land in DEMONIO's kit as donor data, because DEMONIO is the fighter built on Jin's data and carries the Devil-Jin-type transformation himself (DEVIL ASCENSION → `demonio-winged`, `roster-full.js` L64-88). The shared Surge Form transform STAYS shared — it is built from the DW `gym_ikdv_*` kit (`DEVIL-WITHIN-DATA.md` §1), separate data from Devil Jin's Redux moveset. If Jay wants either guest's data to feed a different fighter's kit instead, that is his call — the rows move, the law doesn't.

### Row 27 — "Gusher" (Jay's suggestion for Renamon)

Jay: "Gusher or whatever that nigga name is the fucking Godzilla one can probably be like the Digimon one." **No fighter named "Gusher" exists anywhere in the files checked** — zero hits for `Gusher` in `CANON.md`, `roster-full.js`, `heartmind.js` (verified 2026-11-08 ~12:44), zero hits workspace-wide across all `*.md` / `*.json` / `*.js` / `*.ts` under `~/workspace/` (grep completed 2026-11-08), and zero hits for `godzilla` / `kaiju` in the audit, brutal-fist, and urban-reign-redux dirs. The fighter Jay most likely means is **GASHADOKURO** (`gashadokuro`): "a giant skeleton monster" (`roster-full.js`) — the roster's giant monster, and "Gasha-" is the closest sound match to "Gusher". **Evaluated for Renamon: poor fit** — a giant Power grappler (Beast Grappler, Kuma's T3 bank) vs a lithe fox ninja; the beast axis is the only match, body and style both wrong. The Godzilla-like fighter that actually fits Renamon is **DOROWANI** (Gon — a literal dinosaur; small, fast, yokai beast). If Jay meant Gashadokuro, say so and the row moves to him as Jay-decided (CONFIRMED), not as a style match."""

NEW_Q1 = "1. **Ricardo — the one row left with no clean fit** — no style, no home game, no bio on file; closest BRUNO / PABLO (weak, name only). Jay picks a fighter for him, or leaves him unassigned."
NEW_Q5 = "5. **Jin's donor data — RESOLVED by Jay 2026-11-08 ~12:43** — BOTH Jin and Devil Jin feed DEMONIO's brawler kit (rows 16–17)."
NEW_Q8 = "8. **\"Gusher\" — did Jay mean GASHADOKURO for Renamon?** — no fighter named Gusher exists in any file checked; Gashadokuro is the identified giant monster. If Jay meant him, row 27 moves to Gashadokuro as Jay-decided."

NEW_SOURCES_APPEND = """
- `bannonRoster.ts`: KOBRA L464-475, BANNON L98-109, TYNESHIA L631-642.
- `CANON.md`: add DIO L803, MICHIKO L707, SCIMITAR L614, DXMMII L1059, BANNON L1421, SLICE L1264 to the sections list."""


def sub1(text, pattern, repl, label, flags=0):
    new, n = re.subn(pattern, lambda m: repl, text, count=1, flags=flags)
    assert n == 1, f"{label}: expected 1 match, got {n}"
    return new


def main():
    with open(PATH, encoding="utf-8") as f:
        text = f.read()

    # Rows 21-29: replace the whole line by row number.
    for num, row in NEW_ROWS.items():
        text = sub1(text, rf"^\| {num} \|.*$", row, f"row {num}", flags=re.M)

    # Tally + Counts + legend.
    text = sub1(text, r"^\*\*Tally:.*$", NEW_TALLY, "tally", flags=re.M)
    text = sub1(
        text,
        r"^- \*\*Fighters named in this map: 16\*\*.*$",
        "- " + NEW_NAMED,
        "counts-named",
        flags=re.M,
    )
    text = sub1(
        text,
        r"\*\*Fighters that take no guest: 69\.\*\*",
        "**Fighters that take no guest: 58.**",
        "counts-unnamed",
    )
    text = sub1(
        text,
        r"never a forced match \(12 rows\)\.",
        "never a forced match (1 row).",
        "legend",
    )

    # S6: named list paragraph, WH others, BF, count check.
    text = sub1(
        text,
        r"\*\*16 fighters named in this map\*\*.*?\(no fighter\)\.",
        NEW_NAMED_LIST,
        "s6-named",
        flags=re.S,
    )
    text = sub1(text, r"^- WH others \(36\):.*$", NEW_WH_OTHERS, "s6-wh", flags=re.M)
    text = sub1(text, r"^- Brutal Fist \(25\):.*$", NEW_BF, "s6-bf", flags=re.M)
    text = sub1(
        text,
        r"Count check: 16 named \+ 69 unnamed \(8 \+ 36 \+ 25\) = 85\.",
        "Count check: 27 named + 58 unnamed (8 + 28 + 22) = 85.",
        "count-check",
    )

    # Row notes: replace the donor note, then append the Gusher note inside it.
    text = sub1(
        text,
        r"### Rows 16 \+ 17 — the donor rows \(canon law\).*?the row moves, the law doesn't\.",
        NEW_DONOR_NOTE,
        "donor-note",
        flags=re.S,
    )

    # Open questions: Q1, Q5, append Q8 after Q7.
    text = sub1(
        text,
        r"^1\. \*\*The 12 NO CLEAN FIT rows\*\*.*$",
        NEW_Q1,
        "q1",
        flags=re.M,
    )
    text = sub1(
        text,
        r"^5\. \*\*Jin's donor data\*\*.*$",
        NEW_Q5,
        "q5",
        flags=re.M,
    )
    text = sub1(
        text,
        r"(7\. \*\*The 6 UR arena names \+ \"The Devil That Stays\.\.\.\" chapter \+ BF fighter colors \+ ZEN bank \+ TOU fallback \+ true throw range\*\* — still owed from `HEARTMIND-JAY-CALLS\.md` \(asked in one go when the build lane reaches them\)\.)",
        r"\1" + "\n" + NEW_Q8,
        "q8",
    )

    # Sources: append the two lines after the AGENTS.md sources line.
    text = sub1(
        text,
        r"(- `~/workspace/devil-within-decode/repo/AGENTS\.md` — work-order law \(Burger A-pose example\)\.)",
        r"\1" + NEW_SOURCES_APPEND,
        "sources",
    )

    # Final verification before writing.
    assert NEW_TALLY in text, "tally line missing after edit"
    assert "Count check: 27 named + 58 unnamed (8 + 28 + 22) = 85." in text
    for num in range(21, 29):
        line = [ln for ln in text.splitlines() if ln.startswith(f"| {num} |")]
        assert len(line) == 1, f"row {num}: expected 1 line, got {len(line)}"
        assert line[0].rstrip().endswith("| PROPOSED |"), f"row {num} not PROPOSED"
    row29 = [ln for ln in text.splitlines() if ln.startswith("| 29 |")]
    assert len(row29) == 1 and "NO CLEAN FIT" in row29[0]
    assert "GASHADOKURO" in text and "wh-quota" not in text
    n_noclean = text.count("NO CLEAN FIT")
    print(f"NO CLEAN FIT occurrences: {n_noclean} (expected 4: legend 1 + row 29 x2 + Q1 1)")
    print(f"PROPOSED rows 21-28: OK; row 29 NO CLEAN FIT: OK")

    with open(PATH, "w", encoding="utf-8") as f:
        f.write(text)
    print("APPLIED OK")


if __name__ == "__main__":
    main()
