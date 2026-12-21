#!/usr/bin/env node
// Builds assets/cards-data.js from wiki data exports. No packages needed.
//
// Usage:
//   node tools/build-data.js --manifest card-picture-manifest.json --timestamps card-picture-timestamps.json \
//     --cards cards_main_vs_beta.json --relics Module_Relics_StS2_data.lua --potions Module_Potions_StS2_data.lua \
//     --notes "major-update-2.txt,major-update-3.txt"
//
// Inputs (downloaded from slaythespire.wiki.gg and Mega Crit's Steam news):
//   manifest    card name -> picture files, colour, type, rarity, cost, beta flag
//   timestamps  picture file -> upload time
//   cards       card pages with main-branch text from before 12 Nov 2026 (pre_0113_*)
//   relics, potions  the wiki's Lua data modules
//   notes       Major Update #2 and #3 patch notes as plain text, oldest first
'use strict';
const fs = require('fs');
const path = require('path');

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const read = p => fs.readFileSync(p, 'utf8');

const UPDATES = [ // the day each update reached the main branch
  { name: 'Major Update #2', date: '2026-06-19' },
  { name: 'Major Update #3', date: '2026-11-17' },
];
const BETA_START = '2026-11-12'; // pictures uploaded after this may show beta text

function icon(code) {
  if (code === 'ST') return '★';
  if (code === 'G') return 'Gold';
  if (/E$/.test(code)) return '⚡';
  return code;
}
// Wiki markup to plain text.
function plain(s) {
  if (!s) return '';
  let prev;
  do {
    prev = s;
    s = s.replace(/\{\{TS\|[^|}]*\|\|([^{}]*)\}\}/g, '$1')
      .replace(/\{\{(?:KW2|BD2|C2|KW|2)\|([^|{}]*)\|([^{}]*)\}\}/g, '$2')
      .replace(/\{\{(?:KW2|BD2|C2|KW|2)\|([^|{}]*)\}\}/g, '$1')
      .replace(/\{\{QueryLink2\|[^|{}]*\|[^|{}]*\|([^{}]*)\}\}/g, '$1')
      // {{QueryLink|Cards|type:Attack|Attacks|2}} -> Attacks
      .replace(/\{\{QueryLink\|[^|{}]*\|[^|{}]*\|([^|{}]*)(?:\|[^{}]*)?\}\}/g, '$1')
      // {{P|Ambergris||2}} -> Ambergris; {{P|Name|Shown}} -> Shown
      .replace(/\{\{P\|([^|{}]*)(?:\|([^|{}]*))?(?:\|[^{}]*)?\}\}/g, (m, name, shown) => shown || name)
      .replace(/\{\{Icon2\|([A-Z]+)\}\}/g, (m, c) => icon(c))
      .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1');
  } while (s !== prev);
  s = s.replace(/<br\s*\/?>/gi, '\n')
    .replace(/@([A-Z]+)/g, (m, c) => icon(c))
    .replace(/\$([A-Z][A-Za-z]*)/g, '$1');
  // (base;upgraded) -> base (upgraded)
  s = s.replace(/\(([^();]*);([^();]*)\)/g, (m, a, b) => {
    if (!a.trim()) return '[Upgraded: ' + b.trim().replace(/\n/g, ' ') + '] ';
    if (!b.trim() || b.trim() === '+') return a;
    return a + ' (' + b + ')';
  });
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

