'use strict';

// Shows part of a gallery page inside a shelf: only the wanted tiles, without the gallery's own
// header, and with a "Use this" button on each tile.
window.InspoGallery = (function () {
  var HIDE = '.vibe-bar,.top,.intro,.jump,.pager,.totop,.empty,footer.end,.vibe-toast,.toast-copy,[class*="vibe-ai"]{display:none!important}' +
    'html,body{overflow:hidden!important;background:transparent!important;min-height:0!important}' +
    '.group>h2>small:last-child{display:none!important}' +
    '.group{max-width:none!important;padding-left:20px!important;padding-right:20px!important}' +
    '.hint{left:8px!important;padding:5px 7px!important;border-radius:5px!important;background:rgb(255 255 255/.86)!important;color:#3a3f43!important;opacity:1!important}' +
    '.tile[data-out],.tile[data-miss],.group[data-out]{display:none!important}' +
    '.inspo-use{font:600 13px/1 "Segoe UI",system-ui,sans-serif!important;padding:8px 11px!important;border:0!important;border-radius:6px!important;background:#2348C9!important;color:#fff!important;cursor:copy!important}';

  // A chosen set of tiles comes from many small groups, so it is shown as one grid without their headings.
  function flat(min) {
    return '.inspo-flat{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,' + min + 'px),1fr));gap:18px;margin:0!important;padding:14px 20px!important;max-width:none!important}' +
      '.inspo-flat>.group:not([data-out]),.inspo-flat>.group>.grid{display:contents!important}.inspo-flat>.group>:not(.grid){display:none!important}' +
      '@media(min-width:760px){.inspo-flat .grid.wide>.tile{grid-column:span 2}}';
  }

  function part(page, want, title) {
    return {
      src: '/gallery/' + page,
      title: title,
      adopt: function (win, doc) {
        var style = doc.createElement('style');
        style.textContent = HIDE;
        doc.head.appendChild(style);
        var tiles = [].slice.call(doc.querySelectorAll('.tile'));
        function groups() {
          doc.querySelectorAll('.group').forEach(function (g) {
            g.toggleAttribute('data-out', !g.querySelector('.tile:not([data-out]):not([data-miss])'));
          });
        }
        tiles.forEach(function (t) {
          if (want && want.indexOf(t.id) < 0) { t.setAttribute('data-out', ''); return; }
          var box = t.querySelector('.namebox');
          if (!box) return;
          var b = doc.createElement('button');
          b.type = 'button'; b.className = 'inspo-use'; b.textContent = 'Use this';
          b.addEventListener('click', function (e) {
            e.stopPropagation();
            var sw = [].map.call(t.querySelectorAll('[data-copy^="#"]'), function (n) { return n.dataset.copy; });
            Inspo.copy(InspoPrompt.item({
              id: t.id,
              name: (box.querySelector('b') || box).textContent.trim(),
              text: (box.querySelector('span') || box).textContent.trim() + (sw.length ? '\nColours: ' + sw.join(', ') : ''),
              file: '/gallery/' + page,
              code: InspoPrompt.rulesFor(doc, t.id)
            }), Inspo.PASTE);
          });
          box.appendChild(b);
        });
        groups();
        if (want) {
          var shown = doc.querySelectorAll('.tile:not([data-out])');
          var small = [].every.call(shown, function (t) { return t.closest('.grid.small'); });
          style.textContent += flat(small ? 200 : 290);
          new Set([].map.call(doc.querySelectorAll('.group'), function (g) { return g.parentElement; })).forEach(function (p) { p.classList.add('inspo-flat'); });
        }
        // The gallery's own "Copied" message sits at the bottom of a very tall frame, so it is repeated outside.
        doc.addEventListener('click', function (e) {
          var c = e.target.closest('[data-copy]');
          if (c) setTimeout(function () { var n = doc.querySelector('.toast-copy'); if (n) Inspo.say(n.textContent); }, 60);
        });
        win.Inspo = {
          filter: function (q) {
            tiles.forEach(function (t) {
              var box = t.querySelector('.namebox');
              var hay = ((box ? box.textContent : '') + ' ' + (t.dataset.tags || '')).toLowerCase();
              t.toggleAttribute('data-miss', Boolean(q) && hay.indexOf(q) < 0);
            });
            groups();
            return doc.querySelectorAll('.tile:not([data-out]):not([data-miss])').length;
          }
        };
      }
    };
  }
  return { part: part };
})();
