// Zui actual 3D model + Steve stance/idle. Not select-card image. — Muse Cape
export const ZUI_ACTUAL_MODEL = {
  fighter: 'zui', soleBase: 'steve',
  model: 'stance-showcase/models/zui.glb', modelBytes: 31721680, verts: 1575851, joints: 50,
  stanceClip: 'game/assets/anim/t3/t7_steve/t3_neutral.json',
  stanceSource: 'REAL Tekken 7 Steve boyt_kamae(DVD), 94f@60 loop, for_fighter=zui',
  retargetBones: 21, retarget: 'world-space delta onto Zui bind skeleton, Chest->Spine2, fingers follow hands',
  weights: { sumMin: 1.0, sumMax: 1.0, zeroWeightVerts: 0,
    zeroMassJoints: ['LeftHandPinky1','LeftHandPinky2','RightHandPinky1','RightHandPinky2'] },
  notUsed: ['character select card image','CMU135_04_boxing broken clip','T-pose bind'],
};
export function assertZuiActual(cfg = ZUI_ACTUAL_MODEL) {
  if (!cfg.model.endsWith('.glb')) throw new Error('Zui must use actual GLB model');
  if (!cfg.stanceClip.includes('t7_steve')) throw new Error('Zui stance must be Steve clip');
  if (cfg.retargetBones !== 21) throw new Error('Steve retarget must cover 21 bones');
  return true;
}
