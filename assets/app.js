/* Slay the Spire 2 guide: contents drawer, theme and text size, and card, relic and potion pop-ups. */
(function () {
  'use strict';
  var WIKI = 'https://slaythespire.wiki.gg/images/';
  var root = document.documentElement;
  var body = document.body;
  var SIZES = ['s', 'm', 'l'];

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* file pages may block storage */ } }

  /* ---------- top bar ---------- */
  var side = document.querySelector('.side');
  var menuBtn = document.querySelector('[data-act="menu"]');
  var themeBtn = document.querySelector('[data-act="theme"]');
  function paintTheme() { themeBtn.innerHTML = root.dataset.theme === 'light' ? '&#9788;' : '&#9790;'; }
  paintTheme();
  function setMenu(open) { side.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var act = t.closest && t.closest('[data-act]');
    if (act) {
      var a = act.getAttribute('data-act');
      if (a === 'menu') { setMenu(!side.classList.contains('open')); return; }
      if (a === 'theme') { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; store('sts2-theme', root.dataset.theme); paintTheme(); return; }
      if (a === 'smaller' || a === 'bigger') {
        var i = SIZES.indexOf(root.dataset.size || 'm') + (a === 'bigger' ? 1 : -1);
        root.dataset.size = SIZES[Math.max(0, Math.min(SIZES.length - 1, i))];
        store('sts2-size', root.dataset.size);
        return;
      }
    }
    if (side.classList.contains('open') && !t.closest('.side')) setMenu(false);
    if (t.closest && t.closest('.side a')) setMenu(false);
  });

  /* ---------- reading progress and current section ---------- */
  var prog = document.querySelector('.prog');
  var subLinks = [].slice.call(document.querySelectorAll('.side-sub a'));
  var targets = subLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    prog.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    var here = -1;
    for (var i = 0; i < targets.length; i++) { if (targets[i] && targets[i].getBoundingClientRect().top < 120) here = i; }
    subLinks.forEach(function (a, i) { a.classList.toggle('here', i === here); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } hidePeek(); }, { passive: true });
  onScroll();

  /* ---------- names to link ---------- */
  var CARDS = window.CARDS || {}, RELICS = window.RELICS || {}, POTIONS = window.POTIONS || {};
  var pageChar = body.getAttribute('data-character') || 'Ironclad';
  // Words that are also game terms; never linked.
  var SKIP = { 'Strength': 1 };
  var index = {}; // shown name -> {kind, key}
  Object.keys(CARDS).forEach(function (k) {
    var m = k.match(/^(.*) \((.*)\)$/);
    if (m) { if (m[2] === pageChar) index[m[1]] = { kind: 'card', key: k }; return; }
    index[k] = { kind: 'card', key: k };
  });
  Object.keys(RELICS).forEach(function (k) { if (!index[k]) index[k] = { kind: 'relic', key: k }; });
  Object.keys(POTIONS).forEach(function (k) { if (!index[k]) index[k] = { kind: 'potion', key: k }; });
  Object.keys(SKIP).forEach(function (k) { delete index[k]; });

  function lookup(kind, key) { return kind === 'card' ? CARDS[key] : kind === 'relic' ? RELICS[key] : POTIONS[key]; }

  var names = Object.keys(index).sort(function (a, b) { return b.length - a.length; });
  var escRe = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  // Whole word, case-sensitive, longest first, optional "+" for the upgraded card.
  var re = names.length ? new RegExp('(^|[^A-Za-z0-9\'’])(' + names.map(escRe).join('|') + ')(\\+?)(?![A-Za-z0-9])', 'g') : null;

  function linkText(node) {
    var text = node.nodeValue, m, last = 0, frag = null;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      var start = m.index + m[1].length;
      var hit = index[m[2]];
      if (!frag) frag = document.createDocumentFragment();
      frag.appendChild(document.createTextNode(text.slice(last, start)));
      var el = document.createElement('span');
      el.className = 'ref';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('data-kind', hit.kind);
      el.setAttribute('data-key', hit.key);
      var d = lookup(hit.kind, hit.key);
      if (hit.kind === 'card' && d) el.setAttribute('data-c', d.c);
      if (m[3] === '+' && d && d.p) el.setAttribute('data-plus', '1');
      el.setAttribute('aria-haspopup', 'dialog');
      el.textContent = m[2] + m[3];
      frag.appendChild(el);
      last = start + m[2].length + m[3].length;
      re.lastIndex = last;
    }
    if (frag) {
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
  }
  if (re && !body.hasAttribute('data-nolink')) {
    var col = document.querySelector('.col');
    var walker = document.createTreeWalker(col, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (p.closest('a, button, code, h1, .ver, .crumb, .foot, nav, .ref')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(linkText);
  }

  /* ---------- pictures, with a drawn fallback ---------- */
  function fileUrl(f) { return WIKI + encodeURIComponent(f); }
  function thumbUrl(f) { var e = encodeURIComponent(f); return WIKI + 'thumb/' + e + '/300px-' + e; }
  function drawn(kind, key, up) {
    var d = lookup(kind, key) || {};
    var box = document.createElement('div');
    box.className = 'drawn';
    box.setAttribute('data-kind', kind);
    if (d.c) box.setAttribute('data-c', d.c);
    var name = key.replace(/ \(.*\)$/, '') + (up ? '+' : '');
    var top = document.createElement('div'); top.className = 'd-top';
    if (kind === 'card') { var cost = document.createElement('span'); cost.className = 'd-cost'; cost.textContent = d.k === undefined || d.k === '' ? '-' : d.k; top.appendChild(cost); }
    var nm = document.createElement('span'); nm.className = 'd-name'; nm.textContent = name; top.appendChild(nm);
    box.appendChild(top);
    var type = document.createElement('div'); type.className = 'd-type';
    type.textContent = kind === 'card' ? [d.c, d.r, d.t].filter(Boolean).join(' · ') : [d.r, kind === 'relic' ? 'Relic' : 'Potion'].filter(Boolean).join(' ');
    box.appendChild(type);
    var tx = document.createElement('div'); tx.className = 'd-text';
    tx.textContent = (d.x || '') + (kind === 'card' && d.p ? '\n\nNumbers in brackets are for the upgraded card.' : '');
    box.appendChild(tx);
    var src = document.createElement('div'); src.className = 'd-src'; src.textContent = 'Picture not available. Text: slaythespire.wiki.gg';
    box.appendChild(src);
    return box;
  }
  // Puts the picture in box; swaps in the drawn card if it fails to load.
  function picture(box, kind, key, up, thumb) {
    var d = lookup(kind, key);
    if (!d) return;
    var file = up && d.p ? d.p : d.f;
    var img = new Image();
    img.alt = key.replace(/ \(.*\)$/, '') + (up ? '+' : '') + (kind === 'card' ? ' card' : kind === 'relic' ? ' relic' : ' potion') + (d.x ? ': ' + d.x.replace(/\n/g, ' ') : '');
    img.decoding = 'async';
    if (kind !== 'card') img.className = 'item';
    var tried = false;
    img.onerror = function () {
      if (thumb && !tried) { tried = true; img.src = fileUrl(file); return; }
      if (img.parentNode) img.parentNode.replaceChild(drawn(kind, key, up), img);
    };
    img.src = thumb && kind === 'card' ? thumbUrl(file) : fileUrl(file);
    box.appendChild(img);
    if (kind !== 'card') {
      var cap = document.createElement('div'); cap.className = thumb ? 'drawn' : 'ov-text';
      if (thumb) { box.removeChild(img); box.appendChild(drawnItemWithPicture(kind, key, img)); }
      else { cap.textContent = d.x; var n = document.createElement('div'); n.className = 'ov-name'; n.textContent = key; box.insertBefore(n, img.nextSibling); box.appendChild(cap); }
    }
    if (d.n && !(up && kind === 'card' && !/^In v0\.111\.1: /.test(d.n))) {
      var fix = document.createElement('div'); fix.className = 'fix'; fix.textContent = d.n; box.appendChild(fix);
    }
  }
  // Relics and potions have small pictures: show them beside their text in the peek.
  function drawnItemWithPicture(kind, key, img) {
    var box = drawn(kind, key, false);
    box.removeChild(box.querySelector('.d-src'));
    img.style.maxHeight = '72px'; img.style.width = 'auto'; img.style.alignSelf = 'center';
    img.onerror = function () { if (img.parentNode) img.parentNode.removeChild(img); };
    box.insertBefore(img, box.firstChild);
    return box;
  }

  /* ---------- peek (hover devices only) ---------- */
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var peek = document.createElement('div');
  peek.className = 'peek';
  peek.setAttribute('aria-hidden', 'true');
  body.appendChild(peek);
  var peekTimer = null, quiet = null, overlayOpen = false;
  function hidePeek() { clearTimeout(peekTimer); peek.classList.remove('show'); }
  function place(ref) {
    var r = ref.getBoundingClientRect();
    var w = peek.offsetWidth || 240, h = peek.offsetHeight || 330;
    var vw = window.innerWidth, vh = window.innerHeight;
    var x = r.right + 14;
    if (x + w > vw - 8) x = r.left - w - 14;
    if (x < 8) x = Math.min(Math.max(8, r.left), vw - w - 8);
    var y = r.top + r.height / 2 - h / 2;
    y = Math.max(60, Math.min(y, vh - h - 8));
    peek.style.left = x + 'px';
    peek.style.top = y + 'px';
  }
  function showPeek(ref) {
    var kind = ref.getAttribute('data-kind'), key = ref.getAttribute('data-key');
    peek.innerHTML = '';
    peek.classList.toggle('item', kind !== 'card');
    picture(peek, kind, key, !!ref.getAttribute('data-plus'), true);
    place(ref);
    var imgs = peek.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) imgs[i].addEventListener('load', function () { place(ref); });
    peek.classList.add('show');
  }
  if (canHover) {
    document.addEventListener('pointerover', function (e) {
      var ref = e.target.closest && e.target.closest('.ref');
      if (!ref || ref === quiet || e.pointerType !== 'mouse' || overlayOpen) return;
      clearTimeout(peekTimer);
      peekTimer = setTimeout(function () { showPeek(ref); }, 90);
    });
    document.addEventListener('pointerout', function (e) {
      var ref = e.target.closest && e.target.closest('.ref');
      if (ref && !ref.contains(e.relatedTarget)) { hidePeek(); if (ref === quiet) quiet = null; }
    });
  }

  /* ---------- overlay ---------- */
  var ov = document.createElement('div');
  ov.className = 'ov ui';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = '<button type="button" class="x" data-ov="close" aria-label="Close">&#215;</button>' +
    '<div class="ov-slot"></div>' +
    '<div class="ov-row"><button type="button" class="pill" data-ov="upgrade" aria-pressed="false">Upgraded</button></div>' +
    '<div class="ov-note">Tap outside or press Esc to close.</div>';
  body.appendChild(ov);
  var slot = ov.querySelector('.ov-slot');
  var upBtn = ov.querySelector('[data-ov="upgrade"]');
  var current = null, lastRef = null, keepY = 0;

  function fill(up) {
    var d = lookup(current.kind, current.key) || {};
    var canUp = current.kind === 'card' && !!d.p;
    slot.innerHTML = '';
    picture(slot, current.kind, current.key, up && canUp, false);
    upBtn.hidden = !canUp;
    upBtn.setAttribute('aria-pressed', String(!!(up && canUp)));
    ov.setAttribute('aria-label', current.key.replace(/ \(.*\)$/, '') + (up && canUp ? '+' : ''));
  }
  function lockScroll() {
    keepY = window.scrollY;
    root.style.overflow = 'hidden';
    body.style.position = 'fixed'; body.style.top = -keepY + 'px'; body.style.left = '0'; body.style.right = '0';
  }
  function unlockScroll() {
    root.style.overflow = ''; body.style.position = ''; body.style.top = ''; body.style.left = ''; body.style.right = '';
    var prev = root.style.scrollBehavior; root.style.scrollBehavior = 'auto';
    window.scrollTo(0, keepY);
    root.style.scrollBehavior = prev;
  }
  function openRef(ref) {
    hidePeek();
    setMenu(false);
    lastRef = ref;
    current = { kind: ref.getAttribute('data-kind'), key: ref.getAttribute('data-key') };
    fill(!!ref.getAttribute('data-plus'));
    lockScroll();
    overlayOpen = true;
    ov.classList.add('open');
    ov.querySelector('[data-ov="close"]').focus({ preventScroll: true });
  }
  function closeOverlay() {
    if (!overlayOpen) return;
    ov.classList.remove('open');
    overlayOpen = false;
    unlockScroll();
    if (lastRef) { quiet = lastRef; lastRef.focus({ preventScroll: true }); }
  }
  document.addEventListener('click', function (e) {
    var ref = e.target.closest && e.target.closest('.ref');
    if (ref) { e.preventDefault(); openRef(ref); return; }
    var b = e.target.closest && e.target.closest('[data-ov]');
    if (b) {
      if (b.getAttribute('data-ov') === 'close') closeOverlay();
      else fill(upBtn.getAttribute('aria-pressed') !== 'true');
      return;
    }
    if (overlayOpen && (e.target === ov || e.target === slot)) closeOverlay();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (overlayOpen) closeOverlay(); else setMenu(false); return; }
    if (overlayOpen && e.key === 'Tab') { // keep focus inside the dialog
      var f = [].slice.call(ov.querySelectorAll('button:not([hidden])'));
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true });
      return;
    }
    var ref = e.target.closest && e.target.closest('.ref');
    if (ref && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openRef(ref); }
  });
})();
