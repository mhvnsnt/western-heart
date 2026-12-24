// Retsu base-form black liquid — liquid-library blackOoze industry preset.
// NO tentacles/spider legs in base model: owner makes transformation model
// separately (like other tentacle-transformation fighters). As he fights,
// ooze escalates gradually (Tekken 8-style): drip rate + strand stretch
// scale with fight time / damage taken / rage; chest face is main emitter.
// Solver/render: PBF + XSPH + cohesion, SSFR/metaball (liquid-library.js).
// — Muse Cape
import { LiquidSim, LIQUIDS } from './liquid-library.js';
export const RETSU_OOZE_EMITTERS = [ // game-frame offsets from hips origin
  {id:'chestMouth', at:[0,0.06,0.16], rate:1.0},   // chest-face mouth, primary
  {id:'coreOrb',    at:[0,0.33,0.15], rate:0.4},
  {id:'pauldron_L', at:[-0.2,0.38,0.12], rate:0.6},
  {id:'pauldron_R', at:[0.22,0.36,0.12], rate:0.6},
  {id:'forearm_L',  at:[-0.55,0.40,0.03], rate:0.4},
  {id:'forearm_R',  at:[0.58,0.40,0.03], rate:0.4},
  {id:'skirt',      at:[0,-0.24,0.14], rate:0.7},
  {id:'shin_L',     at:[-0.11,-0.62,0.08], rate:0.3},
  {id:'shin_R',     at:[0.12,-0.60,0.08], rate:0.3},
];
export function retsuOozeLevel({fightSeconds=0, damageTaken=0, rage=false}={}){
  // 0 base -> 1 soaked; gradual, never instant
  return Math.min(1, fightSeconds/90*0.5 + damageTaken*0.6 + (rage?0.35:0));
}
export class RetsuOoze {
  constructor(max=4096){ this.sim=new LiquidSim('blackOoze',max); this.level=0; }
  update(origin, state={}, dt=1/60){
    this.level = retsuOozeLevel(state);
    const p = LIQUIDS.blackOoze;
    for (const e of RETSU_OOZE_EMITTERS){
      const rate = p.dripRate * e.rate * (0.25 + 1.75*this.level); // escalates
      if (Math.random() < rate)
        this.sim.emit(origin[0]+e.at[0]+(Math.random()-.5)*.03,
                      origin[1]+e.at[1], origin[2]+e.at[2],
                      0, -0.05*(1+this.level), 0.01);
    }
    return this.sim.step(dt, origin[1]-0.91); // floor at feet
  }
}
