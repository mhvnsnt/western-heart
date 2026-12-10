#!/usr/bin/env python3
"""deploy_api.py — deploy the Pages shell via the GitHub Git Data API.

No local git, no clone, no home writes: everything runs through `gh api`
and a scratch dir (default: a fresh dir under the system temp area).
This is the scripted form of REPUBLISH.md section 2 — the same route that
shipped live 32607e2b -> main 847a0aa4 on 2026-11-08 (deploy commit
60a0c5f8, manifest 847a0aa4, verified live). It replicates
tools/deploy/deploy_delta.py exactly (same ROOTS, same T7/small add rules, plus the bundled shell models (cap-aware,
King Tyrant first), same 1 GiB CAP), then adds the module-graph check the delta tool runs on
the assembled tree.

Usage:
    python3 tools/deploy/deploy_api.py [--main <sha>] [--live-tip <sha>]
        [--branch gh-pages-m1-20261029] [--scratch DIR] [--push]

Without --push this is a dry run: it computes the delta, materializes the
assembled tree's code files, runs the module-graph check, creates the
manifest blob, tree and commit — and stops before patching the ref
(the commit is left dangling). With --push it re-checks the live tip and
PATCHes the branch ref with force:false; a 422 means another lane
deployed first — stop, recompute, never force.

Deploys are add/update-only, with ONE exception (2026-12-09): the
non-gameplay proof/docs/editor payloads matched by is_shell_pruned()
are removed from the deploy branch (they stay on main) so the shell
fits the 1 GiB Pages cap — PR #1903's deploy refused at
1,081,275,957 B, 7,534,133 B over, freezing live one merge behind.
Nothing else is ever removed, and the branch is never force-pushed.

Reads (trees, blobs, refs) are retried: transient GitHub API failures
(5xx, 429/rate-limit, timeouts, connection errors) are retried up to
FETCH_ATTEMPTS times with exponential backoff — a single transient
failure used to kill the whole sync (2026-11-20: workflow run
44788247091 failed on one blob fetch out of 1,945). A 404 fails fast:
the blob genuinely does not exist. Writes (blob/tree/commit creation,
ref PATCH) are never retried.
"""
import argparse
import base64
import datetime
import json
import os
import re
import subprocess
import sys
import tempfile
import time

REPO = "mhvnsnt/western-heart"
BRANCH = "gh-pages-m1-20261029"
ROOTS = ("game", "customization", "packages", "roster")
ROOT_PREFIXES = tuple(r + "/" for r in ROOTS)
SMALL_ADD_PREFIXES = ("customization/creation-suite-ui/", "customization/templates/",
                      "game/js/", "game/data/", "game/css/")
SMALL_EXT = (".js", ".mjs", ".json", ".css", ".html")
SMALL_MAX, SMALL_TOTAL = 256 * 1024, 2_500_000
CAP = 1_073_741_824
CODE_EXT = (".js", ".mjs", ".html", ".json", ".css")
# Editor-only data that may stay at its LIVE version when updating it would push the shell over the Pages cap
# (2026-11-22). game/data/moveset-library/index.json went from 2,231 B to 60,249,618 B on main (f58ef35d,
# 2026-11-21) and every deploy since refused with "new tree over the 1 GiB cap": the live site froze at main
# c324efe9 while fixes kept merging. Only the in-game moveset editor reads that index, on demand, and it already
# treats the older index as 'stale' (game/js/moveset-editor-ui.js), so fights and every other screen are unaffected.
# Nothing outside these prefixes is ever skipped (code must stay consistent); a skip is printed, never silent.
CAP_SKIPPABLE_PREFIXES = ("game/data/moveset-library/",)

