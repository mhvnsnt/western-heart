/* ============================================================
   WESTERN HEART — Stage mechanics (breakable geometry)
   Pulled from the teardowns:
   • TEKKEN floor breaks (T7: Forgotten Realm, Brimstone & Fire,
     Devil's Pit): a heavy slam / bound on a cracked floor section
     shatters it — both fighters drop to a lower level, the slammed
     fighter eats bonus damage, the fight continues below.
   • TEKKEN wall breaks (TTT2/T7): a heavy hit that splats the
     opponent into a breakable wall shatters it — bounds extend,
     bonus damage (DOA "Danger Zone" style).
   • TEKKEN balcony breaks (T7 Jungle Outpost 2): same as a floor
     break off a ledge edge.
   • NO on-screen break text — Tekken shows breaks via destruction + camera, never a banner (UI immersion fix 2026-10-24).
   • DOA4/5/6 knock-through: power blows near breakable walls/floors
     burst INTO a new area — the transition IS the mechanic.
   Stage defs declare `breakables: [{type:'floor'|'wall'|'balcony',
   x, z, r, depth, ...}]`. Walls default ON for every stage (spirit
   barriers at ±wallDistance) unless the def sets `noWallBreak`.
   Breaks persist for the whole match (T7/DOA authentic) and reset on
   the next match.
   ============================================================ */
import * as THREE from 'three';
import { audio } from './audio.js';
import { DestructionSystem } from './destruction.js'; // voro++-based Voronoi fracture
import { debrisFadeOpacity, occlusionOpacityCap, pointSegmentDistance } from './fight-camera-math.js';
// NOTE (loadspeed lane): this module must NOT statically import
// fighter.js (setArenaLimit/setGroundY stream via lazy.js). The Game
// injects them: bindStage(stageDef, fx) with
// fx = { setArenaLimit, setGroundY }.

export const WALL_BREAK_BONUS = 8;   // DOA danger-zone style bonus damage
export const FLOOR_BREAK_BONUS = 12;  // T7 floor-break slam bonus
const WALL_EXTEND = 4.5;             // bounds grow past a broken wall

function _crackTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(20,8,4,0.95)'; x.lineWidth = 5;
  // radial cracks from the center, like a stressed floor panel
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + Math.random() * 0.3;
    x.beginPath(); x.moveTo(128, 128);
    let px = 128, py = 128;
    for (let k = 0; k < 5; k++) {
      px += Math.cos(a + (Math.random() - 0.5) * 0.7) * 26;
      py += Math.sin(a + (Math.random() - 0.5) * 0.7) * 26;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  x.strokeStyle = 'rgba(255,120,40,0.5)'; x.lineWidth = 2; // ember seams
  x.beginPath(); x.arc(128, 128, 120, 0, Math.PI * 2); x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function _shimmerTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
}

