# Eyes11 gates vs eyes10. Signed: Muse Fringe
import sys, json, hashlib, math
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/src')
from glb import *
import numpy as np
P={'eyes10':'/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/okashii-eyes10.glb',
   'eyes11':'/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/okashii-eyes11.glb'}
G={k:load(v) for k,v in P.items()}
def prims(j): return {n['name']:j['meshes'][n['mesh']]['primitives'][0] for n in j['nodes'] if 'mesh' in n}
PR={k:prims(j) for k,(j,b) in G.items()}
def arr(tag,name,kind,key):
    j,b=G[tag]; p=PR[tag][name]
    ai=p['attributes'][key] if kind=='attr' else p['targets'][kind][key]
    a=j['accessors'][ai]
    if 'bufferView' in a and 'sparse' not in a: return acc(j,b,ai)
    out=acc(j,b,ai).astype(np.float64) if 'bufferView' in a else np.zeros((a['count'],3))
    if 'sparse' in a:
        sp=a['sparse']
        def raw(bvi,ct,typ,cnt):
            bv=j['bufferViews'][bvi]; dt=DT[ct]; nn=N[typ]; base=bv.get('byteOffset',0)
            return np.frombuffer(b,dtype=dt,count=cnt*nn,offset=base).reshape(cnt,nn)
        idx=raw(sp['indices']['bufferView'],sp['indices']['componentType'],'SCALAR',sp['count']).ravel()
        out[idx]=raw(sp['values']['bufferView'],a['componentType'],a['type'],sp['count'])
    return out
def same(a,b): return a.shape==b.shape and bool(np.array_equal(a,b))
g={}
for nm in ['GNM_LID_L','GNM_LID_R','GNM_EYE_L','GNM_EYE_R','GNM_SOCKET_L','GNM_SOCKET_R','GNM_EYE_3','GNM_SOCKET_3','GNM_LID_3']:
    ok=all(same(arr('eyes10',nm,'attr',k),arr('eyes11',nm,'attr',k)) for k in PR['eyes10'][nm]['attributes'])
    ok&=all(same(arr('eyes10',nm,ti,k),arr('eyes11',nm,ti,k)) for ti,tg in enumerate(PR['eyes10'][nm].get('targets',[])) for k in tg)
    g[nm+'_identical_eyes10']=bool(ok)
names=G['eyes11'][0]['meshes'][0]['extras']['targetNames']
for part in ['OkashiiGyoza','GNM_LIP_ROLL']:
    for ti,mn in enumerate(names):
        s=same(arr('eyes10',part,ti,'POSITION'),arr('eyes11',part,ti,'POSITION'))
        if mn=='OO': g[part+'_OO_morph_changed']=bool(not s)
        else: g[part+'_morph_'+mn+'_identical']=bool(s)
g['materials_identical']=G['eyes10'][0]['materials']==G['eyes11'][0]['materials']
g['animations_identical']=G['eyes10'][0]['animations']==G['eyes11'][0]['animations']
g['images_identical']=G['eyes10'][0]['images']==G['eyes11'][0]['images']
for k in ['POSITION','NORMAL','TEXCOORD_0']:
    g['skin_'+k+'_identical']=same(arr('eyes10','OkashiiGyoza','attr',k),arr('eyes11','OkashiiGyoza','attr',k))
    g['roll_'+k+'_identical']=same(arr('eyes10','GNM_LIP_ROLL','attr',k),arr('eyes11','GNM_LIP_ROLL','attr',k))
    if k!='TEXCOORD_0': g['sock_'+k+'_identical']=same(arr('eyes10','GNM_MOUTH_SOCK','attr',k),arr('eyes11','GNM_MOUTH_SOCK','attr',k))
# skin weights unchanged outside lip/cheek band
skin=arr('eyes11','OkashiiGyoza','attr','POSITION').astype(float)
band=(np.abs(skin[:,0])<0.06)&(skin[:,1]>1.49)&(skin[:,1]<1.56)&(skin[:,2]>0.02)
for k in ['JOINTS_0','WEIGHTS_0']:
    a=arr('eyes10','OkashiiGyoza','attr',k); c=arr('eyes11','OkashiiGyoza','attr',k)
    g['skin_'+k+'_identical_outside_band']=bool(np.array_equal(a[~band],c[~band]))
