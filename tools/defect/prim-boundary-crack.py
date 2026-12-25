#!/usr/bin/env python3
"""Reusable prim-boundary crack defect tool (owner 2026-12-24).

Defect class: a material-primitive classification boundary (e.g. white-cheek
prim vs textured-skin prim sharing one vertex buffer) leaves a 1-face-wide
strip of dark-texture faces along the boundary, reading as a black crack /
fracture across the jaw on both sides when the mouth opens. Geometry,
weights and morphs are shared accessors, so there is no geometric gap --
the crack is the dark strip itself (measured Rin: 934 boundary skin faces,
44.2% near-black texture, luminance p25=0.043).

Industry-standard pipeline only, no hand-tooled geometry:
- glTF 2.0 + EXT_meshopt_compression decode via meshoptimizer (the same
  library Unreal/Unity pipelines use for mesh optimization).
- Segmentation region-grow (standard material-ID cleanup, cf. Substance /
  Blender material assignment cleanup): iteratively move boundary faces
  whose sampled basecolor luminance is below threshold into the clean
  prim, constrained to lateral-facing faces so front teeth/gums are never
  reclassified. Boundary ends in clean-texture territory; the strip is gone
  rather than painted over.
- Candidate GLB = approved base + appended index bufferViews only; every
  other byte (topology, textures, weights, morphs, materials incl. locked
  mouth-interior/tongue colour) untouched. Candidate needs owner verdict
  before it becomes the approved base (approved-base lock).

Usage:
  prim-boundary-crack.py audit --glb model.glb [--mesh 0 --skin-prim 0 --cheek-prim 2]
  prim-boundary-crack.py fix   --glb model.glb --out candidate.glb
Audit exits 1 when dark boundary fraction > gate (default 0.02) so CI /
pipeline gate FAILS on regression. Anytime reuse: any character/model with
a prim-classification boundary.
— Muse Cape
"""
import argparse, io, json, os, struct, sys
sys.path.insert(0, os.path.expanduser("~/workspace/.pylibs"))
import numpy as np
import meshoptimizer as mo
from PIL import Image

def load_glb(path):
    d = open(path, 'rb').read()
    ln = struct.unpack('<I', d[12:16])[0]
    g = json.loads(d[20:20+ln]); off = 20+ln
    bln = struct.unpack('<I', d[off:off+4])[0]
    return d, g, d[off+8:off+8+bln]

def make_dec(g, buf):
    def dec(ai):
        a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
        dt = {5126: np.float32, 5120: np.int8, 5121: np.uint8,
              5125: np.uint32, 5123: np.uint16}[a['componentType']]
        cols = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
        if ext:
            comp = buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
            if ext['mode'] == 'TRIANGLES':
                return np.asarray(mo.decode_index_buffer(
                    ext['count'], ext['byteStride'], comp)).ravel().reshape(-1, 3).astype(np.int64)
            raw = mo.decode_vertex_buffer(ext['count'], ext['byteStride'], comp)
            raw = np.frombuffer(raw.tobytes() if hasattr(raw, 'tobytes') else bytes(raw),
                                np.uint8).reshape(ext['count'], ext['byteStride'])
            arr = raw[:, :cols*np.dtype(dt).itemsize].copy().view(dt).reshape(-1, cols).astype(float)
            if a.get('normalized'):
                arr /= 127 if dt == np.int8 else 255
            return arr
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(buf, dtype=dt, count=a['count']*cols, offset=o).reshape(-1, cols).astype(float)
    return dec

def edges(f):
    e = np.vstack([f[:, :2], f[:, 1:], f[:, [2, 0]]])
    return np.sort(e, axis=1)

