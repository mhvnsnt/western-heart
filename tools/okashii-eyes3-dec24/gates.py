# Gates eyes3 exact-texture lids/lip + interior. Muse Fringe
import sys, io, json, hashlib
sys.path.insert(0, '/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/src')
from glb import load, acc
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
D = '/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/'
j, b = load(D+'okashii-eyes3.glb'); jo, bo = load(D+'UNUSED_eyes2_ada55b96.glb')
g = {'model_sha256': hashlib.sha256(open(D+'okashii-eyes3.glb','rb').read()).hexdigest(),
     'unused': 'PR2145 eyes2 ada55b96 per-vertex-color lids/lip UNUSED_DO_NOT_USE'}
bv = j['bufferViews'][j['images'][0]['bufferView']]
tex = np.asarray(Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')).astype(float)
def sample(uv):
    x = np.clip((uv[:,0]%1)*4095,0,4095).astype(int); y = np.clip((uv[:,1]%1)*4095,0,4095).astype(int)
    return tex[y,x]
def mesh(jj, bb, name):
    for m in jj['meshes']:
        if m.get('name') == name:
            p = m['primitives'][0]
            return p, {k: acc(jj,bb,v) for k,v in p['attributes'].items()}, \
                   acc(jj,bb,p['indices']).ravel().reshape(-1,3), \
                   [acc(jj,bb,t['POSITION']) if 'bufferView' in jj['accessors'][t['POSITION']] else None for t in p.get('targets',[])]
# material identity
g['source_material'] = j['materials'][0]
g['lid_material'] = j['materials'][2]
g['lid_maps_same_as_source'] = (
    j['materials'][2]['pbrMetallicRoughness']['baseColorTexture']['index'] ==
    j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'] and
    j['materials'][2]['pbrMetallicRoughness']['metallicRoughnessTexture']['index'] ==
    j['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']['index'] and
    j['materials'][2]['normalTexture']['index'] == j['materials'][0]['normalTexture']['index'])
# source skin verts for rim continuity
p0, a0, t0, _ = mesh(j, b, 'OkashiiGyoza')
spos = a0['POSITION'].astype(float); suv = a0['TEXCOORD_0'].astype(float)
stree = cKDTree(spos)
proj = json.load(open(D+'proj_report.json')); g['projection'] = proj
for name in ['GNM_LID_L','GNM_LID_R','GNM_LID_3','GNM_LIP_UPPER']:
    p, a, f, morphs = mesh(j, b, name)
    po, ao, fo, morphs_o = mesh(jo, bo, name)
    v = a['POSITION'].astype(float); uv = a['TEXCOORD_0'].astype(float)
    span = np.linalg.norm(uv[f].max(1)-uv[f].min(1), axis=1)
    e = np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]), axis=1)
    eu, ec = np.unique(e, axis=0, return_counts=True)
    # rim = boundary verts; continuity vs nearest source skin texel
    rim = np.unique(eu[ec==1].ravel())
    _, nn = stree.query(v[rim])
    delta = np.abs(sample(uv[rim]) - sample(suv[nn])).mean(1)
    g[name] = dict(verts=len(v), tris=len(f), material=p['material'],
        has_color0='COLOR_0' in a, has_uv='TEXCOORD_0' in a,
        tri_uv_span_max=float(span.max()), tris_uv_span_gt_0p02=int((span>0.02).sum()),
        nonmanifold_edges=int((ec>2).sum()), boundary_edges=int((ec==1).sum()),
        rim_texel_delta_mean=float(delta.mean()), rim_texel_delta_p90=float(np.percentile(delta,90)),
        tex_median_rgb=np.median(sample(uv),0).round(0).tolist(),
        rest_pos_maxdiff_vs_eyes2_mm=float(np.abs(v[:len(ao['POSITION'])]-ao['POSITION']).max()*1000))
    if 'LID' in name:
        g[name]['blink_morph_maxdiff_vs_eyes2_mm'] = float(
            np.abs(morphs[0][:len(morphs_o[0])]-morphs_o[0]).max()*1000)
# lip stretch under morphs
p, a, f, morphs = mesh(j, b, 'GNM_LIP_UPPER')
v = a['POSITION'].astype(float)
names = [m for m in j['meshes'] if m.get('name')=='GNM_LIP_UPPER'][0]['extras']['targetNames']
e0 = np.linalg.norm(v[f[:,0]]-v[f[:,1]],axis=1)
g['lip_stretch'] = {}
for nm, md in zip(names, morphs):
    vv = v + md.astype(float)
    e1 = np.linalg.norm(vv[f[:,0]]-vv[f[:,1]],axis=1)
    ratio = e1/np.maximum(e0,1e-9)
    g['lip_stretch'][nm] = dict(edge_ratio_p99=float(np.percentile(ratio,99)),
                                edge_ratio_max=float(ratio.max()))
# interior seats + bones
bones = {}
for node in j['nodes']:
    if node.get('name','').startswith('GNM_'):
        p, a, f, _ = mesh(j, b, node['name'])
        ji = a['JOINTS_0']; joint_names = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
        bones[node['name']] = joint_names[int(ji[0,0])]
g['donor_bones'] = bones
for name in ['GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_TONGUE','GNM_MOUTH_SOCK']:
    p, a, f, _ = mesh(j, b, name); v = a['POSITION'].astype(float)
    g[name+'_bbox'] = dict(min=v.min(0).round(4).tolist(), max=v.max(0).round(4).tolist())
# timing identical to eyes2
def anim_weights(jj, bb):
    anim = jj['animations'][0]; out = []
    for ch in anim['channels']:
        smp = anim['samplers'][ch['sampler']]
        out.append(acc(jj,bb,smp['output']).astype(float).ravel())
    return out
wn, wo = anim_weights(j,b), anim_weights(jo,bo)
g['animation_channels'] = len(wn)
g['animation_identical_to_eyes2'] = bool(len(wn)==len(wo) and all(
    x.shape==y.shape and np.abs(x-y).max()==0 for x,y in zip(wn,wo)))
g['timing'] = json.load(open(D+'timing.json'))
# main skin pos/weights identical to eyes2 (headfix locked)
pn, an, _, _ = mesh(j,b,'OkashiiGyoza'); po, ao, _, _ = mesh(jo,bo,'OkashiiGyoza')
g['skin_pos_identical_eyes2'] = bool(np.array_equal(an['POSITION'], ao['POSITION']))
g['skin_weights_identical_eyes2'] = bool(np.array_equal(an['WEIGHTS_0'], ao['WEIGHTS_0']) and
                                         np.array_equal(an['JOINTS_0'], ao['JOINTS_0']))
g['defects'] = [
 'face-lid interior UV relocated to nearest exact source skin outside painted eye (84-88% verts; rim exact) - painted iris is not skin',
 'right lid darker than left: exact source texture baked-lighting asymmetry, continuous with adjacent skin',
 'lower lid rim slight jagged (geometry, unchanged seat)',
 'third lid oval edge visible in extreme closeup; sclera stark',
 'lip patch slab edge visible extreme closeup; AA skin aperture jagged points (main-skin morph)',
 'upper canine tips peek at rest corners; teeth gaps show cavity in AA closeup',
 'in-engine check + owner verdict owed']
print(json.dumps(g, indent=1)[:4000])
json.dump(g, open(D+'gates.json','w'), indent=1)
print('gates saved')
