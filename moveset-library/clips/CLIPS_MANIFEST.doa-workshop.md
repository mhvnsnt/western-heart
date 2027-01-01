# CLIPS MANIFEST — DOA modding + SFM/GMod Workshop lane
Date: 2026-12-14. Characters: Dural, Jeffry McWild (Virtua Fighter); Bass Armstrong, Christie (Dead or Alive).
Lane: (1) DOA5LR/DOA6 modding — Nexus Mods, LoversLab DOA, Autolink/.MPM motion mods; (2) SFM/GMod Steam Workshop models with animation sequences.

## Honest headline
**Zero extracted game animation clips and zero fan-made animation clips were downloadable in this lane.**
What was actually pulled: 2 GMod ragdoll model packs (Christie, Bass) whose .mdl files contain only a single
`ragdoll` sequence each (verified by parsing the .gma contents and .mdl headers — numlocalseq=1, only
`@ragdoll`/`ragdoll` sequence strings). These are **models with rigs, NOT animation clips**. No file over 35 MB
in this lane's downloads. Total pulled: 26,928,595 bytes (25.7 MiB), 2 files.

Note: other lanes are writing into the same `christie/` folder concurrently (e.g. a 76 MB pose-collection .rar
appeared during this run) — those files are NOT from this lane and are not listed/counted here.

## Files downloaded

