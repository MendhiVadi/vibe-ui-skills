'use strict';

// Home / Setup page: one card per tool, with install, update and remove.
(function () {
  var el = Vibe.el;
  var byId = function (id) { return document.getElementById(id); };

  var tools = [];
  var results = {}; // tool id -> results of the last action on that tool
  var failures = {}; // tool id -> why the last action on that tool did not work
  var busy = null; // key of the running action, or null
  var stopped = false;

  var WORDS = {
    installed: 'installed',
    updated: 'updated',
    unchanged: 'already up to date',
    removed: 'removed',
    skipped: 'skipped',
    error: 'failed'
  };

  function announce(text) {
    byId('status').textContent = text;
  }

  function showNotice(text) {
    var notice = byId('notice');
    notice.textContent = text || '';
    notice.hidden = !text;
  }

  function installedCount(tool) {
    return tool.current + tool.outdated;
  }

  function countText(tool) {
    var parts = [installedCount(tool) + ' of ' + tool.total + ' installed'];
    if (tool.outdated > 0) {
      parts.unshift(tool.outdated + (tool.outdated === 1 ? ' needs updating' : ' need updating'));
    }
    if (tool.foreign > 0) {
      parts.push(tool.foreign + (tool.foreign === 1 ? ' folder' : ' folders') + ' not made by Vibe UI, left alone');
    }
    return parts.join(', ');
  }

  function sharedWith(tool) {
    if (!tool.dir) return [];
    return tools.filter(function (other) { return other.id !== tool.id && other.dir === tool.dir; })
      .map(function (other) { return other.label; });
  }

  function sharedIds(ids) {
    var dirs = tools.filter(function (t) { return t.dir && ids.indexOf(t.id) !== -1; }).map(function (t) { return t.dir; });
    return tools.filter(function (t) { return ids.indexOf(t.id) !== -1 || dirs.indexOf(t.dir) !== -1; })
      .map(function (t) { return t.id; });
  }

  function actionButton(key, label, busyLabel, className, ariaLabel, onClick) {
    var running = busy === key;
    return el('button', {
      type: 'button',
      class: className,
      disabled: busy !== null || stopped,
      'aria-busy': running ? 'true' : null,
      'aria-label': running ? null : ariaLabel,
      'data-key': key,
      onClick: onClick
    }, running ? busyLabel : label);
  }

  function resultMessage(r) {
    // The install library words this for the command line; a web page has a button instead.
    if (r.action === 'skipped' && /--force/.test(r.message)) {
      return 'A folder with this name was not made by Vibe UI, so it was left alone. Press Replace to overwrite it';
    }
    return r.message;
  }

  function replace(tool) {
    var shared = sharedWith(tool);
    var question = 'Replace ' + (tool.foreign === 1 ? 'the folder' : 'the ' + tool.foreign + ' folders') + ' in ' + tool.dir +
      ' that Vibe UI did not make? Anything in ' + (tool.foreign === 1 ? 'it' : 'them') + ' is deleted for good.' +
      (shared.length ? ' This folder is also used by ' + shared.join(', ') + '.' : '');
    if (window.confirm(question)) run('replace', tool);
  }

  function resultList(list) {
    return el('ul', { class: 'vibe-results', tabindex: '0', 'aria-label': 'Results of the last action' },
      list.map(function (r) {
        var text = (r.skill ? r.skill + ': ' : '') + (WORDS[r.action] || r.action);
        if (r.message && (r.action === 'error' || r.action === 'skipped')) text += '. ' + resultMessage(r);
        return el('li', { class: r.action === 'error' ? 'vibe-result-error' : null }, text);
      }));
  }

  function card(tool) {
    var shared = sharedWith(tool);
    var buttons = [];
    if (tool.dir) {
      if (tool.missing > 0) {
        buttons.push(actionButton('install:' + tool.id, 'Install', 'Installing', 'vibe-primary',
          'Install skills into ' + tool.label, function () { run('install', tool); }));
      }
      if (tool.outdated > 0) {
        buttons.push(actionButton('update:' + tool.id, 'Update', 'Updating', 'vibe-primary',
          'Update skills in ' + tool.label, function () { run('update', tool); }));
      }
      if (tool.foreign > 0) {
        buttons.push(actionButton('replace:' + tool.id, 'Replace', 'Replacing', 'vibe-danger',
          'Replace the folders in ' + tool.label + ' that Vibe UI did not make', function () { replace(tool); }));
      }
      if (installedCount(tool) > 0) {
        buttons.push(actionButton('remove:' + tool.id, 'Remove', 'Removing', 'vibe-danger',
          'Remove skills from ' + tool.label + (shared.length ? ' and the other tools that share its folder' : ''),
          function () { run('remove', tool); }));
      }
    }

    return el('article', { class: 'vibe-card vibe-stack', tabindex: '-1', 'data-tool': tool.id },
      el('div', { class: 'vibe-row' },
        el('h3', {}, tool.label),
        el('span', { class: tool.detected ? 'vibe-badge vibe-badge-ok' : 'vibe-badge' },
          tool.detected ? 'Detected' : 'Not found on this computer')),
      tool.dir
        ? el('p', { class: 'vibe-path' }, tool.dir)
        : el('p', { class: 'vibe-note' }, 'This tool has no folder for skills that apply to every project.'),
      shared.length ? el('p', { class: 'vibe-dim vibe-small' }, 'Folder shared with ' + shared.join(', ') + '.') : null,
      tool.dir ? el('p', {}, countText(tool)) : null,
      tool.confirmed === false
        ? el('p', { class: 'vibe-note vibe-note-warn' }, 'Unconfirmed: this folder has not been checked against official documentation.')
        : null,
      installedCount(tool) > 0 && tool.after ? el('p', { class: 'vibe-note' }, tool.after) : null,
      buttons.length ? el('div', { class: 'vibe-row' }, buttons) : null,
      shared.length && installedCount(tool) > 0
        ? el('p', { class: 'vibe-dim vibe-small' }, 'Removing here also removes the skills from the other tools that share this folder.')
        : null,
      failures[tool.id] ? el('p', { class: 'vibe-note vibe-note-warn' }, failures[tool.id]) : null,
      /^https:\/\//.test(tool.docs || '')
        ? el('p', { class: 'vibe-small' }, el('a', { href: tool.docs, target: '_blank', rel: 'noopener noreferrer' }, 'Official documentation'))
        : null,
      results[tool.id] ? resultList(results[tool.id]) : null);
  }

  function detectedIds() {
    return tools.filter(function (t) { return t.detected && t.dir; }).map(function (t) { return t.id; });
  }

  function render() {
    var sorted = tools.slice().sort(function (a, b) { return (b.detected ? 1 : 0) - (a.detected ? 1 : 0); });
    var box = byId('tools');
    box.textContent = '';
    if (!sorted.length) box.appendChild(el('p', { class: 'vibe-card vibe-dim' }, 'No supported tools are listed.'));
    sorted.forEach(function (tool) { box.appendChild(card(tool)); });

    var ids = detectedIds();
    var all = byId('install-all');
    all.disabled = busy !== null || stopped || ids.length === 0;
    if (busy === 'all') {
      all.setAttribute('aria-busy', 'true');
      all.textContent = 'Installing';
    } else {
      all.removeAttribute('aria-busy');
      all.textContent = 'Install into every detected tool';
    }
    byId('all-note').textContent = ids.length
      ? ids.length + (ids.length === 1 ? ' tool detected' : ' tools detected')
      : 'No tools were detected. You can still install into one below.';
    byId('stop').disabled = busy !== null || stopped;
  }

  function load() {
    return Vibe.api('GET', '/api/state').then(function (state) {
      tools = state.tools || [];
      byId('load').hidden = true;
      byId('content').hidden = false;
      render();
    });
  }

  function firstLoad() {
    var box = byId('load');
    box.className = 'vibe-loading';
    box.textContent = 'Looking for tools on this computer';
    box.hidden = false;
    load().catch(function (error) {
      box.className = 'vibe-card vibe-error';
      box.textContent = '';
      box.appendChild(el('p', { role: 'alert' }, 'Could not load your tools. ' + error.message));
      box.appendChild(el('button', { type: 'button', onClick: firstLoad }, 'Try again'));
    });
  }

  function summary(list) {
    var counts = {};
    list.forEach(function (r) { counts[r.action] = (counts[r.action] || 0) + 1; });
    var parts = Object.keys(counts).map(function (action) {
      return counts[action] + ' ' + (WORDS[action] || action);
    });
    return parts.length ? 'Finished: ' + parts.join(', ') + '.' : 'Finished. Nothing needed changing.';
  }

  // kind: 'install' | 'update' | 'replace' | 'remove'. tool is null for "every detected tool".
  function run(kind, tool) {
    if (busy !== null || stopped) return;
    var ids = tool ? [tool.id] : detectedIds();
    if (!ids.length) return;
    busy = tool ? kind + ':' + tool.id : 'all';
    showNotice('');
    var doing = { install: 'Installing', update: 'Updating', replace: 'Replacing', remove: 'Removing' };
    announce(doing[kind] + ' skills.');
    sharedIds(ids).forEach(function (id) {
      delete results[id];
      delete failures[id];
    });
    var alsoFrom = kind === 'remove' && tool ? sharedWith(tool) : [];
    render();

    var path = kind === 'remove' ? '/api/uninstall' : '/api/install';
    var failure = '';
    var body = { tools: ids };
    if (kind === 'replace') body.force = true;
    Vibe.api('POST', path, body).then(function (reply) {
      var list = reply.results || [];
      list.forEach(function (r) {
        var id = r.tool && r.tool.id ? r.tool.id : r.tool;
        if (!results[id]) results[id] = [];
        results[id].push(r);
      });
      announce(summary(list) + (alsoFrom.length
        ? ' This also applies to ' + alsoFrom.join(', ') + ', which share the folder.'
        : ''));
    }).catch(function (error) {
      failure = 'That did not work. ' + error.message;
    }).then(load).catch(function (error) {
      failure = failure || 'The list could not be refreshed. ' + error.message;
    }).then(function () {
      busy = null;
      if (failure && tool) failures[tool.id] = failure;
      render();
      if (failure) {
        showNotice(failure);
        announce(failure);
        if (tool) Vibe.toast(failure);
        else byId('notice').scrollIntoView({ block: 'nearest' });
      }
      // The button that was pressed may be gone or redrawn, so put the keyboard position back.
      if (!document.activeElement || document.activeElement === document.body) {
        var target = tool ? document.querySelector('[data-tool="' + tool.id + '"]') : byId('install-all');
        if (target) target.focus();
      }
    });
  }

  function stop() {
    if (busy !== null || stopped) return;
    var button = byId('stop');
    busy = 'stop';
    render();
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Stopping';
    announce('Stopping the local site.');
    Vibe.api('POST', '/api/shutdown').then(function () {
      stopped = true;
      byId('stopped').hidden = false;
      button.textContent = 'Stopped';
      announce('The local site has stopped.');
    }).catch(function (error) {
      button.textContent = 'Stop the local site';
      announce('Could not stop the site. ' + error.message);
      Vibe.toast('Could not stop the site. ' + error.message);
    }).then(function () {
      button.removeAttribute('aria-busy');
      busy = null;
      render();
    });
  }

  byId('install-all').addEventListener('click', function () { run('install', null); });
  byId('stop').addEventListener('click', stop);
  firstLoad();
})();
