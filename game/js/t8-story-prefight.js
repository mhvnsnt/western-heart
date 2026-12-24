/* Western Heart — T8 held-data gate + story/pre-fight non-fight animation
   registry. Owner: get all stuff for how Tekken builds cutscenes, pre-fight
   scenes, story scenes and non-fight animations. Honest denominator: T8
   cutscene/pre-fight/story clip BYTES held 0 — systems below are clean-room
   wired to held T7 clips + actual WH models, never claimed as T8 bytes.
   Community pull route registered for when a readable PC install lands.
   — Muse Cape */
export const T8_HELD = {
  frameData: { held: '43/43 chars, 6676 moves', source: 'wavu CC0 docs/t7t8-reference/frame-data-t8-full/' },
  clipMaps: { held: 8, fighters: ['burger','demonio','diablo','kinpo','pantera','phantom','scimitar','skull'] },
  communityPieces: { held: 'GRE release t8-community-pieces-v1, 26 assets, name_keys 45716, TKDataLoader (private)' },
  meshes: 0, fightClips: 0, cutsceneClips: 0, prefightClips: 0,
  storyClips: 0, arenaMeshes: 0, facialTracks: 0, voiceAssets: 0,
};
export const T8_PULL_ROUTE = [
  'PC install -> FModel pak/utoc/ucas + AES key -> export character JSONs (MI/skeleton paths)',
  'umodel T8 build -> glTF meshes, all weights per vertex (not 4-weight PSK)',
  'FModel AnimSequence -> PSA export for cutscene/pre-fight/intro/outro clips',
  'tkdata.bin (Polaris/Content/Binary/pak/) via Polaris TKDataModLoader releases',
  'peek Polaris-Project custom UE5.2 + Json2DA repack; Nexus tutorial 435',
];
// Non-fight animation slots Tekken story/pre-fight scenes are built from,
// wired clean-room to held clips/models. status: wired|partial|missing-bytes
export const NONFIGHT_ANIM_SLOTS = [
  { id:'prefight-intro', status:'wired', held:'versus-banter data + tekken-camera prefight shot + stance clips' },
  { id:'special-intro-pair', status:'partial', held:'Rin/Zui dialogue beats; roster pair intros owed' },
  { id:'story-cutscene-body', status:'partial', held:'stance/idle layers; bespoke acting owed; T8 bytes 0' },
  { id:'facial-lipsync', status:'partial', held:'Rin FACS/jaw; viseme track; roster 0/83; T8 tracks 0' },
  { id:'win-outro', status:'partial', held:'tekken-camera outro shot; win-quote dialogue owed' },
  { id:'lose-continue', status:'missing-bytes', held:'no clip bytes held' },
  { id:'stage-intro', status:'partial', held:'stage-intros.js path; camera partial' },
  { id:'qte-story', status:'wired', held:'tekken-cutscene QTE windows/branches' },
  { id:'announcer-handoff', status:'partial', held:'ROUND/FIGHT cards; audio cue hookup owed' },
  { id:'voice-lines', status:'missing-bytes', held:'never TTS for owner lines' },
];
export const nonfightCoverage = () => {
  const c = { wired:0, partial:0, 'missing-bytes':0, total: NONFIGHT_ANIM_SLOTS.length };
  for (const s of NONFIGHT_ANIM_SLOTS) c[s.status]++; return c;
};
export const assertNoT8BytesClaimed = () =>
  T8_HELD.cutsceneClips === 0 && T8_HELD.prefightClips === 0 && T8_HELD.meshes === 0;
