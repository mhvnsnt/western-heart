// Lane B hosted-CI route guard: re-gate + jiggle capture must stay
// hosted (ubuntu-latest), dispatch-only, artifact-uploading, and must
// never route back to the dead oracle-gpu runner or burn labels.
// Skips cleanly in sparse checkouts that do not include .github.
// — Muse Fringe
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WF = [join(ROOT, '.github/workflows/lane-b-regate-jiggle-hosted.yml'),
  join(ROOT, 'docs/jiggle-secondary/lane-b-regate-jiggle-hosted.workflow.yml')].find(existsSync);

test('hosted re-gate + jiggle capture route shape', (t) => {
  if (!WF) return t.skip('sparse checkout without workflow/template');
  const y = readFileSync(WF, 'utf8');
  assert.match(y, /workflow_dispatch/);
  assert.doesNotMatch(y, /pull_request:/);
  assert.match(y, /runs-on: ubuntu-latest/);
  assert.doesNotMatch(y, /oracle-gpu/);
  assert.match(y, /roster_dynamic_gate\.mjs/);
  assert.match(y, /ci_sparse_models\.mjs/);
  assert.match(y, /tools\/proof-harness\/fight\.mjs/);
  assert.match(y, /upload-artifact/);
  assert.doesNotMatch(y, /drawText|fillText|burn/i);
});
