#!/usr/bin/env node
// Builds the ten .html pages from content/*.md. No packages needed.
// Usage: node tools/build-pages.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VERSION = 'For game version v0.111.1 (Major Update #3), checked 20 Dec 2026';

const PAGES = [
  { slug: 'index', title: 'Home', heading: 'Slay the Spire 2 guide', group: '' },
  { slug: 'basics', title: 'Basics', heading: 'Basics: what every character shares', group: '' },
  { slug: 'ironclad', title: 'The Ironclad', group: 'Characters', character: 'Ironclad', numbered: true },
  { slug: 'silent', title: 'The Silent', group: 'Characters', character: 'Silent', numbered: true },
  { slug: 'regent', title: 'The Regent', group: 'Characters', character: 'Regent', numbered: true },
  { slug: 'necrobinder', title: 'The Necrobinder', group: 'Characters', character: 'Necrobinder', numbered: true },
  { slug: 'defect', title: 'The Defect', group: 'Characters', character: 'Defect', numbered: true },
  { slug: 'compare', title: 'Compare and co-op', group: 'More' },
  { slug: 'cheat-sheets', title: 'Cheat sheets', group: 'More' },
  { slug: 'sources', title: 'Sources and credits', group: 'Credits', nolink: true },
];

// ---------- a small Markdown renderer for the subset the content uses ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener" target="_blank">$1</a>');
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s|<)]+[^\s|<).,;])/g, '$1<a href="$2" rel="noopener" target="_blank">$2</a>');
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  return s;
}
function slugify(t) { return t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function render(md, page) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  const toc = [];
  const ids = new Set();
  let i = 0, sectionNo = 0, inGlance = false;
  const uid = t => { let id = slugify(t) || 'section', n = id, k = 2; while (ids.has(n)) n = id + '-' + k++; ids.add(n); return n; };
  const closeGlance = () => { if (inGlance) { out.push('</section>'); inGlance = false; } };

  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,4}) (.*)$/))) {
      const lvl = m[1].length, text = m[2].trim();
      if (lvl === 2) {
        closeGlance();
        const id = uid(text);
        if (/^At a glance$/i.test(text)) {
          out.push(`<section class="glance" id="${id}"><h2>At a glance</h2>`);
          inGlance = true;
          toc.push({ id, text: 'At a glance' });
        } else {
          let label = text;
          if (page.numbered) { sectionNo++; label = `${sectionNo}. ${text}`; out.push(`<h2 id="${id}"><small class="ui">Section ${sectionNo}</small>${inline(text)}</h2>`); }
          else out.push(`<h2 id="${id}">${inline(text)}</h2>`);
          toc.push({ id, text: label });
        }
      } else {
        out.push(`<h${lvl} id="${uid(text)}">${inline(text)}</h${lvl}>`);
      }
      i++; continue;
    }
    if (/^\s*\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      let head = cells(rows[0]);
      let body = rows.slice(2).map(cells);
      // Leave out columns with nothing in them.
      const used = head.map((_, k) => k === 0 || body.some(r => (r[k] || '').trim()));
      head = head.filter((_, k) => used[k]);
      body = body.map(r => r.filter((_, k) => used[k]));
      let h = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>';
      for (const r of body) h += '<tr>' + r.map((c, k) => k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('') + '</tr>';
      out.push(h + '</tbody></table></div>');
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      // nested list by indentation
      const stack = [];
      let html = '';
      while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && stack.length))) {
        const li = lines[i];
        const mm = li.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (!mm) { html += ' ' + inline(li.trim()); i++; continue; }
        const ind = mm[1].length, tag = /\d/.test(mm[2]) ? 'ol' : 'ul';
        while (stack.length && ind < stack[stack.length - 1].ind) { html += `</li></${stack.pop().tag}>`; }
        if (!stack.length || ind > stack[stack.length - 1].ind) { html += `<${tag}>`; stack.push({ ind, tag }); }
        else html += '</li>';
        html += '<li>' + inline(mm[3]);
        i++;
      }
      while (stack.length) html += `</li></${stack.pop().tag}>`;
      out.push(html);
      continue;
    }
    if ((m = l.match(/^\+\+\+ (.+)$/))) {
      // folded note: "+++ Summary" ... "+++"
      const inner = [];
      i++;
      while (i < lines.length && !/^\+\+\+\s*$/.test(lines[i])) inner.push(lines[i++]);
      i++;
      out.push(`<details class="fold"><summary>${inline(m[1].trim())}</summary>${render(inner.join('\n'), { ...page, numbered: false }).html}</details>`);
      continue;
    }
    if (/^```/.test(l)) { i++; while (i < lines.length && !/^```/.test(lines[i])) i++; i++; continue; }
    // paragraph
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4} |\s*\||\s*([-*]|\d+\.)\s+|```|\+\+\+)/.test(lines[i])) para.push(lines[i++].trim());
    out.push('<p>' + inline(para.join(' ')) + '</p>');
  }
  closeGlance();
  return { html: out.join('\n'), toc };
}

// ---------- page shell ----------
function nav(current, toc) {
  let h = '';
  let group = null;
  for (const p of PAGES) {
    if (p.group !== group) {
      if (p.group === 'Credits') h += '<div class="side-sep"></div>';
      else if (p.group) h += `<h4>${p.group}</h4>`;
      group = p.group;
    }
    const cur = p.slug === current.slug;
    h += `<a href="${p.slug}.html"${cur ? ' aria-current="page"' : ''}>${p.title}</a>`;
    if (cur && toc.length) {
      h += '<div class="side-sub">' + toc.map(t => `<a href="#${t.id}">${esc(t.text)}</a>`).join('') + '</div>';
    }
  }
  return h;
}

function page(p, body, toc, idx) {
  const prev = PAGES[idx - 1], next = PAGES[idx + 1];
  const crumb = p.group && p.group !== 'Credits' ? `<p class="crumb ui">${p.group} &#8250; ${p.title}</p>` : '';
  const h1 = p.heading || p.title;
  return `<!doctype html>
<html lang="en" data-theme="dark" data-size="m">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title === 'Home' ? 'Slay the Spire 2 guide' : p.title + ' - Slay the Spire 2 guide')}</title>
<script>try{var t=localStorage.getItem('sts2-theme'),s=localStorage.getItem('sts2-size');if(t)document.documentElement.dataset.theme=t;if(s)document.documentElement.dataset.size=s;}catch(e){}</script>
<link rel="stylesheet" href="assets/style.css">
</head>
<body data-page="${p.slug}"${p.character ? ` data-character="${p.character}"` : ''}${p.nolink ? ' data-nolink' : ''}>
<a class="skip ui" href="#main">Skip to the guide</a>
<header class="top ui">
 <button type="button" class="ib menu" data-act="menu" aria-label="Contents" aria-expanded="false">&#9776;</button>
 <a class="title" href="index.html"><b class="long">Slay the Spire 2</b><b class="short">StS2</b> <span>Guide</span></a>
 <button type="button" class="ib" data-act="theme" aria-label="Switch light or dark">&#9790;</button>
 <button type="button" class="ib" data-act="smaller" aria-label="Smaller text">A&#8722;</button>
 <button type="button" class="ib" data-act="bigger" aria-label="Bigger text">A+</button>
</header>
<div class="prog" aria-hidden="true"></div>
<nav class="side ui" aria-label="Contents">${nav(p, toc)}</nav>
<main id="main" class="read">
<div class="col">
${crumb}<h1>${esc(h1)}</h1>
<p class="ver ui">${VERSION}</p>
${body}
<nav class="next ui" aria-label="Next and previous pages">${prev ? `<a href="${prev.slug}.html">&#8592; ${prev.title}</a>` : '<span></span>'}${next ? `<a href="${next.slug}.html">${next.title} &#8594;</a>` : '<span></span>'}</nav>
<p class="foot ui">Unofficial fan guide. Slay the Spire 2 and its art belong to Mega Crit. Card text and pictures from slaythespire.wiki.gg; text under CC BY-SA 4.0. See <a href="sources.html">Sources and credits</a>.</p>
</div>
</main>
<script src="assets/cards-data.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
`;
}

PAGES.forEach((p, idx) => {
  const md = fs.readFileSync(path.join(ROOT, 'content', p.slug + '.md'), 'utf8');
  const { html, toc } = render(md, p);
  fs.writeFileSync(path.join(ROOT, p.slug + '.html'), page(p, html, toc, idx));
});
console.log('built ' + PAGES.length + ' pages');
