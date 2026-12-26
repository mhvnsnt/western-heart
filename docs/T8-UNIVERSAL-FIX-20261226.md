# Tekken 8 pull + universal model fix — direct answer (2026-12-26)

— Muse Cape

## Owner question
"Pull everything from Tekken 8 fully decrypted, extracted and decoded
already, to do a universal fix on all these models?"

## Direct answer: no — and here's exactly why, in plain terms

1. **There is no complete already-decrypted Tekken 8 pack to download.**
   Searched again 2026-12-26. What the modding community has is
   **maintained tools**, not a legal complete asset dump:
   - FModel — browse/export UE5 pak/utoc/ucas, JSON paths, PSA anims
   - umodel (T8 build) + Ryn glTF plugin — skeletal meshes as glTF with
     **all weights per vertex** (PSK caps at 4 weights = neck seams)
   - TKMovesets2 (Kiloutre/TKMovesets, release 1.3.2) — extract/import/
     edit T7+T8 movesets, camera/face/hand anim flags, live edit
   - Polaris TKDataModLoader/Editor (umin135, v0.802) — tkdata.bin
     movesets/character list/customization
   - Polaris-Project UE5.2 — repack/Json2DA
   Every one needs a **readable owned PC install**. Owner's copy is Xbox
   (encrypted, not readable). That is the single unlock.

2. **Held today:** frame data 43/43 chars / 6,676 moves; community
   moveset exports King/Bryan/Jin/Heihachi/Shaheen/Yoshimitsu/Asuka +
   Screw Combos 24-char pack; WH clip-maps 8 fighters; GRE community
   pieces 26 assets, name_keys 45,716.
   **Held 0:** meshes, fight/cutscene clip bytes, rigs/skeletons,
   arenas, facial/lip-sync, voice, materials/textures.

3. **Even with all T8 bytes, it would not auto-fix our models.**
   Skin weights live on *our* topology. Slice, Dorowani, Charger are
   not Tekken bodies — a Tekken skeleton dropped on them still needs
   pivot refit + weight transfer + audit per body. What T8 bytes give:
   reference skeleton, all-weights examples, animations to retarget,
   moveset graphs. That speeds the pipeline; it doesn't skip it.

## What IS universal (and is the fast route)

One batch pipeline over all 83 fighters, no per-character hand work:
audit (zero-mass/side-bleed/weight-sum/IBM/facing/TANGENT) → repair
(measured pivots, segment side-gated reweight, IBM recompute,
topology/UV/texture hash-preserved) → retarget (held T7 clips now,
T8 clips the day bytes land) → stance+attack proof + owner verdict.
4/5 stages automatic; only source bytes are not.

Gate: `game/js/t8-universal-fix.js` + `game/tests/t8-universal-fix.test.mjs`
FAILs any claim of "T8 fully extracted in hand", "T8 skeleton auto-fixes
custom body", or generic fallback moves. Missing bytes stay UNMAPPED.

## Unlock, one tap
Readable owned PC Tekken 8 (Steam) install → one batch extract day:
FModel JSONs → umodel all-weights glTF → TKMovesets2 → tkdata.
Until then the universal pipeline runs on held T7 banks, which is
what the six-fighter rig-fix lane is already proving.

— Muse Cape
