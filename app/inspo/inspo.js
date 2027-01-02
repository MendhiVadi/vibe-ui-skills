'use strict';

// Shared behaviour of the /inspo pages: top bar, filter, copy buttons and shelves.
// A page opened inside a shelf (?embed) has no bar of its own and reports to the page around it.
(function () {
  var TABS = [['landing.html', 'Landing pages'], ['elements.html', 'UI elements'], ['colours.html', 'Colours', ' and designs'], ['review.html', 'Your project']];
  var EMBED = window.parent !== window && /[?&]embed\b/.test(location.search);
  var host = EMBED ? window.parent.Inspo : null;
  var here = location.pathname.split('/').pop();
  if (EMBED) document.documentElement.classList.add('embed');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  // ---------- messages and copying ----------
  var toast = null, toastTimer = 0;
  function say(msg) {
    if (host && host.say) return host.say(msg);
    if (!toast) { toast = el('div', 'toast'); toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('on'); }, 2400);
  }

  function copy(text, done) {
    // Always through the outer page: a frame that has not been clicked may not write to the clipboard.
    if (host && host.copy) return host.copy(text, done);
    function old() {
      var t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(t); t.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* reported below */ }
      t.remove();
      say(ok ? done : 'Your browser blocked copying. Allow clipboard access and try again.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say(done); }, old);
    else old();
  }
  var PASTE = 'Prompt copied. Paste it into GPT, Claude or your coding tool.';

  // ---------- filter ----------
  var box = null;
  function filter(q) {
    q = q.trim().toLowerCase();
    var shown = 0;
    document.querySelectorAll('.card, .full').forEach(function (c) {
      var hay = ((c.dataset.tags || '') + ' ' + (c.querySelector('.meta') || c).textContent).toLowerCase();
      c.hidden = Boolean(q) && hay.indexOf(q) < 0;
      if (!c.hidden) shown += 1;
    });
    document.querySelectorAll('.group').forEach(function (g) {
      if (g.querySelector('.card')) g.hidden = !g.querySelector('.card:not([hidden])');
    });
    shelves.forEach(function (s) { s.filter(q); });
    return shown;
  }

  function buildBar() {
    var bar = el('header', 'bar');
    var brand = el('a', 'brand', 'Vibe UI'); brand.href = '/';
    var nav = el('nav'); nav.setAttribute('aria-label', 'Inspiration');
    TABS.forEach(function (t, i) {
      var a = el('a'); a.href = t[0];
      var label = el('span', '', t[1]);
      if (t[2]) label.appendChild(el('span', 'more', t[2]));
      a.append(el('b', '', String(i + 1)), label);
      var family = t[0] === here || (i === 0 && /^landing-/.test(here)) || (i === 2 && /^(palettes|textures)-/.test(here));
      if (family) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    box = el('input'); box.type = 'search'; box.placeholder = 'Filter'; box.setAttribute('aria-label', 'Filter what is shown on this page');
    box.addEventListener('input', function () { filter(box.value); });
    bar.append(brand, nav, box);
    document.body.prepend(bar);
  }

  // ---------- "Use this" on ported cards ----------
  function addUse(card) {
    var meta = card.querySelector('.meta');
    if (!meta || meta.querySelector('.use')) return;
    var b = el('button', 'use', 'Use this'); b.type = 'button';
    b.addEventListener('click', function () {
      var text = meta.querySelector(':scope > span:not(.steal)');
      var steal = meta.querySelector('.steal'), src = meta.querySelector('a.src');
      var all = meta.querySelector('.copyall'), surface = card.querySelector('.stage[data-copy]');
      copy(InspoPrompt.item({
        id: card.id,
        name: meta.querySelector('b').textContent.trim(),
        text: text ? text.textContent.trim() : '',
        steal: steal && steal.textContent.trim(),
        source: src && src.href,
        file: '/inspo/' + here,
        palette: all && all.dataset.copy.replace(/;\s*(?=-)/g, ';\n'),
        css: surface && surface.dataset.copy,
        code: all || surface ? '' : InspoPrompt.rulesFor(document, card.id)
      }), PASTE);
    });
    meta.appendChild(b);
  }

  // ---------- shelves ----------
  var shelves = [];

  // tabs: [{ id, label, count?, frames: [{ src, adopt?(frame window, document) }] }]
  function shelf(root, tabs) {
    var bar = el('div', 'tabs'), area = el('div', 'frames'), none = el('p', 'none', 'Nothing here matches the filter. Try another tab or another word.'), query = '', current = null;
    bar.setAttribute('role', 'tablist');
    area.setAttribute('role', 'tabpanel');
    none.hidden = true;
    root.append(bar, none, area);

    function fit(frame) {
      var d = frame.contentDocument;
      if (d && d.body) frame.style.height = Math.ceil(d.body.getBoundingClientRect().height) + 'px';
    }
    function load(part) {
      var frame = el('iframe');
      frame.title = part.title || 'Examples';
      frame.addEventListener('load', function () {
        if (!frame.contentDocument || !frame.contentDocument.body) return;
        if (part.adopt) part.adopt(frame.contentWindow, frame.contentDocument);
        new frame.contentWindow.ResizeObserver(function () { fit(frame); }).observe(frame.contentDocument.body);
        fit(frame);
        frame.classList.add('ready');
        apply(frame);
      });
      frame.src = part.src;
      return frame;
    }
    function apply(frame) {
      var w = frame.contentWindow;
      if (!w || !w.Inspo || !w.Inspo.filter) return;
      // A part with nothing left to show takes no room.
      frame.hidden = w.Inspo.filter(query) === 0;
      if (!frame.hidden) fit(frame);
      none.hidden = Boolean(area.querySelector('iframe:not([hidden])'));
    }
    function mark(tab, focus) {
      current = tab;
      bar.querySelectorAll('button').forEach(function (b) {
        var on = b.dataset.id === tab.id;
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
    }
    function pick(tab, focus) {
      mark(tab, focus);
      none.hidden = true;
      area.replaceChildren.apply(area, tab.frames.map(load));
    }
    tabs.forEach(function (tab) {
      var b = el('button', '', tab.label);
      b.type = 'button'; b.dataset.id = tab.id; b.setAttribute('role', 'tab');
      if (tab.count) b.appendChild(el('small', '', String(tab.count)));
      b.addEventListener('click', function () { if (current !== tab || !area.firstChild) { pick(tab); remember(tab.id); } });
      bar.appendChild(b);
    });
    bar.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      var next = tabs[(tabs.indexOf(current) + step + tabs.length) % tabs.length];
      pick(next, true); remember(next.id);
    });
    function remember(id) { history.replaceState(null, '', '#' + id); }

    var wanted = decodeURIComponent(location.hash.slice(1));
    var first = tabs.find(function (t) { return t.id === wanted; });
    // A shelf far below the screen waits: its many moving examples would slow the top of the page.
    if (first || !('IntersectionObserver' in window)) pick(first || tabs[0]);
    else {
      mark(tabs[0]);
      var near = new IntersectionObserver(function (es) {
        if (!es.some(function (en) { return en.isIntersecting; })) return;
        near.disconnect();
        if (!area.firstChild) pick(current);
      }, { rootMargin: '500px' });
      near.observe(root);
    }
    if (first) requestAnimationFrame(function () { root.scrollIntoView(); });
    shelves.push({ filter: function (q) { query = q; if (q && !area.firstChild) pick(current); area.querySelectorAll('iframe').forEach(apply); } });
  }

  // ---------- start ----------
  window.Inspo = { say: say, copy: copy, filter: filter, shelf: shelf, el: el, PASTE: PASTE };
  if (!EMBED) buildBar();

  document.addEventListener('click', function (e) {
    var node = e.target.closest('[data-copy]');
    if (!node || e.target.closest('input,select,a,.use')) return;
    if (node !== e.target.closest('button,[data-copy]')) return; // an inner button handles itself
    var text = node.dataset.copy;
    copy(text, 'Copied ' + (text.length > 28 ? 'the CSS' : text));
  });

  // readable label colour on swatches: <button data-copy="#RRGGBB"> inside .sw
  document.querySelectorAll('.sw button[data-copy]').forEach(function (b) {
    var h = b.dataset.copy.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var v = [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
    b.style.background = '#' + h;
    b.style.color = (v[0] * 299 + v[1] * 587 + v[2] * 114) / 1000 > 150 ? '#111' : '#fff';
    if (!b.textContent.trim()) b.textContent = '#' + h.toUpperCase();
    b.setAttribute('aria-label', 'Copy #' + h.toUpperCase());
  });

  var cards = [].slice.call(document.querySelectorAll('.card'));
  cards.forEach(addUse);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle('inview', en.isIntersecting); });
    }, { rootMargin: '80px' });
    cards.forEach(function (c) { io.observe(c); });
  } else cards.forEach(function (c) { c.classList.add('inview'); });
})();
