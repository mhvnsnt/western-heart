import json,math
import numpy as np
exec(open('analyze_jaw.py').read().split('for path in')[0])
def audit(path,piv_game,deg=16):
 g,buf=load(path);at=g['meshes'][0]['primitives'][0]['attributes']
 pos=dec(g,buf,at['POSITION']).astype(float);bj=dec(g,buf,at['JOINTS_0']);bw=dec(g,buf,at['WEIGHTS_0']).astype(float)/255
 gp=np.stack([pos[:,2],pos[:,1],pos[:,0]],1)*2
 jw=np.where(bj==5,bw,0).sum(1)
 # jaw rotation in game frame about span axis x, opening = front down
 th=math.radians(deg);piv=np.array(piv_game,float)
 R=np.array([[1,0,0],[0,math.cos(th),-math.sin(th)],[0,math.sin(th),math.cos(th)]])
 # sign: point front (z+) should go down (y-): y' = y cos - z sin? test via formula below
 Q=(gp-piv)@R.T+piv
 # if front went up, flip
 chin=(np.abs(gp[:,0])<0.03)&(gp[:,1]>0.52)&(gp[:,1]<0.56)&(gp[:,2]>0.15)
 if Q[chin,1].mean()>gp[chin,1].mean():
  R=np.array([[1,0,0],[0,math.cos(th),math.sin(th)],[0,-math.sin(th),math.cos(th)]]);Q=(gp-piv)@R.T+piv
 disp=np.linalg.norm((Q-gp)*jw[:,None],axis=1)
 ear=(np.abs(gp[:,0])>0.14)&(gp[:,1]>0.55)&(gp[:,1]<0.75)
 cheek=(np.abs(gp[:,0])>0.135)&(gp[:,1]>0.52)&(gp[:,1]<0.72)&(gp[:,2]>0)
 above=(gp[:,1]>0.66)&(np.abs(gp[:,0])<0.2)
 m=jw>0.01
 return {"jawVerts>0.01":int(m.sum()),"jawX":[round(float(gp[m,0].min()),3),round(float(gp[m,0].max()),3)],
 "jawY":[round(float(gp[m,1].min()),3),round(float(gp[m,1].max()),3)],
 "jawZ":[round(float(gp[m,2].min()),3),round(float(gp[m,2].max()),3)],
 "earVerts":int(ear.sum()),"earJawVerts":int((ear&(jw>0.01)).sum()),"earMaxDisp":round(float(disp[ear].max()),6),
 "cheekJawVerts":int((cheek&(jw>0.01)).sum()),"aboveMouthJawVerts":int((above&(jw>0.01)).sum()),
 "chinMeanDisp":round(float(disp[chin].mean()),4),"maxDisp":round(float(disp.max()),4)}
out={"v5_wrong":audit('gen/rin-tripo-fullres-rigged-v5.glb',(0,0.635,-0.025)),
"v6_industry":audit('gen/rin-tripo-fullres-rigged-v6.glb',(0,0.655,-0.02)),"jawDeg":16,
"method":"jaw weight footprint + displacement at 16deg about each hinge; ears/cheeks/above-mouth must be 0 in v6"}
json.dump(out,open('gen/rin-jaw-audit-v6.json','w'),indent=1);print(json.dumps(out,indent=1))
