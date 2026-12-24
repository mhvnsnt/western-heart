# Rin cutscene fix — actual locked model, no T-pose/static splat

Owner: static point-splat look saved as OPTIONAL variant only; main scene is
the actual locked Rin model we've been building.

- Root cause: prior proof passed anim=None -> bind T-pose point-splat, audit
  falsely claimed skinned. They were stuck T-pose because no clip was sampled.
- Main scene: locked rin-approved-combined, Kunimitsu stance + creepy-smile
  mouth/head idle, animated. Zui actual-model stance, idle bob.
- Zui sole Steve canon; Steve neutral clip bytes not held (steve_fox bank has
  no neutral; GLB CMU boxing measured broken ribbon, not used). Owed.
- Static splat: rin-static-splat-optional-variant, selectable variant only,
  never default.
- Software render proof, not in-engine; in-engine capture owed.
— Muse Cape
