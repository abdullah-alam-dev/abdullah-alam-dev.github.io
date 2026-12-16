// Static checks on the built site: structure, accessibility basics, SEO, and the honesty of every number.
import { readFileSync, existsSync } from 'node:fs';
const DIST = 'dist';
const html = readFileSync(`${DIST}/index.html`, 'utf8');
const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.error('✗ ' + msg); } };

// --- files ---
for (const f of ['index.html', '404.html', 'css/style.css', 'js/main.js', 'sw.js', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'assets/og.png', 'assets/favicon.svg', 'assets/icon-192.png', 'assets/icon-512.png'])
  ok(existsSync(`${DIST}/${f}`), `missing file ${f}`);
ok(!readFileSync(`${DIST}/sw.js`, 'utf8').includes('__BUILD__'), 'sw.js cache version not stamped');
JSON.parse(readFileSync(`${DIST}/manifest.webmanifest`, 'utf8'));

// --- structure / a11y ---
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
ok(dupes.length === 0, `duplicate ids: ${dupes}`);
for (const [, h] of html.matchAll(/href="#([^"]*)"/g)) ok(ids.includes(h), `broken in-page link #${h}`);
for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) ok(ids.includes(ref), `aria reference to missing id ${ref}`);
for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) ok(/\balt="/.test(tag), `img without alt: ${tag}`);
for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) ok(/rel="[^"]*noopener/.test(tag), `target=_blank without rel=noopener: ${tag}`);
ok((html.match(/<h1[\s>]/g) || []).length === 1, 'exactly one <h1>');
ok(/<html lang="en"/.test(html), 'html lang');
ok(/class="skip" href="#main"/.test(html), 'skip link');
ok(/prefers-reduced-motion/.test(readFileSync(`${DIST}/css/style.css`, 'utf8')), 'reduced-motion styles');
for (const [tag] of html.matchAll(/<button\b[^>]*>/g)) ok(/type="button"|aria-expanded/.test(tag), `button missing type: ${tag}`);

