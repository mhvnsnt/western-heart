import json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.expanduser("~/workspace/western-heart/stance-showcase")
def font(s, b=False):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if b else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(p, s) if os.path.exists(p) else ImageFont.load_default()
def qrot(q, v):
    x,y,z,w = q; vx,vy,vz = v
    # v + 2*cross(q.xyz, cross(q.xyz,v)+w*v)
    cx,cy,cz = y*vz-z*vy, z*vx-x*vz, x*vy-y*vx
    dx,dy,dz = cx+w*vx, cy+w*vy, cz+w*vz
    return np.array([vx+2*(y*dz-z*dy), vy+2*(z*dx-x*dz), vz+2*(x*dy-y*dx)])
def qmul(a,b):
    ax,ay,az,aw=a; bx,by,bz,bw=b
    return np.array([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])
def posed(bank, frame=None):
    skel = json.load(open(f"{ROOT}/banks/{bank}-skeleton.json"))
    clip = json.load(open(f"{ROOT}/banks/{bank}-neutral.json"))
    joints = skel['joints']; rest = {j['name']: np.array(j['rest'],float) for j in joints}
    CANON_PAR={'Root':None,'Chest':'Root','Hips':'Root','Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Chest','Head':'Neck'}
    for s in ('Left','Right'):
        CANON_PAR.update({s+'Shoulder':'Chest',s+'Arm':s+'Shoulder',s+'ForeArm':s+'Arm',s+'Hand':s+'ForeArm',s+'UpLeg':'Hips',s+'Leg':s+'UpLeg',s+'Foot':s+'Leg',s+'ToeBase':s+'Foot'})
    par = {j['name']: j.get('parent', CANON_PAR.get(j['name'])) for j in joints}
    rot = clip.get('rot_xyzw') or {}
    n = max((len(v) for v in rot.values()), default=1)
    f = n//2 if frame is None else min(frame, n-1)
    G={}; P={}
    for j in joints:
        name=j['name']; q=np.array(rot.get(name,[[0,0,0,1]]*n)[f],float)
        p=par[name]
        if p and p in G:
            G[name]=qmul(G[p],q); P[name]=P[p]+qrot(G[p], rest[name]-rest[p])
        else:
            G[name]=q; P[name]=rest[name].copy()
    # root_t hips offset if present
    rt = clip.get('root_t')
    return P, par, n, f, clip
def draw_skel(P, par, W=520,H=640, view='front'):
    img=Image.new('RGB',(W,H),(16,16,24)); d=ImageDraw.Draw(img)
    pts={}
    for k,v in P.items():
        x = v[0] if view=='front' else v[2]
        pts[k]=(x,v[1])
    xs=[p[0] for p in pts.values()]; ys=[p[1] for p in pts.values()]
    mnx,mxx,mny,mxy=min(xs),max(xs),min(ys),max(ys)
    sc=min((W-90)/max(mxx-mnx,0.01),(H-110)/max(mxy-mny,0.01))
    def mp(p): return (W/2+(p[0]-(mnx+mxx)/2)*sc, H/2-(p[1]-(mny+mxy)/2)*sc)
    # ground line at min y
    gy=mp((0,mny))[1]; d.line([(30,gy),(W-30,gy)],fill=(90,90,110),width=2)
    for k,p in par.items():
        if p and p in pts and k!='Root':
            d.line([mp(pts[p]),mp(pts[k])],fill=(0,255,200),width=5)
    for k,p in pts.items():
        if k=='Root': continue
        x,y=mp(p); d.ellipse([x-6,y-6,x+6,y+6],fill=(255,220,0),outline=(0,0,0))
    d.text((18,12),view.upper(),font=font(26,True),fill=(255,255,255))
    return img
