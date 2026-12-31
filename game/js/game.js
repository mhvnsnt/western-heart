/* ============================================================
   WESTERN HEART — Game (match arbiter & main loop)
   • Owns the two fighters, the Shrine arena, input & AI.
   • Resolves hitbox/hurtbox collisions every fixed step.
   • Manages rounds (best of 3), 60s timer, win conditions, HUD.
   • Fixed-timestep update (120 Hz), decoupled render (60fps).

   Demo mode: open with ?demo=1 and P1 is also CPU-driven —
   good for watching AI-vs-AI or unattended verification.
   ============================================================ */
import { inReach, moveReach, attackPhase } from './combat-core.js';
import { testSweptHit } from './hitbox.js';
import { reactionFor, feelFor, emit as emitCombat } from './combat-systems.js';
import { lateralTolerance, pushbackFor, KO_SLOWMO, whiffRecovery } from './tekken-fight-feel.js'; // Dec 28: tracking/homing, wall pushback transfer, KO slow-mo, whiff marking
import { T8_CHECKLIST_SUMMARY, WIRED_HELD_MODULES } from './t8-systems-checklist.js'; // Dec 30 lane C: T8 everything checklist 30/30; wires t8-systems/limb-collision/character-systems-registry held modules
import * as THREE from 'three';
import { Arena } from './scene.js';
// LOADSPEED (2026-10-22): fighter.js (rigs, T3 wiring, movesets) is fight-only —
// it streams via lazy.js on first startMatch, not at boot. See js/lazy.js.
import { lazy } from './lazy.js';
import { AIController } from './ai.js';
import { personalityForChar } from './ai/cpu-personality.js'; // WIRING-MAP: CPU personality layer
import { trySpirit } from './spirit-actions.js'; // WIRING-MAP: 魂 ACTION
import { SoulSystems, loadVariants } from './soul-systems.js'; // SOUL-SYSTEMS.md
// FIGHT LAB · GUNGAKU (軍楽): loaded on demand so the boot path stays lean.
let _GungakuAI = null;
async function gungakuAI() {
  if (!_GungakuAI) ({ GungakuAI: _GungakuAI } = await import('./fightlab-gungaku.js'));
  return _GungakuAI;
}
import { audio } from './audio.js';
import { feedT7GraphInput } from './t7-graph-input.js'; // its tekkenDirOf is this file's _tekkenDir (same body, test-checked)
import { voice } from './voice.js';
import { announcer } from './announcer.js'; // owner announcer pack 2026-12-21 (CvS2 model)
import { WrestlingMatch, poseForKind } from './wrestling-systems.js';
import { fieldEnabled, WEAPON_ANNOUNCER_SLOTS } from './weapons-inferno-field.js'; // weapons/Inferno fielded Dec 27: real props, Tekken 1/2/3/4 // owner item 4: pin/submission/rope-break + cover/lock poses + count-out (2026-12-21)
import { music } from './music.js';
import { getStage } from './stages.js';
import { applyFighterProfile } from './customization-consumer.js';
/* Stage mechanics + rage/comeback lane (Tekken/DOA teardowns).
   LAZY-SAFE: none of these modules statically import fighter.js or
   movesets.js (those stream via lazy.js) — the directors receive them
   by injection in startMatch. */
import { StageBreaks } from './stagebreaks.js';
import { RageSystem, ensureRageMoves, RAGE_SLOWMO_SCALE } from './rage.js';
/* Soul Urge lane (Tekken 8 Heat, proprietary rename — user-locked 2026-10-22). */
import { SoulUrge, ensureUrgeMoves, URGE_BURST_TIME, URGE_ENGAGER_TIME } from './soulurge.js';
/* X-ray lane (Purdue anatomy × cinematic KO blows, 2026-10-23):
   rendering-only overlay (no anim clips), hooked into rage-art /
   urge-smash KOs. */
import { XraySystem } from './xray.js';
import { V, vskillDispatch, vshiftTap } from './v-system.js';
// HITFX (2026-10-22, #616): Tekken hit-effect stack — spark + debris +
// ring + screen flash, dt-driven so hitstop freezes it like Tekken.
// Restored 2026-10-22 (worker 54): the file + wiring were lost to a
// stale-base clobber; this is the #616 wiring, re-applied surgically.
import { HitFX } from './hitfx.js';
// PRACTICE ATTACK DATA (owner 2026-11-11): hit data is a practice-mode panel only, never in a normal fight
// (the reference game's battle HUD has none: practice-attack-data.js has the evidence).
import { practiceAttackData, resetPracticeAttackData, isPunish, markBlocked } from './practice-attack-data.js';
// FRAME-STEP (2026-11-02, lag fix): cap fixed-step catch-up per render
// frame so a hitch cannot spiral into extra sim steps (see frame-step.js).
import { drainFixedSteps } from './frame-step.js';
// LIGHTING RIG (worker 27): per-fighter character light rig — SFV/T7-style
// character-vs-stage lighting separation + bible soul glow. Fail-silent.
import { attachCharacterRig } from './lighting-rig.js';
import { getRules } from './rules.js';
// NINE SOULS REDESIGN (worker 83): soul-spirit toggle data.
import { soulById } from './soul-spirit.js';

const ROUND_TIME = 60;
const ROUNDS_TO_WIN = 2;   // best of 3
const FIXED_DT = 1 / 120;

/* ============================================================
   SOUL-SPIRIT TOGGLE — floating spirit placeholder (worker 83)
   Owner directive 2026-10-22 ~23:02 CDT. The owner makes the
   spirit versions themselves; this is the ATTACH POINT plus a
   soft aura placeholder so the toggle reads in-game today.
   Never an AI-generated stand-in: when the owner's spirit GLBs
   land, swap the sprite for the real model loader and keep the
   same attach contract (fighter.lean child, behind at
   upper-body height, flips with facing). Fail-silent.
   ============================================================ */
let _soulGlowTex = null;
function _soulGlowTexture() {
  if (_soulGlowTex) return _soulGlowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  _soulGlowTex = new THREE.CanvasTexture(c);
  return _soulGlowTex;
}

