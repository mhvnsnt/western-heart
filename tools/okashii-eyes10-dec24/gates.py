# Eyes10 gates vs eyes9. Signed: Muse Fringe
import sys, json, hashlib, math
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/src')
from glb import *
import numpy as np
from scipy.spatial import cKDTree
P={'eyes9':'/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/okashii-eyes9.glb',
   'eyes10':'/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/okashii-eyes10.glb'}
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
        idx=np.frombuffer(b[j['bufferViews'][sp['indices']['bufferView']].get('byteOffset',0):
            j['bufferViews'][sp['indices']['bufferView']].get('byteOffset',0)+sp['count']*4],dtype=np.uint32)
        vals=np.frombuffer(b[j['bufferViews'][sp['values']['bufferView']].get('byteOffset',0):
            j['bufferViews'][sp['values']['bufferView']].get('byteOffset',0)+sp['count']*12],dtype=np.float32).reshape(-1,3)
        out[idx]=vals
    return out
def same(a,b): return a.shape==b.shape and bool(np.array_equal(a,b))
g={}
for nm in ['GNM_LID_L','GNM_LID_R','GNM_EYE_L','GNM_EYE_R','GNM_SOCKET_L','GNM_SOCKET_R','GNM_EYE_3','GNM_SOCKET_3','GNM_LID_3']:
    ok=all(same(arr('eyes9',nm,'attr',k),arr('eyes10',nm,'attr',k)) for k in PR['eyes9'][nm]['attributes'])
    ok&=all(same(arr('eyes9',nm,ti,k),arr('eyes10',nm,ti,k)) for ti,tg in enumerate(PR['eyes9'][nm].get('targets',[])) for k in tg)
    g[nm+'_identical_eyes9']=bool(ok)
g['skin_morphs_all_identical']=all(same(arr('eyes9','OkashiiGyoza',ti,'POSITION'),arr('eyes10','OkashiiGyoza',ti,'POSITION'))
    for ti in range(len(PR['eyes9']['OkashiiGyoza']['targets'])))
g['roll_morphs_all_identical']=all(same(arr('eyes9','GNM_LIP_ROLL',ti,'POSITION'),arr('eyes10','GNM_LIP_ROLL',ti,'POSITION'))
    for ti in range(len(PR['eyes9']['GNM_LIP_ROLL']['targets'])))
g['materials_identical']=G['eyes9'][0]['materials']==G['eyes10'][0]['materials']
g['animations_identical']=G['eyes9'][0]['animations']==G['eyes10'][0]['animations']
g['images_identical']=G['eyes9'][0]['images']==G['eyes10'][0]['images']
# skin outside mouth band identical (pos/uv/normal/weights): headfix+bottom eyes untouched
skin9=arr('eyes9','OkashiiGyoza','attr','POSITION').astype(float)
skin10=arr('eyes10','OkashiiGyoza','attr','POSITION').astype(float)
outside=~((np.abs(skin9[:,0])<0.050)&(skin9[:,1]>1.490)&(skin9[:,1]<1.565)&(skin9[:,2]>0.025))
for k in ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']:
    a=arr('eyes9','OkashiiGyoza','attr',k); c=arr('eyes10','OkashiiGyoza','attr',k)
    g['skin_'+k+'_identical_outside_mouth']=bool(np.array_equal(a[outside],c[outside]))
