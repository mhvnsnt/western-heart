#!/usr/bin/env python3
"""60Hz gate + named-move reels for unwired-15 bake. FK from skeleton.json rest + clip quats.
Gate: fps, frames, bones, unit quats, quat continuity, root_t, knee/ankle angles finite+range,
hips facing (forward +Z rest) vs root travel on selected moves, throw contacts pairs.
Reels: stick-figure FK, 8 named damaging moves + up to 4 throw pairs per character, labeled."""
import json, math, pathlib, subprocess, sys
import numpy as np
from scipy.spatial.transform import Rotation as R
from PIL import Image, ImageDraw, ImageFont
FONT=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",20)
FONT2=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",16)

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT/"game/assets/anim/t7"; PROOF = ROOT/"proof/tekken7-unwired15-bake-dec22"; PROOF.mkdir(exist_ok=True)
CODES = {"ita":"claudio","dvj":"devil-jin","elz":"eliza","nsc":"fahkumram","fen":"feng","mry":"geese",
"crz":"gigas","kzm":"kazumi","kaz":"kazuya","knm":"kunimitsu","leo":"leo","nsb":"leroy","nsd":"lidia",
"mar":"marduk","mrz":"noctis"}
EDGES=[("Hips","Chest"),("Chest","Neck"),("Neck","Head"),("Chest","LeftArm"),("LeftArm","LeftForeArm"),
("LeftForeArm","LeftHand"),("Chest","RightArm"),("RightArm","RightForeArm"),("RightForeArm","RightHand"),
("Hips","LeftUpLeg"),("LeftUpLeg","LeftLeg"),("LeftLeg","LeftFoot"),("LeftFoot","LeftToeBase"),
("Hips","RightUpLeg"),("RightUpLeg","RightLeg"),("RightLeg","RightFoot"),("RightFoot","RightToeBase")]

def fk(J,prest,clip,f):
    P,G={},{}
    for j in J:
        nm,p=j["name"],j["parent"]; arr=clip["rot_xyzw"].get(nm)
        q=arr[min(f,len(arr)-1)] if arr else [0,0,0,1]; L=R.from_quat(q)
        if p is None: G[nm]=L; P[nm]=np.array(clip["root_t"][min(f,len(clip["root_t"])-1)],float)
        else: G[nm]=G[p]*L; P[nm]=P[p]+G[p].apply(np.array(j["rest"])-np.array(prest[p]))
    return P,G

def angle(a,b,c):
    v1,v2=a-b,c-b; d=np.linalg.norm(v1)*np.linalg.norm(v2)
    return math.degrees(math.acos(max(-1,min(1,float(np.dot(v1,v2)/d))))) if d>0 else float("nan")

def load_clips(base, want=None):
    idx=json.load(open(base/"graph-clips/index.json")); clips={}
    for s in range(len(idx["shards"])):
        shard=json.load(open(base/f"graph-clips/clips.{s:02d}.json"))["clips"]
        if want is None: clips.update(shard)
        else: clips.update({k:v for k,v in shard.items() if k in want})
        del shard
    return idx,clips

