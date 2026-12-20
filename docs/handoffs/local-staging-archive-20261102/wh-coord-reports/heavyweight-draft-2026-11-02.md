# Heavyweight templates — draft adjustment (DRAFT, NOT APPLIED) — 2026-11-02

Status: PROPOSAL ONLY. No JSON changed, no mesh rebaked, no render
produced. The owner judges this draft; nothing below is in the game.

## Why heavyweights read very muscular (measured, not guessed)

Source: `customization/templates/body-templates.json` (9 templates).
`customization/templates/morph-sliders.json` holds NO per-template
defaults — it is a slider catalog (slider 0 = the template's own shape).
So the first impression IS the `body-templates.json` values below.

| Template | Division | MB-Lab Mass | MB-Lab Tone | MB-Lab Age | Proportions muscle | Proportions weight | Proportions height |
|---|---|---|---|---|---|---|---|
| super-heavyweight | Heavyweight | 0.85 | 0.25 | 0.35 | 1.05 | 1.42 | 1.02 |
| powerhouse | Heavyweight | 0.45 | 0.75 | 0.30 | 1.15 | 1.12 | 1.00 |
| showman | Heavyweight | 0.50 | 0.90 | 0.15 | 1.22 | 1.16 | 1.01 |
| technician | Cruiserweight | 0.00 | 0.50 | 0.00 | 1.00 | 1.00 | 1.00 |
| highflyer | Cruiserweight | -0.25 | 0.80 | -0.10 | 1.10 | 1.02 | 0.99 |
| luchador | Cruiserweight | -0.50 | 0.55 | -0.15 | 0.85 | 0.86 | 1.02 |
| powerhouse-w | Women's | 0.55 | 0.85 | 0.20 | 1.20 | 1.25 | 1.03 |
| athletic-w | Women's | 0.05 | 0.70 | 0.00 | 1.08 | 1.02 | 1.00 |
| striker-w | Women's | -0.35 | 0.65 | -0.10 | 0.95 | 0.88 | 0.96 |

Averages: 3 Heavyweight Mass 0.60 / Tone 0.63 / muscle 1.14 /
weight 1.23 vs other 6 Mass -0.08 / Tone 0.68 / muscle 1.03 /
weight 1.01. Differences: Mass +0.68, muscle +0.11, weight +0.23,
Tone -0.04.

Plain terms: it is NOT Tone alone — heavyweight Tone (0.63) is
slightly BELOW the other-6 average (0.68); highflyer (0.80) and
powerhouse-w (0.85) have higher Tone and still read lean/athletic.
The muscular read comes from two bulk factors stacked:

1. MB-Lab Mass is far higher (+0.68 gap). Mass adds overall bulk;
   Tone only sharpens whatever bulk is already there.
2. The proportions `muscle` multiplier scales the baked mesh a second
   time. Powerhouse (1.15) and showman (1.22) are the two highest male
   muscle values, on top of already-high Mass.
3. Powerhouse + showman combine both: Mass 0.45–0.50 (bulk) + Tone
   0.75–0.90 (hard definition) + muscle 1.15–1.22 (second scale) =
   big AND cut, which reads as "very muscular" rather than just "big".
4. Super-heavyweight is the different case: Mass 0.85 (highest of all
   9) + weight 1.42 (highest of all 9) + Tone only 0.25 (soft). It
   reads huge and soft, not cut — its problem, if any, is sheer
   mass/weight, not definition.

Note on scope: powerhouse-w (Women's division, NOT in the 3-template
Heavyweight set) rivals the heavyweights — Mass 0.55, Tone 0.85,
muscle 1.20, weight 1.25. If the owner also thinks the women's
powerhouse reads too muscular, the same draft logic applies to it,
but it is NOT changed below because this task's set is the 3
Heavyweight-division templates.

## Draft adjustment (NOT applied)

Change `customization/templates/body-templates.json` PLUS a rebake —
editing the JSON alone will NOT change the on-screen body, because
the game loads the already-baked `customization/templates/meshes/*.glb`
files. Rebake path per the templates README is
`tools/mb-lab/run_mblab_job.py` from the `mb_lab` spec. FLAG: the
README mentions a `specs/` dir, but NO `specs/` directory was found
under `customization/templates/` in the live listing, so the rebake
inputs need verifying before anyone runs it.

| Template | Field | Current | DRAFT new | Why |
|---|---|---|---|---|
| super-heavyweight | Mass | 0.85 | 0.70 | Keeps it the biggest template, trims the extreme bulk |
| super-heavyweight | Tone | 0.25 | 0.25 (unchanged) | Already soft; do not make it cut |
| super-heavyweight | muscle | 1.05 | 1.00 | Removes the second-scale bump; bulk now comes from Mass alone |
| super-heavyweight | weight | 1.42 | 1.30 | Still heaviest by far; less cartoon-scale |
| powerhouse | Mass | 0.45 | 0.35 | Less bulk under the definition |
| powerhouse | Tone | 0.75 | 0.55 | Softens the hard-cut look; still defined, not smooth |
| powerhouse | muscle | 1.15 | 1.05 | Near-baseline second scale |
| powerhouse | weight | 1.12 | 1.08 | Small trim, keeps it heavier than technician |
| showman | Mass | 0.50 | 0.35 | Same bulk trim as powerhouse |
| showman | Tone | 0.90 | 0.65 | Biggest single change: 0.90 is the highest Tone of all 9 and drives the "movie-muscle" hardness |
| showman | muscle | 1.22 | 1.08 | Drops it from highest-muscle to athletic-w territory |
| showman | weight | 1.16 | 1.10 | Keeps it above technician, below powerhouse-w |
| All three | Age, height | as-is | unchanged | Age/height are not the muscular-read problem |

Draft result (averages, for the owner to judge): Mass 0.60 → 0.47,
Tone 0.63 → 0.48, muscle 1.14 → 1.04, weight 1.23 → 1.16.
Heavyweights would still sit above the other-6 averages (Mass -0.08,
muscle 1.03, weight 1.01) — they would still read as heavyweights,
just not as extremely muscular — and super-heavyweight would remain
the largest template on every bulk measure. The
`morph-sliders.json` defaults do not need changing for this draft,
because slider 0 = template shape; players could already dial
`b_tone` down in the suite, but that does not change the
first-impression default this draft addresses.

## Proof render: OWED, not produced

No render was produced with this draft: this VM has no Blender and no
GPU, and the MB-Lab bake pipeline cannot run here. A proof render
(before/after, same pose/lighting) is owed via the Kaggle GPU lane or
the browser Pose & Picture path before the owner approves the values
above — do NOT approve on numbers alone, and do NOT treat this doc as
render proof.

## Snow Leopard (same step, separate item — owner re-upload)

Re-checked 2026-11-02: the asset bucket still returns 404 for
`roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb`
(bucket itself up: Attire 1 control returns 200). Pantera-attire
bucket coverage 5/6 = 83.3%; Snow Leopard is the sole 404. The repo
file is intact (7,434,348 bytes); the game still loads it via the
jsDelivr fallback (200, exact size match), so this is a broken
primary, not necessarily a hard in-game failure. Owner action:
re-upload that exact key (manifest entry 2183) and re-HEAD for 200.
No replacement model was fabricated, and none should be.
