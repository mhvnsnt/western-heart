# Western Heart clips hunt 2 — extracted/decrypted VF + DOA animation files

Date: 2026-12-14. Scope: actual already-extracted/decrypted animation files from modding communities for Dural + Jeffry (Virtua Fighter) and Bass + Christie (Dead or Alive). Downloaded only publicly available files without payment. Honest labels throughout: a moveset `.bin` is character move/animation-parameter data, **not** a standalone skeletal animation clip (`.g1a`/`.g2a`/`.mot`/`.farc`).

## Downloaded and staged

| File | Size | What it is | Source | Label |
|---|---:|---|---|---|
| `bass/BASS_UPD04.bin` | 217,220 B | CPU King / Sindorsf4 fan-edited DOA5LR Bass character update file (moveset/move-property data; installed by swapping `BASS_UPD` via lnk_reshuffle). SHA-256 `cbbc8ab15bf49495885f7a0b77528d14cfb49823f56a18b36dac2411bc6f017f`. This is the 2023-03-18 DeviantArt-linked copy; the newer Patreon-linked copy has the same filename/size but Mega transfer failed (see Blocked). | https://www.deviantart.com/sindorsf4/art/Doa5LR-chars-n-moves-customised-818273616 → https://mega.nz/file/DAtXWITa#__zsVy3-rfCrSPcXlArHSev4q5-ME5jXjOCkwBt8K-A | Mod pack / fan-edited extracted character data — NOT a standalone animation clip |
| `christie/CHRISTIE_UPD05.bin` | 268,072 B | CPU King / Sindorsf4 fan-edited DOA5LR Christie character update file (moveset/move-property data; installed by swapping `CHRISTIE_UPD` via lnk_reshuffle). SHA-256 `a87690cdd0da2536b7342f7965a30942bffba6091b13a4283f6bd539a9fe4779`. | https://www.patreon.com/sindor/posts/cpu-kings-ryona-178023821 → https://mega.nz/file/DUdlXQyS#_kUAXQczetcQIL5ZCIkhXgtkwCRcZcmY1D0Q6P72fJI | Mod pack / fan-edited extracted character data — NOT a standalone animation clip |

Also present in the staging folders at final verification (added by a parallel lane during this hunt; contents inspected here, exact source page URL not recorded by that lane — Models Resource per filename):

| File | Size | What it is | Label |
|---|---:|---|---|
| `dural/models-resource_vf5fs_dural.zip` | 5,372,609 B | VF5FS Dural + Stone Dural OBJ/MTL + textures. SHA-256 `8d543f922a73a686a7db3a26381c7b79852c5466264bb2299760336ea590f14e`. | Model only — no animation |
| `bass/models-resource_doa4_bass_biker.zip` | 6,446,489 B | DOA4 Bass (biker) FBX/DAE + textures. SHA-256 `d7a10670bc4a049195ee7de44c254ddf18eeb8f77417ffbe5d663a4f53102fd1`. | Model only — no animation |
| `christie/models-resource_doa4_christie.zip` | 11,189,854 B | DOA4 Christie FBX/DAE + textures. SHA-256 `25e5c2820fdf41180debf005cb4062c5bbfa598d25efb93f1260155cdb0aeb2e`. | Model only — no animation |

No staged file is over 20 MB.

## Per character: actual animation files vs models only

