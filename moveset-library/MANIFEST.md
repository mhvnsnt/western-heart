# MANIFEST — western-heart-moves staging (2026-12-14)

Staged for upload into mhvnsnt/western-heart for Claude Duet.
Community/official published data only. No pirated dumps/ROMs, no binaries.

| File | Source URL | Contents | Status |
|---|---|---|---|
| ASSIGNMENTS.md | boss order 2026-12-14 | Dural→Vain Abel/Bannon/Star, Jeffry→Burger, Christie, Bob (in repo), Bass | complete |
| dural/vf-dural.json | https://virtua-fighter.com/revo/en/character/skill/skill20_02.html | 189 entries: Rapid+Massive modes, name/buttons/level/damage/startup/active/recovery/total/guard/hit/CH | PARTIAL — directional prefixes are icons on source, absent from text; input = buttons+context. Rising attacks grouped (24 source rows → 3 summary rows). No animation clips found. |
| jeffry/vf-jeffry.json | https://virtua-fighter.com/revo/en/character/skill/skill05.html | 115 entries incl. Threat Stance, throws, down/rising | PARTIAL — same directional-icon limit; rising/air-throw variants grouped. Cross-checked vs https://virtuafighter.com/commands/list?ver=5us&chara=jeffry&view=flat and https://vfmania.com/en/moves/jeffry-mcwild |
| bass/doa-bass.json | https://deadoralive.fandom.com/wiki/Bass/Dead_or_Alive_5_command_list + https://www.freestepdodge.com/threads/ayane-dead-or-alive-6-match-ups-thread.8105/ | 110 named moves with numpad inputs (strikes/throws/holds/down/taunts) + DOA6 supplement: 11 key moves with startup/damage/level/advantage | PARTIAL — source damage/height columns blank; no complete public DOA frame table found. DOA4 official frame data exists on archive.org (OCR, inputs as icons): https://archive.org/stream/dead_or_alive_4_frame_data/dead_or_alive_4_frame_data/English/4.1/doa4_al-bass-e_on_djvu.txt |
| christie/doa-christie.json | https://deadoralive.fandom.com/wiki/Christie/Dead_or_Alive_5_command_list | 132 named moves with numpad inputs incl. Jakeiho stance set, throws, holds | PARTIAL — damage/frames/levels blank in source; no complete public frame table found. |
| hit-reactions/HIT_REACTIONS.md | see file (VFDC, pkg.wikidot, FSD, DOA wiki, Team Ninja patch PDFs, GameFAQs, Polygon) | VF/DOA/Tekken defender reaction types, stagger/crumple/critical-stun rules, stated frame values | PARTIAL — rules/types only; no decoded reaction animation clips exist publicly. |
| hit-reactions/TOOLS.md | velocityra list, RGG modding wiki, Nexus, DeviantArt | VF5 (PyFArc/objset/txp/farc/Ryu Mod Manager) + DOA5 (Autolink/.MPM/TMC tools) tool inventory | names+sources only, nothing downloaded |
| build_vf.py, build_doa.py | — | transcription/build scripts that generated the JSON (provenance, re-runnable) | complete |

## Tried and not found
- virtuafighter.com (VFDC) Dural command list: Jeffry list exists (used as
  cross-check); Dural is REVO-era, official Sega table used instead.
- freestepdodge.com frame-data wiki: index page exists
  (https://www.freestepdodge.com/wiki/frame-data/) but per-character tables
  (Bass/Christie) did not surface in search; DOA6 data taken from FSD thread.
- GitHub decoded VF/DOA move/animation datasets: none found; only tools.
- Animation clips for any target: none publicly downloadable.
- Bob: skipped per orders (already in repo).
