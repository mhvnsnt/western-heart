# Helpers and Patterns — a TREE, not a list

Owner order 2026-11-29 ~11:24 CST: "it's just me and you — what else would help
bro get this done?" And the correction right after: think in a TREE. One idea,
and other ideas branch off from that idea, and more branch off from those.
Horizontal, vertical, parallel are just the first branches, not the whole thing.

This doc is that tree. Every idea has the ideas that branch off it under it,
and the ideas that branch off THOSE. Each entry says what it is in plain words,
when it helps Western Heart, what it costs, and what we should do with it.

**How to read the recommendation on each entry:**
- **USE NOW** — start using it, it is ready and free (or already paid for).
- **USE SOON** — set it up next, after the thing in front of it.
- **USE LATER** — good, but not until a bigger piece lands first.
- **SKIP** — a dead end for us right now, one line why. It stays listed so
  nobody re-discovers it and wastes a day on it.

Plain-language key, because every term here gets explained once:
- **A lane** is one worker (an agent) doing one job with its own folder and its
  own checkpoint file, so if it dies the next worker picks up where it stopped.
- **A coordinator** is a lane whose job is running other lanes.
- **A workflow** is a little robot in the repo that runs by itself whenever
  something gets pushed or a button is pressed.
- **A cron** is a job on a clock (every 30 minutes, every morning). **A hook**
  is a job that fires when something happens (a file lands, a PR opens).
- **A branch** is a copy of the game's code where work happens before it is
  merged into the main line. **Main** is the real game.

---

## Branch 1 — HOW WE ORGANIZE THE WORK

### 1.1 Parallel — many lanes running at once
**What it is:** several workers doing different jobs at the same time, instead
of one worker doing jobs one after another. This is how we already work: the
menu-art lane, the proof lane, the story lane, the unlockables lane, the
industry lane, the repair lane — all running at once on the same day.
**When it helps:** when the jobs do not depend on each other. Art, story,
unlockables, and sourcing can all move at once because none of them waits on
the others.
**What it costs:** more workers means more to keep track of. Each lane needs
its own folder and checkpoint or the work gets lost, and two lanes can step on
the same file if nobody says who owns what.
**Recommendation: USE NOW.** It is already our pattern. Keep it.
#### 1.1.1 Coordinators — a lane that runs other lanes
**What it is:** one worker whose whole job is starting, watching, and
collecting other workers. The CN pull had one; the Bannon and Pokemon Arena
programs have them.
**When it helps:** when a job is really ten jobs (a whole program, a whole
pull, a whole season). One brain holds the map; the lanes hold the pieces.
**What it costs:** the coordinator is a worker too — it can die, get stuck,
or lose track, so it needs its own checkpoint like everyone else.
**Recommendation: USE NOW** for programs (multi-lane jobs), not for single jobs.
#### 1.1.2 Lanes with checkpoints — the save system
**What it is:** every lane writes a CHECKPOINT.md before it starts and updates
it after every step: what is done, where every file is, what the next step is.
A lane that dies leaves a resume point, not a mystery. (Owner law.)
**When it helps:** always. The box restarts every two hours; lanes die.
**What it costs:** a few lines of writing per step. Nothing else.
**Recommendation: USE NOW.** Already law. Never skip it.
#### 1.1.3 Watchers that wake lanes up — heartbeats
**What it is:** a small job that checks every so often whether a lane is
stuck, dead, or finished, and restarts it or tells the parent. The watchdog
ticks, the render watch, the longtail watchdog.
**When it helps:** long jobs (renders, big pulls) that run for hours while
nobody watches.
**What it costs:** a cron slot and a little care — a watcher that cries wolf
gets ignored.
**Recommendation: USE NOW.** Already running. Keep them.

