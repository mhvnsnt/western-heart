# Rin — Truth-silhouette model + base reassignment (2026-12-22)

Owner direction: Rin looks exactly like the first Truth reference (white featureless
silhouette, bald childlike humanoid, wide toothy grin with full teeth, no eyes/nose,
black stippled aura/shadow, crouching/sitting pose). Reference used for provenance
only; model is original Western Heart geometry built in `build_rin.py` lane script.

## Model
- `game/assets/models/rin-body.glb` — 39,504 tris, 20-joint skinned rig
  (root/pelvis/spine/chest/neck/head, arms+hands, thighs/shins/feet).
- Materials: white silhouette, black aura/shadow, teeth. No eyes, no nose.
- Animations in GLB: `rin_crouch_idle`, `rin_fight_stance`, `rin_grin_taunt`.
- Select card: `game/assets/portraits/rin.png` (crouch, grin, aura, black oval shadow).
- Proof: `proof/rin-truth-20261222/` contact sheet (card/front/3-4/side/back/fight),
  fight-stance still, turntable/fight video. Gate: GLB parse, skin ≥18 joints,
  ≥3 animations, 3 materials — PASS.
- Honest limits: procedural primitive-built mesh (segment seams visible), rigid
  per-part skin weights, software-rendered proof (not in-engine capture), aura
  particles are geometry. In-engine capture + weight smoothing owed.

## Base reassignment: Jin → Yoshimitsu (yos)
Owner: Rin must NOT get Jin — Demonio gets Jin.
Best-fit other Tekken base by Truth canon: **Yoshimitsu**.
Why: seated cross-legged meditation stance matches Truth's sitting pose; teleport/
vanish matches a godlike gate entity; soul-drain/life-steal is equivalent exchange
made mechanical (the toll); unorthodox trickster strings, grin-mask silhouette,
stance-based mind games. Runners-up rejected: Akuma (Dio's, demon brawler not
gatekeeper), Claudio (exorcist, too human/heroic), Kunimitsu (teleport but assassin),
Noctis (warp but prince-with-arsenal).
Roster entry updated: base Yoshimitsu, model rin-body, style Gate Toll.
Wiring honest status: assignment done, yos pack build for Rin owed (Phantom holds
yos wired; shared-bank donor pack + gate next), old jin rin pack superseded.
Demonio keeps Jin sole.

— Muse Cape (Rin lane)
