# 2026-11-29 — Main-menu art drafts authorized (owner, ~10:27 CST)

Real's words, in his order: he has to see work before it's confirmed
and into the game, and he's more focused on getting all the models and
movesets and animations working in this game before the menu art — but
"you can start getting some drafts of the menu art up and I can confirm
whether or not you know you put it in the repo as like a usable option
and shit."

What that means, exactly:
- Models / movesets / animations come FIRST in the game. This lane does
  none of that — it is a separate lane, and this lane does not touch it.
- Menu art is DRAFTS ONLY. The drafts go into the repo (branch
  godwithin/wiring-20261126, draft PR #1861) as a usable option he can
  look at and confirm — per piece, from the CI screenshots. Nothing
  here is the forced default and nothing merges on our say-so.
- His standing rules still bind: every screen labels its mode up front;
  real UI/menu art first, never text dumps; he co-writes all screen
  words, so any copy in the drafts is DRAFT for his edit, never final;
  proof every turn — his eyes overrule every gate.

What the drafts cover (branch only, unmerged):
1. Main-menu hero / brand area art — new key art (generated, because
   the repo's title-bg.png is a flame texture with no subject).
2. Per-mode card art for all 25 submenu cards — the game's own stage
   thumbs and character portraits where they fit; generated key art
   where no repo art exists (treasure vault, training dojo, Gungaku
   lab, gallery wall, jukebox lights, options shrine).
3. Menu window art — OPTIONS + RECORDS dialogs and the HOW TO PLAY
   panel get art headers instead of bare sheets.
4. Loading screen art — the hero key art as the backdrop of both
   loading overlays (boot + fight-loading).

Art verdicts from the lane's own-eyes review (rejected thumbs stay
rejected — they read as broken/empty, not as art): plains-of-chi-u
(black void), nm-arena-cage (fence close-up), t3-a / t3-k (broken
texture-tile walls), nm-backstage-locker-room (blown-out beige),
nm-backstage-boiler-room (beige boxes), tong-nou (black void),
tree-of-life (placeholder). The nm wrestling-ring thumbs are
near-identical (same render, rope-color variants) — at most 2 per
submenu. Sunra (Qombat's realm) is the weakest art that ships: a dark
geometric render, kept only because it is the only Qombat art in the
repo — flagged for him to judge.

Proof route: new test/e2e/menu-art.e2e.mjs + menu-art-e2e CI job —
every submenu shot open, every card thumb asserted actually loaded
(a 404 hides via onerror, so the load check is the gate, not the shot
alone). Chromium is down on this box, so there is no local capture;
the CI shots are the proof, reviewed own-eyes before anything is
reported.