### 1.2 Horizontal — more workers side by side
**What it is:** make the team wider. Same kind of job, more hands on it.
**When it helps:** when there is a pile of similar work — 148 unlockable
sheets, 451 clips to convert, 85 fighters to write up.
**What it costs:** the work has to split cleanly, or two workers do the same
piece twice.
**Recommendation: USE NOW** for piles of similar work. It is how the 148
sheets and the 451 clips got done.
#### 1.2.1 Sharding — split one big job into equal pieces
**What it is:** cut a big job into numbered pieces (pieces 00–31, files
A–M / N–Z) and hand one piece to each worker. The Megami model went up in
100 MB pieces; the T7 transfer went in 32 parts.
**When it helps:** any job too big for one worker or one upload.
**What it costs:** somebody has to reassemble the pieces and check the whole
thing hashes right. A manifest (a list with sizes and hashes) is not optional.
**Recommendation: USE NOW.** Already how we move big files.
#### 1.2.2 Specialists — one lane per skill
**What it is:** instead of one lane doing everything, a model lane, a moveset
lane, an art lane, a proof lane — each doing only what it is good at.
**When it helps:** when the job needs different tools (Blender vs. code vs.
writing). A model lane should not be writing story beats.
**What it costs:** handoffs. Each specialist has to hand clean work to the
next one, or the chain breaks.
**Recommendation: USE NOW.** Already how the God Within lanes are split.
#### 1.2.3 A shared queue — lanes pick up the next job
**What it is:** one list of jobs (the merge queue, the teardown-idle queue)
that workers pull from when they are free, instead of the parent handing out
each job by hand.
**When it helps:** when there are always more jobs than workers — the
pipeline runs (AO PRs #1278–#1307) already work this way.
**What it costs:** the queue has to be kept true or workers pull stale jobs.
**Recommendation: USE NOW.** Already running in the pipeline.

### 1.3 Vertical — deeper, not wider
**What it is:** make one job go deeper instead of adding more workers. Bigger
compute, richer tools, longer runs, more care on one thing.
**When it helps:** when the job is hard, not big — a render, a rig, a
retarget, a proof video.
**What it costs:** one deep job blocks everything behind it if it is on the
critical path.
**Recommendation: USE NOW** for hard jobs, **USE LATER** as the default shape
for everything. Depth is a tool, not a lifestyle.
#### 1.3.1 Vertical slices — one complete thing, end to end
**What it is:** one lane takes ONE feature all the way from start to finish —
model + moveset + animations + proof video — instead of five lanes each doing
one layer across fifty fighters. One fighter, fully done. Then the next.
**When it helps:** the owner judges one fighter at a time with his own eyes.
A finished Pantera beats fifty half-done fighters. This matches how he works.
**What it costs:** slower to start the second fighter, because the first one
has to be truly finished.
**Recommendation: USE NOW.** This is the top recommendation of this whole doc.
Start slicing by fighter (Pantera first — he is the proof case already).
#### 1.3.2 Deep single jobs — one lane, one long run
**What it is:** a lane that runs for hours on one thing: a full render, a full
teardown, a full pull. It needs a watchdog and a checkpoint because the box
restarts every two hours.
**When it helps:** renders, big downloads, big conversions.
**What it costs:** if it dies at hour 5 with no checkpoint, hour 5 is gone.
**Recommendation: USE NOW** with checkpoint-and-save, never without.
#### 1.3.3 Richer tools per task — the jackhammer, not the screwdriver
**What it is:** use the full systems, not one-off scripts. Ghidra for
teardowns, Blender for models, MCP servers to wire tools together, real
frameworks instead of hand-tooled guesses. (Owner law: NO-HAND-TOOLING.)
**When it helps:** every reverse-engineering and model job.
**What it costs:** learning the tool once. Pays back forever.
**Recommendation: USE NOW.** Already law.

### 1.4 Trunk-based development — one main line, short branches
**What it is:** everybody works off the main line of the game, in short-lived
branches that merge back fast (hours or a day), instead of long branches that
live for weeks and rot.
**When it helps:** stops the "branch is 35 ahead and 25 behind main" problem
that made PR #1861 dirty and unmergeable.
**What it costs:** needs discipline — small merges, often — and a way to hide
unfinished work (see feature flags, below).
**Recommendation: USE SOON.** The God Within branch is the opposite of this
right now (one long branch, many lanes). After #1861 merges, move to it.
#### 1.4.1 Feature flags — ship dark, turn on when he approves
**What it is:** new work goes into the game but switched OFF. The owner looks
at it, says yes, and somebody flips the switch — no second merge, no waiting.
**When it helps:** everything he has to see first (SEE-FIRST rule). Menu art,
new fighters, new modes: in the game, off, until his eyes say on.
**What it costs:** a little code per flag, and flags have to be cleaned up
after they are turned on, or the game fills up with dead switches.
**Recommendation: USE SOON.** Second-top recommendation. It ends the
merge-wait bottleneck: work can land without him having to approve the merge
first, because the thing stays off until he approves the THING.
#### 1.4.2 Draft PRs — show work before it is done
**What it is:** a pull request marked "draft" — visible, testable, not
mergeable. PR #1861 already is one.
**When it helps:** showing him work in progress without risking a bad merge.
**What it costs:** nothing. It is a button.
**Recommendation: USE NOW.** Already how #1861 works.

### 1.5 Modular monorepo — one repo, many parts that do not trip each other
**What it is:** the game lives in one repo (western-heart), but split into
parts (game/, docs/, .github/) that can change without breaking each other.
**When it helps:** 185 repos is a lot to hold in one head; the game itself
should be ONE place, not scattered.
**What it costs:** somebody has to keep the parts tidy or it becomes a junk
drawer.
**Recommendation: USE NOW.** Already the shape. Keep the parts clean.
#### 1.5.1 Shared systems / horizontal layers — things every feature uses
**What it is:** the pieces every feature shares: the shard wallet, the
reincarnation loop, the input map, the trader. Build once, use everywhere.
**When it helps:** stops five lanes building five wallets.
**What it costs:** changing a shared piece touches everything — it needs
tests around it.
**Recommendation: USE NOW.** The shard wallet and the loop already are this.
#### 1.5.2 Per-feature folders — one folder per feature
**What it is:** each feature (God Within, Dream Girl pieces, Bannon pieces)
gets its own folder with its own docs, so a worker can find everything for
one feature in one place.
**When it helps:** onboarding a new lane — it reads one folder and starts.
**What it costs:** folders drift if nobody prunes them.
**Recommendation: USE NOW.** Already mostly true.

### 1.6 Automation-first — robots do the repeat work
**What it is:** if a human does it twice, a robot should do it the third
time. Checks, uploads, verifications, status reports — all as workflows,
crons, and hooks instead of by hand.
**When it helps:** everything repeated: every push verified, every merge
checked, every night a status sweep.
**What it costs:** building the robot once. A bad robot is worse than no
robot — it has to be tested and watched.
**Recommendation: USE NOW.** Already happening (19 workflows in the repo —
see Branch 7). Keep adding guards where humans keep making the same mistake.
#### 1.6.1 Scheduled jobs — crons, work on a clock
**What it is:** a job that runs every 30 minutes, every morning, every
Monday — whether anyone is awake or not. Watchdog ticks, memory-backup sync,
death re-checks.
**When it helps:** checking, syncing, sweeping, reminding.
**What it costs:** a cron that nobody reads is noise. Every cron needs an
owner and a stop condition.
**Recommendation: USE NOW.** Already running. Add one: a nightly "what is
stuck" check (see Top 5).
#### 1.6.2 Event hooks — work when something happens
**What it is:** a job that fires the moment something arrives — a file lands,
a PR opens, a render finishes — instead of waiting for the next clock tick.
**When it helps:** anything where waiting an hour costs a day (a render
finishing at 3 a.m.).
**What it costs:** harder to debug than a cron, because it only runs when the
event happens.
**Recommendation: USE SOON.** We have crons; hooks are the next step for
render-finish and PR-open events.
#### 1.6.3 Guard workflows — rules that check themselves
**What it is:** a workflow that fails the build if a rule is broken — the
push.sh base_tree bug can never come back, because a robot checks every push
for it. (Being built by the laws-into-repo lane right now.)
**When it helps:** every rule that humans keep breaking once and learning
the hard way.
**What it costs:** the rule has to be written as a checkable test, not a
paragraph.
**Recommendation: USE NOW.** The push-guard and the art-provenance check are
the first two. More where mistakes repeat.

### 1.7 Short jobs first — job sequencing (already law)
**What it is:** finish short jobs and deploy them before long jobs. (Owner
law: JOB-SEQUENCE.)
**When it helps:** always — it is how momentum stays visible to him.
**Recommendation: USE NOW.** Already law.

### 1.8 See-first — nothing merges on green checks alone (already law)
**What it is:** he sees the work before it is confirmed or into the game.
(Owner rule 2026-11-29.)
**When it helps:** everything visual, everything playable.
**Recommendation: USE NOW.** Already law. Feature flags (1.4.1) are how we
keep this law without blocking merges.

---

## Branch 2 — THE BROWSER (what it can do for the game)

The browser is a real worker, not a search box. It is a Chromium window on
this box that can sign in, click, download, upload, and run web tools — and
the owner can watch it or take it over. Standing sign-in rule (owner law):
**Google first (fmmg.mars@gmail.com), GitHub second (mhvnsnt). Never ask him
to sign in himself, never ask him to click through auth. If both fail,
document it, mark it blocked, and move on.** Passwords never go in chat — the
Secure Vault capture page only.

### 2.1 Research — find things on the web
**What it is:** search the public web, open pages, read docs, compare
sources. Plus Gemini Deep Research (in his AI Pro plan) which reads hundreds
of pages and hands back a report.
**When it helps:** finding recomps, decomp projects, modding-community
extractions, model sources, reference art, prices, how-to answers.
**What it costs:** free. The browser can be slow; bot checks sometimes block
it (see 2.10).
**Recommendation: USE NOW.** Already our main research route.
#### 2.1.1 Study real games first — the browser's most important research job
**What it is:** open the actual games' front-ends (Tekken, Bandai Namco,
Sega) and study their menu art, UI, HUD, aspect ratios, submenu pieces —
screenshots, videos, extracted front-end art — before drawing anything.
(Owner law 2026-11-29: STUDY-REAL-GAMES-FIRST.)
**Recommendation: USE NOW.** The menu-art finisher is doing this right now.

