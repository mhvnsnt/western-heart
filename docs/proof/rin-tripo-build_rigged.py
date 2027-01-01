#!/usr/bin/env python3
"""Owner Tripo Rin -> game rigged GLB: cleaned white texture (pink bg
contamination removed, black teeth linework kept), 23-joint rig + jaw,
separate teeth, black oral cavity, shiny black/gray tongue, black goo
ooze mesh+clip, talk/expression clips. Aura = engine after-effect only.
Body geometry is owner Tripo generation, simplified 4.98M->60k tris
(meshopt simplifyWithAttributes, UV preserved). — Muse Cape"""
import json, struct, math, os, io
import numpy as np
from PIL import Image, ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
z=np.load(f"{B}/gen/simplified.npz"); raw,uv,idx=z['pos'].astype(float),z['uv'].astype(np.float32),z['idx'].reshape(-1,3)
# axes: raw x=front(+), y=up, z=span -> game x=span, y=up, z=front; scale x2
pos=np.stack([raw[:,2],raw[:,1],raw[:,0]],1)*2.0
CX=0.0
print('body',pos.shape,idx.shape,pos.min(0),pos.max(0))
# cleaned texture: desaturate pink -> white luminance, keep dark linework
tex=Image.open(f"{B}/gen/texture0_Color_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg").convert('RGB').resize((2048,2048))
a=np.asarray(tex).astype(float); lum=a.mean(2,keepdims=True)
clean=np.where(lum<90, a, np.clip(lum*1.12,0,255)*np.ones(3))  # dark stays, rest white-gray
clean_img=Image.fromarray(clean.astype(np.uint8)); clean_img.save(f"{B}/gen/rin-tripo-clean-basecolor.jpg",quality=90)
# vertex colors from cleaned texture for proof render
small=np.asarray(clean_img.resize((1024,1024))).astype(float)/255
px=np.clip((uv[:,0]*1023).astype(int),0,1023); py=np.clip(((1-uv[:,1])*1023).astype(int),0,1023)
vcol=small[py,px].astype(np.float32)
J=[("hips",-1,(0,-0.05,0)),("spine",0,(0,0.12,0)),("chest",1,(0,0.30,0)),("neck",2,(0,0.48,0)),
("head",3,(0,0.58,0)),("jaw",4,(0,0.64,0.0)),
("shoulder_L",2,(0.20,0.42,0)),("upperArm_L",6,(0.28,0.42,0)),("forearm_L",7,(0.56,0.42,0)),("hand_L",8,(0.84,0.42,0)),
("shoulder_R",2,(-0.20,0.42,0)),("upperArm_R",10,(-0.28,0.42,0)),("forearm_R",11,(-0.56,0.42,0)),("hand_R",12,(-0.84,0.42,0)),
("thigh_L",0,(0.09,-0.08,0)),("shin_L",14,(0.09,-0.50,0)),("foot_L",15,(0.09,-0.92,0)),("toe_L",16,(0.09,-0.97,0.10)),
("thigh_R",0,(-0.09,-0.08,0)),("shin_R",18,(-0.09,-0.50,0)),("foot_R",19,(-0.09,-0.92,0)),("toe_R",20,(-0.09,-0.97,0.10)),
("headTop",4,(0,0.94,0)),("tongue",5,(0,0.60,0.08))]
jp=np.array([j[2] for j in J],float)
segs=[(jp[par] if par>=0 else jp[i],jp[i]) for i,(n,par,_) in enumerate(J)]
def skin_weights(P):
    W=np.zeros((len(P),len(J)))
    for i,(aa,bb) in enumerate(segs):
        ab=bb-aa; L2=ab@ab; t=np.clip(((P-aa)@ab)/L2,0,1) if L2>1e-9 else np.zeros(len(P))
        d=np.linalg.norm(P-(aa+np.outer(t,ab)),axis=1); W[:,i]=1.0/(d+0.03)**4
    lf=(P[:,1]<0.632)&(P[:,1]>0.48)&(P[:,2]>0.03)&(np.abs(P[:,0])<0.17)
    W[~lf,5]*=0.001; W[lf,5]*=300; W[:,23]*=0.0001
    W[np.ix_(P[:,0]<0,[6,7,8,9,14,15,16,17])]*=0.001
    W[np.ix_(P[:,0]>0,[10,11,12,13,18,19,20,21])]*=0.001
    i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4/=w4.sum(1,keepdims=True)
    return i4.astype(np.uint8),w4.astype(np.float32)
