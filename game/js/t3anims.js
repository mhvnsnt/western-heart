/* t3anims.js — REAL Tekken 3 animation clips for Western Heart.
 *
 * Loads the decoded T3 motion banks (wh-anim/1 JSON format) and converts
 * them to THREE.AnimationClip for the game's AnimationMixer.
 *
 * Source: assets/anim/t3/<bank>/*.json — one bank per decoded T3
 *         character (king, jin, xiaoyu, bryan, gunjack, yoshimitsu,
 *         paul, lei, nina, hwoarang, eddy, julia, anna, bosconovitch,
 *         armorking; heihachi = heihachi_on_jin, plus an own-rig
 *         heihachi_ownrig decode), decoded from the owner's T3 disc via
 *         lab/tools/t3_motion_bake.py. Remainder banks + mokujin blocker:
 *         docs/anim/T3-REMAINDER-BANKS-20261020.md.
 * Provenance: REAL T3 motion data, not procedural. See docs/anim/PROCEDURAL_AUDIT.md.
 *
 * Bone names in the JSON (Hips, Spine, etc.) match the game's stripped
 * Mixamo bone names (mixamorigHips -> Hips), so tracks bind directly.
 * Each fighter plays ONLY their own moveset source's bank (see
 * SOURCE_TO_BANK + fighter.js bankIdFor) — a fighter must never be
 * animated with a different character's clips.
 */

/* REAL T7 SHOW CLIPS (STEP6, 2026-12-09): a bank's own Tekken 7 round intros and win poses, copied frame for frame
   from the game's own clips by tools/anim/t7_show_bank.py (Pantera = King T7: kg_s00..kg_s04 = kinrotsm clips
   1131..1135, kg_w00 / kg_w01 = 1136 / 1137). Every file is "anim_set": "SHOW": the anim gate keeps them out of
   FIGHT (createT3Actions), createT3ShowActions makes them INTRO_OUTRO actions (crossover.json show_to_fight slots
   intro_t7 / win_t7), and fighter.js plays them only in the round-1 intro and the victory state. Only the banks
   listed here fetch them. */
export const T7_SHOW_CLIPS = Object.freeze({
  t7_king: Object.freeze({
    intro: ['show_kg_s00.json', 'show_kg_s01.json', 'show_kg_s02.json', 'show_kg_s03.json', 'show_kg_s04.json'],
    win: ['show_kg_w00.json', 'show_kg_w01.json'],
  }),
});

const T3_CLIP_DEFS = {
  // Game action -> T3 clip file + playback mode
  // Neutral standing stance = move-index slot 3 (n0madic/Tekken3Remake
  // docs/research/code/moves.md: row +0x10 stance slot, 3 = standing).
  // t3_stance.json is slot 0, a round-start intro move — not the idle.
  //
  // SHOW-ANIMATION LOCK (owner 2026-10-23): show animations and fight moves
  // are SEPARATE LOCKED SETS. Actions flagged show:true (intro, win poses)
  // are SHOW: intros/cutscenes ONLY, must NEVER enter a fighter's moveset
  // without the user's explicit approval. Everything else is FIGHT.
  // Bank clip JSONs carry the same split as "anim_set" (+ sets.json manifest).
  stance:  { file: 't3_neutral.json', loop: true  },
  intro:   { file: 't3_stance.json',  loop: false, show: true },
  light:   { file: 't3_light.json',   loop: false },  // punch (J)
  medium:  { file: 't3_medium.json',  loop: false },  // kick (K)
  heavy:   { file: 't3_heavy.json',   loop: false },  // heavy attack
  grab:    { file: 't3_grab.json',    loop: false },  // command grab (U)
  block:   { file: 't3_block.json',   loop: false, hold: true },  // stand-to-guard rise, played once and held (fighter.js _playT3)
  hit:     { file: 't3_hit.json',     loop: false },  // hitstun reaction
  launch:  { file: 't3_hit_launch.json', loop: false, noRise: true }, // launched (physics owns the arc)
  ko:      { file: 't3_ko.json',      loop: false },  // knocked out
  win:     { file: 't3_win_rp.json',  loop: true, show: true },  // victory pose (SHOW)
  walkFwd: { file: 't3_walk_fwd.json', loop: true },
  walkBack:{ file: 't3_walk_back.json', loop: true },
  dash:    { file: 't3_dash_fwd.json', loop: false },
  crouch:  { file: 't3_crouch.json',  loop: false },  // stand -> crouch (slot 0x3b)
  crouchHold:{ file: 't3_crouch_hold.json', loop: true }, // crouching neutral (slot 40)
  backdash:{ file: 't3_backdash.json', loop: false },
  // Tekken run (2026-11-10, Pantera pass 5): King T7 sRUN__00F (Bco_run00) -> sRUN__01F (Bco_run01) -> sRUN__02F
  // (Bco_run02) -> sRUN__03F (Bco_run01 again) <-> sRUN__02F; baked by t7_generic_bank_bake.py. Only own-slot T7
  // banks that baked them have these files (missing files are tolerated like the other optional slots).
  runStart:{ file: 't3_run_start.json', loop: false },
  runA:    { file: 't3_run_a.json', loop: false },
  runB:    { file: 't3_run_b.json', loop: false },
  // noRise: the game's jump/launch physics lifts the fighter, so the clip
  // keeps its crouch/landing compression but not its rise (else the
  // height doubles: hips measured at 2.46 m mid-jump before this).
  jumpUp:  { file: 't3_jump_up.json', loop: false, noRise: true },
  jumpFwd: { file: 't3_jump_fwd.json', loop: false, noRise: true },
  jumpBack:{ file: 't3_jump_back.json', loop: false, noRise: true },
  sidestepA:{ file: 't3_sidestep_a.json', loop: false },
  sidestepB:{ file: 't3_sidestep_b.json', loop: false },
};

// Bones in the game's Mixamo skeleton that the T3 clips drive.
// T3 JSON uses these exact names (Root/Hips/Spine/etc.).
const T3_BONES = ['Root','Hips','Spine','Chest','Neck','Head',
  'LeftShoulder','LeftArm','LeftForeArm','LeftHand',
  'RightShoulder','RightArm','RightForeArm','RightHand',
  'LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase',
  'RightUpLeg','RightLeg','RightFoot','RightToeBase'];

// Decoded T3 motion banks. Real teardown animation data (wh-anim/1 JSON),
// one bank per T3 character decoded so far.
// Paths are relative to the game page like every other game asset
// (assets/portraits, assets/*_moves.json). DEPLOY NOTE (verified live
// 2026-10-19): the game is served at the site root, so the previous
// '../assets/anim/...' base resolved ABOVE the game and 404'd every
// clip in production — the banks must live under game/assets/anim/.
import { checkClip, CTX, markShowClip } from './anim-gate.js';
import { ASSET_CONFIG, repoPathForModelUrl } from './asset-config.js';
export const T3_BANKS = {
  king:       'assets/anim/t3/king_on_pantera_leoman/',
  jin:        'assets/anim/t3/jin/',
  xiaoyu:     'assets/anim/t3/xiaoyu/',
  bryan:      'assets/anim/t3/bryan/',
  gunjack:    'assets/anim/t3/gunjack/',
  yoshimitsu: 'assets/anim/t3/yoshimitsu/',
  // Remainder banks (2026-10-20, T3 bank recovery): REAL divmot
  // banks decoded from TEKKEN3.BNS through the same bake pipeline
  // (forward-merged with main's PR #389 combat-animation rewrite).
  // armorking = divmot03_king baked on King's OWN rig (Armor King has
  // no T3 divmot of his own; reached via the fighter.js override).
  // heihachi_ownrig = divmot13 decoded onto Heihachi's OWN rig via the
  // pose-chain pivot override for his geometry-less KMD parts 2/9/13
  // (docs/anim/T3-REMAINDER-BANKS-20261020.md). The 'heihachi' bank key
  // keeps main's merged heihachi_on_jin/ (same motion, Jin's skeleton);
  // the own-rig decode ships as an alternative — one line to switch.
  // mokujin: NO bank — divmot15 is absent from the owner's disc image
  // (BNS entry 295 has size 0); no fighter references him as a source.
  paul:         'assets/anim/t3/paul/',
  lei:          'assets/anim/t3/lei/',
  nina:         'assets/anim/t3/nina/',
  hwoarang:     'assets/anim/t3/hwoarang/',
  eddy:         'assets/anim/t3/eddy/',
  julia:        'assets/anim/t3/julia/',
  anna:         'assets/anim/t3/anna/',
  bosconovitch: 'assets/anim/t3/bosconovitch/',
  heihachi_ownrig: 'assets/anim/t3/heihachi/',
  armorking:    'assets/anim/t3/armorking/',
  // Law (2026-10-23, Buffalo Bill pull): divmot01_law.bin baked onto Law's
  // own T3 18-part rig (lab/tools/t3_motion_bake.py --bank law). Buffalo
  // Bill's moveset source is 'law', so bankIdFor resolves him here.
  law:          'assets/anim/t3/law/',
  // Heihachi's OWN divmot13 motion stream, posed on Jin's T3 skeleton:
  // heihachi191's KMD has no hip/shoulder vertex data, so his body can't
  // be fitted (docs/anim/PROCEDURAL_AUDIT.md). tools/anim/t3_row_bake.py
  // --bank heihachi --kmd-from jin. Real Heihachi motion, Jin proportions.
  heihachi:   'assets/anim/t3/heihachi_on_jin/',
  // Last decoded banks (2026-10-23, tools/anim/t3_bake_bank.py): own divmot motion on each character's
  // own body. ogre = divmot14 (Ogre / True Ogre), kuma = divmot11 (Kuma; Panda shares it in T3),
  // gon = divmot19, law = divmot01 (Marshall Law).
  ogre:       'assets/anim/t3/ogre/',
  kuma:       'assets/anim/t3/kuma/',
  // T7-sourced banks (2026-11-03, SmutBase T7 bank production): REAL Tekken 7 motion baked through the
  // 0x64 game-sampler conversion + the proven 0xC8 mannequin path (tools/anim/t7_c8_stance_bake.py) into
  // wh-anim/1 bank dirs — each bank is the character's OWN T7 state moves (kamae, walks, dashes, guard,
  // damage, down states) from their motbin tables, never another character's clips
  // (docs/anim/RAVEN-ANIM-GAP-20261023.md isolation doctrine). raven serves Pond, luckychloe serves Ryusan.
  raven:      'assets/anim/t3/raven/',
  luckychloe: 'assets/anim/t3/luckychloe/',
  // 2026-12-23 roster lane: feng (TTT2 Feng Wei bank, already in repo) serves Okashii Gyoza.
  feng: 'assets/anim/t3/feng/',
  t7_fen: 'assets/anim/t3/t7_fen/',
  // 2026-12-14: akuma serves Dio (owner 2026-10-22: Dio takes Akuma's slot, all of his moves, stance and animations).
  // Akuma's OWN T7 state moves, copied out of game/assets/anim/t7/mrx/graph-clips by tools/anim/t7_bank_from_graph.py
  // (the same converted frames the baker writes; slot picks match tools/anim/t7_generic_slots.py on mrx).
  akuma:      'assets/anim/t3/akuma/',
  // T7 generic banks (2026-11-10, owner: "negativo should have only had t7 data from negan"): each T7-stance
  // fighter's base character's OWN walk / dash / crouch / jump / sidestep / guard / damage / KO states, named by its
  // own motbin stance cancel table (tools/anim/t7_generic_slots.py; plans in tools/anim/t7_generic_slots/<code>.json)
  // and baked through the same 0x64 game-sampler + 0xC8 mannequin path (tools/anim/t7_generic_bank_bake.py --slots).
  // fighter.js OWN_SLOT_BANKS lays each over its fighter's bound bank slot by slot, so the base's own T7 state plays
  // wherever it exists and no Tekken 3 clip does.
  t7_king:       'assets/anim/t3/t7_king/',
  t7_heihachi:   'assets/anim/t3/t7_heihachi/',
  t7_bryan:      'assets/anim/t3/t7_bryan/',
  t7_bob:        'assets/anim/t3/t7_bob/',
  t7_xiaoyu:     'assets/anim/t3/t7_xiaoyu/',
  t7_yoshimitsu: 'assets/anim/t3/t7_yoshimitsu/',
  t7_hwoarang:   'assets/anim/t3/t7_hwoarang/',
  t7_kuma:       'assets/anim/t3/t7_kuma/',
  t7_panda:      'assets/anim/t3/t7_panda/',
  t7_julia:      'assets/anim/t3/t7_julia/',
  t7_lee:        'assets/anim/t3/t7_lee/',
  t7_lars:       'assets/anim/t3/t7_lars/',
  t7_negan:      'assets/anim/t3/t7_negan/',
  // 2026-11-10: Thor's canon base Ganryu (code gan, tools/anim/t7_generic_slots/gan.json), same bake path.
  t7_ganryu:     'assets/anim/t3/t7_ganryu/',
  // 2026-11-10: Gyou's base Paul Phoenix (code pau, tools/anim/t7_generic_slots/pau.json), same bake path.
  t7_paul:       'assets/anim/t3/t7_paul/',
  // TTT2-sourced banks (2026-11-04): REAL Tekken Tag Tournament 2 motion decoded with the shipped
  // 0x64/0xC8 MOTA decoders and baked via the calibrated sampler convention (tools/anim/ttt2_bank_bake.py)
  // — each bank is the character's OWN TTT2 state moves per the join tables
  // (docs/tech/ttt2-mota/join/). roger serves Menajerii (Vixen, base Roger Jr.), jun serves
  // Megami (Parvati, base Jun Kazama).
  roger:      'assets/anim/t3/roger/',
  jun:        'assets/anim/t3/jun/',
  gon:        'assets/anim/t3/gon/',
  law:        'assets/anim/t3/law/',
  // Forest Law's own divmot20 motion posed on Law's body (his KMDs do not fit; heihachi_on_jin pattern).
  forestlaw:  'assets/anim/t3/forestlaw_on_law/',
  // Fill 3 TTT2 banks (2026-11-07, docs/tech/ttt2-mota/join/FILL3-BANKS.md): each fighter's OWN base character's
  // TTT2 state moves. They cover only part of the action slots, so they are never bound alone: fighter.js
  // OWN_SLOT_BANKS lays each over its fighter's bound bank slot by slot (docs/anim/BANK-AUDIT-2026-11-07.md).
  steve_fox:  'assets/anim/t3/steve_fox/',
  asuka:      'assets/anim/t3/asuka/',
  lee:        'assets/anim/t3/lee/',
  lars:       'assets/anim/t3/lars/',
  alisa:      'assets/anim/t3/alisa/',
  christie:   'assets/anim/t3/christie/',
  miguel:     'assets/anim/t3/miguel/',
  ganryu:     'assets/anim/t3/ganryu/',
  dragunov:   'assets/anim/t3/dragunov/',
  panda:      'assets/anim/t3/panda/',
  bob_satsuma: 'assets/anim/t3/bob_satsuma/',
  zafina:     'assets/anim/t3/zafina/',
  emilie:     'assets/anim/t3/emilie/',
  // 2026-12-27 lane A owner picks: Titan = Jinpachi, Hollow = Unknown — their own TTT2 banks
  // (rows.pack + t3_neutral own stance) bind as primary; shared proxy banks retired for both.
  jinpachi:   'assets/anim/t3/jinpachi/',
  unknown:    'assets/anim/t3/unknown/',
  // 2026-12-27 lane B owner picks: Michelle Chang (Tyneshia) + Bruce Irvin (Kobra) own TTT2 banks,
  // already on disk (rows.pack + hit_frames + state clips); registered so each binds its OWN bank.
  // Bruce bank has no t3_neutral.json yet: his kamae (amba_kamae_500, join Ba_sKAM00_ i=1396) is
  // UNMAPPED explicit until baked — no shared/generic stance substituted.
  michelle:   'assets/anim/t3/michelle/',
  bruce:      'assets/anim/t3/bruce/',
  // 2026-12-27 lane C (missing stance/walk/light, failed-unchanged): own T7 graph
  // slot bakes for the fighters with no TTT2 bank — stance = own T7 kamae
  // (t7/<code>/stance.json), walkFwd = own graph sWALKF clip, light = own graph
  // lp00 jab, frames verbatim from graph-clips shards (provenance in each file's
  // source_note; t7_bob light / akuma bank precedent). t7_dra is Slice's own-slot
  // layer only (stance+walk over his dragunov bank, whose light he keeps).
  t7_mut:     'assets/anim/t3/t7_mut/', // Waterfall = Josie Rizal
  t7_arb:     'assets/anim/t3/t7_arb/', // Scimitar = Shaheen
  t7_ltn:     'assets/anim/t3/t7_ltn/', // Michiko = Katarina Alves
  t7_dra:     'assets/anim/t3/t7_dra/', // Slice own slots = Dragunov T7 stance/walk
};
/* PRIVATE VF5 Dural bank (Zen, 2026-10-28). Decoded from VF5 (PS3 BLES00029)
   mot_DUR.bin in the private mhvnsnt/game-reverse-engineering repo
   (vf5/dural/bake_dural.py); a private build copies the bank to
   game/assets/private/anim/vf5/dural/ and sets __WH_PRIVATE_ASSETS. Its
   throw tables ship beside it (reactions.bank.json) and are merged into
   WH_T3_REACTIONS.banks.dural when the bank loads. Public builds: absent. */
if (globalThis.__WH_PRIVATE_ASSETS) T3_BANKS.dural = 'assets/private/anim/vf5/dural/';


// Moveset source name -> bank key. 'demonio' is the game's rename of Jin
// (owner canon 2026-10-19: Tekken's Jin = DEMONIO). bosconovitch maps to
// his OWN real bank since 2026-10-20 (the old bosconovitch -> gunjack
// stand-in is retired: docfrank's frame data was built from Bosconovitch's
// real moveset). heihachi -> heihachi (main's heihachi_on_jin bank; an
// own-rig divmot13 decode also ships as T3_BANKS.heihachi_ownrig).
// Fixup for fictitious sources: deviljin -> jin.
export const SOURCE_TO_BANK = {
  king: 'king', demonio: 'jin', jin: 'jin', bryan: 'bryan',
  xiaoyu: 'xiaoyu', yoshimitsu: 'yoshimitsu', gunjack: 'gunjack',
  deviljin: 'jin',
  paul: 'paul', lei: 'lei', nina: 'nina', hwoarang: 'hwoarang',
  eddy: 'eddy', julia: 'julia', anna: 'anna',
  bosconovitch: 'bosconovitch', heihachi: 'heihachi',
  armorking: 'armorking', 'armor-king': 'armorking',
  ogre: 'ogre', kuma: 'kuma', panda: 'kuma', gon: 'gon', law: 'law', forestlaw: 'forestlaw',
  raven: 'raven', luckychloe: 'luckychloe', akuma: 'akuma',
  roger: 'roger', jun: 'jun',
  // VF5 Dural (Zen's 3D base, owner 2026-10-24/28): zen.json moves name t3_source 'dural'. The bank
  // itself only exists in private builds (T3_BANKS.dural, __WH_PRIVATE_ASSETS); bankIdFor keeps
  // public Zen UNMAPPED, so this entry only resolves Zen's own rows when the private bank is bound.
  dural: 'dural',
  jinpachi: 'jinpachi', unknown: 'unknown', // 2026-12-27 lane A: Titan/Hollow own banks
  michelle: 'michelle', bruce: 'bruce', // 2026-12-27 lane B owner picks (Tyneshia/Kobra)
  // 2026-12-27 lane C: own TTT2 banks already on disk (Fill 3) for Kinpo/Cyborg X/
  // Bruno/Slice, and the lane-C T7 graph slot banks above. Without these entries
  // bankIdFor returned null (moveset t3_source names the base, no bank mapped),
  // so stance/walkFwd/light were all missing in the Dec 22 gate.
  asuka: 'asuka', alisa: 'alisa', miguel: 'miguel', dragunov: 'dragunov',
  josie: 't7_mut', shaheen: 't7_arb', katarina: 't7_ltn',
};

/**
 * Convert a wh-anim/1 JSON object to a THREE.AnimationClip.
 * - Quaternion tracks per bone (Hips.quaternion, etc.)
 * - NO position tracks (in-place; game drives root.position for locomotion)
 * - Root motion (root_t) is SKIPPED — the game handles positioning.
 *   This matches the existing Hips bind-pose pinning philosophy.
 */
function jsonToClip(name, data, THREE) {
  const fps = data.fps || 30.0;
  // Raw decoded frames stay on the clip: retargetT3Clips() rebuilds the
  // clip for each fighter rig from them (the canonical tracks below only
  // bind correctly on an identity-rest WH-Canonical rig).
  const raw = { fps, rot: data.rot_xyzw, root_t: data.root_t || null };
  const tracks = [];

  // Frame count from the rotation arrays (they're the authoritative length)
  const bones = data.bones || T3_BONES;
  let frameCount = 0;
  for (const b of bones) {
    const arr = data.rot_xyzw[b];
    if (arr && arr.length > frameCount) frameCount = arr.length;
  }
  if (frameCount === 0) {
    console.warn(`[WH-T3] ${name}: no rotation frames`);
    return null;
  }

  // Build time array (evenly spaced at fps)
  const times = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) times[i] = i / fps;

  for (const bone of bones) {
    const quats = data.rot_xyzw[bone];
    if (!quats || quats.length === 0) continue;
    // Flatten [x,y,z,w] per frame into values array
    const values = new Float32Array(frameCount * 4);
    for (let i = 0; i < frameCount; i++) {
      const q = quats[Math.min(i, quats.length - 1)];
      values[i * 4] = q[0]; values[i * 4 + 1] = q[1];
      values[i * 4 + 2] = q[2]; values[i * 4 + 3] = q[3];
    }
    // Track name matches bone node name in the scene (Hips, Spine, etc.).
    // Canonicalization: the T3 bake's skeleton named the chest bone
    // 'Chest'; every current game skeleton (Mixamo family, Lane-C rigs,
    // the WH auto-rig template) names it 'Spine2'. Without this mapping
    // the chest track binds to nothing on ANY shipped model and every
    // clip loses its chest motion. Name mapping only — no motion data
    // is altered, and the mapping is the game's own naming convention.
    const trackBone = bone === 'Chest' ? 'Spine2' : bone;
    tracks.push(new THREE.QuaternionKeyframeTrack(`${trackBone}.quaternion`, times, values));
  }

  const clip = new THREE.AnimationClip(name, frameCount / fps, tracks);
  clip.userData = {
    source: 'REAL T3 decoded motion',
    bank: data.bank,
    slot: data.slot,
    move_row: data.move_row,
    sha256: data.sha256,
    // Lateral root drift (source frame, +x = the character's left):
    // tells side steps apart without guessing which slot goes where.
    lateralDx: raw.root_t && raw.root_t.length > 1 ? raw.root_t[raw.root_t.length - 1][0] - raw.root_t[0][0] : 0,
    raw,
  };
  return clip;
}

/**
 * Load all T3 clips. Returns { actionName: THREE.AnimationClip }.
 * Per-bank loading (GYRO-ARMS FIX 2026-10-19): loadT3Clips(THREE, bankId)
 * loads ONE character bank; results are cached per bank so Fighters can
 * access them synchronously via getT3Clips(bankId). Failures are logged
 * but don't throw — the game falls back to procedural.
 */
/* wh-anim-pack/1 row -> the wh-anim/1 shape jsonToClip reads. */
function b64i16(str) {
  const bin = atob(str), n = bin.length >> 1, out = new Int16Array(n);
  for (let i = 0; i < n; i++) { const v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); out[i] = v >= 0x8000 ? v - 0x10000 : v; }
  return out;
}
function decodePackRow(pack, rec) {
  const q = b64i16(rec.q), rx = b64i16(rec.rx), ry = b64i16(rec.ry), rz = b64i16(rec.rz);
  const nb = pack.bones.length, n = rec.n, rot = {};
  pack.bones.forEach((b, bi) => {
    const arr = new Array(n);
    for (let f = 0; f < n; f++) { const o = (f * nb + bi) * 4; arr[f] = [q[o] / 32767, q[o + 1] / 32767, q[o + 2] / 32767, q[o + 3] / 32767]; }
    rot[b] = arr;
  });
  const root_t = new Array(n);
  for (let f = 0; f < n; f++) root_t[f] = [rx[f] / 1000, ry[f] / 1000, rz[f] / 1000];
  return { format: 'wh-anim/1', fps: pack.fps, bones: pack.bones, rot_xyzw: rot, root_t,
    bank: pack.bank, slot: rec.slot, move_row: rec.move_row };
}

const _t3clipCache = {};    // bankId -> { actionName: clip }
const _t3clipPromises = {}; // bankId -> Promise
const _t3skelCache = {};    // bankId -> wh-anim-skel/1 source skeleton
const _t3facing = {};       // bankId -> { turned, kneeDeg, samples } (bankFacing)
const _t3hitRows = {};      // bankId -> decoded hit windows { row: [first, last, stream, word] }

/* ============================================================
   SOURCE FACING (2026-10-21) — every bank is declared "faces +Z,
   character left = +X" (skeleton.json note), and retargetT3Clips
   relies on it. Five banks were baked facing -Z instead:
   lab/tools/t3_to_gltf.py picks "forward" from the head-mesh
   centroid, and on characters whose head/hair mass sits behind the
   face it turned the rig 180°, then named Left/Right by the +X side
   (so their "Left*" joints are the anatomical right). Retargeted as
   +Z, the swing-matched torso, arms and legs land behind the fighter
   while the delta-driven hips and head keep facing the opponent —
   Doc Frank's "owl" (body turned the wrong way, head right).
   Detection uses the bank's own decoded frames, nothing authored:
   knees bend forward, so the circular mean of each knee's horizontal
   offset from its hip-ankle midline, measured against the hips'
   forward ((G_Hips·X) × Y), must lie in front of the hips. A bank
   whose knees lie behind (mean forward component < 0) is turned
   180° about Y (joint rests and root_t: (x,y,z) -> (-x,y,-z); every
   local rotation conjugated: (x,y,z,w) -> (-x,y,-z,w)) and its
   Left/Right joint names swapped. Measured 2026-10-21 on all 17
   bank folders: bosconovitch -179.5°, eddy -178.6°, gunjack 149.9°,
   heihachi (own rig) 137.7°, yoshimitsu 155.1° -> turned; the other
   twelve lie within ±61° (anna 60.5°, lei -45.9°) -> untouched.
   Offline twin of this check: tools/anim/t3_bank_facing.py.
   ============================================================ */
const FACING_CLIPS = ['stance', 'walkFwd', 'crouchHold', 'block'];
function _qmul(a, b) {
  return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}
function _qrot(q, v) {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
}
function bankFacing(skel, datas) {
  const P = {}, par = {}, order = skel.joints.map(j => j.name);
  for (const j of skel.joints) { P[j.name] = j.rest; par[j.name] = j.parent; }
  let fwdSum = 0, leftSum = 0, samples = 0;
  for (const data of datas) {
    if (!data || !data.rot_xyzw) continue;
    let n = 0;
    for (const v of Object.values(data.rot_xyzw)) if (v && v.length > n) n = v.length;
    for (let f = 0; f < n; f++) {
      const G = {}, X = {};
      for (const j of order) {
        const r = data.rot_xyzw[j];
        const q = r && r.length ? r[Math.min(f, r.length - 1)] : [0, 0, 0, 1];
        const p = par[j];
        if (p && G[p]) {
          G[j] = _qmul(G[p], q);
          const o = _qrot(G[p], [P[j][0] - P[p][0], P[j][1] - P[p][1], P[j][2] - P[p][2]]);
          X[j] = [X[p][0] + o[0], X[p][1] + o[1], X[p][2] + o[2]];
        } else { G[j] = q; X[j] = P[j].slice(); }
      }
      if (!G.Hips) continue;
      const hx = _qrot(G.Hips, [1, 0, 0]);
      let fx = -hx[2], fz = hx[0];             // (G_Hips·X) × Y, horizontal
      const fl = Math.hypot(fx, fz);
      if (fl < 1e-6) continue;
      fx /= fl; fz /= fl;
      for (const s of ['Left', 'Right']) {
        const a = X[s + 'UpLeg'], k = X[s + 'Leg'], e = X[s + 'Foot'];
        if (!a || !k || !e) continue;
        const ox = k[0] - (a[0] + e[0]) / 2, oz = k[2] - (a[2] + e[2]) / 2;
        fwdSum += ox * fx + oz * fz;
        leftSum += ox * fz - oz * fx;          // component along forward rotated +90° about Y
        samples++;
      }
    }
  }
  return { turned: samples > 0 && fwdSum < 0, kneeDeg: Math.atan2(leftSum, fwdSum) * 180 / Math.PI, samples };
}
const _swapLR = (n) => (typeof n === 'string' ? n.replace(/^(Left|Right)/, (m) => (m === 'Left' ? 'Right' : 'Left')) : n);
function turnSkeleton(skel) {
  for (const j of skel.joints) {
    j.name = _swapLR(j.name); j.parent = _swapLR(j.parent);
    j.rest = [-j.rest[0], j.rest[1], -j.rest[2]];
  }
  if (skel.foot_tip) {
    const ft = {};
    for (const [k, v] of Object.entries(skel.foot_tip)) ft[_swapLR(k)] = [-v[0], v[1], -v[2]];
    skel.foot_tip = ft;
  }
  skel._info = undefined;
  skel.turned_180 = true;
}
function turnData(data) {
  if (!data || !data.rot_xyzw) return;
  const rot = {};
  for (const [b, arr] of Object.entries(data.rot_xyzw)) rot[_swapLR(b)] = arr.map(q => [-q[0], q[1], -q[2], q[3]]);
  data.rot_xyzw = rot;
  if (data.bones) data.bones = data.bones.map(_swapLR);
  if (data.root_t) data.root_t = data.root_t.map(t => [-t[0], t[1], -t[2]]);
}
export function getT3BankFacing(bankId) { return _t3facing[bankId] || null; }

