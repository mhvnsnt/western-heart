# CLIPS MANIFEST — Tekken-mods + GitHub lane (Dural / Jeffry McWild / Bass Armstrong / Christie)
Date: 2026-12-14

## HEADLINE — PARTIAL / NO CLIPS IN THIS LANE
**Zero actual animation clips were found or downloaded for any of the four characters in this lane.**
No extracted VF/DOA animation data, no fan-made animation clips, and no VF/DOA moveset mods exist
on TekkenMods or GitHub for Dural, Jeffry McWild, Bass Armstrong, or Christie (DOA).
What was pulled: (a) 3 DOA-Christie *costume/model-swap* mods from TekkenMods (host Tekken
character's animations, NOT Christie's), and (b) GitHub *converter/extractor tools* that can
read VF5/DOA animation formats **only from the user's own game files** — none ship sample
animation data. Nothing below is labeled as a clip, because none of it is one.

Other lanes' files already in these folders (GMod .gma, pose-collection .rar, DOA5U .7z)
are NOT part of this manifest.

## Files staged by this lane

### Dural (Virtua Fighter) — NO clips, NO Tekken mod exists
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| dural/blueskythlikesclouds_MikuMikuLibrary.zip | Format library/editor for Project DIVA engine games; wiki states VF5 (same engine) models + motions supported | GitHub repo zip (C# source) | https://github.com/blueskythlikesclouds/MikuMikuLibrary | 453,303 B | Converter tool, NO sample data — needs own VF5 files |
| dural/mosamadeeb_PyFArc.zip | Unpack/repack VF5 FArc archives | GitHub repo zip (Python) | https://github.com/mosamadeeb/PyFArc | 4,456 B | Archive tool, no animation data |
| dural/coreynguyen_bpy_virtuafighter5.zip | Blender import plugin for VF5 models (code comment: "No animation") | GitHub repo zip (Python) | https://github.com/coreynguyen/bpy_virtuafighter5 | 25,955 B | Model importer only, NO animation support |
| dural/h-kidd_noesis-project-diva.zip | Noesis plugin; VF5 models/textures supported, animations only for Project Diva / Miracle Girls Festival per its README | GitHub repo zip (Python) | https://github.com/h-kidd/noesis-project-diva | 64,198 B | Model converter; VF5 animation NOT supported |

### Jeffry McWild (Virtua Fighter) — NO clips, NO Tekken mod exists
Same 4 tool zips as Dural, staged in jeffry/ (identical files/sizes/sources):
blueskythlikesclouds_MikuMikuLibrary.zip (453,303 B), mosamadeeb_PyFArc.zip (4,456 B),
coreynguyen_bpy_virtuafighter5.zip (25,955 B), h-kidd_noesis-project-diva.zip (64,198 B).
All converter tools, no sample data, no clips.

### Bass Armstrong (Dead or Alive) — NO clips, NO Tekken mod exists
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| bass/Joschuka_Project-G1M.zip | Noesis plugin (C++ source) for Koei Tecmo G1M models + G1A/G2A skeletal animations — DOA6 uses G2A; Bass is in DOA6 | GitHub repo zip | https://github.com/Joschuka/Project-G1M | 72,378 B | Animation converter, NO sample data — needs own DOA6 files |
| bass/Joschuka_fmt_g1m.zip | Older Python Noesis script, same G1M/G1A/G2A support incl. DOA6 | GitHub repo zip | https://github.com/Joschuka/fmt_g1m | 34,354 B | Animation converter, NO sample data |
| bass/eArmada8_gust_stuff.zip | G1M mesh tools + g1a_export_animation.py (G1A → glTF .glb); bulk of size is tutorial images | GitHub repo zip | https://github.com/eArmada8/gust_stuff | 35,929,605 B | Animation converter, NO DOA sample data. **⚠ OVER 35 MB — flagged, not split** |
| bass/Raq1_DOA5-Model-Tool.zip | Blender addon import/export DOA5LR character models (TMC) | GitHub repo zip | https://github.com/Raq1/DOA5-Model-Tool | 198,660 B | Model tool only, no animation |
| bass/VincentNLOBJ_chrtool.zip | Extract/build DOA2 (Dreamcast) character/level .CHR+.bin; models NaomiLib .bin, textures .PVR. Bass is in DOA2 | GitHub repo zip | https://github.com/VincentNLOBJ/chrtool | 5,168 B | Model/texture extractor, no animation stated |
| bass/eterniti_redelbe.zip | DOA6 mod loader (Layer2, avoids repacking .rdb) | GitHub repo zip | https://github.com/eterniti/redelbe | 67,604 B | Mod loader, not an animation tool |

### Christie (Dead or Alive) — NO clips; 3 costume/model swaps only
| File | What it is | Format | Source | Size | Honest label |
|---|---|---|---|---|---|
| christie/Anna_Serpent-Catsuit.zip | Christie's DOA5 serpent catsuit outfit on Tekken's Anna (contains Anna_Serpent-Catsuit_P.pak, 7,151,201 B) | Tekken 7 .pak in zip | https://tekkenmods.com/mod/1415/serpent-catsuit-for-anna | 3,126,582 B | Fan-made costume/model swap — Anna's animations, NOT Christie's. Not a clip |
| christie/snake_catsuit_p_P.zip | "Christie Costume 29 from DOA5 Last Round" (contains snake_catsuit_p_P.pak, 16,597,597 B) | Tekken .pak in zip | https://tekkenmods.com/mod/1967/christie-costume-29-from-doa-5-last-round | 8,842,996 B | Fan-made costume/model swap, host animations. Not a clip |
| christie/T8_LEO_DOA5_Christie_Sports_UMIN.zip | DOA5 Christie sports costume on Tekken 8 Leo (.pak/.ucas/.utoc) | Tekken 8 pak set in zip | https://tekkenmods.com/mod/4913/doa5-christie-s-sports-costume-mod-for-leo | 8,539,732 B | Fan-made costume/model swap (Tekken 8, not 7), Leo's animations. Not a clip |
| christie/Joschuka_Project-G1M.zip | DOA6 G1A/G2A animation converter (Christie is in DOA6) | GitHub repo zip | https://github.com/Joschuka/Project-G1M | 72,378 B | Converter, NO sample data |
| christie/Joschuka_fmt_g1m.zip | Same, older Python version | GitHub repo zip | https://github.com/Joschuka/fmt_g1m | 34,354 B | Converter, NO sample data |
| christie/Raq1_DOA5-Model-Tool.zip | DOA5LR model import/export Blender addon | GitHub repo zip | https://github.com/Raq1/DOA5-Model-Tool | 198,660 B | Model tool only |
| christie/eterniti_redelbe.zip | DOA6 mod loader | GitHub repo zip | https://github.com/eterniti/redelbe | 67,604 B | Mod loader |
| (shared) bass/eArmada8_gust_stuff.zip | G1A→glTF converter, also applies to Christie; staged once in bass/ due to size | GitHub repo zip | https://github.com/eArmada8/gust_stuff | 35,929,605 B | **⚠ OVER 35 MB** |

Not downloaded: tekkenmods mod 4815 "DOA4 Christie outfit for all girls" — page carries no
download link in static HTML (possibly removed/external); not pursued further.
Christie Monteiro (Tekken) mods were excluded — wrong character. Christie's DOA3 theme BGM
mod (tekkenmods 75) excluded — music, not animation/model.

## Sources checked (with negative results)
- tekkenmods.com site search (all games, T7+T8): "Dural" 0 mods, "Jeffry" 0, "McWild" 0,
  "Bass Armstrong" 0, "Bass" only an unrelated fisherman item; "Virtua Fighter" = stages/music/
  Sarah/Pai/Vanessa/Akira costume swaps only; "Dead or Alive" = Tina/Nicole/Kasumi/Mila costume
  swaps, voice/BGM/announcer mods only; "Christie" = 3 DOA costume swaps above + Tekken's
  Christie Monteiro. No VF/DOA moveset/animation mod for any of the four.
- Nexus Mods (web search): no Tekken 7 Dural/Jeffry/Bass mod found; VF5 R.E.V.O. Nexus mods
  replace Dural/Jeffry costumes inside VF5 itself (needs the game + DLC, account-walled download).
- GitHub repo search API: "Virtua Fighter animation/model extract", "VF5 model", "DOA5 animation",
  "DOA6 model extract", "Jeffry McWild", "Bass Armstrong", "Christie Dead or Alive" — 0 relevant
  repos, no extracted animation data anywhere. Broader DOA5LR/DOA6/VirtuaFighter searches surfaced
  only the tools above plus recompilation projects (mr-finster vf1–vf4-recomp, DanimanX/ProjectDural —
  explicitly no game files/ROMs included) and jjinkou2/DOA5LRScript (Cronus input scripts, not
  animation — not staged).
- Web search: no public extracted VF/DOA animation packs for these characters; DOA5LR animation
  lives in character .bin data (e.g. CPU King's modified-character .bin files via Patreon/Mega —
  out of this lane, and modified game data, not clips).

## What's missing / what would actually get clips
1. Extracted clips require the user's own game files + the converters above:
   VF5 (Dural/Jeffry) via PyFArc → MikuMikuLibrary motions; DOA6 (Bass/Christie) via
   Project-G1M / gust_stuff on G2A files; DOA5LR via TMC model tool (models only — DOA5
   animation extraction has no public GitHub converter found).
2. No fan-made animation clips for these four exist in this lane to download.
3. Tekken-side, VF/DOA guests are costume swaps only — no custom movesets for these four.
