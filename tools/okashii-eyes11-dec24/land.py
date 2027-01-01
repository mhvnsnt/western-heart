# Land eyes11 stacked on eyes10 branch, batched [skip netlify]. Muse Fringe
import json, subprocess, base64, hashlib
def gh(*args, inp=None):
    r=subprocess.run(["gh","api",*args],input=inp,capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr+r.stdout)
    return json.loads(r.stdout) if r.stdout.strip() else {}
repo="repos/mhvnsnt/western-heart"; base_branch="lane/okashii-eyes10-mouthline-20261224"
head=gh(f"{repo}/branches/{base_branch}")["commit"]["sha"]; print("base",head)
D="/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/"
model=open(D+"okashii-eyes11.glb",'rb').read(); msha=hashlib.sha256(model).hexdigest()
lock=json.loads(base64.b64decode(gh(f"{repo}/contents/roster/okashii-gyoza/LOCK.json?ref={head}")["content"]))
lock["eyes11_innermouth_dec24"]={"model_sha256":msha,"model_bytes":len(model),
 "fix":"inner mouth/lip weights + side cavity: sock repaint upper Head/lower Jaw smoothstep y1536-1518 (was 100% Jaw, AA upper sock dy -5.41->-0.23mm); aperture flap cut completion removed 4 aperture-spanning skin tris +x side 21.6mm2 (spanning 4->0); commissure anchor lower roll corner jaw .80/.75/.70/.60->.20/.19/.18/.15 + cheek skin anchor lip band (corner opening AA 8.48->2.21mm, center 15.24 unchanged); lower dentition reseat teeth +6mm z front56.7, gums -1mm front55.0 behind teeth, tongue +4mm tip53.9; OO corrective morph pucker forward upper dy -2.08->-0.73 dz -0.67->+1.53; aperture center 1527.09 offset 0.00; gates 62/62",
 "unchanged":"bottom eyes/lids/sockets, third eye/socket/lid, all morphs except OO, materials, images, animation/blink timing lower2.0s/third4.0s delay0.45s, skin/roll/sock POSITION/NORMAL/UV, skin weights outside lip/cheek band - gates array-identical vs eyes10",
 "defects":"rest teeth sliver + thin pink strip extreme closeup; side AA/OH lower lip/tongue pink protrusion; interior jagged; sock wall stretch p99 AA1.43/OH1.53; jaw_open morph unused; in-engine+owner verdict owed",
 "proof":"proof/okashii-eyes11-dec24/ before-after mouth+side, closeup+strip, no-words blink+talk video+contact, gates",
 "bake_ready":"almost: owner verdict eyes11, in-engine select/talk/blink/fingers/Feng Wei check, rest sliver + side profile verdict, then lock/merge stacked PRs in order, molecule alternate default OFF",
 "owner_verdict":"pending"}
lock.setdefault("UNUSED_DO_NOT_USE",[]).append(
 {"what":"PR #2155 eyes10 inner-mouth weights: mouth sock 100% Jaw all verts, lower roll corner jaw .80/.75/.70/.60 constant across x, cheek skin jaw to .98 lip band",
  "why":"owner Dec24 16:52 CST: inside mouth/lips skin+bone weighting stretching down covering teeth when talks; side mouth not hole/cavity/sock",
  "locked":"2026-12-24 eyes11 sock upper Head/lower Jaw, commissure anchored"})
lock.setdefault("UNUSED_DO_NOT_USE",[]).append(
 {"what":"eyes10 aperture flap skin tris 165610/165616/165617/165619 (+x side, 21.6mm2) + lower dentition seating (lower teeth z50.7, lower gums z56.0 in front of teeth) + OO morph upper drag dy-2.08/dz-0.67",
  "why":"flap stretched as rigid pink triangle covering side teeth, side opening filled by gum/roll shelf, OO covered teeth",
  "locked":"2026-12-24 eyes11 flap removed spanning 0, dentition reseated, OO pucker forward"})
for rule in ["mouth sock upper Head / lower Jaw, never 100% Jaw (Dec24)",
             "no aperture-spanning skin tris; aperture cut complete both sides (Dec24)",
             "commissure anchored: lower roll/cheek jaw tapers to corner, corner opening tapers (Dec24)",
             "lower gums behind lower teeth front, lower teeth ~5mm behind upper (Dec24)"]:
    if rule not in lock.get("do_not_regress",[]): lock.setdefault("do_not_regress",[]).append(rule)
