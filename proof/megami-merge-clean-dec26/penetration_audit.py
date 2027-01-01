#!/usr/bin/env python3
"""
Megami geometry penetration audit (read-only). Muse Fringe, 2026-12-26.

Decodes EXT_meshopt_compression + KHR_mesh_quantization GLBs, skins every
primitive in bind pose and sampled MegamiWalk/MegamiIdle frames, and measures
hair/clothes vertices inside the body reference mesh (Torso/Legs/Arms/GP/GNM
head prims of MEG_body). Signed distance = distance to closest body triangle,
signed by face-normal dot product (negative = inside). Depth = -signed dist.

Deps: numpy, trimesh, rtree, meshoptimizer (pip).
No GLB edits. Output: results.json next to this script + stdout summary.
"""
import struct, json, os, sys, time
import numpy as np
import meshoptimizer as mo
import trimesh

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16,
      5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

FILES = [
    ("default-a2-flora",
     "~/workspace/wh-megami-default-dec25/assembled/megami-wh-default-a2-flora.glb"),
    ("alternate-a1-afro",
     "~/workspace/wh-megami-default-dec25/assembled/megami-wh-alternate-a1-afro.glb"),
]
BODY_REF_MATS = {'Torso-3', 'Legs-2', 'Arms-3', 'GP_Torso-1',
                 'GP_Torso_Back-1', 'GNM glam skin (bake v1 over params v3)'}
AFRO_SUBSAMPLE = 8          # afro curl prim has 871,813 verts; measure every 8th
POSES = [(None, None, 'bind'),
         ('MegamiWalk', 0.00, 'walk_t0.000'), ('MegamiWalk', 0.3333, 'walk_t0.333'),
         ('MegamiWalk', 0.6667, 'walk_t0.667'), ('MegamiWalk', 1.00, 'walk_t1.000'),
         ('MegamiIdle', 0.00, 'idle_t0.000'), ('MegamiIdle', 1.00, 'idle_t1.000'),
         ('MegamiIdle', 2.00, 'idle_t2.000'), ('MegamiIdle', 3.00, 'idle_t3.000')]