- **Dural — no actual animation file pulled.** No public standalone VF5/VF5FS Dural motion pack (`.farc` `mot_*`, `.mot`, MikuMikuLibrary motion pack) was found. Search results were tools/docs (MikuMikuLibrary supports VF5 motions; motion files live in `rom\rob` as `mot_*.farc` in the game data), full game/arcade dumps, or models already staged in the first hunt. I did not download full game dumps.
- **Jeffry — no actual animation file pulled.** Same VF5 motion situation as Dural. The known crypt-XPS VF1 Pack 1 (Jeffry model) retry is below; it is a model pack, not animation.
- **Bass — moveset data pulled, no standalone clip.** `BASS_UPD04.bin` above. No Bass `.MPM` exists in the Private Paradise/Autolink packs (those movies are for the girls), and no public Bass `.g1a`/`.g2a` pack was found.
- **Christie — moveset data pulled; real `.MPM` animation pack exists but not downloaded.** `CHRISTIE_UPD05.bin` above. The actual animation pack is Nexus “Pole Dance Movies and More” (DOA5LR Autolink Private Paradise `.MPM`/`.tdpack` movie animations, Christie included): https://www.nexusmods.com/deadoralive5/mods/236 — download requires a signed-in Nexus session in a live browser (Google/Gmail sign-in route per boss order). As a generic subagent I cannot operate the live browser or sign in; parent agent needs to run that browser download and stage the zip under `christie/`. These are dance/movie animations, not fight clips. No public mirror found (AyakaMods search: no result).

## Blocked / retry list

- **Mega VF1 Pack 1** `vf1_pack_1.zip`, 116,165,252 B ⚠️ >20 MB — crypt-XPS VF1-style XPS model pack incl. Jeffry (models only, no clips). Source: https://www.deviantart.com/crypt-xps/art/Virtua-Fighter-1---Pack-1-%5BXPS-DL%5D-1314405832 → https://mega.nz/file/7MhCXBrA#cZyi53UGUJ358JJfO5o4OD8qlWLfv7dQFjOPXyHQg2E . Retry 2026-12-14: Mega API metadata OK, transfer HTTP 509 Bandwidth Limit Exceeded. Retry after Mega quota reset.
- **Mega newer Bass copy** https://mega.nz/file/WdlSjDga#Bwr8EUOXZcEaEsoRuEPqbhVVlfmCSTAar5Pf6aJ067Y (`BASS_UPD04.bin`, 217,220 B): first transfer HTTP 509, second attempt remote-disconnected. The 2023 copy above is staged instead; if the newer copy matters, retry after quota reset and compare hash.
- **Nexus Christie `.MPM` pack** (mod 236, above) and DOA 5.5 update mod 666: signed-in browser download required; not attempted here (no live-browser access in this lane).

## Sources hunted this pass

- Local leads: `~/workspace/western-heart-clips/CLIPS_MANIFEST*.md` (CPU King bins, VF1 Pack 1, Nexus 236/666).
- archive.org: “Dead or Alive 5 extracted”, “DOA6 extracted”, “Virtua Fighter 5 extracted”, “VF5FS motion”, site searches — results were full game dumps/ISOs, manuals, videos, frame-data text, and previously staged model packs. No standalone extracted animation pack for any target. Full dumps were not downloaded.
- LoversLab: DOA animation/MPM searches — no public file result; DOA sections are costume mods and downloads generally need an account.
- Xentax/ResHax/VG-Resource: G1M/G1A/G2A importer threads and format research (tools), no DOA6 Bass/Christie animation data pack. XeNTaX forum is defunct/archived.
- GitHub: DOA6 `.g2a` Bass/Christie, VF5 motion `.farc`, MikuMikuLibrary motion packs — tools/viewers/docs only (Project-G1M/fmt_g1m, G1Viewer, MikuMikuLibrary), no extracted target animation data in repos.
- Nexus/DeviantArt/Patreon: CPU King bins pulled above; Nexus MPM pack located, browser sign-in download still owed.

## Bottom line

Actual standalone extracted fight-animation clips for Dural, Jeffry, Bass, and Christie were still not found as public community downloads. What this pass adds over hunt 1: the real DOA5LR Bass + Christie character/moveset `.bin` files downloaded and staged, plus a precise browser-download target for Christie’s `.MPM` movie-animation pack. VF Dural/Jeffry motions and DOA6 Bass/Christie `.g2a` remain only inside full game data / behind extraction from owned files, not as separate public packs found here.

## Boss note (2026-12-14)
Christie BDSM outfit (models-resource_doa4_christie.zip): the outfit/model itself probably will NOT be used in the game. The clothing PIECES may be reused as separate clothing pieces. Treat as a parts source, not a planned outfit.
