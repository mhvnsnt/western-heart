# No generic fallback (2026-12-23, owner order)

Rule: nobody plays Jin/Steve generic slots unless theirs. Zui sole Steve, Demonio sole Jin.

Audit (83 fighters, Madelyn test rig excluded): Jin generic 10/83 (Demonio legit, 9 violations:
rin byou zui dxmmii-patchwork chordz bf-cody bf-maime bf-stan-combs bf-tyneshia), Steve generic
0/83 (Zui was on Jin), bank-null 9/83 (zen intentional Dural-private; kinpo waterfall scimitar
cyborgx michiko bruno slice vainabel bugs), other-proxy generic 31, own base 30.
Full table: NO-GENERIC-FALLBACK-AUDIT-20261223.md. Non-Tekken/bf/custom plan:
NO-GENERIC-FALLBACK-NONTEKKEN-20261223.md.

Fix in this PR: own T7 generic banks (20/20 slots: neutral/walk/dash/backdash/sidestep/crouch/
jump/block/hit/launch/KO/light/medium/heavy/grab) baked from each base's OWN held graph-clips
(tools/anim/bake_generic_bank.py, validated reproducing all 20 akuma/mrx picks; block/hit/KO are
T7-shared common.arc clips copied per akuma precedent, stamped in provenance):
scimitar=Shaheen, zui=Steve, kinpo=Asuka, waterfall=Josie, michiko=Katarina, cyborgx=Alisa,
bruno=Miguel, slice=Dragunov, mariposa=Zafina, silvertongue=Lili, samura1=Jack-7, rin=Kunimitsu.
Bound directly in FIGHTER_BANK; T7_REST_POSES/T7_MOVES bank fields updated so their own stance +
move packs load (bank-null had made packs dead code). chordz/thor/burger bound to own
t7_lars/t7_ganryu/t7_bob directly (Burger transform forms no longer regress to Bryan).
Rin Jin move pack removed (Kunimitsu pack owed). byou/dxmmii/bf-cody/maime/stan-combs/tyneshia
and custom: explicit null, never Jin — own UR/Mokujin/Wang/style banks owed (held UR 944 motions,
669 unmapped; see non-Tekken doc). Remaining other-proxy generics (bf-* king/xiaoyu/bryan etc,
31) are NOT fixed here; plan in non-Tekken doc, denominators honest.

Burger/Bob exact: stance YES (bob/ stance.json, bank t7_bob), generic slots 20/20 Bob own,
moveset 481 rows/233 inputs, wired Bob T7 pack 115/481 rows, 90 unique clips, 17 skipped
no-match, 365 rows anim_ref t7:bob + 50 t8:bob refs. NO, not all moves yet.

Proof: docs/proof/no-generic-fallback-20261223.png (sheet, not in-engine capture).
Merge green-only. Supersedes PR #2027 scimitar jin-bind approach.

— Muse Cape
