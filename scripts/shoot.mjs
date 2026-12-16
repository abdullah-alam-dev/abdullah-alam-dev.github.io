// Dev-only visual check via Chrome DevTools Protocol (no deps). Needs local Chrome.
// node scripts/shoot.mjs <url> <outDir> [--mobile] [--reduced] [--light]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
const mobile = process.argv.includes('--mobile'), reduced = process.argv.includes('--reduced'), light = process.argv.includes('--light');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${process.env.PROFILE || 'F:/tmp/cdp-prof'}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40 && !ws; i++) { await sleep(250); try { const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const p = t.find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {} }
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + m.params.exceptionDetails.exception?.description);
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map(a => a.value).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push('log ' + m.params.entry.text + ' ' + (m.params.entry.url || '')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
const W = mobile ? 390 : 1440, H = mobile ? 844 : 900;
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile });
if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
if (light) await send('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('theme','light')" });
await send('Page.navigate', { url }); await sleep(2500);
const tag = (mobile ? 'mobile' : 'desktop') + (reduced ? '-rm' : '') + (light ? '-light' : '');
const shot = async (name, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip, captureBeyondViewport: true } : {}) }); writeFileSync(`${out}/${tag}-${name}.png`, Buffer.from(r.result.data, 'base64')); };
await shot('hero');
if (process.argv.includes('--keys')) {
  const seq = [];
  for (let i = 0; i < 26; i++) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await sleep(60);
    seq.push(await ev(`(()=>{const a=document.activeElement;const cs=getComputedStyle(a);return a.tagName+'.'+(a.getAttribute('class')||'')+' '+(a.getAttribute('aria-label')||a.textContent.trim().slice(0,28))+' ['+(cs.outlineStyle!=='none'?'outline':'NO-OUTLINE')+']'})()`));
  }
  await shot('focus');
  for (const k of 'verify') { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k }); }
  await sleep(700); await shot('egg');
  console.log(seq.join('\n')); console.log('toast:', await ev("document.querySelector('.toast').textContent"));
}
// scroll through to trigger reveals
const total = await ev('document.documentElement.scrollHeight');
for (let y = 0; y < total; y += H * 0.6) { await ev(`scrollTo(0,${y})`); await sleep(220); }
await sleep(1800);
// section screenshots
const secs = await ev(`[...document.querySelectorAll('main > section, main > .ticker')].map(s=>{const r=s.getBoundingClientRect();return {id:s.id||'ticker',y:r.top+scrollY,h:r.height}})`);
for (const s of secs) { if (s.id === 'hero') continue; await ev(`scrollTo(0,${s.y})`); await sleep(500); await shot(s.id, { x: 0, y: s.y, width: W, height: Math.min(s.h, 2600), scale: 1 }); }
// layout sanity: horizontal overflow
const overflow = await ev(`(()=>{const w=document.documentElement.clientWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>w+1&&!e.closest('.ticker,.hero,.aurora,.finale,.constellation')}).slice(0,8).map(e=>e.className+'|'+Math.round(e.getBoundingClientRect().right))})()`);
const docW = await ev('document.documentElement.scrollWidth');
console.log(JSON.stringify({ tag, scrollWidth: docW, viewport: W, overflow, logs }, null, 1));
ws.close(); proc.kill();
