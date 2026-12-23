# Western Heart — the monk, Zui's friend — search record (owner Dec 22, 2026 20:41 CST)

## Owner words (recorded verbatim intent, Dec 22 20:41 CST)

Another character: a monk — NOT the drunken master monk (not Zui). Canon friend
of ZUI from when both were monks. Owner thinks he sent models. Did we
wire / name / rig / character-select him? Owner forgot the name.

## Answer, plain

**No. He is not named, not wired, not rigged, and not on character select
anywhere we hold. No model for him is held in the repo, in memory, or in the
uploads folder. His name is not recorded in any file searched — do not invent
one.**

ZUI himself is the only monk in the game: id `zui`, title "Drunken Master",
selectable in the 84, Attire 1 = owner Tripo "ZUI (Drunken Monk).glb"
(`roster/zui/attires/attire1/model.glb`, rigged build `model-rigged.glb`),
Attire 2 = rework v2, plus Steve Fox base reskins. That is the drunken master
monk the owner explicitly said this other character is NOT.

## Exact search evidence (main `7045bd25`, PR #1996, Dec 22)

- **Repo tree:** `git ls-tree -r HEAD` filename search for monk/shaolin/temple:
  no monk character/model/moveset file. Only hits are
  `docs/research/MK-SHAOLIN-MONKS-2026-10-23.md` (Mortal Kombat adventure-mode
  research, no WH character), a temple-courtyard worldgen ruleset, and AKI
  "monkey flip/toss" wrestling clips. No `roster/<monk>/` directory among the
  ~90 roster dirs; no monk moveset in `game/assets/movesets/`; no monk model
  in `game/assets/models/`.
- **Canon:** `CANON.md` character headings (Pantera … ZUI … Kevin … Sun Ra …)
  contain no second monk. Zui's section (`CANON.md:295-321`) and
  `roster/zui/CANON.md` name his connections exactly: Waterfall, Pantera,
  Kinpo, Thor, Burger, Michiko, and **"The Central Mountain monks: disowned
  him. He toasts them anyway."** — the monastery monks are an unnamed group,
  never one named friend. Saku Ra "remembers everyone's name — all 23
  fighters, plus the Trader, plus the monks who disowned Zui" (`CANON.md:283`).
  Kevin/Baek is Zui's teacher who "tried to sober him up eleven times"
  (`CANON.md:991`) — a taekwondo master, not a fellow monk.
- **Every roster canon file:** `git grep -i monk HEAD -- 'roster/*/CANON.md'
  'roster/bonus/*.md'` — hits only in `roster/zui/CANON.md`,
  `roster/saku-ra/CANON.md` (the disowning monks), and
  `roster/bonus/BONUS-CHARACTERS.md` (Zui's own entry + Thor drinking with
  "the monk who left the monastery" = Zui). No other character is a monk.
- **Roster / character select:** `game/js/roster-full.js` = 85 entries =
  84 selectable + Madelyn test rig. Full id/title list read: no monk-titled
  or monk-styled fighter besides ZUI "Drunken Master". Closest titles are
  KEVIN "The Master Soul" and MASTER SENSEI (Brutal Fist wrestler) — neither
  is canon as Zui's monk friend.
- **AGENT_COMMS.md:** zero hits for monk or zui.
- **Git history:** `git log --all --grep=monk -i` = only the MK Shaolin Monks
  research doc commits. `--grep=zui` = Zui's own attire/rig/moveset lanes.
- **GitHub issues:** search `repo:mhvnsnt/western-heart monk` = 0 results.
  (Code search returned incomplete/0 on this large repo; the local HEAD grep
  above is the authoritative read.)
- **Memory (`~/memory/`, `~/MEMORY.md`):** grep monk/zui = no Western Heart
  monk friend. Only hits: a Quaternius "Monk" in a Dec 15 physics-playground
  render list (XXXSL/show material, not WH) and Tekken 8 monk robe/staff/hat
  customization items. Memory search for "Western Heart monk Zui friend"
  returned no such character.
- **Uploads (`~/workspace/user/files/`, 252 files):** 142 wav (announcer),
  100 png, 7 jpg, 2 mp4, 1 webp — **zero model files** (no glb/gltf/fbx/
  blend/obj/zip). Newest images eye-checked: Dec 22 Steam sign-in screenshots,
  not a monk. No monk model was sent through this folder.