class GLB:
    def __init__(self, path):
        d = open(path, 'rb').read()
        clen, _ = struct.unpack('<II', d[12:20])
        self.g = json.loads(d[20:20 + clen])
        off = 20 + clen
        blen, _ = struct.unpack('<II', d[off:off + 8])
        binbuf = d[off + 8:off + 8 + blen]
        self.views = []
        for bv in self.g['bufferViews']:
            ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
            if ext:
                src = binbuf[ext['byteOffset']:ext['byteOffset'] + ext['byteLength']]
                if ext['mode'] == 'ATTRIBUTES':
                    raw = mo.decode_vertex_buffer(ext['count'], ext['byteStride'],
                                                  src).tobytes()
                    f = ext.get('filter')
                    if f:
                        arr = np.frombuffer(raw, dtype=np.uint8).copy()
                        fn = {'OCTAHEDRAL': mo.decode_filter_oct,
                              'QUATERNION': mo.decode_filter_quat,
                              'EXPONENTIAL': mo.decode_filter_exp}[f]
                        raw = fn(arr, ext['count'], ext['byteStride']).tobytes()
                elif ext['mode'] == 'TRIANGLES':
                    idx = mo.decode_index_buffer(ext['count'], ext['byteStride'], src)
                    # wrapper allocates uint32/index; C writes packed stride bytes
                    raw = idx.tobytes()[:ext['count'] * ext['byteStride']]
                else:
                    raise ValueError(ext['mode'])
                self.views.append(raw)
            else:
                o = bv.get('byteOffset', 0)
                self.views.append(binbuf[o:o + bv['byteLength']])
        self.parent = {}
        for i, n in enumerate(self.g['nodes']):
            for c in n.get('children', []):
                self.parent[c] = i

    def acc(self, i):
        a = self.g['accessors'][i]
        dt, n = CT[a['componentType']], NC[a['type']]
        bv = self.g['bufferViews'][a['bufferView']]
        stride = bv.get('byteStride', dt().itemsize * n)
        raw = self.views[a['bufferView']][a.get('byteOffset', 0):]
        elem = dt().itemsize * n
        if stride == elem:
            arr = np.frombuffer(raw, dtype=dt, count=a['count'] * n)
            arr = arr.reshape(a['count'], n).copy()
        else:  # interleaved/padded (quantized POSITION stride 8, NORMAL stride 4)
            base = np.frombuffer(raw, dtype=np.uint8,
                                 count=(a['count'] - 1) * stride + elem)
            s = np.lib.stride_tricks.as_strided(
                base, shape=(a['count'], elem), strides=(stride, 1))
            arr = np.ascontiguousarray(s).view(dt).reshape(a['count'], n).copy()
        if a.get('normalized'):
            arr = arr.astype(np.float64)
            if dt == np.uint8: arr /= 255.0
            elif dt == np.uint16: arr /= 65535.0
            elif dt == np.int8: arr = np.maximum(arr / 127.0, -1.0)
            elif dt == np.int16: arr = np.maximum(arr / 32767.0, -1.0)
        return arr

    @staticmethod
    def trs(t, q, s):
        x, y, z, w = q
        R = np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M = np.eye(4); M[:3, :3] = R @ np.diag(s); M[:3, 3] = t
        return M

    def globals(self, overrides=None):
        """overrides: {node_idx: {'translation':..,'rotation':..,'scale':..}}"""
        glob = {}
        def compute(i):
            if i in glob: return glob[i]
            n = self.g['nodes'][i]
            if 'matrix' in n and not (overrides and i in overrides):
                m = np.array(n['matrix'], float).reshape(4, 4).T
            else:
                o = (overrides or {}).get(i, {})
                m = self.trs(o.get('translation', n.get('translation', [0, 0, 0])),
                             o.get('rotation', n.get('rotation', [0, 0, 0, 1])),
                             o.get('scale', n.get('scale', [1, 1, 1])))
            if i in self.parent:
                m = compute(self.parent[i]) @ m
            glob[i] = m
            return m
        for i in range(len(self.g['nodes'])):
            compute(i)
        return glob

    def anim_overrides(self, anim_name, t):
        anim = next(a for a in self.g['animations'] if a['name'] == anim_name)
        ov = {}
        for ch in anim['channels']:
            s = anim['samplers'][ch['sampler']]
            times = self.acc(s['input']).ravel().astype(float)
            vals = self.acc(s['output']).astype(float)
            interp = s.get('interpolation', 'LINEAR')
            if t <= times[0] or len(times) == 1:
                v = vals[0]
            elif t >= times[-1]:
                v = vals[-1]
            else:
                k = int(np.searchsorted(times, t) - 1)
                f = (t - times[k]) / max(times[k + 1] - times[k], 1e-9)
                if interp == 'STEP':
                    v = vals[k]
                elif ch['target']['path'] == 'rotation':  # slerp
                    a, b = vals[k], vals[k + 1]
                    dot = float(np.dot(a, b))
                    if dot < 0: b, dot = -b, -dot
                    if dot > 0.9995:
                        v = a + f * (b - a); v /= np.linalg.norm(v)
                    else:
                        th = np.arccos(np.clip(dot, -1, 1))
                        v = (np.sin((1 - f) * th) * a + np.sin(f * th) * b) / np.sin(th)
                else:
                    v = vals[k] * (1 - f) + vals[k + 1] * f
            ov.setdefault(ch['target']['node'], {})[ch['target']['path']] = v
        return ov

    def skin_prim(self, node_idx, prim, glob):
        """Return skinned world positions (meters) for one primitive."""
        n = self.g['nodes'][node_idx]
        skin = self.g['skins'][n['skin']]
        if not hasattr(self, '_jm_cache') or self._jm_glob is not glob:
            self._jm_cache, self._jm_glob = {}, glob
        if n['skin'] not in self._jm_cache:
            ibm = self.acc(skin['inverseBindMatrices']).reshape(-1, 4, 4)
            ibm = ibm.transpose(0, 2, 1)  # column-major -> row-major
            self._jm_cache[n['skin']] = np.stack(
                [glob[j] @ ibm[k] for k, j in enumerate(skin['joints'])])
        jm = self._jm_cache[n['skin']]
        pos = self.acc(prim['attributes']['POSITION']).astype(float)
        joints = self.acc(prim['attributes']['JOINTS_0']).astype(int)
        w = self.acc(prim['attributes']['WEIGHTS_0']).astype(float)
        w = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
        ph = np.concatenate([pos, np.ones((len(pos), 1))], 1)
        out = np.zeros((len(pos), 3))
        for k in range(4):
            out += w[:, k:k + 1] * np.einsum('nij,nj->ni', jm[joints[:, k]], ph)[:, :3]
        return out

    def prim_faces(self, prim):
        return self.acc(prim['indices']).ravel().astype(np.int64).reshape(-1, 3)


