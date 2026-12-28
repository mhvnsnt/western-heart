/* ============================================================
   WESTERN HEART — Tekken-style presentation systems (pure)
   Owner Dec 27 2026 scope lock:
   - Western Heart stays a TEKKEN-style game. Style, gameplay
     and controls do NOT change.
   - From broadcast-wrestling 2K26 take ONLY what helps a Tekken-style game:
     camera/presentation, arena, wrestling-mode pieces
     (lighting, rope physics, cage/Inferno hazards, weapons).
   - NO broadcast-wrestling entrances: fight start is Tekken intro pose /
     special character interaction, then Round 1 / Fight.
   - Crowd is Tekken way: almost no crowd. No broadcast-wrestling crowd bowl
     as the default look.
   - No 2K code/assets held or copied (held 0, Xbox copy is
     encrypted, no readable PC copy). Handling patterns only,
     re-implemented Western Heart side (Chimera law: systems
     behaviour exact where it helps, look/identity ours).
   Pure functions, unit-testable without renderer/DOM.
   ============================================================ */

export const PRESENTATION_SCOPE = Object.freeze({
  style: 'tekken',
  controlsChanged: false,
  gameplayChanged: false,
  broadcastEntrances: false,
  crowd: 'tekken-minimal',
  fromBroadcast: Object.freeze(['camera', 'presentation', 'arena', 'wrestling-modes', 'lighting', 'rope-physics', 'weapons']),
});

/* ---------- Broadcast camera selection (2K26 patch 1.07:
   "Improved selection of cameras in broadcast mode",
   "Improved camera collision for steel cage",
   "Improved vertical tracking on high falls in brawls",
   interior camera settings; camera cuts/dynamic camera/
   shake-low/replay settings surface). Tekken readability
   wins: the default shot is always the Tekken side camera;
   broadcast cuts only on presentation events, never during
   an active exchange. ---------- */
export function selectBroadcastShot({
  arenaKind = 'tekken', event = 'fight', span = 4.5,
  airHeight = 0, closeCut = false,
} = {}) {
  if (event === 'intro') return 'tekken-intro';
  if (event === 'ko' || event === 'replay') return 'replay-close';
  if (airHeight >= 2.5) return 'high-fall-track';
  if (arenaKind === 'cage') return closeCut ? 'cage-close-inside' : 'cage-broadcast-outside';
  if (arenaKind === 'inferno') return closeCut ? 'inferno-close-inside' : 'inferno-broadcast-outside';
  if (arenaKind === 'backstage') return 'interior';
  if (arenaKind === 'wrestling-ring' && span >= 7) return 'broadcast-wide';
  return 'tekken-wide';
}

/** Camera cuts (2K "Camera Cuts: On") gated Tekken-style:
    cut only on presentation events after a minimum shot age;
    never cut mid-exchange, that breaks Tekken readability. */
export function cameraCutAllowed({ event = 'fight', shotAge = 0, activeExchange = false } = {}) {
  if (activeExchange) return false;
  if (!['intro', 'ko', 'replay', 'throw', 'stage-break', 'round-start'].includes(event)) return false;
  return shotAge >= 0.8;
}

/** High-fall vertical tracking: above 2.5 m airborne the look
    target tracks harder so a launched/diving fighter stays
    framed (2K26 brawl high-fall fix), Tekken ground anchor
    otherwise unchanged (fightCameraY). */
export function highFallTrack(groundY, maxY) {
  const g = Number.isFinite(groundY) ? groundY : 0;
  const air = Math.max(0, (Number.isFinite(maxY) ? maxY : g) - g);
  if (air < 2.5) return null; // caller keeps fightCameraY
  return {
    baseY: g + 1.75 + air * 0.62,
    lookY: g + 1.0 + air * 0.55,
  };
}

/** Camera shake setting surface (2K: Low default feel).
    Returns a multiplier; unknown level = low. */
export function shakeScale(level = 'low') {
  return { off: 0, low: 0.45, medium: 0.75, high: 1 }[level] ?? 0.45;
}

/** Interior camera collision (backstage rooms): keep the
    camera inside the room bounds with clearance, never in
    a wall/fence plane. */
export function interiorCameraClamp(pos, bounds, clearance = 0.55) {
  const c = Math.max(0, clearance);
  const clampAxis = (v, lo, hi) => {
    if (!Number.isFinite(v)) return (lo + hi) / 2;
    return Math.max(lo + c, Math.min(hi - c, v));
  };
  return {
    x: clampAxis(pos?.x, bounds.minX, bounds.maxX),
    y: clampAxis(pos?.y, bounds.minY ?? 0.5, bounds.maxY ?? 4),
    z: clampAxis(pos?.z, bounds.minZ, bounds.maxZ),
  };
}

/** Highlight/replay target: never an invisible fighter
    (2K26 highlight-reel bug class). Picks the visible
    fighter with the most recent impact, else first visible. */
export function replayTarget(fighters = []) {
  const visible = fighters.filter((f) => f && f.visible !== false && f.opacity !== 0);
  if (!visible.length) return null;
  return visible.reduce((best, f) => ((f.lastImpactAt ?? -1) > (best.lastImpactAt ?? -1) ? f : best), visible[0]);
}

