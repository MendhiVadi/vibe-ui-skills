/* Search box and microphone button for the Vibe UI app bar. */
(function () {
  'use strict';

  if (window.vibeVoiceLoaded) return;
  window.vibeVoiceLoaded = true;

  var MAX_SECONDS = 20;
  var MIME_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];

  var CSS = [
    '.vibe-voice{position:relative;display:flex;align-items:center;gap:6px;min-width:0;max-width:420px;flex:1 1 220px;text-align:left}',
    '.vibe-voice *{box-sizing:border-box}',
    '.vibe-voice [hidden]{display:none !important}',
    '.vibe-voice .vibe-voice-input{flex:1 1 auto;width:100%;min-width:0;height:40px;margin:0;padding:6px 10px;font:inherit;font-size:16px;color:#191a1d;background:#ffffff;border:1px solid #6b6e76;border-radius:8px}',
    '.vibe-voice button{flex:0 0 auto;min-width:40px;height:40px;margin:0;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;font:inherit;font-size:14px;font-weight:600;color:#191a1d;background:#ffffff;border:1px solid #6b6e76;border-radius:8px;cursor:pointer}',
    '.vibe-voice .vibe-voice-mic[data-recording="true"]{color:#ffffff;background:#9a3412;border-color:#9a3412}',
    '.vibe-voice button[aria-disabled="true"]{opacity:.5;cursor:default}',
    '.vibe-voice input:focus-visible,.vibe-voice button:focus-visible,.vibe-voice a:focus-visible{outline:3px solid #2f5bea;outline-offset:2px}',
    '.vibe-voice .vibe-voice-panel{position:absolute;top:calc(100% + 8px);left:0;z-index:10000;max-height:70vh;overflow:auto;padding:12px;color:#191a1d;background:#ffffff;border:1px solid #dcd8cf;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.18);font-size:14px;line-height:1.45;overflow-wrap:anywhere}',
    '.vibe-voice .vibe-voice-message{margin:0;font-weight:600}',
    '.vibe-voice .vibe-voice-extra{margin:8px 0 0}',
    '.vibe-voice .vibe-voice-panel a{color:#2449c4}',
    '.vibe-voice .vibe-voice-list{list-style:none;margin:8px 0 0;padding:0}',
    '.vibe-voice .vibe-voice-item{margin:0;padding:10px 0;border-top:1px solid #dcd8cf}',
    '.vibe-voice .vibe-voice-link{display:block;font-weight:700}',
    '.vibe-voice .vibe-voice-text{display:block;color:#191a1d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.vibe-voice .vibe-voice-meta{display:block;color:#5c5f66;font-size:12px}',
    '.vibe-voice .vibe-voice-panel button{height:32px;margin-top:6px;font-size:13px}',
    '.vibe-voice .vibe-voice-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
  ].join('\n');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function request(url, options) {
    return fetch(url, options).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok || data.error) {
          throw new Error(data.error || 'The local site answered with error ' + response.status + '.');
        }
        return data;
      });
    }, function () {
      throw new Error('The local site is not responding. Open Vibe UI again: double-click start.cmd (Windows) or start.command (macOS), or run start.sh (Linux), then reload this page.');
    });
  }

  function get(path) {
    if (window.Vibe && typeof window.Vibe.api === 'function') return window.Vibe.api('GET', path);
    return request(path);
  }

  function pickMimeType() {
    if (typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
    for (var i = 0; i < MIME_TYPES.length; i++) {
      if (window.MediaRecorder.isTypeSupported(MIME_TYPES[i])) return MIME_TYPES[i];
    }
    return '';
  }

  // Gallery pages are not skill names, and a few pages hold patterns from two skills.
  var PAGE_SKILLS = {
    icons: 'icon-state-motion',
    controls: 'control-feedback-motion',
    transitions: 'state-swap-transitions',
    'numbers-loaders': 'loader-motion',
    'pointer-scroll': 'pointer-reactive-motion',
    vocabulary: 'motion-vocabulary',
    'thinking-features': 'ui-craft-checklist',
    styles: 'visual-styles',
    textures: 'surface-textures',
    'textures-reels': 'surface-textures',
    'textures-optical': 'surface-textures',
    colours: 'colour-palettes',
    'colours-reels': 'colour-palettes',
    'colours-screens': 'colour-palettes'
  };
  var TILE_SKILLS = [
    ['form-feedback-motion', /^controls#t-(submit|rewrite|slots|fieldok|loading|shake)$/],
    ['mobile-nav-motion', /^transitions#t-m-/],
    ['layout-continuity-motion', /^transitions#t-(sort|delete|drag|expand|direction|interrupt|shared|reflow)$/],
    ['ui-craft-checklist', /^transitions#t-r3-(concentric|alphaborder|oklchpal|oklchgrad|iconweight|maskfade|darkdepth|dvh|multiply)$/],
    ['number-change-motion', /^numbers-loaders#t-(countup|odo|flip|slot|roll|push|pop|retype|stagger|ring|prog|gauge|delta|bars|spark|big|badge|rate|dial)$/],
    ['web-scroll-effects', /^pointer-scroll#t-(s-|r3-tm-|(follow|swap|flood|depth|wipe|menu|grain|shatter|silk|flash|pond|trail)$)/],
    ['loader-motion', /^thinking-features#t-ai-/]
  ];

  function skillFor(url) {
    var match = /\/gallery\/([^#?]+?)\.html(?:#(.*))?$/.exec(url || '');
    if (!match) return 'motion-vocabulary';
    var tile = match[1] + '#' + (match[2] || '');
    for (var i = 0; i < TILE_SKILLS.length; i++) {
      if (TILE_SKILLS[i][1].test(tile)) return TILE_SKILLS[i][0];
    }
    return PAGE_SKILLS[match[1]] || 'motion-vocabulary';
  }

  function toast(text) {
    if (window.Vibe && typeof window.Vibe.toast === 'function') window.Vibe.toast(text);
  }

  function copyWithSelection(text) {
    var area = el('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    area.remove();
    return copied;
  }

  function build(host) {
    var style = el('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var root = el('div', 'vibe-voice');
    root.setAttribute('role', 'search');

    var input = el('input', 'vibe-voice-input');
    input.type = 'search';
    input.placeholder = 'Describe what you want';
    input.setAttribute('aria-label', 'Describe what you want');
    input.setAttribute('autocomplete', 'off');

    var mic = el('button', 'vibe-voice-mic');
    mic.type = 'button';

    var panel = el('div', 'vibe-voice-panel');
    panel.id = 'vibe-voice-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Search results');
    input.setAttribute('aria-controls', panel.id);

    var announcer = el('div', 'vibe-voice-sr');
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', 'polite');

    root.appendChild(input);
    root.appendChild(mic);
    root.appendChild(panel);
    root.appendChild(announcer);
    host.appendChild(root);

    // phase: idle | asking | recording | sending
    var phase = 'idle';
    var sequence = 0;
    var searchTimer = null;
    var clock = null;
    var recorder = null;
    var stream = null;

    function setPhase(next) {
      phase = next;
      var recording = next === 'recording';
      mic.setAttribute('data-recording', String(recording));
      mic.textContent = recording ? 'Stop' : 'Mic';
      // Not the disabled attribute: that would drop keyboard focus while the clip is sent.
      if (next === 'sending') mic.setAttribute('aria-disabled', 'true');
      else mic.removeAttribute('aria-disabled');
      var label = 'Search by voice';
      if (recording) label = 'Stop recording and search';
      if (next === 'asking') label = 'Cancel the microphone request';
      if (next === 'sending') label = 'Sending your recording';
      mic.setAttribute('aria-label', label);
      mic.title = label;
    }

    function position() {
      if (panel.hidden) return;
      var box = root.getBoundingClientRect();
      var viewport = document.documentElement.clientWidth;
      var width = Math.min(420, viewport - 16);
      var left = Math.max(8, Math.min(box.right - width, viewport - 8 - width));
      panel.style.width = width + 'px';
      panel.style.left = (left - box.left) + 'px';
    }

    function openPanel(message, extra, spoken) {
      if (panel.contains(document.activeElement)) mic.focus();
      panel.textContent = '';
      panel.appendChild(el('p', 'vibe-voice-message', message));
      if (extra) panel.appendChild(extra);
      panel.hidden = false;
      announcer.textContent = spoken || message;
      position();
    }

    function releaseMicrophone() {
      clearInterval(clock);
      clock = null;
      if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }

    // Drops whatever is in progress: a pending search, permission request, recording or upload.
    function cancel() {
      sequence++;
      clearTimeout(searchTimer);
      if (recorder && recorder.state !== 'inactive') {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        try { recorder.stop(); } catch (error) { /* already stopped */ }
      }
      recorder = null;
      releaseMicrophone();
      setPhase('idle');
    }

    function close() {
      cancel();
      panel.hidden = true;
      announcer.textContent = '';
    }

    function fail(message, extra) {
      releaseMicrophone();
      recorder = null;
      setPhase('idle');
      openPanel(message, extra);
    }

    function promptFor(result) {
      if (result.type === 'skill') return 'Use the ' + result.name + ' skill.';
      var prompt = 'Use the ' + skillFor(result.url) + ' pattern "' + result.name + '".';
      return result.text ? prompt + ' ' + result.text : prompt;
    }

    function copyPrompt(text) {
      function done(copied) {
        var message = copied ? 'Prompt copied: ' + text : 'Copying did not work. The prompt is: ' + text;
        announcer.textContent = message;
        if (copied) toast('Prompt copied');
        else openPanel(message);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { done(true); },
          function () { done(copyWithSelection(text)); }
        );
      } else {
        done(copyWithSelection(text));
      }
    }

    function resultItem(result) {
      var item = el('li', 'vibe-voice-item');
      var link = el('a', 'vibe-voice-link', result.name);
      var url = String(result.url || '');
      link.href = url.charAt(0) === '/' && url.charAt(1) !== '/' ? url : '#';
      link.addEventListener('click', function () { panel.hidden = true; });
      item.appendChild(link);
      if (result.text) {
        var line = el('span', 'vibe-voice-text', result.text);
        line.title = result.text;
        item.appendChild(line);
      }
      var kind = result.type === 'skill' ? 'Skill' : 'Pattern';
      var page = result.type === 'skill' ? result.group : (/\/gallery\/([^#?]+?)\.html/.exec(url) || [])[1];
      item.appendChild(el('span', 'vibe-voice-meta', page ? kind + ', ' + page : kind));
      var copy = el('button', 'vibe-voice-copy', 'Copy prompt');
      copy.type = 'button';
      copy.setAttribute('aria-label', 'Copy prompt for ' + result.name);
      copy.addEventListener('click', function () { copyPrompt(promptFor(result)); });
      item.appendChild(copy);
      return item;
    }

    function showResults(query, results) {
      if (!results || !results.length) {
        openPanel('Nothing found for "' + query + '". Try other words.');
        return;
      }
      var list = el('ul', 'vibe-voice-list');
      results.forEach(function (result) { list.appendChild(resultItem(result)); });
      var count = results.length === 1 ? '1 result' : results.length + ' results';
      openPanel(count + ' for "' + query + '"', list);
    }

    function search(query) {
      var mine = ++sequence;
      get('/api/search?q=' + encodeURIComponent(query)).then(function (data) {
        if (mine === sequence) showResults(query, data.results);
      }).catch(function (error) {
        if (mine === sequence) openPanel((error && error.message) || 'Search did not work. Try again.');
      });
    }

    function send(blob, type) {
      var mine = ++sequence;
      setPhase('sending');
      openPanel('Sending your recording.');
      // A fresh token each time, so a restarted local site does not leave the page with a stale one.
      request('/api/session').then(function (session) {
        if (mine !== sequence) return null;
        return request('/api/voice/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': type, 'X-Vibe-Token': session.token },
          body: blob
        });
      }).then(function (data) {
        if (mine !== sequence || !data) return;
        setPhase('idle');
        var text = String(data.text || '').trim();
        if (!text) {
          openPanel('No words were heard. Press Mic and try again, a little closer to the microphone.');
          return;
        }
        input.value = text;
        showResults(text, data.results);
      }).catch(function (error) {
        if (mine === sequence) fail((error && error.message) || 'The recording could not be sent. Try again.');
      });
    }

    function stopRecording() {
      if (recorder && recorder.state !== 'inactive') {
        clearInterval(clock);
        setPhase('sending');
        openPanel('Sending your recording.');
        recorder.stop();
      }
    }

    function record(media) {
      var mimeType = pickMimeType();
      var chunks = [];
      stream = media;
      recorder = new window.MediaRecorder(media, mimeType ? { mimeType: mimeType } : undefined);
      recorder.ondataavailable = function (event) {
        if (event.data && event.data.size) chunks.push(event.data);
      };
      recorder.onerror = function () {
        cancel();
        openPanel('Recording stopped because of a microphone problem. Try again.');
      };
      recorder.onstop = function () {
        // The server takes the plain type, without the codecs part.
        var type = (recorder.mimeType || mimeType || (chunks[0] && chunks[0].type) || 'audio/webm').split(';')[0];
        releaseMicrophone();
        recorder = null;
        var blob = new Blob(chunks, { type: type });
        if (!blob.size) {
          fail('Nothing was recorded. Press Mic and try again.');
          return;
        }
        send(blob, type);
      };
      recorder.start();
      setPhase('recording');

      var started = Date.now();
      var extra = el('div', 'vibe-voice-extra');
      var timer = el('p', '', '0 seconds of ' + MAX_SECONDS);
      var stop = el('button', '', 'Stop and search');
      stop.type = 'button';
      stop.addEventListener('click', function () {
        stopRecording();
        input.focus();
      });
      extra.appendChild(timer);
      extra.appendChild(stop);
      openPanel('Recording. Say what you want.', extra,
        'Recording. Say what you want, then press Stop. It stops by itself after ' + MAX_SECONDS + ' seconds.');
      clock = setInterval(function () {
        var seconds = Math.floor((Date.now() - started) / 1000);
        timer.textContent = Math.min(seconds, MAX_SECONDS) + (seconds === 1 ? ' second of ' : ' seconds of ') + MAX_SECONDS;
        if (seconds >= MAX_SECONDS) stopRecording();
      }, 250);
    }

    function microphoneMessage(error) {
      var name = error && error.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        return 'The microphone is blocked. Allow it for this site in your browser and system settings, then try again.';
      }
      if (name === 'NotFoundError') return 'No microphone was found. Plug one in, then try again.';
      return 'The microphone could not be started. Check that no other app is using it, then try again.';
    }

    function startVoice() {
      cancel();
      if (!window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        openPanel('This browser cannot record audio. Type your search instead.');
        return;
      }
      var mine = sequence;
      setPhase('asking');
      openPanel('Asking for the microphone. Allow it if your browser asks.');
      get('/api/settings').then(function (data) {
        if (mine !== sequence) return;
        if (!data.voice || !data.voice.configured) {
          var note = el('p', 'vibe-voice-extra');
          var link = el('a', '', 'Add a key in Settings');
          link.href = '/settings.html';
          note.appendChild(link);
          fail('No key is saved, so voice search is off.', note);
          return;
        }
        return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (media) {
          if (mine !== sequence) {
            media.getTracks().forEach(function (track) { track.stop(); });
            return;
          }
          try {
            record(media);
          } catch (error) {
            media.getTracks().forEach(function (track) { track.stop(); });
            fail('This browser could not start recording. Type your search instead.');
          }
        }, function (error) {
          if (mine === sequence) fail(microphoneMessage(error));
        });
      }).catch(function (error) {
        if (mine === sequence) fail((error && error.message) || 'Voice search is not available. Try again.');
      });
    }

    mic.addEventListener('click', function () {
      if (phase === 'recording') stopRecording();
      else if (phase === 'asking') close();
      else if (phase === 'idle') startVoice();
    });

    input.addEventListener('input', function () {
      cancel();
      var query = input.value.trim();
      if (!query) {
        panel.hidden = true;
        announcer.textContent = '';
        return;
      }
      searchTimer = setTimeout(function () { search(query); }, 200);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim() && panel.hidden && panel.childNodes.length) {
        panel.hidden = false;
        position();
      }
    });

    input.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      var query = input.value.trim();
      if (query) {
        cancel();
        search(query);
      }
    });

    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (panel.hidden && phase === 'idle') return;
        event.preventDefault();
        event.stopPropagation();
        // Focus first: focusing the box while the panel is hidden would open it again.
        input.focus();
        close();
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      if (panel.hidden) return;
      var links = Array.prototype.slice.call(panel.querySelectorAll('.vibe-voice-link'));
      if (!links.length) return;
      var item = event.target.closest('.vibe-voice-item');
      var index = item ? links.indexOf(item.querySelector('.vibe-voice-link')) : -1;
      if (event.target !== input && event.target !== mic && index === -1) return;
      event.preventDefault();
      index += event.key === 'ArrowDown' ? 1 : -1;
      if (index < 0) input.focus();
      else links[Math.min(index, links.length - 1)].focus();
    });

    document.addEventListener('keydown', function (event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && !panel.hidden) {
        close();
        return;
      }
      if (event.key !== '/') return;
      var target = event.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      input.focus();
    });

    // Tabbing out closes the panel, so it cannot cover the control that now has focus.
    root.addEventListener('focusout', function (event) {
      if (phase !== 'idle' || !event.relatedTarget || root.contains(event.relatedTarget)) return;
      cancel();
      panel.hidden = true;
      announcer.textContent = '';
    });

    // A click elsewhere closes the panel, but never throws away a recording in progress.
    document.addEventListener('pointerdown', function (event) {
      if (phase === 'idle' && !root.contains(event.target)) panel.hidden = true;
    });
    window.addEventListener('resize', position);
    window.addEventListener('pagehide', close);

    setPhase('idle');
  }

  function start() {
    var host = document.querySelector('.vibe-bar-tools');
    if (host) {
      build(host);
      return;
    }
    if (!window.MutationObserver) return;
    var observer = new MutationObserver(function () {
      var found = document.querySelector('.vibe-bar-tools');
      if (!found) return;
      observer.disconnect();
      build(found);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  try {
    start();
  } catch (error) {
    if (window.console) console.warn('Vibe UI search could not start.', error);
  }
}());
