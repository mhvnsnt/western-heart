import assert from 'node:assert';
import { ZUI_ACTUAL_MODEL, assertZuiActual } from '../js/zui-actual-model.js';
assert.equal(assertZuiActual(), true);
assert.equal(ZUI_ACTUAL_MODEL.soleBase, 'steve');
assert.ok(!ZUI_ACTUAL_MODEL.model.includes('portrait'));
console.log('zui-actual-model PASS');
