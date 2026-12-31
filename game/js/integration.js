/* ============================================================
   WESTERN HEART — integration boot (worker 22, 2026-10-22)
   Wires the newly-vendored open-source systems into the game:

     physics.js      cannon-es          rigid bodies, debris, KO tumble
     hitdetect.js    three-mesh-bvh     BVH precision hit layer (verify)
     springbones.js  WH-original       runtime jiggle (verlet chains)
     hitfx-nebula.js three-nebula       JSON particle hit effects
     fx/particles.js   effekseer 1.80.7  GPU particle runtime (.efkefc)
     fx/hit-effects.js unified hit FX    Effekseer + nebula fallback
     fx/soulurge-fx.js Soul Urge cues    Effekseer ignition/aura/smash
     labels3d.js     troika-three-text  3D nameplates / damage numbers
     camdirector.js  camera-controls    cutscene + photo-mode camera
     lipsync-player.js WH-original      mouth-cue playback (voice lane)
     story/cinematic-director.js WH-original + inkjs   keyframe sequences,
      trigger graph (flags/zones/timers/dialogue), ink narrative branches
     story/brawler-camera.js   WH-original   multi-target brawler camera
      (N-target frustum fit on the PR #851 CameraRig math; opt-in)
     story/navmesh.js          WH-original + yuka   NavMesh pathfinding,
      grunt pursue/flank/swarm (Yuka lane: pathfinding only — combat
      state machines belong to the other Yuka track, issue #866)
     story/dialogue-fsm.js     WH-original   combat-reactive banter FSM
      (damage/HP/wave events; LLM/Inworld behind an optional seam)

   Design: every system lazy-loads with try/catch. If any vendor file
   fails, the game keeps running — the system is simply absent from
   window.WHIntegration. No system here is on the combat-critical path.

   Loaded from game/index.html as a plain module script AFTER main.js.
   ============================================================ */

const WHIntegration = {
  ready: false,
  systems: {},   // name -> instance
  failed: {},    // name -> error message
};

/* Fight nameplates over the fighters and floating damage numbers are OPT-IN (2026-11-01): Tekken shows names and
   damage in the HUD, never over the fighters (owner law "build it like the real game", AGENTS.md: UI extras "only
   where it's appropriate or in the settings menu"). The labels system itself stays on (cutscene banners).
   Turn them on with ?labels=1 or localStorage wh_fight_labels = '1'. */
const FIGHT_LABELS = (() => {
  try { return new URLSearchParams(location.search).get('labels') === '1' || localStorage.getItem('wh_fight_labels') === '1'; }
  catch (e) { return false; }
})();

async function tryInit(name, path, initFn) {
  try {
    const mod = await import(path);
    const inst = await initFn(mod);
    WHIntegration.systems[name] = inst;
    console.info(`[WHIntegration] ${name} ready`);
    return inst;
  } catch (e) {
    WHIntegration.failed[name] = String(e && e.message || e);
    console.warn(`[WHIntegration] ${name} unavailable:`, e);
    return null;
  }
}

function waitForGame() {
  return new Promise((resolve) => {
    if (window.__game && window.__game.arena && window.__game.arena.scene) {
      resolve(window.__game);
      return;
    }
    const t = setInterval(() => {
      if (window.__game && window.__game.arena && window.__game.arena.scene) {
        clearInterval(t);
        resolve(window.__game);
      }
    }, 500);
    setTimeout(() => { clearInterval(t); resolve(window.__game || null); }, 15000);
  });
}