# Non-gameplay payloads pruned from the LIVE SHELL only (2026-12-09, PR #1903
# deploy refused 7,534,133 B over the 1 GiB cap; live froze at the #1902
# build). These stay on main and in releases; only the Pages shell drops
# them: proof screenshots/pages, docs (.md), editor-only moveset-library
# banks/reports (the editor index already stays stale per above), test and
# tooling scripts (.test.*, .py), archived stage-music alternates, and
# wallpaper_wh_v2.png (byte-identical to the referenced wallpaper_wh.png;
# ui.css references the default + v1/v3/v4, never v2). Measured on the
# live tree 2026-12-09: 100 files, 18,167,258 B freed, projected headroom
# 10,633,125 B after shipping #1903's 132 throw clips. Gameplay assets,
# bundled fight models, music, and code are NEVER matched here.
SHELL_PRUNE_EXACT = frozenset({
    "game/data/moveset-library/deletion-report.json",
    "game/data/moveset-library/wmxix-verified.json",
    "game/ui-wh/art/wallpaper_wh_v2.png",
})


def is_shell_pruned(path):
    """True only for the non-gameplay proof/docs/editor payloads above."""
    return (path in SHELL_PRUNE_EXACT
            or "/proof/" in path or "/proof-pass/" in path
            or path.endswith("-proof.html") or path.endswith(".md")
            or path.startswith("game/data/moveset-library/banks/")
            or ".test." in path or path.endswith(".py")
            or "/archive/" in path)


def skip_over_cap_updates(upd, live_sizes, main_sizes, projected, cap=CAP):
    """Drop updates under CAP_SKIPPABLE_PREFIXES, biggest growth first, until `projected` (the new tree's byte total)
    fits under `cap`. live_sizes / main_sizes map path -> size. Returns (kept_updates, skipped, projected_after).
    Shared rule with tools/deploy/deploy_delta.py."""
    if projected <= cap:
        return list(upd), [], projected
    cands = sorted((p for p in upd if p.startswith(CAP_SKIPPABLE_PREFIXES)
                    and main_sizes[p] > live_sizes[p]),
                   key=lambda p: live_sizes[p] - main_sizes[p])
    skipped = []
    for p in cands:
        if projected <= cap:
            break
        projected -= main_sizes[p] - live_sizes[p]
        skipped.append(p)
    return [p for p in upd if p not in skipped], skipped, projected

# Fetch resilience (2026-11-20): one transient GitHub API failure used to
# kill the whole sync — run 44788247091 died on a single blob fetch out of
# 1,945 ("FAILED to fetch blobs: ['game/js/t3anims.js']") for a small file
# (155,841 B) that fetched fine the run before. Reads are retried with
# exponential backoff; writes are not (see _is_write_call).
FETCH_ATTEMPTS = 5
FETCH_BACKOFF_BASE = 2.0  # seconds; sleeps 2, 4, 8, 16 between attempts
TRANSIENT_MARKERS = (
    "HTTP 500", "HTTP 502", "HTTP 503", "HTTP 504", "HTTP 429",
    "rate limit", "timed out", "timeout", "connection reset",
    "connection refused", "failed to connect", "temporary failure",
    "name resolution", "network is unreachable", "broken pipe",
    "bad gateway", "gateway timeout", "service unavailable",
    "internal server error", "eof",
)


def classify_gh_failure(stderr):
    """Classify a failed `gh api` call from its stderr.

    Returns 'not_found' (HTTP 404 — the blob genuinely does not exist,
    fail fast, retrying cannot help), 'transient' (5xx, 429/rate-limit,
    timeouts, connection errors — worth retrying), or 'other' (fail fast,
    unchanged behaviour: 401/403 auth, 422 validation, ...)."""
    err = stderr.lower()
    if "http 404" in err:
        return "not_found"
    if any(m.lower() in err for m in TRANSIENT_MARKERS):
        return "transient"
    return "other"


def _is_write_call(args):
    """True when this `gh api` call mutates state (POST/PATCH/PUT/DELETE):
    a retry after a success whose response was lost would duplicate the
    write (dangling blob/tree/commit) or mask a ref race, so writes get
    exactly one attempt."""
    if "--method" in args:
        i = args.index("--method")
        return i + 1 < len(args) and args[i + 1].upper() != "GET"
    return False


