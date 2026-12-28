import json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class GLB:
    def __init__(self,path):
        d=open(path,'rb').read(); self.raw=d
        clen,=struct.unpack('<I',d[12:16]); self.g=json.loads(d[20:20+clen])
        off=20+clen; blen,btype=struct.unpack('<II',d[off:off+8]); self.bin=d[off+8:off+8+blen]
        self.names=[n.get('name','') for n in self.g['nodes']]
        self.byname={n:i for i,n in enumerate(self.names)}
        self.parent={}
        for i,n in enumerate(self.g['nodes']):
            for c in n.get('children',[]): self.parent[c]=i
    def acc(self,idx):
        a=self.g['accessors'][idx]; bv=self.g['bufferViews'][a['bufferView']]
        dt=CT[a['componentType']]; n=NC[a['type']]
        start=bv.get('byteOffset',0)+a.get('byteOffset',0)
        stride=bv.get('byteStride')
        if stride and stride!=np.dtype(dt).itemsize*n:
            arr=np.lib.stride_tricks.as_strided(np.frombuffer(self.bin,dtype=np.uint8,offset=start),
                shape=(a['count'],stride),strides=(stride,1))[:,:np.dtype(dt).itemsize*n]
            arr=np.ascontiguousarray(arr).view(dt).reshape(a['count'],n)
        else:
            arr=np.frombuffer(self.bin,dtype=dt,count=a['count']*n,offset=start).reshape(a['count'],n)
        arr=np.array(arr)
        if a.get('normalized'):
            mx=np.iinfo(dt).max; arr=arr.astype(np.float64)/mx
        return arr
    def prim(self): return self.g['meshes'][0]['primitives'][0]
    def attr(self,name): return self.acc(self.prim()['attributes'][name])
    def indices(self): return self.acc(self.prim()['indices']).reshape(-1).astype(np.int64)
def q2m(q):
    x,y,z,w=q/np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(m):
    t=np.trace(m)
    if t>0:
        s=np.sqrt(t+1)*2; q=np.array([(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4])
    else:
        i=np.argmax(np.diag(m)); j,k=(i+1)%3,(i+2)%3
        s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2; q=np.empty(4)
        q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s; q[3]=(m[k,j]-m[j,k])/s
    return q/np.linalg.norm(q)
def slerp(a,b,t):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); d=np.dot(a,b)
    if d<0: b=-b; d=-d
    if d>0.9995:
        q=a+t*(b-a); return q/np.linalg.norm(q)
    th=np.arccos(np.clip(d,-1,1)); return (np.sin((1-t)*th)*a+np.sin(t*th)*b)/np.sin(th)
def aim(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=np.dot(a,b)
    if c>0.999999: return np.eye(3)
    if c<-0.999999:
        ax=np.array([1.,0,0]) if abs(a[0])<0.9 else np.array([0.,1,0])
        ax=ax-a*np.dot(ax,a); ax/=np.linalg.norm(ax)
        return 2*np.outer(ax,ax)-np.eye(3)
    vx=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]])
    return np.eye(3)+vx+vx@vx*(1/(1+c))
def seg_seg(p1,q1,p2,q2):
    # returns min distance, closest points
    d1=q1-p1; d2=q2-p2; r=p1-p2; a=np.dot(d1,d1); e=np.dot(d2,d2); f=np.dot(d2,r)
    if a<1e-12 and e<1e-12: return np.linalg.norm(r),p1,p2
    if a<1e-12: s=0; t=np.clip(f/e,0,1)
    else:
        c=np.dot(d1,r)
        if e<1e-12: t=0; s=np.clip(-c/a,0,1)
        else:
            b=np.dot(d1,d2); den=a*e-b*b
            s=np.clip((b*f-c*e)/den,0,1) if den>1e-12 else 0
            t=(b*s+f)/e
            if t<0: t=0; s=np.clip(-c/a,0,1)
            elif t>1: t=1; s=np.clip((b-c)/a,0,1)
    c1=p1+d1*s; c2=p2+d2*t; return np.linalg.norm(c1-c2),c1,c2
