# Tekken 8 full pull denominator + Pantera wrong-moves fix (2026-12-25)

**Direct answer: No.** Tekken 8 is not fully extracted/decrypted/decoded in hand.
Held: frame data 43/43 chars / 6,676 moves (wavu CC0); community moveset exports
(King, Bryan, Jin, Heihachi, Shaheen, Yoshimitsu, Asuka + Screw Combos 24-char pack,
GRE `t8-community-pieces-v1` 26 assets, name_keys 45,716); WH clip-maps 8 fighters.
Held **0**: meshes, fight clip bytes, cutscene/pre-fight clip bytes, rigs/skeletons/
joints (incl. hands/fingers), opponent-reaction clip bytes, arenas, facial/lip-sync, voice.
Opponent reactions/targeting data held via T7 motbin graphs (Pantera: 2,787 moves,
482 reactions, 838 hit conditions, 11,862 cancels) + T8 frame target/startup/block/hit.
Machine denominator: `game/data/t8-full-denominator.json`, gate
`game/tests/t8-full-denominator.test.mjs`.

## Pantera wrong moves — root cause + fix
Pantera (King T8): 215 T8 frame rows, WH 901 moves / 414 slots. Slot anims before:
t7 191, t8-ref-only 99, t3 83, t7throw 19, **UNMAPPED 19**, wh 3. The 19
`UNMAPPED:t7-clip-pending` slots fall back to a wrong/generic move in game — that is
the wrong-move defect. Fixed 11 by exact-name join to held T7 King clips already in
`pantera.json` (Suplex, V Driver x2, Head Jammer, Arm Whip, Spinning Heel Hold,
Uppercut, Stagger Kicks, Shadow Lariat, Tomahawk, Burning Knuckle).
Still UNMAPPED 8 (T8-only / no exact-name held clip): SS.2+4, b+1+2,1+2, d+3+4,4,
d+3+4,4,4,4, d/b+1+2 Muscle Armor, f+3+4 Jaguar Sprint, f+3,1+2 DDT, u/f+3+4 Sole
Crusher. Explicit UNMAPPED, never fallback-claimed, nothing faked/hand-tooled.

## Optimized roster pull (right first time)
1. Per WH-assigned T8 base: frame + export cancel/reaction/targeting graph, hash-gated.
2. Exact-name held-clip join first; UNMAPPED explicit; no generic fallback.
3. T8 clip/rig/mesh bytes only from readable owned PC install extract
   (FModel/umodel UE5 / TKDataLoader) or community clip export — 0 held today.
4. Retarget to approved WH rig, opponent-reaction pairs, every-input in-engine
   proof + owner verdict per fighter. Merge green-only.

Owed: PC T8 install extract for clip/rig/mesh bytes, in-engine Pantera every-input
proof, owner eye verdict, CI green merge.

— Muse Cape
