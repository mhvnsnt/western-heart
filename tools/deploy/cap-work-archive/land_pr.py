#!/usr/bin/env python3
"""land_batch.py — land files into mhvnsnt/western-heart via the GitHub
git-data API (blobs -> tree -> commit -> ref -> PR). No local clone: the
repo is ~13.5 GB and the VM disk quota is at zero.

The new tree is the base tree plus the listed entries, so this can only
ADD files or MODIFY the listed files — never delete anything. Verification
is done server-side: for every distinct parent dir touched, the old and
new recursive listings are compared (new == old + expected entries, with
the created blob SHAs); the compare API is used as a second check when
the diff is small enough to return whole (<=300 files).

Usage:
  land_batch.py --branch <branch> --message <commit msg> --title <PR title>
      --body-file <file> [--label <label>] <src:dest> [<src:dest> ...]

  src  = local path of the file to land
  dest = repo path it lands at (e.g. docs/heartmind/UR-AI-DECODE.md)
"""
import base64
import json
import subprocess
import sys

REPO = "mhvnsnt/western-heart"
BASE_COMMIT = "f4a6e2d101c25c3195f0ac64e9571fdd3e927ef5"
BASE_TREE = "4b1b8ccbfe2145a8579e873fcc640daa652501a1"


def gh(*args, input_bytes=None):
    r = subprocess.run(["gh", "api"] + list(args),
                       input=input_bytes, capture_output=True)
    if r.returncode != 0:
        raise SystemExit(f"gh api {' '.join(args)} failed:\n{r.stderr.decode()[:800]}")
    return json.loads(r.stdout.decode() or "{}")


def tree_listing(tree_sha, path):
    """Recursive {full-path: (sha, size)} for a dir in a tree.
    Returns {} when the dir does not exist in that tree."""
    r = subprocess.run(["gh", "api",
                        f"repos/{REPO}/git/trees/{tree_sha}:{path}?recursive=1"],
                       capture_output=True)
    if r.returncode != 0:
        return {}
    d = json.loads(r.stdout.decode() or "{}")
    assert not d.get("truncated"), f"tree listing truncated for {path}"
    out = {}
    for e in d.get("tree", []):
        if e["type"] == "blob":
            out[f"{path}/{e['path']}"] = (e["sha"], e.get("size", 0) or 0)
    return out


def main():
    import argparse
    ap = argparse.ArgumentParser(description="Land files via the git-data API")
    ap.add_argument("--branch", required=True)
    ap.add_argument("--message", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--body-file", required=True)
    ap.add_argument("--label", default=None)
    ap.add_argument("pairs", nargs="+")
    args = ap.parse_args()

    pairs = [p.split(":", 1) for p in args.pairs]
    for src, dest in pairs:
        assert ":" not in dest or dest.count(":") == 0, f"bad dest {dest}"
    dests = [d for _, d in pairs]
    assert len(set(dests)) == len(dests), "duplicate dest paths"

    # 0. Branch must not already exist.
    r = subprocess.run(["gh", "api", f"repos/{REPO}/branches/{args.branch}"],
                       capture_output=True)
    if r.returncode == 0:
        raise SystemExit(f"ABORT: branch {args.branch} already exists")

    # 1. Blobs.
    entries = []
    total = 0
    created = {}
    for src, dest in pairs:
        with open(src, "rb") as f:
            data = f.read()
        total += len(data)
        b64 = base64.b64encode(data).decode()
        # Blob content goes via stdin JSON, never a CLI arg: the per-arg
        # limit is 128 KB and several files here are bigger than that.
        blob = gh("-X", "POST", f"repos/{REPO}/git/blobs",
                  "--input", "-",
                  input_bytes=json.dumps(
                      {"content": b64, "encoding": "base64"}).encode())
        created[dest] = blob["sha"]
        entries.append({"path": dest, "mode": "100644",
                        "type": "blob", "sha": blob["sha"]})
    print(f"blobs: {len(entries)} files, {total} bytes")

    # 2. Tree on top of the base tree.
    tree = gh("-X", "POST", f"repos/{REPO}/git/trees",
              "--input", "-",
              input_bytes=json.dumps(
                  {"base_tree": BASE_TREE, "tree": entries}).encode())
    print(f"tree sha={tree['sha']}")

    # 3. Commit.
    commit = gh("-X", "POST", f"repos/{REPO}/git/commits",
                "--input", "-",
                input_bytes=json.dumps(
                    {"message": args.message, "tree": tree["sha"],
                     "parents": [BASE_COMMIT]}).encode())
    print(f"commit sha={commit['sha']}")

    # 4. Verify server-side: per parent dir, new == old + expected entries.
    parents = sorted({d.rsplit("/", 1)[0] for d in dests})
    for parent in parents:
        old = tree_listing(BASE_TREE, parent)
        new = tree_listing(tree["sha"], parent)
        # Expected = old listing + every landed file UNDER this parent
        # (the listing is recursive, so a parent's check covers its subdirs
        # too — a dest counts for every ancestor parent being verified).
        expected = dict(old)
        for src, dest in pairs:
            if dest.startswith(parent + "/"):
                import os
                expected[dest] = (created[dest], os.path.getsize(src))
        if new != expected:
            only_new = sorted(set(new) - set(expected))
            only_exp = sorted(set(expected) - set(new))
            changed = sorted(p for p in set(new) & set(expected)
                             if new[p] != expected[p])
            raise SystemExit(
                f"VERIFY FAILED in {parent}: unexpected-new={only_new[:5]} "
                f"missing={only_exp[:5]} changed={changed[:5]}")
        print(f"verify OK {parent}: {len(new)} files "
              f"(+{len(new) - len(old)} vs base)")
    # Second check: compare API when the diff is small enough to return whole.
    cmp = gh(f"repos/{REPO}/compare/{BASE_COMMIT}...{commit['sha']}")
    files = cmp.get("files", [])
    if len(files) < 300 and cmp.get("status") == "ahead":
        got = sorted(f["filename"] for f in files)
        assert got == sorted(dests), f"COMPARE MISMATCH: {got} != {sorted(dests)}"
        assert all(f["status"] in ("added", "modified") for f in files), \
            f"NON-ADD/MOD STATUS: {[(f['filename'], f['status']) for f in files]}"
        print(f"compare check OK: +{len(files)} files, -0 files, "
              f"status={cmp['status']}")
    else:
        print(f"compare API returned {len(files)} files "
              f"(status={cmp.get('status')}) — subtree check above is authoritative")

    # 5. Branch ref.
    ref = gh("-X", "POST", f"repos/{REPO}/git/refs",
             "--input", "-",
             input_bytes=json.dumps(
                 {"ref": f"refs/heads/{args.branch}",
                  "sha": commit["sha"]}).encode())
    print(f"ref {ref['ref']} -> {ref['object']['sha']}")

    # 6. PR.
    with open(args.body_file, "rb") as f:
        body = f.read().decode()
    cmd = ["gh", "pr", "create", "--repo", REPO, "--head", args.branch,
           "--base", "main", "--title", args.title, "--body", body]
    if args.label:
        cmd += ["--label", args.label]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        raise SystemExit(f"gh pr create failed (branch {args.branch} exists, "
                         f"commit {commit['sha']}):\n{r.stderr.decode()}")
    print(f"PR: {r.stdout.decode().strip()}")
    print(f"COMMIT: {commit['sha']}")


if __name__ == "__main__":
    main()
