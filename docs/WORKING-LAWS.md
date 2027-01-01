# Working Laws — owner orders that govern this repo

Owner laws are orders from Real in his own words. They outrank repo rules,
checklists, and any lane's convenience. A lane that breaks one has violated a
direct order. New laws are added here in full, with the date and the owner's
exact words — never paraphrased into something softer.

Full record of each law's origin lives in `docs/production-log/`
(dated entries). This file is the index: what the law says, where it is
enforced, and where to read more.

## The two newest laws (2026-11-29)

### STUDY-REAL-GAMES-FIRST (owner 2026-11-29 ~11:20 CST)

> "study actual games bro and do everything you do off of real study unless
> you're doing innovative stuff."

Study the REAL thing before building anything. Menu art, UI, HUD, screens,
aspect ratios, submenu pieces — study them from the actual games (Tekken,
Bandai Namco, Sega, Capcom — the real front-ends), not from imagination.
Build off real study unless the work is deliberately innovative, and then say
so. Never ship flat same-ratio images and call them a menu: a real menu is
different pieces — different aspect ratios, cards, headers, HUD parts,
submenu elements, each shaped for its job. And EXPERIENCE it like a human:
play it, look at it, feel whether it's nice to use and whether it hits — if
it reads like a robot's terminal, it's wrong. The test is the human
experience, not the checklist.

Applies to every lane, every build, every time — UI most of all.

Origin: `docs/production-log/2026-11-29-study-real-games-law.md`.
Also recorded in the agent's `AGENTS.md`, `SOUL.md`, `MEMORY.md`.

### REAL-LIKENESS (owner 2026-11-29 ~11:22 CST)

Art for our game uses ACTUAL LIKENESSES from characters in our game, stuff
being put into our game, and stuff that is going to be in our game — rendered
from the real models, the real files, the real references. Never things you
would never see or experience in our game. No random AI-slop characters with
no close likeness to anything in our game at all. If the face/body in the art
is not recognizably one of our fighters (or a real thing from the game), the
art is wrong, however pretty it is.

Applies to key art, cards, screens, promos, thumbnails — everything visual,
every time.

Origin: `docs/production-log/2026-11-29-study-real-games-law.md`.
Enforced (warn mode): `.github/workflows/law-art-provenance.yml` — every new
or changed image under `game/assets/` must name the source roster GLB/model
it was rendered from, in `docs/ART-PROVENANCE.md`.

## Other standing owner laws already in this repo

The repo already carries owner-order law docs. This index points at them; it
does not re-state them (read the originals — they are law, not summaries):

- `docs/PIPELINE-LAW.md` — the pipeline law.
- `docs/MODEL-NO-GATE-LAWS.md` — model intake laws.
- `docs/NO-DATA-LOSS-RULES.md` — data-loss rules.
- `docs/OBSOLETE-ORIGINALS-RULE.md` — the obsolete-originals rule.
- `docs/PER-CHARACTER-ISOLATION.md` — per-character isolation.
- Root `AGENTS.md` — the operating manual: checkpoint-and-save, paid-tool
  equivalents, no-hand-tooling, archive.org-first, no-deferral,
  never-delete-game-files / one-store rule, never-kill-in-progress,
  safe-storage-first, disk-storing-moving, and the rest. The two laws above
  were appended there in full on 2026-11-29.
- Root `CLAUDE.md` — the same operating manual in the form the coding agent
  reads (pointer to `AGENTS.md` for the full laws text).
- `docs/GOD-WITHIN.md` and the `GOD-WITHIN-*` docs — the mode's design law
  (quality bar, pair system, canon fit).
- `docs/production-log/` — dated entries; each one is a dated record of an
  owner decision, a delivery, or a correction. The newest entries are the
  record of the two laws above.

## How a new law gets added

1. The owner says it in his own words. Quote him verbatim — never soften it.
2. It goes into this file in full, with the date and time.
3. It goes into the repo's root `AGENTS.md` in full.
4. It gets a dated `docs/production-log/` entry.
5. If it can be checked by a machine, it gets a workflow guard under
   `.github/workflows/` (see `docs/REPO-MECHANISMS.md` for how guards work).
   If it cannot be checked by a machine, the production-log entry says so
   plainly and the check stays human: the owner's eyes.
