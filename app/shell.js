'use strict';

// App shell shared by every page: the global Vibe, the app bar, /voice.js, the assistant and gallery deep links.
(function () {
  if (window.Vibe) return;

  var tokenPromise = null;

  function request(path, options) {
    return fetch(path, options).catch(function () {
      throw new Error('The local site is not answering. Open Vibe UI again: double-click start.cmd (Windows) or start.command (macOS), or run start.sh (Linux), then reload this page.');
    });
  }

  function readJson(res) {
    return res.json().catch(function () { return null; }).then(function (data) {
      if (!res.ok || (data && data.error)) {
        var error = new Error((data && data.error) || 'The request failed (status ' + res.status + ').');
        error.status = res.status;
        throw error;
      }
      if (data === null) throw new Error('The local site sent a reply that could not be read.');
      return data;
    });
  }

  function token() {
    if (!tokenPromise) {
      tokenPromise = request('/api/session').then(readJson).then(function (s) { return s.token; });
      tokenPromise.catch(function () { tokenPromise = null; });
    }
    return tokenPromise;
  }

  // path may be '/api/state' or just '/state'. A Blob body (audio) is sent as it is.
  function api(method, path, body) {
    var verb = String(method || 'GET').toUpperCase();
    var url = path.indexOf('/api/') === 0 ? path : '/api/' + path.replace(/^\/+/, '');

    function send(retry) {
      return token().then(function (value) {
        var options = { method: verb, headers: { 'X-Vibe-Token': value }, credentials: 'same-origin' };
        if (body instanceof Blob) {
          options.body = body;
          if (body.type) options.headers['Content-Type'] = body.type;
        } else if (body !== undefined && body !== null) {
          options.body = JSON.stringify(body);
          options.headers['Content-Type'] = 'application/json';
        }
        return request(url, options).then(readJson).catch(function (error) {
          // The server makes a new token each time it starts, so fetch it again once.
          if (retry && error.status === 403 && verb !== 'GET') {
            tokenPromise = null;
            return send(false);
          }
          throw error;
        });
      });
    }
    return send(true);
  }

  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(node, c); });
    else node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'class' || key === 'className') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.indexOf('on') === 0) {
        if (typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
      } else node.setAttribute(key, value === true ? '' : String(value));
    });
    for (var i = 2; i < arguments.length; i += 1) append(node, arguments[i]);
    return node;
  }

  var toastNode = null;
  var toastTimer = 0;

  function toastRegion() {
    if (!toastNode && document.body) {
      toastNode = el('div', { class: 'vibe-toast', role: 'status' });
      document.body.appendChild(toastNode);
    }
    return toastNode;
  }

  function toast(text) {
    var node = toastRegion();
    if (!node) return;
    node.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.textContent = ''; }, 4000);
  }

  window.Vibe = { api: api, toast: toast, el: el };

  var onGallery = location.pathname.indexOf('/gallery/') === 0;

  function activePath() {
    if (onGallery) return '/gallery/index.html';
    return location.pathname === '/index.html' ? '/' : location.pathname;
  }

  function buildBar() {
    var current = activePath();
    var links = [['/', 'Home'], ['/inspo/landing.html', 'Inspiration'], ['/skills.html', 'Skills'], ['/gallery/index.html', 'Gallery'], ['/settings.html', 'Settings']];
    var bar = el('header', { class: 'vibe-bar' },
      el('a', { class: 'vibe-brand', href: '/' }, 'Vibe UI'),
      el('nav', { class: 'vibe-nav', 'aria-label': 'Vibe UI' }, links.map(function (link) {
        return el('a', {
          class: 'vibe-nav-link',
          href: link[0],
          'aria-current': link[0] === current ? 'page' : null
        }, link[1]);
      })),
      el('div', { class: 'vibe-bar-tools' }));
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // If a script is missing its tag simply fails to load and the page carries on.
  function loadScript(src) {
    var script = el('script', { src: src });
    script.async = false; // run in the order added
    document.body.appendChild(script);
  }

  function loadExtras() {
    document.head.appendChild(el('link', { rel: 'stylesheet', href: '/assistant.css' }));
    loadScript('/voice.js');
    loadScript('/assistant.js');
  }

  var targetTimer = 0;
  var marked = null;

  function hashId() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch (error) {
      return '';
    }
  }

  // Gallery pages build their tiles with script, so wait for the named one to appear.
  function showTarget() {
    var id = hashId();
    var tries = 0;
    clearTimeout(targetTimer);
    if (marked) marked.classList.remove('vibe-target');
    marked = null;
    if (!id) return;
    (function look() {
      var node = document.getElementById(id);
      if (!node) {
        tries += 1;
        if (tries < 60) targetTimer = setTimeout(look, 100);
        return;
      }
      // assistant.js highlights tiles itself; this outline is for when it did not load.
      if (window.vibeAssistantDeepLinks && node.classList.contains('tile')) return;
      targetTimer = setTimeout(function () {
        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        node.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
        node.classList.add('vibe-target');
        marked = node;
        targetTimer = setTimeout(function () { node.classList.remove('vibe-target'); }, 2000);
      }, 100);
    })();
  }

  // Stops the browser asking for /favicon.ico on pages that declare no icon.
  function addIcon() {
    if (!document.querySelector('link[rel~="icon"]')) document.head.appendChild(el('link', { rel: 'icon', href: 'data:,' }));
  }

  function start() {
    addIcon();
    buildBar();
    toastRegion();
    loadExtras();
    if (onGallery) {
      window.addEventListener('hashchange', showTarget);
      if (document.readyState === 'complete') showTarget();
      else window.addEventListener('load', showTarget);
    }
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
