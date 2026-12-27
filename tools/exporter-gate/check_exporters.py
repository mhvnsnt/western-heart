#!/usr/bin/env python3
"""Exporter gate (Muse Fringe, 2026-12-26).

Fails (exit 1) if a UNUSED_DO_NOT_USE exporter is used:
  1. A banned exporter file present in the checkout lacks the
     UNUSED_DO_NOT_USE marker in its first 5 lines.
  2. Code invokes/imports a banned exporter (comment/provenance
     mentions are not use and are not flagged).
  3. A shipped arena GLB under game/assets/stages carries a banned
     generator string.
  4. game/js/stages.js grows panoTint-on-vertexColors multiplies
     beyond the locked baseline (registry). Unlit presentation of an
     authored PSX/N64 bake is correct and not flagged.
  5. T3 hash lock: fixed exporter / 15 atlases present in the
     checkout must match registry sha256 (sparse checkouts skip
     absent files).
Arenas/models are never flagged: only exporter code and its use.
Usage: check_exporters.py [repo_root]   (default: cwd)
"""
import hashlib, json, os, re, struct, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
REG = json.loads((HERE / "exporter_registry.json").read_text())
BANNED = []
for e in REG["unused_do_not_use"]:
    BANNED.append(e["path"]); BANNED += e.get("also", [])
# build_t3_atlas.py basename is the FIXED approved exporter; only the
# .UNUSED_DO_NOT_USE copy + drafts copy are banned (full paths above).
BANNED_BASENAMES = {Path(p).name for p in BANNED} - {"build_t3_atlas.py"}
ALLOW_PREFIXES = ("tools/exporter-gate/", "docs/EXPORTER-REGISTRY",
                  "docs/proof/", "proof/", "recovered-outside-repo")
CODE_EXT = {".py", ".js", ".mjs", ".sh", ".yml", ".yaml", ".json", ".toml"}
SKIP_DIRS = {".git", "node_modules", "teardown", "vendor"}
INVOKE = re.compile(r"(?:import|from|subprocess|os\.system|exec|spawn|python3?|bash|sh)\b[^\n]{0,160}")
def allowed(rel):
    return rel.startswith(ALLOW_PREFIXES) or "/vendor/" in rel
def is_comment(ln):
    return ln.strip().startswith(("//", "#", "*", "/*"))
def main(root):
    root = Path(root); errors = []
    for dirpath, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for fn in files:
            p = Path(dirpath) / fn
            rel = str(p.relative_to(root))
            if rel in BANNED:
                head = p.read_text(errors="replace").splitlines()[:5]
                if not any("UNUSED_DO_NOT_USE" in ln for ln in head):
                    errors.append(f"{rel}: banned exporter missing UNUSED_DO_NOT_USE marker")
                continue
            if allowed(rel):
                continue
            if fn.endswith(".glb") and rel.startswith("game/assets/stages"):
                try:
                    d = p.read_bytes()[:65536]
                    jl = struct.unpack("<I", d[12:16])[0]
                    gen = json.loads(d[20:20 + jl]).get("asset", {}).get("generator", "")
                except Exception:
                    continue
                baseline_glbs = set(REG.get("known_banned_generator_glbs_baseline_2026_12_26", []))
                if rel not in baseline_glbs and any(b in gen for b in ("western-heart-lab", "convert_nomercy", "reskin_stage")):
                    errors.append(f"{rel}: GLB generator '{gen}' is a banned exporter; re-export with wh_export")
                continue
            if p.suffix not in CODE_EXT:
                continue
            try:
                text = p.read_text(errors="replace")
            except OSError:
                continue
            for ln in text.splitlines():
                if is_comment(ln):
                    continue
                for m in INVOKE.finditer(ln):
                    seg = m.group(0)
                    for bn in BANNED_BASENAMES:
                        if bn in seg:
                            errors.append(f"{rel}: invokes UNUSED exporter {bn}: {seg.strip()[:100]}")
            if rel == "game/js/stages.js":
                baseline = REG["unused_patterns_in_builder"][0].get("baseline_panotint_vertexcolors", 0)
                count = len(re.findall(r"vertexColors:[^}]{0,120}?panoTint|panoTint[^}]{0,120}?vertexColors", text, re.S))
                if count > baseline:
                    errors.append(f"{rel}: panoTint-on-vertexColors count {count} > locked baseline {baseline}")
    lock = REG.get("t3_lock_2026_12_26", {})
    locked = {}
    if lock.get("exporter"):
        locked[lock["exporter"]["path"]] = lock["exporter"]["sha256"]
    locked.update(lock.get("atlases", {}))
    for rel, want in locked.items():
        p = root / rel
        if p.exists():
            got = hashlib.sha256(p.read_bytes()).hexdigest()
            if got != want:
                errors.append(f"{rel}: sha256 {got} != T3 lock {want} (re-bake + update registry lock + re-proof)")
    if errors:
        print("EXPORTER GATE FAIL:")
        for e in sorted(set(errors)):
            print("  x", e)
        print("Fix: re-export with the approved exporter (arenas stay, exporter goes).")
        return 1
    print("EXPORTER GATE PASS: no UNUSED exporter used; T3 hash lock OK.")
    return 0
if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "."))