bj,bw=skin_weights(pos)
# aperture: cut slit between existing upper/lower teeth + separator lines
cent=pos[idx].mean(1)
slit=((cent[:,0]/0.115)**2+((cent[:,1]-0.628)/0.010)**2<1.0)&(cent[:,2]>0.10)
sep=(np.abs(((cent[:,0]+0.12)%0.027)-0.0135)>0.0115)&(np.abs(cent[:,0])<0.12)&(cent[:,1]>0.605)&(cent[:,1]<0.652)&(cent[:,2]>0.14)
print('aperture faces cut slit',int(slit.sum()),'separators',int(sep.sum()))
idx=idx[~(slit|sep)]
def box(c,s):
    cx,cy,cz=c; hx,hy,hz=[v/2 for v in s]
    v=np.array([[cx+dx,cy+dy,cz+dz] for dx in(-hx,hx) for dy in(-hy,hy) for dz in(-hz,hz)],np.float32)
    f=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]],np.uint32)
    return v,f
def teeth(n,y0,drop):
    vs,fs=[],[]
    for i in range(n):
        t=(i-(n-1)/2)/max(n-1,1); tx=t*0.24; tz=0.185-(abs(t)*2)**2*0.05; ty=y0+(abs(t)*2)**2*0.02
        v,f=box((tx,ty,tz),(0.022,drop,0.016)); fs.append(f+sum(len(x) for x in vs)); vs.append(v)
    return np.vstack(vs),np.vstack(fs)
up_v,up_f=teeth(9,0.645,0.030); lo_v,lo_f=teeth(8,0.612,0.026)
# Google GNM v4 (Apache-2.0) tongue + mouth_sock fitted to Rin grin; keep Tripo teeth/gums
_g=np.load(f"{B}/gen/gnm_head_v4.npz",allow_pickle=True); _gp=_g['template_vertex_positions'].astype(float); _gt=_g['triangles']
_gnames=list(_g['vertex_group_names'])
def gnm_part(group,scale,center):
    m=_g['vertex_groups'][_gnames.index(group)]>0.5
    faces=_gt[m[_gt].all(1)]; used=np.unique(faces); remap=np.full(len(_gp),-1); remap[used]=np.arange(len(used))
    v=_gp[used]; v=(v-v.mean(0))*np.array(scale)+np.array(center)
    return v.astype(np.float32), remap[faces].astype(np.uint32)
cav_v,cav_f=gnm_part('mouth_sock',(2.9,1.9,1.7),(0,0.628,0.105))   # black interior sock
tg_v,tg_f=gnm_part('tongue',(3.4,2.0,2.0),(0,0.612,0.105))          # shiny black/gray tongue
print('GNM sock',cav_v.shape,cav_f.shape,'tongue',tg_v.shape,tg_f.shape)
# uvula: small fitted blob at back-top of sock (GNM has no separate uvula group)
_th,_ph=np.meshgrid(np.linspace(0,2*np.pi,14),np.linspace(0,np.pi,10))
uv_v=np.stack([0.016*np.sin(_ph)*np.cos(_th),0.652-0.030*(1-np.cos(_ph))/2,0.055+0.014*np.sin(_ph)*np.sin(_th)],-1).reshape(-1,3).astype(np.float32)
uv_f=[]
for i in range(9):
    for j in range(14):
        aa,bb=i*14+j,i*14+(j+1)%14; uv_f+=[[aa,bb,aa+14],[bb,bb+14,aa+14]]
uv_f=np.array(uv_f,np.uint32)
# black goo drips: 5 elongated blobs hanging from grin corners/center
goo_vs,goo_fs=[],[]
for gx,gl in [(-0.105,0.055),(-0.04,0.085),(0.045,0.10),(0.108,0.05)]:
    th2,ph2=np.meshgrid(np.linspace(0,2*np.pi,12),np.linspace(0,np.pi,10))
    r=0.008*(0.6+0.4*np.sin(ph2))
    v=np.stack([gx+r*np.cos(th2),0.615-gl*(1-np.cos(ph2))/2,0.175+0.6*r*np.sin(th2)],-1).reshape(-1,3).astype(np.float32)
    f=[]
    for i in range(9):
        for j in range(12):
            aa,bb=i*12+j,i*12+(j+1)%12; f+=[[aa,bb,aa+12],[bb,bb+12,aa+12]]
    goo_fs.append(np.array(f,np.uint32)+sum(len(x) for x in goo_vs)); goo_vs.append(v)
