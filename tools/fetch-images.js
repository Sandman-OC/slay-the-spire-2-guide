#!/usr/bin/env node
// Copies the card, relic and potion pictures named in assets/cards-data.js from slaythespire.wiki.gg into
// assets/img/ as phone-sized WebP files. Pictures already in assets/img/ are skipped, so a rerun fetches
// only new names. No packages needed: it drives an installed Chrome or Edge through its debugging port.
//
// Usage: node tools/fetch-images.js [--chrome <path to chrome>] [--force]
//
// Cards are resized to 600 px wide; relics and potions to at most 256 px. All are WebP at quality 0.8.
// The pictures belong to Mega Crit; see the Sources and credits page.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf('--' + n); return i < 0 ? null : args[i + 1]; };
const FORCE = args.includes('--force');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'img');
const WIKI = 'https://slaythespire.wiki.gg';
const CARD_WIDTH = 600, ITEM_MAX = 256, QUALITY = 0.8, PARALLEL = 4;

function findChrome() {
  const given = opt('chrome');
  if (given) return given;
  const tries = process.platform === 'win32'
    ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const hit = tries.find(p => fs.existsSync(p));
  if (!hit) throw new Error('No Chrome or Edge found; pass --chrome <path>.');
  return hit;
}

// The picture list: wiki file name -> largest side to keep.
global.window = {};
require(path.join(ROOT, 'assets', 'cards-data.js'));
const jobs = new Map();
for (const c of Object.values(window.CARDS)) { jobs.set(c.f, CARD_WIDTH); if (c.p) jobs.set(c.p, CARD_WIDTH); }
for (const r of Object.values(window.RELICS)) jobs.set(r.f, ITEM_MAX);
for (const p of Object.values(window.POTIONS)) jobs.set(p.f, ITEM_MAX);
const outName = f => f.replace(/\.png$/i, '.webp');
fs.mkdirSync(OUT, { recursive: true });
const todo = [...jobs].filter(([f]) => FORCE || !fs.existsSync(path.join(OUT, outName(f))));
console.log(jobs.size + ' pictures named, ' + todo.length + ' to fetch.');

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function main() {
  if (!todo.length) return;
  const port = 9400 + Math.floor(Math.random() * 500);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'sts2-fetch-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
    '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  try {
    let ver;
    for (let i = 0; i < 100 && !ver; i++) { try { ver = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json(); } catch (e) { await sleep(200); } }
    const ws = new WebSocket(ver.webSocketDebuggerUrl);
    await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
    let id = 0; const pending = {}; const events = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } else events.forEach(f => f(d)); };
    const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {
      const i = ++id; pending[i] = d => (d.error ? bad(new Error(method + ': ' + d.error.message)) : ok(d.result));
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    // The wiki answers its API with a challenge page when the browser calls itself headless.
    await send('Emulation.setUserAgentOverride', { userAgent: ver['User-Agent'].replace('HeadlessChrome', 'Chrome') }, sessionId);
    const loaded = new Promise(r => events.push(d => { if (d.sessionId === sessionId && d.method === 'Page.loadEventFired') r(); }));
    await send('Page.navigate', { url: WIKI + '/wiki/Slay_the_Spire_2' }, sessionId);
    await loaded;
    // Fetch and shrink one picture inside the wiki's own page, so the request is same-origin.
    // Some data names differ from the wiki's file names in letter case or hyphens (Bagof / BagOf); this looks
    // the real name up in the wiki's file list once.
    await send('Runtime.evaluate', { expression: 'window.realName = function (f) { if (!window.names) window.names = (function more(from, acc) {' +
      ' return fetch("/api.php?action=query&list=allimages&aiprefix=StS2_&ailimit=500&format=json" + (from ? "&aicontinue=" + encodeURIComponent(from) : ""))' +
      '.then(function (r) { return r.json(); }).then(function (j) { j.query.allimages.forEach(function (i) { acc[i.name.toLowerCase().replace(/[^a-z0-9.]/g, "")] = i.name; });' +
      ' return j.continue ? more(j.continue.aicontinue, acc) : acc; }); })("", {});' +
      ' return window.names.then(function (n) { return n[f.toLowerCase().replace(/[^a-z0-9.]/g, "")] || f; }); }' }, sessionId);
    const shrink = (file, max) => 'fetch("/images/' + encodeURIComponent(file) + '").then(function (r) {' +
      ' if (r.status === 404) return realName(' + JSON.stringify(file) + ').then(function (n) { return fetch("/images/" + encodeURIComponent(n)); });' +
      ' return r; }).then(function (r) {' +
      ' if (!r.ok) throw new Error("HTTP " + r.status); return r.blob(); })' +
      '.then(function (b) { return createImageBitmap(b); }).then(function (bm) {' +
      ' var s = Math.min(1, ' + max + ' / ' + (max === CARD_WIDTH ? 'bm.width' : 'Math.max(bm.width, bm.height)') + ');' +
      ' var c = document.createElement("canvas"); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);' +
      ' var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(bm, 0, 0, c.width, c.height);' +
      ' var u = c.toDataURL("image/webp", ' + QUALITY + '); return u.slice(u.indexOf(",") + 1); })';
    let done = 0, failed = [];
    const queue = todo.slice();
    async function worker() {
      while (queue.length) {
        const [file, max] = queue.shift();
        let ok = false;
        for (let attempt = 0; attempt < 3 && !ok; attempt++) {
          try {
            const r = await send('Runtime.evaluate', { expression: shrink(file, max), awaitPromise: true, returnByValue: true }, sessionId);
            if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception && r.exceptionDetails.exception.description || 'error');
            fs.writeFileSync(path.join(OUT, outName(file)), Buffer.from(r.result.value, 'base64'));
            ok = true;
          } catch (e) { if (attempt === 2) failed.push(file + ' (' + String(e.message).split('\n')[0] + ')'); else await sleep(1500); }
        }
        if (++done % 100 === 0) console.log(done + ' / ' + todo.length);
        await sleep(150); // keep the load on the wiki light
      }
    }
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    console.log('Fetched ' + (todo.length - failed.length) + ' pictures.');
    if (failed.length) { console.log('Not fetched (the guide draws these instead):\n  ' + failed.join('\n  ')); process.exitCode = 1; }
    ws.close();
  } finally {
    chrome.kill();
    await sleep(500);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* Chrome may still hold it briefly */ }
  }
}
main().catch(e => { console.error(e.message); process.exit(1); });
