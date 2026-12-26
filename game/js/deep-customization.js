// Western Heart deep customization — two separate editors, WWE 2K way,
// mixed with Tekken 8 customization, MK Armageddon Kreate-A-Fighter /
// MK11 Kustomize, and Def Jam create-a-fighter. Muse Fringe, Dec 26 2026.
// Pure data + logic: no procedural effects, selectable entries must exist
// in a held bank registry; invented ids are rejected.

export const CHARACTER_EDITOR = {
  id: "create-a-fighter",
  label: "Create-A-Fighter / Character Customization",
  sources: ["WWE 2K26 Create-A-Superstar", "Tekken 8 Character Customization",
    "MK Armageddon Kreate-A-Fighter", "MK11 Kustomize", "Def Jam Fight for NY"],
  groups: {
    identity: ["name", "nickname", "hometown", "announcerName", "voice", "personality"],
    body: ["bodyType", "height", "weightClass", "muscle", "bodyFat", "shoulders",
      "chest", "waist", "arms", "legs", "skinTone", "bodyMorphs"],
    face: ["facePreset", "faceMorphs", "eyes", "brows", "nose", "mouth", "jaw",
      "ears", "makeup", "facePaint", "scars"],
    hair: ["hairStyle", "hairColor", "hairPhysics", "facialHair", "eyebrows"],
    tattoos: ["tattooHead", "tattooTorso", "tattooArmL", "tattooArmR",
      "tattooLegL", "tattooLegR", "tattooBack"],
    attire: ["attire1", "attire2", "head", "upperBody", "lowerBody", "fullOutfit",
      "accessoryHead", "accessoryFace", "accessoryBack", "accessoryWaist",
      "gloves", "footwear", "materials", "colors", "entranceAttire"],
    effects: ["hitEffect", "koEffect", "aura", "trail", "panel", "title"],
    presentation: ["entrance", "victoryPose", "taunts", "winQuote", "loseQuote"],
    attributes: ["strength", "speed", "technique", "defense", "stamina",
      "abilities", "payback", "fightingStyles"],
  },
};

export const MOVESET_EDITOR = {
  id: "create-a-moveset",
  label: "Create / Edit Moveset",
  sources: ["WWE 2K26 Create-A-Moveset", "Tekken 7/8 animation banks (no editor in Tekken)",
    "MK Armageddon fighting style + special moves", "MK11 variation abilities",
    "Def Jam styles + Blazin' moves", "FightingEngine FightMan bank"],
  groups: {
    stance: ["fightStance", "walk", "dash", "sidestep", "crouch", "jump"],
    strikes: ["jab", "cross", "lightKick", "heavyKick", "launcher", "sweep",
      "counterHit", "runningStrike", "springboard", "diving"],
    grapples: ["throwFront", "throwBack", "throwSide", "chainThrow", "clinch",
      "cornerGrapple", "groundGrapple", "submission", "pin"],
    specials: ["special1", "special2", "special3", "special4", "weaponStyle",
      "variationAbility1", "variationAbility2", "variationAbility3"],
    finishers: ["signature", "finisher", "blazinMove", "fatalityStyleFinisher",
      "rageArt", "heatSmash", "comeback"],
    reactions: ["hitReactions", "knockdown", "getup", "block", "parry", "reversal"],
    presentation: ["taunt1", "taunt2", "entranceMotion", "victoryMotion"],
  },
};

export const BANKS = {
  tekken7: { label: "Tekken 7 graph/clip banks", moves: 1378, clips: 889,
    unwiredGraphMoves: 33071, bases: "50/50 wired" },
  tekken8: { label: "Tekken 8 frame data + systems", characters: 43, moves: 6676,
    meshes: 0, clips: 0, arenas: 0, audio: 0 },
  fightman: { label: "FightingEngine FightMan (shelved, selectable)", entries: 429 },
  hitEffects: { label: "Actual + was-unused hit effects/auras",
    registry: "game/data/customization/hit-effects-selectable-registry.json" },
  sf6: { label: "Street Fighter 6 frame data", characters: 32, moves: 2442, clips: 0 },
  wwe2k26: { label: "WWE 2K26 creation/moveset taxonomy", meshes: 0, clips: 0, code: 0,
    bannonMoveRecordsBound: "7098/14999 (47.3%)" },
  mortalKombat: { label: "MK Armageddon/MK11 customization taxonomy", meshes: 0, clips: 0, code: 0 },
  defJam: { label: "Def Jam Fight for NY (Vendetta has no creator)", meshes: 0, clips: 0, code: 0,
    cawPartsPointsPools: 2624 },
  creationCatalog: { label: "WH creation catalog (No Mercy/WMXIX/DefJam/T6/native)",
    indexed: 25784, merged: 7791, mapped: 5574, equippable: 2869 },
};

export function slotCount(editor) {
  return Object.values(editor.groups).reduce((n, g) => n + g.length, 0);
}

export function createProfile(fighterId) {
  return { fighterId, character: {}, moveset: {}, version: 1 };
}

const ALL_SLOTS = {
  character: new Set(Object.values(CHARACTER_EDITOR.groups).flat()),
  moveset: new Set(Object.values(MOVESET_EDITOR.groups).flat()),
};

// Assign only real bank entries: entry must carry a bank + id that the
// caller verified against a held registry. Invented/procedural rejected.
export function assign(profile, editor, slot, entry) {
  if (!ALL_SLOTS[editor]?.has(slot)) throw new Error(`unknown ${editor} slot: ${slot}`);
  if (!entry?.bank || !BANKS[entry.bank]) throw new Error(`unknown bank: ${entry?.bank}`);
  if (!entry.id) throw new Error("entry id required (held bank entry, not invented)");
  if (entry.procedural) throw new Error("procedural entries are UNUSED_DO_NOT_USE");
  profile[editor][slot] = { bank: entry.bank, id: entry.id };
  return profile;
}

export function completeness(profile) {
  const pct = (editor, filled) =>
    Math.round((filled / slotCount(editor)) * 1000) / 10;
  return {
    character: pct(CHARACTER_EDITOR, Object.keys(profile.character).length),
    moveset: pct(MOVESET_EDITOR, Object.keys(profile.moveset).length),
    characterSlots: slotCount(CHARACTER_EDITOR),
    movesetSlots: slotCount(MOVESET_EDITOR),
  };
}

export const STORAGE_KEY = "wh_deep_customization_v1";
export function save(storage, profiles) {
  storage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}
export function load(storage) {
  try { return JSON.parse(storage.getItem(STORAGE_KEY)) ?? {}; }
  catch { return {}; }
}
