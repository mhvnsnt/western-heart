/* WESTERN HEART — Inferno fire RENDERER (hybrid GPU, no flat cards)
   Owner Dec 27 2026: broadcast-wrestling fire looks better than the flat panel;
   upgrade even more — best most-optimized fire we can get in-game.
   Research verdict (docs/INFERNO-FIRE-RENDERER-2026-12-27.md):
   shipped AAA fire = baked-sim flipbooks layered over shader volume.
   WebGL2 baseline (Xbox Edge / mobile), zero CPU particle update:
   1. Trench shells: 3 nested extruded ribbons/side merged, flow-noise
      erosion + blackbody gradient shader — real parallax volume,
      never a flat card edge.            (1 draw call)
   2. Hero flame sprites: deterministic GPU-looped instanced quads,
      cylindrical billboard, 3 depth rows, procedural fbm flame body
      (flipbook-grade detail without a 16MB sheet; sheet can drop in
      via uSheet later).                  (1 draw call)
   3. Smoke: instanced soft billboards, normal blending, dark
      occlusion behind bright core.       (1 draw call)
   4. Embers: GPU-looped stretched points. (1 draw call)
   5. Trench bed emissive + 4 flickering point lights (no shadows).
   Heights come from inferno-fire.js segmentFlameHeight — visual ==
   gameplay truth, 16 local segments. Pure layout helpers exported
   for Node tests; THREE passed in (no top-level import). */

export const FIRE_TIERS = Object.freeze({
  high: Object.freeze({ flames: 320, smoke: 80, embers: 1400, shells: 3, lights: 4 }),
  mid: Object.freeze({ flames: 176, smoke: 44, embers: 640, shells: 3, lights: 4 }),
  low: Object.freeze({ flames: 112, smoke: 24, embers: 320, shells: 2, lights: 2 }),
});
export function fireTier(isMobile, dpr = 1) {
  if (!isMobile) return 'high';
  return dpr > 1.5 ? 'mid' : 'low';
}
/* Perimeter point for segment s (0..15, 4/side) around a square
   trench of half-size `half`, t along the side 0..1. */
export function trenchPoint(half, segment, t) {
  const side = Math.floor(segment / 4) % 4, u = ((segment % 4) + t) / 4 * 2 - 1;
  return side === 0 ? [u * half, half] : side === 1 ? [half, -u * half]
    : side === 2 ? [-u * half, -half] : [-half, u * half];
}
export const FIRE_DRAW_CALLS = 6; // shells+flames+smoke+embers+bed+spill