| Character | File | What it is (honest label) | Format | Size (bytes) | Source |
|---|---|---|---|---|---|
| Christie | `christie/DOA5_Christie_GMod_870161699.gma` | **Model with rig (ragdoll), NOT a clip.** DOA5 Christie suit+dress (+ a Tina c1 model bundled), original SFMLab models by Urbanator, collision added by uploader. 254 files inside; 3 Christie .mdl (c1/c2/c3) + 1 Tina .mdl, each with 1 ragdoll sequence only, no idle/walk/fight sequences. Face/finger posing, bodygroups, no hair bones (author's notes). | GMod addon (.gma, LZMA; inside: .mdl/.vvd/.vtx/.phy + .vtf/.vmt) | 22,930,803 | https://steamcommunity.com/sharedfiles/filedetails/?id=870161699 (CDN file_url via Steam ISteamRemoteStorage API) |
| Bass Armstrong | `bass/DOA5_Bass_Armstrong_GMod_1132333617.gma` | **Model with rig (ragdoll), NOT a clip.** DOA5 Bass ported from XNALara by Fruitcake; face/finger/eye posing, Ragdoll Mover. 48 files inside; bass_doa5.mdl with 1 ragdoll sequence only (+ separate glasses .mdl with idle). No fight/idle/walk sequences. | GMod addon (.gma, LZMA; inside: .mdl/.vvd/.vtx/.phy + .vtf/.vmt) | 3,997,792 | https://steamcommunity.com/sharedfiles/filedetails/?id=1132333617 (CDN file_url via Steam API) |

SHA-256: Christie gma `09ddf525d8f61b184638288b61085c7f95f57375357f2f72eceeaf283c4454f`;
Bass gma `d7fcbd467397628c3e960d25295707460f0e3748acd4f7128a2a57cf6f8dd134`.

## Per character

### Dural — NOTHING in this lane
- Steam Workshop browse (apps 1840 SFM + 4000 GMod) for "Dural": **zero results in both**.
- Web search SFM/GMod Dural: no model/animation item. VF characters who DO exist on SFM Workshop: Akira Yuki
  (868560049), Jacky Bryant (778872307), Vanessa Lewis (3835919716); GMod: VF2 Akira/Lion/Jacky, Vanessa PM.
  Dural is not among them.
- Only Dural Workshop presence is Fire Pro Wrestling World (app 564230) fan edits in the "Virtua Fighter"
  collection https://steamcommunity.com/workshop/filedetails/?id=1140063676 — 2D wrestling-game moveset/logic
  data, no 3D model or animation clip, and no public file_url. Not downloaded (outside SFM/GMod lane, no clip).
- DOA5LR/DOA6 modding lane does not contain Dural (not a DOA character; VF guests in DOA5 are Akira/Sarah/Pai/Jacky).

### Jeffry McWild — NOTHING in this lane
- Steam Workshop browse SFM/GMod for "Jeffry McWild": no Jeffry item (results were unrelated; verified titles
  via Steam API). Web search likewise found no SFM/GMod model.
- Only Workshop item: Fire Pro Wrestling World "Jeffry McWild" https://steamcommunity.com/sharedfiles/filedetails/?id=1265272781
  (app 564230, 17,048 bytes, moveset+logic+1 attire based on VF5) — no public file_url, not a 3D animation clip,
  outside lane. Not downloaded.
- Not a DOA character, so nothing in DOA5LR/DOA6 modding.

### Bass Armstrong — 1 ragdoll model pack, no clips
- Downloaded GMod pack above (3,997,792 B).
- SFM Workshop (1840) "Bass Armstrong": no Bass model (hits were Tina's Armstrong Cabriolet car, Senator
  Armstrong, Mega Man Bass, etc. — titles verified via API).
- DOA5LR modding: CPU King's public Patreon post lists a modified-character file `BASS_UPD04.bin` (217,220 B,
  Mega https://mega.nz/file/WdlSjDga#Bwr8EUOXZcEaEsoRuEPqbhVVlfmCSTAar5Pf6aJ067Y) — this is **fan-edited
  moveset/animation-flag data (.bin for lnk_reshuffle), NOT an animation clip**. Download attempted 3× via Mega
  API; metadata/name/size confirmed but file transfer blocked by Mega HTTP 509 Bandwidth Limit Exceeded (shared
  IP quota). NOT downloaded. Retry later / from another IP.
- Nexus DOA5/DOA6: Bass items found are costumes only; no Bass animation/.MPM mod. Bass has no Private
  Paradise movie (movies are for the girls), so no .MPM exists for him in Autolink packs.

### Christie — 1 ragdoll model pack, no clips; real .MPM pack exists but account-walled
- Downloaded GMod pack above (22,930,803 B).
- SFM Workshop (1840): no Christie model (DOA5 SFM models found: Sarah Bryant 1723775983, Nyotengu 2434612992,
  Brad Wong 3550816255). GMod "Christie Tekken" (250328902) is Tekken's Christie, not DOA — skipped.
- **Pole Dance Movies and More** (Nexus DOA5 mod 236, https://www.nexusmods.com/deadoralive5/mods/236) is the
  real Autolink .MPM animation pack: fan-assembled Private Paradise movie animations (chair/pole/shower dances,
  F9/F10 hotkeys, per-girl .MPM + .tdpack + .ini; Christie included as one of the girls; requires Private
  Paradise DLC). **Could not download: Nexus returns 403 to curl and downloads require a Nexus account/login;
  Nexus API returns 401 without an API key.** Same wall for DOA5.5 Mod Pack (Nexus 666, includes Pole Dance
  update) and DOA6 "new challenger mod for christie … custom moves" (Nexus deadoralive6/189). These need a
  signed-in Nexus session (browser lane) — flagged, not pulled.
- CPU King `CHRISTIE_UPD05.bin` (268,072 B, Mega https://mega.nz/file/DUdlXQyS#_kUAXQczetcQIL5ZCIkhXgtkwCRcZcmY1D0Q6P72fJI)
  — same as Bass: fan-edited moveset data, not a clip; Mega 509 blocked transfer. NOT downloaded.
- CascadeHush's Gravure-Studio-derived .MPM megamod: described on DeviantArt/Patreon, download link only via
  Patreon about page; no direct public file link found in search. Not pulled.
- LoversLab: site search returned no DOA5 animation results; direct site fetch hit Cloudflare "Just a moment"
  403. Known LoversLab DOA5LR topic (66650, via CascadeHush credits) is clothing mods, not animations.
- DOA6 Nexus animation mods found are Hitomi-only (classic select pose / DOA4 idle stance replacer, mod 1);
  no Christie/Bass DOA6 animation mod found.

## Sources checked
Web search (DOA5LR Autolink/.MPM, Nexus DOA5/DOA6, LoversLab, SFM/GMod per character); Steam Workshop browse
apps 1840+4000 for Dural / Jeffry McWild / Bass Armstrong / Christie / Virtua Fighter with title verification
via ISteamRemoteStorage/GetPublishedFileDetails; Nexus mod pages 236/666/189 + API (403/401); LoversLab
search + direct fetch (Cloudflare 403); CPU King Patreon public Mega links (metadata OK, transfer 509);
CascadeHush DeviantArt posts; ayakamods/GameBanana searches (no .MPM mirror found).

## What's missing / next routes
1. Christie .MPM dance animations: Nexus 236 (and 666) via a signed-in Nexus account in the browser — the only
   real animation-clip source found in this lane. Label if pulled: fan-assembled movie animations (Gravure/
   Private Paradise-derived .MPM), not extracted fight clips.
2. Bass/Christie CPU King .bin moveset data: retry Mega when IP quota resets (links + exact names/sizes above).
3. Dural & Jeffry: nothing exists in DOA modding or SFM/GMod Workshop — clips for them must come from another
   lane (e.g. VF game extraction / MMD / XPS), not this one.
4. No extracted DOA fight animation clips (strikes/throws/idles) are publicly distributed in this lane at all;
   DOA5LR/DOA6 modding distributes costumes, movie .MPM swaps, and moveset .bin edits — not raw fight clips.
