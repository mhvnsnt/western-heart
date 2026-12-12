import json, struct, sys, io
import numpy as np
from PIL import Image

def load_glb(path):
    b = open(path,'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    js = json.loads(b[20:20+n])
    off = 20+n; blen = struct.unpack_from('<I', b, off)[0]
    blob = b[off+8:off+8+blen]
    return js, blob

def img_bytes(js, blob, idx):
    im = js['images'][idx]
    bv = js['bufferViews'][im['bufferView']]
    o = bv.get('byteOffset',0)
    return blob[o:o+bv['byteLength']], im.get('mimeType')

orig_js, orig_blob = load_glb(sys.argv[1])
pack_js, pack_blob = load_glb(sys.argv[2])

# normal-map image indices from original materials
norm_imgs = set()
for m in orig_js.get('materials', []):
    nt = m.get('normalTexture')
    if nt is not None:
        tex = orig_js['textures'][nt['index']]
        norm_imgs.add(tex['source'])
print('normal-map images:', sorted(norm_imgs))

all_ang = []
for idx in sorted(norm_imgs):
    ob, om = img_bytes(orig_js, orig_blob, idx)
    pb, pm = img_bytes(pack_js, pack_blob, idx)
    a = np.asarray(Image.open(io.BytesIO(ob)).convert('RGB')).astype(np.float64)
    c = np.asarray(Image.open(io.BytesIO(pb)).convert('RGB')).astype(np.float64)
    if a.shape != c.shape:
        print(f'  img {idx}: SHAPE MISMATCH {a.shape} vs {c.shape}'); continue
    na = a/127.5 - 1.0; nc = c/127.5 - 1.0
    na /= np.linalg.norm(na, axis=2, keepdims=True); nc /= np.linalg.norm(nc, axis=2, keepdims=True)
    dot = np.clip((na*nc).sum(axis=2), -1, 1)
    ang = np.degrees(np.arccos(dot)).ravel()
    all_ang.append(ang)
    print(f'  img {idx}: {a.shape[1]}x{a.shape[0]} mean {ang.mean():.3f} p99 {np.percentile(ang,99):.3f} max {ang.max():.3f}')
all_ang = np.concatenate(all_ang)
print(f'OVERALL normal-angle error: mean {all_ang.mean():.3f} deg, p99 {np.percentile(all_ang,99):.3f} deg, max {all_ang.max():.3f} deg, n={len(all_ang)}')