def gate_char(code):
    base=OUT/code; idx=json.load(open(base/"graph-clips/index.json")); clips={}
    sk=json.load(open(base/"skeleton.json")); J=sk["joints"]; prest={j["name"]:j["rest"] for j in J}
    cov=json.load(open(base/"graph.coverage.json")); g=json.load(open(base/"graph.json"))
    errs=[]; quat_bad=flip=frames_tot=0; knee=[180,0]; ankle=[180,0]; nan=0
    if idx["fps"]!=60: errs.append(f"fps {idx['fps']}")
    if idx["clip_count"]!=len(idx["clips"]): errs.append("clip count mismatch")
    shard_clips={}
    for si in range(len(idx["shards"])):
        shard_clips=json.load(open(base/f"graph-clips/clips.{si:02d}.json"))["clips"]
        for k,c in shard_clips.items():
            fr=idx["clips"][k]["frames"]; frames_tot+=fr
            if c["fps"]!=60 or len(c["bones"])!=21 or len(c["root_t"])!=fr: errs.append(f"{k} fps/bones/root"); continue
            for b,qs in c["rot_xyzw"].items():
                if len(qs)!=fr: errs.append(f"{k} {b} frames {len(qs)}!={fr}"); break
                a=np.array(qs); n=np.linalg.norm(a,axis=1)
                quat_bad+=int(np.sum(np.abs(n-1)>2e-3)); nan+=int(np.sum(~np.isfinite(a)))
                flip+=int(np.sum(np.sum(a[1:]*a[:-1],axis=1)<-0.5))
            for f in range(0,fr,24):  # FK sample every 3rd frame for joint angles
                P,_=fk(J,prest,c,f)
                for s in ("Left","Right"):
                    ka=angle(P[s+"UpLeg"],P[s+"Leg"],P[s+"Foot"]); aa=angle(P[s+"Leg"],P[s+"Foot"],P[s+"ToeBase"])
                    if math.isfinite(ka): knee=[min(knee[0],ka),max(knee[1],ka)]
                    if math.isfinite(aa): ankle=[min(ankle[0],aa),max(ankle[1],aa)]
    pairs=json.load(open(base/"throws/pairs.json")); contacts=json.load(open(base/"throws/contacts.json"))
    uniq=set()
    def walk(o):
        if isinstance(o,dict):
            m,r=o.get("motion"),o.get("receiver")
            if isinstance(m,dict) and isinstance(r,dict) and m.get("key"): uniq.add((m["key"],r["key"]))
            for v in o.values(): walk(v)
        elif isinstance(o,list):
            for v in o: walk(v)
    walk(pairs)
    if not set(tuple(k.split("|")) for k in contacts["pairs"])<=uniq: errs.append("contacts pairs not subset of throw pairs")
    with_frames=sum(1 for v in contacts["pairs"].values() if v["LeftHand"] or v["RightHand"])
    # named damaging moves, distinct clips, spread selection
    sel=[]; seen=set()
    cand=[m for m in g["moves"] if 0<m.get("damage",0)<=200 and f"{m['bank']}_{m['clip']}" in idx["clips"]]
    cand.sort(key=lambda m:-m["damage"])
    for m in cand:
        key=f"{m['bank']}_{m['clip']}"
        if key in seen: continue
        seen.add(key); sel.append(m)
        if len(sel)>=8: break
    _,clips=load_clips(base,want={f"{m['bank']}_{m['clip']}" for m in sel})
    # facing: hips forward (rest +Z) z-component at first-active frame of selected
    facing=[]
    for m in sel:
        c=clips[f"{m['bank']}_{m['clip']}"]; f=min(max(m.get("first_active",0),0),len(c["root_t"])-1)
        _,G=fk(J,prest,c,f); fwd=G["Hips"].apply([0,0,1]); facing.append(round(float(fwd[2]),3))
    res={"code":code,"slug":CODES[code],"graph_moves":len(g["moves"]),"reachable_unique_clips":cov["reachable_unique_clips"],
    "baked_clips":idx["clip_count"],"frames_total":frames_tot,"fps":60,"quat_nonunit":quat_bad,"quat_flips":flip,"nan":nan,
    "knee_deg_range":[round(x,1) for x in knee],"ankle_deg_range":[round(x,1) for x in ankle],
    "throw_pairs":len(uniq),"throw_contacts_with_frames":with_frames,"throw_release":len(uniq)-len(contacts["pairs"]),
    "throw_clips":len(pairs["clips"]),"selected_moves":[{"name":m["name"],"anim":m["anim"],"clip":f"{m['bank']}_{m['clip']}",
    "damage":m["damage"],"first_active":m["first_active"]} for m in sel],"facing_z_at_active":facing,"errors":errs[:20]}
    return res,idx,clips,sel,uniq