// Patch notes: name -> what changed.
function patchChanges(file) {
  const lines = read(file).replace(/\r/g, '').split('\n');
  const out = {};
  lines.forEach((l, i) => {
    const m = l.match(/^(?:Buffed|Nerfed|Changed|Reworked)\s+(?:[A-Z][a-z]+'s\s+)?(.+?)\s+(?:cards?|relics?|potions?):\s*(.*)$/);
    if (!m) return;
    let detail = m[2].trim();
    if (!detail) {
      const more = [];
      for (let j = i + 1; j < lines.length && more.length < 2; j++) {
        const t = lines[j].trim();
        if (!t) { if (more.length) break; continue; }
        if (/^(Buffed|Nerfed|Changed|Reworked|Fixed)\s/.test(t)) break;
        more.push(t.replace(/^[-*•]\s*/, ''));
      }
      detail = more.join(' ');
    }
    for (const n of m[1].split(/,\s*|\s+and\s+/)) out[n.trim()] = detail;
  });
  return out;
}

// The wiki's Lua data modules: ["Name"] = { Field = "value", ... }
function luaTable(file) {
  const src = read(file);
  const out = {};
  const re = /\["([^"]+)"\]\s*=\s*\{([\s\S]*?)\n\s*\}/g;
  let m;
  while ((m = re.exec(src))) {
    const o = {};
    for (const f of m[2].matchAll(/(\w+)\s*=\s*"((?:[^"\\]|\\.)*)"/g)) o[f[1]] = f[2].replace(/\\"/g, '"');
    out[m[1]] = o;
  }
  return out;
}

const manifest = JSON.parse(read(args.manifest));
const stamps = JSON.parse(read(args.timestamps));
const pages = JSON.parse(read(args.cards));
const notes = (args.notes || '').split(',').filter(Boolean).map(patchChanges);
const textByName = {};
for (const p of pages) textByName[p.name] = p.pre_0113_Description || p.current_Description;

function correction(name, file, isBeta, mainText) {
  const when = (stamps[file] || '').slice(0, 10);
  if (isBeta && when >= BETA_START) return 'In v0.111.1: ' + mainText.replace(/\n/g, ' ');
  for (let u = UPDATES.length - 1; u >= 0; u--) {
    const ch = notes[u] && notes[u][name];
    if (ch && when && when < UPDATES[u].date && !/^(rarity|Rarity)/.test(ch)) return 'In v0.111.1: ' + ch;
  }
  return '';
}

const CARDS = {};
for (const [key, v] of Object.entries(manifest)) {
  if (v.beta === 'BetaContentAdded') continue; // beta-only cards
  const base = key.replace(/ \(.*\)$/, '');
  const text = plain(textByName[key] || textByName[base] || '');
  // The wiki stores Slay the Spire 2 card pictures as StS2_<file>.
  const wikiFile = f => (/^StS2_/.test(f) ? f : 'StS2_' + f);
  const e = { c: v.color, t: v.type, r: v.rarity, k: v.cost, x: text, f: wikiFile(v.img) };
  if (v.plus) e.p = wikiFile(v.plus);
  const fix = correction(base, v.img, !!v.beta, text);
  if (fix) e.n = fix;
  CARDS[key] = e;
}

function items(table, textField) {
  const out = {};
  for (const [name, o] of Object.entries(table)) {
    if (!o.Image) continue;
    const e = { r: o.Rarity || '', x: plain(o[textField] || ''), f: o.Image };
    if (o.Character) e.c = o.Character;
    for (let u = UPDATES.length - 1; u >= 0; u--) {
      const ch = notes[u] && notes[u][name];
      if (ch) { e.n = 'Changed in ' + UPDATES[u].name + ': ' + ch; break; }
    }
    out[name] = e;
  }
  return out;
}
const RELICS = items(luaTable(args.relics), 'Description');
const POTIONS = items(luaTable(args.potions), 'Text');

const header = '// Generated by tools/build-data.js. Card, relic and potion text: slaythespire.wiki.gg, CC BY-SA 4.0.\n' +
  '// Text is the main-branch v0.111.1 wording. Pictures are copied into assets/img by tools/fetch-images.js.\n';
const body = 'window.CARDS=' + JSON.stringify(CARDS) + ';\nwindow.RELICS=' + JSON.stringify(RELICS) +
  ';\nwindow.POTIONS=' + JSON.stringify(POTIONS) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'cards-data.js'), header + body);
const fixes = Object.values(CARDS).filter(c => c.n).length;
console.log(`cards ${Object.keys(CARDS).length} (${fixes} with a v0.111.1 line), relics ${Object.keys(RELICS).length}, potions ${Object.keys(POTIONS).length}`);