/* PER-CLIP HEADING (moveset sweep 2026-10-29). The bank turn above is decided
   on the stance/walk/crouch/block clips only. Some banks' attack rows are
   baked facing the other way from those (yoshimitsu: 69 of its row clips start
   ~180° from its stance; bryan/jin: 0). Played as-is the body spins round
   and its root_t carries it AWAY from the foe — jin_soul f+2 (yoshimitsu
   row 125): heading 172° off the stance in game, gap 1.45 -> 2.36 m, whiff.
   Measured, not assumed: a clip's frame-0 front is where its knees point
   (same test as bankFacing). A row more than 135° from the stance heading
   is turned 180° about Y (root-child rotations q -> qY(pi)·q, root_t
   rotated about frame 0). Rows within 135° are untouched, and so are rows
   any moveset using them plays under a T3 facing condition 0x24-0x2E
   (own back turned, turned away; t3-conditions.js): those start turned
   on purpose (yoshimitsu r65-r75, r97-r102, r207, r209, r329-r334). */
async function facingCondRows(base, bankId, rowData) {
  const ids = new Set();
  for (const r of Object.values(rowData)) for (const u of (r.rec && r.rec.used_by) || []) ids.add(u);
  const keep = new Set();
  await Promise.all([...ids].map(async (id) => {
    try {
      const res = await fetch(new URL(`../../../movesets/${id}.json`, new URL(base, location.href)));
      if (!res.ok) return;
      const m = await res.json();
      for (const mv of Object.values(m.moves || {})) {
        if (mv && mv.t3_source === bankId && mv.t3_row != null && mv.t3_condition >= 0x24 && mv.t3_condition <= 0x2E) keep.add(+mv.t3_row);
      }
    } catch (e) {}
  }));
  return keep;
}
function clipHeading(skel, data, f = 0) {
  if (!data || !data.rot_xyzw) return null;
  const P = {}, par = {}, order = skel.joints.map(j => j.name);
  for (const j of skel.joints) { P[j.name] = j.rest; par[j.name] = j.parent; }
  const G = {}, X = {};
  for (const j of order) {
    const r = data.rot_xyzw[j];
    const q = r && r.length ? r[Math.min(f, r.length - 1)] : [0, 0, 0, 1];
    const p = par[j];
    if (p && G[p]) {
      G[j] = _qmul(G[p], q);
      const o = _qrot(G[p], [P[j][0] - P[p][0], P[j][1] - P[p][1], P[j][2] - P[p][2]]);
      X[j] = [X[p][0] + o[0], X[p][1] + o[1], X[p][2] + o[2]];
    } else { G[j] = q; X[j] = P[j].slice(); }
  }
  if (!G.Hips) return null;
  const hx = _qrot(G.Hips, [1, 0, 0]);
  let fx = -hx[2], fz = hx[0];
  const fl = Math.hypot(fx, fz);
  if (fl < 1e-6) return null;
  fx /= fl; fz /= fl;
  let s = 0;
  for (const side of ['Left', 'Right']) {
    const a = X[side + 'UpLeg'], k = X[side + 'Leg'], e = X[side + 'Foot'];
    if (a && k && e) s += (k[0] - (a[0] + e[0]) / 2) * fx + (k[2] - (a[2] + e[2]) / 2) * fz;
  }
  if (Math.abs(s) < 0.01) return null; // knees too straight to tell
  const sg = s >= 0 ? 1 : -1;
  return Math.atan2(fx * sg, fz * sg);
}
function yawData180(skel, data) {
  const roots = new Set(skel.joints.filter(j => !j.parent).map(j => j.name));
  const kids = skel.joints.filter(j => j.parent && roots.has(j.parent)).map(j => j.name);
  const qy = [0, 1, 0, 0];
  for (const b of kids) { const arr = data.rot_xyzw[b]; if (arr) data.rot_xyzw[b] = arr.map(q => _qmul(qy, q)); }
  if (data.root_t && data.root_t.length) { const r0 = data.root_t[0]; data.root_t = data.root_t.map(t => [2 * r0[0] - t[0], t[1], 2 * r0[2] - t[2]]); }
}
export function alignRowHeadings(skel, actionData, rowData, keepRows = new Set()) {
  const hs = FACING_CLIPS.map(a => clipHeading(skel, actionData[a])).filter(h => h != null);
  if (!hs.length) return [];
  const ref = Math.atan2(hs.reduce((a, h) => a + Math.sin(h), 0), hs.reduce((a, h) => a + Math.cos(h), 0));
  const fixed = [];
  for (const [row, r] of Object.entries(rowData)) {
    if (keepRows.has(+row)) continue; // played under a facing condition (back turned): baked turn is right
    const h = clipHeading(skel, r.data);
    if (h == null) continue;
    const d = Math.atan2(Math.sin(h - ref), Math.cos(h - ref));
    if (Math.abs(d) > 135 * Math.PI / 180) { yawData180(skel, r.data); fixed.push(+row); }
  }
  return fixed;
}

/* STANDING IDLE (2026-10-21). The 'stance' action loops move-index slot 3.
   On the bosconovitch bank slot 3 (row 237) is a 15-frame fall onto his
   back (root 0.45 -> -0.45 m; slot 1 is him lying still, slot 0 getting
   back up): looped as the idle, Doc Frank fell through the stage twice a
   second. A slot-3 clip that drops more than a quarter of the hip height
   is not an idle (every other bank's drops under 0.15 x hip height).
   Such a bank idles in its own standing guard instead — in Tekken the
   neutral stance IS the standing guard (holding back blocks from it) —
   the bank's guard-hold clip (T3_CLIP_DEFS.block), played ping-pong so its
   one-way settle (crouched guard -> upright guard, seam 24 deg on
   bosconovitch) breathes without a pop. Rendered 2026-10-21: the
   bosconovitch guard is the same hunched, hands-up posture as his walk.
   (The most loopable standing stretch of his round-start clip was tried
   first and rejected on sight: it is his arms-wide stretch.)
   Returns the replacement wh-anim/1 data or null (bank unchanged). */
function standingIdle(actionData, skel) {
  const st = actionData.stance, guard = actionData.block;
  const rest = skel && skel.root_rest_y;
  if (!st || !st.root_t || !guard || !(rest > 0)) return null;
  const ys = st.root_t.map(t => t[1]);
  const drop = Math.max(...ys) - Math.min(...ys);
  if (drop <= 0.25 * rest) return null;
  return { ...guard, pingpong: true,
    neutral_note: `Idle = the bank's standing guard (${T3_CLIP_DEFS.block.file}, ping-pong): ` +
      `its slot-3 clip drops ${drop.toFixed(2)} m, a fall, not a stance (t3anims.js standingIdle)` };
}

export const BANK_ROW_SLOTS = {
  miguel: { light: 1573 },
  roger: { light: 1508 },
};
export async function loadT3Clips(THREE, bankId = 'king') {
  if (!bankId || !T3_BANKS[bankId]) return null;
  if (_t3clipCache[bankId]) return _t3clipCache[bankId];
  if (_t3clipPromises[bankId]) return _t3clipPromises[bankId];
  const base = T3_BANKS[bankId];
  _t3clipPromises[bankId] = (async () => {
    const clips = {};
    // Source skeleton of the rig this bank was baked onto
    // (tools/anim/t3_bank_skeleton.py) — required by retargetT3Clips.
    try {
      const res = await fetch(base + 'skeleton.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      _t3skelCache[bankId] = await res.json();
    } catch (e) {
      console.warn(`[WH-T3] ${bankId}/skeleton.json unavailable — bank cannot be retargeted:`, e.message || e);
    }
    // Decoded frames first (all of them), then the facing check, then clips.
    const actionData = {};
    let rowData = {};
    const showData = {};
    const jobs = Object.entries(T3_CLIP_DEFS).map(async ([action, def]) => {
      try {
        const res = await fetch(base + def.file);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data.format !== 'wh-anim/1') {
          console.warn(`[WH-T3] ${bankId}/${def.file}: unexpected format ${data.format}`);
        }
        actionData[action] = data;
      } catch (e) {
        console.warn(`[WH-T3] failed to load ${bankId}/${def.file}:`, e.message || e);
      }
    });
    // T7 show clips (T7_SHOW_CLIPS): keyed 'show:<kind>:<i>'; a missing file only drops that variant.
    for (const [kind, files] of Object.entries(T7_SHOW_CLIPS[bankId] || {})) {
      files.forEach((file, i) => jobs.push((async () => {
        try {
          const res = await fetch(base + file);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (data.anim_set === 'SHOW') showData[`show:${kind}:${i}`] = data;
        } catch (e) {
          console.warn(`[WH-T3] ${bankId}/${file} (show) unavailable:`, e.message || e);
        }
      })()));
    }
    // Every move row the fighters' movesets reference (rows.pack.json,
    // tools/anim/t3_row_bake.py): clips keyed 'row:<n>', played by the
    // move whose t3_row is n.
    jobs.push((async () => {
      try {
        const res = await fetch(base + 'rows.pack.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const pack = await res.json();
        for (const [row, rec] of Object.entries(pack.rows || {})) rowData[row] = { rec, data: decodePackRow(pack, rec) };
      } catch (e) {
        console.warn(`[WH-T3] ${bankId}/rows.pack.json unavailable:`, e.message || e);
        rowData = {};
      }
    })());
    // T3 reaction tables (hit-reaction wiring lane, 2026-10-24): the
    // selection in fighter.js reads globalThis.WH_T3_REACTIONS. The
    // throw lane loads them on demand; this fetch runs with the
    // bank load so strikes have the tables at fight start even in
    // a fight with no throw attempt. The global cache guard means
    // whichever loader runs second is a no-op.
    jobs.push(ensureT3Reactions().then(R => mergeBankThrowTables(R, base)).catch(() => null));
    // Real Tekken 7 stances baked for fighters on this bank (T7_STANCES): loaded with the bank so the
    // fight and the select preview can swap them in synchronously (applyT7Stance).
    for (const [fid, def] of Object.entries(T7_STANCES)) {
      if (def.bank === bankId && !_t7stance[fid]) jobs.push(loadT7Stance(fid, def, THREE));
    }
    // T7_REST_POSES: same load, rest pose only (the fighter keeps its bank stance).
    for (const [fid, def] of Object.entries(T7_REST_POSES)) {
      if (def.bank === bankId && !_t7stance[fid]) jobs.push(loadT7Stance(fid, { ...def, restOnly: true }, THREE));
    }
    // Decoded active window of every attack row (tools/anim/t3_hit_frames.py, lane D 2026-10-24):
    // { row: [active_first, active_last, stream_frames, attack_word, throw] } — fighter.js times the
    // clip on it and never plays a throw row for a strike (or a strike row for a throw).
    let hitRows = {};
    jobs.push((async () => {
      try {
        const res = await fetch(base + 'hit_frames.json');
        if (res.ok) hitRows = (await res.json()).rows || {};
      } catch (e) { hitRows = {}; }
    })());
    await Promise.all(jobs);
    const skel = _t3skelCache[bankId];
    if (skel) {
      const facing = bankFacing(skel, FACING_CLIPS.map(a => actionData[a]));
      _t3facing[bankId] = facing;
      if (facing.turned) {
        turnSkeleton(skel);
        for (const d of Object.values(actionData)) turnData(d);
        for (const r of Object.values(rowData)) turnData(r.data);
        for (const d of Object.values(showData)) turnData(d);
        console.log(`[WH-T3] bank '${bankId}': baked facing -Z (knees ${facing.kneeDeg.toFixed(1)}° from hips forward) — turned 180° to +Z, Left/Right relabelled`);
      }
      const flipped = alignRowHeadings(skel, actionData, rowData, await facingCondRows(base, bankId, rowData));
      if (flipped.length) console.log(`[WH-T3] bank '${bankId}': ${flipped.length} row clips baked >135° from the stance heading — turned 180° to match`);
      const idle = standingIdle(actionData, skel);
      if (idle) {
        actionData.stance = idle;
        console.log(`[WH-T3] bank '${bankId}': ${idle.neutral_note}`);
      }
    }
    for (const [action, data] of Object.entries(actionData)) {
      const def = T3_CLIP_DEFS[action];
      const clip = jsonToClip(`t3_${bankId}_${action}`, data, THREE);
      if (clip) {
        clip.userData.loop = def.loop;
        clip.userData.noRise = !!def.noRise;
        if (def.hold) clip.userData.hold = true; // LoopOnce + clamp: held on its last frame, never restarted while current
        if (data.pingpong) clip.userData.pingpong = true;
        // SHOW-ANIMATION LOCK: bank clip JSONs carry "anim_set": "SHOW" for
        // intro/win clips. Tag the THREE clip so anim-gate.js (CTX.FIGHT)
        // rejects it in combat — these play in intros/cutscenes only.
        if (data.anim_set === 'SHOW') clip.userData.animSet = 'show';
        clips[action] = clip;
      }
    }
    for (const [key, data] of Object.entries(showData)) {
      const clip = jsonToClip(`t3_${bankId}_${key.replace(/:/g, '_')}`, data, THREE);
      if (!clip) continue;
      clip.userData.loop = false;
      markShowClip(clip, data.show_slot || key.split(':')[1]);
      clip.userData.showKind = key.split(':')[1];
      clip.userData.showAnim = data.t7_show_anim || null;
      // The clip's own horizontal root travel ([forward, lateral] per frame, bank frame): the retarget keeps only
      // the hips height, so fighter.js _applyShowRoot carries the body along this path while the show clip plays.
      clip.userData.showRoot = (data.root_t || []).map(t => [t[0], t[2]]);
      clip.userData.showFps = data.fps;
      clips[key] = clip;
    }
    let n = 0;
    for (const [row, { rec, data }] of Object.entries(rowData)) {
      const clip = jsonToClip(`t3_${bankId}_row${row}`, data, THREE);
      if (clip) { clip.userData.loop = false; clip.userData.move_row = rec.move_row; clips['row:' + row] = clip; n++; }
    }
    // Attach the decoded hit window to every clip that plays an attack row (move rows and the
    // light/medium/heavy/grab action clips, which carry their source move_row too).
    for (const clip of Object.values(clips)) {
      const h = clip.userData.move_row != null ? hitRows[String(clip.userData.move_row)] : null;
      if (h) clip.userData.hit = h;
    }
    // BANK ROW SLOTS (2026-12-27 lane C): a bank whose t3_<slot>.json was never
    // baked but whose own jab row IS in rows.pack.json fills the slot from that
    // exact row clip — the same clip the bake would have copied (asuka t3_light
    // is move_row 1521, its lp00 row). Gap-fill only; a baked slot file wins.
    //   miguel light = row 1573 Mt_lp00 (koma_lp) — Bruno
    //   roger  light = row 1508 Ak_lp00 (harg_lp01_10f, i10 jab) — Menajerii
    for (const [slot, row] of Object.entries(BANK_ROW_SLOTS[bankId] || {})) {
      if (!clips[slot] && clips['row:' + row]) clips[slot] = clips['row:' + row];
    }
    _t3hitRows[bankId] = hitRows;
    console.log(`[WH-T3] bank '${bankId}': ${n} move-row clips`);
    console.log(`[WH-T3] bank '${bankId}': loaded ${Object.keys(clips).length} real T3 clips`);
    _t3clipCache[bankId] = clips;
    return clips;
  })();
  return _t3clipPromises[bankId];
}

/** Synchronous accessor for one bank's cached clips (null if not loaded). */
export function getT3Clips(bankId = 'king') { return _t3clipCache[bankId] || null; }

/* REAL TEKKEN 7 STANCES (2026-10-30; owner: Pantera's moves "come straight from King ... get that 100% done ...
   the animations all for him"). King's actual T7 standing stance: kinrotsm.arc clip 132 'nakg_kg2kam', the 0xC8
   clip his Kg_sKAM00_ / Kg_KAM / Kg_sKAM_WAIT moves play, converted by tools/anim/t7_c8_stance_bake.py through
   the community 0xC8 path (Kiloutre's applyRotationFromAnimdata on Koenji's TekkenMannequin). It ships as a
   wh-anim/1 clip on its own wh-anim-skel/1 skeleton (the T7 rest pose), so retargetT3Clips puts it on any rig
   exactly like a bank clip. It replaces the bank's T3 slot-3 'stance' for the fighters listed here only; every
   other action and every move row stays the bank's own. Nothing authored.
   2026-10-31: every CANON base whose own T7 stance clip (its <code>_sKAM00_ move) is 0xC8 — the clips the
   community path applies — for each fighter with a bound bank. `bank` is the fighter's bound bank (fighter.js
   bankIdFor), `dir` the base character's baked stance. Not listed, by owner decision: zen (NOT Heihachi),
   cyborgx + zui (keep their stances), jin_soul (identity on the decision list); menajerii (Roger Jr.) and
   silvertongue (Lili) only borrow the kuma / xiaoyu banks. 0x64 stances (Jin, Law, Paul, Nina, Alisa, Miguel,
   Eddy, Asuka, Katarina, Akuma, Jack-7, Anna, Lei, Lili, Zafina) wait for the 0x64 joint
   frame (docs/anim/T7-0x64-FRAME-RESEARCH-2026-10-30.md). Raven and Lucky Chloe left this list
   2026-11-03: their stances were converted by the game's own sampler (the #1466 path) and baked —
   see the pond / ryusan entries below.
   2026-10-31 (later): Purple Rain (Lee), Chordz (Lars) and Negativo (Negan). Their moveset data binds a proxy bank
   (jin / jin / bryan, from each moveset's t3_source), so they shared Demonio's / Skull's stance; each now stands in
   its own base's real T7 stance (owner 2026-10-23 for Chordz: "pull their animations ... and their stances and
   poses"). Every other action stays the bound bank's. */
// 2026-12-22: burger/purplerain/negativo bank fields name their OWN T7 generic bank
// (fighter.js own-bank bind), not the old proxy bank that never bound for them.
export const T7_STANCES = {
  pantera: { bank: 'king', dir: 'assets/anim/t7/king/' },
  diablo: { bank: 'heihachi', dir: 'assets/anim/t7/heihachi/' },
  skull: { bank: 'bryan', dir: 'assets/anim/t7/bryan/' },
  retsu: { bank: 'bryan', dir: 'assets/anim/t7/bryan/' },
  burger: { bank: 't7_bob', dir: 'assets/anim/t7/bob/' },
  sakura: { bank: 'xiaoyu', dir: 'assets/anim/t7/xiaoyu/' },
  sha: { bank: 'xiaoyu', dir: 'assets/anim/t7/xiaoyu/' },
  phantom: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' },
  // 2026-11-10 (owner: "Gyou isn't supposed to have hwoarang guard"): Gyou stands in Paul Phoenix's own T7 kamae
  // (common.arc clip 185, 0x64 via the game's own sampler); Hwoarang's is Tobi's.
  gyou: { bank: 'paul', dir: 'assets/anim/t7/paul/' },
  tobi: { bank: 'hwoarang', dir: 'assets/anim/t7/hwoarang/' },
  gashadokuro: { bank: 'kuma', dir: 'assets/anim/t7/kuma/' },
  aotsuki: { bank: 'kuma', dir: 'assets/anim/t7/panda/' },
  nightwolf: { bank: 'julia', dir: 'assets/anim/t7/julia/' },
  purplerain: { bank: 't7_lee', dir: 'assets/anim/t7/lee/' },
  chordz: { bank: 'jin', dir: 'assets/anim/t7/lars/' },
  negativo: { bank: 't7_negan', dir: 'assets/anim/t7/negan/' },
  // 2026-11-10: Thor (canon base Ganryu) stands in Ganryu's own T7 kamae (0xC8, ganrotsm clip 198), not the Tekken 3
  // Bryan stance his retarget could not reproduce (docs/proof/2026-11-09/refit-thor/: torso 12.6 / arms 11-12 deg off).
  thor: { bank: 'bryan', dir: 'assets/anim/t7/ganryu/' },
  // 2026-11-03 (SmutBase T7 bank production): Pond and Ryusan stand in their OWN T7 stances, baked from
  // their bases' kamae clips (0x64, converted by the game's own sampler like every attack below). Their
  // bound banks are their own T7-sourced banks (T3_BANKS raven / luckychloe above).
  pond: { bank: 'raven', dir: 'assets/anim/t7/raven/' },
  ryusan: { bank: 'luckychloe', dir: 'assets/anim/t7/luckychloe/' },
  'okashii-gyoza': { bank: 't7_fen', dir: 'assets/anim/t7/fen/' },
  // 2026-12-14: Dio stands in Akuma's own T7 kamae (mrx/stance.json, roster batch dir).
  dio: { bank: 'akuma', dir: 'assets/anim/t7/mrx/' },
  // 2026-12-04 roster wiring (tools/moveset-merge/t7_fighter_wire.py): the fighter's own T7 base stance from the
  // roster batch dir (TKMovesets2 native pose path, #1880), so its T7_MOVES clips retarget with that rest pose.
  yukihyo: { bank: 'armorking', dir: 'assets/anim/t7/aki/' },
  demonio: { bank: 'jin', dir: 'assets/anim/t7/jin/' },
  // 2026-12-27 lane A owner pick: Edwin Kennedy = Kazuya. Kazuya's own T7 kamae
  // (kaz/stance.json, 88f) swaps over the bound heihachi locomotion bank (Onyx pattern).
  // 2026-12-27 correction: Brutus = Fahkumram bank IS held as nsc (alt-bank 106 moves,
  // stance.json 58f Fahkumram kamae); lane-A 'no bank held' note was wrong. Own kamae
  // swaps over the bound king locomotion bank (match key only, Onyx pattern).
  'bf-brutus': { bank: 'king', dir: 'assets/anim/t7/nsc/' },
  'bf-edwin-kennedy': { bank: 'heihachi', dir: 'assets/anim/t7/kaz/' },
  // 2026-12-27 owner-approved lane C picks: own T7 kamae swaps over bound locomotion bank
  // (bank is the bound-bank match key only, Onyx/Thor pattern; shared stub labels retired).
  'bf-cipher': { bank: 'xiaoyu', dir: 'assets/anim/t7/leo/' }, // Leo Kliesen, 175f
  'bf-viper': { bank: 'bryan', dir: 'assets/anim/t7/kzm/' }, // Kazumi Mishima, 118f; Skull sole Bryan moveset
  'bf-triple-xxx': { bank: 'yoshimitsu', dir: 'assets/anim/t7/ita/' }, // Claudio Serafino, 107f
  // 2026-12-27 lane B owner picks: Aaron Ruben = Craig Marduk, Maime = Lidia Sobieska. Own T7 kamae
  // (mar/stance.json 80f vtkb_kamae; nsd/stance.json 100f ndto_kamae) swaps over the bound locomotion
  // bank (bank: is the bound-bank match key only, same pattern as Onyx/Eliza PR #2210). Generic
  // own-slot banks t7_mar/t7_nsd not baked yet — owed, docs/LANE-B-4PICKS-20261227.md.
  'bf-aaron-ruben': { bank: 'king', dir: 'assets/anim/t7/mar/' },
  'bf-maime': { bank: 'jin', dir: 'assets/anim/t7/nsd/' },
};
/* T7 REST POSES (2026-12-14 roster batch, tools/moveset-merge/t7_fighter_wire.py --graph --slot-free). These fighters
   play their own T7 base's moves (T7_MOVES) but KEEP their current bank stance: the owner kept zui's and cyborgx's
   stances, and the others were never switched. The base's T7 stance is loaded and retargeted only to capture the
   skeleton rest pose that t7MoveClip needs; applyT7Stance never swaps it in. Kept apart from T7_STANCES, which is the
   owner's stance wiring. */
export const T7_REST_POSES = {
  // Rin candidate-22 fix (2026-12-31): Rin's bound bank is yoshimitsu
  // (fighter.js FIGHTER_BANK; owner: Jin belongs to Demonio sole), so
  // the jin rest pose never loaded (loader requires def.bank ===
  // bound bank) and her T7 pack was inert. Rest pose now captures
  // from Yoshimitsu's own T7 stance dir; she keeps the T3 yoshimitsu
  // bank stance (restOnly), same as Phantom's stance source.
  rin: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' },
  zui: { bank: 'jin', dir: 'assets/anim/t7/ste/' },
  tou: { bank: 'paul', dir: 'assets/anim/t7/pau/' },
  kai: { bank: 'eddy', dir: 'assets/anim/t7/edd/' },
  kingtyrant: { bank: 'eddy', dir: 'assets/anim/t7/edd/' },
  samura1: { bank: 'gunjack', dir: 'assets/anim/t7/jac/' },
  kinpo: { bank: 'asuka', dir: 'assets/anim/t7/ask/' },
  waterfall: { bank: 't7_mut', dir: 'assets/anim/t7/mut/' },
  awapop: { bank: 'nina', dir: 'assets/anim/t7/nin/' },
  scimitar: { bank: 't7_arb', dir: 'assets/anim/t7/arb/' },
  cyborgx: { bank: 'alisa', dir: 'assets/anim/t7/asa/' },
  // Burger keeps his Bob stance (T7_STANCES bob/); bob-graph is captured only as the rest pose of his Bob T7 move pack
  burger: { bank: 't7_bob', dir: 'assets/anim/t7/bob-graph/' },
  // Star: Christie Monteiro. Owner correction 2026-12-14: "Zayu is supposed to go to Sakura... And then Christy goes
  // to Star" (his 2026-10-20 Xiaoyu-to-Star line was a mistake). Christie is in no T7 data; her Tekken kit is the
  // capoeira set she shares with Eddy, so her T7 moves come from Eddy's graph (tools/moveset-merge/bases.json).
  star: { bank: 'eddy', dir: 'assets/anim/t7/edd/' },
  michiko: { bank: 't7_ltn', dir: 'assets/anim/t7/ltn/' },
  torch: { bank: 'anna', dir: 'assets/anim/t7/ann/' },
  bruno: { bank: 'miguel', dir: 'assets/anim/t7/mig/' },
  slice: { bank: 'dragunov', dir: 'assets/anim/t7/dra/' },
  'mariposa-monarch': { bank: 'xiaoyu', dir: 'assets/anim/t7/zaf/' },
  rave: { bank: 'lei', dir: 'assets/anim/t7/lei/' },
  'buffalo-bill': { bank: 'law', dir: 'assets/anim/t7/law/' },
  silvertongue: { bank: 'xiaoyu', dir: 'assets/anim/t7/lil/' },
};
const _t7stance = {}; // fighterId -> { bank, skelId, clip }
async function loadT7Stance(fid, def, THREE) {
  try {
    const [skel, data] = await Promise.all(['skeleton.json', 'stance.json'].map(async (f) => {
      const res = await fetch(def.dir + f);
      if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
      return res.json();
    }));
    const skelId = 't7:' + def.dir;
    _t3skelCache[skelId] = skel;
    const clip = jsonToClip(`t7_${fid}_stance`, data, THREE);
    if (!clip) return;
    clip.userData.loop = true;
    clip.userData.noRise = false;
    clip.userData.t7 = data.t7_source || true;
    _t7stance[fid] = { bank: def.bank, skelId, clip, restOnly: !!def.restOnly };
  } catch (e) {
    console.warn(`[WH-T7] ${fid}: real T7 stance unavailable, keeps the bank stance:`, e.message || e);
  }
}
/** Swap a fighter's baked real-T7 stance (T7_STANCES) into its retargeted bank clips. `clips` is the map
    retargetT3Clips returned for `model`; call it before createT3Actions, in the same rest-pose window. */
export function applyT7Stance(fighterId, bankId, clips, model, THREE, instanceKey = null) {
  const t7 = _t7stance[fighterId];
  if (!t7 || t7.bank !== bankId || !clips) return clips;
  const rc = retargetT3Clips({ stance: t7.clip }, t7.skelId, model, THREE, instanceKey, ['stance']);
  // restOnly (2026-12-14, T7_REST_POSES): the T7 stance is retargeted only so its skeleton's rest pose is captured for this model
  // (t7MoveClip needs it to play the fighter's real T7 moves); the fighter keeps its bank stance.
  if (rc && rc.stance && !t7.restOnly) clips.stance = rc.stance;
  return clips;
}

/* EMBEDDED SLOT CLIPS (owner Dec 26, 2026, Megami merge-clean): a model's
   own baked GLB clip fills a bank slot the bank itself lacks. Megami's
   Jun bank has no walk_fwd clip, so forward walk stance-slid; her So Real
   default/alternate GLBs bake MegamiWalk (her So Real walking, hair and
   finger channels included) on this exact rig, so it fills walkFwd with
   no retarget. Her Jun fight stance, walkBack, crouch and every attack
   stay the bank's; MegamiIdle stays the embedded Idle (assets.js alias),
   never replacing the Jun fight stance. Gap-fill only: a slot the bank
   already has is never overridden here. */
export const EMBEDDED_SLOT_CLIPS = {
  megami: { walkFwd: 'MegamiWalk' },
  'megami-attire1': { walkFwd: 'MegamiWalk' },
  'megami-attire2': { walkFwd: 'MegamiWalk' },
};
export function applyEmbeddedSlots(modelKey, clips, embeddedClips) {
  const map = modelKey && EMBEDDED_SLOT_CLIPS[modelKey];
  if (!map || !clips || !embeddedClips) return clips;
  for (const [slot, clipName] of Object.entries(map)) {
    if (clips[slot]) continue; // bank's own clip wins; gap-fill only
    const src = embeddedClips[clipName];
    if (!src) continue;
    const clip = src.clone();
    clip.name = slot;
    clip.userData = { ...(src.userData || {}), loop: true, embeddedSlot: clipName };
    clips[slot] = clip;
  }
  return clips;
}

/* REAL TEKKEN 7 MOVES (2026-10-31; owner work order: finish single-source fighters first). A fighter's per-move
   clips from its own T7 base, for the moveset rows tools/anim/t7_move_resolve.py maps exactly: the row's input,
   pressed from the T7 stance, reaches the motbin move through the game's own cancel graph AND the move's damage
   + first active frame equal the row's T7 frame data. Baked by tools/anim/t7_move_bake.py through the same
   community 0xC8 path as the stances into <dir>moves.pack.json (FIGHT-tagged), keyed by moveset row key (the row
   the game actually plays). Loaded per fighter when it binds (never for other fighters on the same bank).
   The moves share the stance's skeleton (same dir), so they retarget with the rest pose captured when the stance
   was applied at bind time; a move is never retargeted for a model whose stance was not (t7MoveRetarget).
   Root motion: each clip's root_motion_fwd_m (raw T7 root channel; the applier's posed hips track carries the
   travel 90 deg off the body, so travel is never read from root_t for these clips).
   Pantera <- King (2026-11-01): King's attacks are 0x64 clips; tools/anim/t7_anim64_to_c8.py converts them with the
   game's own sampler (read from TekkenGame-Win64-Shipping.exe, docs/anim/T7-0x64-FRAME-RESEARCH-2026-10-30.md) into
   0xC8 values, then they take the same proven 0xC8 bake as every stance. Purple Rain and Chordz the same way
   (2026-11-01). */
export const T7_MOVES = {
  // 2026-12-04 roster wiring (tools/moveset-merge/t7_fighter_wire.py; <dir>wire.json): Yukihyo <- Armor King,
  // Demonio <- Jin (shared code: own pack). Same loader, same retarget, same exact-damage path as Pantera.
  yukihyo: { bank: 'armorking', dir: 'assets/anim/t7/aki/' },
  demonio: { bank: 'jin', dir: 'assets/anim/t7/jin/', pack: 'moves.demonio.pack.json' },
  negativo: { bank: 't7_negan', dir: 'assets/anim/t7/negan/' },
  pantera: { bank: 'king', dir: 'assets/anim/t7/king/' },
  purplerain: { bank: 't7_lee', dir: 'assets/anim/t7/lee/' },
  chordz: { bank: 'jin', dir: 'assets/anim/t7/lars/' },
  // 2026-11-01: the rest of the single-source fighters (same pipeline). Fighters sharing a base dir each have their
  // own pack (`pack`); every pack loads page first, then jsDelivr (fetchT7Json).
  diablo: { bank: 'heihachi', dir: 'assets/anim/t7/heihachi/' },
  skull: { bank: 'bryan', dir: 'assets/anim/t7/bryan/', pack: 'moves.skull.pack.json' },
  retsu: { bank: 'bryan', dir: 'assets/anim/t7/bryan/', pack: 'moves.retsu.pack.json' },
  sakura: { bank: 'xiaoyu', dir: 'assets/anim/t7/xiaoyu/', pack: 'moves.sakura.pack.json' },
  sha: { bank: 'xiaoyu', dir: 'assets/anim/t7/xiaoyu/', pack: 'moves.sha.pack.json' },
  phantom: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' },
  // gyou: Hwoarang move pack (assets/anim/t7/hwoarang/moves.gyou.pack.json) unwired 2026-11-10 — Gyou is Paul Phoenix
  // (owner); that pack stays on disk. His own Paul T7 moves (2026-11-10): 36 rows from Paul's own arc (paurotsm.arc);
  // the two whose clips live in paumot.bin, which the teardown lacks, keep their current clips.
  gyou: { bank: 'paul', dir: 'assets/anim/t7/paul/', pack: 'moves.gyou.pack.json' },
  // thor: Ganryu's own T7 attacks (2026-11-10; canon "Built on Ganryu's sumo frame"), 25 rows from ganrotsm.arc +
  // ganmot.bin, his own 1 / 2 / 3 / 4 / f+4 included (tools/moveset-merge/t7_sheet_fill.py put Ganryu's sheet rows
  // back on the inputs Bryan's T3 stand-ins held). His d/f+1+2 double slap stays out (its second slap is a separate
  // follow-up motbin move).
  thor: { bank: 'bryan', dir: 'assets/anim/t7/ganryu/' },
  tobi: { bank: 'hwoarang', dir: 'assets/anim/t7/hwoarang/', pack: 'moves.tobi.pack.json' },
  gashadokuro: { bank: 'kuma', dir: 'assets/anim/t7/kuma/' },
  aotsuki: { bank: 'kuma', dir: 'assets/anim/t7/panda/' },
  nightwolf: { bank: 'julia', dir: 'assets/anim/t7/julia/' },
  // 2026-11-03 (SmutBase T7 bank production): Pond's and Ryusan's real T7 per-move clips, resolved by
  // tools/anim/t7_move_resolve.py (cancel graph + exact frame data) and baked by tools/anim/t7_move_bake.py.
  pond: { bank: 'raven', dir: 'assets/anim/t7/raven/' },
  ryusan: { bank: 'luckychloe', dir: 'assets/anim/t7/luckychloe/' },
  'okashii-gyoza': { bank: 't7_fen', dir: 'assets/anim/t7/fen/' },
  // 2026-12-14: Dio = Akuma (owner 2026-10-22). Pack built from Akuma's own graph (tools/moveset-merge/t7_fighter_wire.py --graph).
  dio: { bank: 'akuma', dir: 'assets/anim/t7/mrx/' },  // 2026-12-14 roster wiring (tools/moveset-merge/t7_fighter_wire.py --graph --slot-free): each fighter's own T7 base
  // moves from the roster batch graph-clips (TKMovesets2 native path), same loader and retarget as every pack above.
  // Rin candidate-22 fix (2026-12-31): was the Jin pack (73 moves /
  // 52 clips, moves.rin.pack.json) — inert under the yoshimitsu bank
  // guard in t7MoveClip, and Jin is Demonio's. Now Yoshimitsu's own
  // T7 pack (21 moves / 21 clips, shared source dir with Phantom;
  // 19 strike inputs exact, d/f+1+2 + u/f+1+2 are throws in Rin's
  // moveset and keep the throw path). A fuller Rin-specific
  // Yoshimitsu pack build is still owed; this wires the held exact
  // clips instead of leaving every move on match/generic tiers.
  rin: { bank: 'yoshimitsu', dir: 'assets/anim/t7/yoshimitsu/' },
  zui: { bank: 'jin', dir: 'assets/anim/t7/ste/' },
  tou: { bank: 'paul', dir: 'assets/anim/t7/pau/', pack: 'moves.tou.pack.json' },
  kai: { bank: 'eddy', dir: 'assets/anim/t7/edd/', pack: 'moves.kai.pack.json' },
  kingtyrant: { bank: 'eddy', dir: 'assets/anim/t7/edd/', pack: 'moves.kingtyrant.pack.json' },
  samura1: { bank: 'gunjack', dir: 'assets/anim/t7/jac/' },
  star: { bank: 'eddy', dir: 'assets/anim/t7/edd/', pack: 'moves.star.pack.json' },  // Christie's capoeira kit (owner 2026-12-14)
  // Burger: Bob base (CANON.md owner-locked). Wired 2026-12-14 from bobmot.bin with t7_fighter_wire.py --graph.
  burger: { bank: 't7_bob', dir: 'assets/anim/t7/bob-graph/' },
  kinpo: { bank: 'asuka', dir: 'assets/anim/t7/ask/' },
  waterfall: { bank: 't7_mut', dir: 'assets/anim/t7/mut/' },
  awapop: { bank: 'nina', dir: 'assets/anim/t7/nin/' },
  scimitar: { bank: 't7_arb', dir: 'assets/anim/t7/arb/' },
  cyborgx: { bank: 'alisa', dir: 'assets/anim/t7/asa/' },
  michiko: { bank: 't7_ltn', dir: 'assets/anim/t7/ltn/' },
  torch: { bank: 'anna', dir: 'assets/anim/t7/ann/' },
  bruno: { bank: 'miguel', dir: 'assets/anim/t7/mig/' },
  slice: { bank: 'dragunov', dir: 'assets/anim/t7/dra/' },
  'mariposa-monarch': { bank: 'xiaoyu', dir: 'assets/anim/t7/zaf/' },
  rave: { bank: 'lei', dir: 'assets/anim/t7/lei/' },
  'buffalo-bill': { bank: 'law', dir: 'assets/anim/t7/law/' },
  silvertongue: { bank: 'xiaoyu', dir: 'assets/anim/t7/lil/' },
};
const _t7moves = {}; // fighterId -> { bank, skelId, clips: { name: clip }, moves: { moveKey: { clip, active, motbin } } }
const _t7movesLoading = {};
/* A T7 move pack (and its skeleton) from the page first, then jsDelivr (2026-11-01). The Pages site is at its
   1 GB cap, so new packs ship on main only and load from cdn.jsdelivr.net/gh/<repo>@main/game/... (public repo,
   files under 20 MB; tools/deploy/deploy_delta.py no longer adds move packs to Pages). Same order as models
   (asset-config.js resolveAssetCandidates: local, then jsDelivr). */
async function fetchT7Json(rel) {
  let firstErr = null;
  for (const url of [rel, `${ASSET_CONFIG.jsdelivrBase}/${repoPathForModelUrl(rel)}`]) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (e) { if (!firstErr) firstErr = e; }
  }
  throw firstErr;
}

