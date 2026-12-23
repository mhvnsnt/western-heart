// Western Heart liquid systems modeled on the best game implementations.
// Clean-room reimplementation of SYSTEMS + physical parameters (no ripped
// shader code/assets: none held in repo; exact-file pull route = owner
// installs, documented in docs/LIQUID-GAME-SOURCES-20261223.md).
// Solver/shading base: liquid-hq.js (DFSPH/PBF, Akinci tension, SSFR GGX).
// — Muse Cape
import { LIQUID_HQ, LiquidSimHQ } from './liquid-hq.js';

export const GAME_LIQUIDS = {
  // WWE 2K26 blood: staged decal accumulation on skin (fresh -> flowing ->
  // dried), sweat sheen raises clearcoat, mist/spit particle bursts.
  wwe2k26Blood: { base:'blood', decalStages:['fresh','flowing','dried'],
    stageSeconds:[0,45,150], sweatClearcoat:0.85, dripRate:0.35,
    decalRoughness:[0.08,0.18,0.55], colorShiftDried:[0.35,0.5,0.5] },
  // Mortal Kombat 11/1 blood: high-count particle burst + ground pool decal
  // that grows with volume, viscosity streaks on skin/cloth.
  mkBlood: { base:'blood', burstParticles:900, poolGrowthPerLiter:0.42,
    streakAdhesion:0.8, gravityScale:1.15 },
  // Tekken 8: Heat/Rage aura shell (fresnel rim + rising particles, body
  // clean), stage water, devil-form dark energy ooze.
  tekken8Heat: { base:'blackOoze', auraShell:{rimPower:2.6,particleCount:900,
    riseSpeed:0.55,noiseScale:6.0}, gradualEscalation:true },
  // Nioh yokai ooze / amrita: viscous dark fluid with emissive flecks,
  // realm pools that cling (high adhesion) and slow movement.
  niohYokaiOoze: { base:'blackOoze', emissiveFlecks:[0.25,0.05,0.45],
    adhesion:0.9, poolSlowFactor:0.55, viscosityPaS:14 },
  // Resident Evil slime/viscera: stringy strands (high stretch), glossy.
  reSlime: { base:'slime', stretch:0.96, strandCount:26, roughness:0.05 },
  // DMC5 / Bayonetta: stylized blood ribbons, fast dissipating particles.
  dmcBlood: { base:'blood', ribbon:true, particleLife:0.7, saturation:1.35 },
  // Rin/Retsu black ooze: mouth/chest emitters, Tekken-style gradual build.
  rinBlackOoze: { base:'blackOoze', emitters:['mouthCorners','lowerLip'],
    escalationRate:1.4, strandStretch:0.92 },
};

export function makeGameLiquid(name, max=8192){
  const spec = GAME_LIQUIDS[name];
  if(!spec) throw new Error('unknown game liquid '+name);
  const sim = new LiquidSimHQ(spec.base, max); sim.p = {...sim.p}; // clone: never mutate shared preset
  Object.assign(sim.p, { ...(spec.viscosityPaS?{viscosityPaS:spec.viscosityPaS}:{}),
    ...(spec.adhesion?{adhesion:spec.adhesion}:{}) });
  return { name, spec, sim, preset: LIQUID_HQ[spec.base] };
}
// WWE-style staged blood decal state for a fighter (damage-driven).
export function bloodDecalState(spec, secondsSinceHit, damage01){
  const s = GAME_LIQUIDS.wwe2k26Blood;
  let stage = 0;
  s.stageSeconds.forEach((t,i)=>{ if(secondsSinceHit>=t) stage=i; });
  return { stage: s.decalStages[stage],
    roughness: s.decalRoughness[stage],
    coverage: Math.min(1, damage01*1.6),
    clearcoat: s.sweatClearcoat*(0.4+0.6*damage01) };
}
// Rin mouth ooze emitter positions follow jaw angle (lower lip drops).
export function rinOozeEmitters(jawDeg, mouth=[0,0.619,0.17]){
  const drop = Math.sin(jawDeg*Math.PI/180)*0.16;
  return [[-0.105,mouth[1]-drop*0.4,mouth[2]],[-0.04,mouth[1]-drop,mouth[2]+0.005],
          [0.045,mouth[1]-drop,mouth[2]+0.005],[0.108,mouth[1]-drop*0.4,mouth[2]]];
}