async function boot() {
  const game = await waitForGame();
  if (!game) {
    console.warn('[WHIntegration] no game found; systems idle');
    window.WHIntegration = WHIntegration;
    return;
  }
  const scene = game.arena.scene;
  const camera = game.arena.camera;

  // 1. Physics (cannon-es): arena props + debris + KO tumble.
  await tryInit('physics', './physics.js', async (m) => {
    const p = new m.WHPhysics();
    await p.init(scene);
    // Register knockable arena props (meshes flagged by stages).
    scene.traverse((o) => { if (o.isMesh && o.userData.whProp) p.addProp(o, o.userData.whProp); });
    return p;
  });

  // 2. Hit detection precision layer (three-mesh-bvh, verify mode).
  await tryInit('hitdetect', './hitdetect.js', async (m) => {
    const h = new m.WHHitDetect();
    await h.init();
    return h;
  });

  // 3. Runtime secondary motion (owner Dec 30: jiggle everywhere,
  // industry-standard single-driver ownership). jiggle.js owns
  // soft-tissue bones (breast/butt/belly/thigh-fat) with squeeze
  // anti-clip; springbones.js owns hair/cloth/tail/accessory
  // chains and excludes jiggle-claimed bones. Per frame, after the
  // pose: limb collision -> jiggle -> springbones -> render.
  const springs = await tryInit('springbones', './springbones.js', async (m) => {
    return new m.WHSpringBones();
  });
  const jiggleMod = await tryInit('jiggle', './jiggle.js', async (m) => {
    const rigs = new Map();   // slot key -> { root, rig, springChains }
    return {
      rigs,
      attach(key, root) {
        const prev = rigs.get(key);
        if (prev && prev.root === root) return prev;
        if (prev) {
          prev.rig.dispose();
          if (springs) springs.removeChainsForRoot(prev.root);
        }
        const rig = m.JiggleRig.fromMesh(root, 'auto');
        rig.setIntensity('natural');
        const springChains = springs
          ? springs.autoDiscover(root, { exclude: rig.claimedBones }) : 0;
        const entry = { root, rig, springChains };
        rigs.set(key, entry);
        return entry;
      },
      update(dt) { for (const e of rigs.values()) e.rig.update(dt); },
      info() {
        const out = {};
        for (const [key, e] of rigs) {
          out[key] = {
            softTissueBones: e.rig.activeBones,
            families: e.rig.families,
            springChains: e.springChains,
          };
        }
        return out;
      },
    };
  });

  // 3b. Universal limb self-collision (owner Dec 23-24: Chatur arms
  // through herself; no clip self/floor/opponent, all models).
  // Capsule spec baked in game/data/limb-collision-baked.json,
  // applied to every spawned fighter; runs before springbones so
  // hair/cloth collide against corrected arms. Ryusan approved
  // perfect Dec 24 — clean poses are untouched by construction.
  const limbCollision = await tryInit('limbcollision', './limb-collision-three.js', async (m) => {
    return new m.WHLimbCollision();
  });

  // 4. Particle hit FX (three-nebula). Replaces _spawnImpact when present.
  await tryInit('hitfx', './hitfx-nebula.js', async (m) => {
    const fx = new m.WHHitFX();
    await fx.init(scene, game.arena.renderer);
    return fx;
  });

  // 4b. Effekseer particle runtime (1.80.7, MIT). Premium hit + Soul Urge
  // FX drawn over the scene from real .efkefc effect files. A failed
  // load leaves everything on the nebula fallback — combat unaffected.
  const efx = await tryInit('efx', './fx/particles.js', async (m) => {
    const fx = new m.WHEffekseerFX();
    await fx.init(game.arena.renderer);
    return fx.ready ? fx : null;
  });

  // 4c. Unified hit effects: Effekseer primary, nebula fallback
  // (dust/surge + Effekseer-unavailable cases).
  const hits = await tryInit('hits', './fx/hit-effects.js', async (m) => {
    const h = new m.WHHitEffects();
    await h.init(efx, WHIntegration.systems.hitfx || null);
    return h;
  });

  // 4d. Soul Urge visual cues (Effekseer ignition/aura/smash).
  const surgefx = await tryInit('surgefx', './fx/soulurge-fx.js', async (m) => {
    const s = new m.WHSoulUrgeFX();
    await s.init(efx);
    return s;
  });

  // 5. 3D labels (troika).
  await tryInit('labels', './labels3d.js', async (m) => {
    const l = new m.WHLabels();
    await l.init(scene);
    return l;
  });

  // 6. Camera director (cutscenes + photo mode). Needs the canvas.
  await tryInit('camdirector', './camdirector.js', async (m) => {
    const d = new m.WHCamDirector();
    const canvas = game.arena.renderer && game.arena.renderer.domElement;
    await d.init(camera, canvas || document.body);
    return d;
  });

  // 7. Lip-sync player (mouth cues from the voice lane).
  await tryInit('lipsync', './lipsync-player.js', async (m) => {
    return new m.WHLipSyncPlayer();
  });

  // 8. Chrono grapple joint-constraint subsystem (Track 4, 2026-10-23):
  //    deterministic joint locks / submission chains / torque nodes for
  //    the ground game. Sleeps while idle (zero cost). The fight state
  //    machine calls grapple.stepCombat(fixedDt, inputs) on the combat
  //    tick; this loop only runs the cosmetic joint solve for the servo
  //    layer via getServoTargets() → PhysicsServo PD controllers.
  await tryInit('grapple', './chrono-grapple.js', async (m) => {
    return new m.ChronoGrapple();
  });

  // 9. Cinematic director (Track 7): keyframe sequences + trigger
  // graph + ink narrative for story mode / Heart and Mind Within.
  await tryInit('cinematic', './story/cinematic-director.js', async (m) => {
    const d = new m.WHCinematicDirector();
    d.onDialogue = (prompt) => {
      window.dispatchEvent(new CustomEvent('wh-dialogue', { detail: prompt }));
    };
    return d;
  });

  // 10. Brawler camera (Track 7): multi-target N-fighter framing built
  // on the PR #851 CameraRig math. Opt-in — the fight camera keeps
  // running unless enable() is called (Heart and Mind Within
  // phase-2 density, cutscene push-ins via setFraming).
  await tryInit('brawlerCam', './story/brawler-camera.js', async (m) => {
    const bc = new m.WHBrawlerCamera().attach(camera);
    bc.setTargets([]);
    bc.setTargetProvider = (fn) => { bc._provider = fn; };
    // Default provider: the two fighters + any heartmind grunt squad.
    bc.setTargetProvider(() => {
      const ts = [];
      for (const key of ['p1', 'p2']) {
        const f = game[key];
        if (f && f.root) ts.push(m.WHBrawlerCamera.targetOf(f.root, key === 'p1' ? 2 : 1.5));
      }
      const hm = window.__heartmind;
      if (hm && hm.squad && hm.squad.grunts) {
        for (const g of hm.squad.grunts) ts.push({ pos: g.pos, weight: 1 });
      }
      return ts;
    });
    // THREE.Raycaster wall clamp against arena collidables (opt-in:
    // heartmind sets the collidable list for tight spaces).
    try {
      const { Raycaster, Vector3 } = await import('three');
      const ray = new Raycaster();
      bc.setObstacleTester((origin, dir, maxDist) => {
        const list = bc._collidables;
        if (!list || !list.length) return null;
        ray.set(new Vector3(origin.x, origin.y, origin.z), new Vector3(dir.x, dir.y, dir.z));
        ray.far = maxDist;
        const hits = ray.intersectObjects(list, false);
        return hits.length ? hits[0].distance : null;
      });
      void Vector3;
    } catch { /* raycast clamp unavailable; camera still frames */ }
    return bc;
  });

  // 11. NavMesh pathfinding (Track 7, Yuka lane: pathfinding only).
  await tryInit('navmesh', './story/navmesh.js', async (m) => {
    const z = new m.WHNavZoneSet();
    const api = {
      zones: z,
      /* Build a walkable zone from the stage's floor rects.
         Heart and Mind Within phase-2 calls this per stage. */
      async buildStageZone(zoneId, rects) {
        const nm = new m.WHNavMesh();
        await nm.init();
        nm.buildFromRects(rects);
        z.addZone(zoneId, nm);
        return nm;
      },
      makeSquad: (zoneId, opts) => {
        const nm = z.zones.get(zoneId);
        return nm ? new m.WHSquad(nm, opts) : null;
      },
    };
    return api;
  });

  // 12. Combat-reactive dialogue FSM (Track 7). Lines come from the
  // game's canon banter data; the FSM only selects. Emits through
  // onLine + a 'wh-dialogue-line' CustomEvent the UI binds to.
  await tryInit('dialogue', './story/dialogue-fsm.js', async (m) => {
    const fsm = new m.WHDialogueFSM();
    fsm.onLine = (rec) => {
      window.dispatchEvent(new CustomEvent('wh-dialogue-line', { detail: rec }));
    };
    try {
      const banter = await import('./versus-banter.js');
      if (banter.VERSUS_BANTER) {
        // Seed from existing canon banter; per-pair wiring happens
        // when a fight's pair key is known (see bindFight below).
        fsm._banterTable = banter.VERSUS_BANTER;
      }
    } catch { /* banter data optional */ }
    fsm.bindFight = (p1Id, p2Id) => {
      fsm.resetFight();
      if (fsm._banterTable) {
        const key = [p1Id, p2Id].sort().join('|');
        fsm.registerBeats(fsm._banterTable, 'fightStart', key);
      }
    };
    return fsm;
  });


  WHIntegration.ready = true;
  window.WHIntegration = WHIntegration;

  // ---- per-frame updates (own rAF; never touches the combat step) ----
  let last = performance.now();
  const seenFighters = new Map();   // slot key -> fighter root attached
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const S = WHIntegration.systems;
    try {
      if (S.physics) S.physics.step(dt);
      if (S.grapple) S.grapple.update(dt);
      if (S.cinematic) S.cinematic.update(dt, {
        playerPos: game.p1 && game.p1.root ? game.p1.root.position : undefined,
      });
      if (S.brawlerCam && S.brawlerCam.enabled) {
        if (S.brawlerCam._provider) {
          try { S.brawlerCam.setTargets(S.brawlerCam._provider()); } catch { /* keep last */ }
        }
        S.brawlerCam.update(dt);
      }
      if (S.hitfx) S.hitfx.update(dt);
      if (S.efx) S.efx.tick(dt);
      if (S.hits) S.hits.update(dt);
      if (S.surgefx) S.surgefx.update(dt);
      // Attach secondary motion + nameplates to spawned fighters.
      // Root identity is the key: a fighter/attire swap re-attaches
      // (old jiggle rig disposed, old spring chains dropped).
      for (const key of ['p1', 'p2']) {
        const f = game[key];
        if (f && f.root && seenFighters.get(key) !== f.root) {
          seenFighters.set(key, f.root);
          if (S.jiggle && jiggleMod) {
            const e = S.jiggle.attach(key, f.root);
            console.info(`[WHIntegration] secondary on ${f.char && f.char.id}: ` +
              `${e.rig.activeBones.length} soft-tissue bone(s) ${JSON.stringify(e.rig.families)}, ` +
              `${e.springChains} spring chain(s)`);
          } else if (S.springbones && springs) {
            const n = S.springbones.autoDiscover(f.root);
            if (n) console.info(`[WHIntegration] ${n} spring chain(s) on ${f.char && f.char.id}`);
          }
          if (S.limbcollision && limbCollision) {
            const n = S.limbcollision.attach(f.root, f.char && f.char.id);
            console.info(`[WHIntegration] ${n} limb-collision chain(s) on ${f.char && f.char.id}`);
          }
          if (S.labels && f.char && FIGHT_LABELS) {
            S.labels.nameplate(f.root, f.char.name || f.char.id || key.toUpperCase());
          }
        }
      }
      if (S.limbcollision) S.limbcollision.update([game.p1, game.p2]);
      if (S.jiggle) S.jiggle.update(dt);
      if (S.springbones) S.springbones.update(dt, now / 1000);
      if (S.labels) S.labels.update(dt, camera);
      if (S.camdirector) S.camdirector.update(dt);
      if (S.lipsync) S.lipsync.update();
    } catch (e) {
      console.warn('[WHIntegration] frame error (non-fatal):', e);
    }
  }
  requestAnimationFrame(frame);

  // ---- combat hooks: patch Game.prototype (no game.js edit needed) ----
  // _spawnImpact: nebula FX + physical debris replace/augment the sprite burst.
  // _resolveCombat: after a hit lands, run the BVH verify + damage numbers.
  try {
    const gameMod = await import('./game.js');
    const Gp = gameMod.Game && gameMod.Game.prototype;
    if (Gp) {
      if (Gp._spawnImpact && !Gp._whPatchedImpact) {
        const orig = Gp._spawnImpact;
        Gp._whPatchedImpact = true;
        // Layering (tool-unification law): the game's HitFX (game/js/hitfx.js)
        // owns the hit spark / ring / flash / hitstop presentation.
        // Effekseer (WHHitEffects, game/js/fx/hit-effects.js) ADDS premium
        // GPU particle richness — impact/heavy/ko/block through real
        // .efkefc effects, nebula fallback for dust/surge and for any
        // case where Effekseer is unavailable. Never replaces.
        Gp._spawnImpact = function (x, y, z, color, scale) {
          const r = orig.call(this, x, y, z, color, scale);
          const S = WHIntegration.systems;
          try {
            // Effekseer/nebula layering now happens in the HitFX.spawn
            // wrap below (orig -> hitfx.spawn), so _spawnImpact must not
            // spawn it again here (double burst). Physics debris stays.
            if (S.physics) {
              S.physics.debris({ x, y, z }, { color, count: 5, power: 4 + scale * 2 });
              S.physics.blast({ x, y, z }, { radius: 1.6, power: 3 * scale });
            }
          } catch (e) { console.warn('[WHIntegration] impact hook', e); }
          return r;
        };
      }
      if (Gp._resolveCombat && !Gp._whPatchedCombat) {
        const origC = Gp._resolveCombat;
        Gp._whPatchedCombat = true;
        Gp._resolveCombat = function (attacker, defender) {
          const hpBefore = defender.hp;
          const r = origC.call(this, attacker, defender);
          try {
            const S = WHIntegration.systems;
            const dealt = Math.max(0, hpBefore - defender.hp);
            if (dealt > 0 || defender.hp <= 0) {
              if (S.hitdetect && S.hitdetect.mode !== 'off') {  // opt-in tuning instrument (hitdetect.js)
                S.hitdetect.verify(attacker.root, defender.root, true, null, {
                  move: attacker.attackName, dealt,
                });
              }
              if (S.labels && dealt > 0 && FIGHT_LABELS) {
                const p = defender.root.position;
                S.labels.damageNumber(p.x, p.y + 1.8, p.z, Math.round(dealt));
              }
              if (defender.hp <= 0 && S.physics && defender.root) {
                S.physics.koTumble(defender.root);
              }
              // (KO hit-FX already fired through the _spawnImpact patch above.)
            }
          } catch (e) { console.warn('[WHIntegration] combat hook', e); }
          return r;
        };
      }
      // Actual hit effects (Dec 25 correction, Muse Fringe): normal
      // contact in game.js calls hitfx.spawn directly and bypassed the
      // Effekseer layer. Wrap HitFX.spawn so EVERY contact also layers
      // the existing Effekseer effects (ToonHit/Light/Blow via
      // WHHitEffects kinds) alongside the spark stack. No new effects;
      // PR #2162 procedural templates are UNUSED_DO_NOT_USE. Per-character
      // selection (hit-effects-actual.js, wh_hit_effects_actual_v1) can
      // pick a single existing layer or none; default = actual mapping.
      try {
        const [hitfxMod, actualMod] = await Promise.all([
          import('./hitfx.js'), import('./hit-effects-actual.js')]);
        const Hp = hitfxMod.HitFX && hitfxMod.HitFX.prototype;
        if (Hp && !Hp._whPatchedSpawn) {
          Hp._whPatchedSpawn = true;
          const origSpawn = Hp.spawn;
          Hp.spawn = function (type, x, y, z, opts = {}) {
            const r = origSpawn.call(this, type, x, y, z, opts);
            try {
              const S = WHIntegration.systems;
              const sel = actualMod.selectionFor(opts.charId);
              const rc = actualMod.resolveContact(type,
                { color: opts.color, scale: opts.scale || 1, selection: sel });
              if (rc.effekseerKind) {
                if (sel.effekseerLayer !== 'actual' && S.efx && S.efx.ready) {
                  S.efx.play(sel.effekseerLayer, x, y, z, { scale: rc.scale, color: rc.color });
                } else if (S.hits) {
                  S.hits.spawn(x, y, z, rc.color, rc.scale, rc.effekseerKind);
                } else if (S.hitfx && rc.scale >= 0.9) {
                  S.hitfx.spawn(x, y, z, rc.color, rc.scale);
                }
              }
            } catch (e) { console.warn('[WHIntegration] hitfx layer', e); }
            return r;
          };
        }
        // Kick wind trail: existing WHHitEffects.trailStart (Blow1) had
        // no caller. Wire it on a successful kick, anchored to a foot/
        // ankle bone when the rig exposes one, else the fighter root.
        const fighterMod = await import('./fighter.js');
        const Fp = fighterMod.Fighter && fighterMod.Fighter.prototype;
        if (Fp && Fp.tryAttack && !Fp._whPatchedKickTrail) {
          Fp._whPatchedKickTrail = true;
          const origTry = Fp.tryAttack;
          Fp.tryAttack = function (name) {
            const r = origTry.call(this, name);
            try {
              const S = WHIntegration.systems;
              if (r && name === 'kick' && S.hits &&
                  actualMod.selectionFor(this.char && this.char.id).kickTrail !== 'none') {
                const bones = this.bones || {};
                const key = Object.keys(bones).find((k) => /foot|ankle/i.test(k));
                const anchor = (key && bones[key]) || this.root;
                const id = anchor && S.hits.trailStart(anchor);
                if (id != null) setTimeout(() => { try { S.hits.trailStop(id); } catch (e) {} }, 400);
              }
            } catch (e) { /* trail is presentation only */ }
            return r;
          };
        }
      } catch (e) { console.warn('[WHIntegration] actual hit effects hook', e); }
      console.info('[WHIntegration] Game.prototype hooks installed');

      // ---- Soul Urge FX hooks (prototype patches — no soulurge.js /
      // fighter.js edits). Ignition burst + aura loop on activate,
      // aura off on expire, cinematic burst on Urge Smash, wind on
      // Urge Dash.
      try {
        const suMod = await import('./soulurge.js');
        const Sp = suMod.SoulUrge && suMod.SoulUrge.prototype;
        if (Sp && !Sp._whFxPatched) {
          Sp._whFxPatched = true;
          const oAct = Sp.activate, oExp = Sp._expire, oSmash = Sp.urgeSmashHit;
          Sp.activate = function (f, id, pips, time) {
            const r = oAct.call(this, f, id, pips, time);
            try {
              const S = WHIntegration.systems;
              if (r && S.surgefx && f) S.surgefx.onActivate(f);
            } catch (e) {}
            return r;
          };
          Sp._expire = function (f, id) {
            try {
              const S = WHIntegration.systems;
              if (S.surgefx && f) S.surgefx.onExpire(f);
            } catch (e) {}
            return oExp.call(this, f, id);
          };
          Sp.urgeSmashHit = function (attacker, hb) {
            try {
              const S = WHIntegration.systems;
              if (S.surgefx && attacker) S.surgefx.onSmash(attacker);
            } catch (e) {}
            return oSmash.call(this, attacker, hb);
          };
          console.info('[WHIntegration] SoulUrge FX hooks installed');
        }
        const fMod = await import('./fighter.js');
        const Fp = fMod.Fighter && fMod.Fighter.prototype;
        if (Fp && Fp.tryUrgeDash && !Fp._whFxDashPatched) {
          Fp._whFxDashPatched = true;
          const oDash = Fp.tryUrgeDash;
          Fp.tryUrgeDash = function () {
            const r = oDash.call(this);
            try {
              const S = WHIntegration.systems;
              if (r && S.surgefx) S.surgefx.onDash(this);
            } catch (e) {}
            return r;
          };
          console.info('[WHIntegration] Fighter urge-dash FX hook installed');
        }
      } catch (e) {
        console.warn('[WHIntegration] soulurge FX hooks:', e);
      }
    }
  } catch (e) {
    console.warn('[WHIntegration] could not patch Game.prototype:', e);
  }
}

window.WHIntegration = WHIntegration;
boot();