comms=base64.b64decode(gh(f"{repo}/contents/AGENT_COMMS.md?ref={head}")["content"]).decode()
addition=f"""
## 2026-12-24 — Okashii eyes11 inner mouth: sock/flap/commissure/dentition/OO cleanup, side cavity hole (eyes10 inner weights UNUSED_DO_NOT_USE)
- OWNER 16:52 CST eyes10 "way better"; clean inside mouth/lips weighting stretching down covering teeth, industry standard, show after; almost ready to bake everything. Follow-up: side mouth not hole/aperture/cavity/sock, fix actual.
- MEASURED: sock 100% Jaw (AA upper front dy -5.41mm, OH -6.28mm); 4 aperture-spanning skin tris all +x side 21.6mm2 rigid pink triangle over side teeth (hide-part proof); lower roll corner jaw .80 constant, corner opening AA 8.48mm; lower teeth z50.7, lower gums z56.0 in front of teeth; OO upper drag dy-2.08/dz-0.67.
- FIX: sock upper Head/lower Jaw y1536-1518 (AA dy -0.23mm); flap tris removed spanning 4->0; commissure anchor corner jaw ->.20/.19/.18/.15 + cheek anchor (corner AA 2.21mm, center 15.24 unchanged); lower teeth +6mm z56.7, gums -1mm z55.0, tongue +4mm tip53.9; OO pucker forward. Aperture 1527.09 offset 0.00, eyes/blink/headfix gates 62/62 identical. Model {msha[:8]}. Proof proof/okashii-eyes11-dec24/ incl side rest/AA/OH + no-words video. Owner verdict + in-engine owed before bake. [skip netlify] — Muse Fringe
"""
assert "eyes11 inner mouth" not in comms
comms=comms.rstrip("\n")+"\n"+addition
files={"roster/okashii-gyoza/attires/attire1/model-rigged.glb":model,
 "roster/okashii-gyoza/LOCK.json":json.dumps(lock,indent=1).encode(),
 "docs/OKASHII-EYES11-INNERMOUTH-DEC24.md":open(D+"OKASHII-EYES11-INNERMOUTH-DEC24.md",'rb').read(),
 "proof/okashii-eyes11-dec24/before_after_mouth_side.png":open(D+"proof/before_after_mouth_side.png",'rb').read(),
 "proof/okashii-eyes11-dec24/closeup_after.png":open(D+"proof/closeup_after.png",'rb').read(),
 "proof/okashii-eyes11-dec24/strip_after.png":open(D+"proof/strip_after.png",'rb').read(),
 "proof/okashii-eyes11-dec24/mouth_blink_talk.mp4":open(D+"proof/okashii_after.mp4",'rb').read(),
 "proof/okashii-eyes11-dec24/video_contact.png":open(D+"proof/video_contact.png",'rb').read(),
 "proof/okashii-eyes11-dec24/gates.json":open(D+"gates.json",'rb').read(),
 "proof/okashii-eyes11-dec24/build_report.json":open(D+"build_report.json",'rb').read(),
 "AGENT_COMMS.md":comms.encode()}
for src in ["build_eyes11.py","proof_raster.py","gates.py","glb.py","land.py"]:
    files[f"tools/okashii-eyes11-dec24/{src}"]=open(D+"src/"+src,'rb').read()
def blob(c): return gh(f"{repo}/git/blobs","--input","-",inp=json.dumps({"content":base64.b64encode(c).decode(),"encoding":"base64"}))["sha"]
items=[{"path":p,"mode":"100644","type":"blob","sha":blob(c)} for p,c in files.items()]
for p,c in files.items(): print(p,len(c),flush=True)
tree=gh(f"{repo}/git/trees","--input","-",inp=json.dumps({"base_tree":gh(f"{repo}/git/commits/{head}")["tree"]["sha"],"tree":items}))["sha"]
commit=gh(f"{repo}/git/commits","--input","-",inp=json.dumps({"message":"Okashii eyes11 inner mouth: sock upper Head/lower Jaw, aperture flap removed, commissure anchored, dentition reseated, OO pucker; eyes10 inner weights UNUSED [skip netlify]\n\nSigned: Muse Fringe","tree":tree,"parents":[head]}))["sha"]
branch="lane/okashii-eyes11-innermouth-20261224"
try: gh(f"{repo}/git/refs","--input","-",inp=json.dumps({"ref":f"refs/heads/{branch}","sha":commit}))
except SystemExit: gh(f"{repo}/git/refs/heads/{branch}","-X","PATCH","--input","-",inp=json.dumps({"sha":commit,"force":True}))
pr=gh(f"{repo}/pulls","--input","-",inp=json.dumps({"title":"Okashii eyes11 on #2155: inner-mouth weights/sock/flap cleanup, side cavity hole [skip netlify]","head":branch,"base":base_branch,"body":open(D+"OKASHII-EYES11-INNERMOUTH-DEC24.md").read()}))
print("PR",pr["number"],pr["html_url"],"commit",commit)
chk=gh(f"{repo}/contents/roster/okashii-gyoza/attires/attire1/model-rigged.glb?ref={branch}")
print("verify origin model",chk["size"],chk["sha"]==hashlib.sha1(b"blob "+str(len(model)).encode()+b"\0"+model).hexdigest())
cmp_=gh(f"{repo}/compare/{base_branch}...{branch}")
print("compare ahead",cmp_["ahead_by"],"files",[(f["filename"],f["status"],f["deletions"]) for f in cmp_["files"]])
json.dump({"pr":pr["number"],"url":pr["html_url"],"commit":commit,"branch":branch,"model_sha256":msha},open(D+"landed.json","w"),indent=1)
