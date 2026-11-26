import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '../SAUAT_FRIEND_CODEX/delivery');
const cases = [1, 2, 3].map(n =>
  JSON.parse(readFileSync(resolve(source, `case_${String(n).padStart(3, '0')}.json`), 'utf8'))
);
if (cases.some(c => c.reviewStatus !== 'draft' || c.tasks.length !== 4)) {
  throw new Error('Unexpected content status or task count');
}
writeFileSync(resolve(here, 'data.js'), `window.SAUAT_CASES = ${JSON.stringify(cases)};\n`, 'utf8');
console.log('Built data.js from', cases.map(c => c.id).join(', '));