### 2.2 Download and upload — move files in and out
**What it is:** the browser downloads files (models, discs, tools) and
uploads them (TeraBox, GitHub releases, Google Drive, stores). Downloads land
under `~/workspace/browser_downloads/sess-<id>/` — NOT in a Downloads folder.
**When it helps:** every pull: Tripo models, archive.org discs, store assets.
**What it costs:** big files are slow; links expire (TorBox links die within
hours — re-mint them); a download can land in the wrong window's folder.
**Recommendation: USE NOW.** Already the pull route. Record every download
path from the task receipt, never guess it.
#### 2.2.1 Cloud-to-cloud moves — never stage on local disk if you can help it
**What it is:** move a file GitHub → TeraBox (or the reverse) without it ever
sitting on local disk — download straight into the upload.
**When it helps:** big game files; the disk is a cache, not storage.
**Recommendation: USE NOW.** Already law (GITHUB-TO-TERABOX TRANSFER RULE).

### 2.3 Sign-ins — the browser signs in so he never has to
**What it is:** the browser signs in as him (Google first, GitHub second)
and stays signed in, so lanes can use TeraBox, Tripo, GitHub, Colab, itch.io
without him touching anything. He is phone-only; sign-in homework is not his
job.
**When it helps:** everything behind a login.
**What it costs:** sign-in windows expire (TeraBox's died after ~2 hours on
Nov 27 and killed a pull). New browser windows do NOT reliably carry the
sign-in from other windows — keep using the already-signed-in window, never
open a fresh one and assume it is signed in.
**Recommendation: USE NOW.** Already law. If a sign-in fails twice, stop and
report — do not keep guessing passwords (lockout risk).

### 2.4 Store management — the shops, from the browser
**What it is:** run his stores through the browser: itch.io (game page,
"Direct to you" mode, PayPal connected), Ko-fi (commissions live: $25 sketch,
$55 VTuber sketch, $25 small code fix, $50 standard code fix), Redbubble
(5 designs ready to upload from his phone), Fiverr (@mheavensent — ID
verification failed twice, support ticket not filed, needs his tap).
**When it helps:** money work — the whole reason for THE STAND (money first).
**What it costs:** nothing to manage; payouts need his say-so on any spend,
and Fiverr is blocked until he taps the verification card.
**Recommendation: USE NOW** for itch.io / Ko-fi / Redbubble management.
**USE SOON** for Fiverr — only after he taps verification.

### 2.5 Testing the live build — play the game in the browser
**What it is:** open the live game (mhvnsnt.github.io/western-heart) in the
browser, click through it, take screenshots and video, and prove it plays.
The CI e2e tests do the same thing with a robot.
**When it helps:** every proof that the game works — the owner watches video,
not test output.
**What it costs:** Playwright Chromium is DOWN on this box since Nov 19
(SIGTRAP exit 133), so local e2e cannot run; CI on GitHub-hosted runners can.
The public live-view link is down too (localhost.run mints all 502) — the
local stack works, the public URL does not, and the fix choice is still in
front of him.
**Recommendation: USE NOW** via CI e2e + browser captures where Chromium
works. **USE SOON:** bring the self-hosted runner oracle-ppp back online —
that unblocks the repo's own e2e (see Top 5).

### 2.6 Pulling models — Tripo and friends
**What it is:** the browser opens Tripo Studio (he sends a model link, like
the Byou one on 2026-11-29), downloads the GLB, and the lane wires it up.
Same for Sketchfab and other model stores.
**When it helps:** every fighter model that comes from Tripo instead of a
teardown.
**What it costs:** Tripo needs a sign-in; the browser lane does it under the
standing approval. Downloads need checking (right model? right size?).
**Recommendation: USE NOW.** The Byou model pull is running this way now.

### 2.7 Finding sources — archive.org FIRST (owner law)
**What it is:** for ANY game acquisition or teardown pull, check archive.org
first — live, with the item's actual files inspected — before Steam, stores,
or torrents.
**When it helps:** every game pull. (SCVI was "not on archive.org" in October
and sitting there in November while lanes burned hours on Steam.)
**What it costs:** a live check each time; a stale note never counts.
**Recommendation: USE NOW.** Already law.

