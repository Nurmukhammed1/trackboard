// Prepares the mock database for json-server.
//
// db.seed.json  - initial demo data (tracked in git)
// db.json       - working copy that json-server reads and writes (ignored by git)
//
// Usage:
//   node scripts/ensure-db.mjs          create db.json from the seed if it does not exist
//   node scripts/ensure-db.mjs --reset  overwrite db.json with the seed data
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const seed = resolve(root, 'db.seed.json');
const db = resolve(root, 'db.json');
const reset = process.argv.includes('--reset');

if (reset || !existsSync(db)) {
  copyFileSync(seed, db);
  console.log(
    reset ? 'db.json was reset to the seed data.' : 'db.json was created from the seed data.',
  );
}
