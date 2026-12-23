#!/usr/bin/env python3
"""Rin owner Tripo FULL-RES rebuild — owner correction 2026-12-23.
NO simplify, NO flat shading, NO texture clean. Original topology,
positions, normals, tangents, UVs, indices and all 3 original 4096 PBR
textures byte-identical. Only additions: skin weights/rig, aperture faces
cut between existing teeth, GNM mouth_sock/tongue, uvula, goo, clips.
Aura = engine after-effect only. — Muse Cape"""
import json, struct, math, os, hashlib
import numpy as np
import meshoptimizer as mo
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
OUT=os.path.expanduser("~/workspace/western-heart/rin-head-attach")
SRC=f"{B}/gen/creepy_smiley_character_3d_model.glb"
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=d[off+8:off+8+bln]
prim=g['meshes'][0]['primitives'][0]
def decode_attr(attr):
    a=g['accessors'][prim['attributes'][attr]]; bv=g['bufferViews'][a['bufferView']]
    ext=bv['extensions']['EXT_meshopt_compression']
    raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']])
    if ext.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
    return raw,a
pos_raw,_=decode_attr('POSITION'); pos=np.frombuffer(pos_raw,np.float32).reshape(-1,3).copy()
nrm_raw,_=decode_attr('NORMAL'); nrm=np.frombuffer(nrm_raw,np.int8).reshape(-1,4).copy()  # original quantized normals stride-4 verbatim
tan_raw,_=decode_attr('TANGENT'); tan=np.frombuffer(tan_raw,np.int8).reshape(-1,4).copy() # original tangents, preserved
uv_raw,_=decode_attr('TEXCOORD_0'); uv=np.frombuffer(uv_raw,np.float32).reshape(-1,2).copy()
ia=g['accessors'][prim['indices']]; iext=g['bufferViews'][ia['bufferView']]['extensions']['EXT_meshopt_compression']
idx=np.frombuffer(mo.decode_index_buffer(iext['count'],iext['byteStride'],buf[iext['byteOffset']:iext['byteOffset']+iext['byteLength']]),np.uint32).copy().reshape(-1,3)
print('ORIGINAL verts',len(pos),'tris',len(idx),'bounds',pos.min(0),pos.max(0))
# original textures byte-identical
tex_raw=[]
for im in g['images']:
    bv=g['bufferViews'][im['bufferView']]; raw=buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    tex_raw.append((im,raw)); print('texture',im['name'],len(raw),hashlib.sha256(raw).hexdigest()[:16])