goo_v,goo_f=np.vstack(goo_vs),np.vstack(goo_fs)
parts=[("body_tripo_existing_teeth_gums",pos.astype(np.float32),idx.astype(np.uint32),None,None,vcol,0.5),
("gnm_mouth_sock_black",cav_v,cav_f,(0.01,0.01,0.015),4,None,0.55),
("gnm_tongue_black_gray_shiny",tg_v,tg_f,(0.08,0.08,0.09),23,None,0.12),
("uvula_black",uv_v,uv_f,(0.03,0.03,0.035),4,None,0.25),
("goo_black_ooze",goo_v,goo_f,(0.015,0.015,0.02),5,None,0.08)]
bin_parts,views,accs=[],[],[]
def add_acc(arr,typ,comp):
    raw=arr.tobytes(); off=sum(len(b) for b in bin_parts); bin_parts.append(raw+b"\x00"*(-len(raw)%4))
    views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
    if typ=="VEC3" and comp==5126: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    if typ=="SCALAR" and comp==5126: a["min"]=[float(arr.min())]; a["max"]=[float(arr.max())]
    accs.append(a); return len(accs)-1
# embed cleaned texture
tex_bytes=open(f"{B}/gen/rin-tripo-clean-basecolor.jpg",'rb').read()
tex_off=sum(len(b) for b in bin_parts); bin_parts.append(tex_bytes+b"\x00"*(-len(tex_bytes)%4))
views.append({"buffer":0,"byteOffset":tex_off,"byteLength":len(tex_bytes)}); tex_view=len(views)-1
meshes,materials=[],[]
for name,v,f,color,joint,vc,rough in parts:
    attrs={"POSITION":add_acc(v,"VEC3",5126)}
    if vc is not None:
        attrs["TEXCOORD_0"]=add_acc(uv,"VEC2",5126); attrs["JOINTS_0"]=add_acc(bj,"VEC4",5121); attrs["WEIGHTS_0"]=add_acc(bw,"VEC4",5126)
        mat={"name":name+"_mat","pbrMetallicRoughness":{"baseColorTexture":{"index":0},"roughnessFactor":rough,"metallicFactor":0},"doubleSided":True}
    else:
        jj=np.zeros((len(v),4),np.uint8); jj[:,0]=joint; ww=np.zeros((len(v),4),np.float32); ww[:,0]=1
        attrs["JOINTS_0"]=add_acc(jj,"VEC4",5121); attrs["WEIGHTS_0"]=add_acc(ww,"VEC4",5126)
        mat={"name":name+"_mat","pbrMetallicRoughness":{"baseColorFactor":[*color,1],"roughnessFactor":rough,"metallicFactor":0.1 if rough<0.2 else 0},"doubleSided":True}
    materials.append(mat)
    meshes.append({"name":name,"primitives":[{"attributes":attrs,"indices":add_acc(f.ravel().astype(np.uint32),"SCALAR",5125),"material":len(materials)-1}]})
ibm=np.tile(np.eye(4,dtype=np.float32),(len(J),1,1))
for i in range(len(J)): ibm[i,3,:3]=-jp[i]
ibm_acc=add_acc(ibm.reshape(len(J),16),"MAT4",5126)
nodes=[]
for i,(n,par,_) in enumerate(J):
    local=jp[i]-(jp[par] if par>=0 else 0)
    nodes.append({"name":n,"translation":local.tolist(),"children":[k for k,j in enumerate(J) if j[1]==i]})
mn=len(nodes)
for mi in range(len(meshes)): nodes.append({"name":parts[mi][0]+"_node","mesh":mi,"skin":0})
nodes.append({"name":"RinTripo","children":[0]+list(range(mn,mn+len(meshes)))})
def quat(axis,deg):
    a=math.radians(deg)/2; s=math.sin(a); return [axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)]