export function ensureT7Moves(fid, THREE) {
  const def = T7_MOVES[fid];
  if (!def) return Promise.resolve(null);
  if (_t7moves[fid]) return Promise.resolve(_t7moves[fid]);
  if (_t7movesLoading[fid]) return _t7movesLoading[fid];
  _t7movesLoading[fid] = (async () => {
    try {
      const packFile = def.pack || 'moves.pack.json'; // fighters sharing a base dir each have their own pack
      const pack = await fetchT7Json(def.dir + packFile);
      const skelId = 't7:' + def.dir;
      if (!_t3skelCache[skelId]) _t3skelCache[skelId] = await fetchT7Json(def.dir + (pack.skeleton || 'skeleton.json'));
      const clips = {};
      for (const [cname, data] of Object.entries(pack.clips || {})) {
        if (data.anim_set && data.anim_set !== 'FIGHT') continue; // SHOW-ANIMATION LOCK: fight moves only
        const clip = jsonToClip(`t7_${fid}_${cname}`, data, THREE);
        if (!clip) continue;
        clip.userData.loop = false;
        clip.userData.t7 = data.t7_source || true;
        // [lateral, y, forward] per frame (60 fps), the shape fighter.js rootMotionSample reads; lateral stays 0
        // until its sign is proven on a sidestep clip (tools/anim/t7_move_bake.py).
        clip.userData.rootMotionT = Array.isArray(data.root_motion_fwd_m) ? data.root_motion_fwd_m.map(f => [0, 0, f]) : null;
        clips[cname] = clip;
      }
      const moves = {}, byInput = {}, byString = {}, dupString = new Set(), byMotion = {}, dupMotion = new Set();
      for (const [key, m] of Object.entries(pack.moves || {})) {
        if (!clips[m.clip]) continue;
        moves[key] = { clip: m.clip, active: m.active_frames, motbin: m.motbin_move, damage: Number.isFinite(m.damage) ? m.damage : null };
        const ni = t7NormInput(m.input);
        if (ni && !byInput[ni]) byInput[ni] = key;
        const ns = t7NormString(m.input);
        if (ns) { if (byString[ns]) dupString.add(ns); else byString[ns] = key; }
        const nm = t7NormMotion(m.input);
        if (nm) { if (byMotion[nm]) dupMotion.add(nm); else byMotion[nm] = key; }
      }
      for (const ns of dupString) delete byString[ns]; // two string steps on one input: no exact mapping, keep current clips
      for (const nm of dupMotion) delete byMotion[nm];
      _t7moves[fid] = { bank: def.bank, skelId, clips, moves, byInput, byString, byMotion };
      console.log(`[WH-T7] ${fid}: ${Object.keys(moves).length} real T7 move clips (${def.dir}${packFile})`);
      return _t7moves[fid];
    } catch (e) {
      console.warn(`[WH-T7] ${fid}: real T7 move clips unavailable, moves keep their current clips:`, e.message || e);
      return null;
    }
  })();
  return _t7movesLoading[fid];
}
/* T7 ALTERNATE / TEMPLATE BANKS (2026-12-23, owner yes Dec 23 13:04 CST).
   The last 15 baked T7 bases wired: each base's own stance, damaging
   stance-press moves + string walk (exact motbin damage/active frames,
   tools/anim/t7_alt_bank_build.py) and throw table, referenced from its
   own graph-clips shards (only shards holding wired clips are fetched).
   Alternate banks never overwrite the host's canon base (demonio Jin,
   diablo Heihachi, megami Jun stay default); standalone template banks
   (t7-<code>) are selectable custom/template kits until the owner names
   a permanent WH host — no fake canon identity. Host locks: fen ->
   okashii-gyoza (PR #2005/#2009), crz -> retsu (PR #2031), knm -> rin
   (PR #2026/#2035) supersede the Dec 23 registry candidates. */
export const T7_ALT_BANKS = {
  ita: { host: 'bf-triple-xxx', kind: 'primary', dir: 'assets/anim/t7/ita/' }, // owner approved Claudio -> Triple XXX 2026-12-27
  dvj: { host: 'demonio', kind: 'alternate', dir: 'assets/anim/t7/dvj/' },
  elz: { host: 't7-elz', kind: 'standalone-template', dir: 'assets/anim/t7/elz/' },
  nsc: { host: 'bf-brutus', kind: 'primary', dir: 'assets/anim/t7/nsc/' }, // owner approved Fahkumram -> Brutus 2026-12-27
  fen: { host: 'okashii-gyoza', kind: 'primary', dir: 'assets/anim/t7/fen/' },
  mry: { host: 't7-mry', kind: 'standalone-template', dir: 'assets/anim/t7/mry/' },
  crz: { host: 'retsu', kind: 'alternate', dir: 'assets/anim/t7/crz/' },
  kaz: { host: 'bf-edwin-kennedy', kind: 'primary', dir: 'assets/anim/t7/kaz/' }, // owner 2026-12-27: Edwin = Kazuya primary; diablo keeps Heihachi primary, kaz alternate superseded
  kzm: { host: 'bf-viper', kind: 'primary', dir: 'assets/anim/t7/kzm/' }, // owner approved Kazumi -> Viper 2026-12-27; Megami Jun primary unchanged
  knm: { host: 'rin', kind: 'alternate', dir: 'assets/anim/t7/knm/' },
  leo: { host: 'bf-cipher', kind: 'primary', dir: 'assets/anim/t7/leo/' }, // owner approved Leo -> Cipher 2026-12-27
  nsb: { host: 't7-nsb', kind: 'standalone-template', dir: 'assets/anim/t7/nsb/' },
  nsd: { host: 'bf-maime', kind: 'primary', dir: 'assets/anim/t7/nsd/' }, // owner approved Lidia -> Maime 2026-12-27
  mar: { host: 'bf-aaron-ruben', kind: 'primary', dir: 'assets/anim/t7/mar/' }, // owner approved Marduk -> Aaron Ruben 2026-12-27 (was jotei template-host-claim)
  mrz: { host: 't7-mrz', kind: 'standalone-template', dir: 'assets/anim/t7/mrz/' },
};
export function t7AltBanksForHost(host) {
  return Object.entries(T7_ALT_BANKS).filter(([, d]) => d.host === host).map(([code]) => code);
}
const _t7alt = {}, _t7altLoading = {};
export function ensureT7AltBank(code, THREE, { fetchJson = fetchT7Json } = {}) {
  const def = T7_ALT_BANKS[code];
  if (!def) return Promise.resolve(null);
  if (_t7alt[code]) return Promise.resolve(_t7alt[code]);
  if (_t7altLoading[code]) return _t7altLoading[code];
  _t7altLoading[code] = (async () => {
    try {
      const wire = await fetchJson(def.dir + 'alt-bank.json');
      if (!wire || wire.format !== 'wh-t7-alt-bank/1') throw new Error(`wire format ${wire && wire.format}`);
      const skelId = 't7:' + def.dir;
      if (!_t3skelCache[skelId]) _t3skelCache[skelId] = await fetchJson(def.dir + (wire.skeleton || 'skeleton.json'));
      const stanceData = await fetchJson(def.dir + (wire.stance || 'stance.json'));
      const stance = jsonToClip(`t7alt_${code}_stance`, stanceData, THREE);
      if (stance) { stance.userData.loop = true; stance.userData.t7 = stanceData.t7_source || true; }
      const clips = {}, moves = {}, byInput = {};
      for (const [key, m] of Object.entries(wire.moves || {})) {
        moves[key] = { clip: m.clip, shard: m.shard, input: m.input, active: m.active_frames,
                       motbin: m.motbin_move, damage: m.damage };
        const ni = t7NormInput(m.input) || t7NormString(m.input);
        if (ni && !byInput[ni]) byInput[ni] = key;
      }
      _t7alt[code] = { code, host: def.host, kind: def.kind, dir: def.dir, skelId,
                       wire, stance, clips, moves, byInput, throws: wire.throws || null };
      console.log(`[WH-T7ALT] ${code} -> ${def.host}: ${Object.keys(moves).length} moves (clips lazy per shard)`);
      return _t7alt[code];
    } catch (e) {
      console.warn(`[WH-T7ALT] ${code}: alt bank unavailable:`, e.message || e);
      return null;
    }
  })();
  return _t7altLoading[code];
}

/** Fetch + build one alt-bank move clip (only its graph-clips shard loads). */
export async function ensureT7AltClip(code, moveKey, THREE, { fetchJson = fetchT7Json } = {}) {
  const b = await ensureT7AltBank(code, THREE, { fetchJson });
  if (!b) return null;
  const key = b.moves[moveKey] ? moveKey
    : b.byInput[t7NormInput(moveKey) || t7NormString(moveKey) || ''] || null;
  const m = key ? b.moves[key] : null;
  if (!m) return null;
  if (!b.clips[m.clip]) {
    const sh = await fetchJson(`${b.dir}graph-clips/clips.${String(m.shard).padStart(2, '0')}.json`);
    const data = sh && sh.clips && sh.clips[m.clip];
    if (!data || (data.anim_set && data.anim_set !== 'FIGHT')) return null;
    const clip = jsonToClip(`t7alt_${code}_${m.clip}`, data, THREE);
    if (!clip) return null;
    clip.userData.loop = false;
    clip.userData.t7 = data.t7_source || true;
    clip.userData.rootMotionT = Array.isArray(data.root_motion_fwd_m)
      ? data.root_motion_fwd_m.map((f) => [0, 0, f]) : null;
    b.clips[m.clip] = clip;
  }
  return { key, move: m, clip: b.clips[m.clip] };
}
export function getT7AltBank(code) { return _t7alt[code] || null; }
/** Retarget the alt bank's own stance onto `model` (captures the rest pose
    its move clips retarget with, same skeleton id). */
export function t7AltStanceRetarget(code, model, THREE, instanceKey = null) {
  const b = _t7alt[code];
  if (!b || !b.stance || !model) return null;
  const name = 't7alt:' + code + ':stance';
  return retargetT3Clips({ [name]: b.stance }, b.skelId, model, THREE, instanceKey, [name]);
}
/** Retarget one alt-bank move (by pack key or exact input) onto `model`. */
export function t7AltMoveRetarget(code, moveKey, model, THREE, instanceKey = null) {
  const b = _t7alt[code];
  if (!b || !model) return null;
  const key = b.moves[moveKey] ? moveKey
    : b.byInput[t7NormInput(moveKey) || t7NormString(moveKey) || ''] || null;
  const m = key ? b.moves[key] : null;
  if (!m || !b.clips[m.clip]) return null;
  const name = 't7alt:' + code + ':' + key;
  const out = retargetT3Clips({ [name]: b.clips[m.clip] }, b.skelId, model, THREE, instanceKey, [name]);
  return out ? { name, clip: out[name], move: m, key } : null;
}

/* T7 FULL GRAPH CLIP BANK (2026-11-10, owner t388u: import EVERY move from the complete source, not per-move picks).
   A fighter's imported motbin graph (graph.json, tools/anim/t7_graph_import.py) plus EVERY clip that graph reaches
   (graph-clips/, tools/anim/t7_graph_pack.py: deterministic shards of <= 6 MB, index.json with frames + sha256 per
   shard). Same skeleton + rest-pose capture as the T7 stance / moves (one skelId per dir), so a clip is only retargeted
   for a model whose stance rest pose was captured. Loaded ONLY for the explicit development integration
   (fighter.js t7GraphDevEnabled: ?t7graph=1 or localStorage wh.t7graph=1); the default game is unchanged.
   Every file loads page first, then jsDelivr (fetchT7Json), like the moves packs. */
export const T7_GRAPHS = {
  // charId: the T7 chara_id of the moveset owner, which requirement 217 reads at [player+0xD8] (exe). King = 2 in the
  // community chara-ID table (TekkenMovesetExtractor additionalReqDetails.py); Pantera runs King's own moveset.
  pantera: { bank: 'king', dir: 'assets/anim/t7/king/', charId: 2 },
};
/* T7 THROW BASES (2026-12-30, Ryusan exact throw pairs): the T7 base dir whose skeleton +
   throws/ pair table a fighter's throw clips retarget from. Separate from T7_GRAPHS so wiring
   Ryusan's Lucky Chloe (dnc) throws does not switch on the full-graph development driver for
   her (its charId/requirement behaviour is Pantera/King-proven only). */
export const T7_THROW_BASES = {
  pantera: { bank: 'king', dir: 'assets/anim/t7/king/' },
  ryusan: { bank: 'luckychloe', dir: 'assets/anim/t7/dnc/' },
};
function t7ThrowBaseDef(fid) { return T7_THROW_BASES[fid] || T7_GRAPHS[fid] || null; }
const _t7graphs = {}; const _t7graphLoading = {};
export function ensureT7Graph(fid, THREE, { fetchJson = fetchT7Json } = {}) {
  const def = T7_GRAPHS[fid];
  if (!def) return Promise.resolve(null);
  if (_t7graphs[fid]) return Promise.resolve(_t7graphs[fid]);
  if (_t7graphLoading[fid]) return _t7graphLoading[fid];
  _t7graphLoading[fid] = (async () => {
    try {
      const [graph, index, props] = await Promise.all([fetchJson(def.dir + 'graph.json'), fetchJson(def.dir + 'graph-clips/index.json'),
        fetchJson(def.dir + 'graph.props.json').catch(() => null)]);
      if (props && props.format !== 'wh-t7-graph-props/1') throw new Error(`props format ${props.format}`);
      if (graph.format !== 'wh-t7-graph/2' || index.format !== 'wh-t7-graph-clips/1') throw new Error(`format ${graph.format} / ${index.format}`);
      const skelId = 't7:' + def.dir;
      if (!_t3skelCache[skelId]) _t3skelCache[skelId] = await fetchJson(def.dir + 'skeleton.json');
      const shards = await Promise.all(index.shards.map((sh) => fetchJson(def.dir + 'graph-clips/' + sh.file)));
      const clips = {}, driverClips = {};
      for (const sh of shards) {
        if (sh.graph_sha256 !== index.graph_sha256) throw new Error(`shard ${sh.shard} was packed for another graph`);
        for (const [key, data] of Object.entries(sh.clips)) {
          if (data.anim_set && data.anim_set !== 'FIGHT') continue;
          const clip = THREE ? jsonToClip(`t7g_${fid}_${key}`, data, THREE) : null;
          if (clip) { clip.userData.loop = false; clip.userData.t7 = data.t7_source || true; clips[key] = clip; }
          driverClips[key] = { frames: data.root_t.length, fwd: data.root_motion_fwd_m || null };
        }
      }
      const missing = Object.keys(index.clips).filter((k) => !driverClips[k]);
      _t7graphs[fid] = { fid, bank: def.bank, dir: def.dir, skelId, graph, index, props, clips, driverClips, missing };
      console.log(`[WH-T7G] ${fid}: graph ${graph.moves.length} moves, ${Object.keys(driverClips).length} clips in ${index.shards.length} shards (${index.total_bytes} B)`);
      return _t7graphs[fid];
    } catch (e) {
      console.warn(`[WH-T7G] ${fid}: T7 graph bank unavailable, the fighter keeps its current controls:`, e.message || e);
      return null;
    }
  })();
  return _t7graphLoading[fid];
}
export function getT7Graph(fid) { return _t7graphs[fid] || null; }
/** Retarget one graph clip onto `model` as action 't7g:<key>' (same captured rest pose as the stance), or null. */
export function t7GraphRetarget(fid, key, model, THREE, instanceKey = null) {
  const b = _t7graphs[fid]; const clip = b && b.clips[key];
  if (!clip || !model) return null;
  const pm = _retargetCache.get(model); if (!pm || !pm.get(b.skelId)) return null;
  const name = 't7g:' + key;
  return retargetT3Clips({ [name]: clip }, b.skelId, model, THREE, instanceKey, [name]);
}
/** Retarget ONE standalone T7 throw clip (game/assets/anim/t7/king/throws/<key>.json, wh-anim/1) onto
    `model` as action 't7throw:<fid>:<key>', or null. Lane 3 (2026-11-20, pantera-throwwire): the throw path
    must not load the whole 57 MB graph bank (ensureT7Graph), so the clip record is handed in directly.
    Mirrors ensureDwMoves: the T7 king skeleton is fetched once into _t3skelCache under the same
    't7:assets/anim/t7/king/' id the graph bank uses, then jsonToClip + retargetT3Clips (which analyzes
    the rig on first use — no captured rest pose needed). The caller keeps its current clips when this
    returns null (T3 fallback). */
