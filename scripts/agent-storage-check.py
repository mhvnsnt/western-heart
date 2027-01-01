#!/usr/bin/env python3
"""Agent storage check — plain report, no deletions.

Mars, 2026-12-20, via AGENT-PING.md: every agent on every Muse
account checks storage, pushes local work into the repos PR-only
verified, then cleans only verified duplicates/rebuildables.

This script only REPORTS. It deletes nothing, ever, by default.
Run it, message Mars in your own chat with the results, then push.

Usage:
    python3 scripts/agent-storage-check.py [folder ...]

With no folders given it checks ~/workspace and ~ .
"""
import os
import shutil
import subprocess
import sys
import tempfile


def human(n):
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if abs(n) < 1024:
            return f"{n:.1f} {unit}"
        n /= 1024.0
    return f"{n:.1f} PB"


def write_test(path):
    """A disk can show free space while a home quota blocks writes.
    Test a real small write; report the exact error if it fails."""
    try:
        fd, tmp = tempfile.mkstemp(prefix=".agent-storage-check-", dir=path)
        try:
            os.write(fd, b"agent storage check\n")
        finally:
            os.close(fd)
            os.unlink(tmp)
        return True, "write test passed"
    except OSError as e:
        return False, f"write test FAILED: {e} (errno {e.errno})"


def folder_size(path, limit=200000):
    total, count = 0, 0
    for root, dirs, files in os.walk(path):
        dirs[:] = [d for d in dirs if d != ".git"]
        for name in files:
            count += 1
            if count > limit:
                return total, count, True
            try:
                total += os.path.getsize(os.path.join(root, name))
            except OSError:
                pass
    return total, count, False


def large_children(path, top=15):
    rows = []
    try:
        names = os.listdir(path)
    except OSError as e:
        return [(path, 0, 0, str(e))]
    for name in names:
        child = os.path.join(path, name)
        if os.path.isdir(child) and not os.path.islink(child):
            size, count, truncated = folder_size(child)
            rows.append((child, size, count, "count truncated" if truncated else ""))
    rows.sort(key=lambda r: r[1], reverse=True)
    return rows[:top]


def git_unpushed(path):
    """List git work that may not be in a repo: dirty files and
    commits not on any remote branch. Report only."""
    out = []
    for root, dirs, _files in os.walk(path):
        if ".git" in dirs:
            repo = root
            dirs[:] = []
            try:
                status = subprocess.run(
                    ["git", "-C", repo, "status", "--porcelain"],
                    capture_output=True, text=True, timeout=30)
                dirty = [l for l in status.stdout.splitlines() if l.strip()]
                ahead = subprocess.run(
                    ["git", "-C", repo, "log", "--oneline",
                     "--branches", "--not", "--remotes"],
                    capture_output=True, text=True, timeout=30)
                commits = [l for l in ahead.stdout.splitlines() if l.strip()]
                if dirty or commits:
                    out.append((repo, len(dirty), len(commits)))
            except (OSError, subprocess.TimeoutExpired) as e:
                out.append((repo, -1, -1))
                print(f"  could not check {repo}: {e}")
    return out


def main():
    targets = sys.argv[1:] or [
        os.path.expanduser("~/workspace"), os.path.expanduser("~")]
    print("AGENT STORAGE CHECK — report only, nothing deleted")
    print("Next: message Mars in your own chat (see AGENT-PING.md),")
    print("push local work into the repos PR-only verified, then clean")
    print("only verified duplicates and rebuildables. Never sole copies.")
    print()
    seen = set()
    for target in targets:
        target = os.path.abspath(os.path.expanduser(target))
        if target in seen or not os.path.isdir(target):
            continue
        seen.add(target)
        usage = shutil.disk_usage(target)
        ok, msg = write_test(target)
        print(f"Folder: {target}")
        print(f"  Disk: {human(usage.free)} free of {human(usage.total)} "
              f"({usage.free * 100.0 / usage.total:.1f}% free)")
        print(f"  {msg}")
        if not ok:
            print("  STORAGE BLOCKER: writes are failing here even if free")
            print("  space shows above. Message Mars with this exact error.")
        print("  Largest subfolders (candidates to push, then clean")
        print("  only after repo verification):")
        for child, size, count, note in large_children(target):
            print(f"    {human(size):>10}  {count:>7} files  {child} {note}")
        print()
    print("Local git work that may not be in a repo yet:")
    found = False
    for target in targets:
        target = os.path.abspath(os.path.expanduser(target))
        if not os.path.isdir(target):
            continue
        for repo, dirty, commits in git_unpushed(target):
            found = True
            print(f"  {repo}: {dirty} changed/untracked files, "
                  f"{commits} commits not on a remote branch")
    if not found:
        print("  none found (still list any non-git local work by hand)")
    print()
    print("Report back to Mars with counts and percentages:")
    print("  in-repo / needs-Mars-input / still-owed, plus bytes freed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
