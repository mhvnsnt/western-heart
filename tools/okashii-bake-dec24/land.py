# Land Okashii bake registry/proof stacked on eyes12, batched [skip netlify]. Muse Fringe
import json,subprocess,base64,hashlib,os
def gh(*args,inp=None):
 r=subprocess.run(["gh","api",*args],input=inp,capture_output=True,text=True)
 if r.returncode: raise SystemExit(r.stderr+r.stdout)
 return json.loads(r.stdout) if r.stdout.strip() else {}
repo="repos/mhvnsnt/western-heart"; base_branch="lane/okashii-eyes12-thirdlip-20261224"
head=gh(f"{repo}/branches/{base_branch}")["commit"]["sha"]; print("base",head)
D="/home/hatch/workspace/wh-okashii-bake-dec24/"; Y="/home/hatch/workspace/your_files/"
reg=json.load(open(D+"BAKE-REGISTRY.json")); msha=reg["model"]["sha256"]
lock=json.loads(base64.b64decode(gh(f"{repo}/contents/roster/okashii-gyoza/LOCK.json?ref={head}")["content"]))
lock["bake_perfected_dec24"]={"model_sha256":msha,"model_bytes":reg["model"]["bytes"],
 "status":"BAKED_PERFECTED_EDITABLE pending owner eye eyes12/full proof + in-engine",
 "bake_meaning":"exact hash locked approved default; NOT flattened: 20 separate meshes, 54 joints, 19 morphs, blink_talk editable source; teeth repositionable later separate Head/Jaw meshes, registry roster/okashii-gyoza/BAKE-REGISTRY.json",
 "perfected":"clean default, headfix, bottom eyes perfected, third eye slower delayed blink, aperture line, mouth cavity, eyes12 third-lip removed, Feng Wei, molecule alternate default OFF",
 "proof":"proof/okashii-bake-dec24/ full fighting/moving/blinking/talking no-words video, contact, panel, gates 11/11",
 "defects":"owner eye + in-engine + merge stack owed; rest sliver; finger channels in Feng clips owed"}
for rule in ["bake = locked hash + editable separate parts, never flatten/merge teeth/eyes/lids into skin (Dec24)",
             "teeth reposition = separate mesh offset + gates + owner eye + new lock, old UNUSED after approval (Dec24)"]:
    if rule not in lock.get("do_not_regress",[]): lock.setdefault("do_not_regress",[]).append(rule)
comms=base64.b64decode(gh(f"{repo}/contents/AGENT_COMMS.md?ref={head}")["content"]).decode()
addition=f"""
## 2026-12-24 — Okashii BAKED perfected + editable registry, full fighting/blinking/talking proof
- OWNER eyes11 all good bake in, asked editable later teeth reposition: YES. Circled third-lip fixed eyes12 first, bake locks eyes12 hash {msha[:8]}.
- BAKE = locked approved default hash, NOT flattened: 20 separate meshes, 54 joints incl Jaw/fingers, 19 morphs, blink_talk editable; registry roster/okashii-gyoza/BAKE-REGISTRY.json bounds/centers/edit procedure; gates 11/11.
- PROOF proof/okashii-bake-dec24/ full no-words Feng neutral/walk/dash/sidestep/light/medium/heavy + blink/talk continuous, contact+panel. Owner eye + in-engine + merge stack owed. [skip netlify] — Muse Fringe
"""
assert "BAKED perfected + editable" not in comms
comms=comms.rstrip("\n")+"\n"+addition
files={"roster/okashii-gyoza/LOCK.json":json.dumps(lock,indent=1).encode(),
 "roster/okashii-gyoza/BAKE-REGISTRY.json":open(D+"BAKE-REGISTRY.json",'rb').read(),
 "docs/OKASHII-BAKE-PERFECTED-DEC24.md":open(D+"OKASHII-BAKE-PERFECTED-DEC24.md",'rb').read(),
 "proof/okashii-bake-dec24/full_fighting_blink_talk.mp4":open(Y+"okashii-baked-perfected-full-dec24.mp4",'rb').read(),
 "proof/okashii-bake-dec24/contact.png":open(Y+"okashii-baked-perfected-full-dec24-contact.png",'rb').read(),
 "proof/okashii-bake-dec24/panel.png":open(Y+"okashii-baked-perfected-full-dec24-panel.png",'rb').read(),
 "proof/okashii-bake-dec24/gates.json":open(D+"proof/gates.json",'rb').read(),
 "proof/okashii-bake-dec24/render-meta.json":open(D+"proof/render-meta.json",'rb').read(),
 "AGENT_COMMS.md":comms.encode()}
for src in ["build_registry.py","gate_bake.py","render_full.py","glb.py","land.py"]:
    files[f"tools/okashii-bake-dec24/{src}"]=open(D+"src/"+src,'rb').read()
def blob(c): return gh(f"{repo}/git/blobs","--input","-",inp=json.dumps({"content":base64.b64encode(c).decode(),"encoding":"base64"}))["sha"]
items=[{"path":p,"mode":"100644","type":"blob","sha":blob(c)} for p,c in files.items()]
for p,c in files.items(): print(p,len(c),flush=True)
tree=gh(f"{repo}/git/trees","--input","-",inp=json.dumps({"base_tree":gh(f"{repo}/git/commits/{head}")["tree"]["sha"],"tree":items}))["sha"]
commit=gh(f"{repo}/git/commits","--input","-",inp=json.dumps({"message":"Okashii baked perfected editable registry + full fighting/blink/talk proof [skip netlify]\n\nSigned: Muse Fringe","tree":tree,"parents":[head]}))["sha"]
branch="lane/okashii-bake-perfected-20261224"
try: gh(f"{repo}/git/refs","--input","-",inp=json.dumps({"ref":f"refs/heads/{branch}","sha":commit}))
except SystemExit: gh(f"{repo}/git/refs/heads/{branch}","-X","PATCH","--input","-",inp=json.dumps({"sha":commit,"force":True}))
pr=gh(f"{repo}/pulls","--input","-",inp=json.dumps({"title":"Okashii bake on #2157: perfected locked editable registry, full fighting/blinking/talking proof [skip netlify]","head":branch,"base":base_branch,"body":open(D+"OKASHII-BAKE-PERFECTED-DEC24.md").read()}))
print("PR",pr["number"],pr["html_url"],"commit",commit)
cmp_=gh(f"{repo}/compare/{base_branch}...{branch}")
print("compare ahead",cmp_["ahead_by"],"files",[(f["filename"],f["status"],f["deletions"]) for f in cmp_["files"]])
json.dump({"pr":pr["number"],"url":pr["html_url"],"commit":commit,"branch":branch,"model_sha256":msha},open(D+"landed.json","w"),indent=1)