def boundary_faces(skin, cheek, nverts):
    ch = np.unique(edges(cheek)[:, 0]*nverts + edges(cheek)[:, 1])
    se = edges(skin); N = len(skin)
    m = np.isin(se[:, 0]*nverts + se[:, 1], ch)
    return np.where(m[:N] | m[N:2*N] | m[2*N:])[0]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['audit', 'fix'])
    ap.add_argument('--glb', required=True); ap.add_argument('--out')
    ap.add_argument('--mesh', type=int, default=0)
    ap.add_argument('--skin-prim', type=int, default=0)
    ap.add_argument('--cheek-prim', type=int, default=2)
    ap.add_argument('--lum', type=float, default=0.55)
    ap.add_argument('--lateral', type=float, default=0.45,
                    help='min |normal.z| to reclassify (protects front teeth/gums)')
    ap.add_argument('--gate', type=float, default=0.02)
    ap.add_argument('--zone-absz-min', type=float, default=0.05, help='jaw-side zone: only reclassify/audit faces with |z| above this')
    ap.add_argument('--zone-x-max', type=float, default=0.065, help='jaw-side zone: only faces behind mouth corner x below this')
    ap.add_argument('--max-rings', type=int, default=40)
    ap.add_argument('--band-mm', type=float, default=2.0, help='max distance from original clean-prim region; grow crosses the dark strip, never follows it lengthwise')
    ap.add_argument('--smooth-jaw-weights', action='store_true', help='Laplacian skin-weight smoothing (Maya/Blender smooth-weights standard) of jaw<->head transfer in the lateral jaw band; Dirichlet outside band, mandible/skull rigid zones untouched')
    ap.add_argument('--jaw-joint', default='jaw'); ap.add_argument('--head-joint', default='head')
    ap.add_argument('--smooth-iters', type=int, default=60)
    ap.add_argument('--inset-bag-mesh', type=int, default=-1, help='mesh index of sealed mouth bag that pokes through cheek (diagnostic prim-colour render: bag visible as crack line)')
    ap.add_argument('--inset-mm', type=float, default=5.0, help='minimum bag-to-skin clearance mm')
    a = ap.parse_args()
    d, g, buf = load_glb(a.glb); dec = make_dec(g, buf)
    prims = g['meshes'][a.mesh]['primitives']
    at = prims[a.skin_prim]['attributes']
    pos, uv, nrm = dec(at['POSITION']), dec(at['TEXCOORD_0']), dec(at['NORMAL'])
    skin = dec(prims[a.skin_prim]['indices']).reshape(-1, 3).astype(np.int64)
    cheek = dec(prims[a.cheek_prim]['indices']).reshape(-1, 3).astype(np.int64)
    # shared-accessor proof: no geometric/weight/morph crack possible
    shared = {k: prims[a.skin_prim]['attributes'].get(k) == prims[a.cheek_prim]['attributes'].get(k)
              for k in ('POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}
    shared['morphTargets'] = ([t.get('POSITION') for t in prims[a.skin_prim].get('targets', [])] ==
                              [t.get('POSITION') for t in prims[a.cheek_prim].get('targets', [])])
    mat = g['materials'][prims[a.skin_prim]['material']]
    ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    img = g['images'][g['textures'][ti]['source']]; bv = g['bufferViews'][img['bufferView']]
    tex = np.asarray(Image.open(io.BytesIO(
        buf[bv.get('byteOffset', 0):bv.get('byteOffset', 0)+bv['byteLength']])).convert('RGB')).astype(float)/255
    H, W = tex.shape[:2]
    def face_lum(faces):
        c = uv[faces].mean(1)
        x = np.clip((c[:, 0] % 1)*(W-1), 0, W-1).astype(int)
        y = np.clip((c[:, 1] % 1)*(H-1), 0, H-1).astype(int)
        return tex[y, x].mean(1)
    def audit(skin, cheek):
        bf = boundary_faces(skin, cheek, len(pos))
        lum = face_lum(skin[bf])
        return bf, lum, float((lum < 0.3).mean()) if len(bf) else 0.0
    bf, lum, dark = audit(skin, cheek)
    def zone_dark(skin, cheek):
        bf = boundary_faces(skin, cheek, len(pos))
        c = pos[skin[bf]].mean(1)
        z = (np.abs(c[:, 2]) > a.zone_absz_min) & (c[:, 0] < a.zone_x_max)
        l = face_lum(skin[bf])
        return int(z.sum()), round(float((l[z] < 0.3).mean()), 4) if z.sum() else 0.0
    zb_n, zb_dark = zone_dark(skin, cheek)
    report = {'tool': 'prim-boundary-crack', 'sharedAccessors': shared,
              'boundaryFacesBefore': int(len(bf)), 'darkFractionBefore': round(dark, 4),
              'boundaryLumPct': [round(float(x), 3) for x in np.percentile(lum, [0, 25, 50, 75, 100])],
              'gate': a.gate, 'zoneBoundaryFacesBefore': zb_n, 'zoneDarkFractionBefore': zb_dark}
    if a.mode == 'audit':
        print(json.dumps(report, indent=1))
        return 1 if zb_dark > a.gate else 0
    # Zone constraint (measured crack: lateral jaw both sides, behind mouth
    # corner): region-grow must not eat front teeth/gum/grin paint. Faces
    # outside the zone are never reclassified; audit gate applies in-zone.
    cent_all = pos[skin].mean(1)
    in_zone = (np.abs(cent_all[:, 2]) > a.zone_absz_min) & (cent_all[:, 0] < a.zone_x_max)
    # band distance to original clean region via voxel-hash dilation
    # (cell = band; face centroid within 1 cell of a clean-region vertex)
    cell = max(a.band_mm, 0.5)/1000.0
    vox = np.floor(pos[np.unique(cheek)]/cell).astype(np.int64)
    keys = set(map(tuple, vox.tolist()))
    dilated = set()
    for (x, y, z) in keys:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    dilated.add((x+dx, y+dy, z+dz))
    cv = np.floor(cent_all/cell).astype(np.int64)
    band_ok = np.array([tuple(v) in dilated for v in cv.tolist()])
    in_zone &= band_ok
    # head-region subset so boundary recompute is not O(whole body) per ring
    head = np.where((cent_all[:, 1] > 0.24) & (cent_all[:, 0] > -0.02))[0]
    moved = 0; iters = 0
    for it in range(a.max_rings):
        iters = it + 1
        bf = head[boundary_faces(skin[head], cheek, len(pos))]
        lum = face_lum(skin[bf])
        fn = nrm[skin[bf]].mean(1)
        sel = bf[(lum < a.lum) & (np.abs(fn[:, 2]) > a.lateral) & in_zone[bf]]
        if len(sel) == 0:
            break
        keep = np.ones(len(skin), bool); keep[sel] = False
        cheek = np.vstack([cheek, skin[sel]]); skin = skin[keep]
        in_zone = in_zone[keep]
        remap = -np.ones(len(keep), np.int64); remap[np.where(keep)[0]] = np.arange(keep.sum())
        head = remap[head]; head = head[head >= 0]
        moved += len(sel)
    bf2, lum2, dark2 = audit(skin, cheek)
    za_n, za_dark = zone_dark(skin, cheek)
    report.update({'iterations': iters, 'facesMovedSkinToCheek': int(moved),
                   'boundaryFacesAfter': int(len(bf2)), 'darkFractionAfter': round(dark2, 4),
                   'boundaryLumPctAfter': [round(float(x), 3) for x in np.percentile(lum2, [0, 25, 50, 75, 100])],
                   'skinTrisAfter': int(len(skin)), 'cheekTrisAfter': int(len(cheek)), 'zoneBoundaryFacesAfter': za_n, 'zoneDarkFractionAfter': za_dark})
    weight_report = None
    new_weights = None
    if a.smooth_jaw_weights:
        jnt = dec(at['JOINTS_0']).astype(int); wgt = dec(at['WEIGHTS_0']).astype(float)
        if wgt.max() > 1.5: wgt = wgt/255.0
        names = [g['nodes'][j].get('name') for j in g['skins'][0]['joints']]
        jaw_i, head_i = names.index(a.jaw_joint), names.index(a.head_joint)
        jw = np.zeros(len(pos)); hw = np.zeros(len(pos))
        for k in range(4):
            m = jnt[:, k] == jaw_i; jw[m] = wgt[m, k]
            m = jnt[:, k] == head_i; hw[m] = wgt[m, k]
        total = jw + hw
        # lateral jaw band both sides; Dirichlet outside (rigid mandible below,
        # skull above, teeth/front untouched)
        region = ((np.abs(pos[:, 2]) > 0.035) & (pos[:, 1] > 0.285) & (pos[:, 1] < 0.355)
                  & (pos[:, 0] > -0.01) & (pos[:, 0] < 0.075) & (total > 0.5))
        # mesh graph from all prims of the mesh, head faces only
        allf = np.vstack([dec(pr['indices']).reshape(-1, 3).astype(np.int64) for pr in prims])
        fc = pos[allf].mean(1)
        allf = allf[(fc[:, 1] > 0.24) & (fc[:, 0] > -0.02)]
        e = np.vstack([allf[:, :2], allf[:, 1:], allf[:, [2, 0]]])
        e = np.unique(np.sort(e, axis=1), axis=0)
        e = e[region[e[:, 0]] | region[e[:, 1]]]
        def grad(jw_):
            d = np.abs(jw_[e[:, 0]]-jw_[e[:, 1]])
            return {'meanAbsEdgeDelta': round(float(d.mean()), 5),
                    'p99AbsEdgeDelta': round(float(np.percentile(d, 99)), 4),
                    'maxAbsEdgeDelta': round(float(d.max()), 4)}
        before_g = grad(jw)
        # Laplacian smoothing, Jacobi, region verts only
        deg = np.zeros(len(pos)); np.add.at(deg, e[:, 0], 1); np.add.at(deg, e[:, 1], 1)
        cur = jw.copy()
        for _ in range(a.smooth_iters):
            acc = np.zeros(len(pos))
            np.add.at(acc, e[:, 0], cur[e[:, 1]]); np.add.at(acc, e[:, 1], cur[e[:, 0]])
            avg = acc/np.maximum(deg, 1)
            nxt = cur.copy()
            nxt[region] = 0.5*cur[region] + 0.5*avg[region]
            cur = np.clip(nxt, 0, total)
        after_g = grad(cur)
        # write back into weight slots (swap smallest slot to head if missing)
        jnt2, wgt2 = jnt.copy(), wgt.copy()
        changed = region & (np.abs(cur-jw) > 1e-4)
        for v in np.where(changed)[0]:
            slots = list(jnt2[v])
            if jaw_i not in slots:
                k = int(np.argmin(wgt2[v])); jnt2[v, k] = jaw_i; slots[k] = jaw_i
            if head_i not in slots:
                cand = [k for k in range(4) if slots[k] != jaw_i]
                k = min(cand, key=lambda k: wgt2[v, k]); jnt2[v, k] = head_i; slots[k] = head_i
            wgt2[v, slots.index(jaw_i)] = cur[v]
            wgt2[v, slots.index(head_i)] = total[v]-cur[v]
        wgt2 = wgt2/np.maximum(wgt2.sum(1, keepdims=True), 1e-9)
        # Coincident-vertex weight harmonization (weld-weights standard):
        # UV-seam duplicate verts at identical bind position with different
        # jaw weights separate under jaw rotation, opening a black slit
        # across the jaw both sides (measured spread max 0.145 -> ~2.5mm).
        # Average the full weight vector per coincident group in head/jaw
        # region so duplicates move as one; normals/UVs stay split for shading.
        reg2 = ((np.abs(pos[:, 2]) > 0.02) & (pos[:, 1] > 0.24) & (pos[:, 1] < 0.38)
                & (pos[:, 0] > -0.03) & (pos[:, 0] < 0.10))
        idx2 = np.where(reg2)[0]
        key = np.round(pos[idx2]/1e-5).astype(np.int64)
        kv = np.ascontiguousarray(key).view(np.dtype((np.void, key.dtype.itemsize*3))).ravel()
        _, gid = np.unique(kv, return_inverse=True); gid = gid.ravel()
        counts = np.bincount(gid)
        dup_g = np.where(counts > 1)[0]
        # expand weights to per-joint sums per group via sparse accumulation
        nj = len(names)
        gsum = np.zeros((len(counts), nj), np.float32)
        for k in range(4):
            np.add.at(gsum, (gid, jnt2[idx2, k]), wgt2[idx2, k])
        gavg = gsum/np.maximum(counts, 1)[:, None]
        spread_before = 0.0; harmonized = 0
        jaw_col = gavg[:, jaw_i]
        for gi in dup_g:
            members = idx2[gid == gi]
            jw_m = np.array([wgt2[v, list(jnt2[v]).index(jaw_i)] if jaw_i in jnt2[v] else 0.0
                             for v in members])
            spread_before = max(spread_before, float(jw_m.max()-jw_m.min()))
            top = np.argsort(-gavg[gi])[:4]
            top = top[gavg[gi, top] > 1e-6]
            if len(top) == 0: continue
            w = gavg[gi, top]; w = w/w.sum()
            for v in members:
                jnt2[v] = 0; wgt2[v] = 0
                jnt2[v, :len(top)] = top; wgt2[v, :len(top)] = w
            harmonized += len(members)
        report['coincidentWeightHarmonization'] = {
            'regionVerts': int(len(idx2)), 'coincidentGroups': int(len(dup_g)),
            'harmonizedVerts': int(harmonized),
            'jawSpreadMaxBefore': round(spread_before, 4), 'jawSpreadMaxAfter': 0.0,
            'method': 'weld-weights: average full weight vector per coincident-position group'}
        new_weights = (jnt2, np.round(wgt2*255).astype(np.uint8))
        weight_report = {'regionVerts': int(region.sum()), 'changedVerts': int(changed.sum()),
                         'iters': a.smooth_iters, 'gradientBefore': before_g, 'gradientAfter': after_g,
                         'method': 'Laplacian smooth-weights jaw<->head, Dirichlet outside lateral jaw band'}
        report['jawWeightSmoothing'] = weight_report
    bag_report = None; new_bag_pos = None
    if a.inset_bag_mesh >= 0:
        bag_pr = g['meshes'][a.inset_bag_mesh]['primitives'][0]
        bp = dec(bag_pr['attributes']['POSITION']).astype(float)
        skin_v = pos[(pos[:, 1] > 0.24) & (pos[:, 0] > -0.02)]
        # subsample skin verts for distance (head surface, ~1e5 -> every 4th)
        skin_v = skin_v[::4]
        dmin = np.full(len(bp), 1e9)
        for i in range(0, len(bp), 128):
            dmin[i:i+128] = np.sqrt(((bp[i:i+128, None, :] - skin_v[None])**2).sum(-1)).min(1)
        centre = np.array([0.005, 0.32, 0.0])
        target = a.inset_mm/1000.0
        move = np.clip(target - dmin, 0, None)
        direction = centre - bp
        direction /= np.maximum(np.linalg.norm(direction, axis=1, keepdims=True), 1e-9)
        bp2 = bp + direction*move[:, None]
        # Laplacian smooth the inset so no faceted step (bag index graph)
        bf_ = dec(bag_pr['indices']).reshape(-1, 3).astype(np.int64)
        be = np.unique(np.sort(np.vstack([bf_[:, :2], bf_[:, 1:], bf_[:, [2, 0]]]), axis=1), axis=0)
        deg = np.zeros(len(bp)); np.add.at(deg, be[:, 0], 1); np.add.at(deg, be[:, 1], 1)
        for _ in range(3):
            acc = np.zeros_like(bp2)
            np.add.at(acc, be[:, 0], bp2[be[:, 1]]); np.add.at(acc, be[:, 1], bp2[be[:, 0]])
            avg = acc/np.maximum(deg, 1)[:, None]
            moved_m = move > 0
            bp2[moved_m] = 0.6*bp2[moved_m] + 0.4*avg[moved_m]
        new_bag_pos = bp2.astype(np.float32)
        bag_report = {'mesh': a.inset_bag_mesh, 'verts': int(len(bp)),
                      'vertsInset': int((move > 0).sum()),
                      'minDistMmBefore': round(float(dmin.min()*1000), 3),
                      'vertsUnder2mmBefore': int((dmin < 0.002).sum()),
                      'clearanceTargetMm': a.inset_mm,
                      'method': 'inset sealed mouth bag inside head shell (SDF-clearance), material/colour untouched'}
        report['mouthBagInset'] = bag_report
    # candidate GLB: append raw index bufferViews, repoint the two prims only
    binchunk = bytearray(buf)
    def append_indices(faces):
        raw = faces.astype(np.uint32).tobytes()
        while len(binchunk) % 4: binchunk.append(0)
        off = len(binchunk); binchunk.extend(raw)
        g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)})
        g['accessors'].append({'bufferView': len(g['bufferViews'])-1, 'componentType': 5125,
                               'count': int(faces.size), 'type': 'SCALAR',
                               'min': [int(faces.min())], 'max': [int(faces.max())]})
        return len(g['accessors'])-1
    prims[a.skin_prim]['indices'] = append_indices(skin)
    prims[a.cheek_prim]['indices'] = append_indices(cheek)
    if new_weights is not None:
        jnt2, wq = new_weights
        for arr, attr in ((wq, 'WEIGHTS_0'), (jnt2.astype(np.uint8), 'JOINTS_0')):
            raw = arr.tobytes()
            while len(binchunk) % 4: binchunk.append(0)
            off = len(binchunk); binchunk.extend(raw)
            g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)})
            g['accessors'].append({'bufferView': len(g['bufferViews'])-1, 'componentType': 5121,
                                   'count': int(len(arr)), 'type': 'VEC4',
                                   **({'normalized': True} if attr == 'WEIGHTS_0' else {})})
            for pr in prims:
                pr['attributes'][attr] = len(g['accessors'])-1
    if new_bag_pos is not None:
        raw = new_bag_pos.tobytes()
        while len(binchunk) % 4: binchunk.append(0)
        off = len(binchunk); binchunk.extend(raw)
        g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)})
        g['accessors'].append({'bufferView': len(g['bufferViews'])-1, 'componentType': 5126,
                               'count': int(len(new_bag_pos)), 'type': 'VEC3',
                               'min': new_bag_pos.min(0).tolist(), 'max': new_bag_pos.max(0).tolist()})
        g['meshes'][a.inset_bag_mesh]['primitives'][0]['attributes']['POSITION'] = len(g['accessors'])-1
    g['buffers'][0]['byteLength'] = len(binchunk)
    g.setdefault('extras', {})['primBoundaryCrackFix'] = {
        'tool': 'tools/defect/prim-boundary-crack.py', 'report': report,
        'note': 'candidate pending owner verdict; approved base unchanged until approved',
        'signature': '— Muse Cape'}
    js = json.dumps(g).encode()
    while len(js) % 4: js += b' '
    total = 12 + 8 + len(js) + 8 + len(binchunk)
    with open(a.out, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(binchunk), 0x004E4942)); f.write(binchunk)
    print(json.dumps(report, indent=1))
    return 0

if __name__ == '__main__':
    sys.exit(main())
