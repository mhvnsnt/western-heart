# Land eyes10 stacked on eyes9 branch, batched [skip netlify]. Muse Fringe
import json, subprocess, base64, hashlib
def gh(*args, inp=None):
    r=subprocess.run(["gh","api",*args],input=inp,capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr+r.stdout)
    return json.loads(r.stdout) if r.stdout.strip() else {}
repo="repos/mhvnsnt/western-heart"; base_branch="lane/okashii-eyes9-lidtex-20261224"
head=gh(f"{repo}/branches/{base_branch}")["commit"]["sha"]; print("base",head)
D="/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/"
model=open(D+"okashii-eyes10.glb",'rb').read(); msha=hashlib.sha256(model).hexdigest()
lock=json.loads(base64.b64decode(gh(f"{repo}/contents/roster/okashii-gyoza/LOCK.json?ref={head}")["content"]))
lock["eyes10_mouthline_dec24"]={"model_sha256":msha,"model_bytes":len(model),
 "fix":"mouth aperture moved DOWN onto computed source painted mouth line: painted line measured from uncut source skin texture raster y1527.09 center; eyes9 aperture center 1528.95 = +1.86mm too high center (+2.60 corners), painted dark line at aperture bottom edge = three lips. dy(x)=-1.86 center to -2.70 corners applied skin boundary band (7mm feather, per-island UV compensation paint stays spatial), lip roll+UV, teeth/gums/tongue/sock/palate/uvula/pharynx same dy(x) seating/cavity preserved (depth 30.94mm), jaw weights repainted sensing painted line upper lip 100% Head jaw0; aperture offset after 0.00mm; teeth penetration timeline 0.0mm",
 "unchanged":"bottom eyes/lids/sockets, third eye/lid dome+UV+normal morph, all morphs, materials, images, animation/blink timing lower2.0s/third4.0s delay0.45s, skin outside mouth - gates array-identical vs eyes9",
 "defects":"rest teeth sliver + thin lower-roll pink strip extreme closeup; interior jagged; side AA tongue protrusion; jaw_open morph unused weight0 would sense overlap if driven alone; in-engine+owner verdict owed",
 "proof":"proof/okashii-eyes10-dec24/ before-after mouth+closeup+strip+video+contact","owner_verdict":"pending"}
lock.setdefault("UNUSED_DO_NOT_USE",[]).append(
 {"what":"PR #2154 eyes9 mouth aperture placement: aperture center +1.86mm above source painted mouth line (corners +2.60mm), painted line at aperture bottom edge",
  "why":"owner Dec24 14:48 CST: aperture too high, mouth line not across actual mouth line, three lips from extra aperture; compute source mouth line and move aperture down onto it",
  "locked":"2026-12-24 eyes10 aperture center on computed painted line offset 0.00mm"})
for rule in ["mouth aperture center sits ON computed source painted mouth line (y1527.09 center), never above it (Dec24)",
             "painted mouth line must coincide with aperture, never visible as extra line at aperture edge / three lips (Dec24)",
             "jaw weights sense painted mouth line: upper lip 100% Head above line (Dec24)"]:
    if rule not in lock.get("do_not_regress",[]): lock.setdefault("do_not_regress",[]).append(rule)