/* ---------- Opening universal timing/camera LOCK ----------
   Exact lock from the Opening Fight Scene proof (PR #2141 stack,
   consumed by PR #2176 story/opening runtime): 14.0s of beats;
   166-frame/12fps proof = 13.833s. No silent timing/camera change
   in game or proof — owner instruction only, update lock+gate then.
   Universal stance-idle opening 83/83 (84 roster minus Madelyn
   test rig); bespoke DONE 2/83 (Rin, Zui), next batch REGISTERED
   13, bespoke owed after that batch 68/83. Rin story: 25 fight
   slots, 22 cutscene slots, built 1/22. Voice owed, never TTS:
   no line in this plan is spoken until a real recording exists. */
export const OPENING_TIMING_CAMERA_LOCK = Object.freeze({
  locked: true, ownerInstructionRequired: true, beatsTotalSeconds: 14.0,
  proofFrames: 166, proofFps: 12, proofSeconds: 166 / 12,
  beats: Object.freeze([
    [2.4, 'establishing', 'otsP1'], [2.6, 'otsP1', 'cuP2'],
    [3.0, 'otsP2', 'cuP1'], [2.0, 'lowAngle', 'orbit'],
    [1.6, 'orbit', 'fight'], [1.2, 'fight', 'fight'], [1.2, 'fight', 'fight'],
  ].map((b) => Object.freeze(b))),
  interpolation: 'smoothstep',
  stepIn: Object.freeze({ from: 10.0, to: 11.6, metres: 0.25 }),
});
export const OPENING_STORY_DENOMINATORS = Object.freeze({
  fighters: 83, universalOpening: 83, bespokeDone: 2,
  bespokeRegisteredNextBatch: 13, bespokeOwedAfterBatch: 68,
  rinStoryFightSlots: 25, rinStoryCutsceneSlots: 22,
  rinStoryCutscenesBuilt: 1, voiceOwed: true, neverTTS: true,
});
/* One opening plan attached to every mode fight (modes.js seam):
   universal basis + locked timing/camera, skippable to round 1.
   Bespoke staging/voice are NOT claimed here — registry lives in
   the opening stack (PR #2176); this plan never fabricates either. */
export function openingPlanForMode(mode, p1 = null, p2 = null) {
  return {
    mode: mode || null, p1, p2, basis: 'universal-stance-idle',
    timingCameraLock: OPENING_TIMING_CAMERA_LOCK,
    denominators: OPENING_STORY_DENOMINATORS,
    skippable: true, skipTo: 'round-1', controlHandoff: true,
    voiceOwed: true, neverTTS: true, bespokeClaimed: false,
  };
}

/* ---------- Tekken fight start (no broadcast-wrestling entrances) ----------
   Tekken way: each fighter intro pose/line in the arena,
   special paired interaction for rival pairs (dialogue +
   brief exchange, then both return to round-start marks),
   announcer Round 1 / Fight. Skippable, short. */
