/* Western Heart — STORY / OPENING runtime hookup (2026-12-25).
   One seam joining the three held systems that were built but never
   wired into fight flow:
     1. Opening Fight Scene (game/js/opening-fight-scene.js, PR #2141
        merged into the opening stack): universal 83/83 stance basis,
        bespoke done 2/83 (Rin, Zui), TIMING_CAMERA_LOCK 13.833s proof.
     2. Tekken cutscene system (game/js/tekken-cutscene.js): camera /
        facial / lip-sync / QTE / transition / skip, Rin Fight 1 scene.
     3. Rin story data (PR #2111 game/data/rin-story.json +
        rin-cutscenes.json, still unmerged): chapters, opponents,
        arenas, expanded second part.
   Render law (owner): actual rigged 3D models, clean mesh + PBR.
   No point-splat, no select-card image, no static T-pose, no
   hand-tooled substitute. This module is timeline/registry data only;
   it never fabricates a model, a clip, or a voice.
   Voice law: never TTS. Every line below is either already-held text
   quoted verbatim with its provenance/status, or null. Placeholder
   subtitle text is NOT canon and NOT a recording: voiceOwed stays
   true until the owner records/approves the real line.
   — Muse Cape */
import { OPENING_REGISTRY, TIMING_CAMERA_LOCK, coverage, openingFor }
  from './opening-fight-scene.js';
import { CutscenePlayer, RIN_FIGHT1_CUTSCENE } from './tekken-cutscene.js';

/* ---- Bespoke intro NEXT BATCH (registry stage, not done) ----------
   Order = Rin story fight order (PR #2111 chapters 2-9, then the
   expanded second-part tail Diablo -> Dio), i.e. the fighters the
   story/opening actually needs next. `action` is staging derived
   ONLY from held data: the fighter's held voice `direction` +
   held base/source character in game/data/voices/<id>.json, played
   on the held stance-idle clip. No new canon, no invented line:
   `lineCandidate` quotes the held intro-01 text verbatim with its
   recorded status; it does not enter openingFor() beats until the
   owner approves it and a real voice exists. Bespoke DONE therefore
   stays 2/83; this batch is bespoke REGISTERED 13, owed in-engine
   acting + owner line verdict + voice for every entry. */
const held = (id, action, lineCandidate, lineStatus, source) => ({
  id, stage: 'registered', bespokeDone: false, action,
  stanceClip: 'stance-idle (held)', lineCandidate, lineStatus,
  lineSource: `game/data/voices/${id}.json intro-01`,
  baseSource: source, voiceOwed: true, voice: null, neverTTS: true,
  ownerLineVerdictOwed: true, inEngineActingOwed: true,
  render: { actualRiggedModel: true, pointSplat: false, cardImage: false, staticTPose: false },
});
export const BESPOKE_NEXT_BATCH = [
  held('pantera', 'luchador showman stance-idle, crowd-work snarl/roar bark (held King bank, no spoken line)',
    null, 'verified-bank-grunts-only', 'King voice bank (owner ear-checked 2026-10-24)'),
  held('sakura', 'playful kung-fu idol stance-idle, bright teasing bounce',
    "Let's dance, let's fight!", 'placeholder-subtitle-only', 'Ling Xiaoyu base'),
  held('kinpo', 'Kazama counter-girl stance-idle, spunky sharp guard',
    "Kazama style doesn't lose.", 'placeholder-subtitle-only', 'Asuka Kazama base'),
  held('awapop', 'bubbly pop-fighter stance-idle, effervescent bounce',
    "Pop pop! Let's go!", 'placeholder-subtitle-only', 'Lucky Chloe personality base'),
  held('kingtyrant', 'capoeira showman stance-idle, rhythmic crowd play',
    'Feel the rhythm!', 'placeholder-subtitle-only', 'Eddy Gordo base'),
  held('star', 'capoeira stance-idle, bright relentless tide rhythm',
    'Dance with the star!', 'placeholder-subtitle-only', 'Christie Monteiro base'),
  held('phantom', 'ghost-samurai stance-idle, sword-ready stillness',
    'I cut between worlds.', 'placeholder-subtitle-only', 'Yoshimitsu base'),
  held('skull', 'brutal kickboxing stance-idle, unhinged laugh beat',
    "I'll break you laughing.", 'placeholder-subtitle-only', 'Bryan Fury base'),
  held('zen', 'meditation stillness stance-idle, silent intro (held "...")',
    '...', 'teardown-unverified-by-ear', 'R_ZEN Eastern Mind teardown voice'),
  held('gyou', 'cannot-stop-moving stance-idle, rapid breathless advance',
    'Too slow already!', 'teardown-unverified-by-ear', 'R_GYOU Eastern Mind teardown voice'),
  held('demonio', 'Mishima karate stance-idle, cold discipline cracking',
    'The demon wakes.', 'teardown-unverified-by-ear', 'R_JIN Eastern Mind teardown voice'),
  held('diablo', 'Mishima boss stance-idle, gruff warlord contempt',
    'I am the devil you deserve.', 'placeholder-subtitle-only', 'Heihachi Mishima base'),
  held('dio', 'raging-demon stance-idle, apocalyptic calm',
    'Know the power of the fist.', 'placeholder-subtitle-only', 'Akuma base'),
];
export const NEXT_BATCH_BY_ID = Object.fromEntries(
  BESPOKE_NEXT_BATCH.map((e) => [e.id, e]));