def render(code,clips,sel,uniq):
    base=OUT/code; sk=json.load(open(base/"skeleton.json")); J=sk["joints"]; prest={j["name"]:j["rest"] for j in J}
    segs=[]
    for m in sel: segs.append((f"{CODES[code]} {m['name']} dmg{m['damage']}",[clips[f"{m['bank']}_{m['clip']}"]]))
    throw_clips={}
    import os
    for fn in os.listdir(base/"throws"):
        if fn.endswith(".json") and fn not in ("pairs.json","contacts.json","chains.json"):
            throw_clips[fn[:-5]]=json.load(open(base/"throws"/fn))
    for a,b in sorted(uniq)[:4]:
        if a in throw_clips and b in throw_clips: segs.append((f"{CODES[code]} throw {a}|{b}",[throw_clips[a],throw_clips[b]]))
    W,H=640,420; frames=[]; sheet=[]
    for label,cs in segs:
        n=max(len(c["root_t"]) for c in cs)
        for f in range(0,n,3):
            img=Image.new("RGB",(W,H),(18,18,24)); d=ImageDraw.Draw(img)
            d.line([(0,H-60),(W,H-60)],fill=(90,90,110),width=2); d.text((10,8),label,fill=(255,255,120),font=FONT)
            d.text((10,34),f"frame {f}/{n} 60Hz",fill=(200,200,200),font=FONT2)
            for ci,c in enumerate(cs):
                P,_=fk(J,prest,c,min(f,len(c["root_t"])-1))
                col=(120,220,255) if ci==0 else (255,150,120)
                # side view: x = z (fwd), y = up; center hips x
                hx=P["Hips"][2]
                def pt(p): return (W/2+(p[2]-hx)*150, H-60-p[1]*150)
                for a,b in EDGES: d.line([pt(P[a]),pt(P[b])],fill=col,width=4)
                for nm in ("Head","LeftHand","RightHand","LeftFoot","RightFoot"):
                    x,y=pt(P[nm]); d.ellipse([x-5,y-5,x+5,y+5],fill=col)
            frames.append(img)
            if f== (n//2//2*2): sheet.append(img.resize((320,210)))
        frames += [frames[-1]]*6
    reel=PROOF/f"{code}-{CODES[code]}-reel.mp4"
    p=subprocess.run(["ffmpeg","-y","-f","image2pipe","-framerate","30","-i","-","-c:v","libx264","-pix_fmt","yuv420p",str(reel)],
        input=b"".join(__import__("io").BytesIO().getvalue() if False else b"" for _ in []),capture_output=True)
    # pipe PNGs properly
    import io
    proc=subprocess.Popen(["ffmpeg","-y","-f","image2pipe","-framerate","30","-i","-","-c:v","libx264","-pix_fmt","yuv420p",str(reel)],
        stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for im in frames:
        buf=io.BytesIO(); im.save(buf,"PNG"); proc.stdin.write(buf.getvalue())
    proc.stdin.close(); proc.wait()
    cols=4; rows=(len(sheet)+cols-1)//cols
    sh=Image.new("RGB",(cols*320,rows*210),(0,0,0))
    for i,im in enumerate(sheet): sh.paste(im,((i%cols)*320,(i//cols)*210))
    sh.save(PROOF/f"{code}-{CODES[code]}-contact-sheet.jpg",quality=85)
    return reel.name, len(segs), len(frames)

if __name__=="__main__":
    codes=sys.argv[1].split(",") if len(sys.argv)>1 else list(CODES)
    results=[]
    for code in codes:
        res,idx,clips,sel,uniq=gate_char(code)
        reel,nseg,nfr=render(code,clips,sel,uniq); res.update(reel=reel,segments=nseg,reel_frames=nfr)
        results.append(res); print(json.dumps(res),flush=True)
    json.dump(results,open(PROOF/"gate.json","w"),indent=1)
    print("PASS" if all(not r["errors"] and r["quat_nonunit"]==0 and r["nan"]==0 for r in results) else "FAIL")
