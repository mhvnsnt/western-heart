/* Western Heart — Tekken 8 systems core (Dec 23, 2026)
   Pure deterministic 60Hz state machine for the T8 systems WH holds
   data for (frame data 43/43 chars, 6,676 moves, wavu CC0) — Heat,
   recoverable health, chip, Tornado, Rage Art, stage blast/bound/
   hard-break. Presentation (fx/camera/audio/announcer/HUD) consumes
   the events returned here; it never writes sim state. No T8 meshes,
   clips, arenas or audio are held (0) — this wires systems/rules and
   held frame-data properties only, on WH models/arenas.
   Values: Heat gauge 900f; Burst spends 300f on activation (10s left),
   Engager full 900f (15s); Season-2 chip 20% in Heat; Engager hit
   restores 30 recoverable (T8 180HP scale, scaled by caller maxHp);
   taking a hit in Heat drains 2f per HP lost, blocking drains
   1f per 2 damage. Sources in docs/TEKKEN8-EVERYTHING-2026-12-23.md. */
export const T8 = {
  heatGaugeFrames: 900, heatBurstCostFrames: 300,
  heatChipRate: 0.20, engagerRecoverable: 30, t8MaxHp: 180,
  heatDrainPerHpTaken: 2, heatDrainPer2Blocked: 1,
  rageThreshold: 0.25, hardBreakHits: 2,
};
export function newFighterT8(maxHp = 100) {
  return { maxHp, hp: maxHp, recoverable: 0, heat: 'ready', // ready|active|spent
    heatFrames: 0, rageUsed: false, tornadoUsedInCombo: false, comboHits: 0 };
}
const ev = (type, extra = {}) => ({ type, ...extra });
export function activateHeat(f, via) { // 'burst' | 'engager'
  if (f.heat !== 'ready') return [ev('heat-denied', { via })];
  f.heat = 'active';
  f.heatFrames = T8.heatGaugeFrames - (via === 'burst' ? T8.heatBurstCostFrames : 0);
  const out = [ev('heat-start', { via, frames: f.heatFrames }),
    ev('fx', { kind: 'heat-aura' }), ev('camera', { kind: 'heat-push-in' }),
    ev('audio', { kind: 'heat-activate' }), ev('announcer', { kind: 'heat' })];
  if (via === 'engager') out.push(...restoreRecoverable(f, T8.engagerRecoverable * f.maxHp / T8.t8MaxHp));
  return out;
}
export function spendHeat(f, how) { // 'smash' | 'dash' | 'expired'
  if (f.heat !== 'active') return [ev('heat-denied', { how })];
  f.heat = 'spent'; f.heatFrames = 0;
  return [ev('heat-end', { how }), ev('fx', { kind: 'heat-' + how }),
    ev('camera', { kind: how === 'smash' ? 'smash-cinematic' : 'dash-track' })];
}
export function tickHeat(f, frames = 1) {
  if (f.heat !== 'active') return [];
  f.heatFrames -= frames;
  return f.heatFrames <= 0 ? spendHeat(f, 'expired') : [];
}
export function restoreRecoverable(f, amount) {
  const healed = Math.min(f.recoverable, Math.max(0, amount));
  f.recoverable -= healed; f.hp = Math.min(f.maxHp, f.hp + healed);
  return healed > 0 ? [ev('recoverable-restored', { amount: healed })] : [];
}
/* Damage routing: chip + Heat Burst damage is fully recoverable and
   cannot KO; clean damage converts a recoverable portion (caller
   passes recoverableShare from held move data, default 0.5 in juggle
   contexts per T8 white-life rules — registry-flagged per move). */
export function applyDamage(def, amount, opts = {}) {
  const { chip = false, nonFatal = false, recoverableShare = 0 } = opts;
  let dmg = Math.max(0, amount);
  if (chip || nonFatal) dmg = Math.min(dmg, Math.max(0, def.hp - 1));
  const rec = (chip || nonFatal) ? dmg : dmg * Math.min(1, Math.max(0, recoverableShare));
  def.hp -= dmg; def.recoverable = Math.min(def.maxHp - def.hp, def.recoverable + rec);
  const out = [ev(chip ? 'chip-damage' : 'damage', { amount: dmg, recoverable: rec })];
  if (def.heat === 'active' && dmg > 0) {
    def.heatFrames -= chip ? Math.ceil(amount / 2) * T8.heatDrainPer2Blocked
                           : dmg * T8.heatDrainPerHpTaken;
    if (def.heatFrames <= 0) out.push(...spendHeat(def, 'expired'));
  }
  if (def.hp <= 0) out.push(ev('ko'), ev('camera', { kind: 'ko-slowmo' }), ev('announcer', { kind: 'ko' }));
  else if (!def.rageUsed && def.hp <= def.maxHp * T8.rageThreshold)
    out.push(ev('rage-available'), ev('fx', { kind: 'rage-aura' }));
  return out;
}
export function blockedChip(attacker, moveDamage, moveHasOwnChip = false) {
  if (attacker.heat !== 'active' || moveHasOwnChip) return 0; // S2: own-chip unchanged in Heat
  return Math.ceil(moveDamage * T8.heatChipRate);
}
export function tornado(f) { // once per combo, replaces T7 screw
  if (f.tornadoUsedInCombo) return [ev('tornado-denied')];
  f.tornadoUsedInCombo = true;
  return [ev('tornado'), ev('fx', { kind: 'tornado-spin' }), ev('camera', { kind: 'combo-track' })];
}
export function endCombo(f) { f.tornadoUsedInCombo = false; f.comboHits = 0; return [ev('combo-end')]; }
export function rageArt(f) {
  if (f.rageUsed || f.hp > f.maxHp * T8.rageThreshold || f.hp <= 0) return [ev('rage-denied')];
  f.rageUsed = true;
  return [ev('rage-art'), ev('camera', { kind: 'rage-cinematic' }),
    ev('fx', { kind: 'rage-burst' }), ev('audio', { kind: 'rage-art' })];
}
/* Stage gimmicks: blast/bound relaunch once; hard wall/floor needs
   2 qualifying hits or a Heat Smash to trigger immediately. */
export function stageGimmick(stage, kind, opts = {}) {
  stage.gimmicks ||= {};
  const g = stage.gimmicks[kind] ||= { hits: 0, triggered: false };
  if (g.triggered) return [ev('gimmick-spent', { kind })];
  g.hits++;
  const hard = kind.startsWith('hard-');
  if (hard && !opts.heatSmash && g.hits < T8.hardBreakHits)
    return [ev('gimmick-cracked', { kind, hits: g.hits }), ev('fx', { kind: 'stage-crack' })];
  g.triggered = true;
  return [ev('gimmick-trigger', { kind }), ev('fx', { kind: 'stage-' + kind }),
    ev('camera', { kind: 'stage-transition' }), ev('audio', { kind: 'stage-break' })];
}
export function resetRound(f) { Object.assign(f, newFighterT8(f.maxHp)); return [ev('round-reset')]; }
