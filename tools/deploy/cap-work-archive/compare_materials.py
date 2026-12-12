import json, struct, sys
def load(p):
    b = open(p,'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    return json.loads(b[20:20+n])
def sig(js):
    out = {}
    for m in js.get('materials', []):
        pb = m.get('pbrMetallicRoughness', {})
        out[m.get('name')] = (
            'baseColorTexture' in pb, 'metallicRoughnessTexture' in pb,
            'normalTexture' in m, 'emissiveTexture' in m,
            'occlusionTexture' in m, tuple(sorted(m.get('extensions', {}).keys())),
            m.get('alphaMode'), pb.get('baseColorFactor'))
    return out
pairs = [
 ('glb/yukihyo-a2-plain.glb','glb/yukihyo-a2-cdn.glb'),
 ('glb/yukihyo-a3-plain.glb','glb/yukihyo-a3-cdn.glb'),
 ('glb/dxmmii-plain.glb','glb/dxmmii-cdn.glb'),
 ('glb/megami-plain.glb','glb/megami-cdn.glb'),
 ('glb/cyborg-x.glb','glb/cyborg-x-cdn.glb'),
]
for a, b in pairs:
    sa, sb = sig(load(a)), sig(load(b))
    print(f"== {a.split('/')[-1]} vs {b.split('/')[-1]}: {len(sa)} vs {len(sb)} materials")
    if sa != sb:
        for k in sorted(set(sa) | set(sb)):
            if sa.get(k) != sb.get(k):
                print('   DIFF', k, '\n     orig:', sa.get(k), '\n     pack:', sb.get(k))
    else:
        print('   identical material profile')
    untex = [k for k, v in sb.items() if not v[0]]
    print('   untextured in PACKED:', untex if untex else 'none')
