'use strict';

// Skill browser. The Markdown renderer below only ever builds DOM nodes and text nodes,
// so file contents can never become markup.
(function () {
  var FENCE = /^(\s*)(`{3,}|~{3,})\s*([^`]*)$/;
  var HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
  var RULE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/;
  var ITEM = /^(\s*)([-*+]|\d{1,9}[.)])(\s+)(.*)$/;
  var QUOTE = /^ {0,3}>\s?/;
  var TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
  var INLINE = /(`+)([\s\S]*?[^`])\1(?!`)|\*\*(\S(?:[\s\S]*?\S)?)\*\*|\[([^\]\n]*)\]\(([^()\s]+)\)|\*([^\s*](?:[^*]*[^\s*])?)\*/;

  function make(tag, parent) {
    var node = document.createElement(tag);
    if (parent) parent.appendChild(node);
    return node;
  }

  function text(parent, value) {
    parent.appendChild(document.createTextNode(value));
  }

  function inline(parent, source) {
    var rest = source;
    var match;
    while ((match = INLINE.exec(rest))) {
      if (match.index) text(parent, rest.slice(0, match.index));
      if (match[1]) {
        make('code', parent).textContent = match[2].replace(/^ (.*) $/, '$1');
      } else if (match[3] !== undefined) {
        inline(make('strong', parent), match[3]);
      } else if (match[4] !== undefined) {
        // Only web links become links; anything else shows as its label.
        if (/^https?:\/\//i.test(match[5])) {
          var link = make('a', parent);
          link.href = match[5];
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          inline(link, match[4]);
        } else {
          inline(parent, match[4]);
        }
      } else {
        inline(make('em', parent), match[6]);
      }
      rest = rest.slice(match.index + match[0].length);
    }
    if (rest) text(parent, rest);
  }

  function cells(line) {
    var out = [];
    var cell = '';
    var inCode = false;
    var row = line.trim().replace(/^\|/, '');
    for (var i = 0; i < row.length; i += 1) {
      var c = row[i];
      if (c === '\\' && row[i + 1] === '|') {
        cell += '|';
        i += 1;
      } else if (c === '|' && !inCode) {
        out.push(cell.trim());
        cell = '';
      } else {
        if (c === '`') inCode = !inCode;
        cell += c;
      }
    }
    if (cell.trim()) out.push(cell.trim());
    return out;
  }

  function isTable(lines, i) {
    return lines[i].indexOf('|') !== -1 && i + 1 < lines.length &&
      lines[i + 1].indexOf('|') !== -1 && TABLE_RULE.test(lines[i + 1]);
  }

  function startsBlock(lines, i) {
    var line = lines[i];
    return FENCE.test(line) || HEADING.test(line) || RULE.test(line) ||
      ITEM.test(line) || QUOTE.test(line) || isTable(lines, i);
  }

  function indentOf(line) {
    return line.length - line.replace(/^\s+/, '').length;
  }

  function codeBlock(parent, lines, i) {
    var open = FENCE.exec(lines[i]);
    var indent = open[1].length;
    var close = new RegExp('^\\s*' + open[2][0] + '{' + open[2].length + ',}\\s*$');
    var body = [];
    for (i += 1; i < lines.length && !close.test(lines[i]); i += 1) {
      body.push(lines[i].slice(Math.min(indent, indentOf(lines[i]))));
    }
    var pre = make('pre', parent);
    pre.tabIndex = 0;
    make('code', pre).textContent = body.join('\n');
    return i + 1;
  }

  function table(parent, lines, i) {
    var wrap = make('div', parent);
    wrap.className = 'vibe-table';
    wrap.tabIndex = 0;
    var node = make('table', wrap);
    var head = make('tr', make('thead', node));
    var names = cells(lines[i]);
    names.forEach(function (value) {
      var th = make('th', head);
      th.scope = 'col';
      inline(th, value);
    });
    var body = make('tbody', node);
    for (i += 2; i < lines.length && lines[i].indexOf('|') !== -1 && lines[i].trim(); i += 1) {
      var values = cells(lines[i]);
      var tr = make('tr', body);
      for (var c = 0; c < names.length; c += 1) inline(make('td', tr), values[c] || '');
    }
    return i;
  }

  function list(parent, lines, i, depth) {
    var first = ITEM.exec(lines[i]);
    var indent = first[1].length;
    var ordered = /\d/.test(first[2]);
    var node = make(ordered ? 'ol' : 'ul', parent);
    if (ordered && parseInt(first[2], 10) !== 1) node.start = parseInt(first[2], 10);

    while (i < lines.length) {
      var item = ITEM.exec(lines[i]);
      if (!item || item[1].length !== indent || /\d/.test(item[2]) !== ordered || RULE.test(lines[i])) break;
      var offset = indent + item[2].length + item[3].length;
      var body = [item[4]];
      var blank = false;
      for (i += 1; i < lines.length; i += 1) {
        var line = lines[i];
        if (!line.trim()) {
          blank = true;
          body.push('');
        } else if (indentOf(line) > indent) {
          body.push(line.slice(Math.min(offset, indentOf(line))));
          blank = false;
        } else if (!blank && !startsBlock(lines, i)) {
          body.push(line);
        } else {
          break;
        }
      }
      var li = make('li', node);
      blocks(li, body, depth + 1);
      // Keep simple lists tight: no paragraph margin around the item's first line.
      var p = li.firstChild;
      if (p && p.nodeName === 'P') {
        while (p.firstChild) li.insertBefore(p.firstChild, p);
        li.removeChild(p);
      }
    }
    return i;
  }

  function blocks(parent, lines, depth) {
    var i = 0;
    if (depth > 8) {
      text(parent, lines.join('\n'));
      return;
    }
    while (i < lines.length) {
      var line = lines[i];
      var heading;
      if (!line.trim()) {
        i += 1;
      } else if (FENCE.test(line)) {
        i = codeBlock(parent, lines, i);
      } else if ((heading = HEADING.exec(line))) {
        // Shift down two levels: the page already uses h1 and h2.
        inline(make('h' + Math.min(6, heading[1].length + 2), parent), heading[2]);
        i += 1;
      } else if (RULE.test(line)) {
        make('hr', parent);
        i += 1;
      } else if (isTable(lines, i)) {
        i = table(parent, lines, i);
      } else if (ITEM.test(line)) {
        i = list(parent, lines, i, depth);
      } else if (QUOTE.test(line)) {
        var quoted = [];
        for (; i < lines.length && QUOTE.test(lines[i]); i += 1) quoted.push(lines[i].replace(QUOTE, ''));
        blocks(make('blockquote', parent), quoted, depth + 1);
      } else {
        var para = [line.trim()];
        for (i += 1; i < lines.length && lines[i].trim() && !startsBlock(lines, i); i += 1) para.push(lines[i].trim());
        inline(make('p', parent), para.join(' '));
      }
    }
  }

  function markdown(source) {
    var root = document.createElement('div');
    root.className = 'vibe-md';
    var body = String(source || '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
    blocks(root, body.split('\n'), 0);
    return root;
  }

  var el = Vibe.el;
  var listNode = document.getElementById('list');
  var detail = document.getElementById('detail');
  var status = document.getElementById('status');
  var names = [];
  var latest = 0; // only the newest request may draw

  function selected() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch (error) {
      return location.hash.slice(1);
    }
  }

  function announce(message) {
    status.textContent = message;
  }

  function show(node) {
    detail.textContent = '';
    detail.appendChild(node);
  }

  function errorCard(message, retry) {
    return el('div', { class: 'vibe-card vibe-error' },
      el('p', { role: 'alert' }, message),
      el('button', { type: 'button', onClick: retry }, 'Try again'));
  }

  function doc(title, source, open) {
    return el('details', { class: 'vibe-card vibe-doc', open: open },
      el('summary', {}, title),
      markdown(source));
  }

  function draw(skill) {
    var example = '/skills/' + encodeURIComponent(skill.name) + '/example.html';
    show(el('div', { class: 'vibe-stack' },
      el('div', {},
        el('h2', {}, skill.name),
        el('span', { class: 'vibe-badge' }, skill.group)),
      el('p', {}, skill.description),
      skill.hasExample
        ? el('div', { class: 'vibe-stack' },
          el('div', { class: 'vibe-row' },
            el('h3', {}, 'Example'),
            el('a', { href: example, target: '_blank', rel: 'noopener' }, 'Open in a new tab')),
          el('iframe', { class: 'vibe-frame', src: example, title: 'Example for ' + skill.name }))
        : el('p', { class: 'vibe-note' }, 'This skill has no example.'),
      skill.skillMd
        ? doc('SKILL.md', skill.skillMd, true)
        : el('p', { class: 'vibe-note' }, 'SKILL.md is empty.'),
      skill.referenceMd
        ? doc('reference.md', skill.referenceMd, false)
        : el('p', { class: 'vibe-note' }, 'This skill has no reference.md.')));
  }

  function markCurrent(name) {
    Array.prototype.forEach.call(listNode.querySelectorAll('a'), function (link) {
      if (link.getAttribute('data-name') === name) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function select(move) {
    if (!names.length) return;
    var name = selected() || names[0];
    var ticket = ++latest;
    markCurrent(name);
    detail.removeAttribute('aria-busy');
    if (names.indexOf(name) === -1) {
      show(el('p', { class: 'vibe-card' }, 'There is no skill called "' + name + '". Choose one from the list.'));
      announce('No skill with that name.');
      return;
    }
    show(el('p', { class: 'vibe-loading' }, 'Loading ' + name));
    announce('Loading ' + name + '.');
    Vibe.api('GET', '/api/skill/' + encodeURIComponent(name)).then(function (skill) {
      if (ticket !== latest) return;
      draw(skill);
      announce(name + ' loaded.');
      if (move) {
        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
        if (window.matchMedia('(max-width: 720px)').matches) detail.scrollIntoView({ block: 'start' });
      }
    }).catch(function (error) {
      if (ticket !== latest) return;
      show(errorCard('Could not load ' + name + '. ' + error.message, function () { select(move); }));
      announce('Could not load ' + name + '.');
    });
  }

  function drawList(skills) {
    var groups = ['Motion', 'Visual design'];
    skills.forEach(function (skill) {
      if (groups.indexOf(skill.group) === -1) groups.push(skill.group);
    });
    listNode.textContent = '';
    names = [];
    groups.forEach(function (group) {
      var members = skills.filter(function (skill) { return skill.group === group; });
      if (!members.length) return;
      listNode.appendChild(el('ul', { class: 'vibe-list' },
        el('li', {}, el('h2', {}, group + ' (' + members.length + ')')),
        members.map(function (skill) {
          names.push(skill.name);
          return el('li', {}, el('a', {
            class: 'vibe-list-link',
            href: '#' + encodeURIComponent(skill.name),
            'data-name': skill.name
          }, skill.name));
        })));
    });
  }

  function loadList() {
    listNode.textContent = '';
    listNode.appendChild(el('p', { class: 'vibe-loading' }, 'Loading skills'));
    detail.textContent = '';
    Vibe.api('GET', '/api/state').then(function (state) {
      var skills = state.skills || [];
      if (!skills.length) {
        listNode.textContent = '';
        show(el('p', { class: 'vibe-card' }, 'No skills were found. Reinstall Vibe UI and try again.'));
        announce('No skills were found.');
        return;
      }
      drawList(skills);
      select(!!selected()); // a link to one skill goes straight to it
    }).catch(function (error) {
      listNode.textContent = '';
      show(errorCard('Could not load the skills. ' + error.message, loadList));
      announce('Could not load the skills.');
    });
  }

  window.addEventListener('hashchange', function () { select(true); });
  loadList();
})();
