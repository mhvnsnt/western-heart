// Exporter gate test (Muse Fringe, 2026-12-26): fails if any
// UNUSED_DO_NOT_USE exporter is used. Arenas/models are never flagged.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try {
  const out = execFileSync('python3',
    [path.join(root, 'tools/exporter-gate/check_exporters.py'), root],
    { encoding: 'utf8' });
  console.log(out.trim());
} catch (e) {
  console.error(String(e.stdout || e.message));
  process.exit(1);
}