/* `mark` is charEntry.soulSpirit = { soulId, matched } (or null). */
function attachSoulSpirit(fighter, mark) {
  try {
    if (!fighter || !fighter.lean || !mark || !mark.soulId) return;
    const soul = soulById(mark.soulId);
    if (!soul) return;
    const mat = new THREE.SpriteMaterial({
      map: _soulGlowTexture(),
      color: soul.color,
      transparent: true,
      opacity: mark.matched ? 0.85 : 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    const s = mark.matched ? 2.1 : 1.6; // vessel match burns brighter
    sprite.scale.set(s, s, 1);
    // lean-local: behind at upper-body height; lean flips with facing,
    // so the spirit stays behind through side-switches.
    sprite.position.set(0, 1.75, -0.95);
    sprite.renderOrder = 5;
    fighter.lean.add(sprite);
    fighter._soulSpirit = { sprite, phase: Math.random() * Math.PI * 2, matched: !!mark.matched };
  } catch (e) {
    console.warn('[WH] soul-spirit attach failed (non-fatal):', e && e.message);
  }
}

function updateSoulSpirit(fighter, dt) {
  const ss = fighter && fighter._soulSpirit;
  if (!ss || !ss.sprite) return;
  ss.phase += dt * 2.2;
  ss.sprite.position.y = 1.75 + Math.sin(ss.phase) * 0.12;
  ss.sprite.material.opacity = (ss.matched ? 0.85 : 0.5) + Math.sin(ss.phase * 1.7) * 0.08;
}

export class Game {
  constructor(canvas, input, ui) {
    this.arena = new Arena(canvas);
    this.input = input;
    this.ui = ui;
    this.p1 = null;
    this.p2 = null;
    this.ai = null;
    this.ai1 = null; // P1 AI (demo mode only)
    this.demo = new URLSearchParams(location.search).has('demo');
    this.running = false;
    this.paused = true;
    this._acc = 0;
    this._last = 0;
    this.timer = ROUND_TIME;
    this.round = 1;
    this.wins = { p1: 0, p2: 0 };
    this.roundState = 'idle'; // idle | intro | fight | over
    this._roundLockT = 0;
    this._hitStop = 0;
    this._slowMo = 0; // V-System: V-Shift slow-mo timer (real seconds)
    this._koSlowMo = 0; // Tekken KO slow-mo timer (real seconds, tekken-fight-feel.js)
    // Tekken hit-effect stack (hitfx.js): spark + debris + ring + flash,
    // dt-driven so hitstop freezes the whole stack like Tekken.
    this.hitfx = new HitFX(this.arena.scene);
    this._p1BlockWas = false; // V-System: block double-tap (V-Shift) edge tracking
    this._p1BlockUpT = null;

    /* ---- hit-feel tuning (review-stage tuner, training mode) ----
       Multipliers on top of the wired hit-feel values (Tekken teardown
       numbers come from the retargeting lane; the user NEVER builds from
       zero). 1.0 = untouched. The review stage's tuning section writes
       these live and the user feels the delta on the dummy immediately. */
    this.feel = { hitstop: 1, shake: 1, knockback: 1, launch: 1 };

    /* ---- game-modes lane hooks (modes.js) ----
       onMatchEnd(playerWon, result): fired when a full match (not a
       round) is decided, instead of ui.matchOver. Null = classic.
       result is 'win' | 'lose' | 'draw' (2026-12-21 lane B): a tied
       match (e.g. DOUBLE K.O. to 2-2) is a DRAW, never a loss.
       playerWon stays boolean (false on a draw) so ladder/story/etc.
       handlers keep their not-a-win path unchanged.
       training: endless rounds vs a passive dummy; rounds auto-reset.
       matchStats: per-match player action counters, folded into the
       story reincarnation profile. Reset in startMatch. */
    this.onMatchEnd = null;
    this.training = false;
    /* Wrestling rules (owner item 4, 2026-12-21): opt-in per match
       (startMatch opts.wrestling, or ?wrestling=1) so the default
       Tekken round flow is untouched. wrestling = the
       WrestlingMatch arbiter (pin 1-2-3/kick-out, submission/
       tap-out via ChronoGrapple, rope break, paired grapple). */
    this.wrestling = null;
    this.wrestlingRules = false;
    this._wrestlingFinish = null;
    this._downT = { p1: 0, p2: 0 };
    this.matchStats = null;

    /* Stage-break + rage directors (created once, rebound per match). */
    this.stageBreaks = null;
    this.rage = null;
    /* Soul Urge director (T8 Heat). */
    this.soulurge = null;
    /* Injected module APIs (from lazy.js, set in startMatch). */
    this._stageFx = null;
    this._msApi = null;
    /* ---- HEART AND MIND WITHIN brawler (worker 20, 2026-10-22) ----
       When set, the brawler owns the simulation: _loop drives
       brawler.frame(dt) instead of the versus fixed-step. The arena's
       camOverride (scene.js) gives it the third-person camera. Null =
       classic versus flow. */
    this.brawler = null;
    /* Per-fixed-step hooks (replay recorder, training): consumers push
       here; Game._update fires them. Was never initialized — recorder
       attach threw 'reading push' in-engine Dec 26 2026 (Muse Fringe). */
    this._tickHooks = [];
    this.t8Checklist = T8_CHECKLIST_SUMMARY; // 30/30 systems registry summary (game/data/t8-systems-checklist.json)
    this.t8HeldModules = WIRED_HELD_MODULES; // reference core + limb solver + character registry, integration named owed in checklist rows

    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  /* ---------------- Match setup ----------------
     CLEAN-INIT: every match starts from a known-clean state. No leftover
     fighters, no running timers, no half-loaded assets, no leaked state
     from the previous match. This is the "starts clean" standard.
     Modes lane (r2): opts.roundsToWin (per-match round count, e.g.
     survival/time-attack single-round) and opts.hpCarry (survival/team
     HP carry-over) are honored here so modes.js never pokes the
     fighter internals directly. */
  async startMatch(playerChar, enemyChar, stageId, opts = {}) {
    this.resetFightState();
    // LOADSPEED: warmed during menu idle; usually cached by fight time.
    const { Fighter, setArenaLimit, setGroundY } = await lazy.fighter();
    // Modes lane: per-match round target (default = classic best-of-3).
    this.roundsToWin = opts.roundsToWin || ROUNDS_TO_WIN;
    // Versus SETUP / GAME OPTION: per-match round time (0 = INFINITY)
    // and guard damage. Defaults come from the rules store when the
    // mode doesn't dictate them.
    const _rules = getRules();
    this.roundTime = opts.roundTime != null ? opts.roundTime : _rules.roundTime;
    this.guardDamage = opts.guardDamage != null ? opts.guardDamage : _rules.guardDamage;

    // Lane 4: stage selection drives arena, collision bounds, spawns.
    const stage = getStage(stageId || 'shrine');
    setArenaLimit(stage.dims.wallDistance); this._arenaLimit = stage.dims.wallDistance;
    if (this.arena && this.arena.setArenaLimit) this.arena.setArenaLimit(stage.dims.wallDistance);
    // Wrestling rules: on a real ring stage (No Mercy ropes,
    // stages.js: mat +-3.64 m, posts/ropes at +-3.95 m, wall
    // 5.2 m) the ropes are the rope-break line and beyond them
    // is outside for the referee count-out. On a non-ring stage
    // the arena wall is the rope line and the outer strip
    // inside it is outside. ?wrestling=1 stays as a QA flag;
    // the real entry is the WRESTLING menu mode.
    this.wrestlingRules = opts.wrestling != null ? !!opts.wrestling
      : (typeof location !== 'undefined' && new URLSearchParams(location.search).has('wrestling'));
    const _ringStage = !!stage.ropes;
    this.wrestling = this.wrestlingRules
      ? new WrestlingMatch({
          ropeX: _ringStage ? 3.95 : stage.dims.wallDistance,
          ringOutX: _ringStage ? 3.95 : Math.max(1, stage.dims.wallDistance - 0.6),
          ringOutZ: _ringStage ? 3.95 : Infinity,
          // Match-type finish layer (match-rules.js via modes.js):
          // pin-only / submission-only / cage & falls-anywhere
          // (no count-out) must gate the real systems, not just menu.
          pin: opts.pin, submission: opts.submission,
          countOut: opts.countOut,
          onEvent: (ev) => this._onWrestlingEvent(ev),
        })
      : null;
    this._wrestlingFinish = null;
    this._stageId = stage.id;
    this._stageName = stage.name;

    // Stage-break + rage/soul-urge lanes: bind breakables to this stage,
    // synthesize each fighter's rage art/drive + urge burst/smash from
    // their real data. Modules come via lazy.js (loadspeed-safe).
    const msApi = await lazy.movesets();
    this._msApi = { playedMoveset: msApi.playedMoveset, getFighterMoveset: msApi.getFighterMoveset };
    // Wall break extends the bound through this fx: fighter clamp,
    // game._arenaLimit AND the fight camera must all move together,
    // or the camera stays behind the breach with debris covering the
    // fighters (2026-12-22 smooth-match wall-break occlusion).
    this._stageFx = {
      setArenaLimit: (v) => {
        setArenaLimit(v); this._arenaLimit = v;
        if (this.arena && this.arena.setArenaLimit) this.arena.setArenaLimit(v);
      },
      setGroundY,
    };
    if (!this.stageBreaks) this.stageBreaks = new StageBreaks(this);
    if (!this.rage) this.rage = new RageSystem(this);
    if (!this.soulurge) this.soulurge = new SoulUrge(this);
    if (!this.xray) this.xray = new XraySystem(this, THREE);
    this.stageBreaks.bindStage(stage, this._stageFx);
    ensureRageMoves(playerChar.id, this._msApi);
    ensureRageMoves(enemyChar.id, this._msApi);
    ensureUrgeMoves(playerChar.id, this._msApi);
    ensureUrgeMoves(enemyChar.id, this._msApi);

    this.p1 = new Fighter(playerChar, stage.spawns.p1, 1, true);
    this.p2 = new Fighter(enemyChar, stage.spawns.p2, -1, false);
    // Hit-feel tuning: fighters read live multipliers off game.feel
    // (review-stage tuner). Null-safe when no game is attached.
    this.p1.game = this;
    this.p2.game = this;
    // X-ray lane: prefetch both fighters' anatomy layers in the
    // background so a cinematic KO can reveal them with no mid-sequence fetch.
    if (this.xray) { this.xray.prefetch(playerChar.id); this.xray.prefetch(enemyChar.id); }
    // Transformation cinematics need the arena for camera shake.
    this.p1._sceneRef = this.arena;
    this.p2._sceneRef = this.arena;
    this.arena.scene.add(this.p1.root, this.p2.root);
    // Creation Suite consumer (fighter-completeness lane, 2026-10-21):
    // apply each fighter's suite profile parts at their bone sockets —
    // additive attach layer on the finished models; a no-op for fighters
    // without a profile and fail-silent per part, so it can never block
    // or break a match. See js/customization-consumer.js.
    applyFighterProfile(this.p1);
    applyFighterProfile(this.p2);
    // LIGHTING RIG (worker 27): attach each fighter's character light rig —
    // their own key light (follows them) + soul-glow baseline on the
    // existing auraLight + soul-tinted emissive (bible: fighters are
    // luminous sources). No-op-safe; never blocks a match.
    attachCharacterRig(this.p1, stage);
    attachCharacterRig(this.p2, stage);
    // SOUL-SPIRIT TOGGLE (owner directive 2026-10-22 ~23:02 CDT): the
    // floating spirit behind the fighter. PLACEHOLDER RENDER ONLY — the
    // owner makes the spirit versions themselves; this soft aura marks
    // the attach point (fighter.lean, behind at upper-body height) until
    // their models land. Never ship an AI-generated stand-in as the
    // spirit: when the owner's GLBs arrive, swap _makeSoulSpiritSprite
    // for the real model loader and keep the same attach contract.
    attachSoulSpirit(this.p1, playerChar.soulSpirit);
    attachSoulSpirit(this.p2, enemyChar.soulSpirit);
    // FIGHT LAB · GUNGAKU (軍楽): the programmable dummy replaces the
    // passive AI when the mode requests it (enemyChar.ai.gungaku).
    if (enemyChar.ai && enemyChar.ai.gungaku) {
      const GAI = await gungakuAI();
      this.ai = new GAI(this.p2, enemyChar.ai);
    } else {
      this.ai = new AIController(this.p2, personalityForChar(enemyChar));
    }
    this.soul = new SoulSystems(this); loadVariants(); // SOUL-SYSTEMS.md
    this.ai1 = this.demo ? new AIController(this.p1, personalityForChar(playerChar)) : null;

    // TTT2 TAG BATTLE (worker 24): benched partners + tag mechanics.
    // game.p1/game.p2 always point at the ACTIVE fighters; TagMatch swaps
    // which Fighter objects those references (and the scene) point at.
    this.tagMatch = null;
    if (opts.tagTeamEntries && opts.tagTeamEntries.p1.length === 2 && opts.tagTeamEntries.p2.length === 2) {
      try {
        const { TagMatch } = await import('./team-battle.js');
        this.tagMatch = new TagMatch(this, opts.tagTeamEntries);
        await this.tagMatch.build();
      } catch (e) { console.warn('[WH] tag battle setup failed:', e?.message || e); this.tagMatch = null; }
    }

    this.wins = { p1: 0, p2: 0 };
    this.round = 1;
    this.ui.setNames(playerChar.name, enemyChar.name);
    if (this.ui.setStageName) this.ui.setStageName(stage.name);
    this.ui.setRounds(this.wins, this.roundsToWin);
    this.matchStats = { attacks: { punch: 0, kick: 0, grab: 0, surge: 0, dodge: 0 }, blockTime: 0, time: 0, dmgDealt: 0, dmgTaken: 0 };
    resetPracticeAttackData(this);
    // Owner 2026-11-11 ("this type of stuff is still popping up on screen"): mode pills (#mode-badge, #wh-mode-tag)
    // show only in practice; a normal fight shows the fight HUD alone (styles.css #hud:not(.practice)).
    try { const hud = typeof document !== 'undefined' && document.getElementById('hud'); if (hud) hud.classList.toggle('practice', !!this.training); } catch (e) { /* headless */ }
    this.running = true;
    this.paused = false;
    // Stage content streams in (Tekken retro OBJs fetch async); the fight
    // intro runs on the base arena while the shell loads.
    this.arena.setStage(stage.id);
    // Weapons core Tekken territory, stage-based availability
    // (owner Dec 27): wrestling ring arenas (under-ring/apron),
    // backstage brawl arenas (floor props), cage (selected inside
    // + bring more in), Inferno specialty arena. Other arenas
    // none yet. Core fighters/movesets/inputs untouched; Tekken
    // intro/crowd unchanged.
    this._whField = null;
    { const en = fieldEnabled({ opts, stage, stageId: stage.id, wrestlingRules: this.wrestlingRules,
        search: typeof location !== 'undefined' ? location.search : '' });
      if (en.weapons) { try {
        const { fieldWeaponsInferno } = await import('./weapons-inferno-field.js');
        this._whField = await fieldWeaponsInferno(THREE, this.arena.scene,
          { half: stage.dims.wallDistance, inferno: en.inferno, base: '',
            mode: en.mode, props: en.props, cageInside: en.cageInside });
      } catch (e) {
        // Texture-gate failures are labelled loud, never a white prop:
        // the field is omitted and the error is surfaced for proof/UI.
        console.error('[WH][TEXTURE-GATE] weapons/Inferno field failed:', e?.message || e);
        if (typeof window !== 'undefined') {
          window.__whTextureGateErrors = window.__whTextureGateErrors || [];
          window.__whTextureGateErrors.push(String(e?.message || e));
        }
      } } }
    // FIGHTER DEPTH (2026-10-22, worker 34): ki charge, tag relay, cloth/hair,
    // combo trials, ghost AI, replay analysis, stage intros/variants, versus
    // banter, movelist UI, special style, punishment training. Dynamic import
    // so the menu boot path stays lean; every system feature-flagged in
    // WH_DEPTH_FLAGS and fail-silent here.
    try {
      const { FighterDepth } = await import('./fighter-depth.js');
      this._whDepth = FighterDepth;
      FighterDepth.onMatchStart(this, { stageDef: stage, variantId: opts.variantId, skipIntro: opts.skipIntro });
    } catch (e) { console.warn('[WH] fighter-depth wire failed:', e?.message || e); }
    this._startRound();
    // Modes lane: HP carry-over (survival / team battle / qombat) —
    // applied after _startRound's full-heal so the carry is exact.
    if (opts.hpCarry != null && this.p1) {
      this.p1.hp = Math.max(1, Math.min(this.p1.maxHp, opts.hpCarry));
    }
    if (opts.hpCarryP2 != null && this.p2) {
      this.p2.hp = Math.max(1, Math.min(this.p2.maxHp, opts.hpCarryP2));
    }
    if (opts.hpCarry != null || opts.hpCarryP2 != null) this.ui.updateHP(this.p1, this.p2);
  }

  /* Fully reset all fight state. Called at the start of every match AND
     when leaving the fight screen, so no state leaks between screens. */
  resetFightState() {
    // Remove old fighters from the scene
    if (this.p1) { this.arena.scene.remove(this.p1.root); this.p1 = null; }
    if (this.p2) { this.arena.scene.remove(this.p2.root); this.p2 = null; }
    this.ai = null;
    this.ai1 = null;
    // A live brawler never survives a state reset — stop it first so its
    // fighters, camera override and HUD are torn down cleanly.
    if (this.brawler) { const b = this.brawler; this.brawler = null; try { b.stop(); } catch (e) { /* already torn down */ } }
    // Reset all match state
    this.wins = { p1: 0, p2: 0 };
    this.round = 1;
    this.timer = this.roundTime === 0 ? Infinity : (this.roundTime || ROUND_TIME);
    // Piece 1 Break 9: wall-clock round timer (display only) restarts here.
    this._roundWallElapsed = 0;
    this._roundWallLast = null;
    this.roundState = 'idle';
    this._roundLockT = 0;
    this._hitStop = 0;
    this._slowMo = 0; // V-System reset
    this._koSlowMo = 0; // Tekken KO slow-mo reset
    this._p1BlockWas = false; this._p1BlockUpT = null;
    this._acc = 0;
    this.running = false;
    this.paused = true;
    // Reset input (no stuck keys/buttons from previous match)
    if (this.input) this.input.reset();
    // Reset HUD
    this.ui.setRounds(this.wins, this.roundsToWin);
    this.ui.setTimer(this.roundTime === 0 ? '∞' : (this.roundTime || ROUND_TIME));
    // Stage-break lane: restore bounds/ground when leaving or restarting.
    if (this.stageBreaks) this.stageBreaks.reset();
    if (this.wrestling) this.wrestling.reset();
    this._wrestlingFinish = null;
    if (this.rage) this.rage.resetRound();
    if (this.soulurge) this.soulurge.resetRound();
    if (this.xray) this.xray.cancel();
  }

  /* Called when leaving the fight screen (BACK to menu, etc.) */
  leaveFight() {
    this.resetFightState();
  }

  _startRound() {
    this.timer = this.roundTime === 0 ? Infinity : (this.roundTime || ROUND_TIME);
    // Piece 1 Break 9: wall-clock round timer (display only) restarts here.
    this._roundWallElapsed = 0;
    this._roundWallLast = null;
    this.p1.hp = this.p1.maxHp; this.p2.hp = this.p2.maxHp;
    if (this.wrestling) this.wrestling.reset();
    this._wrestlingFinish = null;
    this._downT = { p1: 0, p2: 0 };
    this.p1.meter = this.p2.meter = 0;
    if (this.rage) this.rage.resetRound();
    if (this.soulurge) this.soulurge.resetRound();
    if (this.xray) this.xray.cancel();
    if (this.stageBreaks) this.stageBreaks.syncRound();
    if (this.arena && this.arena.setRoundEvolution) this.arena.setRoundEvolution(this.round);
    // LAG FIX (owner 2026-11-11): compile, in the round intro, every shader the first hit would otherwise compile
    // mid-fight (measured: hit-effect sprites, the fighters' swing trails, the stage-break overlays), for the
    // composer target the fight is drawn into (scene.js compileFor). A failure only skips the optimisation.
    try {
      if (this.stageBreaks && this.stageBreaks._ensureBuilt) this.stageBreaks._ensureBuilt();
      const trails = [this.p1 && this.p1.trail, this.p2 && this.p2.trail].filter(Boolean);
      const was = trails.map((t) => t.visible);
      trails.forEach((t) => { t.visible = true; });
      if (this.hitfx && this.arena && this.arena.compileFor) this.hitfx.prewarm(() => this.arena.compileFor());
      trails.forEach((t, i) => { t.visible = was[i]; });
    } catch (e) { /* optional */ }
    const spawns = getStage(this._stageId || 'shrine').spawns;
    const gy = this.stageBreaks ? this.stageBreaks.groundY : 0;
    this.p1.root.position.set(spawns.p1, gy, 0); this.p2.root.position.set(spawns.p2, gy, 0);
    // FACING FIX (owner playtest 2026-10-22): the old 0/π values posed the
    // fighters toward/away from the CAMERA, contradicting fighter.js's
    // facing*π/2 convention (face the opponent). Snap both to the convention,
    // visual angle included so no turn tween plays at round start.
    this.p1.facing = 1; this.p1._faceY = Math.PI / 2; this.p1.lean.rotation.y = Math.PI / 2;
    this.p2.facing = -1; this.p2._faceY = -Math.PI / 2; this.p2.lean.rotation.y = -Math.PI / 2;
    this.p1.state = 'idle'; this.p2.state = 'idle';
    // T7 SHOW CLIPS (STEP6): no win pose / intro carries into a new round; the match's first round plays each
    // fighter's real T7 round intro (fighter.js playIntroPose; 0 s when the bank has none) and FIGHT! waits for it.
    if (this.p1.endShow) this.p1.endShow();
    if (this.p2.endShow) this.p2.endShow();
    const _introSec = this.round === 1 && !this.tagMatch
      ? Math.max(this.p1.playIntroPose ? this.p1.playIntroPose() : 0, this.p2.playIntroPose ? this.p2.playIntroPose() : 0) : 0;
    // Round reset is also a clean break from any in-progress attack: never let
    // a latched attackName (e.g. 'surge') stick the Soul Surge aura on.
    this.p1.attack = null; this.p1.attackName = null;
    this.p2.attack = null; this.p2.attackName = null;
    this.p1.dead = this.p2.dead = false;
    this.p1.stun = this.p2.stun = 0;
    this.p1.vx = this.p2.vx = 0;
    this.input.enable(false);
    // ANNOUNCER (2026-10-30): a guarded-out _endRound must never leak a timeout flag into a later round.
    this._roundEndedByTimeout = false;
    this._announcerFirstHit = true; this._announcerTimeLow = false;

    this.roundState = 'intro';
    // MUSIC (2026-10-24): round-start intensity reset (Tekken rule) +
    // T7 match-point variant: when either fighter is one round from
    // winning, the deciding round opens on the Final Round variant track.
    // (Best-of-3, so round 1 can never be match-point except a 1-round match.)
    const _rtw = this.roundsToWin || ROUNDS_TO_WIN;
    this._musicFinal = this.wins.p1 >= _rtw - 1 || this.wins.p2 >= _rtw - 1;
    this._musicLowHp = false;
    music.setIntensity(0.55);
    if (this._musicFinal) music.playFinalRound();
    this._roundLockT = 1.6;
    this.ui.banner(this._musicFinal && this.round > 1 ? 'FINAL ROUND' : `ROUND ${this.round}`);
    // ANNOUNCER (owner pack 2026-12-21, CvS2 Mark of the Millennium model):
    // round 1 opens with a pre-fight saying, then the round call; a deciding
    // round where BOTH fighters are on match point is Sudden Death.
    announcer.load();
    const _deciding = this.wins.p1 >= _rtw - 1 && this.wins.p2 >= _rtw - 1 && this.round > 1;
    if (this.round === 1) {
      announcer.reset();
      announcer.trigger('pre-fight');
      announcer.trigger(`round-${this.round}`, { delayMs: 2100 });
    } else if (_deciding) {
      announcer.trigger('sudden-death');
    } else if (this._musicFinal) {
      // Final-round line is a to-record slot: trigger it so the recorded
      // clip slots straight in; until then fall back to the round call
      // so the round is never announced with silence.
      if (!announcer.trigger('final-round')) announcer.trigger(`round-${Math.min(this.round, 5)}`);
      announcer.trigger('match-point', { delayMs: 1600 });
    } else {
      announcer.trigger(`round-${Math.min(this.round, 5)}`);
    }
    this.ui.updateHP(this.p1, this.p2);
    this.ui.updateMeter(this.p1, this.p2);
    // TTT2: tag-match round reset (re-park benched partners, clear rage).
    if (this.tagMatch) this.tagMatch.onRoundStart();
    setTimeout(() => {
      if (this.roundState !== 'intro') return;
      this.ui.banner('FIGHT!');
      music.setIntensity(this._musicFinal ? 0.85 : 0.7);
      audio.bell();
      // ANNOUNCER (2026-10-30): FIGHT! call on the round open, alongside the bell.
      announcer.trigger('fight', this.round === 1 ? { clipId: 'fight-01' } : {}); // round 1 classic FIGHT, later rounds shuffle variants
      this.roundState = 'fight';
      if (this.p1.endShow) this.p1.endShow();
      if (this.p2.endShow) this.p2.endShow();
      this.input.enable(true);
    }, Math.max(1100, Math.round(_introSec * 1000), this.round === 1 ? 3600 : 0));
  }

  pause(on) { this.paused = on; }

  /* ---------------- Main loop (fixed update + render) ---------------- */
  _loop(now) {
    requestAnimationFrame(this._loop);
    if (!this._last) this._last = now;
    let frameDt = Math.min(0.05, (now - this._last) / 1000);
    // Piece 1 Break 9: wall-clock round timer (display only). Accumulate
    // real seconds only while the round is actually fighting and unpaused
    // — intro, pause, and brawler time never count.
    // Piece 1 re-test Bug 2 (round NEVER ends at 00): the display ran on
    // wall time while the round END ran on sim time only (this.timer in
    // _update) — at ~1 fps one sim second takes ~30 wall seconds, so the
    // display hit 00 at 60 s wall while the sim timer still had most of
    // its 60 s left, and the fight ran ~25 min past 00. Tekken rule
    // (teardown spec L38/L111: T7 tournament 60 s timer, first to 3;
    // TIME UP ends the round, higher HP wins) and UR's rule (Part C:
    // when the condition expires the mission ENDS) — so the round ends
    // on the wall clock too. roundTime 0 = INFINITY: no wall timeout.
    if (this.running && !this.paused && this._roundWallLast != null) {
      const wallDt = (now - this._roundWallLast) / 1000;
      if (this.roundState === 'fight') {
        this._roundWallElapsed = (this._roundWallElapsed || 0) + wallDt;
        const _limit = this.roundTime === 0 ? Infinity : (this.roundTime || ROUND_TIME);
        if (_limit !== Infinity && this._roundWallElapsed >= _limit) this._timeOut();
      } else if (this.roundState === 'over') {
        // The post-round lockout (3.0 s to the result screen) was counted
        // in sim dt too, so the result screen itself arrived ~90 s late
        // on a slow machine. Count it in wall time here; the 'over'
        // branch in _update no longer decrements it (see below).
        this._roundLockT -= wallDt;
        if (this._roundLockT <= 0) this._afterRound();
      }
    }
    this._roundWallLast = now;
    const realDt = frameDt; // X-ray beat runs on real seconds, not slow-mo scale
    this._last = now;
    if (this.rage) frameDt = this.rage.slowMoScale(frameDt);

    if (this.running && !this.paused) {
      if (this._hitStop > 0) {
        this._hitStop -= frameDt;
      } else {
        // V-System: V-Shift slow-mo dilates the sim (arena/camera stay live).
        if (this._slowMo > 0) this._slowMo -= frameDt;
        if (this._koSlowMo > 0) this._koSlowMo -= frameDt;
        this._acc += frameDt * (this._koSlowMo > 0 ? KO_SLOWMO.scale : this._slowMo > 0 ? V.SLOWMO_SCALE : 1);
        // FRAME-STEP (2026-11-02): capped drain — at most MAX_FIXED_STEPS
        // (4) sim steps per render frame; excess accumulator is dropped
        // instead of carried over, so a hitch frame cannot spiral into
        // extra fighter/hitbox/DOM work on the next frame. Hitstop
        // itself is unchanged (it skips this drain while frozen).
        {
          const drained = drainFixedSteps(this._acc, FIXED_DT);
          for (let i = 0; i < drained.steps; i++) this._update(FIXED_DT);
          this._acc = drained.acc;
        }
      }
    }

    // HEART AND MIND WITHIN brawler: the mode owns the sim (its own
    // fixed-step + hitstop live in brawler.frame). Versus stays untouched.
    if (this.brawler && !this.paused) {
      try {
        this.brawler.frame(frameDt);
      } catch (e) {
        console.error('[WH] brawler frame failed:', e);
        this.brawler = null;
      }
    }
    // Tekken hitstop freezes EVERYTHING (hitfx 2026-10-22): the effect stack
    // gets dt=0 while the sim is frozen, so the spark holds then bursts.
    this.hitfx.update(this._hitStop > 0 ? 0 : frameDt);
    this.arena.update(frameDt, this.p1, this.p2,
      // fight camera follows the fighting level: floor/balcony breaks
      // drop stageBreaks.groundY below 0 (owner 2026-10-25).
      this.stageBreaks ? this.stageBreaks.groundY : 0);
    // X-ray: camera + anatomy-layer overlay, AFTER the fight camera so the
    // zoom wins for this frame. Rendering only — no animation clips.
    if (this.xray) this.xray.update(realDt);
    this.arena.render();
    this._prewarmTick();
  }

  /* LAG FIX (owner 2026-11-11: "it's mostly in hits and inputs it's getting slow"): bind both fighters' move clips
     before their first press (Fighter.prewarmAttackClips). Outside the fight (round intro, round over: nothing is
     interactive) a 6 ms slice runs after each drawn frame. During the fight it runs ONLY in the browser's idle time
     after a frame (requestIdleCallback, with a margin), so it never lands on a frame the player is playing; where
     idle callbacks do not exist the fight phase simply waits for the next intro. Nothing while paused. A fighter
     that reports done is skipped; a new fighter (next match, tag swap) starts fresh. */
  _prewarmTick() {
    if (!this.running || this.paused || this._warmAllDone()) return;
    if (this.roundState !== 'fight') { this._prewarmSlice(6); return; }
    if (this._warmIdle || typeof requestIdleCallback !== 'function') return;
    this._warmIdle = requestIdleCallback((dl) => {
      this._warmIdle = 0;
      if (!this.running || this.paused) return;
      while (dl.timeRemaining() > 8 && !this._warmAllDone()) this._prewarmSlice(2);
    });
  }
  _prewarmSlice(budgetMs) {
    for (const f of [this.p1, this.p2]) {
      if (!f || f._warmDone || typeof f.prewarmAttackClips !== 'function') continue;
      try { f._warmDone = f.prewarmAttackClips(budgetMs) === true; } catch (e) { f._warmDone = true; }
    }
  }
  _warmAllDone() {
    return [this.p1, this.p2].every((f) => !f || f._warmDone || typeof f.prewarmAttackClips !== 'function');
  }

  _update(dt) {
    if (this._tickHooks && this._tickHooks.length) {
      for (const hook of [...this._tickHooks]) { try { hook(dt); } catch (e) { console.warn('[WH] tick hook failed:', e); } }
    }
    if (this.roundState === 'intro') {
      this._roundLockT -= dt;
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      return;
    }

    if (this.roundState === 'fight') {
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = 0; this._timeOut(); }
      // Piece 1 Break 9 (display only): the shown clock runs on wall time
      // so it never lies about how long the round has lasted. The round
      // ENDS on wall time too now (Piece 1 re-test Bug 2: _loop calls
      // _timeOut when the wall limit is reached); the sim timer above is
      // the fast-machine path to the same outcome.
      const _limit = this.roundTime === 0 ? Infinity : (this.roundTime || ROUND_TIME);
      const _wallLeft = _limit === Infinity ? Infinity : Math.max(0, _limit - (this._roundWallElapsed || 0));
      this.ui.setTimer(Math.ceil(_wallLeft));

      // --- Player input -> intents ---
      if (this.ai1) {
        const p1SurgeBefore = this.p1.attackName === 'surge' && this.p1.state === 'attack';
        this.ai1.update(dt, this.p2);
        if (!p1SurgeBefore && this.p1.attackName === 'surge' && this.p1.state === 'attack') {
          this.surgePresentation(this.p1);
        }
      } else if (this.p1.t7gReady && this.p1.t7gReady()) {
        this._t7gPlayerInput(this.input, dt); // T7 full-graph DEVELOPMENT integration (fighter.js t7GraphDevEnabled)
      } else {
        const inp = this.input;
        const ms = this.matchStats; // story reincarnation profiling
        const rec = (k) => { if (ms && ms.attacks[k] !== undefined) ms.attacks[k]++; };
        const stick = this._tekkenDir(inp, this.p1.facing);
        this.p1.setStick(stick); // guard + posture (decoded T3 rules, fighter.js _guardBits)
        this.p1.tryMove(inp.axisX);
        if (inp.up) this.p1.tryJump();
        this.p1.tryBlock(inp.held.block);
        // V-System: V-Shift on block double-tap (neutral only — the tap
        // edge while already blocking just keeps blocking).
        const blockNow = !!inp.held.block;
        if (blockNow && !this._p1BlockWas &&
            vshiftTap(this._p1BlockUpT, performance.now()) && this.p1.tryVShift()) {
          this.ui.vShift(); audio.whiff(); rec('vshift');
        }
        if (!blockNow && this._p1BlockWas) this._p1BlockUpT = performance.now();
        this._p1BlockWas = blockNow;
        this.p1.tryCrouch(inp.down && !inp.up); // hold down = crouch; release = WS. window
        // Feed facing-relative direction into the Tekken input buffer
        // (drives motion specials qcf/f,F and directional attacks f+1).
        // Pass the tick length: the buffer's windows are T3 frames of 1/60 s and it
        // weighs each entry by dt, so they stay real-time at FIXED_DT = 1/120 (or any rate).
        { const had = this.p1.tekken._dash; this.p1.tekken.noteDirection(stick, dt);
          const dl = this.p1.tekken._dash; if (dl && dl !== had) this.p1.trySystemMotion(dl.dir); } // KOF dash/backdash/roll rows
        if (this.p1.tryHoldUpgrade) this.p1.tryHoldUpgrade(inp.held);
        if (stick !== this._p1StickWas) { this._p1StickWas = stick; if (this.p1.tryDirFollow) this.p1.tryDirFollow(stick); }
        if (ms && this.p1.isBlocking()) ms.blockTime += dt;
        if (ms) ms.time += dt;
        // Stream 6: while caught in a throw, limb inputs are break attempts.
        if (this.p1.state === 'thrown') {
          for (const act of inp.consume()) {
            if (act === '1' || act === '2' || act === '3' || act === '4' ||
                act === '1+2' || act === '3+4') {
              if (this.p1.tryThrowBreak(act)) {
                if (this.training) this.ui.throwEscape(true); // practice aid only
                audio.block();
              }
            }
          }
        } else {
          const whQueue = inp.consume();
          // FIGHTER DEPTH (worker 34): soul kindle (ki charge) watches the
          // raw queue for the 1+2+3+4 press.
          // SOUL-SYSTEMS: 九魂解放 at a full meter claims the 1+2+3+4 press before soul kindle.
          // KOF MAX Mode row on 1+2+3+4 (with 2 stocks, not already in MAX) outranks the 1+2+3+4 claims.
          const kofMax = whQueue.includes('1+2+3+4') && this.p1.systemRowOn('1+2+3+4', 'max') && !(this.p1._maxT > 0) && this.p1.meter >= 50;
          if (kofMax) { /* falls through to tryAttack('1+2+3+4') */ }
          else if (this.soul && this.soul.claimRelease(this.p1, this.p2, whQueue)) { rec('nine-soul-release'); }
          // A directional 1+2+3+4 the fighter owns ('d+1+2+3+4') is that move, not the neutral kindle.
          else if (this._whDepth && !(whQueue.includes('1+2+3+4') && this.p1.tekken && this.p1.tekken.lastDir && this.p1.tekken.lastDir !== 'n' && this.p1.tekken.resolveKey && this.p1.tekken.resolveKey(this.p1.tekken.lastDir + '+1+2+3+4'))) this._whDepth.onPlayerQueue(this.p1, whQueue, dt);
          for (const act of whQueue) {
          if (act === 'punch' || act === 'kick' || act === 'grab' || act === 'sig' ||
              act === '1' || act === '2' || act === '3' || act === '4' ||
              act === '1+3' || act === '2+4' || act === '1+2' || act === '3+4' ||
              act === '1+4' || act === '2+3' || /^[1-4](\+[1-4]){2,3}$/.test(act)) {
            // 魂 ACTION: 2+3 while the URGE/HEAT gauge is on + a context trigger.
            if (act === '2+3' && this.p1._urgeOn && !this.p1.systemRowOn('2+3', 'taunt') && this._spiritCheck(this.p1, this.p2)) { rec('spirit'); continue; }
            // SOUL-SYSTEMS: 霊放 Reihou on 1+4 only while the foe is raging.
            if (act === '1+4' && this.soul && this.soul.tryReihou(this.p1, this.p2)) { rec('reihou'); continue; }
            if (this._whField && this._whField.claimInput(this.p1, this.p2, act, stick)) { rec('weapon'); continue; }
            if (this.p1.tryAttack(act)) { audio.whiff(); rec(act); }
            // A rejected grab shows nothing (owner 2026-11-11: no debug text in fights; the old
            // rejected-grab reason note is gone).
          }
          else if (act === 'ss-up') { if (this.p1.trySidestep(-1)) rec('sidestep'); }
          else if (act === 'ss-down') { if (this.p1.trySidestep(1)) rec('sidestep'); }
          else if (act === 'surge') {
            if (this.p1.tryAttack('surge')) {
              rec('surge');
              audio.soulSurge(this.p1.char.id);
              this.ui.surgeFlash(this.p1.char.surge?.color ?? this.p1.char.colors.trim, this.p1.char.surge?.accent ?? 0xffffff);
            }
            // A rejected Surge shows nothing (owner 2026-11-11: no debug text in fights; the meter
            // itself shows whether it is full).
          }
          else if (act === 'dodge') { if (this.p1.tryDodge()) rec('dodge'); }
          else if (act === 'vskill') { this._vskillAction(this.p1, rec); }
          else if (act === 'transform') {
            if (this.p1.tryTransform('up')) { audio.soulSurge(this.p1.char.id); rec('transform'); }
          }
          else if (act === 'transform-down') {
            if (this.p1.tryTransform('down')) { audio.soulSurge(this.p1.char.id); rec('transform-down'); }
          }
          // TTT2: TAG button / T key — swap the active fighter with the benched partner.
          else if (act === 'tag') { if (this.tagMatch) this.tagMatch.requestTag('p1', 'manual'); }
          } // end for (const act of whQueue) — fighter-depth wire
        }
      }

      // --- AI ---
      const p2SurgeBefore = this.p2.attackName === 'surge' && this.p2.state === 'attack';
      this.ai.update(dt, this.p1);
      if (!p2SurgeBefore && this.p2.attackName === 'surge' && this.p2.state === 'attack') {
        this.surgePresentation(this.p2);
      }

      // --- Advance fighters ---
      if (this._whField && this._whField.poseStep) this._whField.poseStep([this.p1, this.p2]); // weapons-anim pose before body update (Dec 28)
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      // TTT2: red-health regen, rage watch, CPU auto-tag, tag-assault timer.
      if (this.tagMatch) this.tagMatch.onUpdate(dt);

      // --- Stream 6: throw-lock resolution (break window expired) ---
      for (const atk of [this.p1, this.p2]) {
        // Paired throws are NOT resolved here: their break window
        // is the first frames of the pair clips and fighter.js
        // _tickState advances them to throwExec/thrownExec.
        if (atk.state === 'throwing' && !atk._throwPair && atk.lockT <= 0 && atk.lockMove) {
          const def = atk === this.p1 ? this.p2 : this.p1;
          const hpBefore = def.hp;
          const result = atk.completeThrow();
          const dealt = Math.max(0, hpBefore - def.hp);
          if (this.matchStats) {
            if (atk === this.p1) this.matchStats.dmgDealt += dealt;
            else this.matchStats.dmgTaken += dealt;
          }
          this.ui.throwBreakPrompt(false);
          if (result === 'ko') {
            audio.ko(); audio.grunt(def.isPlayer ? 1.1 : 0.85); voice.play(def.char && def.char.id, 'ko');
            this.arena.shake(0.6 * this.feel.shake, 0.45 * this.feel.shake);
            this._hitStop = 0.18 * this.feel.hitstop;
            this.hitfx.spawn('ko', def.root.position.x, 1.2, def.root.position.z,
              { charId: atk.char && atk.char.id, dirX: Math.sign(def.root.position.x - atk.root.position.x) || 1 });
            // main: rage KO hook (kept; _spawnImpact dropped — it is now a shim
            // over hitfx.spawn and would double-spawn the KO burst above).
            if (this.rage) this.rage.onHitKO(atk, def);
          } else if (result && result !== 'dodge') {
            audio.grab(); audio.grunt(def.isPlayer ? 1.05 : 0.9); voice.play(def.char && def.char.id, 'hit');
            this.arena.shake(0.45 * this.feel.shake, 0.28 * this.feel.shake);
            this._hitStop = 0.1 * this.feel.hitstop;
            this.hitfx.spawn('grab', def.root.position.x, 1.2, def.root.position.z,
              { charId: atk.char && atk.char.id, color: atk.char.colors.trim || 0xffffff, scale: 1.2,
                dirX: Math.sign(def.root.position.x - atk.root.position.x) || 1 });
            const combo = atk.registerCombo();
            // Practice only: the attack-data panel (a normal fight shows no hit data).
            practiceAttackData(this, atk, def, dealt, { kind: 'throw', combo });
          }
        }
      }

      // --- Combat resolution ---
      this._resolveCombat(this.p1, this.p2);
      this._resolveCombat(this.p2, this.p1);
      if (this._whField) for (const ev of this._whField.update(dt, [this.p1, this.p2], performance.now() / 1000)) {
        const slot = { 'weapon-hit': WEAPON_ANNOUNCER_SLOTS.swingHit, 'table-slam': WEAPON_ANNOUNCER_SLOTS.tableSlam,
          'thumbtack-slam': WEAPON_ANNOUNCER_SLOTS.thumbtacks, 'inferno-ko': WEAPON_ANNOUNCER_SLOTS.infernoKo,
          'weapon-break': WEAPON_ANNOUNCER_SLOTS.weaponBreak }[ev.kind];
        if (slot) announcer.trigger(slot, { priority: ev.kind === 'inferno-ko' ? 100 : 60 });
        if (ev.damage) { this.ui.updateHP(this.p1, this.p2); audio.grunt(0.9); }
      }
      if (this.rage) { this.rage.update(this.p1); this.rage.update(this.p2); }
      // MUSIC (2026-10-24): low-HP intensity lift, edge-triggered so the
      // ramp is not re-scheduled every frame (Tekken final-stretch lift).
      const _lowHp = (this.p1.hp < this.p1.maxHp * 0.25) || (this.p2.hp < this.p2.maxHp * 0.25);
      if (_lowHp && !this._musicLowHp) { this._musicLowHp = true; music.setIntensity(1.0); }
      if (this.timer !== Infinity && this.timer <= 10 && !this._announcerTimeLow) { this._announcerTimeLow = true; announcer.trigger('time-low'); }
      else if (!_lowHp && this._musicLowHp) { this._musicLowHp = false; music.setIntensity(this._musicFinal ? 0.85 : 0.7); }
      if (this.soulurge) { this.soulurge.update(this.p1, dt); this.soulurge.update(this.p2, dt); }

      // FIGHTER DEPTH (worker 34): per-frame systems — kindle timers,
      // tag relay, stage intro camera.
      if (this._whDepth) this._whDepth.onUpdateFrame(this, dt);

      // --- HUD ---
      this.ui.updateHP(this.p1, this.p2);
      this.ui.updateMeter(this.p1, this.p2);

      // --- Wrestling finish layer (pin/submission/rope break) ---
      if (this.wrestlingRules && this.wrestling) this._tickWrestling(dt);

      // --- Win check ---
      if (this.soul) this.soul.update();
      if (this.p1.hp <= 0 || this.p2.hp <= 0) this._endRound();
    } else if (this.roundState === 'over') {
      // Piece 1 re-test Bug 2: the lockout is counted down in wall time
      // in _loop now (see above) — NOT here, or it would count twice.
      // This check is the backstop: if _loop already fired _afterRound
      // the roundState has moved on and this branch never runs.
      this.p1.update(dt, this.p2);
      this.p2.update(dt, this.p1);
      if (this._roundLockT <= 0) this._afterRound();
    }
    // SOUL-SPIRIT TOGGLE (worker 83): drift/bob the placeholder aura.
    updateSoulSpirit(this.p1, dt);
    updateSoulSpirit(this.p2, dt);
    // Stage-break debris/shards/glow/shimmer integrator. This call
    // was missing entirely: break debris froze opaque at the breach
    // forever and covered the fighters (2026-12-22 smooth-match
    // wall-break occlusion root cause; frames f00675-f01600).
    if (this.stageBreaks) this.stageBreaks.update(dt);
  }

  /* Facing-relative Tekken direction from input state: f/b/u/d + diagonals. */
  _tekkenDir(inp, facing) {
    const fwd = (inp.axisX || 0) * facing; // forward-positive
    const f = fwd > 0.25, b = fwd < -0.25;
    const v = inp.vertNow ? inp.vertNow() : (inp.up ? 'up' : inp.down ? 'down' : null);
    const up = v === 'up', down = v === 'down';
    if (up && f) return 'u/f';
    if (up && b) return 'u/b';
    if (up) return 'u';
    if (down && f) return 'd/f';
    if (down && b) return 'd/b';
    if (down) return 'd';
    if (f) return 'f';
    if (b) return 'b';
    return 'n';
  }

  /* V-System: one 'vskill' input, three context moves (Tekken-ified SFV).
     Blockstun + 50 souls -> V-Reversal | full meter -> V-Trigger | else V-Skill. */

  /* WIRING-MAP 魂 ACTION: build context, fire, apply damage. Never alters bodies. */
  _spiritCheck(a, d) {
    if (!a || !d || !a.root || !d.root) return false;
    const dx = d.root.position.x - a.root.position.x, lim = this._arenaLimit || 6;
    const r = trySpirit(a, { urgeOn: !!a._urgeOn, spiritUsed: !!a._spiritUsed, dist: Math.abs(dx),
      foeWall: lim - Math.abs(d.root.position.x), foeDowned: d.state === 'down', foeStun: d.stun || 0 }, this.ui);
    if (!r) return false;
    if (typeof d.receiveHit === 'function') { try { d.receiveHit({ damage: r.damage, level: 'mid', spirit: r.id, name: r.label }, a); } catch (e) {} }
    return true;
  }

  _vskillAction(f, rec) {
    const d = vskillDispatch({ state: f.state, stun: f.stun, meter: f.meter });
    if (d === 'vreversal') {
      if (f.tryVReversal()) { this.ui.vReversal(); audio.block(); rec('vreversal'); }
    } else if (d === 'vtrigger') {
      if (f.tryVTrigger()) {
        this.ui.vTrigger(); audio.soulSurge(f.char.id);
        this.arena.shake(0.35 * this.feel.shake, 0.3 * this.feel.shake);
        this._hitStop = 0.08 * this.feel.hitstop; rec('vtrigger');
      }
    } else if (f.tryVSkill()) { audio.whiff(); rec('vskill'); }
  }

  /* T7 full-graph development integration: the shared input into the player's source graph (t7-graph-input.js). */
  _t7gPlayerInput(inp, dt) {
    feedT7GraphInput(this.p1, inp, dt, { onThrowEscape: () => { if (this.training) this.ui.throwEscape(true); audio.block(); }, opponent: this.p2 });
  }

  /* Test attacker's active hitbox against defender's hurtboxes */
  _resolveCombat(attacker, defender) {
    const hb = attacker.getHitbox();
    if (!hb) {
      // Tekken whiff recovery (Dec 28): a swing whose active window
      // closed without contact is marked once — full recovery stands,
      // punish window recorded for practice/AI consumers.
      if (attacker._swingLive && !attacker.hasHit && attacker.attack) {
        const w = whiffRecovery(attacker.attack);
        attacker._lastWhiff = { move: attacker.attackName, ...w };
        emitCombat({ type: 'whiff', move: attacker.attackName, recoveryFrames: w.recoveryFrames,
          attacker: attacker.char && attacker.char.id });
      }
      attacker._swingLive = false;
      return;
    }
    attacker._swingLive = true;
    // V-System: V-Shift evade — the shifter's i-frames beat an incoming
    // attack inside range -> slow-mo + V-Shift Break window. (Hurtboxes are
    // empty during i-frames, so this check lives outside the loop.)
    if (defender.state === 'vshift' && !defender._vshiftProc &&
        attacker.state === 'attack' &&
        (attacker._attackPhase === 'startup' || attacker._attackPhase === 'active')) {
      const dx = Math.abs(attacker.root.position.x - defender.root.position.x);
      if (dx < V.SHIFT_EVADE_RANGE) {
        defender._vshiftProc = true;
        defender._vbreakT = V.BREAK_WINDOW;
        this._slowMo = V.SLOWMO_DURATION;
        this.ui.vShiftBreak(); audio.whiff();
        this._spawnImpact(defender.root.position.x, 1.4, defender.root.position.z, 0x7df9ff, 1.0);
        return;
      }
    }
    // V-System: V-Skill parry — catches a strike during its window.
    // The attack is cancelled into hitstun; the parrier drinks souls.
    if (defender.state === 'vskill' && defender.attack && defender.attack.kind === 'parry' &&
        defender._vparryT > 0 && !hb.move.isGrab && !hb.move.unblockable) {
      const ddx = hb.x - defender.root.position.x, ddz = hb.z - defender.root.position.z;
      if (ddx * ddx + ddz * ddz < 1.6 * 1.6) {
        attacker._enter('hitstun'); attacker.stun = Math.max(attacker.stun, V.PARRY_STAGGER);
        attacker.vx = 0; attacker.vz = 0;
        defender.addMeter(V.PARRY_SOUL_GAIN);
        defender._vparryT = 0;
        this.ui.vParry(); audio.block();
        this._hitStop = 0.08 * this.feel.hitstop;
        this._spawnImpact(hb.x, hb.y, hb.z, 0x9fd8ff, 0.8);
        return;
      }
    }
    const hurts = defender.getHurtboxes();
    // Contact (HITBOX LANE 2026-10-24): TWO paths, either connects —
    // (1) GEOMETRY: the swept weapon segment (limb segment + travel,
    // hitbox.js) against all 14 hurt capsules. This is the path the
    // old code lacked: it tested one sphere against hurts[0] only.
    // (2) RANGE fallback (tekken-command-interpreter lane): root
    // spacing vs the move's range class, same line. Kept for
    // fighters whose animation does not extend the limb (the
    // documented T-pose case) and for mids against a croucher,
    // whose lowered torso the geometry may only graze. Geometry
    // can only ADD hits the fallback missed, never remove one.
    // The hb.reach / moveReach ratio preserves the advancing-input
    // bonus that getHitbox already folded into hb.reach (moveReach
    // with name '' would otherwise drop it). Posture / hit-level
    // gating still happens in canBeHitBy below, for both paths.
    const geo = testSweptHit(hb, hurts);
    const ap = attacker.root.position, dp = defender.root.position;
    const reachHit = hurts.length > 0 && hb.reach > 0 && (dp.y - ap.y) < 1.6 &&
      inReach(ap.x, ap.z, attacker.facing, dp.x, dp.z, hb.move, '', hb.reach / Math.max(0.01, moveReach(hb.move, '')));
    // Tekken tracking/homing (Dec 28): inReach's fixed lateral gate
    // (|dz| > 0.75) is the linear-move rule. A tracking/homing move
    // (flag on the move record only, never invented) connects across
    // a sidestep inside its wider tolerance; range/posture gates are
    // the same inReach test with the lateral offset neutralised.
    const trackHit = !reachHit && hurts.length > 0 && hb.reach > 0 && (dp.y - ap.y) < 1.6 &&
      Math.abs(dp.z - ap.z) <= lateralTolerance(hb.move, defender.state === 'sidestep' && defender.ssDir ? ((defender.ssDir * -(attacker.facing || 1)) > 0 ? 'SSL' : 'SSR') : null) &&
      Math.abs(dp.z - ap.z) > 0.75 &&
      inReach(ap.x, dp.z, attacker.facing, dp.x, dp.z, hb.move, '', hb.reach / Math.max(0.01, moveReach(hb.move, '')));
    const reachConnected = reachHit || trackHit;
    if (geo.hit || reachConnected) {
      const hu = geo.segment || hurts[0];
      attacker._lastHitSegment = hu ? hu.id : null;
      defender._lastHitSegment = hu ? hu.id : null;
      {
        // Decoded T3 posture rule: highs pass over crouchers, lows under jumpers,
        // standing throws whiff crouching fighters (fighter.js canBeHitBy).
        if (!defender.canBeHitBy(hb.move)) return;
        attacker.registerHit();
        // Stream 6: throws enter the breakable throw-lock instead of
        // landing instantly. Throws whiff against airborne opponents.
        if (hb.move.isGrab && (defender.onGround || defender._t7AirThrowable(hb.move)) && defender.state !== 'thrown' &&
            defender.state !== 'throwing') {
          defender.startThrowLock(hb.move, attacker);
          // Paired throw (startThrowLock bound the file pair):
          // the attacker is already in 'throwing' with lockMove
          // null — do NOT call startThrowing, which would
          // overwrite the pair with the legacy lock. Legacy path
          // only: startThrowing sets the 0.3 s break lock.
          if (!attacker._throwPair) attacker.startThrowing(defender);
          // Practice aid only: a normal fight shows no 'break the throw' prompt (owner 2026-11-11).
          if (this.training) this.ui.throwBreakPrompt(defender.isPlayer, defender.throwBreakInput || hb.move.throw_break || '1');
          audio.grab();
          this.arena.shake(0.3 * this.feel.shake, 0.2 * this.feel.shake);
          this._hitStop = 0.06 * this.feel.hitstop;
          return;
        }
        const hpBefore = defender.hp;
        // Practice panel's Punish lamp: read before receiveHit changes the defender's state.
        const _punish = this.training ? isPunish(defender) : false;
        const result = defender.receiveHit(hb.move, attacker);
        // story reincarnation profiling: who dealt / took what
        const dealt = Math.max(0, hpBefore - defender.hp);
        if (this.matchStats) {
          if (attacker === this.p1) this.matchStats.dmgDealt += dealt;
          else if (defender === this.p1) this.matchStats.dmgTaken += dealt;
        }

        if (result === 'block') {
          // Tekken pushback transfer (Dec 28): defender's back to the
          // wall -> the spacing the wall refuses moves the attacker.
          try {
            const atWall = !!(this.arena && this.arena.nearWall && this.arena.nearWall(defender));
            if (atWall) {
              const pb = pushbackFor(hb.move, { blocked: true, defenderAtWall: true });
              const dir = Math.sign(defender.root.position.x - attacker.root.position.x) || 1;
              attacker.vx = -dir * pb.attacker;
              defender.vx = dir * pb.defender;
            }
          } catch (e) { /* pushback transfer is advisory; never break a block */ }
          audio.block();
          // Tekken block presentation: pale-blue spark, short freeze, small thump.
          this._hitStop = 0.05 * this.feel.hitstop;
          this.arena.shake(0.08 * this.feel.shake, 0.12);
          this.hitfx.spawn('block', hb.x, hb.y, hb.z, { charId: attacker.char && attacker.char.id, dirX: Math.sign(defender.root.position.x - attacker.root.position.x) || 1 });
          attacker.combo = 0;
          // The blocked attack: a hit on this attacker while it still recovers from it is a punish (practice panel).
          if (this.training) markBlocked(attacker);
          practiceAttackData(this, attacker, defender, dealt, { kind: 'block' });
          if (this.soulurge) this.soulurge.onBlockedHit(attacker, hb.move);
          // ANNOUNCER: blocked heavy = missed-counter moment ("pay the price").
          if (hb.move.knock >= 4) announcer.trigger('missed-counter', { chance: 0.4 });
        } else if (result === 'dodge') {
          // whiffed into i-frames, nothing
        } else if (result === 'armor') {
          // V-System: armored V-Skill absorbed it — spark, no damage, no combo.
          audio.block();
          this._hitStop = 0.05 * this.feel.hitstop;
          this._spawnImpact(hb.x, hb.y, hb.z, 0xbfd4ff, 0.7);
        } else if (result === 'ko') {
          audio.ko(); audio.grunt(defender.isPlayer ? 1.1 : 0.85); voice.play(defender.char && defender.char.id, 'ko');
          this.arena.shake(0.6 * this.feel.shake, 0.45 * this.feel.shake);
          this._hitStop = 0.18 * this.feel.hitstop;
          this._koSlowMo = KO_SLOWMO.duration; // Tekken KO slow-mo beat (Dec 28)
          this.hitfx.spawn('ko', hb.x, hb.y, hb.z, { charId: attacker.char && attacker.char.id, dirX: Math.sign(defender.root.position.x - attacker.root.position.x) || 1 });
          // main: rage / xray / stage-break KO hooks (kept; _spawnImpact dropped —
          // it is now a shim over hitfx.spawn and would double-spawn the KO burst).
          if (this.rage) this.rage.onHitKO(attacker, defender);
          practiceAttackData(this, attacker, defender, dealt, { kind: 'ko', combo: (attacker.combo || 0) + 1, punish: _punish });
          // X-ray lane: rage-art / urge-smash KO blows trigger the X-ray beat.
          if (this.xray) this.xray.onHitKO(attacker, defender, hb);
          if (this.stageBreaks) this.stageBreaks.checkHit(attacker, defender, hb.move, result);
        } else {
          const isGrab = !!hb.move.isGrab;
          const isHeavy = hb.move.knock >= 4;
          const isCounter = result === 'counter';
          const isSurge = attacker.attackName === 'surge';
          if (attacker.attackName === 'kick') audio.kick();
          else if (attacker.attackName === 'grab') audio.grab();
          else if (isSurge) { /* surge sound played on startup */ }
          else audio.punch();
          audio.grunt(defender.isPlayer ? 1.05 : 0.9); voice.play(defender.char && defender.char.id, 'hit');
          // Tekken-tiered hitstop + shake: light < heavy < counter.
          this.arena.shake(
            (isCounter ? 0.5 : isGrab ? 0.45 : isHeavy ? 0.4 : 0.22) * this.feel.shake,
            (isCounter ? 0.3 : isGrab ? 0.28 : 0.2) * this.feel.shake);
          this._hitStop = (isCounter ? 0.14 : isGrab ? 0.1 : isHeavy ? 0.11 : 0.08) * this.feel.hitstop;
          // pt217u: Tekken reaction table (stagger/crumple/launch/screw/wall splat/floor bound/
          // knockdown, counter-hit) -> defender._reaction + spark/sound hook bus (combat-systems.js).
          let _wallHit = false;
          try {
            const reaction = reactionFor(hb.move, { counter: !!isCounter, airborne: !defender.onGround, crouching: defender.state === 'crouch',
              nearWall: !!(this.arena && this.arena.nearWall && this.arena.nearWall(defender)), juggleHits: attacker.combo || 0 });
            _wallHit = reaction === 'wall_splat';
            const fx = feelFor(reaction, { counter: !!isCounter });
            this._hitStop = Math.max(this._hitStop, fx.stopSec * this.feel.hitstop);
            defender._reaction = reaction;
            if (hb.move.purgeRage) { defender._rageUsed = true; if (defender.setRageAura) defender.setRageAura(false); } // 霊放 purifies rage
            emitCombat({ type: 'hit', reaction, counter: !!isCounter, spark: fx.spark, sound: fx.sound, attacker: attacker.char && attacker.char.id, move: attacker.attackName });
          } catch (e) { /* reaction layer is advisory; never break a hit */ }
          // Tekken hit-condition presentation (hitfx.js): gold spark on hit,
          // red-orange on counter, ring on heavies, character surge color kept.
          const fxType = isSurge ? 'surge' : isCounter ? 'counter' : isGrab ? 'grab' : isHeavy ? 'heavy' : 'hit';
          const fxColor = isSurge
            ? (attacker.char.surge?.color ?? attacker.char.colors.trim ?? 0xffffff)
            : undefined;
          this.hitfx.spawn(fxType, hb.x, hb.y, hb.z, {
            charId: attacker.char && attacker.char.id,
            color: fxColor,
            scale: isGrab ? 1.2 : isHeavy ? 1.1 : 0.9,
            dirX: Math.sign(defender.root.position.x - attacker.root.position.x) || 1,
          });

          const combo = attacker.registerCombo();
          // ANNOUNCER (CvS2 random commentary, cooldown-gated in announcer.js):
          // counter > hard > clean reactions, combo hype, near-death prompts.
          if (this._announcerFirstHit) { this._announcerFirstHit = false; announcer.trigger('first-attack', { chance: 0.8 }); }
          else if (defender.hp > 0 && defender.hp < defender.maxHp * 0.25 && attacker.hp < attacker.maxHp * 0.25) announcer.trigger('comeback', { chance: 0.6 });
          else if (defender.hp > 0 && defender.hp < defender.maxHp * 0.25) announcer.trigger('near-death', { chance: 0.55 });
          else if (dealt >= defender.maxHp * 0.30) announcer.trigger('powerful-hit', { chance: 0.5 });
          else if (isCounter && isHeavy) announcer.trigger('critical-hit', { chance: 0.65 });
          else if (combo >= 7) announcer.trigger('hype', { chance: 0.6 });
          else if (combo >= 4) announcer.trigger('combo', { chance: 0.65 });
          else if (dealt >= defender.maxHp * 0.18) announcer.trigger('big-damage', { chance: 0.6 });
          else if (isCounter) announcer.trigger('counter-hit', { chance: 0.6 });
          else if (isHeavy) announcer.trigger('hard-hit', { chance: 0.45 });
          else if (dealt >= defender.maxHp * 0.08) announcer.trigger('clean-hit', { chance: 0.4 });
          else if (!isHeavy) announcer.trigger('quick-strike', { chance: 0.12 });
          else announcer.trigger('random-comment', { chance: 0.03 });
          // Owner 2026-11-11: no hit counter and no damage number in a normal fight (the reference battle HUD
          // has neither). Practice mode only: the attack-data panel (practice-attack-data.js).
          practiceAttackData(this, attacker, defender, dealt, { kind: isCounter ? 'counter' : 'hit', combo,
            wall: _wallHit, punish: _punish, clean: !!(hb.move && hb.move.clean_hit) });
          if (this.stageBreaks) this.stageBreaks.checkHit(attacker, defender, hb.move, result);
          if (this.soulurge) this.soulurge.onHit(attacker, hb.move);
          if (this.rage && attacker.attackName && attacker.attackName.indexOf('R.') === 0) {
            this.rage.rageArtHit(attacker, hb);
          }
          if (this.soulurge && attacker.attackName === 'US.2+3') {
            this.soulurge.urgeSmashHit(attacker, hb);
          }
        }
        return; // one hit per swing
      }
    }
  }

  /* Legacy shim (hitfx 2026-10-22): the prototype sphere-burst is gone;
     all impact presentation now goes through the Tekken hit-effect stack
     (js/hitfx.js). Kept so any lane still calling _spawnImpact keeps working. */
  _spawnImpact(x, y, z, color, scale) {
    this.hitfx.spawn('hit', x, y, z, { color, scale: scale || 1 });
  }

  /* AI-driven Soul Surge presentation (same as the player's) */
  surgePresentation(fighter) {
    audio.soulSurge(fighter.char.id);
    this.ui.surgeFlash(fighter.char.surge?.color ?? fighter.char.colors.trim, fighter.char.surge?.accent ?? 0xffffff);
  }

  /* ---------------- Wrestling systems (owner item 4) ----------------
     Pin count 1-2-3 + kick-out, submission/tap-out (the existing
     ChronoGrapple chains, finally called from the fight), rope
     break at the stage wall, paired grapple entry. Only under
     wrestling rules; the Tekken flow never sees this. Entry: a
     downed defender with the attacker in grapple range — the
     player covers with BLOCK held (BLOCK+DOWN = submission),
     the CPU covers on its own after a beat (pin when the
     defender is beaten, submission while they still have fight).
     Defender struggle: player mashes limbs/block; CPU effort
     scales with its remaining HP. */
  _tickWrestling(dt) {
    const wm = this.wrestling;
    for (const [key, f] of [['p1', this.p1], ['p2', this.p2]]) {
      this._downT[key] = f.state === 'down' ? this._downT[key] + dt : 0;
    }
    if (!wm.active) {
      wm.tick(dt, {}); // decay post-break re-grapple immunity
      // Ring-out referee count (pauses itself while a pin or
      // submission is active; fires the recorded count-out
      // announcer pool at 10 through _onWrestlingEvent).
      if (wm.state !== 'over') wm.tickRingOut(dt, [this.p1, this.p2]);
      this._wrestlingAnchor = null;
      // Cover/lock pose states never leak into neutral.
      for (const f of [this.p1, this.p2]) {
        if (f.state === 'wrestlingCover' || f.state === 'wrestlingLock') {
          f.state = 'idle'; f.stateT = 0; f._wrestlingPose = null;
        }
      }
      for (const [atk, def, defKey] of [[this.p1, this.p2, 'p2'], [this.p2, this.p1, 'p1']]) {
        if (def.state !== 'down' || atk.state === 'down' || atk.hp <= 0 || def.hp <= 0) continue;
        const dist = Math.abs(atk.root.position.x - def.root.position.x);
        if (dist > wm.grappleRange) continue;
        const playerCover = atk === this.p1 && !this.ai1 && this.input.held && this.input.held.block;
        const cpuCover = (atk === this.p2 || this.ai1) && this._downT[defKey] > 0.4;
        if (!playerCover && !cpuCover) continue;
        const beaten = def.hp <= def.maxHp * 0.5;
        const kind = playerCover && this.input.down ? 'submission' : beaten ? 'pin' : 'submission';
        const chains = ['armbar', 'kimura', 'triangle', 'rear_naked_choke'];
        wm.startGrapple(atk, def, { kind, chain: chains[(this.round - 1) % chains.length] });
        break;
      }
      return;
    }
    const def = wm.defender;
    // Hold the pair at the grapple anchor: a cover/lock is contact,
    // the pair does not drift apart while the count/chain runs.
    if (!this._wrestlingAnchor) {
      this._wrestlingAnchor = { ax: wm.attacker.root.position.x, dx: def.root.position.x };
    }
    wm.attacker.root.position.x = this._wrestlingAnchor.ax;
    def.root.position.x = this._wrestlingAnchor.dx;
    wm.attacker.vx = 0; def.vx = 0;
    this._applyWrestlingPose(wm);
    let struggle = 0;
    if (def === this.p1 && !this.ai1) {
      const held = this.input.held || {};
      struggle = (held.block || held['1'] || held['2'] || held['3'] || held['4']) ? 1 : 0;
    } else {
      struggle = Math.max(0, Math.min(1, def.hp / def.maxHp));
    }
    wm.tick(dt, { struggle });
  }

  /* Cover/lock pose (held-source geometry in
     wrestling-systems.js WRESTLING_POSES): the attacker enters
     the pose state (own crouchHold/grab clip slot in
     fighter.js) and the IK hand targets are read from the
     real defender bones each tick — cover: right hand hooks
     the defender's leg, left hand posts on the mat beside the
     chest; lock: right hand on the collar (neck/shoulder),
     left hand on the elbow. Falls back to root-relative
     targets on a rig without those bones. */
  _boneWorld(fighter, names, fallback) {
    const bones = fighter && fighter.bones;
    if (bones) {
      for (const n of names) {
        const b = bones[n];
        if (b && b.getWorldPosition && typeof THREE !== 'undefined') {
          const v = b.getWorldPosition(new THREE.Vector3());
          return [v.x, v.y, v.z];
        }
      }
    }
    return fallback;
  }
  _applyWrestlingPose(wm) {
    const atk = wm.attacker, def = wm.defender;
    if (!atk || !def) return;
    const pose = poseForKind(wm.kind);
    if (atk.state !== pose.state) { atk.state = pose.state; atk.stateT = 0; }
    const dx = def.root.position.x, dz = def.root.position.z;
    const side = Math.sign(atk.root.position.x - dx) || 1;
    let handR, handL;
    if (wm.kind === 'pin') {
      handR = this._boneWorld(def, ['RightLeg', 'RightFoot', 'LeftLeg'],
        [dx + side * 0.25, 0.35, dz]);
      handL = [dx - side * 0.15, 0.05, dz + 0.45];
    } else {
      handR = this._boneWorld(def, ['Neck', 'Head', 'Spine2'],
        [dx, 0.55, dz]);
      handL = this._boneWorld(def, ['LeftForeArm', 'LeftArm', 'RightForeArm'],
        [dx + side * 0.3, 0.4, dz + 0.2]);
    }
    atk._wrestlingPose = { id: pose.id, kind: wm.kind, lean: pose.lean, handR, handL };
  }

  _onWrestlingEvent(ev) {
    // Announcer slot for every beat (to-record lines stay silent
    // until recorded — announcer.js only plays a real pool).
    if (ev.trigger) announcer.trigger(ev.trigger, { priority: 100 });
    // Mid-fight beats are HUD notes, never center-screen banners
    // (owner immersion law 2026-10-25; no-midfight-banners gate).
    if (ev.type === 'pinCount') this.ui.hudNote('PIN COUNT: ' + ev.count);
    else if (ev.type === 'kickOut') this.ui.hudNote('KICK OUT!');
    else if (ev.type === 'ropeBreak') this.ui.hudNote('ROPE BREAK!');
    else if (ev.type === 'submission') this.ui.hudNote('SUBMISSION!');
    else if (ev.type === 'escape') this.ui.hudNote('ESCAPED!');
    else if (ev.type === 'ringOutCount') {
      const who = ev.fighter === this.p1 ? 'P1' : 'P2';
      this.ui.hudNote('OUTSIDE THE RING — ' + who + ' COUNT: ' + ev.count + '/' + ev.limit);
    }
    else if (ev.type === 'ringOutReset') this.ui.hudNote('BACK IN THE RING — COUNT RESET');
    else if (ev.type === 'countOut' || ev.type === 'doubleCountOut') {
      // Count-out finish: named in _endRound, recorded
      // count-out announcer pool already triggered above.
      this._wrestlingFinish = ev;
      if (ev.type === 'countOut' && ev.loser) ev.loser.hp = 0;
      if (ev.type === 'doubleCountOut') { this.p1.hp = 0; this.p2.hp = 0; }
    }
    else if (ev.type === 'pinfall' || ev.type === 'tapOut') {
      // Finish the round through the normal round flow, named
      // as a pinfall/tap-out in _endRound (never a fake K.O.).
      this._wrestlingFinish = ev;
      if (ev.defender) ev.defender.hp = 0;
    }
  }

  /* ---------------- Round flow ---------------- */
  _timeOut() {
    // Piece 1 re-test Bug 2: the wall clock in _loop can race the sim
    // timer in _update — both call _timeOut. Guard here so the second
    // call cannot re-set HP after the round already ended.
    if (this.roundState !== 'fight') return;
    // TTT2 tag: timeout compares TOTAL team HP (active + benched), not
    // just the fighters in the ring.
    if (this.tagMatch) {
      const t1 = this.tagMatch.teamHp('p1'), t2 = this.tagMatch.teamHp('p2');
      if (t1 > t2) this.p2.hp = 0; else if (t2 > t1) this.p1.hp = 0;
      else { this.p1.hp = this.p2.hp = 0; }
    }
    else if (this.p1.hp > this.p2.hp) this.p2.hp = 0;
    else if (this.p2.hp > this.p1.hp) this.p1.hp = 0;
    else { this.p1.hp = this.p2.hp = 0; }
    // ANNOUNCER (2026-10-30): mark the timeout so _endRound announces 'time-up' instead of 'ko'.
    this._roundEndedByTimeout = true;
    this._endRound();
  }

  _endRound() {
    if (this.roundState !== 'fight') return;
    // ANNOUNCER (2026-10-30): consume the timeout flag here; _startRound also clears it.
    const _timedOut = !!this._roundEndedByTimeout;
    this._roundEndedByTimeout = false;
    this._announcerFirstHit = true; this._announcerTimeLow = false;
    this.roundState = 'over';
    music.setIntensity(0.3); // MUSIC: KO / time-up intensity drop (Tekken rule)
    this._roundLockT = 3.0;
    this.input.enable(false);

    const p1Down = this.p1.hp <= 0, p2Down = this.p2.hp <= 0;
    // Wrestling finish (pinfall/tap-out) names itself, not K.O.
    const _wf = this._wrestlingFinish;
    const _finishBanner = _wf
      ? (_wf.type === 'pinfall' ? 'PINFALL!'
        : _wf.type === 'countOut' ? 'COUNT OUT!'
        : _wf.type === 'doubleCountOut' ? 'DOUBLE COUNT OUT!'
        : 'TAP OUT!')
      : null;
    if (p1Down && !p2Down) { this.wins.p2++; this.p1._knockout(-1); this.p2.victory(); this.ui.banner(_finishBanner || 'K.O.'); }
    else if (p2Down && !p1Down) { this.wins.p1++; this.p2._knockout(1); this.p1.victory(); this.ui.banner(_finishBanner || 'K.O.'); }
    else { this.wins.p1++; this.wins.p2++; this.ui.banner(_finishBanner || 'DOUBLE K.O.'); }
    // ANNOUNCER: K.O. call interrupts commentary; then Perfect (no-damage
    // winner) or a kill call (Killshot/Annihilated). Time-up/double-KO have
    // no recorded clip yet (to-record slots) — K.O. clip covers the beat.
    announcer.trigger(_timedOut ? 'time-up' : (p1Down && p2Down) ? 'double-ko' : _wf ? _wf.trigger : 'ko', { priority: 100 });
    if (!_timedOut && !_wf && p1Down !== p2Down) {
      const _winner = p1Down ? this.p2 : this.p1;
      if (_winner.hp >= _winner.maxHp) announcer.trigger('perfect', { delayMs: 1500 });
      else announcer.trigger('kill-ko', { delayMs: 1500, chance: 0.75 });
    }

    this.ui.setRounds(this.wins, this.roundsToWin);
    this.ui.updateHP(this.p1, this.p2);
    if (this.soul) this.soul.onRoundEnd(p1Down, p2Down); // 試練の封 Trial's Seal
  }

  _afterRound() {
    if (this.training) {
      // TRAINING (modes lane): endless round vs the passive dummy.
      // The round resets instead of the match ending; the dummy is restored.
      this.wins = { p1: 0, p2: 0 };
      this.ui.setRounds(this.wins, this.roundsToWin);
      this.round = 1;
      this.ui.hudNote('RESET — DUMMY RESTORED');
      this._startRound();
      return;
    }
    if (this.wins.p1 >= (this.roundsToWin || ROUNDS_TO_WIN) ||
        this.wins.p2 >= (this.roundsToWin || ROUNDS_TO_WIN)) {
      this.running = false;
      const playerWon = this.wins.p1 > this.wins.p2;
      const result = this.wins.p1 === this.wins.p2 ? 'draw' : playerWon ? 'win' : 'lose';
      this.lastResult = result;
      // modes lane: a mode controller consumes the match result
      // (arcade ladder, story reincarnation, ...). Null = classic.
      if (this.onMatchEnd) this.onMatchEnd(playerWon, result);
      else this.ui.matchOver(playerWon, result);
    } else {
      this.round++;
      this._startRound();
    }
  }
}