export function tekkenIntroPlan(a, b, specialPairs = []) {
  const pair = specialPairs.find((p) =>
    (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
  return {
    type: pair ? 'special-interaction' : 'intro-poses',
    entrance: false,
    skippable: true,
    beats: pair
      ? ['face-off', 'dialogue', 'brief-exchange', 'return-to-marks', 'round-call']
      : ['intro-pose-a', 'intro-pose-b', 'face-off', 'round-call'],
    roundStartMarks: true,
    timingCameraLock: OPENING_TIMING_CAMERA_LOCK,
    voiceOwed: true, neverTTS: true,
  };
}

/* ---------- Crowd: Tekken way, almost none ----------
   Tekken arenas read as place + atmosphere, not a broadcast-wrestling
   crowd bowl. Wrestling-ring arenas keep only a sparse,
   distant, dim suggestion; backstage/canon none. */
export function crowdProfile(arenaKind = 'tekken') {
  if (arenaKind === 'wrestling-ring' || arenaKind === 'cage' || arenaKind === 'inferno') {
    return { density: 0.15, distance: 'distant', brightness: 0.35, animated: false };
  }
  return { density: 0, distance: 'none', brightness: 0, animated: false };
}

/* ---------- Lighting: broadcast-wrestling presentation values ----------
   Broadcast ring lighting behaviour: bright even ring
   canvas, strong key + fill so fighters read from the
   hard camera, rim separation, truss spots, darkened
   surroundings. Applied as values on Western Heart rigs;
   arena identity/grade stays ours. */
export function broadcastLightingProfile(arenaKind = 'wrestling-ring') {
  const ring = ['wrestling-ring', 'cage', 'inferno'].includes(arenaKind);
  return {
    keyIntensity: ring ? 3.2 : 2.4,
    fillIntensity: ring ? 1.4 : 1.0,
    rimIntensity: 1.8,
    trussSpots: ring ? 4 : 0,
    canvasEvenness: ring ? 0.9 : 0.6,
    surroundDarken: ring ? 0.55 : 0.3,
    exposure: 1.05,
  };
}

/* ---------- Rope physics: broadcast-wrestling behaviour ----------
   Ropes are tensioned springs: a body hitting them
   deflects the span, stores energy, rebounds the body
   (Irish-whip bounce), then oscillates with damping.
   Pure spring step per rope span; renderer draws the
   deflected curve, gameplay reads rebound velocity. */
export function ropeSpringStep(state, dt, impulse = 0) {
  const s = { x: state?.x ?? 0, v: state?.v ?? 0 };
  const step = Math.min(Math.max(dt || 0, 0), 1 / 30);
  const stiffness = 90, damping = 7;
  s.v += impulse;
  const a = -stiffness * s.x - damping * s.v;
  s.v += a * step;
  s.x += s.v * step;
  return { x: s.x, v: s.v, rebound: Math.max(0, s.v) };
}

/* ---------- Inferno arena hazard (2K26 Inferno, Tekken
   arena-hazard adaptation) ----------
   Ring surrounded by flame wall. Shared temperature
   meter rises on impactful offense (heavy/launcher/
   throw/dive/signature-class), barely on light pokes.
   At full temperature a wall-throw into the flame ends
   the round (hazard KO). Tekken rounds/KO otherwise
   unchanged; this is an arena hazard, not a new style. */
export function infernoAdd(temp, moveClass) {
  const gain = {
    light: 1, medium: 3, heavy: 7, launcher: 10,
    throw: 12, dive: 14, signature: 33, finisher: 100,
  }[moveClass] ?? 0;
  return Math.max(0, Math.min(100, (Number.isFinite(temp) ? temp : 0) + gain));
}
export function infernoFlameHeight(temp) {
  const t = Math.max(0, Math.min(100, Number.isFinite(temp) ? temp : 0));
  return 0.8 + (t / 100) * 1.7; // metres, rises/brightens with meter
}
export function infernoFinishReady(temp, nearFlame, opponentGrabbed) {
  return temp >= 100 && !!nearFlame && !!opponentGrabbed;
}

/* ---------- Weapons on Tekken inputs ----------
   No new buttons, no broadcast-wrestling control scheme. Tekken notation
   1/2/3/4 + directions, context does the work:
   - 1+2 near a weapon/ladder/table: interact (pick up,
     climb, set up) — Tekken throw-button pair as the
     universal context input.
   - Holding a weapon: 1 swing, 2 overhead, f+1 thrust,
     3 throw weapon, 4 drop. Weapon breaks after hits.
   - Ladder: 1+2 climb, u/d move on ladder, at top:
     1/2 strike, f+3/f+4 diving attack, 1+2 grapple on
     top (fight on top of the ladder), b,b dismount.
   - Table: 1+2 set up / lean; throw/launcher into a set
     table = slam through table (hazard damage + break).
   - Thumbtacks: 1+2 pour (once), slam/throw onto tacks
     = extra damage + tack stick visual; area persists.
   - Chair: pickup/swing/throw as above; seated chair
     1+2 = sit/stand context for corner setups.
   - Diving attacks: from top rope/ladder/barricade/
     apron height, f+3 (dive kick class) / f+4 (body
     press class), character dive move if authored. */
export const WEAPON_INPUTS = Object.freeze({
  interact: '1+2',
  swing: '1', overhead: '2', thrust: 'f+1',
  tossWeapon: '3', drop: '4',
  climb: '1+2', ladderMove: 'u/d', ladderStrike: '1/2',
  ladderGrapple: '1+2', ladderDive: 'f+3/f+4', dismount: 'b,b',
  tableSetup: '1+2', tableSlam: 'throw/launcher into set table',
  thumbtacksPour: '1+2', dive: 'f+3/f+4',
});
export function weaponAction({ context, input, holding = null, onLadder = false, atLadderTop = false } = {}) {
  if (onLadder) {
    if (input === 'f+3' || input === 'f+4') return atLadderTop ? 'ladder-dive' : 'ladder-dive-low';
    if (input === '1+2') return atLadderTop ? 'ladder-top-grapple' : 'ladder-climb';
    if (input === '1' || input === '2') return 'ladder-strike';
    if (input === 'b,b') return 'ladder-dismount';
    return null;
  }
  if (holding) {
    return { '1': 'weapon-swing', '2': 'weapon-overhead', 'f+1': 'weapon-thrust', '3': 'weapon-throw', '4': 'weapon-drop' }[input] ?? null;
  }
  if (input === '1+2') {
    return {
      chair: 'pickup-chair', ladder: 'climb-ladder', table: 'setup-table',
      thumbtacks: 'pour-thumbtacks', weapon: 'pickup-weapon',
    }[context] ?? null;
  }
  if ((input === 'f+3' || input === 'f+4') && ['top-rope', 'barricade', 'apron', 'ladder-top'].includes(context)) {
    return 'diving-attack';
  }
  return null;
}
export function hazardDamage(kind) {
  return {
    'table-slam': 18, 'thumbtack-slam': 10, 'chair-hit': 8,
    'ladder-dive': 16, 'inferno-flame': 999, // round-ending hazard
  }[kind] ?? 0;
}
