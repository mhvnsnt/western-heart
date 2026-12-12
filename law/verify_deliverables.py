#!/usr/bin/env python3
"""verify_deliverables.py — the RIGHT_FIRST_TIME enforcement check.

Usage:
    python3 law/verify_deliverables.py [REPO_ROOT]

REPO_ROOT defaults to the current directory. The repo is expected to be
a git working tree; deliverables are files TRACKED by git (what is not
in the repo does not count as delivered — RIGHT_FIRST_TIME §3/§7).

Two checks:

(i) VERIFICATION RECORDS — every media deliverable (image/video) that
    lives in a deliverable folder — any folder named proof/,
    screenshots/, renders/ or videos/, including docs/proof/ — must
    have a verification record somewhere in the repo's tracked text
    (Markdown / JSON / TSV / TXT): a manifest or checksum entry, or a
    same-name .md/.json sidecar, that mentions the file's SHA-256 or
    its file name. A deliverable with no record is unverified: it may
    be damaged, truncated or substituted and nothing would notice.

(ii) BURIED SHORTFALLS — Markdown files changed in the latest commit
    are scanned for buried-shortfall marker phrases (see MARKERS). A
    file that uses one is clean only if its first line / first heading
    declares PARTIAL or SUBSTITUTE (RIGHT_FIRST_TIME §6: the shortfall
    is stated first, never last). Files that DEFINE the law are exempt
    by design: anything under law/ and any RIGHT_FIRST_TIME.md quote
    the marker phrases as law text.

Vendored tool installs and third-party trees are not deliverables and
are skipped (EXCLUDED_COMPONENTS): a Blender install parked inside a
folder named renders/ is a tool, not a deliverable.

Exit code: 0 = clean, 1 = failures (printed as a list), 2 = usage error.
Stdlib only. No network.
"""

import hashlib
import os
import re
import subprocess
import sys

DELIVERABLE_DIR_NAMES = {"proof", "screenshots", "renders", "videos"}
MEDIA_EXTS = {
    ".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff",
    ".mp4", ".webm", ".mov", ".mkv", ".avi",
}
TEXT_EXTS = {".md", ".json", ".tsv", ".txt"}
# Path components that mark vendored tools / third-party trees, never
# deliverables of this repo.
EXCLUDED_COMPONENTS = {
    ".git", "from_repos", "node_modules", "wineprefix", "drive_c",
    "blender-win", "blender_user", "blender5",
}
EXCLUDED_COMPONENT_PREFIXES = ("blender-", "blender_")
MARKERS = [
    "honest note",
    "not extracted",
    "rides on",
    "not yet",
    "still owed",
    "todo",
]
MAX_TEXT_FILE_BYTES = 32 * 1024 * 1024  # skip giant text blobs in corpus


def is_excluded(relpath):
    parts = relpath.replace("\\", "/").split("/")
    for part in parts:
        low = part.lower()
        if low in EXCLUDED_COMPONENTS:
            return True
        if low.startswith(EXCLUDED_COMPONENT_PREFIXES):
            return True
    return False


