import numpy as np, json, struct, hashlib
SRC='/home/hatch/workspace/western-heart/bake-charger-diablo-dorowani/work/dorowani-guard.plain.glb'
d=open(SRC,'rb').read(); clen=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+clen])
off=20+clen; blen=struct.unpack('<I',d[off:off+4])[0]; binbuf=bytearray(d[off+8:off+8+blen])
prim=g['meshes'][0]['primitives'][0]
def acc_off(idx):
 a=g['accessors'][idx]; bv=g['bufferViews'][a['bufferView']]
 return bv.get('byteOffset',0)+a.get('byteOffset',0), a['count']
v=np.load('variant_V_final_g135_tip2.npz'); joints=v['joints'].astype(np.uint8); weights=v['weights'].astype(np.float32)
jo,_=acc_off(prim['attributes']['JOINTS_0']); wo,_=acc_off(prim['attributes']['WEIGHTS_0'])
binbuf[jo:jo+joints.nbytes]=joints.tobytes()
binbuf[wo:wo+weights.nbytes]=weights.tobytes()
js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
bb=bytes(binbuf); bb+=b'\x00'*((4-len(bb)%4)%4)
total=12+8+len(js)+8+len(bb)
with open('dorowani-weights-clean.plain.glb','wb') as f:
 f.write(struct.pack('<III',0x46546C67,2,total)); f.write(struct.pack('<II',len(js),0x4E4F534A)); f.write(js)
 f.write(struct.pack('<II',len(bb),0x004E4942)); f.write(bb)
print("plain bytes",total,"sha256",hashlib.sha256(open('dorowani-weights-clean.plain.glb','rb').read()).hexdigest())
