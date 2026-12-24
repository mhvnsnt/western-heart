import json,struct,numpy as np
DT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16,5120:np.int8}
N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
 d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+ln])
 off=20+ln; b=b''
 if off<len(d):
  bl=struct.unpack('<I',d[off:off+4])[0]; b=d[off+8:off+8+bl]
 return j,b
def acc(j,b,i):
 a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
 dt=DT[a['componentType']]; n=N[a['type']]
 stride=bv.get('byteStride',np.dtype(dt).itemsize*n)
 base=bv.get('byteOffset',0)+a.get('byteOffset',0)
 raw=np.frombuffer(b,dtype=np.uint8,count=stride*a['count'],offset=base).reshape(a['count'],stride)
 out=raw[:,:np.dtype(dt).itemsize*n].copy().view(dt).reshape(a['count'],n)
 if a.get('normalized'):
  mx={np.uint8:255,np.uint16:65535,np.int8:127,np.int16:32767}[dt]
  out=np.maximum(out.astype(np.float32)/mx,-1) if np.issubdtype(dt,np.signedinteger) else out.astype(np.float32)/mx
 return out
