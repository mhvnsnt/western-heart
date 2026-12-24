# Tekken 8 held-data audit + cutscene/story/pre-fight — 2026-12-24

Owner asked: why does Zui have a translucent square crop window, and do we
have all Tekken 8 extracted/decoded files from the modding community in hand?
Then: get all the stuff for how Tekken builds cutscenes, pre-fight scenes,
story scenes and non-fight animations. — Muse Cape

## Answer first: no, not all of it
Held in western-heart main (audited git tree 2026-12-24 + data-sweep lane A):
- T8 frame data **43/43 chars, 6,676 moves** (wavu CC0,
  `docs/t7t8-reference/frame-data-t8-full/`)
- T8 clip-maps **8** (`game/assets/anim/t8/clip-maps/`: burger, demonio,
  diablo, kinpo, pantera, phantom, scimitar, skull)
- GRE private release `t8-community-pieces-v1`: 26 assets (King/Jin/Bryan/
  Heihachi/Shaheen/Yoshimitsu/Asuka exports, name_keys 45,716, TKDataLoader)
- Locks/wiring registries (King→Pantera, Armor King→Yukihyō, Bob→Burger,
  Feng→Okashii Gyōza)

**Held 0:** T8 character meshes, fight clip bytes, **cutscene/story clip
bytes, pre-fight/intro/outro clip bytes**, arena meshes, facial/lip-sync
tracks, voice assets. Owner copy is Xbox (encrypted), no readable PC
install, pass/DLC not owned. Nothing below claims T8 bytes we don't hold.

## Community pull route for the missing pieces (registered, not faked)
- PC install → **FModel** (pak/utoc/ucas + AES key) export character JSONs
  for MI/skeleton paths; AnimSequence → PSA for cutscene/pre-fight clips
- **umodel T8 build** → glTF meshes with all weights per vertex
  (`/Game/Character/Item/model/`, CDDTreborn Tekken-8-Resources wiki)
- **tkdata.bin** (`Polaris/Content/Binary/pak/`) via Polaris TKDataModLoader
  (releases only, source private) for movesets/customization
- peek Polaris-Project custom UE5.2 + Json2DA repack; Nexus tutorial 435

## Cutscene/story/pre-fight systems wired (clean-room, held clips/models)
12 cutscene systems wired 7 / partial 4 / missing 1 voice
(`game/js/tekken-cutscene.js`, PR #2122). This lane adds
`game/js/t8-story-prefight.js`: held-data gate + 10 non-fight animation
slots (prefight intro, special pair intro, story body acting, facial/
lip-sync, win outro, lose/continue, stage intro, QTE, announcer handoff,
voice) — wired 2 / partial 6 / missing-bytes 2, each named.

## Zui square crop window — root cause + fix
Old proof pasted a cropped Zui rectangle using a background-threshold mask;
the painted vertical gradient differed from the threshold colour at the
crop edges, leaving a translucent square around him. It was a proof
composite defect, not the model. Fixed proof masks against the exact
painted gradient with feathered alpha — no rectangle. Actual Tripo model +
real T7 Steve stance unchanged.

## Owed
Readable PC T8 install (or community clip export) to pull cutscene/
pre-fight bytes; in-engine capture; roster facial rigs; voice lines
(never TTS); CI green merge.
— Muse Cape
