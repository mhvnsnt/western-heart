/* ============================================================
   WESTERN HEART — Limb self-collision THREE adapter (universal)
   Owner 2026-12-23 22:26 CST: Chatur arms through herself;
   self-collision universal roster, no clip self/floor/each other.
   Owner 2026-12-24: Ryusan approved perfect (locked); Chatur
   clipping/twisting fix fully clean, all models, Tekken 8
   baked universal where held, honest held counts.
   Signed: Muse Fringe.

   Wiring (integration.js frame loop, BEFORE springbones.update so
   hair/cloth collide against the corrected arms):
     import { WHLimbCollision } from './limb-collision-three.js';
     const limbCollision = new WHLimbCollision();
     // on fighter spawn: limbCollision.attach(f.root, f.char.id)
     // per frame:       limbCollision.update([game.p1, game.p2])
   attach() is idempotent per root and universal: every spawned
   fighter gets the full baked capsule spec (bodyCapsuleSpec,
   mirrored in game/data/limb-collision-baked.json) — pelvis/
   abdomen/chest/upper-chest/neck/head/shoulders + every limb
   segment of every pair, including Chatur's Rigify DEF waist
   arms. Fighters with no discoverable chains are counted in
   stats/audit, never silently claimed covered.

   Twist guard: write-back is a world-space delta rotation (twist/
   roll preserved, unlike lookAt aim), capped per frame, and the
   distal hand/foot bone itself is never rotated — so this pass
   cannot add ankle/wrist twist. Chatur's source-clip R ankle 56-60deg residual is clamped at the
   joint-limit layer (joint-limits.js Foot flex [-45,45], t7-fbik
   ankle clamp + audit, Dec 26 lane B); in-engine re-gate still owed,
   dynamic-clean % does not move on wiring alone.
   ============================================================ */

import * as THREE from 'three';
import {
  discoverLimbChains, bodyCapsuleSpec, solveLimbCollision, SEGMENT_RADIUS,
} from './limb-collision.js';

const _v = () => new THREE.Vector3();
const worldPos = (bone) => {
  bone.updateWorldMatrix(true, false);
  const p = _v();
  bone.getWorldPosition(p);
  return [p.x, p.y, p.z];
};
const MAX_CORRECTION_RAD = 0.6; // ~34deg/frame cap: no snap-twist

export class WHLimbCollision {
  constructor(opts = {}) {
    this.floorY = opts.floorY ?? 0;
    this.enabled = true;
    this.byRoot = new Map(); // root -> { id, chains, bodyDesc, H }
    this.stats = { attached: 0, noChains: 0, frames: 0, worstBefore: 0, worstAfter: 0, contacts: 0 };
  }

  /** Discover limb chains (incl. extra arm pairs) + full body capsule
      spec for one fighter root. Returns chain count (0 = rig has no
      named limb chains; counted in stats.noChains for the audit). */
  attach(root, id = 'fighter') {
    if (!root) return 0;
    if (this.byRoot.has(root)) return this.byRoot.get(root).chains.length;
    const bones = [];
    root.traverse((o) => { if (o.isBone) bones.push(o); });
    const byName = new Map(bones.map((b) => [b.name, b]));
    const names = bones.map((b) => b.name);
    const discovered = discoverLimbChains(names);
    const chains = discovered.map((c) => ({
      ...c,
      bones: [byName.get(c.upper), byName.get(c.fore), byName.get(c.hand)].filter(Boolean),
    })).filter((c) => c.bones.length >= 2);

    // Height from the actual skinned bounds (Dec 24 solver-on proof:
    // hips->head x2.9 overestimated Chatur 2.17m / Ryusan 1.87m, so
    // every capsule was fat and approved poses got pushed apart).
    let H = 1.75;
    try {
      const box = new THREE.Box3().setFromObject(root);
      const h = box.max.y - box.min.y;
      if (h > 1.0 && h < 2.6) H = Math.min(h, 1.82); // bind bounds include hair/arms; cap at canon fighter height
    } catch (e) { /* fallback H */ }

    // Full universal capsule spec (own set — springbones' 9-capsule
    // hair/cloth set has no pelvis/abdomen/forearm/shin surface).
    const spec = bodyCapsuleSpec(names, discovered);
    const bodyDesc = spec.map((d) => ({
      bone: byName.get(d.bone),
      tailBone: byName.get(d.tailBone),
      radius: d.radiusFrac * H,
      up: d.upFrac ? d.upFrac * H : 0,
      part: d.part,
      owner: d.owner,
      boneName: d.bone,
      tailBoneName: d.tailBone,
      radiusFrac: d.radiusFrac,
    })).filter((d) => d.bone);

    this.byRoot.set(root, { id, chains, bodyDesc, H });
    if (chains.length) this.stats.attached++;
    else this.stats.noChains++;
    return chains.length;
  }