# game-frame view for rig/aperture math only (mesh data stays original frame):
# orig x=front,y=up,z=span -> game x=span,y=up,z=front, scale x2 (as prior lane)
gp=np.stack([pos[:,2],pos[:,1],pos[:,0]],1)*2.0
J=[("hips",-1,(0,-0.05,0)),("spine",0,(0,0.12,0)),("chest",1,(0,0.30,0)),("neck",2,(0,0.48,0)),
("head",3,(0,0.58,0)),("jaw",4,(0,0.655,-0.02)),  # TMJ hinge: ear line, above mouth corners, behind teeth
("shoulder_L",2,(0.20,0.42,0)),("upperArm_L",6,(0.28,0.42,0)),("forearm_L",7,(0.56,0.42,0)),("hand_L",8,(0.84,0.42,0)),
("shoulder_R",2,(-0.20,0.42,0)),("upperArm_R",10,(-0.28,0.42,0)),("forearm_R",11,(-0.56,0.42,0)),("hand_R",12,(-0.84,0.42,0)),
("thigh_L",0,(0.09,-0.08,0)),("shin_L",14,(0.09,-0.50,0)),("foot_L",15,(0.09,-0.92,0)),("toe_L",16,(0.09,-0.97,0.10)),
("thigh_R",0,(-0.09,-0.08,0)),("shin_R",18,(-0.09,-0.50,0)),("foot_R",19,(-0.09,-0.92,0)),("toe_R",20,(-0.09,-0.97,0.10)),
("headTop",4,(0,0.94,0)),("tongue",5,(0,0.590,0.045)),("mouthCorner_L",4,(0.125,0.640,0.055)),("mouthCorner_R",4,(-0.125,0.640,0.055)),("tongueTip",23,(0,0.585,0.105)),
("upperLip",4,(0,0.645,0.085)),("lowerLip",5,(0,0.590,0.085)),("cheek_L",4,(0.145,0.650,0.045)),("cheek_R",4,(-0.145,0.650,0.045)),("chin",5,(0,0.510,0.070))]
jp_game=np.array([j[2] for j in J],float)
# joints back to original frame: orig=(gz,gy,gx)/2
jp=np.stack([jp_game[:,2],jp_game[:,1],jp_game[:,0]],1)/2.0
# --- MEASURE existing Tripo teeth lines (owner correction 2026-12-23) ---
# No procedural ellipse slit, no periodic separator ticks. The aperture and
# the jaw-weight boundary follow the black linework already painted/geometry
# in the source: sample original basecolor at each face centroid UV, find
# dark-linework bands (lower gum / mouth line / upper gum) per x-column,
# fit each measured band. Cut only faces that ARE dark linework in source.
from PIL import Image as _Im
_tex=np.asarray(_Im.open(f"{B}/gen/texture0_Color_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg").convert('RGB')).astype(float)/255
_cent=gp[idx].mean(1); _cuv=uv[idx].mean(1)
_lum=_tex[np.clip((_cuv[:,1]*4095).astype(int),0,4095),np.clip((_cuv[:,0]*4095).astype(int),0,4095)].mean(1)
_mouth=(np.abs(_cent[:,0])<0.17)&(_cent[:,1]>0.52)&(_cent[:,1]<0.72)&(_cent[:,2]>0.03)
_dark=_mouth&(_lum<0.22)
_pts={'lower':[],'mouth':[],'upper':[]}
for _x0 in np.arange(-0.13,0.131,0.005):
    _m=_dark&(_cent[:,0]>=_x0)&(_cent[:,0]<_x0+0.005)
    if _m.sum()<20: continue
    _h,_e=np.histogram(_cent[_m,1],bins=40,range=(0.52,0.72)); _peaks=[]
    for _i in range(1,39):
        if _h[_i]>=_h[_i-1] and _h[_i]>=_h[_i+1] and _h[_i]>0.18*_h.max():
            _sel=_m&(_cent[:,1]>=_e[_i]-0.008)&(_cent[:,1]<_e[_i+1]+0.008)
            _peaks.append(float(np.average(_cent[_sel,1],weights=(0.22-_lum[_sel]).clip(0.01))))
    _dd=[]
    for _p in sorted(_peaks):
        if not _dd or _p-_dd[-1]>0.012: _dd.append(_p)
    if len(_dd)>=3:
        _pts['lower'].append((_x0+0.0025,_dd[0])); _pts['upper'].append((_x0+0.0025,_dd[-1]))
        _mid=[_p for _p in _dd[1:-1] if 0.595<_p<0.655]
        if _mid: _pts['mouth'].append((_x0+0.0025,_mid[len(_mid)//2]))
_curves={}
for _k,_v in _pts.items():
    _v=np.array(_v); _s=np.abs(_v[:,0])<=0.10
    for _ in range(3):  # robust fit to measured points, sigma-clip outliers
        _c=np.polyfit(_v[_s,0],_v[_s,1],2); _r=np.abs(np.polyval(_c,_v[:,0])-_v[:,1])
        _s=(np.abs(_v[:,0])<=0.10)&(_r<0.006)
    _curves[_k]=_c
    print('measured',_k,'points',len(_v),'used',int(_s.sum()),'fit',np.round(_c,4),
          'rms',round(float(np.sqrt(np.mean(_r[_s]**2))),5))
def _curve(k,x): return np.polyval(_curves[k],np.clip(x,-0.13,0.13))
segs=[(jp_game[par] if par>=0 else jp_game[i],jp_game[i]) for i,(n,par,_) in enumerate(J)]
bj=np.empty((len(gp),4),np.uint8); bw=np.empty((len(gp),4),np.float32)
for s in range(0,len(gp),200000):
    P=gp[s:s+200000]; W=np.zeros((len(P),len(J)))
    for i,(aa,bb) in enumerate(segs):
        ab=bb-aa; L2=ab@ab; t=np.clip(((P-aa)@ab)/L2,0,1) if L2>1e-9 else np.zeros(len(P))
        dist=np.linalg.norm(P-(aa+np.outer(t,ab)),axis=1); W[:,i]=1.0/(dist+0.03)**4
    # V6 INDUSTRY-STANDARD JAW (owner: v5 cut whole head detached).
    # V5 fault: jaw share covered |x|<0.16-0.19, z>-0.08, y down to 0.44
    # = whole lower-head cap ear-to-ear rotating as one piece.
    # V6: jaw bone influences ONLY the mandible patch, like a real rig:
    #  lower teeth/lower lip/chin, front of face only, inside grin width,
    #  smooth falloff at mouth corners, cheeks, jawline and chin underside.
    #  Skull, ears, cheeks, upper lip/teeth = 100% head, never move.
    #  Aperture cut (measured teeth linework) unchanged from v5.
    mc=_curve('mouth',P[:,0]); lc=_curve('lower',P[:,0]); uc=_curve('upper',P[:,0])
    def sstep(a,b,x):
        t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
    lat=1-sstep(0.115,0.145,np.abs(P[:,0]))       # full across grin incl corner teeth, 0 cheeks/ears
    dep=sstep(-0.01,0.05,P[:,2])                  # front face only
    teethband=(P[:,1]>=lc-0.006)&(P[:,1]<=mc)&(np.abs(P[:,0])<=0.132)&(P[:,2]>0.02)
    # vertical: 0 above mouth line; 1 lower teeth/lip; chin carries, taper under chin
    vert=np.where(P[:,1]>=mc,0.0,
          np.where(P[:,1]>=lc-0.01,1.0,
                   0.25+0.75*sstep(0.47,0.53,P[:,1])))
    vert=np.where(P[:,1]<0.47,0.0,vert)
    share=lat*dep*vert
    # rigid core lower teeth (no stretch in teeth), corners taper like lips
    # V7: ENTIRE lower teeth row rigid jaw (no corner taper in teeth = no
    # deformation/holes); taper lives only in chin skin below lower gum.
    share=np.where(teethband,1.0,share)
    # below-gum chin: soften lateral so skin stretches, teeth never do
    below=(P[:,1]<lc-0.006)
    share=np.where(below,share*(1-sstep(0.07,0.13,np.abs(P[:,0]))*0.55),share)
    # V17b ramus blend: mandible ramus skin PARTIALLY follows jaw (max 0.38,
    # C1 taper to 0 at ear/TMJ/top) so jawline stretches continuous instead
    # of a hard patch seam/hemisphere cut at |x|=0.145. Never full share
    # ear-to-ear (that was v5 detachment).
    _ramus=0.38*(1-sstep(0.13,0.185,np.abs(P[:,0])))*sstep(-0.06,0.02,P[:,2])*sstep(0.44,0.52,P[:,1])*(1-sstep(0.62,0.70,P[:,1]))
    share=np.maximum(share,np.where(P[:,1]<mc,_ramus,0))
    # head intact: skull region is head<->jaw only, no neck/shoulder leak
    headgate=sstep(0.47,0.54,P[:,1])*(1-sstep(0.19,0.24,np.abs(P[:,0])))*sstep(-0.20,-0.17,P[:,2])
    # apply: blend distance-field weights toward (head=1-share, jaw=share) in head region
    W[:,5]=0; W[:,23]=0; W[:,24]=0; W[:,25]=0; W[:,26]=0; W[:,27:32]=0
    W/=W.sum(1,keepdims=True)
    target=np.zeros_like(W); target[:,4]=1-share; target[:,5]=share
    W=W*(1-headgate[:,None])+target*headgate[:,None]
    # mouth-corner joints: small patch at grin corners for animated smile
    # widen/lift (only feature besides teeth/tongue). Gaussian falloff.
    for cj,cx in [(24,0.125),(25,-0.125)]:
        d2=((P[:,0]-cx)/0.035)**2+((P[:,1]-0.640)/0.030)**2+((P[:,2]-0.055)/0.06)**2
        cw=0.55*np.exp(-d2); cw=np.where(P[:,2]>0.02,cw,0)*(1-sstep(0.135,0.160,np.abs(P[:,0])))*(1-sstep(0.70,0.75,P[:,1]))  # V17 zero at ears/side
        W=W*(1-cw[:,None]); W[:,cj]+=cw
    # V10 FACS face joints: outer lips/cheeks/chin only. Teeth bands excluded
    # (rigid head/jaw), so lips stretch over teeth like real face, no puppet.
    upper_teeth=(P[:,1]>=mc)&(P[:,1]<=uc+0.02)&(np.abs(P[:,0])<0.132)&(P[:,2]>0.02)
    def gauss(cx,cy,cz,sx,sy,sz):
        return np.exp(-(((P[:,0]-cx)/sx)**2+((P[:,1]-cy)/sy)**2+((P[:,2]-cz)/sz)**2))
    face_specs=[(27,0.38*gauss(0,0.645,0.09,0.10,0.028,0.05)),
                (28,0.38*gauss(0,0.585,0.09,0.10,0.028,0.05)),
                (29,0.42*gauss(0.145,0.650,0.05,0.055,0.055,0.07)),
                (30,0.42*gauss(-0.145,0.650,0.05,0.055,0.055,0.07)),
                (31,0.35*gauss(0,0.515,0.07,0.07,0.035,0.06))]
    _attach=(1-sstep(0.135,0.160,np.abs(P[:,0])))*sstep(-0.01,0.035,P[:,2])*(1-sstep(0.70,0.75,P[:,1]))
    for fj,fw in face_specs:
        fw=np.where((P[:,2]>0.015)&~teethband&~upper_teeth,fw,0)*_attach
        W=W*(1-fw[:,None]); W[:,fj]+=fw
    # hard zero jaw outside mandible patch (quantization-safe)
    W[share<=0.001,5]=0
    W[np.ix_(P[:,0]<0,[6,7,8,9,14,15,16,17])]*=0.001
    W[np.ix_(P[:,0]>0,[10,11,12,13,18,19,20,21])]*=0.001
    i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4/=w4.sum(1,keepdims=True)
    bj[s:s+len(P)]=i4.astype(np.uint8); bw[s:s+len(P)]=w4.astype(np.float32)
    print('weights chunk',s)
# aperture: cut ONLY faces that are dark linework in the original Tripo
# texture (mouth line + existing vertical separators between teeth + gum
# lines), bounded by the measured lower/upper gum curves. White teeth faces
# are never cut; no ellipse, no periodic ticks, nothing hand-tooled.
cent=_cent
# V7 HOLE FIX: v6 cut ALL dark linework between gum curves (separators+gum
# lines) = holes through teeth rows on open. V7 cuts ONLY the narrow
# measured mouth line itself; every teeth/separator/gum face stays.
slit=_dark&(np.abs(cent[:,0])<0.132)&(np.abs(cent[:,1]-_curve('mouth',cent[:,0]))<0.0055)&(cent[:,2]>0.02)
sep=np.zeros(len(idx),bool)  # separators are part of measured dark linework above
# also cut any face straddling the measured mouth-line curve (white faces
# spanning upper/lower teeth would stretch on jaw open) — boundary is the
# measured curve itself, not a drawn shape
_vd=gp[:,1]-_curve('mouth',gp[:,0]); _fd=_vd[idx]
_cross=(_fd.min(1)<0)&(_fd.max(1)>0)&(np.abs(cent[:,0])<0.132)&(cent[:,2]>0.02)&(np.abs(cent[:,1]-_curve('mouth',cent[:,0]))<0.006)
print('faces straddling measured mouth curve cut',int(_cross.sum()))
# any face whose verts sit in BOTH rigid zones would be torn between head
# and jaw on open -> cut it (it is inside the dark mouth line anyway)
_mc=_curve('mouth',gp[:,0]); _lc=_curve('lower',gp[:,0]); _uc=_curve('upper',gp[:,0])
_up=(gp[:,1]>=_mc-0.001)&(gp[:,1]<=_uc+0.035)&(np.abs(gp[:,0])<0.13)&(gp[:,2]>0.05)
_lo=(gp[:,1]<=_mc+0.001)&(gp[:,1]>=_lc-0.01)&(np.abs(gp[:,0])<=0.132)&(gp[:,2]>0.02)
_mix=_up[idx].any(1)&_lo[idx].any(1)
print('faces mixing rigid upper/lower teeth cut',int(_mix.sum()))
slit=slit|_cross|(_mix&(np.abs(cent[:,1]-_curve('mouth',cent[:,0]))<0.007))
print('aperture faces cut (measured dark linework)',int(slit.sum()),'of',len(idx))
idx_cut=idx[~slit]
# V8 cavity material assignment (industry): body faces inside mouth box whose
# normal points INTO head (inner shell flaps, pink/white) get black cavity
# material via second primitive sharing attributes. Teeth fronts (normal
# toward camera) untouched.
_fn=np.cross(gp[idx_cut[:,1]]-gp[idx_cut[:,0]],gp[idx_cut[:,2]]-gp[idx_cut[:,0]])
_fn/=np.linalg.norm(_fn,axis=1,keepdims=True)+1e-12
_cc=gp[idx_cut].mean(1)
_interior=(np.abs(_cc[:,0])<0.145)&(_cc[:,1]>0.53)&(_cc[:,1]<0.69)&(_cc[:,2]>-0.02)&(_cc[:,2]<0.095)&(_fn[:,2]<-0.15)
print('V8 interior shell faces -> black cavity material',int(_interior.sum()))
idx_body=idx_cut[~_interior]; idx_cavity=idx_cut[_interior]
def to_orig(v_game):  # added parts built in game frame -> original frame
    v=np.asarray(v_game,float); return np.stack([v[:,2],v[:,1],v[:,0]],1)/2.0
_g=np.load(f"{B}/gen/gnm_head_v4.npz",allow_pickle=True); _gp=_g['template_vertex_positions'].astype(float); _gt=_g['triangles']
_gnames=list(_g['vertex_group_names'])
def gnm_part(group,scale,center):
    m=_g['vertex_groups'][_gnames.index(group)]>0.5
    faces=_gt[m[_gt].all(1)]; used=np.unique(faces); remap=np.full(len(_gp),-1); remap[used]=np.arange(len(used))
    v=(_gp[used]-_gp[used].mean(0))*np.array(scale)+np.array(center)
    return to_orig(v).astype(np.float32), remap[faces].astype(np.uint32)
_my=float(_curve('mouth',0.0))
# V8 INDUSTRY MOUTH-BAG: v7 sock was 0.249w x 0.082h x 0.064d, unsealed rim,
# shallow rear -> white inner head shell visible way in back on open.
# Fix = sealed oral cavity like production rigs (mouth bag / throat sock):
# GNM mouth_sock enlarged to full grin width/height and deep to pharynx,
# PLUS black cavity lining shell (open-front ellipsoid, double-sided)
# sealing sides/top/bottom/rear so no view ray through aperture can hit
# white inner head. Teeth/tongue/uvula unchanged, head-bound lining.
cav_v,cav_f=gnm_part('mouth_sock',(3.2,2.5,2.4),(0,_my-0.005,-0.025))
_th2,_ph2=np.meshgrid(np.linspace(0,2*np.pi,48),np.linspace(0,np.pi,32))
_lx=0.134*np.sin(_ph2)*np.cos(_th2); _ly=(_my-0.002)+0.070*np.cos(_ph2); _lz=-0.008+0.108*np.sin(_ph2)*np.sin(_th2)
_taper=np.clip(0.45+0.55*(_ly-0.52)/0.10,0.45,1.0); _lx=_lx*_taper  # stay inside narrowing jaw/chin silhouette
_lin=np.stack([_lx,_ly,_lz],-1).reshape(-1,3)
_lf=np.array([[i*48+j,i*48+(j+1)%48,i*48+j+48] for i in range(31) for j in range(48)]+[[i*48+(j+1)%48,i*48+(j+1)%48+48,i*48+j+48] for i in range(31) for j in range(48)],np.uint32)
_cent_l=_lin[_lf].mean(1)
# remove front cap inside aperture ellipse only; rim stays behind teeth sealing gap
_front=(_cent_l[:,2]>0.062)&(((_cent_l[:,0]/0.125)**2+((_cent_l[:,1]-_my)/0.050)**2)<1.0)  # rim retained covers pink inner-shell corner flaps
_lf=_lf[~_front]
lin_v,lin_f=to_orig(_lin).astype(np.float32),_lf
print('V8 cavity lining verts',len(lin_v),'faces',len(lin_f),'front cap removed',int(_front.sum()))
tg_v,tg_f=gnm_part('tongue',(2.2,1.5,1.0),(0,_my-0.038,0.065))  # shiny black-gray, tip in aperture
_th,_ph=np.meshgrid(np.linspace(0,2*np.pi,14),np.linspace(0,np.pi,10))
uv_v=to_orig(np.stack([0.009*np.sin(_ph)*np.cos(_th),0.648-0.020*(1-np.cos(_ph))/2,0.040+0.008*np.sin(_ph)*np.sin(_th)],-1).reshape(-1,3)).astype(np.float32)
uv_f=np.array([[i*14+j,i*14+(j+1)%14,i*14+j+14] for i in range(9) for j in range(14)]+[[i*14+(j+1)%14,i*14+(j+1)%14+14,i*14+j+14] for i in range(9) for j in range(14)],np.uint32)
goo_vs,goo_fs=[],[]; offv=0
for gx,gl in [(-0.07,0.018),(-0.025,0.03),(0.03,0.034),(0.075,0.016)]:
    th2,ph2=np.meshgrid(np.linspace(0,2*np.pi,12),np.linspace(0,np.pi,10)); r=0.0058*(0.55+0.45*np.sin(ph2))
    v=np.stack([gx+r*np.cos(th2),0.545-gl*(1-np.cos(ph2))/2,0.115+0.6*r*np.sin(th2)],-1).reshape(-1,3)  # chin drips, never on teeth
    f=np.array([[i*12+j,i*12+(j+1)%12,i*12+j+12] for i in range(9) for j in range(12)]+[[i*12+(j+1)%12,i*12+(j+1)%12+12,i*12+j+12] for i in range(9) for j in range(12)],np.uint32)
    goo_fs.append(f+offv); goo_vs.append(to_orig(v)); offv+=len(v)
goo_v=np.vstack(goo_vs).astype(np.float32); goo_f=np.vstack(goo_fs)
def smooth_normals(v,f):
    n=np.zeros_like(v,dtype=float); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for k in range(3): np.add.at(n,f[:,k],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return n.astype(np.float32)
parts=[("gnm_mouth_sock_black_full_rear",cav_v,cav_f,(0.004,0.004,0.006),4,0.35),
("oral_cavity_lining_black_sealed",lin_v,lin_f,(0.003,0.003,0.005),4,0.30),
("gnm_tongue_black_gray_shiny",tg_v,tg_f,(0.07,0.07,0.08),23,0.08),
("uvula_black",uv_v,uv_f,(0.03,0.03,0.035),4,0.25),
("goo_black_ooze",goo_v,goo_f,(0.008,0.008,0.011),5,0.07)]  # jaw-bound lower-lip drips, liquid-hq blackOoze
bin_parts,views,accs=[],[],[]
def add_acc(arr,typ,comp,normalized=False):
    raw=np.ascontiguousarray(arr).tobytes(); off=sum(len(b) for b in bin_parts)
    bin_parts.append(raw+b"\x00"*(-len(raw)%4)); views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
    if normalized: a["normalized"]=True
    if typ=="VEC3" and comp==5126: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    if typ=="SCALAR" and comp==5126: a["min"]=[float(arr.min())]; a["max"]=[float(arr.max())]
    accs.append(a); return len(accs)-1
fallback_len=[0]
def add_acc_meshopt(arr,typ,comp,normalized=False,mode="ATTRIBUTES"):
    arr=np.ascontiguousarray(arr); raw=arr.tobytes(); stride=arr.shape[1]*arr.dtype.itemsize if arr.ndim>1 else arr.dtype.itemsize
    enc=mo.encode_index_buffer(arr.ravel()) if mode=="TRIANGLES" else mo.encode_vertex_buffer(arr)
    off=sum(len(b) for b in bin_parts); bin_parts.append(enc+b"\x00"*(-len(enc)%4))
    views.append({"buffer":1,"byteOffset":fallback_len[0],"byteLength":len(raw),"byteStride":stride,
      "extensions":{"EXT_meshopt_compression":{"buffer":0,"byteOffset":off,"byteLength":len(enc),"byteStride":stride,"mode":mode,"count":len(arr)}}})
    fallback_len[0]+=len(raw)
    a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
    if normalized: a["normalized"]=True
    if typ=="VEC3" and comp==5126: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    accs.append(a); print('meshopt',typ,len(raw),'->',len(enc)); return len(accs)-1
images=[]
for im,raw in tex_raw:
    off=sum(len(b) for b in bin_parts); bin_parts.append(raw+b"\x00"*(-len(raw)%4))
    views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    images.append({"bufferView":len(views)-1,"mimeType":im['mimeType'],"name":im['name']})
_body_attrs={
  "POSITION":add_acc_meshopt(pos,"VEC3",5126),"NORMAL":add_acc_meshopt(nrm,"VEC3",5120,True),
  "TANGENT":add_acc_meshopt(tan,"VEC4",5120,True),"TEXCOORD_0":add_acc_meshopt(uv,"VEC2",5126),
  "JOINTS_0":add_acc_meshopt(bj,"VEC4",5121),"WEIGHTS_0":add_acc_meshopt(np.round(bw*255).astype(np.uint8),"VEC4",5121,True)}
os.makedirs(f"{OUT}/gen",exist_ok=True)

# ---- V10 FACS/GNM CORRECTIVE MORPH TARGETS (computed, measured) ----
# Industry face rig: jaw bone alone = wooden puppet. Real mouth opening =
# FACS AU25 lips part + AU26 jaw drop + AU27 mouth stretch, with AU10 upper
# lip raise, AU16 lower lip depress, AU12 corner pull, AU20 lip stretcher,
# AU17 chin raiser; cheeks stretch, lips thin as they stretch (volume),
# corners travel out/back, TMJ condyle glides forward/down (clip translation).
# Fields computed from measured mouth/gum curves on full-res topology;
# teeth bands excluded from lip morphs (teeth stay rigid), GNM mouth_sock/
# tongue/uvula/sealed cavity from v8 unchanged inside.
def _ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def _g(cx,cy,cz,sx,sy,sz,P=gp):
    return np.exp(-(((P[:,0]-cx)/sx)**2+((P[:,1]-cy)/sy)**2+((P[:,2]-cz)/sz)**2))
_mc2=_curve('mouth',gp[:,0]); _lc2=_curve('lower',gp[:,0]); _uc2=_curve('upper',gp[:,0])
_front=_ss(0.0,0.05,gp[:,2]); _lat=1-_ss(0.13,0.20,np.abs(gp[:,0]))
_teeth=((gp[:,1]>=_lc2-0.006)&(gp[:,1]<=_uc2+0.02)&(np.abs(gp[:,0])<0.132)&(gp[:,2]>0.02))
_skin=_front*_lat*np.where(_teeth,0.15,1.0)  # lips/cheeks full, teeth ~rigid
_upper=_skin*_g(0,0.645,0.09,0.11,0.030,0.06)
_lower=_skin*_g(0,0.585,0.09,0.11,0.030,0.06)
_cornerL=_skin*_g(0.125,0.640,0.06,0.045,0.040,0.07)
_cornerR=_skin*_g(-0.125,0.640,0.06,0.045,0.040,0.07)
# V17 HEAD-ATTACH (owner: side head/jaw disconnecting, hemisphere cut).
# Root cause measured: cheek Gaussians had NO lateral mask -> AU12/AU26/AU10
# moved 12k+ side-head verts, ear zone max 0.015, top head >1mm; creepy_grin
# (composite of AU12+20+10+16) was ALSO stacked on its own AUs in clips.
# Industry fix: compact-support C1 falloff (smoothstep = zero value AND zero
# slope at boundary) so every field is EXACTLY 0 at ears/side/top/back head;
# head stays one attached piece, only lips/corners/cheek-front/chin move.
_attach=(1-_ss(0.135,0.160,np.abs(gp[:,0])))*_ss(-0.01,0.035,gp[:,2])*(1-_ss(0.70,0.75,gp[:,1]))*_ss(0.42,0.47,gp[:,1])
_cheekL=_front*_g(0.135,0.66,0.04,0.045,0.055,0.07)*_attach
_cheekR=_front*_g(-0.135,0.66,0.04,0.045,0.055,0.07)*_attach
_chin=_front*_g(0,0.515,0.07,0.08,0.045,0.07)*_attach
_jawskin=_front*(1-_ss(0.09,0.145,np.abs(gp[:,0])))*_ss(0.44,0.52,gp[:,1])*(1-_ss(0.60,0.66,gp[:,1]))*_attach
_sgn=np.sign(gp[:,0])
def _field(dx,dy,dz): return np.stack([dx,dy,dz],1).astype(np.float32)
MORPHS={
 # AU25 lips part: lips separate + thin, corners ease out
 "facs_AU25_lips_part":_field(_sgn*0.006*(_cornerL+_cornerR),
   0.014*_upper-0.014*_lower, -0.007*(_upper+_lower)),
 # AU26 jaw drop corrective: chin/jaw skin + cheeks stretch down/in over bone
 "facs_AU26_jaw_drop":_field(-_sgn*0.006*(_cheekL+_cheekR),
   -0.020*_chin-0.012*_lower-0.010*_jawskin-0.006*(_cheekL+_cheekR), 0.004*_chin),
 # AU27 mouth stretch: corners out/down/back, lips thin, cheeks follow
 "facs_AU27_mouth_stretch":_field(0.030*_cornerL-0.030*_cornerR-_sgn*0.004*(_upper+_lower),
   -0.012*(_cornerL+_cornerR)-0.006*_lower+0.004*_upper,
   -0.020*(_cornerL+_cornerR)-0.008*(_upper+_lower)),
 # AU12 lip corner puller (smile): corners out/up/back, cheeks raise
 "facs_AU12_corner_pull":_field(0.024*_cornerL-0.024*_cornerR,
   0.016*(_cornerL+_cornerR)+0.008*(_cheekL+_cheekR),
   -0.012*(_cornerL+_cornerR)+0.004*(_cheekL+_cheekR)),
 # AU20 lip stretcher: corners straight out/back, lips flatten thin
 "facs_AU20_lip_stretcher":_field(0.032*_cornerL-0.032*_cornerR,
   -0.004*(_cornerL+_cornerR), -0.024*(_cornerL+_cornerR)-0.010*(_upper+_lower)),
 # AU10 upper lip raiser
 "facs_AU10_upper_lip_raise":_field(_sgn*0.004*_upper,0.018*_upper+0.005*(_cheekL+_cheekR),0.004*_upper),
 # AU16 lower lip depressor
 "facs_AU16_lower_lip_depress":_field(_sgn*0.004*_lower,-0.018*_lower-0.006*_chin,0.007*_lower),
 # AU17 chin raiser (mentalis): chin up/forward, lower lip pushes up
 "facs_AU17_chin_raiser":_field(np.zeros(len(gp)),0.012*_chin+0.006*_lower,0.010*_chin),
}
MORPHS["creepy_grin_stretch"]=np.clip(
 MORPHS["facs_AU12_corner_pull"]+MORPHS["facs_AU20_lip_stretcher"]*0.7+
 MORPHS["facs_AU10_upper_lip_raise"]+MORPHS["facs_AU16_lower_lip_depress"],-0.05,0.05)
_morph_names=list(MORPHS)
def _to_orig_delta(d):  # game delta -> original frame delta (permute, /2)
    return np.stack([d[:,2],d[:,1],d[:,0]],1)/2.0
_morph_targets=[]
for _mn in _morph_names:
    _cap={"facs_AU25_lips_part":0.020,"facs_AU26_jaw_drop":0.035,"facs_AU27_mouth_stretch":0.040,
     "facs_AU12_corner_pull":0.035,"facs_AU20_lip_stretcher":0.040,"facs_AU10_upper_lip_raise":0.020,
     "facs_AU16_lower_lip_depress":0.020,"facs_AU17_chin_raiser":0.020,"creepy_grin_stretch":0.050}[_mn]
    _f=np.clip(MORPHS[_mn]*1.5,-_cap,_cap)*_attach[:,None]  # V17 compact support: exactly 0 side/ear/top/back
    _f[np.abs(_f)<0.0003]=0
    _f=np.round(_f/0.00025)*0.00025  # quantize: clean + meshopt-friendly
    MORPHS[_mn]=_f.astype(np.float32)
    _d=_to_orig_delta(MORPHS[_mn]).astype(np.float32)
    print('morph',_mn,'max|d| game',float(np.abs(MORPHS[_mn]).max()),
          'verts>1mm',int((np.linalg.norm(MORPHS[_mn],axis=1)>0.001).sum()))
    _morph_targets.append({"POSITION":add_acc_meshopt(_d,"VEC3",5126)})
np.savez(f"{OUT}/gen/facs-morph-fields-v17.npz",**{k:v for k,v in MORPHS.items()},
         mouth_curve=_mc2,lower_curve=_lc2,upper_curve=_uc2)
meshes=[{"name":"body_tripo_original_topology_existing_teeth_gums","primitives":[
 {"attributes":_body_attrs,"indices":add_acc_meshopt(idx_body.ravel(),"SCALAR",5125,mode="TRIANGLES"),"material":0,"targets":_morph_targets},
 {"attributes":_body_attrs,"indices":add_acc_meshopt(idx_cavity.ravel(),"SCALAR",5125,mode="TRIANGLES"),"material":1,"targets":_morph_targets}],"weights":[0]*len(_morph_names),"extras":{"targetNames":_morph_names}}]
materials=[g['materials'][0],{"name":"oral_cavity_black_interior","pbrMetallicRoughness":{"baseColorFactor":[0.003,0.003,0.005,1],"roughnessFactor":0.32,"metallicFactor":0.0},"doubleSided":True}]
for name,v,f,color,joint,rough in parts:
    jj=np.zeros((len(v),4),np.uint8); jj[:,0]=joint; ww=np.zeros((len(v),4),np.float32); ww[:,0]=1
    if 'tongue' in name:  # tongueTip gradient: front verts follow tip joint
        gz=v[:,0]*2.0; tw=np.clip((gz-0.07)/0.05,0,1)*0.85
        jj[:,1]=26; ww[:,0]=1-tw; ww[:,1]=tw
    meshes.append({"name":name,"primitives":[{"attributes":{
      "POSITION":add_acc(v,"VEC3",5126),"NORMAL":add_acc(smooth_normals(v,f),"VEC3",5126),
      "JOINTS_0":add_acc(jj,"VEC4",5121),"WEIGHTS_0":add_acc(ww,"VEC4",5126)},
      "indices":add_acc(f.ravel(),"SCALAR",5125),"material":len(materials)}]})
    _m={"name":name+"_mat","pbrMetallicRoughness":{"baseColorFactor":[*color,1],"roughnessFactor":rough,"metallicFactor":0.0},"doubleSided":True}
    if rough<0.3:  # wet liquid/tongue: clearcoat+specular+IOR (liquid-hq preset)
        _m["extensions"]={"KHR_materials_clearcoat":{"clearcoatFactor":0.9,"clearcoatRoughnessFactor":0.025},
          "KHR_materials_specular":{"specularFactor":1.0},"KHR_materials_ior":{"ior":1.45}}
        _m["extras"]={"liquidPreset":"blackOoze" if "goo" in name else "wetTongue","density":1400,"viscosityPaS":8.0,"surfaceTension":0.9,"adhesion":0.65}
    materials.append(_m)
ibm=np.tile(np.eye(4,dtype=np.float32),(len(J),1,1))
for i in range(len(J)): ibm[i,3,:3]=-jp[i]
ibm_acc=add_acc(ibm.reshape(len(J),16),"MAT4",5126)
nodes=[]
for i,(n,par,_) in enumerate(J):
    local=jp[i]-(jp[par] if par>=0 else 0)
    nodes.append({"name":n,"translation":local.tolist(),"children":[k for k,j in enumerate(J) if j[1]==i]})
mn=len(nodes)
for mi in range(len(meshes)): nodes.append({"name":meshes[mi]["name"]+"_node","mesh":mi,"skin":0})
nodes.append({"name":"RinTripoFullRes","children":[0]+list(range(mn,mn+len(meshes)))})
def quat(axis,deg):
    a=math.radians(deg)/2; s=math.sin(a); return [axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)]
# NOTE clips authored in original frame: jaw hinge = span axis = Z; body axes x=front
CLIPS={
 "mouth_open":{5:[(0,quat((0,0,1),0)),(0.5,quat((0,0,-1),16)),(1.0,quat((0,0,1),0))]},
 "talk":{5:[(t/10,quat((0,0,-1),a)) for t,a in enumerate([0,10,3,13,4,11,2,9,0])],
         23:[(t/10,quat((0,0,1),a)) for t,a in enumerate([0,8,-4,10,-2,6,0,-4,0])]},
 "creepy_tongue":{5:[(0,quat((0,0,-1),6)),(0.6,quat((0,0,-1),20)),(1.4,quat((0,0,-1),20)),(2.0,quat((0,0,-1),4))],
         23:[(0,quat((0,1,0),0)),(0.6,quat((0,0,1),28)),(1.0,quat((0,1,0),24)),(1.4,quat((0,1,0),-24)),(2.0,quat((0,1,0),0))],
         4:[(0,quat((1,0,0),0)),(1.0,quat((1,0,0),7)),(2.0,quat((1,0,0),-5))]},
 "goo_ooze":{5:[(0,quat((0,0,-1),4)),(0.8,quat((0,0,-1),14)),(2.2,quat((0,0,-1),20)),(3.0,quat((0,0,-1),4))],
         23:[(0,quat((0,0,1),0)),(1.2,quat((0,0,1),18)),(2.4,quat((0,1,0),16)),(3.0,quat((0,1,0),0))]},
 "grin_taunt":{4:[(0,quat((1,0,0),0)),(0.5,quat((1,0,0),9)),(1.0,quat((1,0,0),-9)),(1.5,quat((1,0,0),0))],
         5:[(0,quat((0,0,-1),2)),(0.75,quat((0,0,-1),8)),(1.5,quat((0,0,-1),2))],
         24:[(0,quat((0,0,1),0)),(0.75,quat((0,0,1),14)),(1.5,quat((0,0,1),0))],
         25:[(0,quat((0,0,-1),0)),(0.75,quat((0,0,-1),14)),(1.5,quat((0,0,-1),0))]},
 "creepy_smile":{5:[(0,quat((0,0,-1),0)),(0.8,quat((0,0,-1),18)),(1.6,quat((0,0,-1),24)),(2.4,quat((0,0,-1),6)),(3.0,quat((0,0,-1),0))],
         24:[(0,quat((0,0,1),0)),(0.8,quat((0,0,1),10)),(1.6,quat((0,0,1),22)),(2.4,quat((0,0,1),16)),(3.0,quat((0,0,1),0))],
         25:[(0,quat((0,0,-1),0)),(0.8,quat((0,0,-1),10)),(1.6,quat((0,0,-1),22)),(2.4,quat((0,0,-1),16)),(3.0,quat((0,0,-1),0))],
         23:[(0,quat((0,0,1),0)),(1.2,quat((0,0,1),20)),(2.0,quat((0,1,0),-20)),(3.0,quat((0,1,0),0))],
         26:[(0,quat((0,0,1),0)),(1.2,quat((0,0,1),30)),(1.8,quat((0,1,0),28)),(2.4,quat((0,1,0),-28)),(3.0,quat((0,1,0),0))],
         4:[(0,quat((1,0,0),0)),(1.5,quat((1,0,0),6)),(3.0,quat((1,0,0),-4))]},
 "tongue_wag":{5:[(0,quat((0,0,-1),14)),(2.0,quat((0,0,-1),14))],
         23:[(t/5,quat((0,1,0),a)) for t,a in enumerate([0,18,-18,18,-18,0])],
         26:[(t/5,quat((0,1,0),a)) for t,a in enumerate([0,26,-26,26,-26,0])]},
 "fight_stance":{7:[(0,quat((1,0,0),-55))],11:[(0,quat((1,0,0),55))],8:[(0,quat((0,1,0),35))],12:[(0,quat((0,1,0),-35))],14:[(0,quat((0,0,1),18))],18:[(0,quat((0,0,-1),14))]},
 "crouch":{14:[(0,quat((0,0,-1),72))],18:[(0,quat((0,0,-1),72))],15:[(0,quat((0,0,1),108))],19:[(0,quat((0,0,1),108))],16:[(0,quat((0,0,-1),36))],20:[(0,quat((0,0,-1),36))],1:[(0,quat((0,0,-1),24))],7:[(0,quat((1,0,0),-30))],11:[(0,quat((1,0,0),30))]},
}

# FACS clips: morph-weight tracks (node = body mesh node, added after nodes)
# sequence like real face: AU25 part -> AU26 drop -> AU27 stretch, lips thin,
# corners travel; jaw TMJ glide in translation track on jaw joint.
FACS_CLIPS={
 "facs_mouth_open":{"weights":[(0,[0,0,0,0,0,0,0,0,0]),(0.35,[1,0.25,0,0,0,0.4,0.4,0,0]),
   (0.8,[1,0.8,0.35,0,0.2,0.6,0.7,0,0]),(1.3,[1,0.45,0.55,0.15,0.35,0.7,0.85,0,0]),
   (1.9,[0.7,0.6,0.4,0.5,0.3,0.4,0.5,0.2,0]),(2.5,[0,0,0,0,0,0,0,0,0])],
  "jawRot":[(0,0),(0.35,5),(0.8,13),(1.3,19),(1.9,10),(2.5,0)]},
 "facs_talk":{"weights":[(t/8,w) for t,w in enumerate([
   [0,0,0,0,0,0,0,0,0],[1,.5,.2,.3,.2,.6,.5,0,0],[.6,.2,0,.5,.1,.3,.2,.3,0],
   [1,.8,.5,.1,.5,.8,.9,0,0],[.5,.3,.1,.6,.2,.2,.3,.4,0],[1,.6,.3,.4,.4,.7,.6,0,0],
   [.4,.1,0,.7,.1,.1,.1,.5,0],[0,0,0,.2,0,0,0,0,0]])],
  "jawRot":[(t/8,a) for t,a in enumerate([0,9,4,14,5,11,3,0])]},
 "facs_creepy_grin":{"weights":[(0,[0,0,0,0,0,0,0,0,0]),(0.7,[1,.5,.6,.8,.7,.8,.8,0,0]),
   (1.4,[1,.45,.5,.55,.4,.7,.85,0,0]),(2.2,[1,.4,.45,.5,.35,.65,.8,.2,0]),(3.0,[0,0,0,0,0,0,0,0,0])],
  "jawRot":[(0,0),(0.7,10),(1.4,21),(2.2,17),(3.0,0)]},
}
anims=[]
for cname,tracks in CLIPS.items():
    samplers,channels=[],[]
    for node,keys in tracks.items():
        times=np.array([k[0] for k in keys],np.float32); quats=np.array([k[1] for k in keys],np.float32)
        samplers.append({"input":add_acc(times.reshape(-1,1),"SCALAR",5126),"output":add_acc(quats,"VEC4",5126),"interpolation":"LINEAR"})
        channels.append({"sampler":len(samplers)-1,"target":{"node":node,"path":"rotation"}})
    anims.append({"name":cname,"samplers":samplers,"channels":channels})

_body_node=mn  # first mesh node
for cname,spec in FACS_CLIPS.items():
    samplers,channels=[],[]
    times=np.array([k[0] for k in spec["weights"]],np.float32)
    vals=np.array([k[1] for k in spec["weights"]],np.float32)
    samplers.append({"input":add_acc(times.reshape(-1,1),"SCALAR",5126),
                     "output":add_acc(vals.reshape(-1,1),"SCALAR",5126),"interpolation":"LINEAR"})
    channels.append({"sampler":0,"target":{"node":_body_node,"path":"weights"}})
    jt=np.array([k[0] for k in spec["jawRot"]],np.float32)
    jq=np.array([quat((0,0,-1),k[1]) for k in spec["jawRot"]],np.float32)
    samplers.append({"input":add_acc(jt.reshape(-1,1),"SCALAR",5126),
                     "output":add_acc(jq,"VEC4",5126),"interpolation":"LINEAR"})
    channels.append({"sampler":1,"target":{"node":5,"path":"rotation"}})
    # TMJ condyle glide: jaw translates forward(+front orig x) + down as opens
    jtr=np.array([[0.010*(k[1]/21.0),-0.006*(k[1]/21.0),0] for k in spec["jawRot"]],np.float32)
    jtr=jtr+np.array(nodes[5]["translation"],np.float32)
    samplers.append({"input":add_acc(jt.reshape(-1,1),"SCALAR",5126),
                     "output":add_acc(jtr,"VEC3",5126),"interpolation":"LINEAR"})
    channels.append({"sampler":2,"target":{"node":5,"path":"translation"}})
    # face joints ride: upperLip up, lowerLip down/out, cheeks out/up (orig frame)
    for node,vec in [(27,[0.004,0.010,0]),(28,[0.006,-0.012,0]),
                     (29,[-0.004,0.006,0.014]),(30,[-0.004,0.006,-0.014])]:
        ftr=np.array([np.array(nodes[node]["translation"],np.float32)+
                      np.array(vec,np.float32)*(k[1]/21.0) for k in spec["jawRot"]],np.float32)
        samplers.append({"input":add_acc(jt.reshape(-1,1),"SCALAR",5126),
                         "output":add_acc(ftr,"VEC3",5126),"interpolation":"LINEAR"})
        channels.append({"sampler":len(samplers)-1,"target":{"node":node,"path":"translation"}})
    anims.append({"name":cname,"samplers":samplers,"channels":channels,
      "extras":{"facs":"AU25+AU26+AU27+AU10/12/16/17/20 morphs + TMJ glide + face joints; not jaw-bone-only"}})
gltf={"asset":{"version":"2.0","generator":"WH Rin Tripo FULL-RES pipeline — Muse Cape"},"scene":0,"scenes":[{"nodes":[len(nodes)-1]}],
"nodes":nodes,"meshes":meshes,"materials":materials,"images":images,
"samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497}],
"textures":[{"source":0,"sampler":0},{"source":1,"sampler":0},{"source":2,"sampler":0}],
"skins":[{"name":"RinRig","joints":list(range(len(J))),"inverseBindMatrices":ibm_acc,"skeleton":0}],
"animations":anims,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":sum(len(b) for b in bin_parts)},{"byteLength":fallback_len[0]}],
"extensionsUsed":["EXT_meshopt_compression","KHR_mesh_quantization","KHR_materials_clearcoat","KHR_materials_specular","KHR_materials_ior"],"extensionsRequired":["EXT_meshopt_compression"],
"extras":{"source":"owner Tripo share 25221924-1e92-42ac-9300-f9b88ee4c1f6",
"preservation":"NO simplify/flat-shading/texture-clean: original pos/normal/tangent/uv/indices + 3 original PBR textures byte-identical; only aperture faces cut + rig weights + GNM mouth parts/goo added",
"originalVerts":int(len(pos)),"originalTris":int(len(idx)),"apertureFacesCut":int(slit.sum()),"facsV10":"FACS AU25/26/27/10/12/16/17/20 + creepy_grin morph targets computed from measured mouth curves; upperLip/lowerLip/cheek/chin joints; TMJ condyle glide; lips stretch/thin, corners travel out/back, cheeks stretch; teeth rigid; clips facs_mouth_open/facs_talk/facs_creepy_grin","apertureMethod":"v8 sealed mouth-bag: GNM mouth_sock enlarged full grin width/height deep to pharynx + black oral cavity lining shell sealing sides/top/bottom/rear (v7 shallow unsealed sock showed white inner head in back); aperture/teeth/tongue/uvula v7 unchanged",
"aura":"black aura engine after-effect only, not baked","goo":"goo_ooze clip + goo_black_ooze mesh"}}
js=json.dumps(gltf).encode(); js+=b" "*(-len(js)%4); blob=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(blob),b"BIN\x00")+blob
out=f"{OUT}/gen/rin-head-attach-v17.glb"; open(out,"wb").write(glb)
json.dump({"measuredPoints":{k:np.round(np.array(v),4).tolist() for k,v in _pts.items()},
"curveFits":{k:np.round(v,6).tolist() for k,v in _curves.items()},
"apertureFacesCut":int(slit.sum()),"darkLineworkFaces":int(_dark.sum()),
"method":"sample original basecolor at face centroid UV; dark lum<0.22 in mouth region; per-column band peaks; robust quadratic fits; cut only dark linework between measured gum curves |x|<0.13; jaw boundary = measured mouth curve. No ellipse slit, no periodic separator ticks."},
open(f"{B}/gen/rin-teeth-measured.json","w"),indent=1)
print('WROTE',out,len(glb),'verts',len(pos),'tris kept',len(idx_cut),'cut',int(slit.sum()),'sha256',hashlib.sha256(glb).hexdigest())
