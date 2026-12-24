# Land eyes12 stacked on eyes11, batched [skip netlify]. Muse Fringe
import json,subprocess,base64,hashlib
def gh(*args,inp=None):
 r=subprocess.run(["gh","api",*args],input=inp,capture_output=True,text=True)
 if r.returncode: raise SystemExit(r.stderr+r.stdout)
 return json.loads(r.stdout) if r.stdout.strip() else {}
repo="repos/mhvnsnt/western-heart"; base_branch="lane/okashii-eyes11-innermouth-20261224"
head=gh(f"{repo}/branches/{base_branch}")["commit"]["sha"]; print("base",head)
D="/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/"
model=open(D+"okashii-eyes12.glb",'rb').read(); msha=hashlib.sha256(model).hexdigest()
lock=json.loads(base64.b64decode(gh(f"{repo}/contents/roster/okashii-gyoza/LOCK.json?ref={head}")["content"]))
lock["eyes12_thirdlip_dec24"]={"model_sha256":msha,"model_bytes":len(model),
 "fix":"owner circled third-lip shelf before bake: lower GNM_LIP_ROLL 595 tris removed (557 upper kept); inner lower-lip skin shelf tuck dz-3/dy-0.5mm 134 verts front z69.4->66.4 + Jaw weight repaint shelf mean 0.664->0.897 (58 verts) drops with lower lip; tongue dz-4 tip49.9 dy-1; upper teeth/gums +1mm bottom1525.1; corner spanning tri removal tested/reverted (lit backfaces/holes)",
 "unchanged":"bottom/third eyes lids sockets, sock/palate/uvula/pharynx, lower teeth/gums, skin UV/normal, materials, animation blink lower2.0s/third4.0s delay0.45s, images - gates identical vs eyes11",
 "defects":"rest teeth sliver smaller extreme closeup; interior jagged; in-engine+owner verdict owed before bake",
 "proof":"proof/okashii-eyes12-dec24/ strip mouth/side, no-words video, gates",
 "owner_verdict":"pending, bake paused for this fix"}
lock.setdefault("UNUSED_DO_NOT_USE",[]).append(
 {"what":"eyes11 lower lip-roll strip (595 tris below y1527.09) + inner lower-lip skin shelf partial-Jaw weights (mean 0.53-0.66, front z69.8) + tongue seating tip z53.9",
  "why":"owner circled Dec24 before bake: bottom lip third-lip pink shelf rest/AA/OH/side, side aperture not full cut, part remove",
  "locked":"2026-12-24 eyes12 lower roll removed, shelf full-Jaw + tucked, tongue recessed"})
for rule in ["no lower lip-roll strip below painted line; upper inner roll only (Dec24)",
             "inner lower-lip shelf full Jaw weight, never partial-Jaw diagonal flap (Dec24)",
             "tongue tip behind lower teeth z<=50, never filling aperture shelf (Dec24)"]:
    if rule not in lock.get("do_not_regress",[]): lock.setdefault("do_not_regress",[]).append(rule)
comms=base64.b64decode(gh(f"{repo}/contents/AGENT_COMMS.md?ref={head}")["content"]).decode()
addition=f"""
## 2026-12-24 — Okashii eyes12 third-lip part removed, side cavity (eyes11 shelf UNUSED_DO_NOT_USE)
- OWNER circled screenshot before bake: bottom-lip/third-lip pink shelf rest/AA/OH/side, side aperture not full cut, part remove. Bake paused.
- DIAGNOSIS hide-part: shelf persisted hiding roll/tongue/sock/gums/lower teeth = inner lower-lip skin, front z69.8, jaw mean 0.53-0.66 stretched diagonal flap; lower roll strip 595 tris front z69.6; tongue tip z53.9.
- FIX: lower roll removed (557 upper kept); shelf tuck dz-3/dy-0.5 + Jaw repaint mean 0.664->0.897 drops with lower lip; tongue dz-4 tip49.9; upper teeth +1mm. Corner tri removal tested/reverted (holes). Eyes/blink/headfix gates identical. Model {msha[:8]}. Proof proof/okashii-eyes12-dec24/. Owner verdict + in-engine owed before bake. [skip netlify] — Muse Fringe
"""
assert "eyes12 third-lip" not in comms
comms=comms.rstrip("\n")+"\n"+addition
files={"roster/okashii-gyoza/attires/attire1/model-rigged.glb":model,
 "roster/okashii-gyoza/LOCK.json":json.dumps(lock,indent=1).encode(),
 "docs/OKASHII-EYES12-THIRDLIP-DEC24.md":open(D+"OKASHII-EYES12-THIRDLIP-DEC24.md",'rb').read(),
 "proof/okashii-eyes12-dec24/strip_after.png":open(D+"proof/strip_after.png",'rb').read(),
 "proof/okashii-eyes12-dec24/mouth_blink_talk.mp4":open(D+"proof/okashii_after.mp4",'rb').read(),
 "proof/okashii-eyes12-dec24/gates.json":open(D+"gates.json",'rb').read(),
 "proof/okashii-eyes12-dec24/build_report.json":open(D+"build_report.json",'rb').read(),
 "AGENT_COMMS.md":comms.encode()}
for src in ["build_eyes12.py","proof_raster.py","gates.py","glb.py","land.py"]:
    files[f"tools/okashii-eyes12-dec24/{src}"]=open(D+"src/"+src,'rb').read()
def blob(c): return gh(f"{repo}/git/blobs","--input","-",inp=json.dumps({"content":base64.b64encode(c).decode(),"encoding":"base64"}))["sha"]
items=[{"path":p,"mode":"100644","type":"blob","sha":blob(c)} for p,c in files.items()]
for p,c in files.items(): print(p,len(c),flush=True)
tree=gh(f"{repo}/git/trees","--input","-",inp=json.dumps({"base_tree":gh(f"{repo}/git/commits/{head}")["tree"]["sha"],"tree":items}))["sha"]
commit=gh(f"{repo}/git/commits","--input","-",inp=json.dumps({"message":"Okashii eyes12: circled third-lip part removed, shelf full-Jaw, side cavity; eyes11 shelf UNUSED [skip netlify]\n\nSigned: Muse Fringe","tree":tree,"parents":[head]}))["sha"]
branch="lane/okashii-eyes12-thirdlip-20261224"
try: gh(f"{repo}/git/refs","--input","-",inp=json.dumps({"ref":f"refs/heads/{branch}","sha":commit}))
except SystemExit: gh(f"{repo}/git/refs/heads/{branch}","-X","PATCH","--input","-",inp=json.dumps({"sha":commit,"force":True}))
pr=gh(f"{repo}/pulls","--input","-",inp=json.dumps({"title":"Okashii eyes12 on #2156: circled third-lip part removed, side aperture cavity [skip netlify]","head":branch,"base":base_branch,"body":open(D+"OKASHII-EYES12-THIRDLIP-DEC24.md").read()}))
print("PR",pr["number"],pr["html_url"],"commit",commit)
chk=gh(f"{repo}/contents/roster/okashii-gyoza/attires/attire1/model-rigged.glb?ref={branch}")
print("verify origin model",chk["size"],chk["sha"]==hashlib.sha1(b"blob "+str(len(model)).encode()+b"\0"+model).hexdigest())
cmp_=gh(f"{repo}/compare/{base_branch}...{branch}")
print("compare ahead",cmp_["ahead_by"],"files",[(f["filename"],f["status"],f["deletions"]) for f in cmp_["files"]])
json.dump({"pr":pr["number"],"url":pr["html_url"],"commit":commit,"branch":branch,"model_sha256":msha},open(D+"landed.json","w"),indent=1)
