import sys; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/src')
from glb import *
import numpy as np
def acc2(j,b,i):
 a=j['accessors'][i]
 if 'bufferView' in a: out=acc(j,b,i).astype(np.float64)
 else: out=np.zeros((a['count'],N[a['type']]))
 sp=a.get('sparse')
 if sp:
  idx=acc(j,b,sp['indices']['bufferView'] if False else -1) if False else None
  # sparse indices/values are bufferView refs not accessors: decode manually
  def raw(bv_i,off,ct,typ,count):
   bv=j['bufferViews'][bv_i]; dt=DT[ct]; n=N[typ]
   base=bv.get('byteOffset',0)+off
   return np.frombuffer(b,dtype=dt,count=count*n,offset=base).reshape(count,n)
  inds=raw(sp['indices']['bufferView'],sp['indices'].get('byteOffset',0),sp['indices']['componentType'],'SCALAR',sp['count']).ravel()
  vals=raw(sp['values']['bufferView'],sp['values'].get('byteOffset',0),a['componentType'],a['type'],sp['count'])
  out[inds]=vals
 return out
