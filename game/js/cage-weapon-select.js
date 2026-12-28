/* ============================================================
   WESTERN HEART — Steel cage weapon select (Dec 28 2026)

   Owner stage rule (Dec 27, weapons #2235/#2245): in the cage,
   the SELECTED weapons start inside with the fighters; every
   weapon not selected waits OUTSIDE the cage wall and can be
   brought in at the cage edge during the fight
   (weapons-inferno-field.js: stageWeapons mode 'cage',
   propSpawns inside 'ground' / outside 'stored',
   fieldInput 'cage-retrieve'). Ring arenas keep the full set
   (apron + under-ring); this panel only decides the cage split.

   This module is the one picker used in both places a cage
   fight can be set up:
     - VERSUS SETUP (versus-setup.js) — STEEL CAGE match type
       forces the nm-cage arena and skips arena select, so the
       choice has to live here too;
     - CHOOSE YOUR ARENA (main.js) — shown in the preview pane
       when the STEEL CAGE arena is highlighted (versus and
       wrestling both route through that screen).
   The pick persists in rules.js (cageWeapons) and modes.js
   passes it as opts.cageWeapons into game.startMatch, which
   already feeds fieldEnabled({ opts, ... }). Rematch re-runs
   the same _beginVersus/_beginWrestling, so it keeps the pick.

   Pure helpers are DOM-free for Node tests. Ids/order mirror
   PROP_IDS in weapons-inferno-field.js (asserted in
   test/cage-weapon-select-dec28.test.mjs) — duplicated here so
   menu screens do not pull the weapons/THREE module at boot.
   ============================================================ */

export const CAGE_WEAPONS = Object.freeze([
  { id: 'chair', label: 'CHAIR' },
  { id: 'table', label: 'TABLE' },
  { id: 'ladder', label: 'LADDER' },
  { id: 'thumbtacks', label: 'THUMBTACKS' },
  { id: 'kendo', label: 'KENDO STICK' },
  { id: 'sledgehammer', label: 'SLEDGEHAMMER' },
  { id: 'bat', label: 'BASEBALL BAT' },
]);
export const CAGE_WEAPON_IDS = Object.freeze(CAGE_WEAPONS.map((w) => w.id));
/* Same default the field already used before this UI existed
   (stageWeapons: opts.cageWeapons || ['chair', 'kendo']). */
export const DEFAULT_CAGE_WEAPONS = Object.freeze(['chair', 'kendo']);

/* Canonical pick: valid ids only, de-duplicated, in field order.
   A non-array (never picked / old save) means the default.
   An explicit empty array means NO weapons inside — everything
   waits outside to be brought in. That is a real choice, not
   "unset", so it is preserved. */
export function sanitizeCageWeapons(input) {
  if (!Array.isArray(input)) return [...DEFAULT_CAGE_WEAPONS];
  const picked = new Set(input);
  return CAGE_WEAPON_IDS.filter((id) => picked.has(id));
}

export function toggleCageWeapon(input, id) {
  const cur = sanitizeCageWeapons(input);
  if (!CAGE_WEAPON_IDS.includes(id)) return cur;
  return sanitizeCageWeapons(
    cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
  );
}

/* Inside = starts in the cage. Outside = stored beyond the cage
   wall, brought in at the edge (1+2 near the wall, cage-retrieve). */
export function cageWeaponSplit(input) {
  const inside = sanitizeCageWeapons(input);
  const outside = CAGE_WEAPON_IDS.filter((id) => !inside.includes(id));
  return { inside, outside };
}

export function cageWeaponLabel(id) {
  const w = CAGE_WEAPONS.find((x) => x.id === id);
  return w ? w.label : String(id || '').toUpperCase();
}

export function cageWeaponSummary(input) {
  const { inside, outside } = cageWeaponSplit(input);
  const names = (ids) => ids.map(cageWeaponLabel).join(' · ');
  return {
    inside,
    outside,
    insideText: inside.length ? names(inside) : 'NONE — bring weapons in from outside',
    outsideText: outside.length ? names(outside) : 'NONE — full set starts inside',
  };
}

