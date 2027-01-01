import json, numpy as np
from PIL import Image, ImageDraw
v=np.load('/home/hatch/workspace/western-heart/gnm-measured/gnm-neutral.npy')
g=json.load(open('/home/hatch/workspace/western-heart/gnm-measured/gnm-groups.json'))
# indices unavailable in json; color by spatial group boxes approx via stored? reload groups from cache not saved indices.
# Use all points grey, highlight boxes from measured bounds
W,H=1400,900; im=Image.new('RGB',(W,H),(18,18,24)); d=ImageDraw.Draw(im)
def proj(p,ox,oy,s): return (ox+p[0]*s, oy-p[1]*s)
for p in v[::2]:
 x,y=proj(p,350,820,1600); d.point((x,y),(200,200,210))
colors={'mouth_sock':(255,80,80),'teeth':(255,220,80),'tongue':(255,80,200),'eyes':(80,200,255),'ears':(80,255,140)}
for n,c in colors.items():
 mn,mx=g[n]['min'],g[n]['max']
 x0,y0=proj([mn[0],mx[1]],350,820,1600); x1,y1=proj([mx[0],mn[1]],350,820,1600)
 d.rectangle([x0,y0,x1,y1],outline=c,width=3); off={'mouth_sock':-28,'teeth':18,'tongue':42,'eyes':0,'ears':24}[n]; d.text((x1+8,y0+off),f"{n} {mx[0]-mn[0]:.3f}x{mx[1]-mn[1]:.3f}m",fill=c)
d.text((30,20),"Google GNM Head V4 neutral - measured vertex groups (actual metres)",fill=(255,255,255))
d.text((30,45),"17,821 verts identity253 expression383 Apache-2.0  head 0.255x0.342m",fill=(180,180,190))
# Rin placement graph right
d.text((760,20),"Rin measured placement (grin 0.76 head-W override)",fill=(255,255,255))
rows=[("head W",0.19),("grin W",0.19*0.76),("cavity depth",0.0709*(0.19*0.76/0.0829)),
("teeth W",0.0704*(0.19*0.76/0.0829)),("tongue W",0.0464*(0.19*0.76/0.0829)),
("GNM human grin",0.19*0.3247)]
for i,(k,val) in enumerate(rows):
 y=90+i*70; d.text((760,y),k,fill=(220,220,230)); d.rectangle([760,y+24,760+val*2200,y+44],fill=(255,120,160))
 d.text((770+val*2200,y+24),f"{val:.3f} m",fill=(255,255,255))
d.text((760,540),"GNM anatomy scaled anisotropically to measured grin;",fill=(180,180,190))
d.text((760,565),"depth/tongue/teeth ratios from GNM, not hand shapes.",fill=(180,180,190))
d.text((760,620),"Rig floor: Tekken8+WWE2K26 >=65 bones, jaw/eyes/fingers/toes,",fill=(180,180,190))
d.text((760,645),"collider/bone, self-collision non-adjacent pairs.",fill=(180,180,190))
d.text((760,700),"Rin LOCK: Kunimitsu everything (anims + hit effects)",fill=(255,220,80))
d.text((30,860),"- Muse Cape",fill=(150,150,160))
im.save('/home/hatch/workspace/western-heart/gnm-measured/proof/gnm-measured-proof.png')
print('ok')
