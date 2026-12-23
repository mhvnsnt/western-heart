/* Kusaregedo 3D for Burger forms — Muse Cape.
 * Bridge model: sprite-relief mesh + 13-bone rig + clips timed to real
 * SSV actions (tools/anim/kusaregedo_3d_build.py). Swap-ready: replace
 * kusaregedo-3d.glb with Tripo/Hunyuan + UniRig model using same bone/clip
 * names and this runtime needs no changes. Falls back to sprite billboard
 * (kusaregedo-sprite.js) for actions without a 3D clip. */
export const KUSAREGEDO_ACTION_CLIP = {
  5: 'stance', 12: 'walk', 200: 'ground_slap', 240: 'bone_slash',
  460: 'tongue_lash', 800: 'throw', 1100: 'heretic_brand',
  1200: 'vomit', 3100: 'flying_head',
};
export const KUSAREGEDO_FORMS = {
  'burger-speed-demon': { scale: 0.82, tempo: 1.25 },
  'burger-the-mouth': { scale: 1.0, tempo: 0.91 },
  'burger-demon': { scale: 1.22, tempo: 1.0 },
};
export function kusaregedoClipForMove(move) {
  const m = move && /^kusaregedo:(\d+)$/.exec(move.sprite_anim || '');
  return m ? (KUSAREGEDO_ACTION_CLIP[+m[1]] || null) : null;
}
/** THREE loader; GLTFLoader passed in to match game module style. */
export class Kusaregedo3D {
  constructor(THREE, GLTFLoader, base = 'assets/anim/kusaregedo/') {
    this.THREE = THREE; this.ready = false; this.current = null;
    this.group = new THREE.Group(); this.group.visible = false;
    new GLTFLoader().load(base + 'kusaregedo-3d.glb', (g) => {
      this.model = g.scene; this.group.add(g.scene);
      this.mixer = new THREE.AnimationMixer(g.scene);
      this.actions = {};
      for (const clip of g.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
      this.ready = true;
    }, undefined, () => { this.ready = false; });
  }
  /** Play clip for a yokai move; returns false -> caller uses sprite fallback. */
  playMove(move, formId, facing = 1) {
    const name = kusaregedoClipForMove(move);
    if (!this.ready || !name || !this.actions[name]) { this.group.visible = false; return false; }
    const form = KUSAREGEDO_FORMS[formId] || { scale: 1, tempo: 1 };
    const dur = (move.startup || 0) + (move.active || 0) + (move.recovery || 0);
    const act = this.actions[name];
    if (this.current !== act) {
      this.mixer.stopAllAction(); act.reset();
      act.setLoop(this.THREE.LoopOnce); act.clampWhenFinished = true; act.play();
      this.current = act;
    }
    // warp clip onto move startup+active+recovery so hit window aligns
    if (dur > 0) act.timeScale = (act.getClip().duration / dur) * form.tempo;
    this.group.scale.set(form.scale * facing, form.scale, form.scale);
    this.group.visible = true;
    return true;
  }
  update(dt) { if (this.ready && this.mixer) this.mixer.update(dt); }
  hide() { this.group.visible = false; this.current = null; }
}