/* ---- Rin story flow (measured from PR #2111 data, not rounded) ---
   Chapters 0-10. First-half bouts: Zui, Pantera, Sha x3, Kai x2,
   Phantom, Skull, Zen, Gyou, Demonio, Assembled Soul = 13.
   Expanded second part (supersedes where conflict): 12 fights,
   Demonio -> ... -> Demonio-stronger -> Diablo -> Dio.
   Cutscene slots: prologue + pre/post per chapter = 1 + 10*2 = 21,
   + ending = 22. Only Fight 1 (BYOU/Zui) has a built scene today;
   every other slot is a registered plan with voice/acting owed. */
export const RIN_STORY_FLOW = {
  fighter: 'rin', sourceData: 'PR #2111 game/data/rin-story.json + rin-cutscenes.json (unmerged)',
  chapters: 11, firstHalfBouts: 13, secondPartFights: 12,
  fightSlots: 25, cutsceneSlots: 22, cutscenesBuilt: 1,
  secondPartOrder: ['demonio', 'zui', 'pantera', 'kingtyrant', 'star',
    'phantom', 'skull', 'zen', 'gyou', 'demonio-stronger', 'diablo', 'dio'],
  ending: 'Central Mountain top, throne, side face in hand, head tilt, zoom out (owner spec; not built)',
  voiceOwed: true, neverTTS: true,
};
export function storyCoverage() {
  const c = coverage();
  return {
    fighters: c.fighters, universalOpening: c.universalWired,
    bespokeDone: c.bespoke, bespokeRegisteredNextBatch: BESPOKE_NEXT_BATCH.length,
    bespokeOwedAfterBatch: c.bespokeOwed - BESPOKE_NEXT_BATCH.length,
    storyFightSlots: RIN_STORY_FLOW.fightSlots,
    cutsceneSlots: RIN_STORY_FLOW.cutsceneSlots,
    cutscenesBuilt: RIN_STORY_FLOW.cutscenesBuilt,
    timingCameraLock: TIMING_CAMERA_LOCK.locked,
    proofSeconds: TIMING_CAMERA_LOCK.proofSeconds,
  };
}

/* ---- Fight-flow hookup --------------------------------------------
   planOpening(p1,p2,opts): the Opening Fight Scene plan for any pair,
   enriched with next-batch registry staging when present. Candidate
   lines are attached as data only (lineCandidate), never as spoken
   beats, until owner verdict + real voice. */
export function planOpening(p1, p2, opts = {}) {
  const plan = openingFor(p1, p2, opts);
  const enrich = (id) => NEXT_BATCH_BY_ID[id]
    ? { ...NEXT_BATCH_BY_ID[id] }
    : { id, stage: OPENING_REGISTRY[id].bespoke ? 'done' : 'universal-stance',
        bespokeDone: !!OPENING_REGISTRY[id].bespoke, voiceOwed: true, neverTTS: true };
  return { ...plan, flow: { after: 'versus-setup', before: 'round-1-control',
      skippable: true, skipTo: 'round-1', controlHandoff: true },
    timingCameraLock: TIMING_CAMERA_LOCK,
    introStaging: { p1: enrich(p1), p2: enrich(p2) } };
}

/* planStoryFight(opponentId): story pre-fight cutscene plan. Fight 1
   returns the built Tekken-grammar scene; later opponents return the
   registered beat skeleton (face-assembly -> arrival -> pre-fight ->
   camera-to-fight -> post -> claim) with NO invented dialogue. */
export function planStoryFight(opponentId) {
  if (opponentId === 'zui') {
    return { id: RIN_FIGHT1_CUTSCENE.id, built: true,
      scene: RIN_FIGHT1_CUTSCENE, voiceOwed: true, neverTTS: true,
      opening: planOpening('rin', 'zui', { arena: 'liminal' }) };
  }
  const staging = NEXT_BATCH_BY_ID[opponentId] || null;
  return { id: `rin-story-${opponentId}`, built: false, opponent: opponentId,
    beats: ['face-assembly', 'arrival', 'pre-fight-dialogue-owed',
      'camera-to-fight-transition', 'post-fight', 'nameplate-claim'],
    dialogue: null, dialogueOwed: 'owner lines only; never TTS, none invented here',
    introStaging: staging, voiceOwed: true, neverTTS: true,
    opening: OPENING_REGISTRY[opponentId]
      ? planOpening('rin', opponentId) : null };
}

/* attachStoryOpening(opts, {mode,p1,p2}): the modes.js seam. Mutates
   and returns the fight opts object startFight() already receives, so
   the renderer/round-intro consumes one plan instead of three
   disconnected systems. Pure data: safe if the consumer ignores it. */
export function attachStoryOpening(opts, { mode = null, p1 = null, p2 = null } = {}) {
  if (!opts || typeof opts !== 'object') return opts;
  try {
    if (p1 && p2 && OPENING_REGISTRY[p1] && OPENING_REGISTRY[p2]) {
      opts.openingFightScene = planOpening(p1, p2, { arena: opts.stage || null });
    }
    if (mode === 'story') {
      const foe = p2 || (opts.enemyChar && opts.enemyChar.id) || null;
      opts.storyCutscene = foe ? planStoryFight(foe) : planStoryFight('zui');
    }
  } catch (e) { opts.storyOpeningError = String(e && e.message || e); }
  return opts;
}

/* Runtime player for the built scene (skip lands on FIGHT/control). */
export function createStoryCutscenePlayer() {
  return new CutscenePlayer(RIN_FIGHT1_CUTSCENE);
}
export { RIN_FIGHT1_CUTSCENE, TIMING_CAMERA_LOCK };
