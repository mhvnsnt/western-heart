# STUDIO TOOLS INDEX — what we have, named plainly, for every agent (2026-12-20)

Mars, 2026-12-20: pull everything into the repo, wire it up, label it
and name all of it so all agents working can see everything we got and
use all of it every turn — high production studio industry standard.

## AGENT PING CHECK — every agent, every turn, FIRST

Before any work, check `AGENT-PING.md` at the repo root and its ping
date. If the ping date is newer than the last time you acted on it:

1. Message Mars in your own chat first, using the exact template at
   the top of `AGENT-PING.md`: storage status, local work you have,
   that you are pushing everything into the repos and cleaning your
   computer, and any blocker. Do not clean silently — your own chat
   is the only way Mars hears from your account.
2. Run `python3 scripts/agent-storage-check.py` — plain storage
   report, deletes nothing.
3. Push all local work into its repo, PR-only, verified on main
   (size and SHA match). A local commit or open PR is not verification.
4. Only then clean verified duplicates and rebuildables off your
   computer. Never delete sole copies, checkpoints, or Mars-seen
   versions not verified in a repo. Uncertain means keep it and report it.
5. Report back to Mars in your own chat with counts and percentages:
   in-repo / needs-Mars-input / still-owed, plus bytes actually freed.
6. If storage full blocks pushing, message Mars the exact blocker
   instead of stopping silently.

## Tools named in this index so far

- `AGENT-PING.md` (repo root) — the repo signal that reaches every
  Muse account: message Mars, push everything, clean only verified.
- `scripts/agent-storage-check.py` — storage/quota write test, largest
  local folders, unpushed git work, plain report. No deletions.

Add every new tool/system here as it lands: plain name, what it does,
where it lives in the repo, how an agent runs it, tested or not.
No internal codenames.
