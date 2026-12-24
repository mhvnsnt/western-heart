# LOCK-FIX / UNUSED-BASE LAW — Western Heart (universal, all models)

Owner order, Dec 24, 2026 09:26 CST, verbatim:

> "You know how we fixed his twisted face and head earlier you regressed back.
> Every time we make a fix we need to lock the fix and then lock the thing
> that we were changing from as unused."

## The law

1. **Every fix locks.** When a fix is made and proven, the fixed artifact is
   recorded in `docs/lock-fix-unused-registry.json` as `LOCKED` with its
   exact sha256 hash, byte size, quality floor (verts / tris / texture
   resolution / joints), the PR that carries it, and the defect it fixed.
2. **The thing changed FROM locks as unused.** The superseded base is recorded
   in the same entry as `UNUSED_DO_NOT_USE` with its exact sha256 hash. It is
   never a build base again — not for a new feature, not for a re-export, not
   "temporarily". It stays in history for reference only.
3. **Future builds start from the locked fix.** Any lane touching that model
   (face, rig, attire, collision, animation, export) must declare its base
   hash and that hash must be the current `LOCKED` hash (or a later locked
   successor). Starting from anything older is a regression by definition,
   even if the new work itself is good.
4. **The gate fails the build** (`tools/gate_lock_fix_unused.py`) when:
   - the declared base hash, or the candidate file's own hash, equals any
     `UNUSED_DO_NOT_USE` hash in the registry;
   - the candidate's quality/topology/texture numbers fall below the locked
     floor (fewer verts, fewer tris, smaller textures, fewer joints, smaller
     file) without a new locked entry replacing the floor;
   - a fix PR lands without adding/updating its registry entry (locked fix +
     unused base, both hashes) in the same PR.
5. **A successor fix re-locks.** When the next fix lands on top, the previous
   `LOCKED` hash moves to `UNUSED_DO_NOT_USE` and the new hash becomes
   `LOCKED`. There is exactly one locked base per model/attire at a time.
6. **Universal.** This applies to every model in Western Heart, not only the
   case that triggered it. Every approved/clean/locked model gets a registry
   entry; every superseded version of it gets marked unused in that entry.
   No model is exempt because its fix was "small".

## Why (the regression that caused this law)

Okashii Gyoza's twisted face/head was fixed in PR #2140 (head/neck reweight,
shoulder leakage stripped from skull/jaw). But PR #2139 (GNM blink+talk) was
built on the **pre-headfix** base, so merging/using it would bring the
twisted face straight back — the fix regressed by building on the old base,
not by anyone undoing the fix itself. Under this law that build fails the
gate before it can land as the model.

## Registry entry 1 — Okashii Gyoza (the triggering case)

- Model: `roster/okashii-gyoza/attires/attire1/model-rigged.glb`
- **LOCKED fix:** sha256
  `e4f2459f15da839d7c32b2eceff5ae2a7169ac3eb5e1609c13b803f9f39ffc77`
  (24,807,100 bytes) — PR #2140, commit `3dea2bec`, face/head twist fix.
  Quality floor: 158,666 verts, 285,002 tris, 4096x4096 Color/ORM/NormalGL,
  53 joints.
- **UNUSED_DO_NOT_USE base:** sha256
  `1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec`
  — the pre-headfix model (PR #2134 lock stack). Never build from this hash
  again.
- **PR #2139 (GNM blink+talk) is built on the unused base** (its own body
  states base sha256 `1af90e50...`). It must be **rebuilt on top of the
  locked headfix hash `e4f2459f...`** and re-gated before it can become the
  model; its current GLB must not replace the locked model. When the rebuilt
  GNM version is proven and approved, it becomes the new `LOCKED` entry and
  `e4f2459f...` moves to `UNUSED_DO_NOT_USE` in the same PR.
- Merge order stays: #2092 -> #2110 -> #2130 -> #2134 -> #2140 (locked
  headfix), then rebuilt-on-locked GNM. #2139 as-is does not merge over the
  locked model.

## How every lane uses this

```bash
# Before building: prove your base is the locked one, not an unused one
python3 tools/gate_lock_fix_unused.py --fighter okashii-gyoza \
    --base-sha256 <sha256 of the file you are starting from>

# Before landing: prove the candidate did not regress
python3 tools/gate_lock_fix_unused.py --fighter okashii-gyoza \
    --candidate roster/okashii-gyoza/attires/attire1/model-rigged.glb
```

Exit 0 = PASS. Exit 1 = FAIL with the exact reason (unused base, or which
quality number regressed below the locked floor). A FAIL is fixed by
rebuilding on the locked base — never by editing the registry to match a
regressed build. The registry only changes when a fix is proven, in the same
PR as that fix, with both hashes recorded.

## Adding a model / a new fix

Append an entry to `docs/lock-fix-unused-registry.json` with: fighter,
model path, `locked` {sha256, bytes, pr, commit, defect_fixed, floor
{verts, tris, texture_px, joints}}, `unused_do_not_use` [{sha256, reason,
superseded_by}], and `notes`. If the numbers are not measured, the entry is
not ready — measure first, then lock.

— Muse Fringe, Dec 24, 2026