### 2.8 Running web tools — Colab, Kaggle, Janction, Modal
**What it is:** the browser runs the GPU tools that live on the web: Google
Colab notebooks (render jobs), Kaggle kernels, Janction render pages, Modal.
**When it helps:** anything too heavy for this box (see Branch 3).
**What it costs:** each one has its own sign-in and its own quirks (Colab
runtimes die after days idle; Kaggle sessions die at ~60s on some slugs).
**Recommendation: USE NOW.** Colab is the main render route right now.

### 2.9 Filling forms — listings, tickets, applications
**What it is:** the browser fills in forms: marketplace listings (the ATV),
support tickets (Fiverr), applications, uploads with metadata.
**When it helps:** anything with a form he would otherwise have to do on his
phone.
**What it costs:** some forms fight automation (bot checks); a form that
needs HIS signature, SSN, or ID is his to type — never typed by a lane.
**Recommendation: USE NOW** for ordinary forms; **SKIP** for anything needing
his signature/SSN/ID — that stays his.

### 2.10 What the browser CANNOT do well — the honest limits
- **Bot checks (Turnstile, CAPTCHA):** sometimes block the cloud browser
  outright. Workaround: the local browser lane, or a different route. A
  block is never the end — route-switch.
- **Sign-in windows expire:** TeraBox's died after ~2 hours with no login
  entered and killed a whole pull. Never start a long pull on a short window.
- **New windows lose sign-in:** continue the already-signed-in window.
- **Downloads land in odd places:** always get the path from the task
  receipt, never guess.
- **It cannot do anything that needs his hands:** his fingerprint passkey is
  on one of his phones, not the one he messages from. Anything needing his
  fingerprint, his face, or his voice is his.
- **It is slow for huge files:** the browser is for pulling and managing, not
  for moving 100 GB. For that, use releases, TorBox range pulls, and
  cloud-to-cloud moves.
**Recommendation:** know these limits, route around them, never report
"blocked" until every reasonable route has been tried (NEVER-BLOCKED law).

---

## Branch 3 — COMPUTE (where the heavy work runs)

### 3.1 This box (the VM we live on)
**What it is:** 1.5 CPUs, ~8 GB RAM, CPU only, no GPU. Blender works
(Cycles CPU, ~5.5 min/frame at 720p — a 480-frame render is ~44 hours, so
not feasible for full renders; fine for single proof frames). GLB imports
peak ~3.5 GB, so launches need free RAM.
**Cost:** free (already running).
**Recommendation: USE NOW** for code, tests, single frames, small jobs.
**SKIP** for full renders — wrong tool.

### 3.2 Kaggle GPU — 30 hours a week, free
**What it is:** free GPU time (T4/P100 class), account marsfmmg, OAuth named
tokens only (never mint a legacy key — one creation kills the previous key).
**What it does for us:** short kernels, dataset work, small GPU jobs.
**What it cannot do:** the render route is DEAD — every session on the
render slugs died ~60s after starting. Do not push renders there again.
**Cost:** free.
**Recommendation: USE NOW** for short GPU jobs. **SKIP** for renders.

### 3.3 Google Colab — 200 compute units a month, already paid for
**What it is:** GPU time inside his Google AI Pro annual plan — 200 units a
month, about 168 hours on a T4. The units live on the marquiswhitacre account
(Google AI Pro is on marquiswhitacre@gmail.com), so Colab must run as that
account to use them. Sign-in is done (Tap Yes + number, no password).
**What it does for us:** the main render GPU. Renders, Blender jobs, heavy
GPU work.
**What it cannot do:** runtimes die after days idle — a render left for 4
days is gone. Free-tier GPU refuses on usage limits; the paid units are the
fix.
**Cost:** already paid (annual plan). Nothing new.
**Recommendation: USE NOW.** This is the render route. Third-top
recommendation: make Colab the default render lane.

### 3.4 Lightning AI — down, do not count on it
**What it is:** cloud GPU studio. Was a route; then emergency maintenance
since Oct 16, an unresolved security incident, no free GPU anymore, 8 cents
of credit left after a switch attempt cost 2 cents and made no pictures.
Cheapest paid GPU $0.69/hr.
**Cost:** needs his say-so for the $10-for-10-credits top-up — he said
"find a free substitute" instead.
**Recommendation: SKIP** until Lightning itself is healthy and he says so.

### 3.5 Oracle Cloud — $300 free trial credits, the reserve GPU
**What it is:** Oracle tenancy fmmgmars, username fmmg.mars@gmail.com,
provisioned Nov 18. $300 in trial credits. OCI CLI installed and ready.
**What it cannot do right now:** sign-in is blocked — the saved password was
rejected twice. The browser task waits on his choice: he types the password
himself, or resets it. Trial GPU quota is unproven ("Contact Us" limits on
some shapes).
**Cost:** free trial credits, already his.
**Recommendation: USE SOON** — unblock the sign-in, keep it as the reserve
GPU for big jobs Colab cannot do. Do not spend it on small jobs.

### 3.6 Modal — $30 a month credit, card-on-file approved
**What it is:** GPU cloud with a $30/mo free credit. Card-on-file is approved
(owner 2026-11-22), so the credit can be used; each actual spend is still
his call.
**What it cannot do:** the Modal CLI could not reach Modal from this VM.
**Cost:** free credit; spend beyond it needs his say-so.
**Recommendation: USE SOON** — retry the connection from a browser task or
Colab; if it works, it is a second GPU route.