const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return v;}
vec3 blackbody(float t){ // dark red -> orange -> yellow -> white core
 vec3 c=mix(vec3(.25,.02,0.),vec3(.9,.18,.01),smoothstep(0.,.45,t));
 c=mix(c,vec3(1.,.55,.08),smoothstep(.4,.72,t));
 c=mix(c,vec3(1.,.85,.35),smoothstep(.7,.9,t));
 return mix(c,vec3(1.,.98,.9),smoothstep(.88,1.,t));}`;

export function createInfernoFire(THREE, { half = 4.6, tier = 'high', heights = null } = {}) {
  if (!THREE?.ShaderMaterial) throw new Error('inferno-fire-renderer: THREE required');
  const cfg = FIRE_TIERS[tier] || FIRE_TIERS.high;
  const group = new THREE.Group(); group.name = 'inferno-fire';
  const uTime = { value: 0 }, uHeat = { value: 0.35 };
  const uHeights = { value: new Float32Array(16).fill(1) };
  if (heights) uHeights.value.set(heights.slice(0, 16));
  const shared = { uTime, uHeat, uHeights };

  /* 1 — nested trench shells (merged ribbons, per-vertex segment) */
  {
    const pos = [], seg = [], uv = [], idx = []; let v = 0;
    for (let sh = 0; sh < cfg.shells; sh++) {
      const inset = sh * 0.16, hh = half - inset;
      for (let s = 0; s < 16; s++) for (let k = 0; k <= 4; k++) {
        const [x, z] = trenchPoint(hh, s, k / 4);
        pos.push(x, 0, z, x, 1, z); seg.push(s, s); uv.push((s + k / 4) / 4, 0, (s + k / 4) / 4, 1);
        if (k < 4 || s < 15) { const a = v + (s * 5 + k) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      v += 16 * 5 * 2;
      // close the loop seam
      const a = v - 2, b = v - 16 * 5 * 2; idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeg', new THREE.Float32BufferAttribute(seg, 1));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared }, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute float aSeg; uniform float uTime,uHeights[16];
        varying vec2 vUv; varying float vSeg,vH;
        void main(){vUv=uv;vSeg=aSeg;float h=uHeights[int(aSeg+0.5)];vH=h;
        vec3 p=position; float sway=sin(uTime*2.1+aSeg*1.7+uv.x*9.)*0.06*uv.y*h;
        p.x+=sway; p.z+=cos(uTime*1.7+aSeg)*0.05*uv.y*h; p.y*=h;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uTime,uHeat; varying vec2 vUv; varying float vSeg,vH;
        ${NOISE}
        void main(){ vec2 p=vec2(vUv.x*26., vUv.y*1.9-uTime*0.85);
        float n=fbm(p+fbm(p*1.7+uTime*0.12)*1.4);
        float body=(1.-vUv.y*1.25)+ (n-0.5)*1.5;
        float a=smoothstep(0.02,0.42,body)*(1.-smoothstep(.75,1.,vUv.y));
        if(a<0.004) discard;
        float t=clamp(body*0.85+uHeat*0.35,0.,1.);
        gl_FragColor=vec4(blackbody(t)*(0.55+uHeat*0.75), a*0.08); }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 10; mesh.frustumCulled = false;
    group.add(mesh);
  }

  /* instanced billboard layer factory (flames + smoke) */
  function billboards(count, frag, blending, order, sizeMul, lift = 0) {
    const base = new THREE.PlaneGeometry(1, 1); base.translate(0, 0.5, 0);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
    const seed = new Float32Array(count * 4), place = new Float32Array(count * 3);
    let s = 1234567; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < count; i++) {
      const segment = i % 16, row = i % 3, t = rnd();
      const [x, z] = trenchPoint(half - row * 0.22, segment, t);
      place.set([x, row * 0.05, z], i * 3);
      seed.set([rnd(), 0.75 + rnd() * 0.7, segment, sizeMul * (0.8 + rnd() * 0.55)], i * 4);
    }
    g.setAttribute('aPlace', new THREE.InstancedBufferAttribute(place, 3));
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
    g.instanceCount = count;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared, uLift: { value: lift } }, transparent: true, depthWrite: false, blending,
      vertexShader: `attribute vec3 aPlace; attribute vec4 aSeed;
        uniform float uTime,uLift,uHeights[16]; varying vec2 vUv; varying float vLife,vSeg;
        void main(){ vUv=uv; vSeg=aSeed.z;
        float h=uHeights[int(aSeed.z+0.5)];
        float life=fract(uTime*0.55*aSeed.y+aSeed.x*7.31); vLife=life;
        float grow=smoothstep(0.,.18,life)*(1.-smoothstep(.62,1.,life)*0.55);
        vec3 c=aPlace; c.y+=uLift*h+life*h*0.72;
        c.x+=sin(uTime*1.9+aSeed.x*40.+life*5.)*0.09*life;
        vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
        vec3 p=c+right*position.x*aSeed.w*(0.55+h*0.34)*grow
                 +vec3(0.,position.y*aSeed.w*h*(0.72+fract(aSeed.x*13.7)*0.62)*grow,0.);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: frag,
    });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = order; mesh.frustumCulled = false;
    group.add(mesh); return mesh;
  }
  /* 2 — hero flames */
  billboards(cfg.flames, `uniform float uTime,uHeat; varying vec2 vUv; varying float vLife,vSeg;
    ${NOISE}
    void main(){ vec2 p=vUv-vec2(.5,0.);
    float n=fbm(vec2(vUv.x*3.2+vSeg*7.7, vUv.y*2.4-uTime*1.35+vLife*2.));
    float lean=(n-0.5)*0.55*vUv.y+sin(uTime*2.3+vSeg*9.1)*0.05*vUv.y;
    float width=0.38*pow(1.-vUv.y,0.72)*(0.5+n*1.05);
    float body=1.-abs(p.x-lean)/max(width,0.001);
    body-=smoothstep(.62,.95,fbm(vUv*vec2(5.,3.)+vSeg*3.3-uTime*0.7))*0.55*vUv.y;
    float a=smoothstep(0.,0.85,body)*(1.-smoothstep(.55,1.,vUv.y+n*0.25));
    a*=smoothstep(0.,.12,vLife)*(1.-smoothstep(.8,1.,vLife));
    if(a<0.004) discard;
    float t=clamp(body*0.62+(1.-vUv.y)*0.34+uHeat*0.22-vLife*0.3,0.,0.94);
    gl_FragColor=vec4(blackbody(t)*(0.8+uHeat*1.0), a*0.5); }`,
    THREE.AdditiveBlending, 12, 0.85);
  /* 3 — smoke (dark, occludes behind core) */
  billboards(cfg.smoke, `uniform float uTime; varying vec2 vUv; varying float vLife,vSeg;
    ${NOISE}
    void main(){ float d=length(vUv-vec2(.5,.45));
    float n=fbm(vUv*3.4+vSeg*5.3+vec2(0.,-uTime*0.22));
    float a=smoothstep(.5,.08,d+n*0.16)*0.15*smoothstep(0.,.35,vUv.y)*smoothstep(.15,.5,vLife)*(1.-vLife);
    if(a<0.004) discard;
    gl_FragColor=vec4(mix(vec3(.05,.04,.04),vec3(.16,.13,.12),n),a); }`,
    THREE.NormalBlending, 9, 1.25, 0.85);

  /* 4 — embers */
  {
    const n = cfg.embers, place = new Float32Array(n * 3), seed = new Float32Array(n * 4);
    let s = 987654; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < n; i++) {
      const segment = i % 16, [x, z] = trenchPoint(half - rnd() * 0.4, segment, rnd());
      place.set([x, 0, z], i * 3); seed.set([rnd(), 0.6 + rnd(), segment, 1 + rnd() * 2.2], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(place, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aSeed; uniform float uTime,uHeights[16]; varying float vL;
        void main(){ float h=uHeights[int(aSeed.z+0.5)];
        float life=fract(uTime*0.32*aSeed.y+aSeed.x*9.17); vL=life;
        vec3 p=position; p.y+=life*(h+1.6);
        p.x+=sin(life*12.+aSeed.x*60.)*0.16*life; p.z+=cos(life*9.+aSeed.x*44.)*0.16*life;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_PointSize=aSeed.w*(1.-life*0.6)*34./max(1.,-mv.z);
        gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying float vL; void main(){
        float d=length(gl_PointCoord-0.5); float a=smoothstep(.5,.05,d)*(1.-vL);
        gl_FragColor=vec4(mix(vec3(1.,.75,.25),vec3(.85,.25,.02),vL)*2.4,a); }`,
    });
    const pts = new THREE.Points(g, m); pts.renderOrder = 13; pts.frustumCulled = false;
    group.add(pts);
  }

  /* 5 — trench bed + spill + flicker lights */
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x120c0a, roughness: 0.85, metalness: 0.35, emissive: 0xff4400, emissiveIntensity: 0.22 });
  for (let side = 0; side < 4; side++) {
    const len = half * 2 + 0.7;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.46), bedMat);
    const a = side * Math.PI / 2;
    bed.position.set(Math.sin(a) * half, 0.02, Math.cos(a) * half); bed.rotation.y = a;
    group.add(bed);
  }
  const lights = [];
  for (let i = 0; i < cfg.lights; i++) {
    const L = new THREE.PointLight(0xff7722, 18, 13, 1.8);
    const a = i / cfg.lights * Math.PI * 2 + Math.PI / 4;
    L.position.set(Math.cos(a) * half * 0.92, 1.1, Math.sin(a) * half * 0.92);
    group.add(L); lights.push(L);
  }

  return {
    group, tier, drawCalls: FIRE_DRAW_CALLS, counts: { ...cfg },
    /* state: inferno-fire.js state + segmentFlameHeight fn, or raw heights[16]+heat */
    update(t, heights16, heat01 = 0.35) {
      uTime.value = t; uHeat.value = Math.max(0, Math.min(1, heat01));
      if (heights16) uHeights.value.set(heights16.slice(0, 16));
      const fl = 0.82 + 0.18 * Math.sin(t * 11.3) * Math.sin(t * 5.7 + 1.3);
      bedMat.emissiveIntensity = (0.05 + uHeat.value * 0.3) * fl;
      lights.forEach((L, i) => { L.intensity = (3 + uHeat.value * 10) * (0.8 + 0.2 * Math.sin(t * 9 + i * 2.4)); L.position.y = 0.7 + uHeat.value * 1.1; });
    },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); },
  };
}