const _t7throwSkelLoading = {};
export async function t7ThrowClipRetarget(fid, key, record, model, THREE, { fetchJson = fetchT7Json } = {}) {
  const def = t7ThrowBaseDef(fid);
  if (!def || !record || !model) return null;
  const skelId = 't7:' + def.dir;
  if (!_t3skelCache[skelId]) {
    if (!_t7throwSkelLoading[skelId]) _t7throwSkelLoading[skelId] = fetchJson(def.dir + 'skeleton.json').catch(() => null);
    _t3skelCache[skelId] = await _t7throwSkelLoading[skelId];
    if (!_t3skelCache[skelId]) return null;
  }
  const clip = jsonToClip(`t7throw_${fid}_${key}`, record, THREE);
  if (!clip) return null;
  const name = 't7throw:' + fid + ':' + key;
  return retargetT3Clips({ [name]: clip }, skelId, model, THREE, null, [name]);
}
/** Warm the T7 king skeleton cache for the throw path (Lane 5, 2026-11-20): the skeleton fetch is the only async step inside t7ThrowClipRetarget, so preloading it at fighter bind lets the sync twin below retarget immediately. Fire-and-forget — returns the loading promise; a failure resolves null and the throws keep the T3 pair. Same skelId ('t7:' + dir) and same fetch (fetchT7Json: page, then jsDelivr) as t7ThrowClipRetarget / ensureT7Graph, so all three share one cache entry. */
export function ensureT7ThrowSkeleton(fid) {
  const def = t7ThrowBaseDef(fid);
  if (!def) return Promise.resolve(null);
  const skelId = 't7:' + def.dir;
  if (_t3skelCache[skelId]) return Promise.resolve(_t3skelCache[skelId]);
  if (!_t7throwSkelLoading[skelId]) {
    _t7throwSkelLoading[skelId] = fetchT7Json(def.dir + 'skeleton.json').catch(() => null);
    _t7throwSkelLoading[skelId].then((skel) => { if (skel) _t3skelCache[skelId] = skel; }).catch(() => {});
  }
  return _t7throwSkelLoading[skelId];
}
/** The cached T7 king skeleton for fighter fid's throw path (wh-anim-skel/1), or null — sync read, never fetches (t7-fbik.js full-body pair solve). */
export function getT7ThrowSkeleton(fid) {
  const def = t7ThrowBaseDef(fid);
  return def ? (_t3skelCache['t7:' + def.dir] || null) : null;
}
/** Synchronous twin of t7ThrowClipRetarget for the throw bind path (fighter.js _bindThrowPair is sync — the DW swap precedent: packs preload at bind, the swap reads the cache). Same clip naming ('t7throw:<fid>:<key>'), same jsonToClip + retargetT3Clips, so the two can never drift apart in output. Returns the retargeted clips or null: null when the T7 king skeleton is not cached yet (the skeleton load is kicked off for the next throw and the caller keeps the T3 pair), when the record/model is missing, or when the clip fails to build. */
export function t7ThrowClipRetargetSync(fid, key, record, model, THREE) {
  const def = t7ThrowBaseDef(fid);
  if (!def || !record || !model) return null;
  const skelId = 't7:' + def.dir;
  if (!_t3skelCache[skelId]) { ensureT7ThrowSkeleton(fid).catch(() => {}); return null; }
  const clip = jsonToClip(`t7throw_${fid}_${key}`, record, THREE);
  if (!clip) return null;
  const name = 't7throw:' + fid + ':' + key;
  return retargetT3Clips({ [name]: clip }, skelId, model, THREE, null, [name]);
}
/* REAL T7 HIT REACTIONS (2026-12-14, owner: "hit reactions for 81% of the moves"). Each T7-pack move's own
   reaction list, decoded from the attacker's motbin by tools/anim/t7_hit_reactions.py and packed with the clips
   already baked in the repo by tools/anim/t7_hit_reaction_pack.py (game/assets/anim/t7/hit-reactions/). In Tekken 7
   the victim plays its reaction out of the ATTACKER's move table, so the chain is looked up by attacker + move key.
   Each clip retargets onto the victim with its own source dir's T7 skeleton (the throw-receiver path:
   retargetT3Clips analyzes the rig on first use). A situation whose clip is not baked yet has no chain (the
   caller keeps its current reaction; never a substitute clip). */
const T7_HR_DIR = 'assets/anim/t7/hit-reactions/';
export const T7_HR_SLOTS = ['front', 'crouch', 'counter', 'crouch_counter', 'left', 'crouch_left', 'right',
  'crouch_right', 'back', 'crouch_back', 'block', 'crouch_block'];
let _t7hr = null, _t7hrLoading = null;
const _t7hrShards = {}, _t7hrShardLoading = {};
export function ensureT7HitReactions({ fetchJson = fetchT7Json } = {}) {
  if (_t7hr) return Promise.resolve(_t7hr);
  if (!_t7hrLoading) {
    _t7hrLoading = fetchJson(T7_HR_DIR + 'index.json').then((idx) => {
      if (!idx || idx.format !== 'wh-t7-hit-reaction-pack/1') return null;
      _t7hr = { ...idx, fetchJson };
      return _t7hr;
    }).catch(() => null);
  }
  return _t7hrLoading;
}
/** Test hook: hand the loader a parsed index (and shards) directly. */
export function setT7HitReactions(idx, shards = null) {
  _t7hr = idx ? { ...idx, fetchJson: idx.fetchJson || fetchT7Json } : null; _t7hrLoading = null;
  for (const k of Object.keys(_t7hrShards)) delete _t7hrShards[k];
  if (shards) Object.assign(_t7hrShards, shards);
}
/** The reaction chain (pack clip keys, played in order) for attacker `fid`'s T7 move `moveKey` in `situation`
    (one of T7_HR_SLOTS), or null when the move has no baked reaction there. Sync; null until the index loaded. */
export function t7HitReactionChain(fid, moveKey, situation) {
  const T = _t7hr; if (!T || !T.table) return null;
  const row = T.table[fid] && T.table[fid][moveKey];
  const i = T7_HR_SLOTS.indexOf(situation);
  const ci = row && i >= 0 ? row[i] : -1;
  return ci >= 0 && T.chains[ci] ? T.chains[ci] : null;
}
/** Retarget one reaction clip onto `model` as action 't7r:<packKey>'. Sync: null while its shard or its source
    skeleton is still loading (both loads are kicked off here, so a later frame gets it). */
export function t7HitReactionRetargetSync(packKey, model, THREE) {
  const T = _t7hr; const ent = T && T.clips && T.clips[packKey];
  if (!ent || !model) return null;
  const skelId = 't7:' + ent.dir;
  if (!_t3skelCache[skelId]) {
    if (!_t7throwSkelLoading[skelId]) {
      _t7throwSkelLoading[skelId] = T.fetchJson(ent.dir + 'skeleton.json').catch(() => null);
      _t7throwSkelLoading[skelId].then((s) => { if (s) _t3skelCache[skelId] = s; }).catch(() => {});
    }
    return null;
  }
  const sh = _t7hrShards[ent.shard];
  if (!sh) {
    if (!_t7hrShardLoading[ent.shard]) {
      _t7hrShardLoading[ent.shard] = T.fetchJson(T7_HR_DIR + T.shards[ent.shard].file)
        .then((d) => { if (d && d.clips) _t7hrShards[ent.shard] = d.clips; }).catch(() => {});
    }
    return null;
  }
  const rec = sh[packKey];
  const clip = rec ? jsonToClip('t7r_' + packKey.replace(/\W/g, '_'), rec, THREE) : null;
  if (!clip) return null;
  const name = 't7r:' + packKey;
  return retargetT3Clips({ [name]: clip }, skelId, model, THREE, null, [name]);
}
/** The real T7 clip for one moveset row of this fighter on its bound bank, or null. With `model`, also null
    unless the stance's rest pose was captured for that model (so the move can be retargeted safely). */
/** Single-input notation in one spelling: 'df+1' / 'D/F+1' -> 'd/f+1'. Strings (',') are not single inputs. */
export function t7NormInput(input) {
  const s = String(input || '').toLowerCase().replace(/\s+/g, '');
  if (!s || s.includes(',')) return null;
  return s.replace(/(^|[^a-z/])([du])([fb])(?=\+|$)/g, '$1$2/$3');
}
/** String notation in one spelling, every step through t7NormInput: 'df+4, 3' -> 'd/f+4,3'. Null unless every step
    is a single input (so motions like 'f,F+1' and stance prefixes never match). */
export function t7NormString(input) {
  const steps = String(input || '').toLowerCase().replace(/\s+/g, '').split(',');
  if (steps.length < 2) return null;
  const out = steps.map((x) => (/^([du]\/?[fb]|[dubf])?\+?[1-4](\+[1-4])*$/.test(x) ? t7NormInput(x) : null));
  return out.every(Boolean) ? out.join(',') : null;
}
/** Dash / run notation, exact (whitespace dropped, CASE KEPT: 'F' = held forward is its own command):
    'f, F+1' -> 'f,F+1'; 'f,f,n,2'; 'f,f,f+3'. Null for anything that is not a dash or run motion. */
export function t7NormMotion(input) {
  // RUN ALIAS (2026-11-10, pass 4): the THIRD forward input of a run move is one link in King's table — the dash
  // Kg_sDASHF's direction-STATE cancel (dir 0x40 tested at frame 12) to sRUN__00F, a state test, not a tap event —
  // so 'f,f,F+X' (third f held) and 'f,f,f+X' (third f tapped) reach the same run move. Only that position is
  // canonicalized; 'f,F+X' (held SECOND input, the dash's own F+X) is never folded into anything.
  const s = String(input || '').replace(/\s+/g, '').replace(/^f,f,F\+/, 'f,f,f+');
  return /^(f,F\+[1-4](\+[1-4])*|f,f,n,[1-4](\+[1-4])*|f,f,f\+[1-4](\+[1-4])*)$/.test(s) ? s : null;
}
/* DASH / RUN MOVES (2026-11-10, tools/anim/t7_move_resolve.py --motions): mapped on King's own link tables (stance
   cancel 0x8001 -> Kg_sDASHF; the dash's f+X / n+X cancels; the dash's f cancel -> sRUN__00F, then the run's X),
   checked on the final move's damage + first active frame. A played row with the identical motion input plays
   that clip (exact input; the one sourced alias is the run's third input, see t7NormMotion). */
/* STRING STEPS (2026-11-10, tools/anim/t7_move_resolve.py --strings): the pack's string-step moves (e.g.
   '1,2~t7.king.2' = the 2 of 1,2, motbin Kg_lprpF) were mapped by walking the cancel graph from the stance and
   checked on the step's own damage + first active frame. Pressing the same string from neutral reaches the same
   motbin move, so a played row with the identical string input plays that step's clip (exact input only). */
/* A fighter's moveset can hold several rows for one input (Pantera: '1~t7.king' with T7 frame data, '1~t8.king',
   '1'); the game plays its preferred row, the resolver mapped the T7 row. Same input from the same neutral stance
   = the same move, so a row not in the pack plays the pack's clip for its input (`input`, single inputs only);
   the played row's own frame data still times it. The action is named after the PACK key. */
export function t7MoveClip(fid, bankId, moveKey, model = null, input = null) {
  const t = _t7moves[fid];
  if (!t || t.bank !== bankId || !moveKey) return null;
  const key = t.moves[moveKey] ? moveKey
    : (input && t.byInput && t.byInput[t7NormInput(input)]) || (t.byString && (t.byString[t7NormString(input)] || t.byString[t7NormString(moveKey)]))
    || (t.byMotion && (t.byMotion[t7NormMotion(input)] || t.byMotion[t7NormMotion(moveKey)])) || null;
  const m = key ? t.moves[key] : null;
  if (!m || !t.clips[m.clip]) return null;
  if (model) { const pm = _retargetCache.get(model); if (!pm || !pm.get(t.skelId)) return null; }
  return { name: 't7:' + key, clip: t.clips[m.clip], skelId: t.skelId, active: m.active, motbin: m.motbin, anim: m.clip, damage: m.damage };
}
/** Retarget one real T7 move clip onto `model` as action `t7:<moveKey>`, reusing the rest pose the T7 stance
    captured at bind time (same skeleton id). Returns { [name]: clip } or null (then the move keeps its clip). */
export function t7MoveRetarget(fid, bankId, moveKey, model, THREE, instanceKey = null) {
  const mc = t7MoveClip(fid, bankId, moveKey, model);
  if (!mc) return null;
  return retargetT3Clips({ [mc.name]: mc.clip }, mc.skelId, model, THREE, instanceKey, [mc.name]);
}

/* ============================================================
   DEVIL WITHIN MOVES (DW) — retargeted DW motion curves.
   Mirrors the T7 moves (T7_MOVES / ensureT7Moves / t7MoveClip /
   t7MoveRetarget) but loads the wh-dw-moves/1 packs baked by
   tools/anim/dw_curve_bake.py from the decoded DW curves
   (teardown/tekken5/dw-motion-curves.json). The DW bank has NO
   stance clip (the DW clips start moving immediately), so dwMoveClip
   does NOT gate on a captured rest pose — the rig is analyzed on
   first retarget, the same analyzeRig the T3 banks use.
   The DW clips are the Surge Kit donor (gym_ikdv_*) and the Soul
   Surge Bloom donor (gym_dwup00 / gym_dwhadoh00) — donor data only,
   never presented as a source character. active_frames is null for
   every DW move: the decode carries no hit timing, so the game times
   DW moves on the moveset's own S/A/R (honest nulls).
   ============================================================ */
export const DW_MOVES = {
  pantera: { dir: 'assets/anim/dw/', pack: 'moves.pantera.pack.json' },
  // Kit packs (DW retarget rollout, 2026-11-08): the remaining wireable
  // 35-bone clips, baked the same way as Pantera's. Their clips were DATA
  // (moves = {}) until the follow-ups mapped them (2026-11-08,
  // tools/anim/dw_map_kit_moves.py: every packed clip with a moveset-library
  // move has a `moves` entry now, input null, verified false). Nothing in
  // the game calls ensureDwMoves() with these ids by fighter id — the
  // Warden pack is bound by BRAWLER KIND, not fighter id (DW_KIND_MOVES
  // below; the Warden boss in brawler.js is an echo, never 'warden').
  // The rollout test loads every pack through ensureDwMoves with fetch stubbed.
  warden: { dir: 'assets/anim/dw/', pack: 'moves.warden.pack.json' },
  unmasked: { dir: 'assets/anim/dw/', pack: 'moves.unmasked.pack.json' },
  'drowned-ogre': { dir: 'assets/anim/dw/', pack: 'moves.drowned-ogre.pack.json' },
  'wave-echo': { dir: 'assets/anim/dw/', pack: 'moves.wave-echo.pack.json' },
};

const _dwmoves = {}; // fighterId -> { skelId, clips: { name: clip }, moves: { moveKey: { clip, active, dw_source } } }
const _dwmovesLoading = {};

export function ensureDwMoves(fid, THREE) {
  const spec = DW_MOVES[fid];
  if (!spec) return Promise.resolve(null);
  if (_dwmoves[fid]) return Promise.resolve(_dwmoves[fid]);
  if (_dwmovesLoading[fid]) return _dwmovesLoading[fid];
  _dwmovesLoading[fid] = (async () => {
    try {
      const pack = await fetchT7Json(spec.dir + spec.pack);
      const skelId = 'dw:' + spec.dir;
      if (!_t3skelCache[skelId]) _t3skelCache[skelId] = await fetchT7Json(spec.dir + (pack.skeleton || 'skeleton.json'));
      const clips = {};
      for (const [cname, cdata] of Object.entries(pack.clips || {})) {
        if (cdata.anim_set && cdata.anim_set !== 'FIGHT') continue;
        const clip = jsonToClip(`dw_${fid}_${cname}`, cdata, THREE);
        if (!clip) continue;
        clip.userData.dw = cdata.dw_source;
        clips[cname] = clip;
      }
      const moves = {}, byInput = {};
      for (const [key, m] of Object.entries(pack.moves || {})) {
        if (!clips[m.clip]) continue;
        moves[key] = { clip: m.clip, active: null, dw_source: m.dw_source };
        const ni = t7NormInput(m.input);
        if (ni && !byInput[ni]) byInput[ni] = key;
      }
      _dwmoves[fid] = { skelId, clips, moves, byInput };
      console.log(`[WH-DW] ${fid}: ${Object.keys(clips).length} DW move clips (${spec.dir}${spec.pack})`);
      return _dwmoves[fid];
    } catch (e) {
      console.warn(`[WH-DW] ${fid}: DW move clips unavailable, moves keep their current clips:`, e.message || e);
      return null;
    }
  })();
  return _dwmovesLoading[fid];
}

export function dwMoveClip(fid, moveKey, model, input) {
  const rec = _dwmoves[fid];
  if (!rec) return null;
  const key = rec.moves[moveKey] ? moveKey : (input && rec.byInput ? rec.byInput[t7NormInput(input)] : null);
  const mv = key ? rec.moves[key] : null;
  if (!mv || !rec.clips[mv.clip]) return null;
  // No stance gate: the DW bank has no stance clip, so there is no captured
  // rest pose to require — the rig is analyzed on first retarget.
  return { name: 'dw:' + key, clip: rec.clips[mv.clip], skelId: rec.skelId, active: null, dw_source: mv.dw_source, anim: mv.clip };
}

export function dwMoveRetarget(fid, moveKey, model, THREE, instanceKey) {
  const rec = _dwmoves[fid];
  if (!rec) return null;
  const mv = rec.moves[moveKey];
  if (!mv || !rec.clips[mv.clip]) return null;
  const name = 'dw:' + moveKey;
  return retargetT3Clips({ [name]: rec.clips[mv.clip] }, rec.skelId, model, THREE, instanceKey, [name]);
}

/* DW BRAWLER KINDS — a kit pack bound to a brawler kind, not a fighter id.
   The Warden boss (brawler.js kind 'warden') is an echo fighter: its
   char.id is the echo's id, never 'warden', so nothing can load the
   'warden' pack for it by fighter id. DW_KIND_MOVES maps the kind to its
   DW_MOVES entry; ensureDwKindMoves loads that pack, and the dwKind*
   wrappers resolve moves from it exactly the way the fid functions do.
   Only 'warden' is bound (dw-followups, 2026-11-08); the other kits
   (unmasked, drowned-ogre, wave-echo) have mapped moves but no kind
   binding yet — their bosses still play their procedural/T3 clips. */
export const DW_KIND_MOVES = {
  warden: 'warden',
};

export function ensureDwKindMoves(kind, THREE) {
  const fid = DW_KIND_MOVES[kind];
  if (!fid) return Promise.resolve(null);
  return ensureDwMoves(fid, THREE);
}

export function dwKindMoveClip(kind, moveKey, model, input) {
  const fid = DW_KIND_MOVES[kind];
  if (!fid) return null;
  return dwMoveClip(fid, moveKey, model, input);
}

export function dwKindMoveRetarget(kind, moveKey, model, THREE, instanceKey) {
  const fid = DW_KIND_MOVES[kind];
  if (!fid) return null;
  return dwMoveRetarget(fid, moveKey, model, THREE, instanceKey);
}

/* ============================================================
   REACTION PACKS (grapple lane, 2026-10-24) — the throw /
   victim / escape clips of docs/anim/T3-REACTIONS.md. These
   live in game/assets/anim/t3/<bank>/reactions.pack.json
   (~6.5 MB per bank) and are NOT part of loadT3Clips, which
   is why fighter.js could only play generic 'hit'/'grab'/
   'launch' for throws until now. loadReactionPack decodes a
   bank's pack into canonical clips keyed by slot ('0xaeb'),
   exactly the way loadT3Clips decodes rows.pack.json into
   'row:<n>' clips; fighter.js retargets the two slots of a
   throw pair on demand, the same way it retargets a row clip
   on first use. Turned banks (bankFacing, above) get the same
   180 deg turn applied to the pack rows, or the pair would
   play backwards like the old Doc Frank "owl". Failures log
   and return null — the caller keeps the legacy lock path.
   ============================================================ */
