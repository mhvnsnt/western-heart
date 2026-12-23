/* Kusaregedo sprite animation for Burger forms — Muse Cape.
 * Real Samurai Shodown V Kusaregedo frames (H MUGEN build, community-decoded)
 * packed by tools/anim/kusaregedo_convert.py. No donor substitution: moves
 * without a Kusaregedo source carry no sprite_anim and stay procedural.
 * Timing: sprite action ticks are warped onto the move's WH
 * startup+active+recovery (SSVI frame data + MUGEN totals), so the active
 * Clsn1 frames land inside the move's active window. */
let _data = null, _tex = null, _loading = null;

export function loadKusaregedo(THREE, base = 'assets/anim/kusaregedo/') {
  if (_data && _tex) return Promise.resolve(true);
  if (_loading) return _loading;
  _loading = Promise.all([
    fetch(base + 'kusaregedo.json').then(r => r.json()),
    new Promise((res, rej) => new THREE.TextureLoader().load(
      base + 'kusaregedo-sheet.png', t => { t.magFilter = THREE.NearestFilter; res(t); }, undefined, rej)),
  ]).then(([d, t]) => { _data = d; _tex = t; return true; })
    .catch(() => false);
  return _loading;
}

/** Frame for `actionId` at normalised move time t01 (0..1 over startup+active+recovery). */
export function kusaregedoFrame(actionId, t01) {
  const act = _data && _data.actions[String(actionId)];
  if (!act) return null;
  const total = Math.max(act.ticks, 1);
  let want = Math.min(Math.max(t01, 0), 0.999) * total, acc = 0;
  for (const f of act.frames) {
    acc += Math.max(f.ticks, 0);
    if (want < acc || f === act.frames[act.frames.length - 1]) return f;
  }
  return act.frames[act.frames.length - 1];
}

/** Attack boxes (WH metres, origin at feet, +x forward) active at t01. */
export function kusaregedoHitboxes(actionId, t01) {
  const f = kusaregedoFrame(actionId, t01);
  return f ? f.clsn1 : [];
}

/** THREE plane billboard overlay; call update(move, stateT, facing) per frame. */
export class KusaregedoSprite {
  constructor(THREE) {
    this.THREE = THREE;
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat);
    this.mesh.visible = false;
    this.mesh.renderOrder = 5;
    loadKusaregedo(THREE);
  }
  update(move, stateT, facing = 1) {
    const m = move && /^kusaregedo:(\d+)$/.exec(move.sprite_anim || '');
    if (!m || !_data || !_tex) { this.mesh.visible = false; return false; }
    const dur = (move.startup || 0) + (move.active || 0) + (move.recovery || 0);
    if (!(dur > 0) || stateT > dur) { this.mesh.visible = false; return false; }
    const f = kusaregedoFrame(+m[1], stateT / dur);
    if (!f || !f.rect) { this.mesh.visible = false; return false; }
    const [sx, sy, w, h] = f.rect, [sw, sh] = _data.sheet_size;
    if (this.mat.map !== _tex) { this.mat.map = _tex.clone(); this.mat.map.needsUpdate = true; }
    const tex = this.mat.map;
    tex.repeat.set(w / sw, h / sh);
    tex.offset.set(sx / sw, 1 - (sy + h) / sh);
    const px = _data.px_per_m;
    this.mesh.scale.set((w / px) * facing, h / px, 1);
    // axis = sprite origin (feet); centre the plane on it
    this.mesh.position.set(((w / 2 - f.axis[0]) / px) * facing, f.axis[1] / px - h / px / 2 + h / px, 0.05);
    this.mesh.visible = true;
    return true;
  }
}
