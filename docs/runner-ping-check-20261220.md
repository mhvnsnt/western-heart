# Runner + Agent Ping Check — 2026-12-20

Mars order 2026-12-20 12:02 CST: check every workflow runs-on, fix self-hosted dead ends, confirm AGENT-PING.

## Cape Jones (mhvnsnt/cape-jones)
- Public: yes (private=false)
- AGENT-PING.md on main: 4035 B, blob 6b008b8f18db77a5963f8848f854a6e5fd97765d — verified, no refresh needed
- Registered self-hosted runners: 0
- Workflows on main: 4/4 ubuntu-latest (100%), 0 self-hosted
- Recent Cast CI runs on main: completed success

## Western Heart (mhvnsnt/western-heart)
- Public: yes (private=false)
- AGENT-PING.md on main: 4035 B, blob 6b008b8f18db77a5963f8848f854a6e5fd97765d — verified, no refresh needed
- Registered self-hosted runners: 0
- Workflow files on main: 22 — 21 ubuntu-latest, 1 windows-latest (lane-c-t7-extract-king), 0 self-hosted (100% GitHub-hosted)
- Actions lists 27 workflows; 4 named workflows + Pages dynamic have no file on main (face-cone-weights, law-art-provenance, law-push-guard, v71-bake) — not on main, so no runs-on to fix on main
- Recent runs: pages, pr-status-board, merge-tree-guard, deletion-guard, deploy checks completed success

## Result
No self-hosted workflow found in either repo, so no runs-on change was needed. This report PR itself is the check proof: checks must run and pass before merge.

Check re-trigger after PR body format fix, 2026-12-20.