def git_tracked_files(root):
    out = subprocess.run(
        ["git", "-C", root, "ls-files"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        print("ERROR: not a git working tree (or git missing): %s" % root)
        print(out.stderr.strip())
        sys.exit(2)
    return [line for line in out.stdout.splitlines() if line.strip()]


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


# Lookbehind + length cap keep this linear on huge JSON lines: the
# uncapped pattern backtracks quadratically on long word-char runs
# (measured 60x slower, 2026-12-12). Names over 128 chars fall back to
# the hash/sidecar routes.
MEDIA_NAME_RE = re.compile(
    r"(?<![A-Za-z0-9_.\-])[A-Za-z0-9_.\-]{1,128}\.(?:png|jpg|jpeg|"
    r"webp|gif|bmp|tif|tiff|mp4|webm|mov|mkv|avi)", re.IGNORECASE)
SHA256_RE = re.compile(r"(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])")


def scan_mentions(root, tracked, wanted_names):
    """Stream tracked text files and collect mentioned media file names
    and SHA-256 hashes. Bounded memory: one line at a time, never the
    whole corpus (the original joined-corpus version died with
    MemoryError on a 262k-file repo, 2026-12-12). Stops early once every
    wanted name has been seen."""
    found_names = set()
    found_hashes = set()
    wanted_lower = {n.lower() for n in wanted_names}
    # Names the token pattern cannot represent (Tekken notation like
    # "pantera-1+3-t7-vs-wh.mp4", spaces, parentheses) get a plain
    # substring search instead — 103 such deliverables stayed invisible
    # to the pattern on this repo's first baselined run (2026-12-12).
    unsafe = [n for n in wanted_lower
              if not MEDIA_NAME_RE.fullmatch(n)]
    for rel in tracked:
        if os.path.splitext(rel)[1].lower() not in TEXT_EXTS:
            continue
        if is_excluded(rel):
            continue
        full = os.path.join(root, rel)
        try:
            if os.path.getsize(full) > MAX_TEXT_FILE_BYTES:
                continue
            with open(full, "r", encoding="utf-8", errors="ignore") as f:
                for line in f:
                    for m in MEDIA_NAME_RE.findall(line):
                        if m.lower() in wanted_lower:
                            found_names.add(m.lower())
                    for h in SHA256_RE.findall(line):
                        found_hashes.add(h.lower())
                    if unsafe:
                        low = line.lower()
                        for n in unsafe:
                            if n not in found_names and n in low:
                                found_names.add(n)
        except OSError:
            continue
        if len(found_names) >= len(wanted_lower):
            break
    return found_names, found_hashes


def has_sidecar(root, rel):
    folder = os.path.join(root, os.path.dirname(rel))
    stem = os.path.splitext(os.path.basename(rel))[0]
    for cand in (stem + ".md", stem + ".json", stem + ".verify.md",
                 stem + ".verify.json"):
        if os.path.isfile(os.path.join(folder, cand)):
            return True
    return False


def check_verification_records(root, tracked):
    deliverables = []
    for rel in tracked:
        parts = rel.replace("\\", "/").split("/")
        if not any(p.lower() in DELIVERABLE_DIR_NAMES for p in parts[:-1]):
            continue
        if os.path.splitext(rel)[1].lower() not in MEDIA_EXTS:
            continue
        if is_excluded(rel):
            continue
        deliverables.append(rel)
    wanted = {os.path.basename(rel) for rel in deliverables}
    found_names, found_hashes = scan_mentions(root, tracked, wanted)
    failures = []
    for rel in deliverables:
        full = os.path.join(root, rel)
        if not os.path.isfile(full):
            failures.append("%s — tracked but missing on disk" % rel)
            continue
        base = os.path.basename(rel)
        if base.lower() in found_names:
            continue
        if sha256_of(full) in found_hashes:
            continue
        if has_sidecar(root, rel):
            continue
        failures.append(
            "%s — no verification record (no manifest/checksum entry or "
            "sidecar mentions its name or SHA-256)" % rel)
    return len(deliverables), failures


def last_commit_md_files(root):
    # Diff against the first parent: `git show` on a merge commit lists
    # no files, which would let every PR merge skip check (ii) entirely.
    out = subprocess.run(
        ["git", "-C", root, "diff", "--name-only", "HEAD^1", "HEAD"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        out = subprocess.run(
            ["git", "-C", root, "show", "--name-only", "--format=", "HEAD"],
            capture_output=True, text=True,
        )
    if out.returncode != 0:
        return []
    return [line.strip() for line in out.stdout.splitlines()
            if line.strip().lower().endswith(".md")]


def check_buried_shortfalls(root):
    failures = []
    checked = 0
    marker_res = [re.compile(re.escape(m), re.IGNORECASE) for m in MARKERS]
    for rel in last_commit_md_files(root):
        parts = rel.replace("\\", "/").split("/")
        # The law pack defines/quotes the markers; exempt by design.
        if parts[0].lower() == "law" or parts[-1] == "RIGHT_FIRST_TIME.md":
            continue
        full = os.path.join(root, rel)
        if not os.path.isfile(full) or is_excluded(rel):
            continue
        checked += 1
        with open(full, "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()
        first_lines = [ln for ln in text.splitlines() if ln.strip()][:3]
        head = "\n".join(first_lines).upper()
        declared = ("PARTIAL" in head) or ("SUBSTITUTE" in head)
        hits = sorted({m.pattern for m in marker_res if m.search(text)})
        if hits and not declared:
            failures.append(
                "%s — buried-shortfall marker(s) %s with no PARTIAL / "
                "SUBSTITUTE declaration in the first lines (§6)"
                % (rel, ", ".join(repr(h) for h in hits)))
    return checked, failures


def write_baseline(root, tracked, out_path):
    """Write the current no-record deliverables as a dated baseline
    manifest (path list) so a repo adopting the law can gate new work
    immediately while the pre-law backlog is named, not buried."""
    import datetime
    deliverables = []
    for rel in tracked:
        parts = rel.replace("\\", "/").split("/")
        if not any(p.lower() in DELIVERABLE_DIR_NAMES for p in parts[:-1]):
            continue
        if os.path.splitext(rel)[1].lower() not in MEDIA_EXTS:
            continue
        if is_excluded(rel):
            continue
        deliverables.append(rel)
    wanted = {os.path.basename(rel) for rel in deliverables}
    found_names, found_hashes = scan_mentions(root, tracked, wanted)
    missing = []
    for rel in deliverables:
        full = os.path.join(root, rel)
        if not os.path.isfile(full):
            missing.append(rel)
            continue
        if os.path.basename(rel).lower() in found_names:
            continue
        if sha256_of(full) in found_hashes:
            continue
        if has_sidecar(root, rel):
            continue
        missing.append(rel)
    today = datetime.date.today().isoformat()
    lines = [
        "# BASELINE — pre-law deliverables without verification records (%s)" % today,
        "PARTIAL RECORD — read this first: the %d files listed below predate "
        "the RIGHT_FIRST_TIME enforcement check. The first full run of the "
        "verifier on this repo (%s, %d deliverables checked) found these "
        "with no verification record. They are baselined here by path so "
        "the gate protects new work from day one instead of staying red on "
        "old work. SHA-256 backfill for these files is queued work. This "
        "baseline covers only the paths listed; every new deliverable must "
        "carry a real record (manifest entry with hash, or sidecar)."
        % (len(missing), today, len(deliverables)),
        "",
    ] + sorted(missing) + [""]
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("baseline written: %s (%d paths, %d deliverables checked)"
          % (out_path, len(missing), len(deliverables)))
    return 0


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    root = os.path.abspath(args[0]) if args else os.getcwd()
    baseline_path = None
    for a in argv[1:]:
        if a.startswith("--write-baseline="):
            baseline_path = a.split("=", 1)[1]
    if not os.path.isdir(root):
        print("ERROR: repo root not a directory: %s" % root)
        return 2
    tracked = git_tracked_files(root)
    if baseline_path:
        return write_baseline(root, tracked, baseline_path)
    print("verify_deliverables — repo: %s" % root)
    print("tracked files: %d" % len(tracked))

    n1, fail1 = check_verification_records(root, tracked)
    print("\n(i) verification records: %d deliverable(s) checked, "
          "%d without a record" % (n1, len(fail1)))

    n2, fail2 = check_buried_shortfalls(root)
    print("(ii) buried shortfalls: %d delivery doc(s) from the last "
          "commit checked, %d flagged" % (n2, len(fail2)))

    failures = fail1 + fail2
    if failures:
        print("\nFAILURES (%d):" % len(failures))
        for f in failures:
            print("  FAIL  %s" % f)
        print("\nRESULT: FAIL — %d problem(s). Per RIGHT_FIRST_TIME §7 "
              "each one gets finished, or marked BLOCKED with what "
              "unblocks it." % len(failures))
        return 1
    print("\nRESULT: PASS — every deliverable has a verification record "
          "and no delivery doc buries a shortfall.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
