# Western Heart — Source Universe: everything worth pulling/wiring (2026-12-23)

Owner ask: what all games/stuff is out there — open source, free, closed,
retail, commercial, experimental, old and new — good to pull into WH and
wire up to flesh the game out. Oracle Allow tap done by owner (runner lane
unblocked separately; this doc is the source map).

**Rights rule (applies to every retail row):** ripped models/anims/voices/
likenesses/music = internal reference only. Shippable path = clean-room
systems + frame logic + WH-original animation/models. Open/CC0 rows marked
ship-safe can go in the public repo loose; Mixamo/ActorCore ship packed-only.

## Already held (data sweep PRs #2014/#2016/#2017 — do not re-pull)
T8 frame 43/43 + 8 clip-maps (meshes/clips 0, Xbox encrypted) · T7 graph
51/51, wired 36/51 · Urban Reign 31/72 native banks, 669 motions unmapped ·
DOA6 bank 12,816 clips · Def Jam 10,734 files 0 wired · No Mercy 5,762
clips wired · WMXIX 169/170 · Fire Pro F3 28 fighters/58 chains.
Biggest held-but-unwired: Def Jam converter, UR name-proof, DOA4 decryption.

## Priority wire list (ranked, all sources)

### P0 — do first
| Source | Adds | Pull path |
|---|---|---|
| DOA5LR/6 holds | 4-way holds, strike>throw>hold triangle, Critical Stun, Danger Zones — system WH lacks entirely | G1 `.g1m/.g1a` via Noesis/Project-G1M, G1Viewer; DOA6 bank already held |
| AKI No Mercy/VPW2 | Grapple grammar: weak/strong+direction, spirit, reversals, limb damage; VPW2 MMA/shoot | AKI Anvil fully decoded (19 bones, 98B/frame, byte-identical round-trip); retarget/re-animate |
| Fire Pro World logic | CPU logic % tables, personality, Priority Attacks — 83 fighters simulate differently | Data/design only; finish F1/F2/F4–F13 (F3 done) |
| KayKit CC0 anims + Quaternius CC0 | 161 clips stance/hit/death/locomotion, glTF, public-repo safe | Direct download, retarget once to WH skeleton |
| Procedural layer (own code) | Look-at, foot IK, breathing, spring bones, directional hit impulse — upgrades every clip, fixes fallback stances | Implement FABRIK/two-bone IK; no license |
| Mixamo (packed-only) | Largest $0 fighting clip catalogue + auto-rigger | Adobe ID; never loose raw files in public repo |
| Poly Haven CC0 + Kenney CC0 | Arena HDRI/PBR/props instant quality | Direct, budget texture size |
| Yakuza/LAD Heat Actions | Environmental finishers, style switch, boss phases, substories | `.par/.gmd/.gmt` Blender pipeline (yk_gmd_io, yakuza-gmt-blender, FighterCommander) |
| WWE 2K / AEW Fight Forever | Entrances, CAW, crowd, announcer callouts, Universe; AEW = UE4.27 FModel pipeline, arcade pace | Design template (WWE), inspectable data (AEW) |

### P1 — next
SoulCalibur VI (weapon kits, 8-way run, ring-out, Guard Impact; UE4 pak +
`.mot/.khd` battle data) · Virtua Fighter 5 R.E.V.O. (best stance/throw
frame data official; Dragon Engine `.par`, clips harder — wire data-first) ·
Bloody Roar 3 (beast transformation for Burger/Demonio/Yukihyō forms; GLB
extractor exists, anim export unverified) · Def Jam FFNY (style-mixing,
Blazin' finishers; recomp port + held extraction, converter owed) · Sifu
(posture/parry, UE combo-tree extractor) · God Hand (custom combo chains,
Roulette, no-block dodge — CAW move assignment) · Action Arcade Wrestling
(spot-calls = Sun Ra announcer mechanic, creator UX) · CMU Mocap (2,605
trials, ship-safe in game) · Ikemen GO MIT (state-machine/AI patterns, study
don't port) · Footsies/Botsies (deterministic sim + RL AI design, GPL study
only) · NetplayJS/GGPO-pattern rollback (deterministic sim split first) ·
MediaPipe/FreeMoCap (own-footage mocap, offline tool) · Nioh stance/Ki-pulse
(teardown owed, 0 held) · Skyrim skills-by-use/perks + Radiant (progression/
arcade filler, docs held) · Persona confidants/calendar (story mode) ·
Shadow of War Nemesis rivals (patent caution) · Spore part-grammar CAW.

### P2 — design reference / modes
Project Justice (team-up attacks, no decoded pipeline) · Power Stone (4P
arena mode) · Bushido Blade/Kengo (weapon-duel mode, editable stance combos)
· Ehrgeiz/Tobal (free-roam grapple positions, Quest mode) · Fighting Vipers
(armor-break — cheap native add) · Last Bronx/Toshinden (street weapons,
sidestep) · Shenmue (dojo/training/story) · Sleeping Dogs (environmental
finishes, weak modding) · Streets of Rage 4 / Spikeout / Dynamite Cop
(crowd brawling readability) · Ultra Pro Wrestling (AKI+CAW validation) ·
OpenBOR BSD (brawler mode blueprint) · Godot MIT (anim authoring sidecar) ·
ActorCore (paid mocap gap-filler, packed-only) · AI mocap paid month
(Rokoko/DeepMotion/Plask free tiers non-commercial) · Sekiro/Elden/DMC/
Bayonetta/Ninja Gaiden/Skyrim decoded anims (timing study only, never ship).

### Skip for shipping
AMASS/SMPL (non-commercial), MUGEN/2DFM assets, Unreal Lyra/GASP/Paragon in
browser (UE-only), GPL/AGPL code copied in (Footsies, Pandora, FreeMoCap),
Fight Night/UFC (likeness + no anim pipeline), free-tier AI mocap exports.

## Wire order (next 6 lanes)
1. DOA holds system + DOA6 bank number→move mapping (Vain Abel stance first)
2. AKI grapple core + Fire Pro logic finish (F1/F2) — roster depth
3. KayKit/Quaternius retarget + procedural IK layer — stance/fallback fix
4. Def Jam motion converter (10,734 held, 0 wired = deepest gap)
5. Yakuza heat-action grammar per arena prop + Sun Ra spot-calls
6. Deterministic sim split → NetplayJS rollback prototype

Sources verified 2026-12-23 via web (official manuals, G1Viewer/G1Names,
AKI Anvil, yk_gmd_io, Sifu Custom Moveset Maker, Ikemen GO, KayKit CC0,
Mixamo/CMU/AMASS licenses, GGPO MIT). Full lane tables in workspace
`source-universe/` research returns.

— Muse Cape (source-universe lane)
