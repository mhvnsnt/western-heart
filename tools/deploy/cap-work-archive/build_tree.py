#!/usr/bin/env python3
"""Build a new git tree from a base commit + file updates, WITHOUT
materializing the whole tree (the repo is ~14 GB; `git write-tree` on a
partial clone tries to fetch every tree object, ~1 GB and stalls).

Walks only the ancestor dirs of the updated files: reads each base
subtree with `git ls-tree`, rebuilds it with `git mktree`, recurses up
to the root. Everything else is shared with the base tree, so the new
tree is base + exactly the listed updates -- never a deletion.

Usage: build_tree.py <base-commit> <path:blob-sha> [<path:blob-sha> ...]
Prints the new root tree SHA.
"""
import subprocess
import sys


def git(*args, input_text=None):
    r = subprocess.run(["git"] + list(args), input=input_text,
                       capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"git {' '.join(args)} failed:\n{r.stderr[:500]}")
    return r.stdout


def ls_tree(rev, path):
    """[(mode, type, sha, name)] for dir `path` in rev; [] if absent."""
    target = rev if not path else f"{rev}:{path}"
    out = git("ls-tree", target)
    entries = []
    for line in out.splitlines():
        meta, name = line.split("\t", 1)
        mode, typ, sha = meta.split()
        entries.append((mode, typ, sha, name))
    return entries


def build(base_rev, dir_path, updates):
    """New tree SHA for dir_path. updates: {full-path: blob-sha}."""
    prefix = f"{dir_path}/" if dir_path else ""
    # Files directly in this dir, and subdirs that contain updates.
    direct = {}
    subdirs = {}
    for full, sha in updates.items():
        if not full.startswith(prefix):
            continue
        rest = full[len(prefix):]
        if "/" not in rest:
            direct[rest] = sha
        else:
            subdirs.setdefault(rest.split("/", 1)[0], {})[full] = sha
    try:
        old = ls_tree(base_rev, dir_path)
    except SystemExit:
        old = []
    new_entries = []
    seen = set()
    for mode, typ, sha, name in old:
        if name in direct:
            new_entries.append((mode, "blob", direct[name], name))
            seen.add(name)
        elif typ == "tree" and name in subdirs:
            new_sha = build(base_rev, f"{prefix}{name}", subdirs[name])
            new_entries.append((mode, "tree", new_sha, name))
            seen.add(name)
        else:
            new_entries.append((mode, typ, sha, name))
    for name, sha in direct.items():
        if name not in seen:
            new_entries.append(("100644", "blob", sha, name))
    for name, sub in subdirs.items():
        if name not in seen:
            new_sha = build(base_rev, f"{prefix}{name}", sub)
            new_entries.append(("040000", "tree", new_sha, name))
    # mktree wants entries sorted by name (dirs sort as name+"/").
    new_entries.sort(key=lambda e: e[3] + ("/" if e[1] == "tree" else ""))
    text = "".join(f"{m} {t} {s}\t{n}\n" for m, t, s, n in new_entries)
    return git("mktree", "--missing", input_text=text).strip()


def main():
    base = sys.argv[1]
    updates = {}
    for pair in sys.argv[2:]:
        path, sha = pair.split(":", 1)
        assert path not in updates, f"duplicate {path}"
        updates[path] = sha
    print(build(base, "", updates))


if __name__ == "__main__":
    main()