/* ---- DOM panel (browser only; not called by Node tests) ---- */
const STYLE_ID = 'cage-weapon-select-style';
function ensureStyle(doc) {
  if (!doc || doc.getElementById(STYLE_ID)) return;
  const st = doc.createElement('style');
  st.id = STYLE_ID;
  st.textContent = `
    .cage-weapon-select{margin-top:10px;padding:10px 12px;border:1px solid rgba(255,255,255,.22);
      background:rgba(10,12,18,.72);color:#e8ecf4;font:inherit;text-align:left}
    .cage-weapon-select h3{margin:0 0 2px;font-size:13px;letter-spacing:.14em}
    .cage-weapon-select .cws-sub{margin:0 0 8px;font-size:11px;opacity:.78;line-height:1.45}
    .cage-weapon-select .cws-grid{display:flex;flex-wrap:wrap;gap:6px}
    .cage-weapon-select .cws-btn{cursor:pointer;padding:7px 10px;font-size:11px;letter-spacing:.08em;
      border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:inherit}
    .cage-weapon-select .cws-btn[aria-pressed="true"]{background:#c8a24a;border-color:#c8a24a;color:#14100a;font-weight:700}
    .cage-weapon-select .cws-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .cage-weapon-select .cws-line{margin-top:8px;font-size:11px;line-height:1.5}
    .cage-weapon-select .cws-line b{letter-spacing:.1em}
    .cage-weapon-select .cws-presets{display:flex;gap:6px;margin-top:8px}
    .cage-weapon-select .cws-presets button{cursor:pointer;padding:4px 8px;font-size:10px;letter-spacing:.1em;
      border:1px solid rgba(255,255,255,.25);background:transparent;color:inherit;opacity:.85}`;
  (doc.head || doc.documentElement).appendChild(st);
}

/* Build the picker. onChange(nextIds) fires on every toggle.
   Returns { el, setValue(ids), getValue() } so a host screen can
   re-sync when the same pick is edited in the other screen. */
export function buildCageWeaponSelect({ value, onChange, doc } = {}) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  if (!d) return null;
  ensureStyle(d);
  let current = sanitizeCageWeapons(value);

  const el = d.createElement('div');
  el.className = 'cage-weapon-select';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Steel cage weapons inside at start');

  const head = d.createElement('h3');
  head.textContent = 'CAGE WEAPONS — INSIDE AT START';
  const sub = d.createElement('p');
  sub.className = 'cws-sub';
  sub.textContent = 'Picked weapons start inside the cage. The rest wait outside '
    + 'the cage wall — walk to the wall and press 1+2 to bring one in.';
  const grid = d.createElement('div');
  grid.className = 'cws-grid';
  const insideLine = d.createElement('div');
  insideLine.className = 'cws-line';
  const outsideLine = d.createElement('div');
  outsideLine.className = 'cws-line';
  const presets = d.createElement('div');
  presets.className = 'cws-presets';

  const buttons = new Map();
  const render = () => {
    const s = cageWeaponSummary(current);
    for (const [id, btn] of buttons) {
      const on = current.includes(id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = `${on ? '▣' : '▢'} ${cageWeaponLabel(id)}`;
    }
    insideLine.innerHTML = '';
    const ib = d.createElement('b'); ib.textContent = 'INSIDE: ';
    insideLine.append(ib, d.createTextNode(s.insideText));
    outsideLine.innerHTML = '';
    const ob = d.createElement('b'); ob.textContent = 'OUTSIDE — BRING IN: ';
    outsideLine.append(ob, d.createTextNode(s.outsideText));
  };
  const commit = (next) => {
    current = sanitizeCageWeapons(next);
    render();
    if (onChange) onChange([...current]);
  };

  for (const w of CAGE_WEAPONS) {
    const btn = d.createElement('button');
    btn.type = 'button';
    btn.className = 'cws-btn';
    btn.dataset.weapon = w.id;
    btn.addEventListener('click', () => commit(toggleCageWeapon(current, w.id)));
    buttons.set(w.id, btn);
    grid.appendChild(btn);
  }
  for (const [label, ids] of [
    ['DEFAULT', DEFAULT_CAGE_WEAPONS],
    ['NONE INSIDE', []],
    ['FULL SET INSIDE', CAGE_WEAPON_IDS],
  ]) {
    const btn = d.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', () => commit([...ids]));
    presets.appendChild(btn);
  }

  el.append(head, sub, grid, insideLine, outsideLine, presets);
  render();
  return {
    el,
    getValue: () => [...current],
    setValue: (ids) => { current = sanitizeCageWeapons(ids); render(); },
  };
}
