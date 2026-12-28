/* Shared behaviour for the gallery pages.
   Tile markup convention (every page):
   <article class="tile" id="t-some-name" data-tags="like heart pop">
     <div class="stage"> ...live demo... <span class="hint">click</span></div>
     <footer class="namebox"><b>Pop fill</b><span>What it is, in one line.</span><button data-replay>Replay</button></footer>
   </article>
   - Gallery.onReplay(tile, fn): run fn when the tile's Replay button is pressed.
   - Without a handler, Replay restarts CSS animations inside the tile by re-adding the class "play".
   - Any element with data-copy="text" copies that text on click and shows a small toast.
   - Tiles get the class "inview" while on screen: gate looping animations on it
     (.tile:not(.inview) .thing { animation-play-state:paused }).                              */
const Gallery = (() => {
  const NAV = [
    ['Motion', [['icons.html', 'Icons', 'Icons'], ['controls.html', 'Controls', 'Controls & forms'], ['transitions.html', 'Transitions', 'Transitions & layout'],
                ['numbers-loaders.html', 'Numbers', 'Numbers & loaders'], ['pointer-scroll.html', 'Pointer', 'Pointer & scroll'], ['vocabulary.html', 'Words', 'Motion words']]],
    ['Patterns', [['thinking-features.html', 'Thinking & features', 'AI thinking & features'], ['styles.html', 'Styles', 'Visual styles']]],
    ['Textures', [['textures-reels.html', 'Studied', 'Textures: studied'], ['textures.html', 'Print', 'Textures: print & material'], ['textures-optical.html', 'Optical', 'Textures: optical & pattern']]],
    ['Colours', [['colours-reels.html', 'Studied', 'Colours: studied'], ['colours.html', 'Books', 'Colours: pigments & books'], ['colours-screens.html', 'Screens', 'Colours: screens, places, eras']]],
  ];
  const ORDER = [['index.html', 'Overview', 'Overview'], ...NAV.flatMap(g => g[1])];
  const handlers = new WeakMap();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function buildTop() {
    const here = location.pathname.split('/').pop() || 'index.html';
    const top = el('header', 'top');
    const brand = el('a', 'brand', 'GALLERY'); brand.href = 'index.html'; top.append(brand);
    const nav = el('nav'); nav.setAttribute('aria-label', 'Gallery pages');
    for (const [label, pages] of NAV) {
      const g = el('div', 'navgroup'); g.append(el('span', '', label));
      for (const [href, short, full] of pages) {
        const a = el('a', '', short); a.href = href; a.title = full;
        if (href === here) a.setAttribute('aria-current', 'page');
        g.append(a);
      }
      nav.append(g);
    }
    top.append(nav);
    if (document.querySelector('.tile')) {
      const input = el('input'); input.type = 'search'; input.placeholder = 'Filter by name'; input.setAttribute('aria-label', 'Filter tiles by name');
      input.addEventListener('input', () => filter(input.value)); top.append(input);
    }
    const bar = document.querySelector('.vibe-bar'); if (bar) bar.after(top); else document.body.prepend(top);
    if (nav.scrollWidth > nav.clientWidth) { const cur = nav.querySelector('[aria-current]'); if (cur) nav.scrollLeft = Math.max(0, cur.offsetLeft - nav.clientWidth / 2); }
    buildPageNav(here);
  }

  // Section jump links under the intro, a count next to each section title, previous / next page links, back-to-top.
  function buildPageNav(here) {
    const groups = [...document.querySelectorAll('.group')].filter(g => g.querySelector('.tile'));
    if (groups.length > 1) {
      const jump = el('nav', 'jump'); jump.setAttribute('aria-label', 'Sections on this page');
      groups.forEach((g, i) => {
        const h = g.querySelector('h2'); if (!h) return;
        const n = g.querySelectorAll('.tile').length;
        g.id = g.id || 'sec-' + (i + 1);
        const a = el('a', '', h.textContent.trim()); a.href = '#' + g.id; a.append(el('i', '', String(n)));
        jump.append(a);
        h.append(el('small', '', n + (n === 1 ? ' item' : ' items')));
      });
      document.querySelector('.intro')?.after(jump);
    }
    const idx = ORDER.findIndex(p => p[0] === here);
    if (idx >= 0) {
      const pager = el('nav', 'pager'); pager.setAttribute('aria-label', 'Previous and next page');
      const link = (p, cls, label) => { const a = el('a', cls); a.href = p[0]; a.append(el('small', '', label), el('b', '', p[2])); return a; };
      if (idx > 0) pager.append(link(ORDER[idx - 1], 'prev', '\u2190 Previous'));
      if (idx < ORDER.length - 1) pager.append(link(ORDER[idx + 1], 'next', 'Next \u2192'));
      (document.querySelector('footer.end') || document.body.lastElementChild).before(pager);
    }
    const up = el('button', 'totop', '\u2191'); up.type = 'button'; up.setAttribute('aria-label', 'Back to top');
    up.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }));
    document.body.append(up);
    addEventListener('scroll', () => up.classList.toggle('on', scrollY > 900), { passive: true });
  }

  function filter(q) {
    q = q.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll('.tile').forEach(t => {
      const hay = (t.querySelector('.namebox')?.textContent + ' ' + (t.dataset.tags || '')).toLowerCase();
      const ok = !q || hay.includes(q);
      t.hidden = !ok; if (ok) shown++;
    });
    document.querySelectorAll('.group').forEach(g => { g.hidden = !g.querySelector('.tile:not([hidden])') && !!g.querySelector('.tile'); });
    let empty = document.querySelector('.empty');
    if (!empty) { empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Nothing here has that name.'; document.body.append(empty); }
    empty.classList.toggle('on', shown === 0);
  }

  function replay(tile) {
    const fn = handlers.get(tile);
    if (fn) return fn(tile);
    tile.classList.remove('play');
    void tile.offsetWidth;
    tile.classList.add('play');
  }

  function toast(text) {
    let el = document.querySelector('.toast-copy');
    if (!el) { el = document.createElement('div'); el.className = 'toast-copy'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = text; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1400);
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('Copied ' + (text.length > 34 ? text.slice(0, 32) + '…' : text)); }
    catch { toast(text); }
  }

  function init() {
    buildTop();
    document.addEventListener('click', e => {
      const r = e.target.closest('[data-replay]');
      if (r) { replay(r.closest('.tile')); return; }
      const c = e.target.closest('[data-copy]');
      if (c) copy(c.dataset.copy);
    });
    document.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-copy]:not(button)')) { e.preventDefault(); copy(e.target.dataset.copy); }
    });
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('inview', en.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('.tile').forEach(t => io.observe(t));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { onReplay: (tile, fn) => handlers.set(tile, fn), replay, copy, toast, reduce: () => reduce.matches };
})();