  /** Baked descriptor for one attached fighter (JSON-safe): the exact
      chains + capsules the solver runs, for audit/proof manifests. */
  descriptor(root) {
    const e = this.byRoot.get(root);
    if (!e) return null;
    return {
      id: e.id,
      heightM: Number(e.H.toFixed(4)),
      chains: e.chains.map((c) => ({
        key: c.key, kind: c.kind, side: c.side, pair: c.pair,
        upper: c.upper, fore: c.fore, hand: c.hand || null,
      })),
      capsules: e.bodyDesc.map((d) => ({
        bone: d.boneName, tailBone: d.tailBoneName, part: d.part,
        owner: d.owner, radiusFrac: d.radiusFrac,
      })),
    };
  }

  /** Roster audit: one row per attached fighter with measured counts. */
  audit() {
    return [...this.byRoot.values()].map((e) => ({
      id: e.id,
      chains: e.chains.length,
      chainKeys: e.chains.map((c) => c.key),
      capsules: e.bodyDesc.length,
      parts: [...new Set(e.bodyDesc.map((d) => d.part))].sort(),
    }));
  }

  _posedCapsules(entry, ownerOverride) {
    const out = [];
    for (const d of entry.bodyDesc) {
      if (!d.bone) continue;
      const a = worldPos(d.bone);
      if (d.up) {
        const q = new THREE.Quaternion();
        d.bone.getWorldQuaternion(q);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
        a[0] += up.x * d.up; a[1] += up.y * d.up; a[2] += up.z * d.up;
      }
      const b = d.tailBone ? worldPos(d.tailBone) : a;
      out.push({ a, b, r: d.radius, part: d.part, owner: ownerOverride || d.owner });
    }
    return out;
  }

  /** One frame for the live pair. fighters: [{root, char}, ...].
      Runs after the animation pose, before spring-bone hair/cloth.
      Self + floor + opponent capsules all solved in one pass. */
  update(fighters) {
    if (!this.enabled) return;
    const entries = fighters
      .map((f) => f && f.root && this.byRoot.get(f.root))
      .filter(Boolean);
    if (!entries.length) return;
    this.stats.frames++;
    let worstBefore = 0, worstAfter = 0, contacts = 0;

    entries.forEach((entry, i) => {
      const opponent = entries[1 - i];
      const body = this._posedCapsules(entry);
      if (opponent) body.push(...this._posedCapsules(opponent, 'opponent'));

      const chains = entry.chains.map((c) => {
        const joints = c.bones.map(worldPos);
        // No hand/foot bone: extend the fore segment as the distal joint.
        if (joints.length === 2) {
          const d = joints[1].map((v, k) => v - joints[0][k]);
          joints.push(joints[1].map((v, k) => v + d[k] * 0.6));
        }
        const r = SEGMENT_RADIUS[c.kind];
        return {
          key: c.key, kind: c.kind, bones: c.bones, joints,
          trim: c.pair > 1 ? 0.55 : c.kind === 'leg' ? 0.45 : 0.3,
          radii: [r.upper * entry.H, r.fore * entry.H],
        };
      });

      const r = solveLimbCollision(chains, body, { floorY: this.floorY, iterations: 32, modelId: entry.id });
      this.stats.jointAudit = r.jointAudit; // elbow/knee clamp audit per chain (Dec 26 lane B)
      worstBefore = Math.max(worstBefore, r.worstBefore); this.stats.worstPairBefore = r.worstPairBefore; this.stats.worstPairAfter = r.worstPairAfter;
      worstAfter = Math.max(worstAfter, r.worstAfter);
      contacts += r.contacts;

      // Write back: rotate each bone by the world-space rotation from
      // its current child direction to the corrected child direction,
      // capped per frame. Preserves twist/roll; distal hand/foot
      // bone itself is never rotated (no added ankle/wrist twist).
      for (const c of chains) {
        for (let j = 0; j < c.bones.length - 1; j++) {
          const bone = c.bones[j];
          const curChild = worldPos(c.bones[j + 1]);
          const head = worldPos(bone);
          const from = new THREE.Vector3(
            curChild[0] - head[0], curChild[1] - head[1], curChild[2] - head[2]).normalize();
          const to = new THREE.Vector3(
            c.joints[j + 1][0] - head[0],
            c.joints[j + 1][1] - head[1],
            c.joints[j + 1][2] - head[2]).normalize();
          const angle = from.angleTo(to);
          if (angle < 1e-5) continue;
          const dqWorld = new THREE.Quaternion().setFromUnitVectors(from, to);
          if (angle > MAX_CORRECTION_RAD) {
            dqWorld.slerp(new THREE.Quaternion(), 1 - MAX_CORRECTION_RAD / angle);
          }
          const parentQ = new THREE.Quaternion();
          if (bone.parent) bone.parent.getWorldQuaternion(parentQ);
          const local = parentQ.clone().invert()
            .multiply(dqWorld).multiply(parentQ).multiply(bone.quaternion);
          bone.quaternion.copy(local);
          bone.updateWorldMatrix(true, true);
        }
      }
    });

    this.stats.worstBefore = worstBefore;
    this.stats.worstAfter = worstAfter;
    this.stats.contacts = contacts;
  }
}
