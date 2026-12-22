/* Western Heart — Tekken 7 screen/menu flow census (Lane B, 2026-12-21).
   Pure data, no DOM. Every screen sourced in
   docs/LANE-B-TEKKEN-MENU-FLOW-20261221.md. WH extras stay (additive). */
export const FLOW_SCREENS = [
  { id:'title', t7:'Title / Press Start', wh:'screen-title (new)', group:'boot' },
  { id:'main-menu', t7:'Main Menu', wh:'screen-menu', group:'boot' },
  { id:'story', t7:'Story: The Mishima Saga + Character Episodes', wh:'STORY submenu', group:'modes' },
  { id:'offline', t7:'Offline: Arcade / Treasure / VS / Practice', wh:'ARCADE+VERSUS+TRAINING submenus', group:'modes' },
  { id:'arcade', t7:'Arcade Battle', wh:'mode-arcade', group:'modes' },
  { id:'treasure', t7:'Treasure Battle', wh:'mode-treasure', group:'modes' },
  { id:'vs-battle', t7:'VS Battle', wh:'mode-versus + screen-vssetup', group:'modes' },
  { id:'practice', t7:'Practice', wh:'mode-training + practice settings (new)', group:'modes' },
  { id:'online', t7:'Online', wh:'screen-online', group:'online' },
  { id:'ranked', t7:'Ranked Match (Warm-Up / Match List)', wh:'online ranked submenu (new)', group:'online' },
  { id:'player-match', t7:'Player Match (Quick / Search / Create Session)', wh:'online player submenu (new)', group:'online' },
  { id:'tournament', t7:'Tournament (Quick / Search / Create)', wh:'online tournament submenu (new)', group:'online' },
  { id:'customization', t7:'Customization (character + player)', wh:'customization hub (new)', group:'meta' },
  { id:'gallery', t7:'Gallery', wh:'mode-gallery', group:'meta' },
  { id:'jukebox', t7:'Jukebox', wh:'mode-jukebox', group:'meta' },
  { id:'replays-tips', t7:'My Replays & Tips', wh:'replays & tips (new)', group:'meta' },
  { id:'options', t7:'Options (Game / Display / Sound / Controller)', wh:'mode-options + howto', group:'meta' },
  { id:'character-select', t7:'Character Select (+costume)', wh:'screen-select', group:'match' },
  { id:'stage-select', t7:'Stage Select', wh:'screen-stage', group:'match' },
  { id:'vs-screen', t7:'VS Screen', wh:'menus.js showVs', group:'match' },
  { id:'loading', t7:'Now Loading', wh:'loading overlay', group:'match' },
  { id:'fight-hud', t7:'Fight HUD (health/timer/rounds)', wh:'hud + joystick/A/B/X/Y', group:'match' },
  { id:'pause', t7:'Pause (Command List / options / quit)', wh:'wh-pause + restart/select exits (new)', group:'match' },
  { id:'result', t7:'Result (Rematch / Character / Stage / Menu)', wh:'screen-result + change stage (new)', group:'match' },
  { id:'continue', t7:'Continue countdown / Game Over', wh:'modes.js _arcadeContinue', group:'match' },
  { id:'match-type', t7:'Match rules (WH: pin/submission/count-out types)', wh:'versus setup MATCH TYPE (new)', group:'match' },
];
export const WH_EXTRAS_KEPT = ['team-battle','survival','time-attack','soul-surge-gauntlet','qombat','trader','heart-and-mind-within','creation-suite','daily-challenges','rank-hall','side-games','gungaku-fight-lab','moveset-editor','free-camera','clothing-layers'];
export const MATCH_TYPES = [
  { id:'tekken', name:'TEKKEN', desc:'Default. KO / rounds / health. Grapples classified Tekken-way.' },
  { id:'pin', name:'PIN MATCH', desc:'Pin 1-2-3 wins the round. Rope break + kick-out live.' },
  { id:'submission', name:'SUBMISSION', desc:'Tap-out wins the round. Rope break live.' },
  { id:'wrestling', name:'WRESTLING', desc:'Pin + submission + count-out. Full match type.' },
];
export const ANNOUNCER_15 = [
  { trigger:'final-round', text:'Final round!' }, { trigger:'game-over', text:'Game over!' },
  { trigger:'champion', text:'Champion!' }, { trigger:'character-select', text:'Choose your fighter!' },
  { trigger:'stage-select', text:'Choose your stage!' }, { trigger:'versus', text:'Versus!' },
  { trigger:'match-point', text:'Match point!' },
  { trigger:'pin-count', text:'1... 2... 3!' }, { trigger:'kick-out', text:'Kick out!' },
  { trigger:'pinfall', text:'Pinfall!' }, { trigger:'submission', text:'Submission!' },
  { trigger:'tap-out', text:'Tap out!' }, { trigger:'rope-break', text:'Rope break!' },
  { trigger:'grapple-lock', text:'Locked up!' }, { trigger:'count-out', text:'Count out!' },
];
