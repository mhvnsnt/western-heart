# RIN — Cutscene Interactions vs Each Soul (Tekken 8 structure)

Data: `game/data/rin-cutscenes.json`. Structure per chapter, Tekken 8 story
progression: face-assembly (eyes/nose/mouth, Tree of Life) → arrival wide →
pre-fight character interaction (dialogue, camera push-ins, unique intro
pairing) → camera transition into fight start (no load cut: cutscene camera
settles into fight camera, announcer call) → round arena evolution →
post-fight interaction → Nameplate/Magatama claim → deadpan text card.
Loss = death/reincarnation cutscene, retry as rebirth.

## Dialogue / interactions

**Prologue — 49 Days.** White snake, Yashiro shrine, borrowed soul.
RIN: "Forty-nine days. Then I am nobody's." / OLD MAN: "Then spend them
becoming somebody." First death at Tong-Nou. Card: *Death is a door.*

**1 BYOU / Zui — liminal chamber.** ZUI (toasting): "You look like the
hangover of a god." RIN (mouth opens, ooze seeps): "You are the sickness I
lived. Drink with me or move." Zui laughs, stance sways wrong. Post: Zui
pours one out for the Nameplate. Card: *Sickness, remembered.*

**2 TOU / Pantera — liminal chamber.** Silence. Pantera circles, tail
separate animal. RIN: "Battle itself. You never needed a reason." PANTERA:
(first words) "You were the reason." Post: bow neither expected. *Battle, remembered.*

**3 SHA / Saku Ra + Kinpo + Awa Pop — liminal chamber.** SAKU RA: "You
split us into sisters." KINPO: "We made it work." AWA POP: "Mostly!"
RIN: "Sand remembers every shape." Three bouts, sisters tag in grief.
Post: they hold hands, grain shifts. *Sand, remembered.*

**4 KAI / King Tyrant + Star — underwater Atlantis.** KING TYRANT (to
invisible crowd, underwater): "The sea performs!" STAR (current, quiet):
"He announces. I arrive." RIN: "Tide and current. One sea, twice."
Post: water stills. *The sea, remembered.* Water Magatama.

**5 JIN / Phantom — Amazon jungle.** PHANTOM (laughter in rain): "Blade
asks: who holds whom?" RIN: "Neither. That's the cut." Sword vs grin.
Post: Phantom sheathes, bows like a ritual. *The blade, remembered.*

**6 RETSU / Skull — pirate ship, evolving.** SKULL (counting): "I remember
every number. Yours is unwritten." RIN: "Violence keeps books. Close
mine." R1 day → R2 storm → R3 kraken, ship going down as they fight.
Post: Skull counts the kraken. *Violence, remembered.* Metal Magatama.

**7 ZEN / Zen — jellybean Hell × Aqualife.** ZEN (barely moves): "Stillness
does not compete." RIN (head tilt, long pause): "Then don't. Be." Fight is
Rin attacking stillness itself; jellybean hell-sea drifts. Post: Zen nods
once. *Stillness, remembered.*

**8 GYOU / Gyou — inferno hellscape.** GYOU (everywhere, motion blur):
"Can't stop won't stop—" RIN: "Motion itself. I am the pause." Post:
Gyou orbits him, slower. *Motion, remembered.*

**9 RIN / Demonio — Octagonal Shrine.** DEMONIO bows, apologizing for a
sin he can't name. RIN: "Stop bowing. You carried me." DEMONIO: "The code
says—" RIN: "I wrote the code. Stand up." Soul vs vessel. Post: Demonio
stands straight first time. *The vessel, thanked.* Earth Magatama.

**10 ASSEMBLED SOUL — The Shrine.** It speaks in all nine voices, grins
Rin's grin. RIN: "It is me, assembled." Absorption, not destruction.
Ending choice owner-owed. Card: *You are whole. Rest now.* (CANON)

## Camera / transition spec
- Intro pairing unique per opponent (Tekken pre-fight interaction), then
  whip/push transition to fight camera on announcer call; no black cut.
- Face-assembly cutscene reuses EM D_FACE art already in modes.js.
- Round transitions: arena state change on camera orbit (ship storm/kraken
  reveal R3), Tekken stage-transition style.
- Ooze/aura/idle (mouth, head tilt) run in cutscenes, same rig.

Honest: script/spec/data only; cutscene production + voice not built here.

— Muse Cape

## Intertwine beats (owner 2026-12-23)
Each soul story = Rin reborn as them. Realization scene per soul: vessel
stops mid-fight/cutscene — "You lived as me." Rin: "I lived as everyone.
That's the wound." Shared scenes replay from other camera; memory
fragments cross-unlock between Rin chapter and each soul chapter.