# aperture line exact (roll unchanged position)
roll=arr('eyes11','GNM_LIP_ROLL','attr','POSITION').astype(float); NC=97
g['upper_lip_line_center_mm']=float(roll[NC+NC//2,1]*1000)
g['lower_lip_line_center_mm']=float(roll[5*NC+NC//2,1]*1000)
g['aperture_center_mm']=float(0.5*(roll[NC+NC//2,1]+roll[5*NC+NC//2,1])*1000)
g['aperture_offset_vs_painted_1527.09_mm']=g['aperture_center_mm']-1527.0913725490193
# weights
jn=[G['eyes11'][0]['nodes'][i]['name'] for i in G['eyes11'][0]['skins'][0]['joints']]
JAW=jn.index('Jaw')
def jaw(tag,nm):
    ji=arr(tag,nm,'attr','JOINTS_0'); jw=arr(tag,nm,'attr','WEIGHTS_0').astype(float)
    return np.where(ji==JAW,jw,0).sum(1)
sock=arr('eyes11','GNM_MOUTH_SOCK','attr','POSITION').astype(float)
sj10,sj11=jaw('eyes10','GNM_MOUTH_SOCK'),jaw('eyes11','GNM_MOUTH_SOCK')
g['sock_jaw_mean_before']=float(sj10.mean()); g['sock_jaw_mean_after']=float(sj11.mean())
g['sock_upper_y1536_jaw_max_after']=float(sj11[sock[:,1]*1000>=1536].max())
g['sock_lower_y1518_jaw_min_after']=float(sj11[sock[:,1]*1000<=1518].min())
g['sock_upper_front_y1534_jaw_max_after']=float(sj11[(sock[:,1]*1000>=1534)&(sock[:,2]>0.025)].max())
g['sock_upper_head_locked']=bool(g['sock_upper_y1536_jaw_max_after']==0.0 and g['sock_upper_front_y1534_jaw_max_after']<0.1)
rj10,rj11=jaw('eyes10','GNM_LIP_ROLL'),jaw('eyes11','GNM_LIP_ROLL')
g['roll_corner_jaw_before']=[float(rj10[r*NC]) for r in range(4,8)]
g['roll_corner_jaw_after']=[float(rj11[r*NC]) for r in range(4,8)]
g['roll_center_jaw_after']=[float(rj11[r*NC+NC//2]) for r in range(4,8)]
g['roll_upper_jaw_max']=float(rj11[:4*NC].max())
skj=jaw('eyes11','OkashiiGyoza')
upper=(skin[:,1]>1.5279)&(np.abs(skin[:,0])<0.030)&(skin[:,2]>0.040)&(skin[:,1]<1.560)
g['upper_lip_skin_jaw_max']=float(skj[upper].max())
# posed displacement / opening AA jaw10, OH jaw12, OO jaw6 (morph+bone)
PIVOT=np.array([0,1.588,-0.005])
def pose(tag,nm,mn,deg):
    P=arr(tag,nm,'attr','POSITION').astype(float).copy()
    if mn and PR[tag][nm].get('targets'):
        P=P+arr(tag,nm,names.index(mn),'POSITION').astype(float)
    w=jaw(tag,nm); ang=math.radians(deg)
    Rx=np.array([[1,0,0],[0,math.cos(ang),-math.sin(ang)],[0,math.sin(ang),math.cos(ang)]])
    return P*(1-w[:,None])+(((P-PIVOT)@Rx.T)+PIVOT)*w[:,None]
for label,mn,deg in [('AA','AA',10),('OH','OH',12),('OO','OO',6)]:
    for tag in ['eyes10','eyes11']:
        Q=pose(tag,'GNM_LIP_ROLL',mn,deg)
        g[f'{label}_{tag}_opening_center_mm']=float((Q[NC+NC//2,1]-Q[5*NC+NC//2,1])*1000)
        g[f'{label}_{tag}_opening_corner_mm']=float((Q[NC,1]-Q[5*NC,1])*1000)
        QS=pose(tag,'GNM_MOUTH_SOCK',None,deg)
        up=(sock[:,1]>1.53)&(sock[:,2]>0.025)
        g[f'{label}_{tag}_sock_upper_front_dy_mm']=float((QS[up,1]-sock[up,1]).mean()*1000)
        g[f'{label}_{tag}_sock_front_z_mm']=float(QS[:,2].max()*1000)
# dentition seating
for nm in ['GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_GUMS_UPPER','GNM_GUMS_LOWER','GNM_TONGUE']:
    g[nm+'_front_z_mm']=float(arr('eyes11',nm,'attr','POSITION').astype(float)[:,2].max()*1000)
    g[nm+'_front_z_before_mm']=float(arr('eyes10',nm,'attr','POSITION').astype(float)[:,2].max()*1000)
g['lower_teeth_behind_upper_mm']=g['GNM_TEETH_UPPER_front_z_mm']-g['GNM_TEETH_LOWER_front_z_mm']
g['lower_gum_behind_lower_teeth_mm']=g['GNM_TEETH_LOWER_front_z_mm']-g['GNM_GUMS_LOWER_front_z_mm']
# aperture spanning flap tris
for tag in ['eyes10','eyes11']:
    j,b=G[tag]; tri=acc(j,b,PR[tag]['OkashiiGyoza']['indices']).ravel().astype(int).reshape(-1,3)
    cent=skin[tri].mean(1); ys=skin[tri,1]*1000
    span=(ys.max(1)>1528.1)&(ys.min(1)<1526.1)&(np.abs(cent[:,0])<0.022)&(cent[:,2]>0.05)
    g[tag+'_aperture_spanning_tris']=int(span.sum()); g[tag+'_skin_tris']=int(len(tri))
g['aperture_flap_removed']=bool(g['eyes11_aperture_spanning_tris']==0)
# sock edge stretch AA/OH
stri=acc(G['eyes11'][0],G['eyes11'][1],PR['eyes11']['GNM_MOUTH_SOCK']['indices']).ravel().astype(int).reshape(-1,3)
edges=np.unique(np.sort(np.vstack([stri[:,[0,1]],stri[:,[1,2]],stri[:,[2,0]]]),axis=1),axis=0)
rest=np.linalg.norm(sock[edges[:,1]]-sock[edges[:,0]],axis=1)
for label,deg in [('AA',10),('OH',12)]:
    for tag in ['eyes10','eyes11']:
        Q=pose(tag,'GNM_MOUTH_SOCK',None,deg)
        r=np.linalg.norm(Q[edges[:,1]]-Q[edges[:,0]],axis=1)/np.maximum(rest,1e-9)
        g[f'sock_stretch_{label}_{tag}']={'p99':float(np.percentile(r,99)),'max':float(r.max())}
g['model_sha256']=hashlib.sha256(open(P['eyes11'],'rb').read()).hexdigest()
print(json.dumps(g,indent=1))
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/gates.json','w'),indent=1)
bools=[v for v in g.values() if isinstance(v,bool)]
print('BOOL GATES',sum(bools),'/',len(bools))
assert all(bools),'GATE FAIL'
print('ALL BOOL GATES PASS')