export class StageBreaks {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.group.name = 'stage-breaks';
    this.defs = [];
    this.stageDef = null;
    this.broken = new Set();
    this.groundY = 0;
    this._built = false;
    this._debris = [];
    this._pool = [];            // pooled burst particles (pre-built in _ensureBuilt, see PREBUILT BREAKS)
    this._barriers = new Map(); // id -> mesh
    this._zones = new Map();    // id -> mesh (floor/balcony markers)
    this._t = 0;
    this.fx = null; // injected { setArenaLimit, setGroundY } (see bindStage)
    // Procedural fracture engine (voro++ cell-by-plane-cuts Voronoi).
    // Breakable walls/floors register here; heavy hits accumulate
    // damage and the surface FRACTURES into shards on the killing hit.
    this.destruction = new DestructionSystem();
    this._fractures = []; // {group, shards, mat} — live shard meshes
    // GAP-FILL LANE 1 (2026-10-24): wall SPLAT record. The splat
    // STATE machine lives in fighter.js (_physics detection,
    // 'wallsplat' state, 3-hit drop in receiveHit); this module
    // only records the latest splat and its visual shake, so the
    // stage side can tell a splat apart from a break. A break
    // supersedes a splat (clearSplat on every break path).
    // PROPRIETARY NAME: NEEDS NAME (owner names it).
    this.splat = null; // {side, x, t} | null
  }

  /* Record a wall splat (called by fighter.js _physics when
     knockback reaches an unbroken wall). Record-only: no banner
     is added here — the splat's canon name is still NEEDS NAME,
     so no user-facing label is invented for it. */
  noteSplat(attacker, defender) {
    if (!defender || !defender.root) return;
    const x = defender.root.position.x;
    this.splat = { side: Math.sign(x) || 1, x, t: 0 };
    try { if (this.game.arena) this.game.arena.shake(0.3, 0.25); } catch (e) { /* arena optional */ }
  }
  clearSplat() { this.splat = null; }
  get splatActive() { return !!this.splat; }

  /* Bind to a stage at match start. Resets all break state. */
  bindStage(stageDef, fx) {
    if (fx) this.fx = fx;
    this.reset();
    this.stageDef = stageDef;
    const wallD = stageDef.dims.wallDistance;
    const defs = (stageDef.breakables || []).map((d) => ({ ...d }));
    if (!stageDef.noWallBreak) {
      defs.push({ type: 'wall', side: -1, x: -wallD });
      defs.push({ type: 'wall', side: 1, x: wallD });
    }
    this.defs = defs;
    // Register every breakable as a fracture surface up front (pure
    // data — no arena visuals needed). Heavy hits route through
    // DestructionSystem.damage(); the killing hit fractures it.
    for (const def of this.defs) {
      const id = this._id(def);
      if (def.type === 'wall') {
        this.destruction.registerSurface({
          id, kind: 'wall', w: stageDef.dims.depth + 4, h: 3.4,
          hp: 100, cells: 64, depth: 0.28,
        });
      } else { // floor / balcony weak zone: 2r × 2r slab
        const r = def.r || 2.5;
        this.destruction.registerSurface({
          id, kind: 'floor', w: r * 2, h: r * 2,
          hp: 100, cells: 48, depth: 0.25, fallDepth: def.depth || 6,
        });
      }
    }
    const scene = this.game.arena && this.game.arena.scene;
    if (scene && !this.group.parent) scene.add(this.group);
  }

  /* Full reset (new match / leaving the fight): visuals out, bounds back. */
  reset() {
    for (const d of this._debris) this.group.remove(d.mesh);
    this._debris = [];
    this._pool = [];
    for (const f of this._fractures) { this.group.remove(f.group); f.mat.dispose(); }
    this._fractures = [];
    this.destruction.reset();
    this._barriers.clear();
    this._zones.clear();
    this.group.clear();
    this.splat = null;
    this.broken.clear();
    this.defs = [];
    this.groundY = 0;
    this._built = false;
    if (this.fx) {
      this.fx.setGroundY(0);
      if (this.stageDef) this.fx.setArenaLimit(this.stageDef.dims.wallDistance);
    }
  }

  /* Per-round: NOT a reset — T7/DOA breaks persist for the whole match. */
  syncRound() {
    if (this.fx) this.fx.setGroundY(this.groundY);
  }

  /* Build breakable visuals lazily (stage content streams in async). */
  _ensureBuilt() {
    if (this._built || !this.stageDef) return;
    const arena = this.game.arena;
    if (!arena || !arena._stage || arena._stage.def.id !== this.stageDef.id) return;
    const tint = new THREE.Color(this.stageDef.swatch ? this.stageDef.swatch[1] : '#ff7a3c');
    for (const def of this.defs) {
      const id = this._id(def);
      if (def.type === 'wall') {
        const w = this.stageDef.dims.depth + 4, h = 3.4;
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({
            map: _shimmerTexture(), color: tint, transparent: true,
            opacity: 0.35, side: THREE.DoubleSide, depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        m.position.set(def.x, 1.7, 0);
        m.rotation.y = Math.PI / 2;
        m.userData.barrier = true;
        this.group.add(m);
        this._barriers.set(id, m);
      } else { // floor / balcony: visible cracked weak section
        const r = def.r || 2.5;
        const m = new THREE.Mesh(
          new THREE.CircleGeometry(r, 28),
          new THREE.MeshBasicMaterial({ map: _crackTexture(), transparent: true, opacity: 0.85, depthWrite: false })
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set(def.x || 0, 0.03, def.z || 0);
        this.group.add(m);
        this._zones.set(id, m);
        if (def.type === 'balcony') { // railing along the ledge edge
          const railMat = new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.85 });
          const wdt = (def.w || 4);
          for (let i = 0; i <= 4; i++) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), railMat);
            post.position.set((def.x || 0) - wdt / 2 + (i / 4) * wdt, 0.55, def.z || 0);
            post.castShadow = true;
            this.group.add(post);
            def._railPosts = def._railPosts || []; def._railPosts.push(post);
          }
          const rail = new THREE.Mesh(new THREE.BoxGeometry(wdt + 0.2, 0.1, 0.16), railMat);
          rail.position.set(def.x || 0, 1.12, def.z || 0);
          this.group.add(rail);
          (def._railPosts = def._railPosts || []).push(rail);
        }
      }
    }
    const addedLights = this._prebuildBreaks();
    this._built = true;
    // LAG FIX (owner 2026-11-11): these overlays appear mid-round, on the first frame after the stage content
    // streams in. Compile their shaders right here, for the composer target the fight is drawn into (scene.js
    // compileFor), so the next frame does not stall on it. When the pre-built breaks added lights, every lit
    // shader in the scene changes (three.js keys programs by light count): compile the whole scene now, once,
    // instead of letting the next frames recompile it piecemeal.
    try { if (arena.compileFor) arena.compileFor(addedLights ? undefined : this.group); } catch (e) { /* optional */ }
  }

  /* PREBUILT BREAKS (LAG FIX, owner 2026-11-11: "it's mostly in hits and inputs it's getting slow"). A break used
     to BUILD its visuals at the moment of the hit: a new floor disc and material, three new point lights (a change
     in the scene's light count makes three.js recompile EVERY lit shader: the fight froze on the break hit, for
     seconds on a phone), a new flat-shaded shard material (a shader nothing had compiled), and a new material per
     burst particle (tools/perf/sim_spike_probe.mjs measured the floor break at 19 ms of CPU before any of that GPU
     work). Everything a break shows now exists from stage build, compiled with the stage: the ember lights sit at
     intensity 0 (the light count never changes), the disc, wall chunks and glow are hidden, the shard material is
     compiled through a hidden probe mesh, burst particles come from a pool. The break only switches them on: the
     same look, nothing built at the hit. Returns true when lights were added. */
  _prebuildBreaks() {
    let addedLights = false;
    for (const def of this.defs) {
      const tint = def.type === 'wall' ? 0x8a7458 : def.type === 'balcony' ? 0x7a5a40 : 0x6a5a48;
      def._shardMat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.92, flatShading: true, transparent: true });
      const probe = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), def._shardMat);
      probe.visible = false;
      this.group.add(probe);
      if (def.type === 'floor' || def.type === 'balcony') {
        const r = def.r || 2.5, depth = def.depth || 6, fx = def.x || 0, fz = def.z || 0;
        const disc = new THREE.Mesh(
          new THREE.CircleGeometry(r + 7.5, 36),
          new THREE.MeshStandardMaterial({ color: def.type === 'floor' ? 0x241a14 : 0x1c1620, roughness: 0.95 })
        );
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(fx, -depth - 0.02, fz);   // = groundY - 0.02 once the level drops to -depth
        disc.receiveShadow = true;
        disc.visible = false;
        this.group.add(disc);
        def._disc = disc;
        if (def.type === 'floor') {
          def._embers = [];
          for (let i = 0; i < 3; i++) {
            const l = new THREE.PointLight(0xff6a2a, 0, 16, 2);   // dark until the break
            l.intensity = 0;
            const a = (i / 3) * Math.PI * 2;
            l.position.set(fx + Math.cos(a) * (r + 3.5), -depth + 2.2, fz + Math.sin(a) * (r + 3.5));
            this.group.add(l);
            def._embers.push(l);
          }
          addedLights = true;
        }
      } else if (def.type === 'wall') {
        const bx = def.x, dir = Math.sign(def.x) || 1;
        def._chunks = [];
        for (let i = 0; i < 5; i++) {
          const chunk = new THREE.Mesh(
            new THREE.BoxGeometry(0.4 + Math.random() * 0.6, 0.35 + Math.random() * 0.5, 0.45),
            new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.95, transparent: true, opacity: 1 })
          );
          chunk.position.set(bx + dir * (0.4 + Math.random() * 1.2), 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 4);
          chunk.rotation.set(Math.random(), Math.random() * 3, Math.random());
          chunk.castShadow = true;
          chunk.visible = false;
          this.group.add(chunk);
          def._chunks.push(chunk);
        }
        const glow = new THREE.Mesh(
          new THREE.PlaneGeometry(7, 4),
          new THREE.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
        );
        glow.position.set(bx + dir * 3.5, 2, 0);
        glow.rotation.y = Math.PI / 2;
        glow.visible = false;
        this.group.add(glow);
        def._glow = glow;
      }
    }
    // burst particles: enough for the biggest break (wall: 34 + 20) plus overlap with a second one
    const need = this.defs.length ? 64 : 0;
    while (this._pool.length < need) this._pool.push(this._newParticle());
    return addedLights;
  }

  _newParticle() {
    if (!this._particleGeo) this._particleGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const m = new THREE.Mesh(this._particleGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff), transparent: true }));
    m.visible = false;
    this.group.add(m);
    return m;
  }

  _id(def) { return `${def.type}:${def.side ?? ''}${def.x ?? ''},${def.z ?? ''}`; }

  update(dt) {
    this._t += dt;
    this._ensureBuilt();
    // shimmer pulse on unbroken barriers
    for (const [id, m] of this._barriers) {
      if (this.broken.has(id)) continue;
      m.material.opacity = 0.28 + Math.sin(this._t * 3.1 + m.position.x) * 0.1;
    }
    // Breach glow fades out and hides: it used to stay visible at
    // opacity 0.22 forever, a permanent additive plane at the breach
    // covering fighters who fought past the broken wall
    // (2026-12-22 smooth-match wall-break occlusion).
    for (const def of this.defs) {
      if (!def._glow || !(def._glowT > 0)) continue;
      def._glowT -= dt;
      def._glow.material.opacity = 0.22 * debrisFadeOpacity(def._glowT, 1.4);
      if (def._glowT <= 0) def._glow.visible = false;
    }
    // Camera-lane occlusion cap: debris/shards between the camera
    // and the fight centre fade to a ghost instead of covering the
    // fighters (industry FG occlusion handling; measured slabs
    // covering Tobi for seconds after the break, 2026-12-22).
    const cam = this.game.arena && this.game.arena.camera;
    const p1 = this.game.p1 && this.game.p1.root, p2 = this.game.p2 && this.game.p2.root;
    const lane = (cam && p1 && p2) ? {
      ax: cam.position.x, ay: cam.position.y, az: cam.position.z,
      bx: (p1.position.x + p2.position.x) / 2,
      by: (p1.position.y + p2.position.y) / 2 + 1.0,
      bz: (p1.position.z + p2.position.z) / 2,
    } : null;
    const laneCap = (x, y, z) => lane
      ? occlusionOpacityCap(pointSegmentDistance(x, y, z, lane.ax, lane.ay, lane.az, lane.bx, lane.by, lane.bz))
      : 1;
    // debris physics
    for (let i = this._debris.length - 1; i >= 0; i--) {
      const d = this._debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        if (d.pooled) { d.mesh.visible = false; this._pool.push(d.mesh); } else this.group.remove(d.mesh);
        this._debris.splice(i, 1); continue;
      }
      d.vel.y -= 18 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.spin * dt; d.mesh.rotation.z += d.spin * 0.7 * dt;
      // Fade over the last 1.2 s (was 0.6 s): breach chunks settled
      // opaque in the camera lane and covered the fighters after a
      // wall break (2026-12-22 smooth-match defect).
      d.mesh.material.opacity = Math.min(
        debrisFadeOpacity(d.life),
        laneCap(d.mesh.position.x, d.mesh.position.y, d.mesh.position.z));
      if (d.mesh.position.y < this.groundY - (d.depth || 0)) {
        d.mesh.position.y = this.groundY - (d.depth || 0);
        d.vel.set(0, 0, 0); d.spin = 0;
      }
    }
    // Voronoi fracture shards: integrate, sync meshes, drop the dead
    this.destruction.step(dt);
    for (let i = this._fractures.length - 1; i >= 0; i--) {
      const f = this._fractures[i];
      let minLife = Infinity;
      for (const sh of f.shards) {
        if (sh.life <= 0) {
          if (sh._mesh) { f.group.remove(sh._mesh); sh._mesh.geometry.dispose(); sh._mesh = null; }
          continue;
        }
        minLife = Math.min(minLife, sh.life);
        if (sh._mesh) {
          sh._mesh.position.set(sh.pos.x, sh.pos.y, sh.pos.z);
          sh._mesh.rotation.set(sh.rot.x, sh.rot.y, sh.rot.z);
        }
      }
      let cap = 1;
      if (lane) {
        const v = this._laneV || (this._laneV = new THREE.Vector3());
        for (const sh of f.shards) {
          if (!sh._mesh) continue;
          sh._mesh.getWorldPosition(v);
          cap = Math.min(cap, laneCap(v.x, v.y, v.z));
          if (cap <= 0.13) break;
        }
      }
      f.mat.opacity = Math.min(debrisFadeOpacity(minLife, 1.8), cap);
      if (minLife === Infinity) {
        this.group.remove(f.group); f.mat.dispose(); this._fractures.splice(i, 1);
      }
    }
  }

  _burst(x, y, z, color, n = 26, spread = 5, depth = 0) {
    for (let i = 0; i < n; i++) {
      // pooled (PREBUILT BREAKS): no new mesh or material at the hit; an empty pool grows by one
      const m = this._pool.pop() || this._newParticle();
      if (m.material.color && m.material.color.setHex) m.material.color.setHex(color);
      else m.material.color = color;
      m.material.opacity = 1;
      m.visible = true;
      m.position.set(x + (Math.random() - 0.5), y + Math.random() * 0.8, z + (Math.random() - 0.5) * 2);
      if (m.rotation && m.rotation.set) m.rotation.set(0, 0, 0);
      const a = Math.random() * Math.PI * 2;
      this._debris.push({
        mesh: m, life: 1.1 + Math.random() * 0.7, depth, pooled: true,
        vel: new THREE.Vector3(Math.cos(a) * spread * Math.random(), 3 + Math.random() * 5, Math.sin(a) * spread * Math.random()),
        spin: (Math.random() - 0.5) * 12,
      });
    }
  }

  _bonusDamage(defender, amount, attacker) {
    if (defender.dead) return 'ko';
    defender.hp = Math.max(0, defender.hp - amount);
    if (defender.hp <= 0) {
      const dir = Math.sign(defender.root.position.x - attacker.root.position.x) || 1;
      defender._knockout(dir);
      return 'ko';
    }
    return 'hit';
  }

  /**
   * Called from Game._resolveCombat after a landed hit. Evaluates every
   * unbroken surface: heavy hits near breakable geometry break it.
   */
  checkHit(attacker, defender, move, result) {
    if (!this.stageDef || !this.game || this.game.roundState !== 'fight') return;
    if (result !== 'hit' && result !== 'counter' && result !== 'ko') return;
    this._ensureBuilt();
    const px = defender.root.position.x, pz = defender.root.position.z;
    const heavy = (move.knock >= 4) || !!move.launch || result === 'ko';
    if (!heavy) return;
    for (const def of this.defs) {
      const id = this._id(def);
      if (this.broken.has(id)) continue;
      if (def.type === 'wall') {
        // slammed into the wall: at/near the bound on that side.
        // Damage routes through the fracture engine: one heavy hit
        // (100 dmg vs 100 hp) shatters it — Tekken-authentic — while
        // the pipeline supports accumulated damage later.
        if (Math.sign(px) === def.side && Math.abs(px) >= Math.abs(def.x) - 0.9) {
          const res = this.destruction.damage(id, 100, { x: -pz, y: 1.0 - 1.7 });
          if (res.fractured) this._breakWall(def, id, attacker, defender, res.shards);
          return;
        }
      } else {
        // floor / balcony: slam-class hit landing inside the weak zone.
        // Must match receiveHit's actual knockdown (knock >= 6 / launch / KO /
        // counter+knockdown). A T8 `knockdown` flag on a standing kick (Pantera
        // 4 → 4~t8.king, knock 5) is not a T7 floor-break slam; treating it as
        // one added FLOOR_BREAK_BONUS (12 HP) outside receiveHit on a mid/high RK.
        const slam = (move.knock >= 6) || !!move.launch || result === 'ko'
          || (result === 'counter' && !!move.knockdown);
        if (!slam) continue;
        const dx = px - (def.x || 0), dz = pz - (def.z || 0);
        const r = def.r || 2.5;
        if (dx * dx + dz * dz <= r * r) {
          const fx0 = def.x || 0, fz0 = def.z || 0;
          const res = this.destruction.damage(id, 100, { x: px - fx0, y: -(pz - fz0) });
          if (!res.fractured) return;
          if (def.type === 'balcony') this._breakBalcony(def, id, attacker, defender, res.shards);
          else this._breakFloor(def, id, attacker, defender, res.shards);
          return;
        }
      }
    }
  }

  /* ---------------- break sequences ---------------- */

  /**
   * Spawn Voronoi fracture shards from the destruction engine.
   * shards: plain shard data (surface-local frame, see destruction.js).
   * mount: {pos:[x,y,z], rotX, rotY} mapping the surface-local frame
   *        into world space.
   */
  _spawnShards(shards, mount, tint, preMat = null) {
    if (!shards || !shards.length) return;
    const group = new THREE.Group();
    group.position.set(mount.pos[0], mount.pos[1], mount.pos[2]);
    group.rotation.set(mount.rotX || 0, mount.rotY || 0, 0);
    // PREBUILT BREAKS: the def's shard material, compiled with the stage (same colour / roughness / flat shading)
    const mat = preMat || new THREE.MeshStandardMaterial({
      color: tint, roughness: 0.92, flatShading: true, transparent: true,
    });
    mat.opacity = 1;
    for (const sh of shards) {
      const shape = new THREE.Shape(sh.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: sh.depth, bevelEnabled: false });
      // recenter: geometry vertices are surface-local, mesh origin is the
      // shard centroid (sh.pos) so rotation pivots correctly
      geo.translate(-sh.pos.x, -sh.pos.y, -sh.depth / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.position.set(sh.pos.x, sh.pos.y, sh.pos.z);
      mesh.rotation.set(sh.rot.x, sh.rot.y, sh.rot.z);
      group.add(mesh);
      sh._mesh = mesh;
    }
    this.group.add(group);
    this._fractures.push({ group, shards, mat });
  }

  _breakWall(def, id, attacker, defender, shards) {
    this.clearSplat(); // break supersedes any recorded splat
    this.broken.add(id);
    const bar = this._barriers.get(id);
    if (bar) bar.visible = false;
    const bx = def.x, tint = 0xffb060;
    this._burst(bx, 1.6, 0, tint, 34, 6);
    this._burst(bx, 0.6, 0, 0x6a5a48, 20, 4);
    // Voronoi fracture: the wall itself shatters into shards
    this._spawnShards(shards, { pos: [bx, 1.7, 0], rotY: Math.PI / 2 }, 0x8a7458, def._shardMat);
    // DOA knock-through: the wall is GONE — bounds extend into the new area
    const newLimit = Math.abs(def.x) + WALL_EXTEND;
    if (this.fx) this.fx.setArenaLimit(newLimit);
    // breach dressing: broken chunks + glow beyond the breach (the "new area")
    const dir = Math.sign(def.x);
    // REAL debris physics (owner t374u 2026-11-05): breach chunks must
    // fall / collide / settle via the existing _debris integrator — never
    // static "cracked" props that float in place. Voronoi shards already
    // use DestructionSystem gravity; these dressing chunks join _debris.
    for (let i = 0; i < 5; i++) {
      // PREBUILT BREAKS: the chunks were built (hidden) with the stage; a def built without them builds them here
      let chunk = def._chunks && def._chunks[i];
      if (chunk) { chunk.visible = true; chunk.material.opacity = 1; }
      else {
        chunk = new THREE.Mesh(
          new THREE.BoxGeometry(0.4 + Math.random() * 0.6, 0.35 + Math.random() * 0.5, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.95, transparent: true, opacity: 1 })
        );
        chunk.position.set(bx + dir * (0.4 + Math.random() * 1.2), 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 4);
        chunk.rotation.set(Math.random(), Math.random() * 3, Math.random());
        chunk.castShadow = true;
        this.group.add(chunk);
      }
      this._debris.push({
        mesh: chunk,
        life: 1.8 + Math.random() * 0.8,
        depth: 0,
        vel: new THREE.Vector3(
          dir * (2 + Math.random() * 4),
          3 + Math.random() * 4,
          (Math.random() - 0.5) * 3,
        ),
        spin: (Math.random() - 0.5) * 10,
      });
    }
    if (def._glow) { def._glow.visible = true; def._glow.material.opacity = 0.22; }
    else {
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 4),
        new THREE.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      glow.position.set(bx + dir * 3.5, 2, 0);
      glow.rotation.y = Math.PI / 2;
      this.group.add(glow);
      def._glow = glow;
    }
    def._glowT = 1.4; // update() fades it out + hides it (occlusion fix)
    const bonus = this._bonusDamage(defender, WALL_BREAK_BONUS, attacker);
    const g = this.game;
    g.arena.shake(0.55, 0.45);
    g._hitStop = Math.max(g._hitStop || 0, 0.14);
    try { audio.grab(); } catch (e) {}
    if (bonus === 'ko') g.rage.onHitKO(attacker, defender);
    console.log(`[WH] stage break: wall (${def.side < 0 ? 'P1' : 'P2'} side) — bounds now ±${newLimit.toFixed(1)}`);
  }

  _breakFloor(def, id, attacker, defender, shards) {
    this.clearSplat();
    this.broken.add(id);
    const zone = this._zones.get(id);
    if (zone) zone.visible = false;
    const fx = def.x || 0, fz = def.z || 0, r = def.r || 2.5;
    const depth = def.depth || 6;
    this._burst(fx, 0.4, fz, 0x8a7a68, 30, 5, depth);
    this._burst(fx, 0.2, fz, 0xff7a30, 14, 3, depth);
    // Voronoi fracture: the floor slab shatters, shards drop to the level below
    this._spawnShards(shards, { pos: [fx, 0.05, fz], rotX: -Math.PI / 2 }, 0x6a5a48, def._shardMat);
    // T7 floor break: the level drops — physics ground moves down, both
    // fighters fall through the hole, the fight continues below.
    this.groundY = -(depth);
    if (this.fx) this.fx.setGroundY(this.groundY);
    // lower-tier dressing: dark stone disc + ember lights (the level below). PREBUILT BREAKS: both exist from stage
    // build (disc hidden, embers at intensity 0), so the break adds no light and no shader; a def built without
    // them (stage not streamed in yet) builds them here as before.
    if (def._disc) def._disc.visible = true;
    else {
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(r + 7.5, 36),
        new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.95 })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(fx, this.groundY - 0.02, fz);
      disc.receiveShadow = true;
      this.group.add(disc);
    }
    if (def._embers) for (const l of def._embers) l.intensity = 14;
    else {
      for (let i = 0; i < 3; i++) {
        const l = new THREE.PointLight(0xff6a2a, 14, 16, 2);
        const a = (i / 3) * Math.PI * 2;
        l.position.set(fx + Math.cos(a) * (r + 3.5), this.groundY + 2.2, fz + Math.sin(a) * (r + 3.5));
        this.group.add(l);
      }
    }
    const bonus = this._bonusDamage(defender, FLOOR_BREAK_BONUS, attacker);
    const g = this.game;
    g.arena.shake(0.7, 0.6);
    g._hitStop = Math.max(g._hitStop || 0, 0.18);
    try { audio.ko(); } catch (e) {}
    if (g.ui && g.ui.updateHP && g.p1 && g.p2) g.ui.updateHP(g.p1, g.p2);
    if (bonus === 'ko') g.rage.onHitKO(attacker, defender);
    console.log(`[WH] stage break: floor at (${fx},${fz}) — dropped to y=${this.groundY}`);
  }

  _breakBalcony(def, id, attacker, defender, shards) {
    this.clearSplat();
    this.broken.add(id);
    const zone = this._zones.get(id);
    if (zone) zone.visible = false;
    // railing shatters outward
    for (const post of def._railPosts || []) {
      this._debris.push({
        mesh: post, life: 1.4, depth: def.depth || 6,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 3, (Math.random() - 0.5) * 3),
        spin: (Math.random() - 0.5) * 10,
      });
      if (!post.parent) this.group.add(post);
    }
    def._railPosts = [];
    const fx = def.x || 0, fz = def.z || 0, r = def.r || 2.5;
    const depth = def.depth || 6;
    this._burst(fx, 1.0, fz, 0x7a5a40, 26, 5, depth);
    // Voronoi fracture: the balcony slab shatters outward
    this._spawnShards(shards, { pos: [fx, 1.0, fz], rotX: -Math.PI / 2 }, 0x7a5a40, def._shardMat);
    this.groundY = -(depth);
    if (this.fx) this.fx.setGroundY(this.groundY);
    if (def._disc) def._disc.visible = true;   // PREBUILT BREAKS
    else {
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(r + 7.5, 36),
        new THREE.MeshStandardMaterial({ color: 0x1c1620, roughness: 0.95 })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(fx, this.groundY - 0.02, fz);
      disc.receiveShadow = true;
      this.group.add(disc);
    }
    const bonus = this._bonusDamage(defender, FLOOR_BREAK_BONUS, attacker);
    const g = this.game;
    g.arena.shake(0.7, 0.6);
    g._hitStop = Math.max(g._hitStop || 0, 0.18);
    try { audio.ko(); } catch (e) {}
    if (g.ui && g.ui.updateHP && g.p1 && g.p2) g.ui.updateHP(g.p1, g.p2);
    if (bonus === 'ko') g.rage.onHitKO(attacker, defender);
    console.log(`[WH] stage break: balcony at (${fx},${fz}) — dropped to y=${this.groundY}`);
  }
}