CLIPS={
 "mouth_open":{5:[(0,quat((1,0,0),0)),(0.5,quat((1,0,0),22)),(1.0,quat((1,0,0),0))]},
 "talk":{5:[(t/10,quat((1,0,0),a)) for t,a in enumerate([0,14,4,18,6,16,2,12,0])],
         23:[(t/10,quat((1,0,0),a)) for t,a in enumerate([0,-8,4,-10,2,-6,0,4,0])]},
 "creepy_tongue":{5:[(0,quat((1,0,0),6)),(0.6,quat((1,0,0),26)),(1.4,quat((1,0,0),26)),(2.0,quat((1,0,0),4))],
         23:[(0,quat((0,1,0),0)),(0.6,quat((1,0,0),-28)),(1.0,quat((0,1,0),24)),(1.4,quat((0,1,0),-24)),(2.0,quat((0,1,0),0))],
         4:[(0,quat((0,0,1),0)),(1.0,quat((0,0,1),7)),(2.0,quat((0,0,1),-5))]},
 "goo_ooze":{5:[(0,quat((1,0,0),4)),(0.8,quat((1,0,0),20)),(2.2,quat((1,0,0),20)),(3.0,quat((1,0,0),4))],
         23:[(0,quat((1,0,0),0)),(1.2,quat((1,0,0),-18)),(2.4,quat((0,1,0),16)),(3.0,quat((0,1,0),0))]},
 "grin_taunt":{4:[(0,quat((0,0,1),0)),(0.5,quat((0,0,1),9)),(1.0,quat((0,0,1),-9)),(1.5,quat((0,0,1),0))],
         5:[(0,quat((1,0,0),2)),(0.75,quat((1,0,0),12)),(1.5,quat((1,0,0),2))]},
 "fight_stance":{7:[(0,quat((0,0,1),55))],11:[(0,quat((0,0,1),-55))],8:[(0,quat((0,1,0),-35))],12:[(0,quat((0,1,0),35))],14:[(0,quat((1,0,0),-18))],18:[(0,quat((1,0,0),14))]},
 "crouch":{14:[(0,quat((1,0,0),-72))],18:[(0,quat((1,0,0),-72))],15:[(0,quat((1,0,0),108))],19:[(0,quat((1,0,0),108))],16:[(0,quat((1,0,0),-36))],20:[(0,quat((1,0,0),-36))],1:[(0,quat((1,0,0),24))],7:[(0,quat((0,0,1),30))],11:[(0,quat((0,0,1),-30))]},
}
anims=[]
for cname,tracks in CLIPS.items():
    samplers,channels=[],[]
    for node,keys in tracks.items():
        times=np.array([k[0] for k in keys],np.float32); quats=np.array([k[1] for k in keys],np.float32)
        samplers.append({"input":add_acc(times.reshape(-1,1),"SCALAR",5126),"output":add_acc(quats,"VEC4",5126),"interpolation":"LINEAR"})
        channels.append({"sampler":len(samplers)-1,"target":{"node":node,"path":"rotation"}})
    anims.append({"name":cname,"samplers":samplers,"channels":channels})
gltf={"asset":{"version":"2.0","generator":"WH Rin Tripo pipeline — Muse Cape"},"scene":0,"scenes":[{"nodes":[len(nodes)-1]}],
"nodes":nodes,"meshes":meshes,"materials":materials,
"images":[{"bufferView":tex_view,"mimeType":"image/jpeg","name":"rin_clean_basecolor"}],
"samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497}],"textures":[{"source":0,"sampler":0}],
"skins":[{"name":"RinRig","joints":list(range(len(J))),"inverseBindMatrices":ibm_acc,"skeleton":0}],
"animations":anims,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":sum(len(b) for b in bin_parts)}],
"extras":{"source":"owner Tripo share 25221924-1e92-42ac-9300-f9b88ee4c1f6","aura":"black aura engine after-effect only, not baked","goo":"goo_ooze clip + goo_black_ooze mesh, toggle/scale in engine for sometimes"}}
js=json.dumps(gltf).encode(); js+=b" "*(-len(js)%4); blob=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(blob),b"BIN\x00")+blob
open(f"{B}/gen/rin-tripo-rigged.glb","wb").write(glb); print('wrote rigged',len(glb),'joints',len(J),'clips',list(CLIPS))
# proof FK renders
def fk(rots):
    def qmat(q):
        x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    W=[None]*len(J)
    for i,(n,par,_) in enumerate(J):
        M=np.eye(4); M[:3,:3]=qmat(rots.get(i,[0,0,0,1])); M[:3,3]=jp[i]-(jp[par] if par>=0 else 0)
        W[i]=M if par<0 else W[par]@M
    return W
