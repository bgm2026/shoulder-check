// Runs both position checks for every mode, several at once.
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const jobs = ['9cb', '9dm', '11cb', '11dm'].flatMap(c => [['engine.cjs', c], ['soccer.cjs', '3', c]]);
let failed = 0;
const next = async () => {
  for (let j; (j = jobs.shift());) await new Promise(done => {
    const p = spawn(process.execPath, [path.join(here, j[0]), ...j.slice(1)]); let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { if (code) failed++; console.log(`${code ? 'FAIL' : 'ok  '} ${j[0]} ${j.at(-1)}${code ? '\n' + out : ''}`); done(); });
  });
};
console.log('Checking every position. This takes a few minutes.');
await Promise.all(Array.from({ length: Math.min(8, os.availableParallelism()) }, next));
process.exitCode = failed ? 1 : 0;
