// Zero-dependency build: copy site/ -> dist/ and stamp the service-worker cache version.
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const SRC = 'site', OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });

const hash = createHash('sha256');
const walk = d => readdirSync(d).sort().forEach(f => {
  const p = join(d, f);
  statSync(p).isDirectory() ? walk(p) : hash.update(p).update(readFileSync(p));
});
walk(SRC);
const version = hash.digest('hex').slice(0, 10);
const sw = join(OUT, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8').replace('__BUILD__', version));

let bytes = 0; const sizes = [];
const walkOut = d => readdirSync(d).forEach(f => { const p = join(d, f); if (statSync(p).isDirectory()) walkOut(p); else { const s = statSync(p).size; bytes += s; sizes.push([p, s]); } });
walkOut(OUT);
sizes.sort((a, b) => b[1] - a[1]).forEach(([p, s]) => console.log(`  ${(s / 1024).toFixed(1).padStart(7)} KB  ${p}`));
console.log(`build ok · version ${version} · ${(bytes / 1024).toFixed(1)} KB total`);
