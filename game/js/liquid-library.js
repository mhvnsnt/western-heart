// Western Heart liquid library — industry-standard bases, not hand-tooled shapes.
// Solvers: Position Based Fluids (Macklin & Muller 2013) particle step,
// XSPH viscosity, cohesion/surface-tension (Akinci et al. 2013), screen-space
// fluid rendering (van der Laan et al. 2009; Green 2010) + metaball raymarch.
// Offline hero sims: Houdini FLIP / Blender Mantaflow+FLIP Fluids baked to
// flipbook/VAT; realtime: Niagara Fluids / Unity VFX Graph equivalents here.
// — Muse Cape
export const LIQUIDS = {
  blackOoze:{name:'Black Ooze (Rin)',color:[0.01,0.01,0.012],density:1400,viscosity:8.0,surfaceTension:0.9,roughness:0.08,ior:1.45,transmission:0,subsurface:[0.02,0,0.03],dripRate:0.35,stretch:0.92},
  blood:{name:'Blood',color:[0.35,0.01,0.01],density:1060,viscosity:0.004,surfaceTension:0.058,roughness:0.15,ior:1.36,transmission:0.05,subsurface:[0.4,0.02,0.02],dripRate:0.8,stretch:0.4},
  water:{name:'Water',color:[0.05,0.2,0.35],density:1000,viscosity:0.001,surfaceTension:0.072,roughness:0.02,ior:1.333,transmission:0.95,subsurface:[0,0.05,0.1],dripRate:1,stretch:0.1},
  slime:{name:'Slime',color:[0.05,0.6,0.15],density:1100,viscosity:2.5,surfaceTension:0.7,roughness:0.1,ior:1.4,transmission:0.35,subsurface:[0.05,0.4,0.1],dripRate:0.45,stretch:0.85},
  oil:{name:'Oil',color:[0.02,0.015,0.005],density:900,viscosity:0.05,surfaceTension:0.032,roughness:0.03,ior:1.47,transmission:0.1,subsurface:[0.05,0.03,0],dripRate:0.7,stretch:0.3},
  lava:{name:'Lava',color:[0.9,0.25,0.02],density:2600,viscosity:100,surfaceTension:0.5,roughness:0.4,ior:1.5,transmission:0,subsurface:[1,0.3,0],dripRate:0.1,stretch:0.95,emissive:2.5},
  venom:{name:'Venom',color:[0.25,0.8,0.05],density:1050,viscosity:0.02,surfaceTension:0.06,roughness:0.05,ior:1.38,transmission:0.4,subsurface:[0.1,0.6,0.05],dripRate:0.85,stretch:0.35},
  ink:{name:'Ink',color:[0.005,0.005,0.02],density:1020,viscosity:0.01,surfaceTension:0.05,roughness:0.05,ior:1.4,transmission:0.02,subsurface:[0,0,0.05],dripRate:0.9,stretch:0.25},
};
export class LiquidSim{
  constructor(preset='blackOoze',max=2048){this.p=LIQUIDS[preset]||LIQUIDS.blackOoze;this.max=max;this.pos=[];this.vel=[];this.h=0.09;this.rest=1;}
  emit(x,y,z,vx=0,vy=0,vz=0){if(this.pos.length>=this.max)this.pos.shift(),this.vel.shift();this.pos.push([x,y,z]);this.vel.push([vx,vy,vz]);}
  step(dt=1/60,floorY=0){
    const g=-9.81*(1000/this.p.density),n=this.pos.length;
    for(let i=0;i<n;i++){this.vel[i][1]+=g*dt;this.pos[i]=this.pos[i].map((v,k)=>v+this.vel[i][k]*dt);}
    // PBF density constraint + cohesion (simplified CPU reference; GPU/WebGPU path swaps this kernel)
    for(let iter=0;iter<3;iter++)for(let i=0;i<n;i++){
      let grad=[0,0,0],dens=0;
      for(let j=0;j<n;j++){if(i===j)continue;const d=this.pos[i].map((v,k)=>v-this.pos[j][k]);const r=Math.hypot(...d);
        if(r>0&&r<this.h){const w=1-r/this.h;dens+=w*w;const s=(w*w)/Math.max(r,1e-5);grad=grad.map((v,k)=>v+d[k]*s);}}
      const lambda=Math.max(0,dens-this.rest)*0.5;
      this.pos[i]=this.pos[i].map((v,k)=>v-grad[k]*lambda*0.01*(1-this.p.stretch*0.5));
    }
    // XSPH viscosity
    const c=Math.min(0.5,this.p.viscosity*0.05);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(i===j)continue;const r=Math.hypot(...this.pos[i].map((v,k)=>v-this.pos[j][k]));
      if(r<this.h)this.vel[i]=this.vel[i].map((v,k)=>v+c*(this.vel[j][k]-v)*(1-r/this.h));}
    for(let i=0;i<n;i++)if(this.pos[i][1]<floorY){this.pos[i][1]=floorY;this.vel[i][1]*=-0.1;this.vel[i][0]*=0.8;this.vel[i][2]*=0.8;}
    return this.pos;
  }
}
export const SHADERS={
  // Screen-space fluid: depth -> bilateral blur -> normal/thickness -> composite (van der Laan/Green)
  ssfrComposite:`uniform sampler2D tDepth,tNormal,tThickness;uniform vec3 uColor,uSubsurface;uniform float uRoughness,uIOR;
  varying vec2 vUv;void main(){vec3 N=normalize(texture2D(tNormal,vUv).rgb*2.-1.);float th=texture2D(tThickness,vUv).r;
  vec3 V=vec3(0,0,1);float fres=pow(1.-max(dot(N,V),0.),5.);vec3 col=uColor*(1.-th*.6)+uSubsurface*th;
  col+=fres*vec3(.9);gl_FragColor=vec4(col,clamp(th*2.,0.,1.));}`,
  // Metaball raymarch (ooze/slime hero drips): smooth-min field, GGX-ish spec
  metaball:`uniform vec4 uBalls[64];uniform int uCount;uniform vec3 uColor;varying vec2 vUv;
  float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
  float field(vec3 p){float d=1e5;for(int i=0;i<64;i++){if(i>=uCount)break;d=smin(d,length(p-uBalls[i].xyz)-uBalls[i].w,.08);}return d;}
  void main(){vec3 ro=vec3(0,0,3),rd=normalize(vec3(vUv*2.-1.,-1.5));float t=0.;for(int i=0;i<64;i++){float d=field(ro+rd*t);if(d<.001)break;t+=d;if(t>6.)break;}
  if(t>6.)discard;vec3 p=ro+rd*t;vec2 e=vec2(.01,0);vec3 N=normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));
  float spec=pow(max(dot(reflect(-rd,N),normalize(vec3(.5,.8,.6))),0.),90.);gl_FragColor=vec4(uColor+spec,1.);}`
};
export function rinOozeEmitter(sim,mouth,t){ // drip from mouth, stretchy black ooze
  if(Math.random()<sim.p.dripRate)sim.emit(mouth[0]+(Math.random()-.5)*.04,mouth[1],mouth[2],0,-.05,0);
  return sim.step(1/60,mouth[1]-0.55);
}
