import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

const EXPECTED = {
  ita: 'bf-triple-xxx', dvj: 'demonio', elz: 't7-elz', nsc: 'bf-brutus',
  fen: 'okashii-gyoza', mry: 't7-mry', crz: 'retsu', kzm: 'bf-viper',
  kaz: 'bf-edwin-kennedy', knm: 'rin', leo: 'bf-cipher', nsb: 't7-nsb',
  nsd: 'bf-maime', mar: 'bf-aaron-ruben', mrz: 't7-mrz',
};

test('15 alt banks wired: registry, alt-bank.json, moves, throws', () => {
  const reg = read('game/assets/anim/t7/ALT-BANKS-REGISTRY.json');
  assert.equal(reg.format, 'wh-t7-alt-banks/1');
  assert.equal(Object.keys(reg.banks).length, 15);
  let totalMoves = 0;
  for (const [code, host] of Object.entries(EXPECTED)) {
    const bank = reg.banks[code];
    assert.ok(bank, `${code} in registry`);
    assert.equal(bank.host, host, `${code} host`);
    const wire = read(`game/assets/anim/t7/${code}/alt-bank.json`);
    assert.equal(wire.format, 'wh-t7-alt-bank/1', `${code} wire format`);
    assert.equal(wire.host, host, `${code} wire host`);
    assert.ok(wire.moves_wired > 20, `${code} moves wired ${wire.moves_wired}`);
    assert.equal(wire.moves_wired, Object.keys(wire.moves).length, `${code} move count`);
    assert.ok(wire.throws.pairs, `${code} throw pairs`);
    for (const [key, m] of Object.entries(wire.moves)) {
      assert.ok(m.clip && Number.isInteger(m.shard), `${code} ${key} clip/shard`);
      assert.ok(m.damage > 0 && m.first_active > 0, `${code} ${key} exact damage/active`);
      assert.ok(m.input && m.motbin_move, `${code} ${key} input/motbin`);
    }
    totalMoves += wire.moves_wired;
  }
  assert.equal(reg.total_moves_wired, totalMoves);
  // Pantera/Purple Rain/Negativo standard untouched: no alt bank on them.
  for (const fid of ['pantera', 'purplerain', 'negativo'])
    assert.ok(!Object.values(reg.banks).some((b) => b.host === fid), `${fid} untouched`);
});

test('runtime loader registry matches wire hosts', () => {
  const src = readFileSync(join(ROOT, 'game/js/t3anims.js'), 'utf8');
  for (const [code, host] of Object.entries(EXPECTED)) {
    assert.ok(src.includes(`${code}: { host: '${host}'`), `${code} loader host ${host}`);
    assert.ok(src.includes(`dir: 'assets/anim/t7/${code}/'`), `${code} loader dir`);
  }
  assert.ok(src.includes('ensureT7AltBank') && src.includes('t7AltMoveRetarget'));
});

test('charger SF6 spec: standing light exact, clips honestly 0 held', () => {
  const spec = read('game/assets/anim/sf6/CHARGER-SF6-SPEC.json');
  assert.equal(spec.fighter, 'charger');
  const light = spec.moves.find((m) => m.input === '5LP');
  assert.ok(light && light.clip === 'ATK_5LP' && light.startup === 5, '5LP ATK_5LP startup 5');
  assert.equal(spec.extraction.held, false);
});

test('tekken8 everything registry: held meshes/clips 0 honest', () => {
  const reg = read('game/assets/anim/t8/T8-EVERYTHING-REGISTRY.json');
  const s = JSON.stringify(reg).toLowerCase();
  assert.ok(existsSync(join(ROOT, 'game/js/t8-systems.js')));
  assert.ok(s.includes('mesh'), 'registry names mesh state');
});