def signed_depth(body_mesh, face_prim, pts, pq=None):
    """depth>0 inside body. Returns depth array, nearest body-prim label idx."""
    if pq is None:
        pq = trimesh.proximity.ProximityQuery(body_mesh)
    depths = np.empty(len(pts)); labels = np.empty(len(pts), dtype=int)
    for s in range(0, len(pts), 4000):
        chunk = pts[s:s + 4000]
        closest, dist, tri = pq.on_surface(chunk)
        sign = np.sign(np.einsum('ij,ij->i', chunk - closest,
                                 body_mesh.face_normals[tri]))
        sign[sign == 0] = 1
        depths[s:s + len(chunk)] = -sign * dist
        labels[s:s + len(chunk)] = face_prim[tri]
    return depths, labels


def stats(depth_mm, labels, body_labels, ys):
    inside = depth_mm > 0
    deep = depth_mm > 5
    by_body = {}
    if deep.any():
        for li in np.unique(labels[deep]):
            by_body[body_labels[li]] = int((labels[deep] == li).sum())
    return {
        'verts_measured': int(len(depth_mm)),
        'inside_gt0mm': int(inside.sum()),
        'inside_pct': round(100 * inside.mean(), 2),
        'gt2mm': int((depth_mm > 2).sum()),
        'gt5mm_visible': int(deep.sum()),
        'gt5mm_pct': round(100 * deep.mean(), 3),
        'gt10mm': int((depth_mm > 10).sum()),
        'gt20mm': int((depth_mm > 20).sum()),
        'max_depth_mm': round(float(depth_mm.max()), 2) if len(depth_mm) else 0,
        'mean_depth_inside_mm': round(float(depth_mm[inside].mean()), 2) if inside.any() else 0,
        'p95_depth_inside_mm': round(float(np.percentile(depth_mm[inside], 95)), 2) if inside.any() else 0,
        'gt5mm_by_nearest_body_prim': by_body,
        'gt5mm_y_range_m': ([round(float(ys[deep].min()), 3),
                             round(float(np.median(ys[deep])), 3),
                             round(float(ys[deep].max()), 3)] if deep.any() else None),
    }