comms=base64.b64decode(gh(f"{repo}/contents/AGENT_COMMS.md?ref={head}")["content"]).decode()
addition=f"""
## 2026-12-24 — Okashii eyes10 mouthline: aperture moved down onto computed source mouth line (eyes9 aperture placement UNUSED_DO_NOT_USE)
- OWNER 14:48 CST: aperture a few units too high, mouth line not across actual mouth line, three lips from extra aperture; compute where mouth line should be, move aperture down right there on rig/texture/model, no scratch redo.
- MEASURED: painted line from uncut source skin texture raster y1527.09 center; eyes9 aperture center 1528.95 = +1.86mm too high (+2.60 corners), painted dark line at aperture bottom edge.
- FIX: dy(x) -1.86 center to -2.70 corners on skin boundary band (UV-compensated, paint spatial), lip roll, teeth/gums/tongue/sock/palate/uvula/pharynx; jaw weights repainted sensing painted line, upper lip jaw 0; offset after 0.00mm, cavity 30.94mm, teeth penetration timeline 0.0mm; lids/third/morphs/materials/animation gates identical. Model {msha[:8]}. Proof proof/okashii-eyes10-dec24/ incl no-words video. Owner verdict pending. [skip netlify] — Muse Fringe
"""
assert "eyes10 mouthline" not in comms
comms=comms.rstrip("\n")+"\n"+addition
files={"roster/okashii-gyoza/attires/attire1/model-rigged.glb":model,
 "roster/okashii-gyoza/LOCK.json":json.dumps(lock,indent=1).encode(),
 "docs/OKASHII-EYES10-MOUTHLINE-DEC24.md":open(D+"OKASHII-EYES10-MOUTHLINE-DEC24.md",'rb').read(),
 "proof/okashii-eyes10-dec24/before_after_mouth.png":open(D+"proof/before_after_mouth.png",'rb').read(),
 "proof/okashii-eyes10-dec24/closeup_after.png":open(D+"proof/closeup_after.png",'rb').read(),
 "proof/okashii-eyes10-dec24/strip_after.png":open(D+"proof/strip_after.png",'rb').read(),
 "proof/okashii-eyes10-dec24/mouth_blink.mp4":open(D+"proof/okashii_after.mp4",'rb').read(),
 "proof/okashii-eyes10-dec24/video_contact.png":open(D+"proof/video_contact.png",'rb').read(),
 "proof/okashii-eyes10-dec24/gates.json":open(D+"gates.json",'rb').read(),
 "proof/okashii-eyes10-dec24/build_report.json":open(D+"build_report.json",'rb').read(),
 "AGENT_COMMS.md":comms.encode()}
for src in ["build_eyes10.py","measure_mouthline.py","proof_raster.py","gates.py","glb.py","acc2.py","land.py"]:
    files[f"tools/okashii-eyes10-dec24/{src}"]=open(D+"src/"+src,'rb').read()
def blob(c): return gh(f"{repo}/git/blobs","--input","-",inp=json.dumps({"content":base64.b64encode(c).decode(),"encoding":"base64"}))["sha"]
items=[{"path":p,"mode":"100644","type":"blob","sha":blob(c)} for p,c in files.items()]
for p,c in files.items(): print(p,len(c),flush=True)
tree=gh(f"{repo}/git/trees","--input","-",inp=json.dumps({"base_tree":gh(f"{repo}/git/commits/{head}")["tree"]["sha"],"tree":items}))["sha"]
commit=gh(f"{repo}/git/commits","--input","-",inp=json.dumps({"message":"Okashii eyes10 mouthline: aperture moved down onto computed source mouth line; eyes9 aperture placement UNUSED [skip netlify]\n\nSigned: Muse Fringe","tree":tree,"parents":[head]}))["sha"]
branch="lane/okashii-eyes10-mouthline-20261224"
try: gh(f"{repo}/git/refs","--input","-",inp=json.dumps({"ref":f"refs/heads/{branch}","sha":commit}))
except SystemExit: gh(f"{repo}/git/refs/heads/{branch}","-X","PATCH","--input","-",inp=json.dumps({"sha":commit,"force":True}))
pr=gh(f"{repo}/pulls","--input","-",inp=json.dumps({"title":"Okashii eyes10 on #2154: mouth aperture moved down onto computed source mouth line [skip netlify]","head":branch,"base":base_branch,"body":open(D+"OKASHII-EYES10-MOUTHLINE-DEC24.md").read()}))
print("PR",pr["number"],pr["html_url"],"commit",commit)
chk=gh(f"{repo}/contents/roster/okashii-gyoza/attires/attire1/model-rigged.glb?ref={branch}")
print("verify origin model",chk["size"],chk["sha"]==hashlib.sha1(b"blob "+str(len(model)).encode()+b"\0"+model).hexdigest())
cmp_=gh(f"{repo}/compare/{base_branch}...{branch}")
print("compare ahead",cmp_["ahead_by"],"files",[(f["filename"],f["status"],f["deletions"]) for f in cmp_["files"]])
json.dump({"pr":pr["number"],"url":pr["html_url"],"commit":commit,"branch":branch,"model_sha256":msha},open(D+"landed.json","w"),indent=1)
