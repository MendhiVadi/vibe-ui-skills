'use strict';

// Writes the prompts that the copy buttons put on the clipboard. Used by the hub pages and by the
// bar on each full page. A prompt has to work in two places: a coding agent on this computer, which
// can open the local files, and a chat such as ChatGPT, which can use the GitHub links.
window.InspoPrompt = (function () {
  var RAW = 'https://raw.githubusercontent.com/MendhiVadi/vibe-ui-skills/main/app';
  var START = 'Build this with the /inspo reference: ';
  var END = [
    'What I need from you',
    '- Look at the reference first, then build it in my project, with the framework and styles already there.',
    '- Keep how it moves. Replace the brand, text, colours and drawings with mine. Ask me for anything you need.',
    '- Keep it smooth: animate only transform, opacity and clip-path, set them on the element that moves rather than through variables on a parent, and do not redraw large drawings on every frame. Make it work at 390 px wide, and show a still version for prefers-reduced-motion.'
  ];
  var HOLD = 0.5, TRAVEL = 8;   // seconds, as in tools/record-video.cjs
  var local = '~/.vibe-ui/app/app';
  var ready = fetch('/api/inspo').then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && typeof d.app === 'string') local = d.app.replace(/\\/g, '/'); }).catch(function () {});

  function list(items, numbered) {
    return (items || []).map(function (t, i) { return (numbered ? (i + 1) + '. ' : '- ') + t; });
  }

  // The label of frame i: how far through the scroll, or how many seconds in.
  function stamp(sig, i) {
    if (sig.mode === 'time') return (i * sig.interval) + ' s';
    if (sig.at) return sig.at[i] + '%';
    return Math.round(i / (sig.count - 1) * 100) + '%';
  }

  // Tag, id and classes of the signature section, without the insides of drawings.
  function outline(root) {
    var out = [];
    // Brothers with the same label are counted, and only the first one is opened.
    (function walk(node, depth, before) {
      if (out.length >= 45 || depth > 5) return null;
      var label = node.localName + (node.id ? '#' + node.id : '') +
        [].map.call(node.classList, function (c) { return '.' + c; }).join('');
      if (before && before.label === label) { before.times += 1; return before; }
      var me = { label: label, line: '  '.repeat(depth) + label, times: 1 }, prev = null;
      out.push(me);
      if (node.localName !== 'svg') [].forEach.call(node.children, function (c) { prev = walk(c, depth + 1, prev) || prev; });
      return me;
    })(root, 0, null);
    return out.map(function (o) { return o.line + (o.times > 1 ? '  x' + o.times : ''); });
  }

  // Reads a full page: its brief, its signature code and how its frames were taken.
  function readPage(doc, id) {
    var section = doc.getElementById('signature');
    return {
      id: id,
      brief: JSON.parse(doc.getElementById('brief').textContent),
      css: doc.querySelector('style[data-signature]').textContent.trim(),
      js: doc.querySelector('script[data-signature]').textContent.trim(),
      outline: outline(section),
      sig: {
        mode: section.dataset.capture,
        interval: Number(section.dataset.interval) || 2,
        at: section.dataset.at ? section.dataset.at.split(',').map(Number) : null,
        count: Number(section.dataset.frames) || 8
      }
    };
  }

  function fetchPage(id) {
    var text = function (r) { return r.ok ? r.text() : Promise.reject(new Error('missing')); };
    return Promise.all([fetch('/inspo/full-' + id + '.html').then(text), fetch('/inspo/smooth-scroll.js').then(text), ready]).then(function (v) {
      var p = readPage(new DOMParser().parseFromString(v[0], 'text/html'), id);
      p.glide = v[1].trim();
      return p;
    });
  }

  function page(p) {
    var b = p.brief, sheet = '/inspo/frames/' + p.id + '-sheet.jpg', clip = '/inspo/video/' + p.id + '.mp4', name = p.id + '.mp4';
    var timed = p.sig.mode === 'time';
    var spacing = p.sig.mode === 'time'
      ? 'one every ' + p.sig.interval + ' seconds, with no input'
      : p.sig.at ? 'at the scroll positions given below, as a share of the section' : 'at equal steps of scroll through the section, 0% to 100%';
    return [].concat(
      START + b.name, '',
      'I want this signature animation on my page: ' + b.summary, '',
      'Watch the video first: ' + name,
      'I may have attached it. If not, it is at ' + local + clip,
      'or online at ' + RAW + clip,
      timed ? 'It is 12 seconds long and plays by itself, with no input.'
        : 'It is 9 seconds long. Scroll goes from 0% at ' + HOLD + ' s to 100% at ' + (HOLD + TRAVEL) + ' s at a steady speed, so scroll % = (seconds - ' + HOLD + ') / ' + TRAVEL + ' x 100.', '',
      'Take your own screenshots from it before you write any code',
      '1. Take 4 a second across the whole video, on one sheet: ffmpeg -i ' + name + ' -vf "fps=4,scale=480:-1,tile=6x' + (timed ? 8 : 6) + '" -frames:v 1 sheet.png',
      '2. Look at them in order. Wherever something changes quickly, take 12 a second around that moment: ffmpeg -ss START -t 1 -i ' + name + ' -vf fps=12 close-%02d.png',
      '3. Tell me in a few lines what moves, in what order, what overlaps and where it rests. Then build.',
      'Use any other tool that reads video if you do not have ffmpeg. If you cannot open video at all, say so and use the ready-made frames below.', '',
      'Ready-made frames (' + p.sig.count + ', ' + spacing + ')',
      'All frames on one sheet: ' + local + sheet,
      'Same sheet online: ' + RAW + sheet,
      'Single frames: same folder, ' + p.id + '-1.jpg to ' + p.id + '-' + p.sig.count + '.jpg',
      (b.frames || []).map(function (t, i) { return '- ' + stamp(p.sig, i) + ': ' + t; }), '',
      'How it works', list(b.how, true), '',
      'Exact values', list(b.values), '',
      'On a phone', b.mobile || 'Same effect, scaled to fit.', '',
      'Avoid', list(b.pitfalls), '',
      END,
      '- When it runs, take screenshots of your version at the same moments as the video, compare them side by side and fix what differs.', '',
      'Working reference (full page: ' + local + '/inspo/full-' + p.id + '.html, online: ' + RAW + '/inspo/full-' + p.id + '.html)', '',
      'Structure', '```', p.outline, '```',
      'CSS', '```css', p.css, '```',
      'JavaScript', '```js', p.js, '```',
      timed ? [] : ['Smooth scrolling for the page (without it, a mouse wheel moves the animation in jumps). Leave it out if my project already has smooth scrolling.', '```js', p.glide, '```']
    ).join('\n');
  }

  // Style rules that belong to one card or tile (every demo is scoped under its id).
  function rulesFor(doc, id) {
    var found = [];
    var own = new RegExp('#' + id.replace(/[^\w-]/g, '') + '(?![\\w-])');
    function collect(rules) {
      [].forEach.call(rules, function (r) {
        if (r.selectorText) { if (own.test(r.selectorText)) found.push(r.cssText); return; }
        if (r.type === 7 || !r.cssRules) return;
        // A media query is shared by many demos: keep only the lines for this one.
        var inner = [].filter.call(r.cssRules, function (n) { return own.test(n.cssText); });
        if (inner.length) {
          found.push(r.cssText.slice(0, r.cssText.indexOf('{') + 1) + '\n' +
            inner.map(function (n) { return '  ' + n.cssText; }).join('\n') + '\n}');
        }
      });
    }
    [].forEach.call(doc.styleSheets, function (s) { try { collect(s.cssRules); } catch (e) { /* not readable */ } });
    var text = found.join('\n');
    [].forEach.call(doc.styleSheets, function (s) {
      try {
        [].forEach.call(s.cssRules, function (r) {
          if (r.type === 7 && new RegExp('[\\s:,]' + r.name + '(?![\\w-])').test(text)) text += '\n' + r.cssText;
        });
      } catch (e) { /* not readable */ }
    });
    return text;
  }

  // One small idea, palette, texture or UI element.
  function item(d) {
    var file = d.file ? [
      'Working demo: element #' + d.id + ' in ' + local + d.file,
      'Online: ' + RAW + d.file, ''
    ] : [];
    var lines = [START + d.name, '', d.text];
    if (d.steal) lines.push('The part I want: ' + d.steal);
    if (d.source) lines.push('The idea was seen at: ' + d.source);
    lines.push('');
    if (d.palette) lines.push('Use these colours by role', '```css', d.palette, '```', '');
    if (d.css) lines.push('CSS', '```css', d.css, '```', '');
    lines = lines.concat(file);
    if (d.code && d.code.length < 7000) lines.push('CSS of the demo', '```css', d.code, '```', '');
    if (d.file && !d.palette && !d.css) lines.push('Open the demo file for its markup and script. Search it for "' + d.id + '".', '');
    return lines.concat(d.palette || d.css ? [
      'What I need from you',
      '- Apply this in my project through its existing design tokens or variables. Do not scatter raw values.',
      '- Check text contrast (4.5:1 for body text) and adjust the shade, not the idea, where it fails.'
    ] : END).join('\n');
  }

  return { ready: ready, fetchPage: fetchPage, readPage: readPage, page: page, item: item, rulesFor: rulesFor, stamp: stamp, START: START };
})();