def audit(label, path):
    glb = GLB(os.path.expanduser(path))
    g = glb.g
    mesh_nodes = [i for i, n in enumerate(g['nodes']) if 'mesh' in n]
    parts = []
    for ni in mesh_nodes:
        n = g['nodes'][ni]
        parent_name = g['nodes'][glb.parent[ni]].get('name')
        prims = []
        for pi, prim in enumerate(g['meshes'][n['mesh']]['primitives']):
            mat = g['materials'][prim['material']]['name'] if 'material' in prim else None
            prims.append({'prim': pi, 'material': mat,
                          'verts': int(g['accessors'][prim['attributes']['POSITION']]['count']),
                          'tris': int(g['accessors'][prim['indices']]['count'] // 3)})
        kind = ('body' if parent_name == 'MEG_body' else
                'hair' if parent_name in ('MEG_flora-hair', 'MEG_afro', 'MEG_scalp_cap')
                else 'clothes')
        parts.append({'node': ni, 'parent_name': parent_name, 'kind': kind,
                      'mesh': n['mesh'], 'skin_name': g['skins'][n['skin']].get('name'),
                      'skin_joints': len(g['skins'][n['skin']]['joints']),
                      'prims': prims})
    body_part = next(p for p in parts if p['kind'] == 'body')
    print(f"\n=== {label} ===", flush=True)
    for p in parts:
        print(f" {p['parent_name']:28s} kind={p['kind']:7s} mesh{p['mesh']} "
              f"skin={p['skin_name']}({p['skin_joints']}) prims="
              f"{[(q['material'], q['verts']) for q in p['prims']]}", flush=True)

    results = {'file': os.path.basename(path), 'parts': parts, 'poses': {}}
    for anim_name, t, pose_label in POSES:
        t0 = time.time()
        glob = glb.globals(glb.anim_overrides(anim_name, t) if anim_name else None)
        # body reference mesh
        verts, faces, face_prim, body_labels = [], [], [], []
        voff = 0
        for pi, prim in enumerate(g['meshes'][body_part['mesh']]['primitives']):
            mat = g['materials'][prim['material']]['name']
            if mat not in BODY_REF_MATS:
                continue
            v = glb.skin_prim(body_part['node'], prim, glob)
            f = glb.prim_faces(prim)
            # winding as authored (verified: face normals agree with vertex
            # normals 92-99% per prim; signed volume is invalid for these
            # open shells and must NOT be used to flip)
            verts.append(v); faces.append(f + voff)
            face_prim += [len(body_labels)] * len(f)
            body_labels.append(mat)
            voff += len(v)
        body_mesh = trimesh.Trimesh(np.vstack(verts), np.vstack(faces),
                                    process=False)
        face_prim = np.array(face_prim)
        if pose_label == 'bind':
            results['body_ref'] = {'prims': body_labels,
                                   'verts': int(len(body_mesh.vertices)),
                                   'tris': int(len(body_mesh.faces)),
                                   'watertight': bool(body_mesh.is_watertight),
                                   'bbox_min': body_mesh.bounds[0].round(3).tolist(),
                                   'bbox_max': body_mesh.bounds[1].round(3).tolist()}
            # sign validation: hips centre inside, far point outside
            probe, _ = signed_depth(body_mesh, face_prim,
                                    np.array([[0, 1.05, 0], [2, 1.0, 0],
                                              [0, 1.55, 0]]))
            results['sign_probe_depth_m'] = {
                'hips_center(0,1.05,0)': round(float(probe[0]), 4),
                'far_outside(2,1,0)': round(float(probe[1]), 4),
                'head_center(0,1.55,0)': round(float(probe[2]), 4)}
            print(' body_ref', results['body_ref'], 'probe', results['sign_probe_depth_m'],
                  flush=True)
            for p in parts:  # bind bbox per part
                mins, maxs = [], []
                for prim in g['meshes'][p['mesh']]['primitives']:
                    vv = glb.skin_prim(p['node'], prim, glob)
                    mins.append(vv.min(0)); maxs.append(vv.max(0)); del vv
                p['bind_bbox_min'] = np.min(mins, 0).round(3).tolist()
                p['bind_bbox_max'] = np.max(maxs, 0).round(3).tolist()
        pq = trimesh.proximity.ProximityQuery(body_mesh)
        pose_res = {}
        for p in parts:
            if p['kind'] == 'body':
                continue
            prim_res, all_depth, all_lab, all_y = {}, [], [], []
            for pi, prim in enumerate(g['meshes'][p['mesh']]['primitives']):
                mat = g['materials'][prim['material']]['name']
                v = glb.skin_prim(p['node'], prim, glob)
                sub = AFRO_SUBSAMPLE if len(v) > 200000 else 1
                v = v[::sub]
                depth, lab = signed_depth(body_mesh, face_prim, v, pq)
                prim_res[f"prim{pi}:{mat}"] = stats(depth * 1000, lab,
                                                     body_labels, v[:, 1])
                if sub > 1:
                    prim_res[f"prim{pi}:{mat}"]['subsample'] = f"every {sub}th vertex"
                all_depth.append(depth * 1000); all_lab.append(lab); all_y.append(v[:, 1])
            agg = stats(np.concatenate(all_depth), np.concatenate(all_lab),
                        body_labels, np.concatenate(all_y))
            pose_res[p['parent_name']] = {'kind': p['kind'], 'aggregate': agg,
                                          'prims': prim_res}
            print(f" {pose_label:12s} {p['parent_name']:28s} inside={agg['inside_pct']:6.2f}% "
                  f">5mm={agg['gt5mm_visible']:7d} ({agg['gt5mm_pct']}%) "
                  f"max={agg['max_depth_mm']}mm", flush=True)
        results['poses'][pose_label] = pose_res
        print(f"  [{pose_label} {time.time()-t0:.1f}s]", flush=True)
    return results


def main():
    out = {'auditor': 'Muse Fringe', 'date': '2026-12-26',
           'method': 'signed distance to closest body-reference triangle '
                     '(Torso/Legs/Arms/GP_Torso/GP_Torso_Back/GNM head), '
                     'sign from face normal; depth>0 = inside body. '
                     'Vertex sampling only (not triangle-triangle). '
                     f'Afro curl prim subsampled every {AFRO_SUBSAMPLE}th vertex.',
           'files': {}}
    for label, path in FILES:
        out['files'][label] = audit(label, path)
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results.json')
    json.dump(out, open(dst, 'w'), indent=1)
    print('\nwrote', dst)


if __name__ == '__main__':
    main()