def pose(rots):
    W=fk(rots); skin=[W[i]@np.vstack([np.hstack([np.eye(3),-jp[i].reshape(3,1)]),[0,0,0,1]]) for i in range(len(J))]
    out=[]
    for name,v,f,color,joint,vc,rough in parts:
        if vc is not None:
            P=np.zeros_like(v,dtype=float)
            for k in range(4):
                M=np.array([skin[j] for j in bj[:,k]]); P+=bw[:,k:k+1]*(np.einsum('nij,nj->ni',M[:,:3,:3],v)+M[:,:3,3])
            out.append((P,f,vc))
        else:
            M=skin[joint]; out.append((v@M[:3,:3].T+M[:3,3],f,np.tile(np.array(color,np.float32),(len(v),1))))
    return out
def render(posed,yaw=0,size=560,zoom=1.0,cy=0.0,aura=False):
    a=math.radians(yaw); Ry=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
    img=Image.new('RGB',(size,size),(255,120,170) if not aura else (12,12,16)); d=ImageDraw.Draw(img); tris=[]
    for P,f,c in posed:
        Pr=P@Ry.T; T=Pr[f]; n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        shade=np.clip(0.45+0.55*np.abs(n@np.array([0.3,0.6,0.74])),0,1); fc=c[f].mean(1)*shade[:,None]
        tris += [(T[i,:,2].mean(),T[i],fc[i]) for i in range(len(f))]
    tris.sort(key=lambda t:t[0]); s=size*0.46*zoom
    if aura:  # after-effect concept: black silhouette halo offset passes
        for dx,dy in [(6,0),(-6,0),(0,6),(0,-6),(5,5),(-5,-5)]:
            for _,T,c in tris[::3]:
                d.polygon([(size/2+p[0]*s+dx,size/2-(p[1]-cy)*s+dy) for p in T],fill=(0,0,0))
    for _,T,c in tris:
        d.polygon([(size/2+p[0]*s,size/2-(p[1]-cy)*s) for p in T],fill=tuple((np.clip(c,0,1)*255).astype(int)))
    return img
rest=pose({}); mouth=pose({5:quat((1,0,0),24),23:quat((1,0,0),-22)})
crouch=[(P+np.array([0,-0.30,0.06]),f,c) for P,f,c in pose({n:k[0][1] for n,k in CLIPS['crouch'].items()})]
sheet=Image.new('RGB',(1680,760),(18,18,18)); d=ImageDraw.Draw(sheet)
for i,(im,lab) in enumerate([(render(rest),"TRIPO FRONT cleaned white"),(render(mouth,zoom=2.6,cy=0.62),"MOUTH OPEN black cavity/tongue/goo"),(render(rest,aura=True),"BLACK AURA after-effect concept")]):
    sheet.paste(im,(560*i,60)); d.text((560*i+12,18),lab,fill=(255,255,255))
d.text((12,660),"Owner Tripo body 60k tris + rig/jaw/teeth/black cavity/shiny tongue/goo. Software FK render, not in-engine. — Muse Cape",fill=(200,200,200))
sheet.save(f"{B}/proof/rin-tripo-rigged-proof.png")
frames=[render(rest,yaw=y,size=480) for y in range(0,360,20)]
frames[0].save(f"{B}/proof/rin-tripo-turntable.gif",save_all=True,append_images=frames[1:],duration=110,loop=0)
# mouth talk gif
tframes=[render(pose({5:quat((1,0,0),a),23:quat((1,0,0),-a*0.8)}),size=480,zoom=2.4,cy=0.62) for a in [0,14,4,18,6,16,2,12,0,20,8,0]]
tframes[0].save(f"{B}/proof/rin-tripo-talk.gif",save_all=True,append_images=tframes[1:],duration=130,loop=0)
print('proof done')