// --- SEO / social ---
for (const re of [/<title>[^<]{20,}<\/title>/, /name="description" content="[^"]{80,}"/, /rel="canonical"/, /property="og:image" content="https:\/\/abdullah-alam-dev\.github\.io\/assets\/og\.png"/, /name="twitter:card" content="summary_large_image"/, /rel="icon"/, /rel="manifest"/])
  ok(re.test(html), `missing head tag ${re}`);

// --- facts: exactly the numbers provided, arithmetic shown honestly ---
const flagshipTests = { 'First Contact': 88, 'Black Box': 80, 'GroundTruth': 90, 'Livewire': 70, 'War Room': 80 };
const sum = Object.values(flagshipTests).reduce((a, b) => a + b, 0);
ok(sum === 408, `flagship tests sum ${sum} != 408`);
ok(text.includes('88 + 80 + 90 + 70 + 80'), 'flagship arithmetic shown');
ok(175 + 60 === 235 && text.includes('175 (GroundTruth) + 60 (Black Box)'), 'golden eval arithmetic shown');
ok(/data-count="408"/.test(html) && /data-count="235"/.test(html) && /data-count="22"/.test(html), 'trophy counters');
const facts = [
  '120-word lexicon', '6 word orders', '5,000/5,000 round-trip', '88 tests',
  '60 golden evals', '93.9% accuracy', '100% faithfulness', 'regression gate', '80 tests',
  '175-question golden set', 'faithfulness 1.000', 'citation coverage 1.000', 'recall@5 0.980', '90 tests',
  'first-token p50 1.66 ms', 'barge-in', '70 tests',
  '14 days', '3 conflicting advisors', 'balance-tested',
  '6/6 root causes', '0 false diagnoses', '58 tests',
  '22 MCP tools', 'two-person approval', '358 backend tests', '91% coverage',
  '13 tools', '129 tests', '43/43 retrieval', 'PKR 690,021',
  'double-entry', 'token streaming', '72 tests',
  'Kotlin', 'Room', 'Google Maps', 'APK release',
  'AI Evaluation Engineer', 'Deaimer', 'Sep 2026 – Present', 'CGPA 3.42', 'Graduated Jun 2026', 'Saylani SMIT',
  'Faisalabad, Pakistan', 'I help local small businesses use AI — in English and Urdu.',
  'Building AI that can be verified — grounded answers, checked numbers, human-approved actions.',
  "Let's build AI that can be verified.", "Own a small business in Faisalabad?", "Let's build your first AI workflow.",
  '4+', 'community workshop every month', 'English, Urdu, and Roman Urdu'
];
for (const f of facts) ok(text.includes(f), `fact missing from page: "${f}"`);
// Rings must match the stated metrics.
const rings = [...html.matchAll(/class="ring" data-value="([\d.]+)"[\s\S]*?<b>([^<]+)<\/b>/g)].map(m => [+m[1], m[2]]);
const expectRing = { '1.000': 1, '0.980': 0.98, '93.9%': 0.939, '100%': 1, '6/6': 1, '43/43': 1, '91%': 0.91 };
for (const [v, label] of rings) ok(expectRing[label] === v, `ring "${label}" has value ${v}`);
ok(rings.length === 8, `expected 8 rings, got ${rings.length}`);
// Bars must match test counts.
const bars = Object.fromEntries([...html.matchAll(/<li style="--v:(\d+)"><span>([^<]+)<\/span><i><\/i><b>(\d+)<\/b>/g)].map(m => { ok(m[1] === m[3], `bar ${m[2]} value mismatch`); return [m[2], +m[1]]; }));
for (const [k, v] of Object.entries({ ...flagshipTests, 'MCP Business Assistant': 358, 'Aria': 129, 'FlowBooks': 72, 'CausaAI': 58 })) ok(bars[k] === v, `bar ${k} should be ${v}, got ${bars[k]}`);

// --- honesty guards ---
ok(!/OpenWorks Partner(?! applicant)/.test(text.replace(/OpenWorks Partner applicant/g, '')), 'never claim to be an OpenWorks Partner (only "applicant")');
ok(text.includes('OpenWorks Partner applicant'), 'applicant status stated');
// Honest negations ("no testimonials", "not ... client results") are allowed; positive claims are not.
const claims = text.replace(/no testimonials/gi, '').replace(/not production traffic or client results/gi, '');
for (const banned of [/testimonial/i, /\bstars?\b on GitHub/i, /award/i, /\bclients?\b/i]) ok(!banned.test(claims), `possible invented claim: ${banned}`);

// --- required links (order of the top 10 projects) ---
const order = ['first-contact/', 'blackbox/', 'groundtruth/', 'livewire/', 'war-room/', 'abdullah-code-causa-ai.hf.space"', 'abdullah-code-mcp-business-assistant.hf.space"', 'aria-ai-accounting-assistant', 'FlowBooks-Online', 'GeoTaskPro'];
const flag = html.slice(html.indexOf('id="flagships"'), html.indexOf('id="proof"'));
const prod = html.slice(html.indexOf('id="products"'), html.indexOf('id="how"'));
let pos = -1;
for (const o of order.slice(0, 5)) { const i = flag.indexOf(o); ok(i > pos, `flagship order: ${o}`); pos = i; }
pos = -1;
for (const o of order.slice(5)) { const i = prod.indexOf(o); ok(i > pos, `product order: ${o}`); pos = i; }
for (const repo of ['first-contact', 'blackbox', 'groundtruth', 'livewire', 'war-room', 'causa-ai', 'mcp-business-assistant', 'aria-ai-accounting-assistant', 'FlowBooks-Online', 'GeoTaskPro'])
  ok(html.includes(`https://github.com/abdullah-alam-dev/${repo}"`), `repo link ${repo}`);
for (const u of ['https://github.com/abdullah-alam-dev"', 'https://www.linkedin.com/in/abdullah-alam-dev"', 'mailto:abdullahalamcs@gmail.com']) ok(html.includes(u), `contact link ${u}`);

console.log(`${passes} checks passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