- **Tripo registry:** `roster/TRIPO-REGISTRY.md` monk hits are all Zui's own
  Drunken Monk Tripo. No unassigned monk model entry. Owner model queue
  (Oct 22) lists Dio/Panda/Kuma/Jin-EM/Bruno/Scimitar/Negativo/Yukihyo/
  Chordz/Ogre/Law/Gon — no monk.

## What the owner sent / what is missing

- Sent and held: Zui's own monk models (Drunken Monk Tripo A1 + rework v2) —
  wired, rigged, selectable. Those are Zui, not the friend.
- **Missing, exact:** (1) the friend's name — not in any file; owner to name
  him or confirm a name from his own records, never invented here;
  (2) his model file(s) — none held in repo/uploads/memory; if he sent Tripo
  links/models in a chat, they never landed in the repo (same failure class
  as the Oct 22 "in the repo but not wired" audit, except here not even in
  the repo); (3) his fighting base/moveset assignment.
- Canon addition recorded from owner Dec 22 20:41 CST: he exists in canon as
  Zui's friend from when both were monks (Central Mountain monastery period,
  before Zui left/disowned). Name/models/base owed by owner; on receipt he
  gets rigged/wired/character-select/moveset to Pantera standard with named
  video/panel proof, per owner order. Roster denominator becomes 85
  selectable only when he actually lands — not claimed now.

## Board update (seven items, denominators unchanged)

1. Announcer 100% (ear verdict pending) · 2. Smooth match approved direction,
device playtest owed · 3. Tekken 7 graph bases 50/50, wired distinct WH
36/50, unwired-15 assignment owner-owed · 4. Wrestling 8/8 = 100%, device
playtest owed · 5. Arena 49/49 real-asset · 6. Menus 6/6 = 100% ·
7. Roster 84/84 selectable = 100%, dynamic clean 19/83 = 22.9% (Madelyn test
rig out of denominator). **Monk (Zui's friend): 0/1 — not named, no model
held, not selectable; owner name + models owed, then rig/wire/select/moveset
to Pantera standard.** No percentage moves on this search; nothing invented,
0 deletions.

## Addendum — owner image + Hunk/Zooey variant search (Dec 22 21:05-21:06 CST)

Owner: "none of monk data/info made it into repo" and sent the monk's image:
`7108_0_8kkd.png` (JPEG data, 988x1133, 43,355 B,
sha256 `7e641be2bd3c84de4b322ec3302f0694d26a268a33da37f6b0d005f3eba529e0`),
eye-checked: bald, bearded, heavyset man in T-pose, third eye on forehead,
white patterned sash over one shoulder, bare belly, royal-blue pants with
white dragon/cloud pattern, black-and-white arm wraps and leg wraps, flat
shoes, dark studio background with viewer UI dots at left edge (Tripo-style
model viewer screenshot). This is a model screenshot — a model existed in a
viewer — but **the model file itself is still not held**: no glb/gltf/fbx/
blend for him in repo, uploads, or memory (exact state above). Look match
against repo: no roster canon describes third eye / dragon pants / heavyset
bearded monk (`git grep -i 'third eye|sash|dragon pants|heavyset'` over
CANON.md + roster/*/CANON.md + TRIPO-REGISTRY = only Zui's own purple sash
line). He does not match any named roster character by look on file evidence;
name still NOT invented, pending owner.

Variant search ordered by owner (development/production conversations,
"Zooey friend" / "Hunk" / "Zooey's friend", also Zui):
- **"Hunk" (word-boundary): 0 hits** — repo canon/comms/roster canon/bios/
  dev-conversations/handoffs, git log, GitHub issues, memory grep + memory
  search, uploads. (Substring hits are all "chunk".) If Hunk was his name in
  a chat, it never landed in any searched record.
- **"Zooey": only the known STT error for ZUI** — `CANON.md:1062`,
  `roster/zui/CANON.md:9` ("there is no character named Zooey"),
  `roster/pantera/CANON.md:7` (caption gag), `docs/canon-archive/*`,
  `roster/TRIPO-REGISTRY.md:26,118`. No "Zooey's friend" anywhere.
- Dev-conversation docs held in repo: `docs/dev-conversations/` (3 files) +
  `docs/bios/BIOS-HARVEST-2026-10-19.md` — no monk friend, no Hunk.

Canon note locked from owner Dec 22: the monk is Zui's friend from when both
were monks; unnamed in all held records pending owner naming; owner image
above is his reference look. Owed: name (confirm Hunk or other), model
file/Tripo link, fighting base. Then rig/wire/character-select/moveset to
Pantera standard with named proof. Board monk stays 0/1 until landed.