def gh(*args, inp=None):
    attempts = 1 if _is_write_call(args) else FETCH_ATTEMPTS
    for attempt in range(1, attempts + 1):
        r = subprocess.run(["gh", "api"] + list(args),
                           input=inp, capture_output=True, text=True)
        if r.returncode == 0:
            return r.stdout
        err = r.stderr.strip()
        kind = classify_gh_failure(err)
        if kind == "not_found":
            raise SystemExit(f"gh api {' '.join(args)} failed "
                             f"(404, not retried):\n{err[:500]}")
        if kind != "transient" or attempt == attempts:
            raise SystemExit(f"gh api {' '.join(args)} failed:\n{err[:500]}")
        wait = min(FETCH_BACKOFF_BASE * (2 ** (attempt - 1)), 30.0)
        print(f"  gh api transient failure (attempt {attempt}/{attempts}), "
              f"retrying in {wait:g}s: {err[:200]}")
        time.sleep(wait)
    raise AssertionError("unreachable")


def gh_json(*args, inp=None):
    return json.loads(gh(*args, inp=inp))


class BlobFetchError(Exception):
    """A blob fetch failed after all retries, or failed fast (404,
    empty response, corrupt content). The path is recorded by the
    caller; one bad blob still fails the run, but only after retries."""


def fetch_blob_b64(sha):
    """Fetch one blob's base64 content via `gh api`, retrying transient
    failures (5xx, 429/rate-limit, timeouts, connection errors) up to
    FETCH_ATTEMPTS times with exponential backoff. Returns the decoded
    bytes. Raises BlobFetchError on a 404 (fail fast), an empty response
    or undecodable content (the content arrived — retrying cannot help),
    or transient failures exhausted after all attempts."""
    last_err = ""
    for attempt in range(1, FETCH_ATTEMPTS + 1):
        r = subprocess.run(["gh", "api", f"repos/{REPO}/git/blobs/{sha}",
                            "--jq", ".content"], capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            try:
                return base64.b64decode("".join(r.stdout.split()))
            except Exception as e:
                raise BlobFetchError(f"b64 decode failed: {e}")
        if r.returncode == 0:
            raise BlobFetchError("empty response")
        err = r.stderr.strip()
        kind = classify_gh_failure(err)
        if kind == "not_found":
            raise BlobFetchError(f"404: blob {sha} not found (not retried)")
        if kind != "transient":
            raise BlobFetchError(f"gh api failed: {err[:200]}")
        last_err = err
        if attempt == FETCH_ATTEMPTS:
            break
        wait = min(FETCH_BACKOFF_BASE * (2 ** (attempt - 1)), 30.0)
        print(f"  transient blob fetch failure (attempt {attempt}/{FETCH_ATTEMPTS}), "
              f"retrying in {wait:g}s: {err[:200]}")
        time.sleep(wait)
    raise BlobFetchError(f"transient failures exhausted after {FETCH_ATTEMPTS} "
                         f"attempts: {last_err[:200]}")


def fetch_tree(ref, root):
    """Recursive tree for one root (game, customization, packages, roster,
    assets) at a ref; returns {path: (sha, size, mode)} with root prefix."""
    d = gh_json(f"repos/{REPO}/git/trees/{ref}:{root}?recursive=1")
    assert not d.get("truncated"), f"tree {ref}:{root} truncated"
    return {f"{root}/{e['path']}": (e["sha"], e.get("size", 0) or 0, e["mode"])
            for e in d["tree"] if e["type"] == "blob"}


def fetch_blob_text(sha):
    r = gh_json(f"repos/{REPO}/git/blobs/{sha}")
    return base64.b64decode("".join(r["content"].split())).decode("utf-8", "replace")


def compute_delta(live, main, t3anims, asset_config="", live_total=0):
    """Same rules as tools/deploy/deploy_delta.py.
    Returns (upd, add, gone, prune).

    live_total is the live tree's byte total; it funds the cap-aware
    bundled-models step below (CAP - live_total - update delta - T7/small
    adds + pruned bytes is the remaining headroom). prune is the
    non-gameplay proof/docs/editor payload removed from the shell only
    (is_shell_pruned); pruned paths are never updated or added either.
    """
    prune = sorted(p for p in live if is_shell_pruned(p))
    upd = sorted(p for p in live if p in main and p.startswith(ROOT_PREFIXES)
                 and live[p][0] != main[p][0] and not is_shell_pruned(p))
    blk = re.search(r"export const T7_STANCES = \{(.*?)\n\};", t3anims, re.S)
    dirs = sorted(set(re.findall(r"dir:\s*'(assets/anim/t7/[\w-]+/)'",
                                 blk.group(1)))) if blk else []
    want = ["game/" + d + f for d in dirs for f in ("skeleton.json", "stance.json")]
    mblk = re.search(r"export const T7_MOVES = \{(.*?)\n\};", t3anims, re.S)
    mdirs = sorted(set(re.findall(r"dir:\s*'(assets/anim/t7/[\w-]+/)'",
                                  mblk.group(1)))) if mblk else []
    want += ["game/" + d + "skeleton.json" for d in mdirs]
    add = sorted(p for p in want if p in main and p not in live)
    # Own-slot T7 generic banks (t3anims.js 'assets/anim/t3/t7_*/'): t3anims loads banks with a plain
    # local fetch (no remote fallback), so the shell must carry them or own-slot fighters lose their
    # bank on Pages (2026-11-10: 13 banks, 256 files, 10.1 MB, shipped in deploy 0969a76e).
    bdirs = sorted(set(re.findall(r"'(assets/anim/t3/t7_[\w-]+/)'", t3anims)))
    add += sorted(p for p in main for d in bdirs if p.startswith("game/" + d) and p not in live)
    # T7 throw clips (game/assets/anim/t7/king/throws/): the loader
    # (game/js/t7-throw-clips.js loadT7ThrowClip) fetches them with a plain
    # relative fetch and NO remote fallback, so the shell must carry them or
    # the T7 default silently falls back to the T3 pair on Pages.
    # Added 2026-11-20 (gh-pages sync); same rationale as the T7 banks rule.
    add += sorted(p for p in main
                  if p.startswith("game/assets/anim/t7/king/throws/")
                  and p not in live)
    budget = SMALL_TOTAL
    for p in sorted(p for p in main if p not in live
                    and p.startswith(SMALL_ADD_PREFIXES)
                    and p.endswith(SMALL_EXT) and "/tests/" not in p
                    and "/proof" not in p and main[p][1] <= SMALL_MAX):
        if main[p][1] <= budget and p not in add:
            add.append(p)
            budget -= main[p][1]
    add = sorted(p for p in set(add) if not is_shell_pruned(p))
    prune_bytes = sum(live[p][1] for p in prune)
    # Over the cap with only these updates and adds? Editor-only data keeps its live version (see
    # CAP_SKIPPABLE_PREFIXES); the freed headroom then funds the bundled-model step below as before.
    projected = (live_total - prune_bytes + sum(main[p][1] - live[p][1] for p in upd)
                 + sum(main[p][1] for p in add))
    upd, skipped, _ = skip_over_cap_updates(upd, {p: live[p][1] for p in upd}, {p: main[p][1] for p in upd}, projected)
    for p in skipped:
        print(f"  UPDATE SKIP (over cap; editor-only data stays at its live version): {p} "
              f"({live[p][1]} B live, {main[p][1]} B on main)")
    # Bundled shell models (SHELL_BUNDLED_MODELS in main's
    # game/js/asset-config.js — the same list deploy_delta.py reads).
    # deploy_api.py never ported this step, so every deploy on the API
    # route skipped bundled models: a model added to the list stayed
    # missing from the live shell while the loader's other fallbacks were
    # dead for it (jsDelivr 403s files over 20 MB) — King Tyrant's fight
    # could only load from the remote Worker, and a stall there dumped
    # the player to the menu (Piece 1 re-test Bug 4, F2/F3). Add them in
    # list order (King Tyrant first — he is the first missing entry),
    # each only if it fits in the remaining headroom: all four missing
    # bundled models (99,363,008 B) exceed the headroom, so a verbatim
    # port would make the deploy refuse outright and ship nothing.
    # Skipped models are printed, not silently dropped.
    ablk = re.search(r"export const SHELL_BUNDLED_MODELS = \[(.*?)\n\];",
                     asset_config, re.S)
    listed = []
    if ablk:
        for m in re.finditer(r"^\s*'((?:game|roster|customization|packages)/[^']+)'",
                             ablk.group(1), re.M):
            if m.group(1) not in listed:
                listed.append(m.group(1))
    else:
        print("WARNING: SHELL_BUNDLED_MODELS not found in "
              "game/js/asset-config.js — no bundled models added")
    headroom = (CAP - live_total + prune_bytes
                - sum(main[p][1] - live[p][1] for p in upd)
                - sum(main[p][1] for p in add))
    for p in listed:
        if p in live or p in add:
            continue
        if p not in main:
            print(f"  BUNDLED MISSING FROM MAIN: {p}")
            continue
        size = main[p][1]
        if size <= headroom:
            add.append(p)
            headroom -= size
            print(f"  BUNDLED SHIP: {p} ({size} B, headroom left {headroom} B)")
        else:
            print(f"  BUNDLED SKIP (over cap): {p} ({size} B, "
                  f"short by {size - headroom} B)")
    gone = sorted(p for p in live if p not in main and not is_shell_pruned(p))
    return upd, add, gone, prune


def materialize(assembled, checker, scratch):
    """Fetch every CODE file of the assembled tree via the blobs API
    (skipping files already on disk at the right size), then run the
    module-graph check against the materialized dir.
    Blob fetches go through fetch_blob_b64, which retries transient
    failures (see FETCH_ATTEMPTS); a blob that still fails after all
    retries is recorded with its reason and the run refuses as before.
    Returns the checker's CompletedProcess (caller reads its stdout)."""
    code = sorted(p for p, (_, sz, _) in assembled.items()
                  if p.endswith(CODE_EXT))
    print(f"assembled code files: {len(code)}")
    adir = os.path.join(scratch, "assembled")
    ok, skipped, fail = 0, 0, []
    for i, p in enumerate(code):
        sha, sz, _ = assembled[p]
        dst = os.path.join(adir, p)
        if os.path.exists(dst) and os.path.getsize(dst) == sz:
            skipped += 1
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        try:
            data = fetch_blob_b64(sha)
        except BlobFetchError as e:
            fail.append(f"{p} ({e})")
            continue
        with open(dst, "wb") as f:
            f.write(data)
        ok += 1
        if (i + 1) % 200 == 0:
            print(f"  {i + 1}/{len(code)} fetched...")
    print(f"materialized: fetched {ok}, skipped {skipped}, failed {len(fail)}")
    if fail:
        raise SystemExit(f"FAILED to fetch blobs: {fail[:10]}")
    r = subprocess.run([sys.executable, checker, adir],
                       capture_output=True, text=True)
    print(r.stdout.strip())
    return r  # caller parses MISSING MODULE lines from r.stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--main", help="main commit SHA (default: current main tip)")
    ap.add_argument("--live-tip", help="deploy branch tip SHA (default: current tip)")
    ap.add_argument("--branch", default=BRANCH)
    ap.add_argument("--scratch", help="scratch dir (default: fresh tmp dir)")
    ap.add_argument("--push", action="store_true",
                    help="actually PATCH the branch ref (default: dry run)")
    args = ap.parse_args()

    main_sha = args.main or gh_json(
        f"repos/{REPO}/git/refs/heads/main")["object"]["sha"]
    live_tip = args.live_tip or gh_json(
        f"repos/{REPO}/git/refs/heads/{args.branch}")["object"]["sha"]
    print(f"main: {main_sha[:8]}  live tip: {live_tip[:8]}  branch: {args.branch}")
    scratch = args.scratch or tempfile.mkdtemp(prefix="deploy-api-")
    os.makedirs(scratch, exist_ok=True)
    print(f"scratch: {scratch}")

    # 1. Trees.
    live, main = {}, {}
    for root in ROOTS:
        live.update(fetch_tree(live_tip, root))
        main.update(fetch_tree(main_sha, root))
    live_assets = fetch_tree(live_tip, "assets")
    top = gh_json(f"repos/{REPO}/git/trees/{live_tip}")["tree"]
    root_blobs = {e["path"]: (e["sha"], e.get("size", 0) or 0, e["mode"])
                  for e in top if e["type"] == "blob"}
    live_total = (sum(v[1] for v in live.values())
                  + sum(v[1] for v in live_assets.values())
                  + sum(v[1] for v in root_blobs.values()))
    print(f"live blobs in ROOTS: {len(live)}  live total bytes: {live_total}")

    # 2. Delta (deploy_delta.py rules).
    t3anims = fetch_blob_text(main["game/js/t3anims.js"][0])
    acfg = (fetch_blob_text(main["game/js/asset-config.js"][0])
            if "game/js/asset-config.js" in main else "")
    upd, add, gone, prune = compute_delta(live, main, t3anims, acfg, live_total)
    prune_bytes = sum(live[p][1] for p in prune)
    new_total = (live_total - prune_bytes - sum(live[p][1] for p in upd)
                 + sum(main[p][1] for p in upd) + sum(main[p][1] for p in add))
    print(f"updated: {len(upd)}  added: {len(add)}  "
          f"pruned-non-gameplay: {len(prune)} ({prune_bytes} B, shell only)  "
          f"on-live-gone-from-main: {len(gone)} (stays — add/update-only)")
    for p in prune:
        print(f"  PRUNE (non-gameplay, stays on main): {p} ({live[p][1]} B)")
    for p in gone[:20]:
        print(f"  GONE-FROM-MAIN (stays on live): {p}")
    print(f"new total w/o manifest change: {new_total}  cap: {CAP}  "
          f"headroom: {CAP - new_total}")
    if new_total > CAP:
        raise SystemExit("REFUSING: new tree over the 1 GiB cap")
    json.dump({"upd": upd, "add": add, "gone": gone, "prune": prune,
               "live_total": live_total,
               "new_total_wo_manifest": new_total},
              open(os.path.join(scratch, "delta.json"), "w"), indent=1)

    # 3. Module-graph check on the assembled tree.
    assembled = {p: v for p, v in live.items() if p not in set(prune)}
    for p in upd + add:
        assembled[p] = main[p]
    # Root index.html only (the checker starts at game/index.html; the live
    # deploy-manifest.json is not code the graph reads).
    if "index.html" in root_blobs:
        assembled["index.html"] = root_blobs["index.html"]
    assembled["game/index.html"] = main["game/index.html"]
    # The module-graph checker lives under tools/ (outside the deploy
    # ROOTS), so fetch it from main via the contents API.
    checker = os.path.join(scratch, "check_module_graph.py")
    if not os.path.exists(checker):
        c = gh_json(f"repos/{REPO}/contents/tools/deploy/check_module_graph.py"
                    f"?ref={main_sha}")
        with open(checker, "w") as f:
            f.write(base64.b64decode("".join(c["content"].split())).decode())
    for _attempt in range(3):
        check = materialize(assembled, checker, scratch)
        if check.returncode == 0:
            break
        # Missing static-module targets that exist on main get added,
        # then re-check; anything else is a hard refuse.
        missing = re.findall(r"MISSING MODULE \(static\): .* -> (\S+)",
                             check.stdout)
        addable = [m for m in missing if m in main and m not in assembled]
        if not addable:
            raise SystemExit("module-graph check FAILED (hard missing) — "
                             f"refusing; missing: {missing[:10]}")
        print(f"adding missing modules from main: {addable}")
        for p in addable:
            assembled[p] = main[p]
            add.append(p)
    else:
        raise SystemExit("module-graph check did not pass after 3 attempts")

    # 4. Manifest blob.
    man = json.loads(fetch_blob_text(root_blobs["deploy-manifest.json"][0]))
    man_bytes_old = root_blobs["deploy-manifest.json"][1]
    man.update({
        "commit": main_sha,
        "files": man["files"] + len(add) - len(prune),
        "bytes": 0,
        "built": datetime.datetime.now(datetime.timezone.utc).strftime(
            "%Y-%m-%dT%H:%M:%SZ"),
        "tool": "tools/deploy/deploy_api.py (Git Data API route, REPUBLISH.md section 2)",
        "delta_note": (f"Delta deploy (API route, REPUBLISH.md section 2 logic) "
                       f"live {live_tip[:8]} -> main {main_sha[:8]}: "
                       f"{len(upd)} updated, {len(add)} added, "
                       f"{len(prune)} non-gameplay pruned from shell only; "
                       f"module graph checked."),
    })
    for _ in range(3):
        body = json.dumps(man, indent=1) + "\n"
        man["bytes"] = new_total - man_bytes_old + len(body.encode())
        if len((json.dumps(man, indent=1) + "\n").encode()) == len(body.encode()):
            break
    body = json.dumps(man, indent=1) + "\n"
    print(f"manifest: files={man['files']} bytes={man['bytes']} "
          f"built={man['built']}")
    assert man["bytes"] <= CAP, "manifest total over cap"
    blob = gh_json("repos/" + REPO + "/git/blobs", "--method", "POST",
                   "-f", f"content={base64.b64encode(body.encode()).decode()}",
                   "-f", "encoding=base64")
    man_sha = blob["sha"]
    print(f"manifest blob: {man_sha}")

    # 5. Tree (base_tree = live tip) + verification before any ref change.
    changed = sorted(set(upd) | set(add))
    entries = [{"path": p, "mode": main[p][2], "type": "blob", "sha": main[p][0]}
               for p in changed]
    # Git Data API tree deletion: sha null removes the path from the shell.
    entries += [{"path": p, "mode": "100644", "type": "blob", "sha": None}
                for p in prune]
    entries.append({"path": "deploy-manifest.json", "mode": "100644",
                    "type": "blob", "sha": man_sha})
    payload = json.dumps({"base_tree": live_tip, "tree": entries})
    tree = gh_json(f"repos/{REPO}/git/trees", "--method", "POST",
                   "--input", "-", inp=payload)
    new_tree_sha = tree["sha"]
    print(f"new tree: {new_tree_sha}")
    total = 0
    for root in list(ROOTS) + ["assets"]:
        d = gh_json(f"repos/{REPO}/git/trees/{new_tree_sha}:{root}?recursive=1")
        assert not d.get("truncated")
        total += sum(e.get("size", 0) or 0 for e in d["tree"] if e["type"] == "blob")
    top_new = gh_json(f"repos/{REPO}/git/trees/{new_tree_sha}")["tree"]
    total += sum(e.get("size", 0) or 0 for e in top_new if e["type"] == "blob")
    print(f"verified new tree total: {total} (manifest claimed {man['bytes']})")
    assert total == man["bytes"], "total mismatch"
    assert total <= CAP, "new tree over cap"
    new_paths = set()
    for root in ROOTS:
        d = gh_json(f"repos/{REPO}/git/trees/{new_tree_sha}:{root}?recursive=1")
        new_paths |= {f"{root}/{e['path']}" for e in d["tree"] if e["type"] == "blob"}
    removed = sorted(set(live) - new_paths)
    print(f"removed: {len(removed)}")
    assert removed == prune, \
        f"refusing: removed set is not exactly the prune set: {removed[:10]}"

    # 6. Commit.
    msg = (f"Pages shell deploy: main {main_sha[:8]} - {len(upd)} updated, "
           f"{len(add)} added, {len(prune)} non-gameplay pruned\n\n{man['delta_note']}\n"
           f"Module graph checked (tools/deploy/check_module_graph.py on the "
           f"assembled tree). Fast-forward only.\n")
    payload = json.dumps({"message": msg, "tree": new_tree_sha,
                          "parents": [live_tip]})
    commit = gh_json(f"repos/{REPO}/git/commits", "--method", "POST",
                     "--input", "-", inp=payload)
    print(f"new commit: {commit['sha']}")
    if not args.push:
        print("dry run: commit created (dangling), ref NOT patched. "
              "Re-run with --push.")
        return 0

    # 7. Patch the ref (fast-forward only).
    tip = gh_json(f"repos/{REPO}/git/refs/heads/{args.branch}")
    print(f"live tip before patch: {tip['object']['sha'][:8]}")
    assert tip["object"]["sha"] == live_tip, "live tip moved — stop, recompute"
    payload = json.dumps({"sha": commit["sha"], "force": False})
    gh(f"repos/{REPO}/git/refs/heads/{args.branch}", "--method", "PATCH",
       "--input", "-", inp=payload)
    print(f"PATCHED ref {args.branch} -> {commit['sha'][:8]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
