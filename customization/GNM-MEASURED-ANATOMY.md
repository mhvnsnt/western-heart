# GNM measured anatomy + rig floor — 2026-12-23
Owner: character creation must use Google GNM + automated/computed measuring,
graphing, actual scale — mouth/teeth placed correctly measured, not procedural
hand-tool shapes. Cleaner than Rin v6.

## What Google GNM is (researched + RUN here)
Generative aNthropometric Model (pronounced "genome"), Google, Apache-2.0.
GNM Head V4: 17,821 verts / 35,324 tris, identity 253 (head 170, eyeball 3,
teeth 80), expression 383 (eyes 100+100, lower face 150, tongue 32, pupil 1),
4 joints (neck/head/L eye/R eye), one topology: skin, eyeballs, teeth+gums,
tongue, mouth sock, ears, UDIM regions. NumPy/JAX/PyTorch/TF. GNM Prediction:
729 landmarks photo/video -> fitted head. GNM Body preview released 2026-12-21.
Repo github.com/google/GNM, weights HF google/gnm-v4 / gnm-v3.

## Measured here (neutral template, metres, vertex groups)
head 0.2554x0.3415x0.2387; mouth_sock 0.0829x0.0411x0.0709 (0.3247 head-W,
yFrac 0.499); teeth 0.0704x0.0220x0.0642 (0.2757 head-W); tongue
0.0464x0.0230x0.0697 (0.6584 teeth-W); eyes 0.0909 wide yFrac 0.695;
ears span 0.1828 yFrac 0.610. Full group table in proof/tool output.

## System wired
`game/js/measured-anatomy.js`: measureBounds (actual scale), placeAnatomy
(GNM ratios scaled to measured head; character grin override e.g. Rin 0.76
head-W measured from Truth ref scales cavity/teeth/tongue depth from GNM),
anatomyGate tolerances, RIG_FLOOR + rigGate. Tests 6/6.
`tools/character-creation/gnm_measured.py`: rerun GNM, dump group measurements.

## Rig floor / gate (owner: Tekken 8 character standard)
Tekken8+WWE2K26 floor: >=65 bones, required spine/jaw/eyes/fingers(15/hand)/
toes, capsule/sphere/box colliders per bone, self-collision all non-adjacent
pairs, weights normalized, crouch bend >=60deg (no scale), jaw open >=20deg.
Creator rejects below floor. Honest: gate code wired+tested; applying to every
roster GLB + in-engine collider proof is next lane (0/83 recaptured here).

## Rin lock
Rin gets **Kunimitsu everything** — animations, hit effects, moves (owner lock
2026-12-23). Phantom=Yoshimitsu primary, Demonio=Jin sole. Wiring Kunimitsu
pack to Rin is the moves lane; lock recorded in code + here.

— Muse Cape
