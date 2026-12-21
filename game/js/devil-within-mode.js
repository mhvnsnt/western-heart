// Devil Within data-pack skeleton (Lane C, 2026-12-21) — NEW FILE ONLY.
// Menu wiring is Lane B's: see docs/DEVIL-WITHIN-2026-12-21.md "Exact menu hook".
// Playable Phase-1 path remains game/js/heartmind.js; this module exposes the
// sourced Devil Within structure (5 stages/bosses/enemies/mechanics) and the
// HM_TEARDOWN seams so extraction results drop in without menu edits.
(function () {
  'use strict';
  var DATA_URL = 'game/data/devil-within/devil-within.json';
  var pack = null;
  function load() {
    if (pack) return Promise.resolve(pack);
    return fetch(DATA_URL).then(function (r) {
      if (!r.ok) throw new Error('devil-within pack HTTP ' + r.status);
      return r.json();
    }).then(function (j) { pack = j; return j; });
  }
  // Ranking: time/damage/retries/Force -> S/A/B/C, multiplies Force (source rules).
  function rankStage(s) {
    var score = 100 - Math.min(40, s.damageTaken / 25) - s.retries * 10
      - Math.max(0, (s.timeSec - 600) / 60) + Math.min(20, s.force / 5000);
    var rank = score >= 85 ? 'S' : score >= 65 ? 'A' : score >= 45 ? 'B' : 'C';
    var mult = { S: 3, A: 2, B: 1.5, C: 1 }[rank];
    return { rank: rank, forceAwarded: Math.round(s.force * mult) };
  }
  function start(fighterId) {
    return load().then(function (j) {
      // Hand off to the existing Heart and Mind Inside controller when present.
      if (window.HeartmindController && fighterId) {
        return window.HeartmindController.start(fighterId, j);
      }
      return { mode: 'devil-within', stages: j.stages.map(function (s) { return s.wh_stage; }),
               note: 'data pack loaded; fighter select via Lane B menu hook' };
    });
  }
  window.WHDevilWithin = { load: load, start: start, rankStage: rankStage, dataUrl: DATA_URL };
})();
