// Fetch every external link on the built page and require HTTP 200.
// Usage: node scripts/check-links.mjs [file-or-url]
import { readFileSync } from 'node:fs';
const src = process.argv[2] || 'dist/index.html';
const html = src.startsWith('http') ? await (await fetch(src)).text() : readFileSync(src, 'utf8');
const urls = [...new Set([...html.matchAll(/(?:href|content)="(https?:\/\/[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&')))];
// LinkedIn answers automated clients with 999; it is checked by hand instead.
const BOT_BLOCKED = [/^https:\/\/www\.linkedin\.com\//];
const UA = 'Mozilla/5.0 (link-check; +https://abdullah-alam-dev.github.io)';
async function check(url, tries = 3) {
  for (let t = 1; t <= tries; t++) {
    try {
      const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000) });
      if (r.status === 200 || t === tries) return r.status;
    } catch (e) { if (t === tries) return 'ERR ' + (e.cause?.code || e.name); }
    await new Promise(r => setTimeout(r, 4000 * t));
  }
}
let bad = 0;
for (const url of urls) {
  const status = await check(url);
  const blocked = BOT_BLOCKED.some(re => re.test(url));
  const okay = status === 200 || (blocked && (status === 999 || status === 429));
  if (!okay) bad++;
  console.log(`${okay ? '✓' : '✗'} ${String(status).padEnd(6)} ${url}${blocked && status !== 200 ? '  (bot-blocked, verify manually)' : ''}`);
}
console.log(`${urls.length - bad}/${urls.length} links OK`);
process.exit(bad ? 1 : 0);
