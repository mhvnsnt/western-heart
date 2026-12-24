// Tekken-style aura — fresnel rim shell + rising particles, NOT a coating.
// Tekken 7/8 auras (Rage/Heat/devil): normal-expanded shell with fresnel
// edge alpha + scrolling flame noise + particle embers; body stays clean.
// Black aura: dark core, violet rim. LOCKED by owner 2026-12-23.
// Applied ONLY onto OWNER-APPROVED rin-approved-combined base (PR #2099,
// sha256 7c463ee8...b47b) as an after-effect: the approved GLB is never
// modified, coated, or rebaked. — Muse Cape
import * as THREE from 'three';
export function makeAura(bodyMesh, { color = [0.015, 0.0, 0.03], rim = [0.30, 0.05, 0.55], expand = 0.012 } = {}) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Vector3(...color) }, uRim: { value: new THREE.Vector3(...rim) }, uExpand: { value: expand } },
    vertexShader: `uniform float uExpand; varying vec3 vN; varying vec3 vW; varying float vY;
      #include <skinning_pars_vertex>
      void main(){ vec3 p = position + normal * uExpand; vY = position.y;
        vec4 mv = vec4(p,1.0);
        #ifdef USE_SKINNING
          mv = bindMatrix * mv;
          mv = skinMatrix * mv;
          mv = bindMatrixInverse * mv;
        #endif
        vec4 w = modelMatrix * mv; vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vW; varying float vY;
      uniform float uTime; uniform vec3 uColor; uniform vec3 uRim;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 V = normalize(cameraPosition - vW);
        float fres = pow(1.0 - abs(dot(normalize(vN), V)), 2.6);
        float flame = noise(vec2(atan(vW.z,vW.x)*6.0, vY*22.0 - uTime*2.6));
        flame *= 0.55 + 0.45*noise(vec2(vW.z*40.0, vY*30.0 - uTime*3.8));
        float a = fres * smoothstep(0.25, 0.85, flame) * 0.85;
        gl_FragColor = vec4(mix(uColor, uRim, fres*flame), a); }` });
  const shell = new THREE.SkinnedMesh(bodyMesh.geometry, mat);
  if (bodyMesh.skeleton) { shell.add(bodyMesh.skeleton.bones[0]); shell.bind(bodyMesh.skeleton); }
  shell.renderOrder = 10;
  const N = 900, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < N; i++) { const a = rnd() * Math.PI * 2, r = 0.10 + rnd() * 0.38;
    pos.set([Math.cos(a) * r * 0.45, -0.5 + rnd() * 1.15, Math.sin(a) * r], i * 3); seed[i] = rnd(); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `attribute float aSeed; uniform float uTime; varying float vA;
      void main(){ vec3 p = position; float cyc = fract(aSeed + uTime*0.14*(0.6+aSeed));
        p.y = -0.5 + cyc*1.25; p.x += sin(uTime*2.0+aSeed*40.0)*0.02; p.z += cos(uTime*1.7+aSeed*31.0)*0.02;
        vA = (1.0-cyc) * smoothstep(0.0, 0.15, cyc);
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_PointSize = (3.0 + aSeed*9.0) * (1.2 / -mv.z);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5;
      float a = smoothstep(0.5, 0.05, length(d)) * vA * 0.55;
      gl_FragColor = vec4(vec3(0.05,0.01,0.10), a); }` });
  const pts = new THREE.Points(pg, pm); pts.renderOrder = 11;
  const group = new THREE.Group(); group.add(shell, pts);
  group.userData.update = t => { mat.uniforms.uTime.value = t; pm.uniforms.uTime.value = t; };
  group.userData.setEnabled = on => { group.visible = !!on; };
  group.name = 'rin_locked_aura';
  return group;
}
export const rinAura = body => makeAura(body);
