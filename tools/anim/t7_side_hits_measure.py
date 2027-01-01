import json, numpy as np
idx=json.load(open('game/assets/anim/t7/hit-reactions/index.json'))
sk=json.load(open('game/assets/anim/t7/edd/skeleton.json'))
rest={j['name']:np.array(j['rest']) for j in sk['joints']}; par={j['name']:j['parent'] for j in sk['joints']}
shards={}
def clip(k):
    f=idx['shards'][idx['clips'][k]['shard']]['file']
    if f not in shards: shards[f]=json.load(open('game/assets/anim/t7/hit-reactions/'+f))['clips']
    return shards[f][k]
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def stats(k):
    c=clip(k); B=c['bones']; n=len(c['root_t']); out=[]
    for f in range(n):
        G={};P={}
        for b in B:
            L=q2m(c['rot_xyzw'][b][f]); p=par[b]
            G[b]=L if p is None else G[p]@L
            P[b]=np.array(c['root_t'][f]) if p is None else P[p]+G[p]@(rest[b]-rest[p])
        fwd=G['Hips']@np.array([0,0,1.]); yaw=np.degrees(np.arctan2(fwd[0],fwd[2]))
        out.append((P['Head'][0]-P['Hips'][0], P['Hips'][0], yaw))
    a=np.array(out); h0=a[0]
    i=np.argmax(np.abs(a[:,0]-h0[0]))
    return round(a[i,0]-h0[0],3), round(a[-1,1]-h0[1],3), round(a[np.argmax(np.abs(a[:,2]-h0[2])),2]-h0[2],1)
for k in ['common_750','common_751','common_752','common_1314','common_1337','common_754']:
    print(k, 'head lateral (+=char left) %s, hips x move %s, max yaw change %s' % stats(k))
def early(k, nf=8):
    c=clip(k); B=c['bones']; res=[]
    for f in range(min(nf+1,len(c['root_t']))):
        G={};P={}
        for b in B:
            L=q2m(c['rot_xyzw'][b][f]); p=par[b]
            G[b]=L if p is None else G[p]@L
            P[b]=np.array(c['root_t'][f]) if p is None else P[p]+G[p]@(rest[b]-rest[p])
        res.append((P['Head'], P['Chest'], P['LeftShoulder'], P['RightShoulder'], G['Hips']))
    h0=res[0]; R0=h0[4]
    d=lambda a,b: (R0.T@(a-b)).round(3)
    return 'head %s chest %s Lsh %s Rsh %s' % (d(res[-1][0],h0[0]), d(res[-1][1],h0[1]), d(res[-1][2],h0[2]), d(res[-1][3],h0[3]))
print('--- first 8 frames, in the body frame at frame 0 (x=+left, z=+forward)')
for k in ['common_750','common_751','common_752','common_1314','common_1337','common_753','common_754']: print(k, early(k))
