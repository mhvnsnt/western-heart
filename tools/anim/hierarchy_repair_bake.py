#!/usr/bin/env python3
"""Western Heart hierarchy repair bake (2026-12-23, Tobi torn/floating).

Root cause measured on Tobi (roster/miruko attire1): the source rig is a
Blender constraint rig, not game FK. Spine/Spine2 hang off 'hip-ctrl'
beside Hips, the belt is 100% weighted to orphan Spine2, 402 suit verts
to root 'neutral_bone', the tail to root AC_tail_A. Clips animate
Hips.position + core rotations, so torso/belt/suit/tail do not follow
the pelvis: waist tear + floating pieces in a fight, while bind and
stance renders look clean (dynamic-gate crush sampled ok). Pantera /
Purple Rain standard: every weighted bone is a descendant of Hips
(Hips->Spine->Spine1->Spine2->Neck), 0% non-following verts.

Fix per model (own skeleton, no global weight rebuild): reparent each
core/accessory bone that is NOT already a Hips descendant into the FK
chain, preserving its bind-pose global transform exactly (bind render
unchanged, IBMs unchanged, binary chunk unchanged). Orphan weighted
roots (Chatur DEF-* deform chains) parent under the core bone their
name belongs to. Optional --remap-neutral rewrites neutral_bone joint
indices to Spine/Chest/Head by rest height (Tobi suit); output is then
uncompressed for `gltfpack -cc -kn -km` repack.

Usage: hierarchy_repair_bake.py in.glb out.glb [--remap-neutral]
Deps: numpy, meshoptimizer (pip) for EXT_meshopt_compression input.
"""
import sys, json, struct, copy
import numpy as np
import meshoptimizer as mo
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class GLB:
    def __init__(self,p):
        d=open(p,'rb').read(); assert d[:4]==b'glTF'
        ln=struct.unpack('<I',d[12:16])[0]; self.js=json.loads(d[20:20+ln])
        off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; self.bin=d[off+8:off+8+bln]
        self._bv={}
    def bv_bytes(self,i):
        if i in self._bv: return self._bv[i]
        bv=self.js['bufferViews'][i]; ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
        if ext:
            src=self.bin[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
            count,stride,mode=ext['count'],ext['byteStride'],ext['mode']
            if mode=='ATTRIBUTES': out=bytes(mo.decode_vertex_buffer(count,stride,src))
            elif mode=='TRIANGLES': out=bytes(mo.decode_index_buffer(count,stride,src))
            elif mode=='INDICES': out=bytes(mo.decode_index_sequence(count,stride,src))
            else: raise ValueError(mode)
            f=ext.get('filter','NONE')
            if f=='OCTAHEDRAL': out=bytes(mo.decode_filter_oct(np.frombuffer(out,dtype=np.uint8).copy(),count,stride))
            elif f=='QUATERNION': out=bytes(mo.decode_filter_quat(np.frombuffer(out,dtype=np.uint8).copy(),count,stride))
            elif f=='EXPONENTIAL': out=bytes(mo.decode_filter_exp(np.frombuffer(out,dtype=np.uint8).copy(),count,stride))
            elif f!='NONE': raise ValueError(f)
        else:
            out=self.bin[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
        self._bv[i]=out; return out
    def acc(self,i):
        a=self.js['accessors'][i]; bv=self.js['bufferViews'][a['bufferView']]
        dt=np.dtype(CT[a['componentType']]); n=NC[a['type']]
        stride=bv.get('byteStride',dt.itemsize*n)
        raw=np.frombuffer(self.bv_bytes(a['bufferView']),dtype=np.uint8)
        start=a.get('byteOffset',0)
        raw=raw[start:start+a['count']*stride].reshape(a['count'],stride)
        out=raw[:,:dt.itemsize*n].copy().view(dt).reshape(a['count'],n)
        if a.get('normalized'):
            out=out.astype(np.float64)/(np.iinfo(dt).max if dt.kind!='i' else np.iinfo(dt).max)
        return out
    def node_globals(self):
        nodes=self.js.get('nodes',[]); parent={}
        for i,n in enumerate(nodes):
            for c in n.get('children',[]): parent[c]=i
        glob={}
        def mat(node):
            if 'matrix' in node: return np.array(node['matrix'],dtype=np.float64).reshape(4,4).T
            T=np.eye(4); T[:3,3]=node.get('translation',[0,0,0])
            x,y,z,w=node.get('rotation',[0,0,0,1])
            R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
            S=np.diag(list(node.get('scale',[1,1,1]))+[1]); M=T.copy(); M[:3,:3]=R@S[:3,:3]; return M
        def G(i):
            if i not in glob: glob[i]=(G(parent[i])@mat(nodes[i])) if i in parent else mat(nodes[i])
            return glob[i]
        return [G(i) for i in range(len(nodes))],parent

def quat_from_mat(R):
    t=np.trace(R)
    if t>0:
        s=np.sqrt(t+1)*2; w=0.25*s; x=(R[2,1]-R[1,2])/s; y=(R[0,2]-R[2,0])/s; z=(R[1,0]-R[0,1])/s
    elif R[0,0]>R[1,1] and R[0,0]>R[2,2]:
        s=np.sqrt(1+R[0,0]-R[1,1]-R[2,2])*2; w=(R[2,1]-R[1,2])/s; x=0.25*s; y=(R[0,1]+R[1,0])/s; z=(R[0,2]+R[2,0])/s
    elif R[1,1]>R[2,2]:
        s=np.sqrt(1+R[1,1]-R[0,0]-R[2,2])*2; w=(R[0,2]-R[2,0])/s; x=(R[0,1]+R[1,0])/s; y=0.25*s; z=(R[1,2]+R[2,1])/s
    else:
        s=np.sqrt(1+R[2,2]-R[0,0]-R[1,1])*2; w=(R[1,0]-R[0,1])/s; x=(R[0,2]+R[2,0])/s; y=(R[1,2]+R[2,1])/s; z=0.25*s
    q=np.array([x,y,z,w]); return q/np.linalg.norm(q)

# child -> preferred parents (first present, not already ancestor-descendant)
RULES=[
 ('Spine',['Hips']),
 ('Spine1',['Spine']),
 ('Spine2',['Spine1','Spine','Hips']),
 ('Chest',['Spine1','Spine2','Spine']),
 ('Neck',['Chest','Spine2','Spine1','Spine']),
 ('Head',['Neck','Chest','Spine2']),
 ('LeftShoulder',['Chest','Spine2','Spine1','Spine']),
 ('RightShoulder',['Chest','Spine2','Spine1','Spine']),
 ('LeftArm',['LeftShoulder','Chest','Spine2']),
 ('RightArm',['RightShoulder','Chest','Spine2']),
 ('LeftForeArm',['LeftArm']),
 ('RightForeArm',['RightArm']),
 ('LeftHand',['LeftForeArm']),
 ('RightHand',['RightForeArm']),
 ('LeftUpLeg',['Hips']),
 ('RightUpLeg',['Hips']),
 ('LeftLeg',['LeftUpLeg']),
 ('RightLeg',['RightUpLeg']),
 ('LeftFoot',['LeftLeg']),
 ('RightFoot',['RightLeg']),
 ('LeftToeBase',['LeftFoot']),
 ('RightToeBase',['RightFoot']),
 # accessory / deform roots that must ride the body
 ('neck',['Neck','Chest']),
 ('head',['Head','Neck']),
 ('AC_tail_A',['Hips']),
 ('neutral_bone',['Hips']),
 ('DEF-Genitals',['Hips']),
 ('pelvis.L',['Hips']),('pelvis.R',['Hips']),
 ('DEF-pelvis.L',['Hips']),('DEF-pelvis.R',['Hips']),
]


def bake(inp,out,remap_neutral=False):
    g=GLB(inp); js=copy.deepcopy(g.js)
    glob,parent=g.node_globals()
    names=[n.get('name','?') for n in js['nodes']]
    def find(nm): return names.index(nm) if nm in names else None
    def ancestors(i):
        o=[]
        while parent.get(i) is not None:
            i=parent[i]; o.append(i)
        return o
    hips=find('Hips')
    moved=[]
    for child,prefs in RULES:
        ci=find(child)
        if ci is None: continue
        if hips is not None and hips in ancestors(ci):
            continue  # already follows the pelvis; leave helpers/chains alone
        for pref in prefs:
            pi=find(pref)
            if pi is None or pi==ci or ci in ancestors(pi): continue
            old=parent.get(ci)
            if old is not None and 'children' in js['nodes'][old]:
                js['nodes'][old]['children']=[c for c in js['nodes'][old]['children'] if c!=ci]
                if not js['nodes'][old]['children']: del js['nodes'][old]['children']
            js['nodes'][pi].setdefault('children',[]).append(ci)
            local=np.linalg.inv(glob[pi])@glob[ci]
            scale=np.linalg.norm(local[:3,:3],axis=0)
            R=local[:3,:3]/scale
            U,_,Vt=np.linalg.svd(R); R=U@Vt
            if np.linalg.det(R)<0: U[:,-1]*=-1; R=U@Vt
            node=js['nodes'][ci]; node.pop('matrix',None)
            node['translation']=[float(v) for v in local[:3,3]]
            node['rotation']=[float(v) for v in quat_from_mat(R)]
            if np.abs(scale-1).max()>1e-6: node['scale']=[float(v) for v in scale]
            else: node.pop('scale',None)
            parent[ci]=pi
            moved.append((child,names[old] if old is not None else None,pref))
            break
    # Orphan weighted roots (Chatur DEF-* deform chains hanging off the
    # rig root beside the core overlay): parent each topmost orphan
    # under the core bone its name belongs to, preserving bind globals.
    def core_for(nm):
        side='Left' if ('.L' in nm or nm.endswith('L')) else 'Right' if ('.R' in nm or nm.endswith('R')) else ''
        low=nm.lower()
        for key,core in [('upper_arm','Arm'),('forearm','ForeArm'),('upperarm','Arm'),
                         ('thigh','UpLeg'),('shin','Leg'),('toe','ToeBase'),('foot','Foot'),
                         ('hand','Hand'),('finger','Hand'),('thumb','Hand'),
                         ('shoulder','Shoulder'),('breast','Chest'),('hair','Head'),
                         ('eye','Head'),('jaw','Head'),('tongue','Head'),('teeth','Head'),
                         ('head','Head'),('neck','Neck'),('chest','Chest'),('spine','Spine')]:
            if key in low:
                cand=(side+core) if core in ('Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase','Shoulder') and side else core
                if find(cand) is not None: return cand
        return 'Hips'
    for _ in range(8):
        # weighted joints not following Hips
        orphans={}
        meshnode={}
        for i,n in enumerate(js['nodes']):
            if 'mesh' in n: meshnode.setdefault(n['mesh'],[]).append(i)
        for mi,m in enumerate(js['meshes']):
            if mi not in meshnode: continue
            node=meshnode[mi][0]
            if 'skin' not in js['nodes'][node]: continue
            sk=js['skins'][js['nodes'][node]['skin']]
            for prim in m['primitives']:
                if 'JOINTS_0' not in prim['attributes']: continue
                J=g.acc(prim['attributes']['JOINTS_0']).astype(int)
                W=g.acc(prim['attributes']['WEIGHTS_0']).astype(float)
                mass=np.bincount(J.ravel(),weights=W.ravel(),minlength=len(sk['joints']))
                for j,v in enumerate(mass):
                    if v<=0.5: continue
                    ji=sk['joints'][j]
                    if hips is not None and hips in ancestors(ji): continue
                    # topmost ancestor below a scene root
                    top=ji
                    while parent.get(top) is not None and parent.get(parent[top]) is not None:
                        top=parent[top]
                    if top==hips: continue
                    orphans[top]=orphans.get(top,0)+v
        if not orphans: break
        for top,v in sorted(orphans.items(),key=lambda kv:-kv[1]):
            pref=core_for(names[top]); pi=find(pref)
            if pi is None or pi==top or top in ancestors(pi): continue
            old=parent.get(top)
            if old is not None and 'children' in js['nodes'][old]:
                js['nodes'][old]['children']=[c for c in js['nodes'][old]['children'] if c!=top]
                if not js['nodes'][old]['children']: del js['nodes'][old]['children']
            js['nodes'][pi].setdefault('children',[]).append(top)
            local=np.linalg.inv(glob[pi])@glob[top]
            scale=np.linalg.norm(local[:3,:3],axis=0)
            R=local[:3,:3]/scale
            U,_,Vt=np.linalg.svd(R); R=U@Vt
            if np.linalg.det(R)<0: U[:,-1]*=-1; R=U@Vt
            node=js['nodes'][top]; node.pop('matrix',None)
            node['translation']=[float(x) for x in local[:3,3]]
            node['rotation']=[float(x) for x in quat_from_mat(R)]
            if np.abs(scale-1).max()>1e-6: node['scale']=[float(x) for x in scale]
            else: node.pop('scale',None)
            parent[top]=pi
            moved.append((names[top],names[old] if old is not None else None,pref))
    if not remap_neutral:
        raw=open(inp,'rb').read(); ln=struct.unpack('<I',raw[12:16])[0]; rest=raw[20+ln:]
        jb=json.dumps(js,separators=(',',':')).encode()
        while len(jb)%4: jb+=b' '
        with open(out,'wb') as f:
            f.write(struct.pack('<III',0x46546c67,2,12+8+len(jb)+len(rest)))
            f.write(struct.pack('<II',len(jb),0x4e4f534a)); f.write(jb); f.write(rest)
        print(inp,'->',out,'moved',moved); return moved
    # remap neutral_bone joints by rest world height
    mods={}; remapped=0
    meshnode={}
    for i,n in enumerate(js['nodes']):
        if 'mesh' in n: meshnode.setdefault(n['mesh'],[]).append(i)
    for mi,m in enumerate(js['meshes']):
        node=meshnode[mi][0]; sk=js['skins'][js['nodes'][node]['skin']]
        jnames=[names[j] for j in sk['joints']]
        if 'neutral_bone' not in jnames: continue
        ni=jnames.index('neutral_bone')
        ibm=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
        mats=np.array([glob[sk['joints'][k]]@ibm[k] for k in range(len(sk['joints']))])
        for prim in m['primitives']:
            J=g.acc(prim['attributes']['JOINTS_0']).astype(int)
            if not (J==ni).any(): continue
            W=g.acc(prim['attributes']['WEIGHTS_0']).astype(float)
            pos=g.acc(prim['attributes']['POSITION']).astype(float)
            ph=np.c_[pos,np.ones(len(pos))]; world=np.zeros((len(pos),3))
            for k in range(4):
                world+=W[:,k:k+1]*np.einsum('nij,nj->ni',mats[J[:,k]],ph)[:,:3]
            Jn=J.copy()
            for v in range(len(J)):
                for k in range(4):
                    if J[v,k]==ni and W[v,k]>0:
                        y=world[v,1]
                        target='Head' if y>1.32 else 'Chest' if y>1.06 else 'Spine' if y>0.95 else 'Hips'
                        Jn[v,k]=jnames.index(target); remapped+=1
            acc=js['accessors'][prim['attributes']['JOINTS_0']]
            dt={5121:np.uint8,5123:np.uint16,5125:np.uint32}[acc['componentType']]
            mods[acc['bufferView']]=Jn.astype(dt).tobytes()
    # write uncompressed (decode meshopt views), for gltfpack repack
    views=[]; blob=bytearray()
    for i,bv in enumerate(js['bufferViews']):
        data=mods.get(i)
        if data is None: data=g.bv_bytes(i)
        while len(blob)%4: blob.append(0)
        nbv={k:v for k,v in bv.items() if k not in ('extensions','buffer','byteOffset','byteLength')}
        nbv['buffer']=0; nbv['byteOffset']=len(blob); nbv['byteLength']=len(data)
        views.append(nbv); blob+=data
    js['bufferViews']=views; js['buffers']=[{'byteLength':len(blob)}]
    for k in ('extensionsUsed','extensionsRequired'):
        if k in js:
            js[k]=[e for e in js[k] if e!='EXT_meshopt_compression']
            if not js[k]: del js[k]
    jb=json.dumps(js,separators=(',',':')).encode()
    while len(jb)%4: jb+=b' '
    while len(blob)%4: blob.append(0)
    with open(out,'wb') as f:
        f.write(struct.pack('<III',0x46546c67,2,12+8+len(jb)+8+len(blob)))
        f.write(struct.pack('<II',len(jb),0x4e4f534a)); f.write(jb)
        f.write(struct.pack('<II',len(blob),0x004e4942)); f.write(blob)
    print(inp,'->',out,'moved',moved,'neutral remapped slots',remapped)
    return moved

if __name__=='__main__':
    bake(sys.argv[1],sys.argv[2],remap_neutral='--remap-neutral' in sys.argv)