man=json.load(open(f"{ROOT}/portraits/portraits-manifest.json"))['fighters']
roster=[r for r in json.load(open(os.path.expanduser("~/workspace/western-heart/showcase-audit/roster-parsed.json"))) if r['id']!='madelyn']
table={r['id']:r for r in json.load(open(os.path.expanduser("~/workspace/western-heart/showcase-audit/fighter-table.json")))}
os.makedirs(f"{ROOT}/fighters",exist_ok=True)
bank_cache={}
rows=[]
for idx,r in enumerate(roster,1):
    fid=r['id']; m=man[fid]; bank=m.get('bank'); src=m.get('stanceSource')
    sheet=Image.new('RGB',(1500,860),(12,12,18)); d=ImageDraw.Draw(sheet)
    d.text((28,16),f"{r['name']}  ({fid})  #{idx}/83",font=font(40,True),fill=(255,255,255))
    if src=='tekken-bank': lab=f"OWN BANK STANCE in portrait | bank {bank} | model {m.get('model')} | bones {m.get('bones')}"; col=(120,255,160)
    elif src=='cmu-14_01': lab=f"GENERIC CMU FALLBACK in portrait - bank stance FAILED fit/missing | bank {bank} | model {m.get('model')}"; col=(255,180,90)
    elif src: lab=f"STANCE: {src} | bank {bank} | model {m.get('model')}"; col=(160,220,255)
    else: lab=f"STANCE MISSING (manifest stance=false) | bank {bank} | model {m.get('model')}"; col=(255,90,90)
    d.text((28,66),lab,font=font(21,True),fill=col)
    port=Image.open(f"{ROOT}/portraits/{fid}.png").convert('RGBA')
    bg=Image.new('RGBA',(440,440),(38,38,50,255)); bg.alpha_composite(port.resize((440,440)))
    sheet.paste(bg.convert('RGB'),(20,110))
    d.text((20,560),"SELECT PORTRAIT CARD (as shipped, stance bust)",font=font(18,True),fill=(230,230,230))
    d.text((20,590),f"framed={m.get('framed')} armDeg={m.get('armDeg')}",font=font(18),fill=(200,200,200))
    fails=table.get(fid,{}).get('gate_fails',[])
    d.text((20,625),f"gate fails {len(fails)}: "+("; ".join(fails[:2])[:110]),font=font(16),fill=(255,170,140))
    if bank and os.path.exists(f"{ROOT}/banks/{bank}-neutral.json"):
        if bank not in bank_cache:
            P,par,n,f,clip=posed(bank); bank_cache[bank]=(P,par,n,f,clip)
        P,par,n,f,clip=bank_cache[bank]
        sheet.paste(draw_skel(P,par,view='front'),(490,110))
        sheet.paste(draw_skel(P,par,view='side'),(960,110))
        d.text((490,760),f"BANK FIGHT-STANCE SKELETON ({bank} t3_neutral frame {f}/{n})",font=font(18,True),fill=(0,255,200))
        note = "This is the stance the portrait plays." if src=='tekken-bank' else "Bank stance skeleton shown for audit; portrait does NOT play it (fallback/missing above)."
        d.text((490,790),note,font=font(17),fill=(255,210,120))
        stance_ok = src=='tekken-bank'
    else:
        d.text((490,300),"NO BANK - stance clip MISSING",font=font(30,True),fill=(255,90,90)); stance_ok=False
    d.text((28,820),"Western Heart stance showcase - portrait real, skeleton from decoded bank clip FK; full-body engine capture pending owner go-ahead to run repo capture code. - Muse Cape",font=font(15),fill=(160,160,175))
    sheet.save(f"{ROOT}/fighters/{fid}-sheet.png")
    rows.append({'id':fid,'name':r['name'],'bank':bank,'stanceSource':src,'model':m.get('model'),'bones':m.get('bones'),'framed':m.get('framed'),'gate_fails':len(fails)})
json.dump(rows,open(f"{ROOT}/stance-manifest.json",'w'),indent=1)
# contact sheets of fighter sheets, batches 12 (3x4 thumbs)
for b in range(7):
    batch=roster[b*12:(b+1)*12]
    if not batch: break
    cs=Image.new('RGB',(1800,1400),(10,10,14)); d=ImageDraw.Draw(cs)
    d.text((24,14),f"STANCE SHOWCASE batch {b+1}/7 - fighters {b*12+1}-{b*12+len(batch)}/83",font=font(34,True),fill=(255,255,255))
    for i,r in enumerate(batch):
        im=Image.open(f"{ROOT}/fighters/{r['id']}-sheet.png").resize((580,333))
        x=15+(i%3)*595; y=70+(i//3)*333; cs.paste(im,(x,y))
    cs.save(f"{ROOT}/stance-contact-{b+1:02d}.png")
print('done',len(rows))
from collections import Counter; print(Counter(r['stanceSource'] for r in rows))