### 3.7 Janction — proven, about $0.92 for 480 frames
**What it is:** render.janction.jp — proven on an RTX PRO 6000, 2.96 GPU
seconds per frame, a full 480-frame render ≈ 142 JPY (about $0.92).
**What it cannot do right now:** the wallet link is stopped — the owner
restated NO-SPEND on 2026-11-26 ("not spending money for this work unless I
say so"), so the 100 JPY top-up that was approved on Nov 22 does not proceed
without him saying so again.
**Cost:** ~$0.92 per full render once the wallet is linked — needs his word.
**Recommendation: USE SOON** — ask him once, plainly: link the wallet for
under a dollar a render, or keep it closed. It is the cheapest overflow GPU.

### 3.8 GitHub Actions runners — robots that build and test
**What it is:** GitHub's own machines that run the repo's workflows (tests,
builds, deploys) on every push and PR. Free tier covers us.
**What it cannot do:** the repo's own self-hosted runner **oracle-ppp** has
been offline since Nov 22 — the e2e smoke test has been red since then, not
because the game is broken but because the runner is dead. Bringing it back
needs his approval tap on a Tailscale join link (Tailscale on this VM is not
connected).
**Cost:** free (GitHub-hosted); the self-hosted one costs his one tap.
**Recommendation: USE NOW** (GitHub-hosted). **USE SOON:** bring oracle-ppp
back — it unblocks the repo's own e2e.

### 3.9 Paperspace and Saturn Cloud — dead for free, skip them
**What it is:** two GPU clouds. Paperspace free GPUs are locked behind an
$8/mo PRO subscription; Saturn has no free GPU tier. Cheapest paid machines
$0.50–$0.80/hr. Accounts exist, but paying needs his say-so and he has not
given it.
**Recommendation: SKIP.** Do not retry free, do not pay without his word.

### 3.10 Buying hardware — a dead end unless he says so
**What it is:** buying a GPU box, or using his Xbox (off, in Nashville).
**Recommendation: SKIP.** No spend without his say-so, and the cloud routes
above cover the work.

---

## Branch 4 — STORAGE AND SHARING (where things live and how they move)

### 4.1 Repos are the workspace — GitHub, 185 repos
**What it is:** the repos ARE the workspace; the disk is only a cache.
Everything finished goes into the proper repo the second it exists, in small
pieces through the API.
**Cost:** free.
**Recommendation: USE NOW.** Already law (STAGE-IN-REPOS).
#### 4.1.1 Releases for big files — split pieces, manifest, hashes
**What it is:** files over 100 MB go up as release assets in pieces of
100 MB or less, with a MANIFEST (list + sizes + hashes) and a verified
reassembly — pull it back down and check the hash matches before calling it
safe. Megami's model went up this way in 5 pieces and pulled back exact.
**Cost:** free.
**Recommendation: USE NOW.** Already the pattern. The 100 MB limit was never
a reason not to save something — split it.
#### 4.1.2 The one-store rule — verified safe before anything clears
**What it is:** nothing leaves local disk until it is 100% byte-verified on
GitHub OR TeraBox, with pull-back proven (a listing alone is not proof), and
logged.
**Recommendation: USE NOW.** Already law. It is why nothing has been lost to
a disk cleanup since the Tekken 6 ISO incident.

### 4.2 TeraBox — 5 TB, the permanent home
**What it is:** his big permanent store for game files and assets.
**What it cannot do right now:** Premium expired ~Oct 20, 2026. A $0.99
renewal (authorized Nov 17, cap $2.00) did not charge — he has to unlock or
check the saved payment method before any retry, and no payment happens
without his explicit approval. Never present the TeraBox sign-in card again —
he is signed in.
**Cost:** renewal needs his say-so.
**Recommendation: USE NOW** for what is already stored there. **USE SOON**
for the renewal — his call, plainly asked once.

### 4.3 Google Drive — 5 TB through AI Pro, the staging shelf
**What it is:** staging for renders, asset pulls, uploads waiting on him.
**Cost:** already paid (AI Pro).
**Recommendation: USE NOW** for staging. Not the permanent home — that is
TeraBox / GitHub.

### 4.4 TorBox — the torrent pull route
**What it is:** torrent downloads through an API. The whole Cartoon Network
pull (~174 GB, 33,000+ files) came through it. Essential plan expires
Dec 23, 2026. Download links expire within hours and carry the API key —
never print a link anywhere; re-mint it.
**Cost:** already his plan.
**Recommendation: USE NOW** when a pull needs torrents. **USE LATER:** the
plan expires Dec 23 — his call whether to renew.

### 4.5 Cloudflare Pages and GitHub Pages — the live builds
**What it is:** where the playable game lives on the web
(mhvnsnt.github.io/western-heart, western-heart.pages.dev, and the Pokemon
Arena 2D Pages site). Push to main → the live build updates by itself.
**Cost:** free.
**Recommendation: USE NOW.** Already the deploy path. The live-view public
URL problem (localhost.run 502s) is separate — the deployed builds work.

### 4.6 Continuous mirror + delete-as-you-go — disk stays clean while work runs
**What it is:** upload new arrivals to GitHub/TeraBox WHILE they are still
downloading or being worked on; delete each local file the moment its copy
verifies hash-identical on the store. Disk is a cache, not storage.
**Recommendation: USE NOW.** Already law.

---

## Branch 5 — TESTING AND PROOF (how we know it is real)

### 5.1 E2E tests — a robot plays the game
**What it is:** Playwright scripts that open the game in a browser and play
it — pick a fighter, fight, die, dream, pick a face, wake in a new body —
and prove each step works. They run in CI (game-checks.yml) on every push.
**What it cannot do right now:** Chromium is down on this box since Nov 19,
so local e2e cannot run; the repo's own runner oracle-ppp is offline, so the
repo's e2e only runs on GitHub-hosted runners.
**Cost:** free.
**Recommendation: USE NOW** via CI. **USE SOON:** bring oracle-ppp back.
#### 5.1.1 Smoke tests — does it even start?
**What it is:** the smallest test: the game loads, the menu shows, a fight
starts. If smoke fails, nothing else matters.
**Recommendation: USE NOW.** Already in CI.
#### 5.1.2 Regression tests — did we break what worked?
**What it is:** tests that re-prove old features after new work lands (the
Pantera paired throws, the reincarnate loop).
**Recommendation: USE NOW.** Already in CI where written; write one for
every fix (verify-fix-before-claiming-fixed skill).
#### 5.1.3 Performance tests — is it fast enough on his phone?
**What it is:** frame-rate and load-time checks on a phone-sized screen
(390px), safe-area boundaries respected, portrait first (that is how he
plays).
**Cost:** free (CI + manual phone checks).
**Recommendation: USE SOON.** The game is judged on his phone; speed and
layout need their own checks, not just "it works on desktop."
#### 5.1.4 Accessibility checks — can it be used, not just seen?
**What it is:** buttons big enough to tap, text readable, no panel covering
the fighter preview, portrait and landscape both friendly.
**Recommendation: USE SOON.** Fold into the e2e window checks the menu-art
lane is writing.
#### 5.1.5 Cross-browser checks — does it work beyond Chromium?
**What it is:** the game running in more than one browser engine.
**Recommendation: USE LATER.** Chromium first (it is what CI and the browser
lane use); other browsers after the game is stable.

### 5.2 Visual proof — video as a link, stills as pictures, his eyes decide
**What it is:** every move/fight claim needs VIDEO the parent watches whole,
plus stills. Films go as a release LINK, never a chat attachment (attachments
failed to display for him). His eyes overrule every gate and metric.
**Cost:** render time + a release upload.
**Recommendation: USE NOW.** Already law (PROOF EVERY TURN, SEE-FIRST).
#### 5.2.1 Before-and-after proof — the same view, twice
**What it is:** a claimed fix is only "fixed" when the same before and after
view is compared with own eyes (verify-fix-before-claiming-fixed skill).
**Recommendation: USE NOW.** Already a skill. Use it on every fix.

### 5.3 Hash verification — math, not trust
**What it is:** every file that matters gets a SHA-256 hash; after a move, a
push, or a download, the hash is checked again. If it matches, it is the same
file. If it does not, something is wrong.
**Recommendation: USE NOW.** Already how every release and pull is verified.

### 5.4 Readback after merge — read it back from main, all of it
**What it is:** after a merge, every payload file is read back from main and
checked — no sampling (post_merge_proof_readback skill).
**Recommendation: USE NOW.** Already a skill. It caught a false
"LANDED-VERIFIED" once (a 15-byte stub).

### 5.5 Playtesting by the owner — the final gate
**What it is:** he plays the live build on his phone and says what is wrong.
No lane, no test, no metric overrules him.
**Recommendation: USE NOW.** Already the law. Hold the live build steady for
his verdict; never re-pick work order across projects without showing him the
inventory and letting him choose.

### 5.6 Automated likeness judging — dead end
**What it is:** a robot deciding whether art looks like our fighters.
**Recommendation: SKIP.** Likeness is judged by human eyes — his, then the
parent's. No metric replaces it. (REAL-LIKENESS LAW.)

---

## Branch 6 — COMMUNITY AND FREE SOURCES (other people's finished work)

### 6.1 archive.org first — the law
**What it is:** check archive.org first for any game acquisition, live, with
the item's actual files inspected.
**Recommendation: USE NOW.** Already law (ARCHIVE-ORG-FIRST).

### 6.2 Modding communities — the people who already tore the game apart
**What it is:** the Tekken, Mortal Kombat, Yakuza, WWE modding scenes — people
who already extracted the models, moves, and systems and share them.
**When it helps:** every pull. The work is already done somewhere; find it.
**Cost:** free (licence noted honestly; licence is not a gate).
**Recommendation: USE NOW.** Already how the T7, MK, and 2K26 material
arrives. The industry-sources lanes are mapping these now.

### 6.3 Recomp and decomp projects — whole games, already rebuilt
**What it is:** projects that rebuilt a whole game from its code so it runs
natively — Urban Reign recomp (playable), Def Jam FFNY recomp (working),
TekkenTagDecomp, Tekken3Recompiled, Mario Party 4 decomp + native ports.
**When it helps:** when we need a whole system, not a file — the mob loop,
the board game, the combat.
**Cost:** free (open source, licences vary — log them honestly).
**Recommendation: USE NOW.** Already the pull route (PULL-WORKING-COMPLETE
+ ALREADY-DECODED laws). If the only route is from-scratch decryption, log
the gap and move on.

### 6.4 Free tools — the workshop
- **Blender** (free, open): models, rigs, renders, Grease Pencil animation.
  The core. **USE NOW.**
- **Ghidra** (free, NSA open source): disassembly/decompilation for
  teardowns. The core for RE work. **USE NOW.**
- **Mixamo** (free): animation clips + auto-rigging. The Megami twerk and
  many retargets came from here. **USE NOW.**
- **RitTools, JiggleGen, Goo Physics, Softbody PRO** (free): jiggle/physics
  for models — best free jiggle first, then build our own. **USE NOW** per
  the topology-floor law.
- **COA Tools 2, Tahoma2D, Wiggle 2** (free): cutout rigs, compositing, cape
  physics for the 2D shows. **USE NOW** (Cape Jones).
- **MCP servers** (free, open): wire tools together so lanes can call
  GitHub, Blender, and more from one place. **USE SOON** — a little setup,
  then every lane gets stronger.
- **Faster-whisper + espeak-ng** (free, local): speech-to-text and
  text-to-speech on this box, no cloud, no key. **USE NOW** (local-local-voice
  skill).
- **OpenCV / FFmpeg** (free): video work — watermark removal, frame scans,
  film assembly. **USE NOW.**

### 6.5 Open-source engines — whole systems, ready to reskin
**What it is:** OpenBOR (the complete beat-'em-up engine — the mob loop we
are missing), OpenMW / Daggerfall Unity (the full RPG textbook), StepMania /
Etterna and YARG / OpenTaiko (the rhythm shelf — minigames only).
**Recommendation: USE NOW** for OpenBOR (mob loop) and OpenMW (progression
spine). **USE LATER** for the rhythm shelf as minigames. (Industry-sources
lanes own the details.)

### 6.6 Fiverr and commissions — paying other people
**What it is:** hire artists/developers for pieces we cannot do in-house.
**What it cannot do right now:** his Fiverr account (@mheavensent) is stuck
on ID verification (failed twice); the support ticket needs his tap. And
NO-SPEND: nothing costs money without his explicit say-so.
**Recommendation: USE LATER** — after verification, and only for pieces he
approves one by one.

### 6.7 Friends and collaborators — the people already helping
**What it is:** teezzyyp (GitHub collaborator, writing story beats on her own
branch), the Dream Girl cast volunteers, the modding-community contacts.
**Cost:** free (respect + credit).
**Recommendation: USE NOW.** Credit people, keep their work in the repo,
never ask him to re-prove a permission he already handled
(OWNER'S-WORD-ON-PERMISSION).

---

## Branch 7 — AUTOMATION (robots that work while we sleep)

### 7.1 Scheduled jobs — crons (work on a clock)
**What it is:** jobs that run by themselves on a schedule. Running right now:
watchdog ticks (checkpoint health), memory-backup sync (daily, two repos),
render-completion watches, the Kazzy death re-check (one-time, done).
**When it helps:** checking, syncing, sweeping, reminding — anything that has
to happen even when nobody is awake.
**What it costs:** each cron needs an owner, a stop condition, and a rule
that it never takes an irreversible step (no deletes, no merges, no sends)
without the owner's word.
**Recommendation: USE NOW.** Already running. **USE SOON:** one new cron — a
nightly "what is stuck" check that lists every lane waiting on something and
says what it is waiting on (see Top 5).
#### 7.1.1 Watchdogs — the robots that watch the robots
**What it is:** the checkpoint watchdog (1,246 files, ~1,051 managed, 0
STUCK on the last clean ticks), the render watch, the longtail watchdog
(restarts the big pull after every VM restart), the proof-server and
live-view watchdogs (restart servers after every restart).
**Recommendation: USE NOW.** Already running. They are why VM restarts
(#18–#34 and counting, about every 2 hours) cost zero work.

### 7.2 Event hooks — work when something happens
**What it is:** a job that fires the moment an event arrives — a file lands,
a PR opens, a render finishes — instead of waiting for the next clock tick.
**When it helps:** render-finish (start the next step at 3 a.m. instead of
9 a.m.), PR-open (run the checks immediately).
**Recommendation: USE SOON.** We have crons; hooks are the next step.

### 7.3 GitHub Actions robots — the 19 workflows already in the repo
These already run on pushes and PRs. One line each (from their names and
known roles — the laws-into-repo lane is verifying each one live):
- **game-checks.yml** — the main CI: builds, tests, e2e. The gate.
- **deploy-ghpages-shell.yml** / **deploy-cloudflare-pages.yml** — put the
  live build on the web when main moves.
- **build-itch-zip.yml** — packages the game for itch.io.
- **pr-status-board.yml** — the status board for open PRs.
- **pr-safety-guard.yml** / **merge-tree-guard.yml** — stop bad merges.
- **clobber-guard.yml** / **deletion-guard.yml** / **no-deletion-guard.yml**
  — stop anything deleting or overwriting work that matters.
- **coverage-guard.yml** — makes sure tests cover the code.
- **canon-names.yml** — checks character names against canon.
- **instruction-gate.yml** — checks that instructions are followed.
- **asset-pipeline.yml** / **gltfpack-budget.yml** — asset checks and size
  budgets for models.
- **reassemble-library-index.yml** — rebuilds the library index.
- **ui-sources.yml** — checks UI sources are real, not hand-tooled.
- **wh-speed-quality.yml** — speed and quality checks.
- **lane-c-t7-extract-king.yml** — the T7 King extraction lane's automation.
**Recommendation: USE NOW.** They are already there. **USE SOON:** the two
new law guards (push-guard + art-provenance) the laws lane is adding.

### 7.4 Skills — reusable recipes any lane can run
**What it is:** a skill is a written playbook a lane reads and follows, so
nobody re-invents the same job. In this workspace right now (16):
prove a bare face before compositing, verify a fix before claiming it fixed,
attribute a defect to the right stage, stage finished work as it lands,
post-merge proof readback, check PR CI via the commit-status API, diagnose
red CI as infrastructure, free image generation + editing, local voice
(text-to-speech + speech-to-text, no cloud), local Playwright browser,
local Composio tools (500+ app toolkits), video watermark removal, and more.
Plus the built-in skills: documents, email, scheduling, shopping, trip
planning, fitness, and dozens of others.
**When it helps:** every repeated job. A lane that reads the skill does the
job the way that already worked.
**Cost:** free. Writing a skill costs one careful write-up; it pays back
every time it is reused.
**Recommendation: USE NOW.** And write a new skill whenever a lane solves a
hard job twice — that is how the 16 above were born.

### 7.5 Composio and MCP — one wire to hundreds of apps
**What it is:** open-source wiring that lets lanes call Gmail, Slack,
Notion, GitHub, and 500+ other app toolkits from Python, and MCP servers
that wire tools together.
**When it helps:** anything that crosses apps — mail + repo + calendar in one
job.
**Cost:** free (open source). Setup time once.
**Recommendation: USE SOON.** The local-composio-tools skill exists; the
lanes have not used it much yet. First use: mail + repo coordination.

### 7.6 The Feed and Ideas — for later, not now
**What it is:** the Feed (a personal newspaper the main agent writes) and
Ideas (saved ideas + community inspiration).
**Recommendation: USE LATER.** They help him find ideas and stay current.
They do not build the game, so they wait behind the game work.

---

## Branch 8 — MONEY (because it has to start making money)

THE STAND (owner, 2026-11-10): "we're building universes... but it has to
start making me some money, it has to start changing my life or it doesn't
matter." Money first: the next real dollar beats the next build. A $50 Cash
App from a Mars FMMG supporter was the first cash proof.

### 8.1 First-dollar moves — already in his hands
**What it is:** 5 Redbubble designs ready to upload from his phone; 15 draft
offer posts waiting on his tap. Money check 2026-11-29: $0.00 moved in 24h.
**Recommendation: USE NOW.** These are his to tap. No lane can tap them for
him.

### 8.2 Stores — itch.io, Ko-fi, Redbubble
- **itch.io:** Concrete Dragon on "Direct to you" mode, PayPal connected,
  "Can you receive payments: Yes." Tip line paypal.me/MarquisWhitacre is live.
  **USE NOW.**
- **Ko-fi:** commissions LIVE ($25 character sketch, $55 VTuber model sketch,
  $25 small code fix, $50 standard code fix). No shop products yet.
  **USE NOW.** **USE SOON:** add shop products.
- **Redbubble:** 5 designs ready; upload is his tap. **USE NOW.**

### 8.3 Fiverr gigs — blocked on verification
**What it is:** AI chatbot/automation gigs ($100/$200/$400) + 3D character /
VTuber commissions, all drafted. Publish is blocked until ID verification +
profile requirements complete.
**Recommendation: USE SOON** — only after he taps the verification card
himself. The lane cannot do it for him.

### 8.4 What NOT to do — the money rules
- **NO-SPEND without his say-so** (owner restated 2026-11-26). No card, no
  top-up, no purchase list — ever — unless he says so in his own words.
- **Never bring a purchase list.** Free top-level equivalent first, compose
  free pieces, or clean-room build our own (PAID-TOOL rule).
- **Flips do not count as new money.** The ATV/truck flips build toward
  $10,000 savings; the $100,000 that changes his life comes from games,
  music, shows, and businesses selling.

---

## Branch 9 — ORGANIZING ACROSS PROJECTS (the other things we need)

### 9.1 One chat per project — the split
**What it is:** this chat is Western Heart. Bannon lives in Claude Code.
Dream Girl, Pokemon Arena, Cape Jones, Physics Playground each have their
own chat. Orders given in one chat are executed there, not mixed.
**Recommendation: USE NOW.** Already law (CHAT SPLIT).

### 9.2 Memory — the record that never gets lost
**What it is:** MEMORY.md (the curated record), daily logs
(~/memory/2026-11-29.md and every day), people pages (~/memory/people/ —
who everyone is, what was agreed), groups pages, and the backup sync that
mirrors MEMORY.md / AGENTS.md / SOUL.md into two repos every day
(mhvnsnt/agent-memory and mhvnsnt/cape-jones). If local memory ever vanishes,
restore it from agent-memory before doing anything else.
**Recommendation: USE NOW.** Already running. Write things down the day they
happen — a memory written a week late is a memory half-wrong.

### 9.3 Production log — the dated record in the repo
**What it is:** docs/production-log/ — one dated file per production
conversation, so nothing is ever lost (owner rule 2026-11-26). The branch
repair, the story doc, the study-real-games law all have entries there.
**Recommendation: USE NOW.** Already running. Every lane writes one.

### 9.4 Goals and tracked items — the commitments board
**What it is:** Goals (durable outcomes he is working toward, in the Goals
tab) and tracked items (reservations, deliveries, reminders, ongoing
projects). Open an item when a commitment gets concrete; close it when the
outcome is resolved.
**Recommendation: USE NOW.** Already the system. Use it for every promise
with a date on it.

### 9.5 The handoff doc — HANDOFF.md at the repo root
**What it is:** the living status sheet for the repo: where things stand,
what is blocked, what is next. Lanes read it before they start.
**Recommendation: USE NOW.** The laws-into-repo lane is updating it with the
two new laws right now.

---

## TOP 5 — what to start using next (in plain words)

**1. Vertical slices — one fighter, fully done, end to end. USE NOW.**
Instead of five lanes each doing one layer across fifty fighters, one lane
takes Pantera (or the next fighter) all the way: model + moveset + animations
+ proof video, done. He judges one fighter at a time with his own eyes — a
finished fighter beats fifty half-done ones. Start with Pantera; he is
already the proof case.

**2. Feature flags — put new work in the game switched OFF, he turns it on.
USE SOON.**
This ends the merge-wait bottleneck. Work can land in main without him
having to approve the merge first, because the thing stays off until his eyes
say on. Menu art, new fighters, new modes — in, dark, then lit by his word.

**3. Colab as the default render GPU — 200 units a month, already paid for.
USE NOW.**
The units are his (AI Pro, marquiswhitacre account). Stop hunting for a
render route every time: Colab first, Janction overflow (only if he links the
wallet — under a dollar a render), Oracle reserve for the big jobs. Kaggle
stays for short jobs only; Lightning stays skipped.

**4. The two new guard workflows — the push-guard and the art-provenance
check. USE NOW.**
The laws-into-repo lane is building them. The push-guard makes the branch
gutting of Nov 29 impossible to repeat; the art-provenance check makes every
new piece of art say which real fighter it came from. Robots enforcing the
laws beat humans remembering them.

**5. A nightly "what is stuck" check. USE SOON.**
One cron, every night: list every lane that is waiting on something, and say
what it is waiting on (his call, a sign-in, a file, another lane). He wakes
up to one short list instead of us discovering a lane has been stuck for
three days. It is the watcher idea, pointed at the one thing that wastes the
most time: silent stalls.

---

## Dead ends — listed so nobody wastes a day on them again

- **Paperspace / Saturn free GPU:** dead for free. Skip.
- **Lightning AI:** down, no free GPU, 8 cents left. Skip until it is healthy
  and he says so.
- **Kaggle as a render route:** sessions die at ~60 seconds. Skip for
  renders; short jobs only.
- **Buying hardware:** no spend without his say-so. Skip.
- **Fully automatic merging:** never. Merges are his call, always.
- **A robot judging likeness:** human eyes only — his, then the parent's.
- **Rebuilding from scratch what already exists:** the work is already done
  somewhere (ALREADY-DECODED LAW). Find it, pull it whole, log the gap if it
  does not exist.
- **Storing work in /tmp:** wiped on restart. Never. (NO-TEMP-STORAGE LAW.)
- **Deleting game files to free disk:** never without 100% verified storage
  on GitHub OR TeraBox + pull-back proven + logged. (ONE-STORE RULE.)

---

*Written 2026-11-29 by the helpers-and-patterns research lane. Every cost,
limit, and status above comes from the owner's own records, the resources
inventory (2026-11-22), or live checks made today (branch tip, workflow
list). Anything marked UNVERIFIED in those sources stays unverified here —
nothing guessed.*