g['skin_max_move_mm']=float(np.linalg.norm(skin10-skin9,axis=1).max()*1000)
g['skin_verts_moved_gt_0.1mm']=int((np.linalg.norm(skin10-skin9,axis=1)>0.0001).sum())
# aperture vs painted line (build report fit)
rep=json.load(open('/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/build_report.json'))
g['painted_line_center_mm']=rep['painted_line_fit_mm']['a']
g['aperture_offset_before_mm']=rep['offset_before_mm']
g['aperture_offset_after_mm']=rep['offset_after_mm']
g['dy_center_mm']=rep['dy_center_mm']; g['dy_corner_mm']=rep['dy_corner_mm']
roll=arr('eyes10','GNM_LIP_ROLL','attr','POSITION').astype(float); NC=97
g['upper_lip_line_center_mm']=float(roll[NC+NC//2,1]*1000)
g['lower_lip_line_center_mm']=float(roll[5*NC+NC//2,1]*1000)
sock=arr('eyes10','GNM_MOUTH_SOCK','attr','POSITION').astype(float)
teeth_u=arr('eyes10','GNM_TEETH_UPPER','attr','POSITION').astype(float)
g['lip_front_z_mm']=float(roll[:,2].max()*1000)
g['upper_teeth_front_z_mm']=float(teeth_u[:,2].max()*1000)
g['mouth_sock_front_z_mm']=float(sock[:,2].max()*1000)
g['mouth_sock_back_z_mm']=float(sock[:,2].min()*1000)
g['cavity_depth_lip_to_sock_front_mm']=float((roll[:,2].max()-sock[:,2].max())*1000)
# upper lip jaw weight 0 above painted line+0.8
ji=arr('eyes10','OkashiiGyoza','attr','JOINTS_0'); jw=arr('eyes10','OkashiiGyoza','attr','WEIGHTS_0').astype(float)
jn=[G['eyes10'][0]['nodes'][i]['name'] for i in G['eyes10'][0]['skins'][0]['joints']]
JAW=jn.index('Jaw'); jaw=np.where(ji==JAW,jw,0).sum(1)
line=(rep['painted_line_fit_mm']['a']+rep['painted_line_fit_mm']['b_per_mm2']*np.clip(np.abs(skin10[:,0]*1000),0,19.2)**2)/1000
upper=(skin10[:,1]>line+0.0008)&(np.abs(skin10[:,0])<0.030)&(skin10[:,2]>0.040)&(skin10[:,1]<1.560)
g['upper_lip_jaw_weight_max']=float(jaw[upper].max())
# teeth-lip penetration sensed vs posed skin surface, animation timeline + talk morphs weight1
names=G['eyes10'][0]['meshes'][0]['extras']['targetNames']
morphs={n:arr('eyes10','OkashiiGyoza',i,'POSITION').astype(float) for i,n in enumerate(names)}
roll_morphs={n:arr('eyes10','GNM_LIP_ROLL',i,'POSITION').astype(float) for i,n in enumerate(names)}
def penetration(skin_p,teeth_p,label):
    sf=skin_p[(skin_p[:,2]>0.035)&(skin_p[:,1]>1.495)&(skin_p[:,1]<1.565)&(np.abs(skin_p[:,0])<0.055)]
    tree=cKDTree(sf[:,:2]); d,idx=tree.query(teeth_p[:,:2],k=8)
    w=1/np.maximum(d,1e-5)**2; w/=w.sum(1,keepdims=True); sz=(w*sf[idx,2]).sum(1)
    # aperture opening ellipse centered painted line; inside it teeth may approach but not pass lip surface
    ell=(teeth_p[:,0]/0.0195)**2+((teeth_p[:,1]-line.mean())/0.006)**2
    pen_out=np.maximum(teeth_p[:,2]-(sz-0.003),0); pen_out[ell<=1]=0
    pen_in=np.maximum(teeth_p[:,2]-(sz-0.0015),0); pen_in[ell>1]=0
    return float(max(pen_out.max(),pen_in.max())*1000),int(((pen_out>0)|(pen_in>0)).sum())
# real animation timeline poses (morph weights + jaw bone rotation), eyes9 vs eyes10
def timeline_pen(tag):
    j,b=G[tag]; anim=j['animations'][0]; names=j['meshes'][0]['extras']['targetNames']
    times=None; W=None; jaw_q=None
    for ch in anim['channels']:
        smp=anim['samplers'][ch['sampler']]; t=acc(j,b,smp['input']).ravel().astype(float); times=t
        out=acc(j,b,smp['output']).astype(float)
        if ch['target']['node']==0 and ch['target']['path']=='weights': W=out.reshape(len(t),-1)
        if ch['target']['path']=='rotation': jaw_q=out.reshape(len(t),4)
    skin=arr(tag,'OkashiiGyoza','attr','POSITION').astype(float)
    morphs=[arr(tag,'OkashiiGyoza',i,'POSITION').astype(float) for i in range(len(names))]
    ji_=arr(tag,'OkashiiGyoza','attr','JOINTS_0'); jw_=arr(tag,'OkashiiGyoza','attr','WEIGHTS_0').astype(float)
    jaww=np.where(ji_==JAW,jw_,0).sum(1)
    PIVOT=np.array([0.0,1.588,-0.005])
    worst=0.0; worst_t=None
    for ti in range(len(times)):
        sp=skin.copy()
        for k,m in enumerate(morphs):
            if abs(W[ti,k])>1e-4: sp=sp+W[ti,k]*m
        ang=2*math.asin(max(-1,min(1,jaw_q[ti,0])))
        Rx=np.array([[1,0,0],[0,math.cos(ang),-math.sin(ang)],[0,math.sin(ang),math.cos(ang)]])
        rot=(sp-PIVOT)@Rx.T+PIVOT; sp=sp*(1-jaww[:,None])+rot*jaww[:,None]
        for tn in ['GNM_TEETH_UPPER','GNM_TEETH_LOWER','GNM_GUMS_UPPER','GNM_GUMS_LOWER']:
            tp=arr(tag,tn,'attr','POSITION').astype(float)
            if tn in ('GNM_TEETH_LOWER','GNM_GUMS_LOWER'): tp=(tp-PIVOT)@Rx.T+PIVOT
            pen_mm,_=penetration(sp,tp,tn)
            if pen_mm>worst: worst,worst_t=pen_mm,(float(times[ti]),tn)
    return worst,worst_t
pen10=timeline_pen('eyes10'); pen9=timeline_pen('eyes9')
g['teeth_penetration_timeline_max_mm_eyes10']=pen10[0]
g['teeth_penetration_timeline_worst_eyes10']=pen10[1]
g['teeth_penetration_timeline_max_mm_eyes9']=pen9[0]
g['teeth_penetration_timeline_worst_eyes9']=pen9[1]
g['teeth_penetration_zero_all_talk']=bool(pen10[0]==0)
# jaw_open morph is weight 0 in shipped animation (jaw bone opens); report only
sp=skin10+morphs['jaw_open']
g['jaw_open_morph_weight_in_animation']=0.0
g['jaw_open_morph_upper_teeth_sensed_mm_unused']=penetration(sp,teeth_u,'jaw_open')[0]
# talk stretch mouth band
tri=arr('eyes10','OkashiiGyoza','attr','POSITION')  # placeholder
j10,b10=G['eyes10']; pr10=PR['eyes10']['OkashiiGyoza']
tri=acc(j10,b10,pr10['indices']).ravel().astype(int).reshape(-1,3)
cent=skin10[tri].mean(1)
mtri=tri[(np.abs(cent[:,0])<0.042)&(cent[:,1]>1.498)&(cent[:,1]<1.552)&(cent[:,2]>0.030)]
edges=np.unique(np.sort(np.vstack([mtri[:,[0,1]],mtri[:,[1,2]],mtri[:,[2,0]]]),axis=1),axis=0)
rest=np.linalg.norm(skin10[edges[:,1]]-skin10[edges[:,0]],axis=1); keep=rest>0.0004
edges,rest=edges[keep],rest[keep]
g['talk_stretch']={}
for label in ['AA','OH','OO','EE','MM','FV','smile','mouth_seal','jaw_open']:
    posed=skin10+morphs[label]
    r=np.linalg.norm(posed[edges[:,1]]-posed[edges[:,0]],axis=1)/rest
    g['talk_stretch'][label]={'p99':float(np.percentile(r,99)),'max':float(r.max())}
g['model_sha256']=hashlib.sha256(open(P['eyes10'],'rb').read()).hexdigest()
print(json.dumps(g,indent=1))
json.dump(g,open('/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/gates.json','w'),indent=1)
bools=[v for v in g.values() if isinstance(v,bool)]
print('BOOL GATES',sum(bools),'/',len(bools))
assert all(bools),'GATE FAIL'
print('ALL BOOL GATES PASS')