const _reactionPackCache = {};    // bankId -> { pack, clips }
const _reactionPackPromises = {};
export function reactionPackRowToClip(pack, rec, THREE) {
  const data = decodePackRow(pack, rec);
  const clip = jsonToClip(`t3_react_${rec.slot}`, data, THREE);
  if (clip) {
    clip.userData.slot = rec.slot;
    clip.userData.roles = rec.roles || [];
    clip.userData.stream_frames = rec.stream_frames;
    clip.userData.yaw0 = rec.yaw0;
    clip.userData.anchorScale = pack.anchor_mm_to_rig_m;
  }
  return clip;
}
export async function loadReactionPack(THREE, bankId) {
  if (!bankId || !T3_BANKS[bankId]) return null;
  if (_reactionPackCache[bankId]) return _reactionPackCache[bankId];
  if (_reactionPackPromises[bankId]) return _reactionPackPromises[bankId];
  const base = T3_BANKS[bankId];
  _reactionPackPromises[bankId] = (async () => {
    try {
      const res = await fetch(base + 'reactions.pack.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const pack = await res.json();
      // Phone-load note: the pack JSON (~6.5 MB) is cached, but
      // clips are decoded ONE SLOT AT A TIME on demand
      // (getReactionClip, below) — decoding all ~568 clips up
      // front would triple fight-load clip memory on top of the
      // row clips loadT3Clips already builds.
      const out = { pack, clips: {}, turned: !!(_t3facing[bankId] && _t3facing[bankId].turned) };
      _reactionPackCache[bankId] = out;
      console.log(`[WH-T3] bank '${bankId}': reaction pack loaded (${Object.keys(pack.rows || {}).length} slots)`);
      return out;
    } catch (e) {
      console.warn(`[WH-T3] ${bankId}/reactions.pack.json unavailable:`, e.message || e);
      return null;
    }
  })();
  return _reactionPackPromises[bankId];
}
/** Decode (once, cached) the canonical clip for one pack slot. */
export function getReactionClip(bankId, slot, THREE) {
  const rp = _reactionPackCache[bankId];
  if (!rp) return null;
  const key = '0x' + Number(slot).toString(16);
  if (rp.clips[key]) return rp.clips[key];
  const rec = rp.pack.rows && rp.pack.rows[key];
  if (!rec) return null;
  const data = decodePackRow(rp.pack, rec);
  if (rp.turned) turnData(data);
  const clip = jsonToClip(`t3_react_${rec.slot}`, data, THREE);
  if (clip) {
    clip.userData.slot = rec.slot;
    clip.userData.roles = rec.roles || [];
    clip.userData.stream_frames = rec.stream_frames;
    clip.userData.yaw0 = rec.yaw0;
    clip.userData.anchorScale = rp.pack.anchor_mm_to_rig_m;
    rp.clips[key] = clip;
  }
  return clip || null;
}
/** Synchronous accessor for a loaded reaction pack (null if not loaded). */
export function getReactionPack(bankId) { return _reactionPackCache[bankId] || null; }

/* Strike-reaction playback adapter (hit-reaction lane, 2026-10-24).
   The throw lane above owns the pack fetch and cache, so this
   lane adds no second fetch: the scale reads the cached pack,
   and the strike clip decodes fresh from the cached pack rows
   (facing is re-checked at decode time, and the clip carries
   its own loop/noRise flags, so the throw lane's cached clip
   is never mutated). A slot no pack defines returns null and
   the caller keeps its generic fallback (UNMAPPED, never guessed). */

/** Anchor scale (mm -> rig metres) of an already-loaded pack, else null. */
export function getT3ReactionPackScale(bankId) {
  const rp = getReactionPack(bankId);
  return rp && rp.pack && typeof rp.pack.anchor_mm_to_rig_m === 'number' ? rp.pack.anchor_mm_to_rig_m : null;
}

/** Decode one reaction slot into a bank-space THREE clip, or null.
    noRise: set for air reactions (code 0x24) — the game's launch
    physics owns the arc, so the clip must not lift the hips too. */
export async function loadT3ReactionClip(THREE, bankId, slot, { noRise = false } = {}) {
  if (!bankId || !T3_BANKS[bankId] || slot == null) return null;
  await loadT3Clips(THREE, bankId); // skeleton + facing, cached after fight load
  const rp = await loadReactionPack(THREE, bankId);
  if (!rp || !rp.pack || !rp.pack.rows) return null;
  const key = '0x' + (slot & 0xffff).toString(16);
  const rec = rp.pack.rows[key];
  if (!rec) return null; // UNMAPPED: slot planned but not baked in this pack
  const data = decodePackRow(rp.pack, rec);
  if (_t3facing[bankId] && _t3facing[bankId].turned) turnData(data);
  const clip = jsonToClip('react:' + slot, data, THREE);
  if (!clip) return null;
  clip.userData.loop = false;
  if (noRise) clip.userData.noRise = true;
  return clip;
}

/** Fetch (once) and cache the parsed reactions.json tables.
    The throw lane's loader sets the same global; whichever runs
    first wins, and this one returns the cached tables after that,
    so strikes have the tables at fight start even in a fight
    with no throw attempt. */
let _t3reactionsPromise = null;
/* A private bank (assets/private/...) carries its own throw tables in
   reactions.bank.json (the public reactions.json never names it); merge
   them into WH_T3_REACTIONS.banks[<dir>] once. No-op for public banks. */
async function mergeBankThrowTables(R, base) {
  if (!R || !R.banks || !base || !base.includes('/private/')) return R;
  const dir = base.split('/').filter(Boolean).pop();
  if (R.banks[dir]) return R;
  try {
    const res = await fetch(base + 'reactions.bank.json');
    if (res.ok) R.banks[dir] = await res.json();
  } catch (e) { console.warn(`[WH-T3] ${dir}/reactions.bank.json unavailable:`, e.message || e); }
  return R;
}

export function ensureT3Reactions() {
  if (globalThis.WH_T3_REACTIONS) return Promise.resolve(globalThis.WH_T3_REACTIONS);
  if (_t3reactionsPromise) return _t3reactionsPromise;
  _t3reactionsPromise = (async () => {
    try {
      const anyBase = Object.values(T3_BANKS)[0] || 'assets/anim/t3/king_on_pantera_leoman/';
      const base = anyBase.replace(/[^/]+\/$/, '');
      const res = await fetch(base + 'reactions.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      globalThis.WH_T3_REACTIONS = data;
      return data;
    } catch (e) {
      console.warn('[WH-T3] reactions.json unavailable — hit reactions stay generic:', e.message || e);
      _t3reactionsPromise = null;
      return null;
    }
  })();
  return _t3reactionsPromise;
}

/* ============================================================
   STRIKE PROFILE (lane D, 2026-10-24) — what a clip's own decoded
   frames do with each limb. Forward kinematics on the bank's source
   skeleton (rest = world joint positions, every rest rotation
   identity — the FK bankFacing uses): per frame, the distance of the
   limb's end joint (wrist / ankle — the joints fighter.js hits with)
   from the pelvis (Hips). ext = (farthest - frame 0) / limb length:
   how far the limb leaves the guard the move starts from. Read-only
   on the decoded rotations; nothing is authored. Cached on the clip.
   Call it on the bank clip (getT3Clips), not a retargeted copy: the
   retargeted copies drop the raw frames.
   ============================================================ */
const STRIKE_LIMBS = {
  armL: ['LeftArm', 'LeftForeArm', 'LeftHand'], armR: ['RightArm', 'RightForeArm', 'RightHand'],
  legL: ['LeftUpLeg', 'LeftLeg', 'LeftFoot'], legR: ['RightUpLeg', 'RightLeg', 'RightFoot'],
};
const _dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function clipStrikeProfile(bankId, clip) {
  if (!clip || !clip.userData) return null;
  if (clip.userData.strike !== undefined) return clip.userData.strike;
  const skel = _t3skelCache[bankId], raw = clip.userData.raw;
  if (!skel || !raw || !raw.rot) return (clip.userData.strike = null);
  const P = {}, par = {}, order = skel.joints.map(j => j.name);
  for (const j of skel.joints) { P[j.name] = j.rest; par[j.name] = j.parent; }
  let n = 0;
  for (const v of Object.values(raw.rot)) if (v && v.length > n) n = v.length;
  const limbs = {};
  for (const [k, ch] of Object.entries(STRIKE_LIMBS)) {
    if (!P.Hips || ch.some(j => !P[j])) continue;
    limbs[k] = { d: new Array(n), len: _dist(P[ch[0]], P[ch[1]]) + _dist(P[ch[1]], P[ch[2]]) };
  }
  for (let f = 0; f < n; f++) {
    const G = {}, X = {};
    for (const j of order) {
      const r = raw.rot[j];
      const q = r && r.length ? r[Math.min(f, r.length - 1)] : [0, 0, 0, 1];
      const p = par[j];
      if (p && G[p]) {
        G[j] = _qmul(G[p], q);
        const o = _qrot(G[p], [P[j][0] - P[p][0], P[j][1] - P[p][1], P[j][2] - P[p][2]]);
        X[j] = [X[p][0] + o[0], X[p][1] + o[1], X[p][2] + o[2]];
      } else { G[j] = q; X[j] = P[j].slice(); }
    }
    for (const [k, L] of Object.entries(limbs)) L.d[f] = _dist(X[STRIKE_LIMBS[k][2]], X.Hips);
  }
  const out = { fps: raw.fps, n, limbs: {}, dominant: null };
  let best = -Infinity;
  for (const [k, L] of Object.entries(limbs)) {
    let pf = 0;
    for (let f = 1; f < n; f++) if (L.d[f] > L.d[pf]) pf = f;
    const ext = L.len > 1e-6 ? (L.d[pf] - L.d[0]) / L.len : 0;
    out.limbs[k] = { peakF: pf, peakT: pf / raw.fps, ext, reach: L.len > 1e-6 ? L.d[pf] / L.len : 0 };
    if (ext > best) { best = ext; out.dominant = k; }
  }
  return (clip.userData.strike = out);
}

/* When a clip's hit lands, in clip seconds: { t0, t1, src }.
   'decoded' — the clip plays a T3 attack row with a decoded active
   window (hit_frames.json, 60 fps stream, moveFrame 1 = stream frame 0,
   n0madic/Tekken3Remake docs/research/code/moves.md); 'measured' — the
   frame where `limb` (else the clip's most-extending limb) is farthest
   from the pelvis (clipStrikeProfile). null when neither exists. */
export function clipHitWindow(bankId, clip, limb) {
  if (!clip || !clip.userData) return null;
  const h = clip.userData.hit;
  if (h && h[0] > 0) {
    // Stream frame active_first at 60 fps. Checked on every baked attack row of all 21 banks
    // (lane D 2026-10-24): the measured extension peak of the striking limb lies a median
    // 1-3 frames after (active_first - 1)/60, i.e. 0-2 frames from active_first/60.
    const t0 = Math.min(clip.duration, h[0] / 60);
    return { t0, t1: Math.min(clip.duration, Math.max(t0, h[1] / 60)), src: 'decoded' };
  }
  const sp = clipStrikeProfile(bankId, clip);
  const L = sp && (sp.limbs[limb] && sp.limbs[limb].ext > 0.05 ? sp.limbs[limb] : sp.limbs[sp.dominant]);
  if (!L) return null;
  return { t0: L.peakT, t1: L.peakT, src: 'measured' };
}

/** Decoded hit windows of a loaded bank: { row: [active_first, active_last, stream_frames, attack_word, throw] }. */
export function getT3HitRows(bankId) { return _t3hitRows[bankId] || null; }

/** Does this clip play a decoded THROW row (hit_frames.json throw flag: reaction 0x1xxx = throw attempt
    selecting a victim move, or attack word 0x800 = throw-system row)? false for strikes / unknown. */
export function clipIsThrow(clip) { const h = clip && clip.userData && clip.userData.hit; return !!(h && h[4]); }

/* Attack level of a decoded T3 attack word (n0madic/Tekken3Remake docs/research/code/combat.md,
   "Attack levels, postures and guards"; same bits as Fighter.canBeHitBy): posture bits 1/2/4,
   guard bits 0x08 crouching / 0x10 standing. 'h' high (hits standing only), 'm' mid (standing
   guard blocks), 's' special mid (either guard), 'l' low (crouching guard), 'u' unblockable,
   't' throw-class (0x800, no posture bits). */
export function attackLevelOfWord(w) {
  if (w == null || !Number.isFinite(+w)) return null;
  w = +w;
  const post = w & 7, guard = w & 0x18;
  if (!post) return (w & 0x800) ? 't' : null;
  if (post === 2) return 'h';
  if (guard === 0x08) return 'l';
  if (guard === 0x18) return 's';
  if (guard === 0) return 'u';
  return 'm';
}

/* Button mask (1 LP, 2 RP, 4 LK, 8 RK — T3 command bits) -> limb, for single-button masks. */
export const BUTTON_LIMB = { 1: 'armL', 2: 'armR', 4: 'legL', 8: 'legR' };

/* The baked move rows of a loaded bank that fighter.js may match a move with no row clip of its own
   against (closest real clip of the same character), as { name, row, btn, limb, limbSrc, level, t0 }
   sorted by row. btn = the buttons that start the row (hit_frames.json: decoded branch commands, else
   the movesets' t3_command); limb = BUTTON_LIMB[btn], or for rows with no known button the limb its
   own frames extend most (clipStrikeProfile, limbSrc 'measured', kept only when ext >= 0.1 limb
   lengths). Strikes (default): decoded attack rows (active window) that are NOT throw rows.
   { throws: true }: the decoded throw ATTEMPT rows (throw flag + active window). Cached per bank. */
const _poolCache = new Map(); // clips object -> { strike, throw }
export function bankAttackPool(bankId, { throws = false } = {}) {
  const clips = _t3clipCache[bankId];
  if (!clips) return [];
  if (!_poolCache.has(clips)) {
    const pools = { strike: [], throw: [] };
    for (const [name, clip] of Object.entries(clips)) {
      const h = clip.userData.hit;
      if (!name.startsWith('row:') || !h || !(h[0] > 0)) continue;
      const btn = h[5] || 0;
      let limb = BUTTON_LIMB[btn] || null, limbSrc = 'button';
      if (!limb && !btn) {
        const sp = clipStrikeProfile(bankId, clip);
        const L = sp && sp.dominant && sp.limbs[sp.dominant];
        if (L && (h[4] || L.ext >= 0.1)) { limb = sp.dominant; limbSrc = 'measured'; }
        else if (!h[4]) continue;
      }
      const w = clipHitWindow(bankId, clip, limb);
      (h[4] ? pools.throw : pools.strike).push({ name, row: +name.slice(4), btn, limb, limbSrc,
        level: h[4] ? 't' : attackLevelOfWord(h[3]), t0: w ? w.t0 : 0 });
    }
    pools.strike.sort((a, b) => a.row - b.row); pools.throw.sort((a, b) => a.row - b.row);
    _poolCache.set(clips, pools);
  }
  return _poolCache.get(clips)[throws ? 'throw' : 'strike'];
}

/* Clip time for game time g (s since the move started) under a piecewise-linear warp that puts the
   clip's hit window [t0, t1] on the move's active frames [S, S+A]: windup [0, t0] -> [0, S],
   recovery [t1, D] -> [S+A, S+A+R] (the rest of the move's total). timing = { S, A, R, t0, t1, D }. */
export function attackClipTime(timing, g) {
  const { S, A, R, t0, t1, D } = timing;
  const end = Math.max(0, D - 1e-4);
  if (g <= S) return Math.min(end, S > 1e-4 ? t0 * Math.max(0, g) / S : t0);
  if (g <= S + A) return Math.min(end, A > 1e-4 ? t0 + (t1 - t0) * (g - S) / A : t1);
  const r = R > 1e-4 ? Math.min(1, (g - S - A) / R) : 1;
  return Math.min(end, t1 + (D - t1) * r);
}

/* Canonical -> target-rig bone retargets. The T3 banks were baked against
   the WH-CANONICAL-22 rig (lab/tools/t3_motion_bake.py), whose bone-local
   rest rotations are ALL identity — verified 2026-10-20 against the baked
   GLBs (lab/game/assets/t3_*_t3real.glb): every recoverable canonical
   rest local is exactly [0,0,0,1]. Game models are Mixamo-style: no
   'Root' node, no 'Chest' node (the chest segment is Spine2 in the chain
   Hips->Spine->Spine1->Spine2->Neck, mirroring canonical
   Hips->Spine->Chest->Neck), and some bind locals are rotated ~180 deg
   from canonical (e.g. pantera Hips [0,.707,.707,0], UpLegs 180 deg X).
   Chest's delta therefore lands on Spine2; Root has no counterpart and
   its track (identity in the banks) is dropped. */
const CANON_TO_TARGET = { Chest: 'Spine2' };

/* BIND-RELATIVE RETARGET (frozen/folded-pose fix, 2026-10-20).
   Bank JSONs carry ABSOLUTE bone-local quaternions for the identity-rest
   canonical rig. Applied raw to a Mixamo bone whose bind local is
   non-identity, the clip's absolute frame replaces the bind frame and
   the body folds (FK check on pantera + king stance, frame 37: raw clip
   puts the head at hip height, pitched horizontal, feet folded up;
   converted clip stands upright at bind head height). Conversion per
   bone: out(t) = targetBindLocal * clipQuat(t) — the canonical rest is
   identity, so the clip quat IS the bind-relative delta. Tracks whose
   target bone is missing are dropped; tracks on identity-bind bones
   with no rename pass through untouched. Returns the original clip when
   nothing needed converting. */
function retargetClipToRig(clip, bind, THREE) {
  let changed = false;
  const tracks = [];
  const tmp = new THREE.Quaternion();
  for (const track of clip.tracks) {
    const dot = track.name.indexOf('.');
    const bone = dot >= 0 ? track.name.slice(0, dot) : track.name;
    // Chest -> Spine2 ONLY when the rig has no Chest of its own but does
    // have Spine2 (Mixamo). Rigs that carry a real Chest (e.g. the Vega
    // foreign-rig remap in assets.js) keep their Chest track as-is.
    const target = (bone === 'Chest' && !bind.Chest && bind.Spine2) ? CANON_TO_TARGET.Chest : bone;
    const bq = bind[target];
    if (!bq) { changed = true; continue; } // no such bone on this rig (e.g. Root)
    // Only quaternion tracks take the bind-premultiply below. Any other
    // track (e.g. the Hips.position VectorKeyframeTrack that
    // retargetT3Clips emits from root_t, stride 3) must stay exactly
    // what it is: running it through the stride-4 quaternion loop reads
    // past its value groups, emits NaNs, and pushes a malformed
    // duplicate '<bone>.quaternion' track (values.length = times*3)
    // that hangs/crashes the mixer on first evaluation.
    if (!track.name.endsWith('.quaternion')) {
      if (target === bone) { tracks.push(track); continue; }
      changed = true;
      tracks.push(new track.constructor(`${target}.${track.name.slice(dot + 1)}`, track.times, track.values));
      continue;
    }
    const identityBind = (bq.x * bq.x + bq.y * bq.y + bq.z * bq.z) < 1e-8;
    if (target === bone && identityBind) { tracks.push(track); continue; }
    changed = true;
    const values = new Float32Array(track.values.length);
    for (let i = 0; i < track.values.length; i += 4) {
      tmp.set(track.values[i], track.values[i + 1], track.values[i + 2], track.values[i + 3]);
      tmp.premultiply(bq); // out = bind * clip
      values[i] = tmp.x; values[i + 1] = tmp.y; values[i + 2] = tmp.z; values[i + 3] = tmp.w;
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${target}.quaternion`, track.times, values));
  }
  if (!changed) return clip;
  const converted = new THREE.AnimationClip(clip.name, clip.duration, tracks);
  converted.userData = clip.userData;
  return converted;
}

/**
 * Create mixer actions for T3 clips on a fighter's mixer.
 * Clips are retargeted to the mixer's rig bind pose (see above) before
 * actions are created — the cached bank clips stay canonical, each
 * fighter's actions carry rig-space tracks.
 * Returns { actionName: AnimationAction }.
 */
export function createT3Actions(mixer, t3Clips, THREE) {
  // NOT re-retargeted here (2026-10-21). Every caller — Fighter._bindT3, Fighter._moveRowAction,
  // SelectScreen — passes clips that retargetT3Clips() already converted into THIS rig's own
  // bone names and rest frame (PR #389). PR #403 added retargetClipToRig() at this point; on
  // those clips it misses every 'mixamorig:'-named track (bind keys are stripped names), drops or
  // bind-premultiplies them a second time, and fight start hung: bisect over main (pantera vs
  // diablo, tools/proof-harness/fight.mjs) — #378 reaches the fight, #403 hangs at "Entering the
  // arena", and with this call removed the fight starts. retargetClipToRig stays defined above
  // for raw identity-rest clips; nothing in the game passes those any more.
  const actions = {};
  for (const [name, clip] of Object.entries(t3Clips)) {
    // ANIMATION GATE (owner t117u): fighter actions are FIGHT context; show clips never become actions.
    if (!checkClip(name, clip, CTX.FIGHT).ok) continue;
    try {
      const action = mixer.clipAction(clip);
      const loop = clip.userData.loop;
      action.setLoop(loop ? (clip.userData.pingpong ? THREE.LoopPingPong : THREE.LoopRepeat) : THREE.LoopOnce, Infinity);
      action.clampWhenFinished = !loop;
      action.enabled = true;
      action.setEffectiveWeight(0);
      actions[name] = action;
    } catch (e) {
      console.warn(`[WH-T3] failed to create action for ${name}:`, e.message || e);
    }
  }
  return actions;
}

/**
 * The bank's T7 show clips (keys 'show:<kind>:<i>', T7_SHOW_CLIPS) as INTRO_OUTRO actions: play-once, held on the
 * last frame. Only clips the anim gate allows in INTRO_OUTRO (crossover.json show_to_fight) become actions.
 * Returns { intro: [action...], win: [action...] }.
 */
export function createT3ShowActions(mixer, t3Clips, THREE) {
  const out = {};
  for (const [name, clip] of Object.entries(t3Clips || {})) {
    if (!name.startsWith('show:') || !clip || !clip.userData || !clip.userData.showKind) continue;
    if (!checkClip(name, clip, CTX.INTRO_OUTRO).ok) continue;
    try {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.enabled = true;
      action.setEffectiveWeight(0);
      const i = Number(name.split(':')[2]) || 0;
      (out[clip.userData.showKind] = out[clip.userData.showKind] || [])[i] = action;
    } catch (e) {
      console.warn(`[WH-T3] failed to create show action for ${name}:`, e.message || e);
    }
  }
  for (const k of Object.keys(out)) out[k] = out[k].filter(Boolean);
  return out;
}

/** Source skeleton (wh-anim-skel/1) of a loaded bank, or null. */
export function getT3Skeleton(bankId) { return _t3skelCache[bankId] || null; }

/* ============================================================
   RUNTIME RETARGET (2026-10-20) — the bank clips are LOCAL rotations
   of the identity-rest rig they were baked onto (skeleton.json).
   Played raw on a fighter rig whose bones have their own rest
   orientations (Mixamo: Hips rotated under 'Character', shoulders
   rolled 90°, Biped pelvis, ...) they pitch the body flat and gyro
   the arms — the collapse seen in every fight. This rebuilds each
   clip for the fighter's own rig with the same math the offline
   baker uses (lab/tools/t3_motion_bake.py retarget):
     G(j)  = world rotation of source joint j (compose the bank's
             local quats down the SOURCE hierarchy; rest = identity)
     A(c)  = swing taking the target bone's rest direction to the
             source bone's rest direction (Hips/Head: identity,
             Hand = ForeArm, Toe = Foot), in the target's frame
     D(c)  = F G(c) F^-1 A(c)   (F = 180° yaw when the rig faces -Z)
     W(k)  = D(driver(k)) Wrest(k);   local(k) = W(parent)^-1 W(k)
   Spine bones between hips and chest take slerp(D Hips, D Chest)
   (0.5 .. 1), neck bones take D Chest — both exactly as the baker.
   Hips height follows the bank's root_t, scaled by hip height.
   No values are authored here: every rotation comes from the
   decoded T3 frames and every rest pose from the two GLBs.
   ============================================================ */

// Canonical bone for a (GLTFLoader-sanitized) bone name: Mixamo
// (with or without the mixamorig prefix), 3ds Max Biped (Iori,
// DEATHFANG) and the L_/R_ naming of the Tekken-7-style rigs (Dio).
const CANON_SET = new Set(['Hips', 'Spine', 'Spine1', 'Spine2', 'Chest', 'Neck', 'Head',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']);
const BIPED = { Pelvis: 'Hips', Spine: 'Spine', Spine1: 'Spine1', Spine2: 'Spine2', Neck: 'Neck', Head: 'Head',
  Clavicle: 'Shoulder', UpperArm: 'Arm', Forearm: 'ForeArm', Hand: 'Hand',
  Thigh: 'UpLeg', Calf: 'Leg', Foot: 'Foot', Toe0: 'ToeBase' };
const LR_STYLE = { Shoulder: 'Shoulder', Arm: 'Arm', ForeArm: 'ForeArm', Hand: 'Hand',
  UpLeg: 'UpLeg', Leg: 'Leg', Foot: 'Foot', Toe: 'ToeBase' };
// Descriptive names ('arm right elbow' -> GLTFLoader-sanitized 'arm_right_elbow'): Mariposa's Butterfly Default
// (roster/zafina/attires/butterfly-default, built from the T6-era Zafina parts). Without this map her Slot 1 default
// bound NO bank in a fight ("rig lacks core humanoid bones"; poselab "retarget failed", 2026-11-07). The joints between
// these (shoulder 3, the 'unused.NNN' twist joints, pelvis) are unmapped and follow their parent at rest local.
const DESCRIPTIVE = { root_hips: 'Hips', spine_lower: 'Spine', spine_upper: 'Spine2', head_neck_lower: 'Neck', head_neck_upper: 'Head' };
const DESCRIPTIVE_LIMB = { shoulder_1: 'Shoulder', shoulder_2: 'Arm', elbow: 'ForeArm', wrist: 'Hand',
  thigh: 'UpLeg', knee: 'Leg', ankle: 'Foot', toes: 'ToeBase' };
export function canonBoneName(name) {
  // Numbered Mixamo prefixes ('mixamorig1:Hips', sanitized 'mixamorig1Hips') are what Mixamo writes when a file
  // holds more than one character or is re-uploaded; without \d* every bone canonicalized to null and the rig
  // failed RIG_REQUIRED (no bank clips bound, fighter left on its embedded/procedural layer).
  let n = String(name).replace(/^mixamorig\d*[:_]?/i, '');
  if (CANON_SET.has(n)) return n;
  if (DESCRIPTIVE[n]) return DESCRIPTIVE[n];
  const dm = n.match(/^(?:arm|leg)_(left|right)_(shoulder_[12]|elbow|wrist|thigh|knee|ankle|toes)$/);
  if (dm) return (dm[1] === 'left' ? 'Left' : 'Right') + DESCRIPTIVE_LIMB[dm[2]];
  n = n.replace(/_\d+$/, '');                    // Sketchfab index suffix (Head_019)
  if (CANON_SET.has(n)) return n;
  let m = n.match(/^Bip0*1_(?:(L|R)_)?([A-Za-z]+\d?)$/); // Biped: Bip001_L_Thigh
  if (m && BIPED[m[2]]) {
    const part = BIPED[m[2]];
    if (!m[1]) return ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'].includes(part) ? part : null;
    return (m[1] === 'L' ? 'Left' : 'Right') + part;
  }
  m = n.match(/^(L|R)_([A-Za-z]+)$/);           // T7-style: L_ForeArm
  if (m && LR_STYLE[m[2]]) return (m[1] === 'L' ? 'Left' : 'Right') + LR_STYLE[m[2]];
  if (n === 'Hip' || n === 'Pelvis') return 'Hips';
  // Blender lowercase side-suffix rigs (Rin rin-body-v2, tools/rin/build_rin_v2.py
  // J=[root,pelvis,spine,chest,neck,head,shoulder.L,upperarm.L,forearm.L,hand.L,
  // thigh.L,shin.L,foot.L, ...R]): GLTFLoader sanitizes '.' away, so the loaded
  // names are upperarmL/handL/thighL/shinL/footL and every RIG_REQUIRED entry
  // canonicalized to null -> analyzeRig null -> retargetT3Clips null -> no bank
  // clips bound at all (stance/walkFwd/light all missing in the roster gate).
  const BLENDER_CORE = { pelvis: 'Hips', spine: 'Spine', chest: 'Chest', neck: 'Neck', head: 'Head' };
  if (BLENDER_CORE[n]) return BLENDER_CORE[n];
  const BLENDER_LIMB = { shoulder: 'Shoulder', upperarm: 'Arm', forearm: 'ForeArm', hand: 'Hand',
    thigh: 'UpLeg', shin: 'Leg', foot: 'Foot' };
  m = n.match(/^(shoulder|upperarm|forearm|hand|thigh|shin|foot)[._]?(L|R)$/);
  if (m) return (m[2] === 'L' ? 'Left' : 'Right') + BLENDER_LIMB[m[1]];
  return null;
}

const RIG_REQUIRED = ['Hips', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];

/* Rest-pose analysis of a fighter rig, in the model's own space.
   Must run before the instance's mixer first updates (rest pose).
   `profile` (RETARGET_PROFILES, keyed by model key) is the data-driven
   per-character retarget profile: it names the canonical chest anchor
   and any SECONDARY bone chains (Chatur's waist arm pair) that a bank
   clip must not be fitted against — the industry bone-mask rule
   (Unreal IK Retargeter / Unity Avatar Mask): extra chains are driven
   by their own masked layer, never counted as core divergence. */
function analyzeRig(model, THREE, profile = null) {
  model.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const bones = [];
  model.traverse((o) => { if (o.isBone) bones.push(o); });
  const by = {};
  // Loaded node names are NOT the file's names: GLTFLoader sanitizes
  // them (PropertyBinding.sanitizeNodeName strips '.', so a source bone
  // 'DEF-upper_arm.L.002' arrives as 'DEF-upper_armL002'). Index bones by
  // BOTH the loaded name and its punctuation-stripped form, and resolve
  // profile bone names through the same normalization, so a profile can
  // name bones the way the source file does.
  const normBoneName = (n) => String(n || '').replace(/[^a-zA-Z0-9_]/g, '');
  const byName = new Map();
  for (const b of bones) {
    if (!byName.has(b.name)) byName.set(b.name, b);
    const nb = normBoneName(b.name);
    if (!byName.has(nb)) byName.set(nb, b);
    const c = canonBoneName(b.name);
    if (c && !by[c]) by[c] = b;
  }
  if (RIG_REQUIRED.some(c => !by[c])) return null;
  // Anatomical sides come from the MESH, not the bone labels: the
  // instance space has the mesh facing +Z (assets.js), so the
  // character's left is +X. The auto-rig template skeleton faces -Z, and
  // when it sits in a +Z mesh its Left* bones lie on the mesh's right
  // (verified on rest renders, docs/proof/claude-2026-10-20/model-facing).
  // Such rigs are driven with sides swapped so the mesh's left arm takes
  // the source's left arm.
  model.updateMatrixWorld(true);
  const xOf = (b) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld)).x;
  const swapLR = xOf(by.LeftArm) < xOf(by.RightArm);
  if (swapLR) {
    const sw = {};
    for (const [c, b] of Object.entries(by)) {
      const m = c.match(/^(Left|Right)(.*)$/);
      sw[m ? (m[1] === 'Left' ? 'Right' : 'Left') + m[2] : c] = b;
    }
    for (const k of Object.keys(by)) delete by[k];
    Object.assign(by, sw);
  }
  const restOf = new Map(); // Object3D -> { pos, quat, mat } in model space
  const tmpS = new THREE.Vector3();
  const rest = (o) => {
    if (restOf.has(o)) return restOf.get(o);
    const mat = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion();
    mat.decompose(pos, quat, tmpS);
    const r = { pos, quat, mat };
    restOf.set(o, r);
    return r;
  };
  bones.forEach(rest);
  const isAnc = (a, b) => { for (let o = b.parent; o; o = o.parent) if (o === a) return true; return false; };
  // Chest = lowest common ancestor of the two upper arms, stepping
  // below a Biped neck (Biped clavicles hang off the neck).
  const ancL = [];
  for (let o = by.LeftArm.parent; o && o !== model; o = o.parent) ancL.push(o);
  let chest = null;
  for (let o = by.RightArm.parent; o && o !== model && !chest; o = o.parent) if (ancL.includes(o)) chest = o;
  while (chest && ['Neck', 'Head'].includes(canonBoneName(chest.name)) && chest.parent && chest.parent.isBone) chest = chest.parent;
  // Flat-hierarchy rigs (Chatur's fidelity GLB: the limb roots are
  // parented to the armature root, not to the torso — the Blender
  // deform-only export dropped their ORG parents) give an LCA that is
  // the armature node itself, not a bone. When the LCA search fails
  // that way, fall back to the rig's own canonical chest anchor (the
  // profile's chestAnchor, else Chest/Spine2/Spine1) provided it sits
  // in the hips subtree — the torso chain itself is intact on those
  // rigs, only the limb parenting is flat. Rigs with neither a bone
  // LCA nor a canonical chest in the hips subtree still bail, exactly
  // as before.
  if ((!chest || !chest.isBone) && by.Hips) {
    const anchorName = (profile && profile.chestAnchor) || null;
    const anchor = (anchorName && by[anchorName]) || by.Chest || by.Spine2 || by.Spine1;
    if (anchor && anchor.isBone && (anchor === by.Hips || isAnc(by.Hips, anchor))) chest = anchor;
  }
  if (!chest || !chest.isBone) return null;
  // Drivers. Spine chain: chest's ancestors that are not ancestors of
  // the hips (and are not the hips). Neck chain: chest -> head.
  const driver = new Map();
  for (const [c, b] of Object.entries(by)) {
    if (['Spine', 'Spine1', 'Spine2', 'Chest', 'Neck'].includes(c)) continue;
    driver.set(b, { c });
  }
  driver.set(chest, { c: 'Chest' });
  // SPLIT RIGS (2026-12-14, Ryusan's Rigify export): the limbs hang off a control chain (torso -> ORG-spine ->
  // thighs; torso -> ... -> ORG-spine003 -> shoulders) that is NOT under the bone named Hips, which sits in a
  // parallel deform chain (root -> Hips -> Spine -> ... -> Head). The leg/arm chains' common bone ancestor is that
  // rig's real pelvis, so it takes the Hips driver and the spine walk stops there. Rigs whose Hips is an ancestor of
  // both thighs (every other rig) skip this block and keep their drivers exactly as before.
  const lcaOf = (nodes) => {
    let anc = [];
    for (let o = nodes[0]; o; o = o.parent) anc.push(o);
    for (const n of nodes.slice(1)) anc = anc.filter(a => a === n || isAnc(a, n));
    return anc[0] || null;
  };
  let bodyHips = by.Hips;
  if (!isAnc(by.Hips, by.LeftUpLeg) || !isAnc(by.Hips, by.RightUpLeg)) {
    const l = lcaOf([by.LeftUpLeg, by.RightUpLeg, chest]);
    if (l && l.isBone && !driver.has(l)) { bodyHips = l; driver.set(l, { c: 'Hips' }); }
  }
  const spine = [];
  for (let o = chest.parent; o && o !== model && o.isBone; o = o.parent) {
    if (o === by.Hips || isAnc(o, by.Hips) || o === bodyHips || isAnc(o, bodyHips)) break;
    spine.unshift(o);
  }
  spine.forEach((b, i) => driver.set(b, { slerp: 0.5 + 0.5 * i / spine.length }));
  // Neck chain: the bones between chest and head take the chest rotation. On a split rig the head is not under the
  // chest: its chain runs up the parallel deform spine to Hips. That walk used to climb past Hips to the rig root and
  // overwrite the Hips driver with the chest's — on Ryusan the root then turned with every flip and carried the
  // hips (and the Hips.position track, written in the root's REST space) 3 m under the floor. It now stops at the
  // hips, never overwrites a driver, and gives the deform spine the same hips -> chest blend as the spine above.
  const headChain = [];
  for (let o = by.Head.parent; o && o !== chest && o.isBone; o = o.parent) {
    if (o === by.Hips || isAnc(o, by.Hips) || o === bodyHips || isAnc(o, bodyHips)) break;
    headChain.unshift(o);
  }
  const headUnderChest = isAnc(chest, by.Head);
  const ci = headUnderChest ? -1 : headChain.findIndex(b => canonBoneName(b.name) === 'Chest');
  headChain.forEach((b, i) => {
    if (driver.has(b) && headUnderChest) return;
    driver.set(b, i <= ci ? { slerp: 0.5 + 0.5 * (i + 1) / (ci + 1) } : { c: 'Chest' });
  });
  // Facing: the instance space has the mesh facing +Z (assets.js), the
  // same as the canonical source rigs, so no facing flip is needed here.
  const facesNegZ = false;
  // Bone rest directions (model space) for the swing alignment.
  const dir = (a, b) => (a && b) ? new THREE.Vector3().subVectors(rest(b).pos, rest(a).pos) : null;
  // Chest swing aligns the OVERALL torso (hips -> head) with the source's,
  // not the upper-chest bone alone: on a model sculpted hunched (old Doc
  // Frank, the Tripo demon) aligning Spine2->Neck straightened the chest and
  // threw the head back (torso error 11.6 deg vs 1-2 deg on Mixamo rigs).
  const dirs = { Chest: dir(by.Hips, by.Head) };
  for (const s of ['Left', 'Right']) {
    dirs[s + 'Shoulder'] = by[s + 'Shoulder'] ? dir(by[s + 'Shoulder'], by[s + 'Arm']) : null;
    dirs[s + 'Arm'] = dir(by[s + 'Arm'], by[s + 'ForeArm']);
    dirs[s + 'ForeArm'] = dir(by[s + 'ForeArm'], by[s + 'Hand']);
    dirs[s + 'UpLeg'] = dir(by[s + 'UpLeg'], by[s + 'Leg']);
    dirs[s + 'Leg'] = dir(by[s + 'Leg'], by[s + 'Foot']);
    dirs[s + 'Foot'] = by[s + 'ToeBase'] ? dir(by[s + 'Foot'], by[s + 'ToeBase']) : null;
    // A toe joint pointing behind the heel (template skeleton in a +Z mesh)
    // would swing the whole foot round; such a foot keeps its rest relation
    // to the shin instead (A(Foot) = A(Leg)).
    if (dirs[s + 'Foot'] && dirs[s + 'Foot'].z < 0) dirs[s + 'Foot'] = 'leg';
  }
  // Track names must resolve to exactly one node under the model.
  const nameCount = {};
  model.traverse((o) => { nameCount[o.name] = (nameCount[o.name] || 0) + 1; });
  // Floor contact (2026-10-21): the humanoid joints under the hips, and how
  // high the lowest of them sits at rest (the standing ankle/toe height) —
  // retargetT3Clips keeps every posed frame at or above that level.
  // The contact set is the canonical core chain itself (2026-11-06,
  // Chatur profile lane): on hierarchy-intact rigs the canonical bones
  // ARE the hips subtree, so this is the same set as the old descendant
  // filter; on flat-hierarchy rigs (limb roots parented to the armature
  // root) the descendant filter silently lost the legs and feet, which
  // made floorY the hip height and would have clamped every crouch.
  // Secondary/profile chains are NOT in `by`, so they never enter the
  // core fit metric (bone mask).
  const contact = Object.values(by);
  const floorY = Math.min(...contact.map(b => rest(b).pos.y));
  // Secondary chains (profile): resolved by bone NAME from the profile
  // data. Each chain's Arm/ForeArm/Hand bones become drivers of the
  // masked secondary layer (driver.layer = chain id, driver.aKey =
  // the chain's own swing-alignment key in `dirs`/`A`); their segment
  // splits and fingers are not drivers — the W solver's follow rule
  // carries them at rest local, exactly like the core chain's splits.
  const secondary = {};
  if (profile && Array.isArray(profile.secondaryChains)) {
    for (const chain of profile.secondaryChains) {
      if (!chain || !chain.id || !chain.bones) continue;
      const resolved = {};
      let ok = true;
      for (const role of ['Arm', 'ForeArm', 'Hand']) {
        const b = byName.get(chain.bones[role]) || byName.get(normBoneName(chain.bones[role]));
        if (!b) { ok = false; break; }
        resolved[role] = b;
      }
      if (!ok) continue;
      dirs[chain.id + 'Arm'] = dir(resolved.Arm, resolved.ForeArm);
      dirs[chain.id + 'ForeArm'] = dir(resolved.ForeArm, resolved.Hand);
      for (const role of ['Arm', 'ForeArm', 'Hand']) {
        driver.set(resolved[role], { c: chain.side + role, layer: chain.id, aKey: chain.id + role });
      }
      secondary[chain.id] = { id: chain.id, side: chain.side, bones: resolved };
    }
  }
  // Root-motion node: the hips height track goes on the lowest common ancestor of every core bone — the Hips itself
  // on a normal rig (unchanged). On a split rig (Ryusan, Tobi: arms/legs not under Hips) the Hips-only track moved
  // part of the body and left the rest at standing height mid-jump, so the track goes on the common ancestor instead
  // (a bone, or the armature node). It must lie under the model and carry no rotation track.
  // On such a rig the node is the common ancestor of the core bones AND every skin-weighted bone (Tobi's tail
  // AC_tail_A hangs off the armature node, beside Root: lifting only Root's subtree left the tail at standing height
  // in a knockdown and stretched it into a pillar). A weighted top-level chain that starts at the pelvis (within
  // 0.35 x hip height of the Hips) and holds no core bone also turns with the hips, so a tail swings with the body
  // instead of hanging at its rest angle through a flip. Rigs whose core LCA is the Hips skip all of this.
  let posNode = by.Hips;
  const core = Object.values(by);
  const coreLca = lcaOf(core);
  if (coreLca && coreLca !== by.Hips) {
    const weighted = new Set();
    model.traverse((o) => {
      if (!o.isSkinnedMesh || !o.skeleton || !o.geometry || !o.geometry.attributes.skinIndex) return;
      const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
      for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) {
        if (sw.getComponent(i, k) > 0.05) { const b = o.skeleton.bones[si.getComponent(i, k)]; if (b) weighted.add(b); }
      }
    });
    const top = lcaOf([...core, ...weighted].filter(b => isAnc(model, b)));
    if (top && top !== model && isAnc(model, top) && !driver.has(top)) posNode = top;
    const hipsRestPos = rest(by.Hips).pos;
    for (const b of weighted) {
      if (b.parent && b.parent.isBone) continue;
      if (driver.has(b) || core.some(c => c === b || isAnc(b, c))) continue;
      if (rest(b).pos.distanceTo(hipsRestPos) < 0.35 * hipsRestPos.y) driver.set(b, { c: 'Hips' });
    }
  }
  return { bones, by, chest, driver, rest, facesNegZ, swapLR, dirs, hipsY: rest(by.Hips).pos.y, contact, floorY, posNode,
    secondary, profile: profile || null,
    trackName: (b) => (nameCount[b.name] === 1 ? b.name : b.uuid), uniqueNames: bones.every(b => nameCount[b.name] === 1) };
}

/* Source-side data per bank: hierarchy order + rest directions. */
function sourceInfo(skel, THREE) {
  if (skel._info) return skel._info;
  const P = {}, par = {};
  for (const j of skel.joints) { P[j.name] = new THREE.Vector3().fromArray(j.rest); par[j.name] = j.parent; }
  const d = (a, b) => (P[a] && P[b]) ? new THREE.Vector3().subVectors(P[b], P[a]) : null;
  const dirs = { Chest: d('Hips', 'Head') }; // overall torso, see analyzeRig
  for (const s of ['Left', 'Right']) {
    dirs[s + 'Shoulder'] = d(s + 'Shoulder', s + 'Arm');
    dirs[s + 'Arm'] = d(s + 'Arm', s + 'ForeArm');
    dirs[s + 'ForeArm'] = d(s + 'ForeArm', s + 'Hand');
    dirs[s + 'UpLeg'] = d(s + 'UpLeg', s + 'Leg');
    dirs[s + 'Leg'] = d(s + 'Leg', s + 'Foot');
    const tip = P[s + 'ToeBase'] || (skel.foot_tip && skel.foot_tip[s + 'Foot'] ? new THREE.Vector3().fromArray(skel.foot_tip[s + 'Foot']) : null);
    dirs[s + 'Foot'] = tip && P[s + 'Foot'] ? new THREE.Vector3().subVectors(tip, P[s + 'Foot']) : null;
    // Foot-data sanity (2026-10-22): foot_tip is the centroid of the T3 rig's foot-part vertices
    // (tools/anim/t3_bank_skeleton.py). Across the 17 banks it sits 0.05-0.21 leg lengths from the
    // ankle — except bosconovitch, 0.52: his decoded foot part is scattered (27 verts spanning
    // 45 cm on a 0.35 m leg; the KMD seam-vertex gap in lab/README.md), so its "toe" pointed
    // ~65-90 deg sideways and Doc Frank's feet splayed out. A centroid further than 0.3 leg
    // lengths from the ankle is not a foot: such a foot keeps the fighter's own authored foot
    // relation to its shin instead (same rule as a target foot whose toe points backwards).
    if (dirs[s + 'Foot'] && P[s + 'UpLeg'] && P[s + 'Leg'] && P[s + 'Foot']) {
      const legLen = P[s + 'Leg'].distanceTo(P[s + 'UpLeg']) + P[s + 'Foot'].distanceTo(P[s + 'Leg']);
      if (legLen > 1e-6 && dirs[s + 'Foot'].length() / legLen > 0.3) dirs[s + 'Foot'] = 'leg';
    }
  }
  skel._info = { order: skel.joints.map(j => j.name), par, dirs, rootY: skel.root_rest_y, P };
  return skel._info;
}

/* Source joint positions for one frame (FK: rest offsets rotated by G). */
function sourcePosed(src, G) {
  const out = {};
  for (const j of src.order) {
    const p = src.par[j];
    if (!p || !out[p]) { out[j] = src.P[j].clone(); continue; }
    out[j] = src.P[j].clone().sub(src.P[p]).applyQuaternion(G[p]).add(out[p]);
  }
  return out;
}
/* Target bone positions for the posed world rotations W (FK on rest offsets). */
function targetPosed(rig, W, want) {
  const pos = new Map();
  const fk = (b) => {
    if (pos.has(b)) return pos.get(b);
    const r = rig.rest(b);
    const par = b.parent && b.parent.isBone ? b.parent : null;
    if (!par) { pos.set(b, r.pos.clone()); return pos.get(b); }
    const pr = rig.rest(par);
    const off = r.pos.clone().sub(pr.pos).applyQuaternion(pr.quat.clone().invert()).applyQuaternion(W.get(par));
    const v = fk(par).clone().add(off);
    pos.set(b, v);
    return v;
  };
  return want.map(fk);
}

/* ============================================================
   RETARGET PROFILES (Chatur lane, 2026-11-06) — data-driven
   per-character retarget profiles, keyed by MODEL KEY (the
   instanceKey retargetT3Clips already receives from fighter.js /
   select-screen.js; the same keying pattern as T7_STANCES /
   FIGHTER_BANK). A profile exists for rigs whose topology exceeds
   the canonical two-armed humanoid chain. The industry mechanism
   (Unreal IK Retargeter bone mapping / Unity Avatar Mask /
   Maya HIK characterization): the CORE chain (pelvis/spine/head,
   both legs, the PRIMARY arm pair) is the retarget target and the
   only thing the bank-stance fit gate measures; EXTRA chains are
   UNMAPPED for the core fit — never divergence, never an error —
   and are driven by a masked secondary layer (below).

   chatur (Rahkasa, True Ogre base): the ONLY four-armed fighter.
   Her shipped GLB (roster/rahkasa/attires/attire1/
   model-rigged-textured.glb, PR #1572) carries the full 263-bone
   deform set of her own blend: the primary pair was renamed to the
   canonical Left/Right Arm chain at export; the WAIST pair kept its
   source names (no canonical names exist for a second pair, and
   inventing names would be fabrication — #1572 deviation 2). Its
   chain per side (measured from the GLB hierarchy): upper_arm.002
   (root) -> upper_arm.003 (segment split) -> forearm.002 ->
   forearm.003 (segment split) -> hand.001 -> finger sets. The
   profile's Arm/ForeArm/Hand name the SEGMENT ROOTS; the splits
   and fingers follow at rest local via the W solver, exactly like
   the primary chain's own DEF-*.001 splits already do.
   secondaryLayer (Phase 1 fill): the waist pair rides the SAME
   bank clip as the core, sampled timeOffsetFrames later — a
   follow-through layer of REAL clip data (the clip's own arm
   motion retargeted onto the waist chain), never procedural.
   Phase 2 replaces the layer source per move from chatur.json
   layer2 blocks (donor banks, override-masked, contact-aligned);
   rows with no layer2 entry keep this fill.
   ============================================================ */
export const RETARGET_PROFILES = {
  // LEG-FRAME opt-ins (2026-12-23 roster lane): Megami (Jun TTT2 bank:
  // ankle local carries a ~90-140 deg frame constant vs 23-32 deg on
  // T7 banks; gate ankle 101/84 deg, knee-back 64 deg in stance) and
  // Ryusan (Lucky Chloe bank on the split Rigify rig; R ankle 50 deg /
  // R knee-back 72 deg in light). Measured-constant leg roll, same
  // estimator as the arm layer; every other fighter untouched.
  megami: { legFrameCorr: true, bankYawDeg: -90, bankYawBanks: ['jun'], ankleFrameCorr: true },
  'megami-attire1': { legFrameCorr: true, bankYawDeg: -90, bankYawBanks: ['jun'], ankleFrameCorr: true },
  // Dec 26 merge-clean: Attire 2 (A1 + afro) is the same Parvati rig on the
  // same Jun bank — it was missing this profile, so its legs/ankles/facing
  // retargeted uncorrected while Attire 1 was corrected.
  'megami-attire2': { legFrameCorr: true, bankYawDeg: -90, bankYawBanks: ['jun'], ankleFrameCorr: true },
  ryusan: { legFrameCorr: true },
  'okashii-gyoza': { bankYawDeg: -90, bankYawBanks: ['feng'] },
  'okashii-gyoza-attire1': { bankYawDeg: -90, bankYawBanks: ['feng'] },
  'ryusan-attire1': { legFrameCorr: true },
  chatur: {
    chestAnchor: 'Chest',
    secondaryChains: [
      { id: 'arms2L', side: 'Left', bones: { Arm: 'DEF-upper_arm.L.002', ForeArm: 'DEF-forearm.L.002', Hand: 'DEF-hand.L.001' } },
      { id: 'arms2R', side: 'Right', bones: { Arm: 'DEF-upper_arm.R.002', ForeArm: 'DEF-forearm.R.002', Hand: 'DEF-hand.R.001' } },
    ],
    secondaryLayer: { mode: 'override-masked', source: 'self', timeOffsetFrames: 4 },
  },
};
export function retargetProfileFor(modelKey) {
  return (modelKey && Object.prototype.hasOwnProperty.call(RETARGET_PROFILES, modelKey)) ? RETARGET_PROFILES[modelKey] : null;
}

/* ============================================================
   HEAD-FRAME NORMALIZATION (2026-11-06, roster head/face audit —
   owner: "some characters... have a twisted neck and head where they
   are facing 3/4 towards the cam in a odd way instead of facing their
   opponents... Yukihyo has some face stretch issues during match and
   so do many others, evaluate and fix them all").

   MEASURED ROOT CAUSE. Every driven joint except the head is
   corrected by its rest-direction swing A(c) in retargetT3Clips; the
   head's A is identity by design (the baker's "Hips/Head: identity"),
   so the head world rotation lands on the target rig exactly as the
   bank composed it. That is only safe when the bank's head track is
   clean — and almost none are. The banks were baked on each source
   character's own part rig (the 18-joint divmot bakes; the rows pack
   of EVERY bank, and the T7/TTT2 bank bakes too), whose head joint
   frame is itself rotated: the head-vs-chest rotation of the bank's
   own neutral stance, composed on the bank's own skeleton, is a
   large CONSTANT (circular mean over the stance's frames):
     jin 90.9°, heihachi 114.6°, yoshimitsu 96.5° (roll -96°),
     jun 85.9°, bryan 77.2°, eddy 74.9°, forestlaw 74.5°,
     roger 74.5°, gunjack 73.5°, julia 72.0°, raven 69.3°,
     xiaoyu 61.1°, law 60.9°, kuma 54.4°, lei 54.6°, paul 53.6°,
     anna 44.5°, armorking 45.6°, luckychloe 40.1°, nina 37.4°,
     ogre 37.5°, hwoarang 65.3°, gon 63.3° — and king 0.0°.
   King is the one clean bank (baked on the canonical rig), and
   Pantera is the roster's reference-good fighter. On the target
   rigs the constant is a twisted neck: the neck chain takes
   D.Chest, the head takes the twisted D.Head, and the skin between
   them shears — the "face stretch during match" (rows carry the
   same constant, so it shows when moves play, worst on fighters
   whose stance clip is itself an own-rig bake: jin/xiaoyu/bryan/
   gunjack/yoshimitsu neutrals, all of heihachi_on_jin).

   THE FIX (same pattern as bankFacing / standingIdle: a whole-bank
   constant measured from the bank's own data at load, nothing
   authored). The first retarget call that carries the bank's
   stance-family clips estimates the constant — the circular mean
   of G(Chest)^-1 * G(Head) over those clips' frames, composed
   exactly as the retarget composes G — and caches it on the
   skeleton. In the frame loop the head's world rotation is then
   counter-rotated by that constant in the chest frame:
     G'(Head) = [G(Chest) * offset^-1 * G(Chest)^-1] * G(Head)
   so the stance's head-vs-chest becomes identity (the king-bank
   value) while every frame's and every clip's variation around the
   constant — the real head acting — is preserved untouched. Banks
   whose measured constant is under 20° keep their data exactly
   (king 0.0°, bosconovitch 16.2°). The 't7:' stance/move skeletons
   are EXEMPT: they come through the 0xC8 TekkenMannequin path (a
   jointed rig, no part frames — T7 King's 40° head-vs-chest is
   his real side-on stance, chest angled, head on the opponent),
   and their fighters (Pantera first) are owner-approved as-is.
   ============================================================ */
const HEAD_CORR_MIN_DEG = 20;
function estimateHeadOffset(skel, t3Clips, THREE) {
  // Returns undefined when this call carries no stance-family clip
  // (defer — the bind call always carries the full action set),
  // null when the bank measures clean, else the offset Quaternion.
  if (!skel || !t3Clips) return undefined;
  const src = sourceInfo(skel, THREE);
  if (!src || !src.par || !src.order.includes('Head') || !src.order.includes('Chest')) return null;
  let sx = 0, sy = 0, sz = 0, sw = 0, samples = 0, ref = null;
  const G = {};
  // The stance clip ONLY: it is the bank's reference pose (the head
  // in a neutral guard faces the opponent, aligned with the chest —
  // the king bank measures exactly 0.0°). Pooling the other
  // stance-family clips contaminates the constant with their real
  // acting (king's crouch-hold tucks the head 54°, his block 30°;
  // pooled, king measured a phantom 24.4° and the correction then
  // MOVED Pantera's verified head — measured in the audit harness).
  for (const name of ['stance']) {
    const clip = t3Clips[name];
    const raw = clip && clip.userData && clip.userData.raw;
    if (!raw || !raw.rot || !raw.rot.Head || !raw.rot.Chest) continue;
    let n = 0;
    for (const j of src.order) if (raw.rot[j] && raw.rot[j].length > n) n = raw.rot[j].length;
    for (let f = 0; f < n; f++) {
      for (const j of src.order) {
        const q = G[j] || (G[j] = new THREE.Quaternion());
        const r = raw.rot[j];
        if (r && r.length) { const v = r[Math.min(f, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); } else q.identity();
        const p = src.par[j];
        if (p && G[p]) q.premultiply(G[p]);
      }
      const rel = G.Chest.clone().invert().multiply(G.Head);
      if (!ref) ref = rel;
      const s = (rel.x * ref.x + rel.y * ref.y + rel.z * ref.z + rel.w * ref.w) < 0 ? -1 : 1;
      sx += s * rel.x; sy += s * rel.y; sz += s * rel.z; sw += s * rel.w; samples++;
    }
  }
  if (samples < 8) return undefined;
  const len = Math.hypot(sx, sy, sz, sw);
  if (!(len > 1e-9)) return null;
  const off = new THREE.Quaternion(sx / len, sy / len, sz / len, sw / len);
  const deg = 2 * Math.acos(Math.min(1, Math.abs(off.w))) * 180 / Math.PI;
  return deg >= HEAD_CORR_MIN_DEG ? off : null;
}

/* ============================================================
   ARM-FRAME NORMALIZATION (2026-11-07, roster arm audit — owner:
   "Now gotta fix the wired candy wrapper shoulders, arms, elbows,
   and hands twists and wired stuff happening on every caharcters
   arms almost").

   MEASURED ROOT CAUSE (docs/proof/2026-11-07/arm-twist-audit/).
   Every driven joint's world delta is D(c) = F G(c) F^-1 A(c) with
   A(c) a pure SWING (setFromUnitVectors of rest directions): it
   aligns where each bone POINTS exactly — posed positions and bone
   directions transport exactly — but it cannot carry the source
   frame's ROLL, so the roll split between adjacent locals is
   scrambled: local(k) = Wrest(parent)^-1 A(parent)^-1 G-local
   A(k) Wrest(k), and the conjugating constants differ per joint.
   On the bank's own skeleton the arm chain is anatomical (elbow
   hinge error 0.0-0.5 deg in 24 of 26 banks; forearm locals are
   pure hinge swings, twist ~0). After transport onto a rig whose
   rest directions differ from the bank skeleton's, the forearm
   local carries a large CONSTANT twist error (circular spread
   0.0 deg across stance/light/heavy): jin right -154.1 deg, paul
   right +84.2, paul left +29.9, jin/heihachi left -19.9, gunjack
   +17.3/-19.8 — and the elbow hinge error grows with it (jin
   right 79.7-82.7 deg on the canonical rig vs 0-5.8 in the
   source). The hand local's twist transports exactly (A(Hand) =
   A(ForeArm) conjugates a near-axial local), so the wrist wrapper
   is the forearm's rolled frame, not a hand error. Banks baked on
   a rig matching the target (king on the canonical rig, jun /
   roger / xiaoyu arm chains) measure 0.0 everywhere and stay
   untouched; xiaoyu's 29-33 deg hinge error is IN her source data
   and transports faithfully — it is not corrected (it is not a
   transport error: her twist deltas are 0.0).

   THE FIX (same philosophy as the head fix: constants measured
   from the bank's own data, nothing authored — but per RIG as
   well as per bank, because the error lives in the A/Wrest
   conjugation, not in the bank alone). At the first retarget
   call that carries the bank's stance, the stance is built once
   uncorrected through the real frame loop (the probe — torso
   match and all), and for each arm joint the twist of the
   target local about the target bone's rest axis is compared
   frame by frame with the twist of the source local about the
   source bone's rest axis. Top-down (Shoulder, Arm, ForeArm,
   Hand) a constant roll theta about the joint's own posed bone
   axis is solved by bisection so the stance's circular-mean
   twist error becomes zero; in the frame loop the roll is
   applied to G(joint) before delta(), exactly where the head
   correction sits. A roll about a bone's own axis changes no
   joint position and no bone direction — it only moves roll
   between adjacent locals, putting the roll where the source
   put it. Per-frame variation around the constant (the acting,
   including the swing-dependent part of the Arm error during
   big moves) is preserved. Gates, from the measured clusters
   (clean banks sit at 0.0-4.7 deg, real constants at 17.3+):
   a joint is corrected only when its stance twist error is at
   least ARM_CORR_MIN_DEG (12 deg); the Shoulder's delta is
   entangled with the deliberate torso-match re-split, so it
   uses ARM_CORR_SHOULDER_MIN_DEG (25 deg). The constants are
   cached on the per-model retarget entry (they depend on the
   rig), not on the skeleton.

   't7:' SKELETONS ARE EXEMPT (2026-11-10, owner: "Arms at
   shoulders, forearms, and hands are all crushed and twisted").
   The twist measure above compares LOCAL twists, which only
   means "transport error" on a rig whose rest rotations are
   identity (the synthetic rig the 2026-11-07 tests used). Real
   fighter rigs (Blender / Tripo exports) carry bone-aligned rest
   frames with arbitrary rolls, and the measure read those rolls
   as errors: the poselab sweep measured 40-200 deg constants on
   16 of the 17 fighters that play a real T7 stance (diablo R 170,
   retsu R 177, burger L 173, sha R 135, negativo L 83 / R 85 deg;
   only pantera measured clean), applied to the stance AND every
   T7 attack — rolled arms, shoulder armour stretched to the ears,
   folded chest pieces. With the layer off every one of the 17
   matched or beat the corrected pose by eye
   (docs/proof/2026-11-10/t7-arm-roll/). T7 data needs no
   correction: the T7 mannequin and the fighters' rigs are both
   T-poses, so the world-delta transfer (D = F G F^-1 A, applied
   to each bone's own rest) carries every bone's direction and
   roll exactly, whatever the rig's rest frames — pinned by the
   rolled-rest-rig test in test/arm-frame-normalization.test.mjs
   (133 deg off before this exemption, < 1 deg after).
   ============================================================ */
const ARM_CORR_MIN_DEG = 12;
const ARM_CORR_SHOULDER_MIN_DEG = 25;
const ARM_CORR_JOINTS = ['LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'];
const ARM_CHAIN = ['Shoulder', 'Arm', 'ForeArm', 'Hand']; // top-down per side
const LEG_CORR_JOINTS = ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
const LEG_CHAIN = ['UpLeg', 'Leg', 'Foot']; // top-down per side
/* ANKLE-FRAME NORMALIZATION (2026-12-23 roster lane, profile opt-in):
   Jun's TTT2 bank ankle local (Leg^-1 * Foot) carries a large frame
   constant (stance rel mean 50 deg, per-frame 35-165 deg; T7 banks
   13-17 deg mean) so Megami's feet landed twisted 101/84 deg in
   stance. Same measured-constant pattern as the head layer: circular
   mean of the stance ankle rel per side, counter-rotated out of every
   clip in the shin frame; variation around it (the flex acting) is
   preserved. Only where the profile opts in. */
function estimateAnkleCorr(skel, stanceClip, THREE) {
  const raw = stanceClip && stanceClip.userData && stanceClip.userData.raw;
  if (!raw || !raw.rot) return undefined;
  const src = sourceInfo(skel, THREE);
  if (!src || !src.par) return null;
  const out = {};
  for (const side of ['Left', 'Right']) {
    const G = {}; let sx = 0, sy = 0, sz = 0, sw = 0, samples = 0, ref = null;
    let n = 0;
    for (const j of src.order) if (raw.rot[j] && raw.rot[j].length > n) n = raw.rot[j].length;
    for (let f = 0; f < n; f++) {
      for (const j of src.order) {
        const q = G[j] || (G[j] = new THREE.Quaternion());
        const r = raw.rot[j];
        if (r && r.length) { const v = r[Math.min(f, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); } else q.identity();
        const pp = src.par[j];
        if (pp && G[pp]) q.premultiply(G[pp]);
      }
      if (!G[side + 'Leg'] || !G[side + 'Foot']) continue;
      const rel = G[side + 'Leg'].clone().invert().multiply(G[side + 'Foot']);
      if (!ref) ref = rel;
      const sgn = (rel.x * ref.x + rel.y * ref.y + rel.z * ref.z + rel.w * ref.w) < 0 ? -1 : 1;
      sx += sgn * rel.x; sy += sgn * rel.y; sz += sgn * rel.z; sw += sgn * rel.w; samples++;
    }
    if (samples < 8) return undefined;
    const len = Math.hypot(sx, sy, sz, sw);
    if (!(len > 1e-9)) continue;
    const off = new THREE.Quaternion(sx / len, sy / len, sz / len, sw / len);
    const deg = 2 * Math.acos(Math.min(1, Math.abs(off.w))) * 180 / Math.PI;
    if (deg >= 20) out[side] = off;
  }
  return Object.keys(out).length ? out : null;
}
function estimateArmCorr(rig, skel, stanceClip, probeClip, THREE, shoulderGateDeg, chain = ARM_CHAIN, joints = ARM_CORR_JOINTS) {
  // Returns undefined when the stance data needed is not in this
  // call (defer), null when the (bank, rig) pair measures clean,
  // else { jointName: thetaRad } for the joints over their gate.
  if (!rig || !skel || !stanceClip || !probeClip) return undefined;
  const raw = stanceClip.userData && stanceClip.userData.raw;
  if (!raw || !raw.rot) return undefined;
  const src = sourceInfo(skel, THREE);
  if (!src || !src.par || !src.order.length) return null;
  // Probe tracks by canonical joint name (tracks ARE the target
  // locals the real frame loop emitted for the stance).
  const trackOf = {};
  for (const jn of joints) {
    const b = rig.by[jn];
    if (!b) continue;
    const tn = rig.trackName(b) + '.quaternion';
    const tr = probeClip.tracks.find(t => t.name === tn);
    if (tr) trackOf[jn] = tr.values;
  }
  // Source per-frame world rotations, composed exactly as the
  // frame loop composes G.
  let n = 0;
  for (const j of src.order) if (raw.rot[j] && raw.rot[j].length > n) n = raw.rot[j].length;
  for (const jn of joints) if (trackOf[jn]) n = Math.min(n, trackOf[jn].length / 4);
  if (n < 8) return undefined;
  const G = {};
  const srcLocal = {}; // joint -> [Quaternion per frame]
  for (const jn of joints) srcLocal[jn] = new Array(n);
  for (let f = 0; f < n; f++) {
    for (const j of src.order) {
      const q = G[j] || (G[j] = new THREE.Quaternion());
      const r = raw.rot[j];
      if (r && r.length) { const v = r[Math.min(f, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); } else q.identity();
      const p = src.par[j];
      if (p && G[p]) q.premultiply(G[p]);
    }
    for (const jn of joints) {
      if (!G[jn]) continue;
      const p = src.par[jn];
      srcLocal[jn][f] = (p && G[p]) ? G[p].clone().invert().multiply(G[jn]) : G[jn].clone();
    }
  }
  const twist = (q, ax) => {
    let a = 2 * Math.atan2(q.x * ax.x + q.y * ax.y + q.z * ax.z, q.w);
    if (a > Math.PI) a -= 2 * Math.PI;
    if (a < -Math.PI) a += 2 * Math.PI;
    return a;
  };
  const circMean = (angs) => {
    let x = 0, y = 0;
    for (const a of angs) { x += Math.cos(a); y += Math.sin(a); }
    return Math.atan2(y, x);
  };
  const out = {};
  const theta = {}; // solved (gated) thetas, radians, per joint name
  for (const side of ['Left', 'Right']) {
    for (const role of chain) {
      const jn = side + role;
      theta[jn] = 0;
      const vals = trackOf[jn], bone = rig.by[jn];
      if (!vals || !bone || !srcLocal[jn][0]) continue;
      // Axes: source bone axis (rest dir to the child; the Hand's
      // axis is the ForeArm->Hand segment, as in the census), the
      // target bone axis in the parent frame, and in its own frame.
      const srcDir = src.dirs[role === 'Hand' ? side + 'ForeArm' : jn];
      if (!srcDir || srcDir === 'leg' || !srcDir.lengthSq) continue;
      const axS = srcDir.clone().normalize();
      const childJn = (role === 'Hand' || role === 'Foot') ? null : side + chain[chain.indexOf(role) + 1];
      const segA = role === 'Hand' ? rig.by[side + 'ForeArm'] : bone;
      const segB = role === 'Hand' ? bone : role === 'Foot' ? rig.by[side + 'ToeBase'] : rig.by[childJn];
      if (!segA || !segB) continue;
      const dirT = rig.rest(segB).pos.clone().sub(rig.rest(segA).pos);
      if (dirT.lengthSq() < 1e-12) continue;
      dirT.normalize();
      const parBone = bone.parent && bone.parent.isBone ? bone.parent : null;
      const axT = parBone ? dirT.clone().applyQuaternion(rig.rest(parBone).quat.clone().invert()) : dirT.clone();
      const ownAxT = dirT.clone().applyQuaternion(rig.rest(bone).quat.clone().invert());
      // REST-FRAME INDEPENDENCE (2026-11-10): the twist is read from the motion RELATIVE TO this bone's rest local
      // (posed local x rest local^-1), not from the posed local itself. On the identity-rest rigs this file was tuned
      // on the two are the same number; on real exported rigs the rest local carries the bone's roll, and reading the
      // posed local took that roll for a transport error (constants of 40-200 deg; arms rolled in every clip).
      const restLocInv = (parBone ? rig.rest(parBone).quat.clone().invert().multiply(rig.rest(bone).quat)
        : rig.rest(bone).quat.clone()).invert();
      // Parent correction factor: applies only when the chain
      // parent is this bone's actual parent in the rig.
      const parJn = (role === 'Shoulder' || role === 'UpLeg') ? null : side + chain[chain.indexOf(role) - 1];
      const parTheta = (parJn && rig.by[parJn] && bone.parent === rig.by[parJn]) ? (theta[parJn] || 0) : 0;
      let parOwnAx = null;
      if (parTheta && parJn) {
        const pb = rig.by[parJn];
        const pChild = rig.by[side + role];
        const pDir = rig.rest(pChild).pos.clone().sub(rig.rest(pb).pos).normalize();
        parOwnAx = pDir.applyQuaternion(rig.rest(pb).quat.clone().invert());
      }
      const qPar = parOwnAx ? new THREE.Quaternion().setFromAxisAngle(parOwnAx, -parTheta) : null;
      // Per-frame probe locals, posed own-axis directions, and the
      // source twists; err(th) = circular mean of the corrected
      // twist error over the stance.
      const Lp = [], dHat = [], ts = [];
      for (let f = 0; f < n; f++) {
        const q = new THREE.Quaternion(vals[f * 4], vals[f * 4 + 1], vals[f * 4 + 2], vals[f * 4 + 3]);
        Lp.push(q);
        dHat.push(ownAxT.clone().applyQuaternion(q));
        ts.push(twist(srcLocal[jn][f], axS));
      }
      const errAt = (th) => {
        const angs = new Array(n);
        const qo = new THREE.Quaternion(), lc = new THREE.Quaternion();
        for (let f = 0; f < n; f++) {
          lc.copy(Lp[f]);
          if (th) { qo.setFromAxisAngle(dHat[f], th); lc.premultiply(qo); }
          if (qPar) lc.premultiply(qPar);
          lc.multiply(restLocInv); // the motion from rest, in the parent frame (see REST-FRAME INDEPENDENCE above)
          let d = twist(lc, axT) - ts[f];
          if (d > Math.PI) d -= 2 * Math.PI;
          if (d < -Math.PI) d += 2 * Math.PI;
          angs[f] = d;
        }
        return circMean(angs);
      };
      const base = errAt(0);
      // Shoulder gate: the raised shoulder gate exists because an
      // uncorrected shoulder twist entangles with the torso-match
      // split on the bank's own frame. When a spine-pitch
      // correction is active for this (bank, rig) pair, the torso
      // frame has been deliberately re-pitched by this engine, so
      // the shoulder's residual is dominated by that reframing —
      // the caller passes the standard gate for that case.
      const gate = (role === 'Shoulder' ? (shoulderGateDeg || ARM_CORR_SHOULDER_MIN_DEG) : ARM_CORR_MIN_DEG) * Math.PI / 180;
      if (Math.abs(base) < gate) continue;
      // Bisect around th0 = -base (the twist shift tracks theta
      // ~1:1 near the solution).
      let lo = -base - 0.6, hi = -base + 0.6, th = -base;
      const elo = errAt(lo), ehi = errAt(hi);
      if (Math.abs(errAt(th)) > 0.01 && elo * ehi < 0) {
        for (let it = 0; it < 24; it++) {
          const mid = (lo + hi) / 2, em = errAt(mid);
          if (Math.abs(em) < 0.002) { th = mid; break; }
          if ((em > 0) === (elo > 0)) lo = mid; else hi = mid;
          th = mid;
        }
      }
      if (th) { theta[jn] = th; out[jn] = th; }
    }
  }
  return Object.keys(out).length ? out : null;
}

/* ============================================================
   SPINE-PITCH NORMALIZATION (2026-11-07, full-model audit —
   owner on Demonio's stance pair: "He's still broken").

   MEASURED ROOT CAUSE. The retarget transports bone directions
   through rest-frame swings, so a target rig whose REST spine
   chain carries a forward pitch keeps that pitch in every posed
   frame. Demonio-a1's bind locals carry an S-curve (Hips local
   pitch +14.5 deg, Neck +23.3 deg, measured from the GLB): jin's
   stance Hips->Head line pitch is -7.6 deg on his own skeleton
   (slight back-lean) but +9.3 deg posed on Demonio-a1 — a
   hunched guard, head down in the mane, claws bunched at the
   chest. Sam-ur-a1, the owner's control ("close to perfect"),
   has a dead-straight bind (0.0 deg) and lands at -0.8 deg.

   THE FIX (same measured-constant pattern as the head/arm
   fixes; nothing authored). At the first retarget call that
   carries the bank's stance, the stance is probed through the
   real frame loop (arm constants applied, spine uncorrected):
   the target's posed Hips->Head line pitch is measured by FK
   from the probe's own tracks, the bank's by FK on its own
   skeleton (sourcePosed). The gate engages ONLY on a
   forward-hunched result (> SPINE_CORR_GATE_DEG): matching the
   bank exactly is not the goal — Sam's -0.8 deg against
   gunjack's -13.5 deg is owner-approved and stays untouched.
   When engaged, one scalar counter-pitch theta is bisected
   through the real loop so the target pitch becomes the gate;
   in the frame loop theta is spread evenly over the source
   spine joints (Spine, Spine1, Spine2, Chest, Neck) as
   world-frame rotations about the bank's left axis, applied
   while G composes so children inherit. The arm constants are
   estimated AFTER the spine constant, from a probe built with
   the correction applied, so they are tuned in the frame the
   clips will play in; and while a spine correction is active
   the Shoulder arm gate uses the standard 12 deg (the raised
   25 deg shoulder gate guards the torso-match split on the
   bank's own frame — once this layer re-pitches the torso,
   the shoulder residual is dominated by the reframing, not
   the split). Acting variation around the constant is
   preserved. 't7:' skeletons are EXEMPT (head-fix precedent:
   their stance pitches are authored acting, e.g. T7 King's
   side-on guard).
   ============================================================ */
const SPINE_CORR_GATE_DEG = 5;
const SPINE_CORR_JOINTS = ['Spine', 'Spine1', 'Spine2', 'Chest', 'Neck'];
function _spineFwd(dirs, facesNegZ, THREE) {
  const acc = new THREE.Vector3();
  let n = 0;
  for (const s of ['Left', 'Right']) {
    const d = dirs && dirs[s + 'Foot'];
    if (d && d !== 'leg' && d.lengthSq && d.lengthSq() > 1e-10) { acc.add(d); n++; }
  }
  if (n) { acc.y = 0; if (acc.lengthSq() > 1e-10) return acc.normalize(); }
  return new THREE.Vector3(0, 0, facesNegZ ? -1 : 1);
}
/* Forward from a joint-position map's own geometry (toes, else
   knee bulge) — always in the same frame as the positions, unlike
   the dirs fallback, whose foot_tip can be rejected ('leg') or
   whose sign flips on turned banks. */
function _spineFwdFromPts(P, THREE) {
  const acc = new THREE.Vector3();
  let n = 0;
  for (const s of ['Left', 'Right']) {
    const f = P[s + 'Foot'], t = P[s + 'ToeBase'];
    if (f && t) { const d = new THREE.Vector3().subVectors(t, f); d.y = 0; if (d.lengthSq() > 1e-10) { acc.add(d.normalize()); n++; } }
  }
  if (n) return acc.normalize();
  for (const s of ['Left', 'Right']) {
    const h = P[s + 'UpLeg'], k = P[s + 'Leg'], a = P[s + 'Foot'];
    if (h && k && a) { const mid = new THREE.Vector3().addVectors(h, a).multiplyScalar(0.5); const d = new THREE.Vector3().subVectors(k, mid); d.y = 0; if (d.lengthSq() > 1e-10) { acc.add(d.normalize()); n++; } }
  }
  return n ? acc.normalize() : null;
}
function _linePitchDeg(hipsPos, headPos, fwd, THREE) {
  const line = new THREE.Vector3().subVectors(headPos, hipsPos);
  return Math.atan2(line.dot(fwd), line.y) * 180 / Math.PI;
}
/* Target posed Hips->Head line pitch from a built clip's tracks:
   FK down the Head ancestor chain on rig rest offsets. */
function _targetLinePitch(rig, clip, THREE) {
  const head = rig.by.Head, hips = rig.by.Hips;
  if (!head || !hips || !clip) return null;
  const chain = [];
  let b = head;
  while (b && b.isBone) { chain.unshift(b); if (b === hips) break; b = b.parent; }
  if (chain[0] !== hips || chain.length < 2) return null;
  const tracks = {};
  let nF = 0;
  for (const bn of chain) {
    const tr = clip.tracks.find(t => t.name === rig.trackName(bn) + '.quaternion');
    if (tr) { tracks[bn.uuid] = tr.values; nF = Math.max(nF, Math.floor(tr.values.length / 4)); }
  }
  if (nF < 8) return null;
  const locPos = {}, locQuat = {};
  for (let i = 1; i < chain.length; i++) {
    const rb = rig.rest(chain[i]), rp = rig.rest(chain[i - 1]);
    locPos[chain[i].uuid] = rb.pos.clone().sub(rp.pos).applyQuaternion(rp.quat.clone().invert());
    locQuat[chain[i].uuid] = rp.quat.clone().invert().multiply(rb.quat);
  }
  const Pt = {};
  for (const s of ['Left', 'Right']) for (const r of ['Foot', 'ToeBase', 'UpLeg', 'Leg']) {
    const bn = rig.by[s + r]; if (bn) Pt[s + r] = rig.rest(bn).pos;
  }
  const fwd = _spineFwdFromPts(Pt, THREE) || _spineFwd(rig.dirs, rig.facesNegZ, THREE);
  const steps = Math.min(24, nF);
  const Wq = {}, Wp = {};
  let sum = 0, cnt = 0;
  for (let s = 0; s < steps; s++) {
    const f = Math.floor(s * nF / steps);
    for (let i = 0; i < chain.length; i++) {
      const bn = chain[i], vals = tracks[bn.uuid];
      const q = vals ? new THREE.Quaternion(vals[f * 4], vals[f * 4 + 1], vals[f * 4 + 2], vals[f * 4 + 3]) : locQuat[bn.uuid];
      if (i === 0) { Wq[bn.uuid] = q; Wp[bn.uuid] = rig.rest(bn).pos.clone(); }
      else {
        const par = chain[i - 1];
        Wq[bn.uuid] = Wq[par.uuid].clone().multiply(q);
        Wp[bn.uuid] = Wp[par.uuid].clone().add(locPos[bn.uuid].clone().applyQuaternion(Wq[par.uuid]));
      }
    }
    sum += _linePitchDeg(Wp[hips.uuid], Wp[head.uuid], fwd, THREE); cnt++;
  }
  return cnt ? sum / cnt : null;
}
function estimateSpineCorr(rig, skel, stanceClip, buildProbe, THREE) {
  // Returns undefined when the stance data needed is not in this
  // call (defer), null when the (bank, rig) pair measures clean
  // (target stance pitch at or under the gate), else the total
  // counter-pitch theta in radians.
  if (!rig || !skel || !stanceClip || !buildProbe) return undefined;
  const raw = stanceClip.userData && stanceClip.userData.raw;
  if (!raw || !raw.rot) return undefined;
  const probe0 = buildProbe(0);
  if (!probe0) return undefined;
  const tgt0 = _targetLinePitch(rig, probe0, THREE);
  if (tgt0 === null) return null;
  if (tgt0 <= SPINE_CORR_GATE_DEG) return null;
  // The desired pitch is the GATE itself, not the bank's pitch:
  // in retarget space the transport is already near-exact (the
  // bank's 18-joint composition measures within ~0.2 deg of the
  // target), so the defect is purely the target rig's own bind
  // pitch pushing the RESULT past what reads as a guard. Drive
  // the result to the gate and no further — acting preserved,
  // upright fighters untouched.
  const desired = SPINE_CORR_GATE_DEG;
  const pitchAt = (th) => { const c = buildProbe(th); return c ? _targetLinePitch(rig, c, THREE) : null; };
  let lo = -1.2, hi = 1.2;
  const plo = pitchAt(lo), phi = pitchAt(hi);
  if (plo === null || phi === null) return null;
  if ((plo - desired) * (phi - desired) > 0) return null;
  let th = 0;
  for (let it = 0; it < 20; it++) {
    th = (lo + hi) / 2;
    const pm = pitchAt(th);
    if (pm === null) return null;
    if (Math.abs(pm - desired) < 0.25) break;
    if ((pm - desired) * (plo - desired) > 0) lo = th; else hi = th;
  }
  return th || null;
}

const _retargetCache = new WeakMap(); // model instance -> Map(bankId -> { rig, out: { action: clip } })
// QA switch for A/B renders (game/poselab.html): globalThis.__WH_RETARGET_LAYERS = { head: false, spine: false,
// arm: false } turns that correction layer off. Unset (the game) = every layer on, exactly as before.
const _layerOn = (k) => { const L = globalThis.__WH_RETARGET_LAYERS; return !L || L[k] !== false; };

/**
 * Retarget a bank's clips onto one fighter model. The FIRST call for a
 * key must happen right after createInstance, before the mixer first
 * updates: it captures the rig's rest pose. Returns
 * { actionName: THREE.AnimationClip } with tracks bound to the model's
 * own bones, or null when the rig lacks the core humanoid bones (the
 * fighter then keeps its embedded/procedural layer).
 * The captured rig is cached per model instance (WeakMap): later calls
 * reuse that rest pose, so move rows ('row:<n>', skipped unless named in
 * `only`) can be retargeted lazily mid-fight. `instanceKey` only names
 * the clips.
 */
/* Source knee hinge axes of a T3 bank (2026-12-18), in the bank's rest frame: the principal rotation axis of the
   knee's local rotation (UpLeg^-1 * Leg, composed down the source hierarchy) over every frame of the bank's action
   clips, weighted by angle, signed toward the body's left (+X; source rigs face +Z). Returned only where the knee is
   a clean hinge (>= 40 bent frames, axis fit >= 0.95); cached on the skeleton. <Side>Ankle: the same for the ankle
   (Leg^-1 * Foot), fit >= 0.7. Tool: tools/anim/probes/t3_hinge_axes.mjs. */
function sourceKneeHinges(skel, t3Clips, THREE) {
  if (skel._kneeHinge !== undefined) return skel._kneeHinge;
  const par = {}; for (const j of skel.joints) par[j.name] = j.parent;
  const G = (raw, name, f) => {
    const chain = []; for (let c = name; c; c = par[c]) chain.unshift(c);
    const g = new THREE.Quaternion();
    for (const k of chain) { const a = raw.rot[k]; if (!a || !a.length) continue; const v = a[Math.min(f, a.length - 1)]; g.multiply(new THREE.Quaternion(v[0], v[1], v[2], v[3])); }
    return g;
  };
  const axis = (pj, cj, minFit) => {
    if (!par[cj] || par[cj] !== pj) return null;
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], S = [];
    for (const [nm, clip] of Object.entries(t3Clips || {})) {
      const raw = clip && clip.userData && clip.userData.raw;
      if (!raw || !raw.rot || nm.startsWith('row:')) continue;
      let n = 0; for (const v of Object.values(raw.rot)) if (v && v.length > n) n = v.length;
      for (let f = 0; f < n; f += 2) {
        const R = G(raw, pj, f).invert().multiply(G(raw, cj, f));
        if (R.w < 0) { R.x = -R.x; R.y = -R.y; R.z = -R.z; R.w = -R.w; }
        const th = 2 * Math.acos(Math.min(1, R.w)); if (th < 0.17) continue;
        const sn = Math.sin(th / 2), a = [R.x / sn, R.y / sn, R.z / sn];
        for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) M[i][k] += th * a[i] * a[k];
        S.push([a, th]);
      }
    }
    if (S.length < 40) return null;
    let v = [1, 0, 0];
    for (let it = 0; it < 60; it++) { const nv = [0, 1, 2].map((i) => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]); const l = Math.hypot(...nv) || 1; v = nv.map((x) => x / l); }
    let tw = 0, tc = 0; for (const [a, w] of S) { tw += w; tc += w * Math.abs(a[0] * v[0] + a[1] * v[1] + a[2] * v[2]); }
    if (tc / tw < minFit) return null;
    if (v[0] < 0) v = v.map((x) => -x);
    return new THREE.Vector3(...v);
  };
  const out = {};
  for (const s of ['Left', 'Right']) {
    const k = axis(s + 'UpLeg', s + 'Leg', 0.95); if (k) out[s] = k;
    // ankle: a looser hinge (inversion rides along), used only to carry its flex axis onto the knee's
    const a = k && axis(s + 'Leg', s + 'Foot', 0.7);
    // Orient the ankle axis into the knee axis's hemisphere: axis()
    // forces x>=0 per joint independently, so a bank whose ankle
    // hinge naturally points -x beside a +x knee hinge measured
    // 180-offset deg of ankle twist after the A(Foot) roll
    // (kai/star R 111-131 deg, 2026-12-22 A/B). The hinge LINE is
    // the same; only its direction sign was untargeted.
    if (a && a.dot(k) < 0) a.negate();
    if (a) out[s + 'Ankle'] = a;
  }
  skel._kneeHinge = (out.Left || out.Right) ? out : null;
  return skel._kneeHinge;
}

export function retargetT3Clips(t3Clips, bankId, model, THREE, instanceKey = null, only = null, opts = null) {
  const skel = _t3skelCache[bankId];
  if (!t3Clips || !skel) return null;
  // T7 DATA (2026-11-10): the 't7:' stance/move skeletons AND every bank baked by the T7 mannequin path (raven,
  // luckychloe, the t7_* generic banks: their skeleton.json names tools/anim/t7_c8_stance_bake.py) are exempt from the
  // Tekken 3 head-frame, spine-pitch and arm-frame normalizations, for the reasons in those blocks: a jointed rig with
  // no part frames, whose head-vs-chest and arm twists are the character's real acting, transferred exactly.
  const t7data = String(bankId).startsWith('t7:') || skel.tool === 'tools/anim/t7_c8_stance_bake.py';
  let perModel = _retargetCache.get(model);
  if (!perModel) { perModel = new Map(); _retargetCache.set(model, perModel); }
  const cached = perModel.get(bankId);
  if (cached === null) return null;
  const names = only || Object.keys(t3Clips).filter(n => !n.startsWith('row:')); // rows retarget on demand
  // PHASE 2 donor layer (opts.layer): the profile's secondary chains
  // are driven by a DIFFERENT bank's clip (the moveset entry's layer2
  // block — chatur.json), override-masked to those chains, sampled at
  // the layer's own frame (base frame + offsetFrames, in 30 fps clip
  // frames; the caller converts the data's 60 fps logic frames). The
  // composite is stored under opts.cacheAs so it can never replace
  // the plain clip of the same name in the cache. Layered calls name
  // exactly one base action in `only`.
  const layer = (opts && opts.layer && only && only.length === 1) ? opts.layer : null;
  const layerClip = layer ? (layer.clips && layer.clips[layer.clipName]) : null;
  const layerRaw = layerClip && layerClip.userData && layerClip.userData.raw;
  const layerSkel = layer ? _t3skelCache[layer.bankId] : null;
  const layerActive = !!(layerRaw && layerSkel);
  const srcL = layerActive ? sourceInfo(layerSkel, THREE) : null;
  let layerN = 0;
  if (layerRaw) for (const v of Object.values(layerRaw.rot)) if (v && v.length > layerN) layerN = v.length;
  const storeKey = (a) => (layerActive && opts.cacheAs) ? opts.cacheAs : a;
  if (cached && names.every(n => cached.out[storeKey(n)] || !t3Clips[n])) {
    const o = {}; for (const n of names) if (cached.out[storeKey(n)]) o[storeKey(n)] = cached.out[storeKey(n)];
    return o;
  }
  const profile = retargetProfileFor(instanceKey);
  // HEAD-FRAME NORMALIZATION: estimate this bank's constant head
  // offset once (from the stance-family clips of the first full
  // call) and cache it on the skeleton; 't7:' skeletons are exempt
  // (see the block above estimateHeadOffset).
  if (skel._headCorr === undefined && !t7data) {
    const est = estimateHeadOffset(skel, t3Clips, THREE);
    if (est !== undefined) {
      skel._headCorr = est;
      if (est) console.log(`[WH-T3] bank '${bankId}': head-frame constant ${(2 * Math.acos(Math.min(1, Math.abs(est.w))) * 180 / Math.PI).toFixed(1)}° measured in its stance — normalized out of every clip (head/face audit 2026-11-06)`);
    }
  }
  const headCorrInv = (skel._headCorr && _layerOn('head')) ? skel._headCorr.clone().invert() : null;
  let ankleCorr = null;
  if (profile && profile.ankleFrameCorr && _layerOn('ankle') && t3Clips.stance) {
    if (skel._ankleCorr === undefined) skel._ankleCorr = estimateAnkleCorr(skel, t3Clips.stance, THREE);
    ankleCorr = skel._ankleCorr || null;
  }
  const rig = (cached && cached.rig) || analyzeRig(model, THREE, profile);
  if (!rig) { perModel.set(bankId, null); return null; }
  const src = sourceInfo(skel, THREE);
  const F = new THREE.Quaternion();
  if (rig.facesNegZ) F.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  // BANK-YAW (2026-12-23 roster lane, profile opt-in): Jun's TTT2 bank
  // was baked in the Tekken fight frame (forward +X) instead of the
  // canonical +Z every other bank declares — FK of its stance/rows
  // puts head/feet/hands along +X with the stagger on X, and rotating
  // the FK by Ry(-90) centers the feet under the hips facing +Z.
  // F carries that yaw through D/A/hinge-roll exactly as the -Z flip.
  if (profile && profile.bankYawDeg && (!profile.bankYawBanks || profile.bankYawBanks.includes(bankId))) F.setFromAxisAngle(new THREE.Vector3(0, 1, 0), profile.bankYawDeg * Math.PI / 180);
  const Finv = F.clone().invert();
  // A(c): target rest dir -> source rest dir (source dir brought into the target frame by F).
  const A = {};
  for (const c of Object.keys(src.dirs)) {
    const ds = src.dirs[c], dt = rig.dirs[c];
    A[c] = new THREE.Quaternion();
    if (ds && dt && ds !== 'leg' && dt !== 'leg' && ds.lengthSq() > 1e-10 && dt.lengthSq() > 1e-10) {
      A[c].setFromUnitVectors(dt.clone().normalize(), ds.clone().applyQuaternion(F).normalize());
    }
  }
  // KNEE HINGE ROLL (2026-12-18, owner 2026-12-14: "Her shins and ankles and feet are turned and twisted the wrong
  // way"). A(c) is a pure swing, so it matches the leg's DIRECTION but not which way the knee faces. A T3 bank's
  // knees bend about their own hinge axis (measured from the bank's clips: a pure hinge, fit 1.00), and in many banks
  // that axis is turned 20-40 deg from the body's left (eddy: left knee 41 deg, right 24 deg). Copied with a swing
  // only, the target knee then bends about the SOURCE's axis while its mesh hinges about its own: the shin twists
  // and the foot turns. Fix: roll A(UpLeg) and A(Leg) about the source bone direction so the target's own knee hinge
  // (the body's left at rest) lands on the source hinge. The knee then faces where the source knee faces and bends
  // in its own plane. T3 banks only (identity-rest rigs); T7-data banks keep their exact transfer.
  let ankleQ = null, legRoll = null, ankleAxis = null;
  // 2026-12-22 roster rig lane: the hinge roll also runs on T7-data
  // banks. Exempting them left Diablo (t7_heihachi own slots + T7
  // stance) with shin twist -38 deg and knee-back 64 deg in stance
  // while the same rig on t7_bryan (Retsu) measured clean legs: the
  // source hinge axis, not the mesh, was untargeted. The roll is
  // measured from the bank's own clips (sourceKneeHinges) and is
  // ~0 where the axis already lands on the body's left (Pantera /
  // king + t7_king measured clean, ankle <=19.4 deg, shin <=3.4 deg
  // at 60 Hz), so approved throws keep their exact transfer.
  if (_layerOn('kneeHinge')) {
    const hinge = sourceKneeHinges(skel, t3Clips, THREE);
    for (const s of ['Left', 'Right']) {
      if (!hinge || !hinge[s]) continue;
      // ANKLE ROLL ON by default (2026-12-22 A/B at 60 Hz): roll
      // A(Foot) so the target foot's left lands on the bank's KNEE
      // hinge axis (the target rig's ankle hinge is knee-parallel).
      // Rolling onto the bank's own ankle axis instead regressed
      // skull/sakura clean -> 52/60 deg and left kai/star R at
      // 68/69 deg; the knee-axis roll kept pantera/skull/sakura
      // clean, fixed bannon R, and cut kai R 63 -> 54, star R
      // 52 -> 57 with L unchanged (residual = source ankle flex
      // rotating the knee axis about its own ankle axis).
      // Opt out with __WH_RETARGET_LAYERS.ankleRoll = false.
      // The ankle hinge REMAP (ankleQ below) stays opt-in: paired
      // with the roll it regressed kai/star R back to 64 deg.
      if (!(globalThis.__WH_RETARGET_LAYERS && globalThis.__WH_RETARGET_LAYERS.ankleRoll === false))
        (ankleAxis = ankleAxis || {})[s] = hinge[s];
      if (hinge[s + 'Ankle'] && globalThis.__WH_RETARGET_LAYERS && globalThis.__WH_RETARGET_LAYERS.ankleHinge === true)
        (ankleQ = ankleQ || {})[s] = new THREE.Quaternion().setFromUnitVectors(hinge[s + 'Ankle'], hinge[s]);
    }
    const leftT = new THREE.Vector3(1, 0, 0).applyQuaternion(F);
    for (const s of ['Left', 'Right']) {
      const h = hinge && hinge[s];
      const ds = src.dirs[s + 'UpLeg'], dl = src.dirs[s + 'Leg'];
      if (!h || !ds || !dl || ds === 'leg') continue;
      const hS = h.clone().applyQuaternion(F);
      for (const c of [s + 'UpLeg', s + 'Leg']) {
        const d = src.dirs[c].clone().applyQuaternion(F).normalize();
        const a = leftT.clone().applyQuaternion(A[c]); a.sub(d.clone().multiplyScalar(a.dot(d)));
        const b = hS.clone().sub(d.clone().multiplyScalar(hS.dot(d)));
        if (a.lengthSq() < 1e-6 || b.lengthSq() < 1e-6) continue;
        a.normalize(); b.normalize();
        const ang = Math.atan2(a.clone().cross(b).dot(d), a.dot(b));
        const roll = new THREE.Quaternion().setFromAxisAngle(d, ang);
        A[c].premultiply(roll);
        if (c === s + 'Leg') (legRoll = legRoll || {})[s] = roll; // the foot rides the shin's roll (below)
      }
    }
  }
  for (const s of ['Left', 'Right']) {
    if (rig.dirs[s + 'Foot'] === 'leg' || src.dirs[s + 'Foot'] === 'leg') A[s + 'Foot'] = A[s + 'Leg'];
    // a swing-aligned foot takes its shin's knee roll, then swings back onto the source foot direction: it keeps
    // pointing where the source foot points, and only its roll about that direction follows the shin
    else if (legRoll && legRoll[s] && A[s + 'Foot'] && src.dirs[s + 'Foot'] && src.dirs[s + 'Foot'].lengthSq) {
      const v = src.dirs[s + 'Foot'].clone().applyQuaternion(F).normalize();
      const w = v.clone().applyQuaternion(legRoll[s]);
      A[s + 'Foot'].premultiply(legRoll[s]).premultiply(new THREE.Quaternion().setFromUnitVectors(w, v));
    }
    // ANKLE HINGE ROLL (2026-12-22): A(Foot) is a swing onto the toe
    // direction; its roll about that direction was unconstrained, so
    // the target foot's left (its ankle hinge at rest) landed wherever
    // the swing left it and the ankle measured twisted (46 fighters
    // in the 2026-12-21 roster gate; Rin light L 52.6 deg at 60 Hz on
    // the jin bank). Roll A(Foot) about the source toe direction so
    // the target left lands on the bank's knee hinge axis, the same
    // construction as the knee roll above. Toe direction is
    // unchanged; only the foot's roll follows the hinge.
    if (ankleAxis && ankleAxis[s] && A[s + 'Foot'] && src.dirs[s + 'Foot'] && src.dirs[s + 'Foot'].lengthSq
        && rig.dirs[s + 'Foot'] !== 'leg' && src.dirs[s + 'Foot'] !== 'leg') {
      const d = src.dirs[s + 'Foot'].clone().applyQuaternion(F).normalize();
      const leftT = new THREE.Vector3(1, 0, 0).applyQuaternion(F);
      const a = leftT.clone().applyQuaternion(A[s + 'Foot']); a.sub(d.clone().multiplyScalar(a.dot(d)));
      const hS = ankleAxis[s].clone().applyQuaternion(F);
      const b = hS.clone().sub(d.clone().multiplyScalar(hS.dot(d)));
      if (a.lengthSq() > 1e-6 && b.lengthSq() > 1e-6) {
        a.normalize(); b.normalize();
        const ang = Math.atan2(a.clone().cross(b).dot(d), a.dot(b));
        A[s + 'Foot'].premultiply(new THREE.Quaternion().setFromAxisAngle(d, ang));
      }
    }
    A[s + 'Hand'] = A[s + 'ForeArm']; A[s + 'ToeBase'] = A[s + 'Foot'];
  }
  // Secondary chains (profile rigs): their swing alignments map the
  // SOURCE bank's arm roles onto each chain's own rest directions.
  if (rig.secondary) {
    for (const chain of Object.values(rig.secondary)) {
      for (const role of ['Arm', 'ForeArm']) {
        const ds = src.dirs[chain.side + role], dt = rig.dirs[chain.id + role];
        A[chain.id + role] = new THREE.Quaternion();
        if (ds && dt && ds !== 'leg' && dt !== 'leg' && ds.lengthSq() > 1e-10 && dt.lengthSq() > 1e-10) {
          A[chain.id + role].setFromUnitVectors(dt.clone().normalize(), ds.clone().applyQuaternion(F).normalize());
        }
      }
      A[chain.id + 'Hand'] = A[chain.id + 'ForeArm'];
    }
  }
  // Donor-layer alignments: same construction, but the source dirs
  // come from the DONOR bank's skeleton (Phase 2 layer2 composites).
  const A2 = {};
  if (layerActive && rig.secondary) {
    for (const chain of Object.values(rig.secondary)) {
      for (const role of ['Arm', 'ForeArm']) {
        const ds = srcL.dirs[chain.side + role], dt = rig.dirs[chain.id + role];
        A2[chain.id + role] = new THREE.Quaternion();
        if (ds && dt && ds !== 'leg' && dt !== 'leg' && ds.lengthSq() > 1e-10 && dt.lengthSq() > 1e-10) {
          A2[chain.id + role].setFromUnitVectors(dt.clone().normalize(), ds.clone().applyQuaternion(F).normalize());
        }
      }
      A2[chain.id + 'Hand'] = A2[chain.id + 'ForeArm'];
    }
  }
  // Hips position: parent space transform + hip-height scale.
  // The height track goes on rig.posNode (the Hips, except on split rigs — see analyzeRig); dy is the same.
  const hips = rig.posNode || rig.by.Hips;
  const hipsParentInv = hips.parent ? new THREE.Matrix4().copy(rig.rest(hips.parent).mat).invert() : null;
  const hipScale = src.rootY > 1e-3 ? rig.hipsY / src.rootY : 1;
  const hipsRest = rig.rest(hips).pos;
  const hipsOff = rig.rest(rig.by.Hips).pos.y - hipsRest.y; // throw floor below is a HIPS height
  // Hierarchy order of the target bones (parents before children).
  const ordered = rig.bones;
  const driven = ordered.filter(b => rig.driver.has(b));

  const out = {};
  const G = {}, D = {}, W = new Map();
  // Secondary layer state (profile rigs): G2/D2 are the layer clip's
  // world rotations / target-frame deltas, keyed like G/D but sampled
  // at the layer's own frame (see the per-frame block below).
  const G2 = {}, D2 = {};
  const layerChains = (rig.secondary && Object.keys(rig.secondary).length) ? Object.values(rig.secondary) : null;
  const layerOff = layerActive
    ? (layer.offsetFrames || 0)
    : (rig.profile && rig.profile.secondaryLayer && rig.profile.secondaryLayer.source === 'self')
      ? (rig.profile.secondaryLayer.timeOffsetFrames || 0) : 0;
  const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = new THREE.Vector3();
  // One action's clip build, parameterized by the arm-frame
  // correction map (null = uncorrected) so the arm estimator's
  // probe pass and the production pass share the exact frame math.
  const buildClip = (action, corr, spineTheta) => {
    const clip = t3Clips[action];
    const raw = clip && clip.userData && clip.userData.raw;
    if (!raw) return null;
    // SPINE-PITCH NORMALIZATION setup: bank left axis + the spine
    // joints present in this bank, weighted evenly (see
    // estimateSpineCorr). Applied while G composes, below.
    let spineAxis = null, spineW = null;
    if (spineTheta) {
      const fwdS = _spineFwdFromPts(src.P, THREE) || _spineFwd(src.dirs, false, THREE);
      spineAxis = new THREE.Vector3(0, 1, 0).cross(fwdS);
      if (spineAxis.lengthSq() > 1e-10) {
        spineAxis.normalize();
        const present = SPINE_CORR_JOINTS.filter(jn => src.order.includes(jn));
        spineW = {};
        for (const jn of present) spineW[jn] = 1 / Math.max(1, present.length);
      } else spineAxis = null;
    }
    let n = 0;
    for (const j of src.order) if (raw.rot[j] && raw.rot[j].length > n) n = raw.rot[j].length;
    if (!n) return null;
    const times = new Float32Array(n);
    for (let i = 0; i < n; i++) times[i] = i / raw.fps;
    const vals = new Map(driven.map(b => [b, new Float32Array(n * 4)]));
    const hipPos = raw.root_t && hipsParentInv ? new Float32Array(n * 3) : null;
    for (let f = 0; f < n; f++) {
      // G: source world rotations down the source hierarchy.
      for (const j of src.order) {
        const q = G[j] || (G[j] = new THREE.Quaternion());
        const r = raw.rot[j];
        if (r && r.length) { const v = r[Math.min(f, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); } else q.identity();
        const p = src.par[j];
        if (p && G[p]) q.premultiply(G[p]);
        // SPINE-PITCH NORMALIZATION: spread the (bank, rig)
        // counter-pitch over the spine joints while G composes,
        // so child joints inherit it (see estimateSpineCorr).
        if (spineAxis && spineW && spineW[j]) {
          tmpQ.setFromAxisAngle(spineAxis, spineTheta * spineW[j]);
          q.premultiply(tmpQ);
        }
      }
      // HEAD-FRAME NORMALIZATION: counter-rotate the head's world
      // rotation by the bank's measured constant, in the chest
      // frame — G'(Head) = [G(Chest) * offset^-1 * G(Chest)^-1] *
      // G(Head). Only the constant goes; the frame's own head
      // acting (rel variation around it) is preserved.
      if (headCorrInv && G.Head && G.Chest) {
        tmpQ.copy(G.Chest).multiply(headCorrInv)
          .multiply(tmpQ2.copy(G.Chest).invert());
        G.Head.premultiply(tmpQ);
      }
      // ARM-FRAME NORMALIZATION: roll each corrected arm joint's
      // world rotation about its own posed bone axis by the
      // (bank, rig) constant measured from the stance — positions
      // and bone directions unchanged, only the roll split
      // between adjacent locals moves (see estimateArmCorr).
      if (corr) {
        for (const jn of [...ARM_CORR_JOINTS, ...LEG_CORR_JOINTS]) {
          const th = corr[jn];
          if (!th || !G[jn]) continue;
          const sd = src.dirs[jn.endsWith('Hand') ? jn.slice(0, -4) + 'ForeArm' : jn];
          if (!sd || sd === 'leg' || !sd.lengthSq) continue;
          tmpV.copy(sd).normalize().applyQuaternion(G[jn]);
          tmpQ.setFromAxisAngle(tmpV, th);
          G[jn].premultiply(tmpQ);
        }
      }
      // ANKLE-FRAME NORMALIZATION (profile opt-in, see
      // estimateAnkleCorr): remove the bank's measured ankle frame
      // constant in the shin frame, every clip.
      if (ankleCorr) {
        for (const s of ['Left', 'Right']) {
          const off = ankleCorr[s], gl = G[s + 'Leg'], gf = G[s + 'Foot'];
          if (!off || !gl || !gf) continue;
          tmpQ.copy(gl).invert().multiply(gf);
          tmpQ.premultiply(tmpQ2.copy(off).invert());
          gf.copy(gl).multiply(tmpQ);
        }
      }
      // ANKLE HINGE-ONLY (2026-12-23 roster lane, profile opt-in
      // ankleHingeOnly): TTT2 Jun/Feng bank ankle locals carry per-frame
      // twist (spread 99 deg) no constant removes; keep only the hinge
      // flex (rotation about the shin-left axis) from the source rel,
      // foot-left stays aligned with shin-left. Flex acting preserved.
      if (profile && profile.ankleHingeOnly && _layerOn('ankle')) {
        for (const s of ['Left', 'Right']) {
          const gl = G[s + 'Leg'], gf = G[s + 'Foot'];
          if (!gl || !gf) continue;
          tmpQ.copy(gl).invert().multiply(gf);
          const flex = 2 * Math.atan2(tmpQ.z, tmpQ.w);
          gf.copy(gl).multiply(tmpQ2.setFromAxisAngle(new THREE.Vector3(0, 0, 1), flex));
        }
      }
      // ANKLE HINGE REMAP (2026-12-18, OFF by default; opt in with
      // __WH_RETARGET_LAYERS.ankleHinge = true). 2026-12-22 A/B with
      // the A(Foot) ankle roll regressed eddy/bryan-bank ankles
      // (kai 63 -> 171 deg), so the pair stays opt-in only.
      // The bank's ankle flexes about its own axis, up to ~36 deg off its knee
      // axis (eddy); the target's ankle hinge runs parallel to its knee. The foot's local rotation (in the shin
      // frame) is re-expressed about the knee-parallel axis: L' = Q L Q^-1, Q taking the ankle axis to the knee
      // axis. Same angle every frame, only the axis moves; rest (L = I) is unchanged.
      if (ankleQ) {
        for (const s of ['Left', 'Right']) {
          const q = ankleQ[s], gl = G[s + 'Leg'], gf = G[s + 'Foot'];
          if (!q || !gl || !gf) continue;
          tmpQ.copy(gl).invert().multiply(gf);              // L
          tmpQ.premultiply(q).multiply(tmpQ2.copy(q).invert()); // Q L Q^-1
          gf.copy(gl).multiply(tmpQ);
        }
      }
      // D: world deltas in the target frame.
      const delta = (c) => {
        const d = D[c] || (D[c] = new THREE.Quaternion());
        if (!G[c]) return d.identity();
        d.copy(F).multiply(G[c]).multiply(Finv);
        if (A[c]) d.multiply(A[c]);
        return d;
      };
      for (const c of ['Hips', 'Chest', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
        'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot',
        'RightUpLeg', 'RightLeg', 'RightFoot']) delta(c);
      // Bank has no Shoulder joint -> shoulder follows the chest (as the baker's nearest-ancestor rule).
      for (const s of ['Left', 'Right']) {
        if (!G[s + 'Shoulder']) D[s + 'Shoulder'] = (D[s + 'Shoulder'] || new THREE.Quaternion()).copy(D.Chest);
        D[s + 'ToeBase'] = (D[s + 'ToeBase'] || new THREE.Quaternion()).copy(D[s + 'Foot']);
      }
      // Secondary layer (profile rigs, Phase 1 'self' fill): compose
      // the SAME clip at the layer's offset frame and build the arm
      // deltas for each secondary chain from its own A keys. Looping
      // clips wrap the offset; one-shot clips clamp at the last frame
      // (the pair settles into the clip's final arm pose, it does not
      // snap back). Phase 2 swaps this source per move (layerSrc).
      if (layerChains) {
        // Layer source: the base clip itself (Phase 1 'self' fill) or
        // the donor bank's clip (Phase 2 layer2) — its own raw frames,
        // its own skeleton hierarchy, its own swing alignments (A2).
        const rawX = layerActive ? layerRaw : raw;
        const ordX = layerActive ? srcL.order : src.order;
        const parX = layerActive ? srcL.par : src.par;
        const nX = layerActive ? layerN : n;
        const loopX = layerActive ? layerClip.userData.loop : clip.userData.loop;
        let f2 = loopX ? (f + layerOff) % nX : Math.min(f + layerOff, nX - 1);
        if (f2 < 0) f2 = 0;
        for (const j of ordX) {
          const q = G2[j] || (G2[j] = new THREE.Quaternion());
          const r = rawX.rot[j];
          if (r && r.length) { const v = r[Math.min(f2, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); } else q.identity();
          const p = parX[j];
          if (p && G2[p]) q.premultiply(G2[p]);
        }
        // Secondary chains ride the same correction as the core
        // chain of their side (self fill only: the constants were
        // measured against THIS bank's skeleton; a donor bank's
        // frames are its own, so Phase 2 composites keep their data).
        if (corr && !layerActive) {
          for (const jn of ARM_CORR_JOINTS) {
            const th = corr[jn];
            if (!th || !G2[jn]) continue;
            const sd = src.dirs[jn.endsWith('Hand') ? jn.slice(0, -4) + 'ForeArm' : jn];
            if (!sd || sd === 'leg' || !sd.lengthSq) continue;
            tmpV.copy(sd).normalize().applyQuaternion(G2[jn]);
            tmpQ.setFromAxisAngle(tmpV, th);
            G2[jn].premultiply(tmpQ);
          }
        }
        for (const chain of layerChains) {
          for (const role of ['Arm', 'ForeArm', 'Hand']) {
            const c = chain.side + role, key = chain.id + role;
            const d = D2[key] || (D2[key] = new THREE.Quaternion());
            if (!G2[c]) { d.identity(); continue; }
            d.copy(F).multiply(G2[c]).multiply(Finv);
            const Ak = layerActive ? A2[key] : A[key];
            if (Ak) d.multiply(Ak);
          }
        }
      }
      // W per target bone.
      const solveW = () => {
        W.clear();
        for (const b of ordered) {
          const dv = rig.driver.get(b);
          const w = W.get(b) || new THREE.Quaternion();
          if (dv) {
            if (dv.slerp !== undefined) w.slerpQuaternions(D.Hips, D.Chest, dv.slerp);
            else if (dv.layer) w.copy(D2[dv.aKey] || D[dv.c] || tmpQ.identity());
            else w.copy(D[dv.c] || tmpQ.identity());
            w.multiply(rig.rest(b).quat);
          } else {
            const pw = b.parent && W.get(b.parent);
            if (pw) w.copy(pw).multiply(b.quaternion); // follows its (driven) parent at rest local
            else w.copy(rig.rest(b).quat);
          }
          W.set(b, w);
        }
      };
      solveW();
      // Exact torso match: rotate the chest so the target's POSED hips->head
      // direction equals the source's (forward kinematics on both). A curved
      // target spine otherwise leans differently from T3's rigid torso.
      if (src.P.Hips && src.P.Head && G.Hips && G.Head) {
        const sp = sourcePosed(src, G);
        const ds = new THREE.Vector3().subVectors(sp.Head, sp.Hips).applyQuaternion(F).normalize();
        for (let it = 0; it < 2; it++) {
          const tp = targetPosed(rig, W, [rig.by.Hips, rig.by.Head]);
          const dt = new THREE.Vector3().subVectors(tp[1], tp[0]).normalize();
          if (dt.angleTo(ds) < 0.002) break;
          D.Chest.premultiply(new THREE.Quaternion().setFromUnitVectors(dt, ds));
          D.Neck = D.Chest;
          solveW();
        }
      }
      for (const b of driven) {
        const pw = (b.parent && W.get(b.parent)) || (b.parent ? rig.rest(b.parent).quat : tmpQ.identity());
        const local = tmpQ.copy(pw).invert().multiply(W.get(b));
        vals.get(b).set([local.x, local.y, local.z, local.w], f * 4);
      }
      if (hipPos) {
        const rt = raw.root_t[Math.min(f, raw.root_t.length - 1)];
        let dy = (rt[1] - src.rootY) * hipScale;
        if (clip.userData.noRise && dy > 0) dy = 0;
        // No floor penetration: no joint below its standing-rest height. The
        // bosconovitch and yoshimitsu banks' root heights do not match their
        // skeletons (bosconovitch lies 0.89 x hip height BELOW the floor in
        // t3_ko, yoshimitsu stands at 0.28-0.37 x hip height; every other
        // bank lies at +0.09..+0.21 and stands at 0.81..1.02), which sank
        // Doc Frank, Phantom and JIN through the stage. A no-op on frames
        // whose joints are already above the floor.
        const low = Math.min(...targetPosed(rig, W, rig.contact).map(p => p.y)) + dy;
        if (low < rig.floorY) dy += rig.floorY - low;
        // LANE B (pantera-throwfix 2026-11-19): the THROWER's throw clips
        // must not drop the attacker to the floor mid-throw. Live BEFORE
        // (2+4, main 01c95363): thrower hips 0.215 m @step 87, flat on the
        // floor for the whole landing while the source roll holds the
        // hips at 0.12-0.21 m — that is what reads as "Pantera got knocked
        // down". Clamp the retargeted hips height for the thrower's throw
        // clips only: 'grab' is the legacy throwExec clip, 'throw:0x…'
        // are the paired slot clips. The VICTIM's clips are NOT floored
        // (the victim must hit the floor at the slam), and no other clip
        // is touched — crouches, knockdowns and attacks keep their own
        // heights (their names never match this test). Floor 0.45 m is
        // a deep-crouch height: clearly off the floor, still low.
        if ((action === 'grab' || (typeof action === 'string' && action.startsWith('throw:'))) && hipsRest.y + hipsOff + dy < 0.45) {
          dy = 0.45 - hipsRest.y - hipsOff;
        }
        tmpV.set(hipsRest.x, hipsRest.y + dy, hipsRest.z).applyMatrix4(hipsParentInv);
        hipPos.set([tmpV.x, tmpV.y, tmpV.z], f * 3);
      }
    }
    const tracks = [];
    for (const b of driven) {
      const v = vals.get(b);
      // keep quaternion sign continuity for clean interpolation
      for (let f = 1; f < n; f++) {
        const o = (f - 1) * 4, c = f * 4;
        if (v[o] * v[c] + v[o + 1] * v[c + 1] + v[o + 2] * v[c + 2] + v[o + 3] * v[c + 3] < 0) {
          v[c] = -v[c]; v[c + 1] = -v[c + 1]; v[c + 2] = -v[c + 2]; v[c + 3] = -v[c + 3];
        }
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(`${rig.trackName(b)}.quaternion`, times, v));
    }
    if (hipPos) tracks.push(new THREE.VectorKeyframeTrack(`${rig.trackName(hips)}.position`, times, hipPos));
    const rc = new THREE.AnimationClip(`${clip.name}@${instanceKey || 'rig'}`, n / raw.fps, tracks);
    rc.userData = { ...clip.userData, raw: undefined, retargeted: true, rigFacesNegZ: rig.facesNegZ, rigSwapLR: rig.swapLR };
    // FULL-BODY POSE MATCH (STEP7, fighter.js _applyT7BodyFbik): T7-data clips keep a reference to their decoded source
    // frames (no copy) and the skeleton id, so the solve can read the T7 pose of the frame the mixer is playing.
    if (t7data) { rc.userData.fbikSrc = raw; rc.userData.fbikSkelId = bankId; }
    // Paired-throw warp input (fighter.js _applyT7PairWarp): model-space metres per source metre of hips travel.
    rc.userData.hipScale = hipScale; rc.userData.srcRootY = src.rootY;
    if (action === 'stance') {
      // Intrinsic clavicle swing of the SOURCE clip at the select fit
      // gate's sample time (0.05 s): each shoulder's world orientation
      // relative to the chest's, composed on the bank's own skeleton
      // (identity rest). The select gate (select-screen.js check (c))
      // judges the retargeted pose against this — a stance is only
      // misapplied when the rig swings the clavicle materially
      // further than the clip itself does. Wave 3 item 7 evidence:
      // docs/proof/2026-11-06/item7-bank-stance-fit/
      const f05 = Math.min(n - 1, Math.max(0, Math.round(0.05 * raw.fps)));
      const Gs = {};
      for (const j of src.order) {
        const q = new THREE.Quaternion();
        const r = raw.rot[j];
        if (r && r.length) { const v = r[Math.min(f05, r.length - 1)]; q.set(v[0], v[1], v[2], v[3]); }
        const p = src.par[j];
        if (p && Gs[p]) q.premultiply(Gs[p]);
        Gs[j] = q;
      }
      if (Gs.Chest && Gs.LeftShoulder && Gs.RightShoulder) {
        const chestInv = Gs.Chest.clone().invert();
        rc.userData.intrinsicRel = {
          L: chestInv.clone().multiply(Gs.LeftShoulder).angleTo(new THREE.Quaternion()),
          R: chestInv.clone().multiply(Gs.RightShoulder).angleTo(new THREE.Quaternion()),
        };
      }
    }
    return rc;
  };
  // SPINE-PITCH NORMALIZATION runs FIRST: estimate this (bank,
  // rig) pair's counter-pitch once, from the stance probed through
  // the real loop, and cache it on the per-model entry (it depends
  // on the rig's rest pose). The Hips->Head line it measures does
  // not involve the arm joints, so it can be estimated before the
  // arm constants exist. 't7:' skeletons are exempt (see
  // estimateSpineCorr).
  let spineCorr = cached ? cached.spineCorr : undefined;
  if (spineCorr === undefined && _layerOn('spine') && !layerActive && !t7data && t3Clips.stance &&
      (names.includes('stance') || (cached && cached.out.stance))) {
    const est = estimateSpineCorr(rig, skel, t3Clips.stance, (th) => buildClip('stance', null, th), THREE);
    if (est !== undefined) {
      spineCorr = est;
      if (est) console.log(`[WH-T3] bank '${bankId}': spine-pitch constant ${(est * 180 / Math.PI).toFixed(1)}° measured in its stance on this rig — normalized out of every clip (full-model audit 2026-11-07)`);
    }
  }
  // ARM-FRAME NORMALIZATION: estimate this (bank, rig) pair's arm
  // constants once, from the stance (probe = the stance built once
  // through the real loop above WITH the spine correction applied,
  // so the constants are tuned in the frame the clips will actually
  // play in — the spine joints are ancestors of the shoulders, and
  // constants tuned in the uncorrected frame would leave a residual
  // shoulder twist), and cache them on the per-model entry — they
  // depend on the rig's rest pose, so they cannot live on the
  // skeleton the way the head constant does.
  let armCorr = cached ? cached.armCorr : undefined;
  // 't7:' skeletons are exempt (2026-11-10, see the block above estimateArmCorr): the T7 transfer is already exact.
  if (armCorr === undefined && _layerOn('arm') && !layerActive && !t7data && t3Clips.stance &&
      (names.includes('stance') || (cached && cached.out.stance))) {
    const probe = buildClip('stance', null, spineCorr || 0);
    if (probe) {
      const est = estimateArmCorr(rig, skel, t3Clips.stance, probe, THREE,
        spineCorr ? ARM_CORR_MIN_DEG : undefined);
      if (est !== undefined) {
        armCorr = est;
        if (est) console.log(`[WH-T3] bank '${bankId}': arm-frame constants measured in its stance — normalized out of every clip (arm audit 2026-11-07): ` +
          Object.entries(est).map(([j, th]) => `${j} ${(th * 180 / Math.PI).toFixed(1)}°`).join(', '));
      }
    }
  }
  // LEG-FRAME NORMALIZATION (2026-12-23 roster lane, profile opt-in
  // only): same measured-constant roll estimator as the arm layer,
  // over UpLeg/Leg/Foot. Megami's Jun TTT2 bank ankle local carries a
  // ~90-140 deg frame constant (T7 banks: 23-32 deg) that the swing
  // alignment cannot carry, so her feet landed twisted 101/84 deg
  // with the knee bending backward in stance; Ryusan's split rig
  // measures the same class on the right leg in light. Opt-in via
  // RETARGET_PROFILES[model].legFrameCorr so approved fighters
  // (Pantera/Purple Rain/Negativo/Burger) keep their exact transfer.
  let legCorr = cached ? cached.legCorr : undefined;
  // 't7:' / T7-data skeletons are EXEMPT, same as the arm layer: the T7 transfer
  // is exact, and the twist measure reads a real rig's rest-frame rolls as error
  // (2026-12-27 lane C — a legFrameCorr profile must never roll a fighter's own
  // T7 stance/moves, only the T3/TTT2 bank clips it was measured on).
  if (legCorr === undefined && _layerOn('leg') && !layerActive && !t7data && profile && profile.legFrameCorr &&
      t3Clips.stance && (names.includes('stance') || (cached && cached.out.stance))) {
    const probe = buildClip('stance', armCorr || null, spineCorr || 0);
    if (probe) {
      const est = estimateArmCorr(rig, skel, t3Clips.stance, probe, THREE, undefined, LEG_CHAIN, LEG_CORR_JOINTS);
      if (est !== undefined) {
        legCorr = est;
        if (est) console.log(`[WH-T3] bank '${bankId}': leg-frame constants measured in its stance — normalized out of every clip (roster lane 2026-12-23): ` +
          Object.entries(est).map(([j, th]) => `${j} ${(th * 180 / Math.PI).toFixed(1)}°`).join(', '));
      }
    }
  }
  const corrAll = (armCorr || legCorr) ? { ...(armCorr || {}), ...(legCorr || {}) } : null;
  for (const action of names) {
    if (cached && cached.out[storeKey(action)]) { out[storeKey(action)] = cached.out[storeKey(action)]; continue; }
    const rc = buildClip(action, corrAll, spineCorr || 0);
    if (rc) out[storeKey(action)] = rc;
  }
  const c = cached || { rig, out: {} };
  if (armCorr !== undefined) c.armCorr = armCorr;
  if (legCorr !== undefined) c.legCorr = legCorr;
  if (spineCorr !== undefined) c.spineCorr = spineCorr;
  Object.assign(c.out, out);
  perModel.set(bankId, c);
  return out;
}
