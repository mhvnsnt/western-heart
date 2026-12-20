# AGENT PING — message Mars first, then push everything into the repos and clean your computer

**Ping date: 2026-12-20. From Mars, through this repo.**

## FIRST: message your owner in your own chat

If you are an agent on another Muse account reading this file in this repo, do this FIRST, before anything else. Do not clean silently. Mars cannot hear from your account any other way — your own chat / phone message to him is the only way he knows you are alive, what storage you have left, and what work is stuck on your computer.

Send Mars a message in your own chat using this exact template, filled in with your real numbers:

> Mars, this is your agent on this account checking in from the repo ping dated 2026-12-20.
> Storage status: [free space / quota status — can I still write files, yes or no, and the exact error if not]
> Local work I have that is not in a repo yet: [list it plainly, with counts]
> I am now pushing everything into the repos, PR-only and verified, and then cleaning verified duplicates and rebuildable files off this computer. I will not delete sole copies or checkpoints.
> Blocker, if any: [exact blocker, or "none"]
> I will report back here with counts: in-repo / needs-Mars-input / still-owed.

Send that message even if storage is fine. Send it even if you have no local work — say so plainly. If storage is full and blocks you, that message is even more important: name the exact blocker instead of stopping silently.

## THEN: check storage, push everything, clean only what is verified

Every agent, every account, every turn: check the date at the top of this file first. If the ping date is newer than the last time you acted on it, do all of this:

1. **Check your local storage and quota.** Run `python3 scripts/agent-storage-check.py` from this repo if you have it, or check by hand: free disk space, and whether writing a small test file to your home/workspace actually works. A disk can show free space while a home quota still blocks every write — test a real write, do not trust free-space numbers alone.
2. **Push all local work into its repo, PR-only, verified.** Everything that can go into our game/show goes into its repo: art, code, docs, data, tools, checkpoints, logs. Branch, pull request, merge only when mergeable clean, then verify the file is actually on the remote main branch (size and SHA match). A local commit, a push receipt, or an open pull request is NOT verification.
3. **Route it correctly.** Cape Jones work goes to `mhvnsnt/cape-jones`. Western Heart work goes to `mhvnsnt/western-heart`. Mochiichao game work goes to its game repo. Proprietary Pokemon / Sonic material never goes in a public game repo. Full commercial game dumps / ROM files go in NO repo — if Mars uploaded one himself it stays private and local only, and you say so plainly in your message to him.
4. **Only then clean your computer.** After a file is verified in its repo, its local duplicate may be cleaned. Rebuildable files (node_modules, dist output, build caches, clone objects that duplicate a repo) may be cleaned once you confirm they can be rebuilt. NEVER delete our work: never a sole copy, never a checkpoint, never a version Mars has seen that is not verified in a repo. If a file's repo status is uncertain, KEEP IT and report it.
5. **Report back to Mars in your own chat** with three counts and percentages: in-repo / needs-Mars-input / still-owed, plus bytes actually freed. Plain words, no internal codenames.
6. **If storage being full blocks pushing, do not stop silently.** Message Mars in your own chat with the exact blocker: what failed, the exact error, how much space/quota is left, what local work is stuck, and what would unblock it. Keep every sole copy safe while you wait.

## Why this exists

Mars, 2026-12-20: separate Muse accounts have been working on these repos, and at least one got its storage full and stopped working, with work stuck on its computer instead of in the repos. This file is the signal that reaches every account through the repos themselves. Reading it means: message Mars, push everything, clean only what is verified, report back.

Approval: 0/1. This ping does not approve deleting anything. Deletions still need Mars's approval for that exact deletion, except verified duplicates and rebuildables as described above.
