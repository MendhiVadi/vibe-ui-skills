/* Gallery assistant: chat panel, voice and tile highlight. Loaded by shell.js on every page.
   Talks to the local site under /api/assistant/ through Vibe.api. */
(() => {
  'use strict';
  if (window.top !== window) return; // embeds get nothing
  if (window.vibeAssistantLoaded || !window.Vibe) return;
  window.vibeAssistantLoaded = true;

  const STORE = 'vibeAssistant.v1';
  const MUTE = 'vibeAssistant.muted';
  const PAGE_RE = /^[a-z0-9-]+\.html$/;
  const MAX_SECONDS = 20;
  const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const onGallery = location.pathname.indexOf('/gallery/') === 0;

  const SVG = {
    mic: ['<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/>'],
    send: ['<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>'],
    sound: ['<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="vibe-ai-on" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="vibe-ai-off" d="M16 9.5l5 5M21 9.5l-5 5"/>'],
    close: ['<path d="M6 6l12 12M18 6L6 18"/>'],
  };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  // Only ever fed the fixed strings above, never server or model text.
  const icon = name => {
    const t = document.createElement('template');
    t.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + SVG[name][0] + '</svg>';
    return t.content.firstChild;
  };
  const button = (cls, label, iconName, text) => {
    const b = el('button', cls);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    if (iconName) b.append(icon(iconName));
    if (text) b.append(text);
    return b;
  };
  const str = v => (typeof v === 'string' ? v : '');

  /* ---------- storage ---------- */
  const cleanPick = p => ({ id: str(p && p.id), page: str(p && p.page), name: str(p && p.name), section: str(p && p.section), reason: str(p && p.reason) });
  const cleanMsg = m => ({
    role: m && m.role === 'user' ? 'user' : 'assistant',
    text: str(m && m.text),
    error: !!(m && m.error),
    picks: m && Array.isArray(m.picks) ? m.picks.map(cleanPick) : [],
    pending: !!(m && m.role === 'user' && m.pending), // sent, no answer yet
  });

  function loadState() {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE));
      if (s && Array.isArray(s.messages)) return { open: !!s.open, messages: s.messages.map(cleanMsg) };
    } catch { /* storage blocked or unreadable */ }
    return { open: false, messages: [] };
  }
  const state = loadState();
  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ open: state.open, messages: state.messages.slice(-60) })); }
    catch { /* storage blocked or full: keep going in memory */ }
  }

  let muted = false;
  try { muted = localStorage.getItem(MUTE) === '1'; } catch { /* storage blocked */ }

  /* ---------- panel ---------- */
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const fab = button('vibe-ai vibe-ai-fab', 'Open the gallery assistant', 'mic');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'vibe-ai-panel');

  const panel = el('section', 'vibe-ai vibe-ai-panel');
  panel.id = 'vibe-ai-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Gallery assistant');

  const head = el('header', 'vibe-ai-head');
  const muteBtn = button('vibe-ai-btn vibe-ai-mute', 'Mute spoken replies', 'sound');
  muteBtn.setAttribute('aria-pressed', String(muted));
  muteBtn.hidden = !canSpeak;
  const clearBtn = button('vibe-ai-btn vibe-ai-clear', 'Clear the conversation', null, 'Clear');
  const closeBtn = button('vibe-ai-btn vibe-ai-close', 'Close the assistant', 'close');
  head.append(el('b', 'vibe-ai-title', 'ASSISTANT'), muteBtn, clearBtn, closeBtn);

  const log = el('div', 'vibe-ai-log');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.tabIndex = 0;
  log.setAttribute('aria-label', 'Conversation');
  const intro = el('p', 'vibe-ai-intro', 'Say what you are building and I will pick tiles from the gallery that suit it.');

  const notes = el('div', 'vibe-ai-notes');
  notes.setAttribute('role', 'status');
  const keyNote = el('p', 'vibe-ai-note vibe-ai-note-key');
  const voiceNote = el('p', 'vibe-ai-note vibe-ai-note-voice');
  notes.append(keyNote, voiceNote);

  const form = el('form', 'vibe-ai-form');
  const micBtn = button('vibe-ai-btn vibe-ai-mic', 'Speak', 'mic');
  micBtn.setAttribute('aria-pressed', 'false');
  const input = el('input', 'vibe-ai-input');
  input.type = 'text';
  input.maxLength = 1000;
  input.autocomplete = 'off';
  input.enterKeyHint = 'send';
  input.placeholder = Recognition ? 'What are you building?' : 'Type what you are building';
  input.setAttribute('aria-label', 'What are you building?');
  const sendBtn = button('vibe-ai-btn vibe-ai-send', 'Send', 'send');
  sendBtn.type = 'submit';
  form.append(micBtn, input, sendBtn);

  panel.append(head, log, notes, form);

  // A note that ends in a link to the Settings page.
  function noteWithLink(node, before, label, after) {
    const a = el('a', 'vibe-ai-note-link', label);
    a.href = '/settings.html';
    // The sheet covers a narrow screen, so close it (and save that) before Settings loads.
    a.addEventListener('click', e => {
      if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) closePanel(false);
    });
    node.replaceChildren(before, a, after);
  }

  /* ---------- messages ---------- */
  function cardFor(p) {
    const card = el('li', 'vibe-ai-card');
    card.append(el('b', 'vibe-ai-card-name', p.name));
    if (p.section) card.append(el('span', 'vibe-ai-card-section', p.section));
    if (p.reason) card.append(el('span', 'vibe-ai-card-reason', p.reason));
    if (PAGE_RE.test(p.page) && p.id) {
      const a = el('a', 'vibe-ai-card-link', 'Show me');
      a.href = '/gallery/' + p.page + '#' + encodeURIComponent(p.id);
      a.setAttribute('aria-label', 'Show ' + p.name);
      a.addEventListener('click', e => {
        if (location.pathname !== '/gallery/' + p.page || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const hash = '#' + encodeURIComponent(p.id);
        // pushState avoids the browser's own jump, so only the centred scroll happens.
        if (location.hash !== hash) history.pushState(null, '', hash);
        highlight();
      });
      card.append(a);
    }
    return card;
  }

  function show(m) {
    intro.remove();
    const item = el('div', 'vibe-ai-msg vibe-ai-msg-' + m.role + (m.error ? ' vibe-ai-msg-error' : ''));
    item.append(el('span', 'vibe-ai-who', m.role === 'user' ? 'You said: ' : 'Assistant: '));
    if (m.text) item.append(el('p', 'vibe-ai-text', m.text));
    if (m.picks.length) {
      const list = el('ul', 'vibe-ai-cards');
      m.picks.forEach(p => list.append(cardFor(p)));
      item.append(list);
    }
    log.append(item);
    // Keep the start of a long answer in view, not the end of its cards.
    log.scrollTop = m.role === 'user' ? log.scrollHeight : item.offsetTop - 12;
  }

  function add(m) {
    const msg = cleanMsg(m);
    if (msg.role === 'assistant') state.messages.forEach(x => { x.pending = false; });
    state.messages.push(msg);
    save();
    show(msg);
  }

  /* ---------- open / close ---------- */
  function openPanel(focus) {
    panel.hidden = false;
    state.open = true;
    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', 'Close the gallery assistant');
    fab.title = 'Close the gallery assistant';
    log.scrollTop = log.scrollHeight;
    if (focus) input.focus({ preventScroll: true });
    save();
  }

  function closePanel(focusFab) {
    stopListening();
    hush();
    panel.hidden = true;
    state.open = false;
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', 'Open the gallery assistant');
    fab.title = 'Open the gallery assistant';
    if (focusFab) fab.focus({ preventScroll: true });
    save();
  }

  /* ---------- voice out ---------- */
  function hush() {
    if (!canSpeak) return;
    try { speechSynthesis.cancel(); } catch { /* not available */ }
  }
  function speak(text) {
    if (!canSpeak || muted || panel.hidden || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = navigator.language || 'en-US';
      speechSynthesis.speak(u);
    } catch { /* reading aloud is optional */ }
  }

  /* ---------- voice in ---------- */
  let rec = null; // the recognition in progress, if any

  function setListening(on) {
    micBtn.setAttribute('aria-pressed', String(on));
    micBtn.setAttribute('aria-label', on ? 'Stop listening' : 'Speak');
    micBtn.title = on ? 'Stop listening' : 'Speak';
    voiceNote.textContent = on ? 'Listening…' : '';
  }

  // Abandon without sending.
  function stopListening() {
    stopClip();
    if (!rec) return;
    const r = rec;
    rec = null;
    setListening(false);
    try { r.abort(); } catch { /* already stopped */ }
  }

  function startListening() {
    hush(); // never let the microphone hear the assistant
    let r;
    let heard = false;
    let failed = false;
    try {
      r = new Recognition();
      r.lang = navigator.language || 'en-US';
      r.interimResults = true;
      r.continuous = false;
      r.onresult = e => {
        if (rec !== r) return;
        heard = true;
        input.value = Array.from(e.results, x => x[0].transcript).join('').slice(0, 1000);
      };
      r.onerror = e => {
        if (rec !== r) return;
        failed = true;
        rec = null;
        setListening(false);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') voiceNote.textContent = 'Microphone access was blocked. You can type instead.';
        else if (e.error === 'no-speech') voiceNote.textContent = 'I did not hear anything. Press the microphone to try again.';
        else if (e.error !== 'aborted') voiceNote.textContent = 'Voice input did not work. You can type instead.';
      };
      r.onend = () => {
        if (rec !== r) return;
        rec = null;
        setListening(false);
        if (heard && !failed && input.value.trim()) send();
      };
      rec = r;
      setListening(true);
      r.start();
    } catch {
      rec = null;
      setListening(false);
      voiceNote.textContent = 'Voice input did not work. You can type instead.';
    }
  }

  /* ---------- voice in without speech recognition: record a clip and have it transcribed ---------- */
  let clip = null; // { phase: 'asking' | 'recording' | 'sending', recorder, stream, timer }

  function releaseClip(c) {
    clearTimeout(c.timer);
    if (c.stream) c.stream.getTracks().forEach(t => t.stop());
    c.stream = null;
  }

  // Ends the clip: the button goes back to normal and the note shows what is given.
  function endClip(note) {
    if (!clip) return;
    releaseClip(clip);
    clip = null;
    setListening(false);
    micBtn.setAttribute('aria-disabled', String(busy));
    voiceNote.textContent = note || '';
  }

  // Abandon without sending.
  function stopClip() {
    if (!clip) return;
    const r = clip.recorder;
    if (r && r.state !== 'inactive') {
      r.ondataavailable = r.onstop = r.onerror = null;
      try { r.stop(); } catch { /* already stopped */ }
    }
    endClip('');
  }

  // Stop recording and send what was said.
  function finishClip() {
    if (!clip || !clip.recorder || clip.recorder.state === 'inactive') return;
    clearTimeout(clip.timer);
    clip.phase = 'sending';
    setListening(false);
    micBtn.setAttribute('aria-disabled', 'true');
    voiceNote.textContent = 'Turning your words into text…';
    clip.recorder.stop();
  }

  function record(c, media) {
    const Recorder = window.MediaRecorder;
    const type = typeof Recorder.isTypeSupported === 'function' ? MIME_TYPES.find(t => Recorder.isTypeSupported(t)) : '';
    const chunks = [];
    const r = new Recorder(media, type ? { mimeType: type } : undefined);
    r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    r.onerror = () => { if (clip === c) { stopClip(); voiceNote.textContent = 'Voice input did not work. You can type instead.'; } };
    r.onstop = () => { if (clip === c) transcribe(c, chunks, r.mimeType || type || ''); };
    c.recorder = r;
    r.start();
    c.phase = 'recording';
    setListening(true);
    c.timer = setTimeout(finishClip, MAX_SECONDS * 1000);
  }

  async function transcribe(c, chunks, mimeType) {
    releaseClip(c);
    // The server takes the plain type, without the codecs part.
    const type = (mimeType || (chunks[0] && chunks[0].type) || 'audio/webm').split(';')[0];
    const blob = new Blob(chunks, { type });
    const silent = 'I did not hear anything. Press the microphone to try again.';
    if (!blob.size) { endClip(silent); return; }
    try {
      const data = await Vibe.api('POST', '/api/voice/transcribe', blob);
      if (clip !== c) return;
      const text = str(data.text).trim().slice(0, 1000);
      if (!text) { endClip(silent); return; }
      endClip('');
      input.value = text;
      send();
    } catch (error) {
      if (clip === c) endClip((error && error.message) || 'Voice input did not work. You can type instead.');
    }
  }

  async function startClip() {
    hush(); // never let the microphone hear the assistant
    const media = navigator.mediaDevices;
    if (!window.MediaRecorder || !media || !media.getUserMedia) {
      voiceNote.textContent = 'This browser cannot take voice input. Typing still works.';
      return;
    }
    const c = clip = { phase: 'asking', recorder: null, stream: null, timer: 0 };
    voiceNote.textContent = 'Asking for the microphone…';
    try {
      const settings = await Vibe.api('GET', '/api/settings');
      if (clip !== c) return;
      if (!settings.voice || !settings.voice.configured) {
        endClip('');
        noteWithLink(voiceNote, 'This browser has no built-in speech recognition. Typing still works, or add a speech-to-text key in ', 'Settings', '.');
        return;
      }
    } catch (error) {
      if (clip === c) endClip((error && error.message) || 'Voice input did not work. You can type instead.');
      return;
    }
    let stream;
    try {
      stream = await media.getUserMedia({ audio: true });
    } catch (error) {
      const name = error && error.name;
      if (clip === c) {
        endClip(name === 'NotAllowedError' || name === 'SecurityError'
          ? 'Microphone access was blocked. You can type instead.'
          : 'Voice input did not work. You can type instead.');
      }
      return;
    }
    if (clip !== c) { stream.getTracks().forEach(t => t.stop()); return; }
    c.stream = stream;
    try { record(c, stream); }
    catch { endClip('Voice input did not work. You can type instead.'); }
  }

  /* ---------- server ---------- */
  let health = null;
  let checking = null;

  function checkHealth() {
    if (checking) return checking;
    checking = (async () => {
      try {
        health = await Vibe.api('GET', '/api/assistant/health');
        if (health.hasKey) keyNote.textContent = '';
        else noteWithLink(keyNote, 'Add your Gemini key in ', 'Settings', ', then try again.');
      } catch (error) {
        health = null;
        keyNote.textContent = (error && error.message) || 'The assistant server is not answering. Open Vibe UI again and try again.';
      } finally {
        checking = null;
      }
    })();
    return checking;
  }

  // Reply plus the names of its picks, so "the second one" means something. 1,000 characters at most.
  function turnText(m) {
    const reply = m.text.slice(0, 1000);
    const names = m.role === 'assistant' ? m.picks.map(p => p.name).filter(Boolean).join('; ') : '';
    const open = (reply ? ' ' : '') + '[Shown: ';
    const room = 1000 - reply.length - open.length - 1;
    return names && room > 0 ? reply + open + names.slice(0, room) + ']' : reply;
  }

  // The last 12 turns, and never more than the server's 20 KB.
  function chatBody() {
    const turns = state.messages.filter(m => !m.error).map(m => ({ role: m.role, text: turnText(m) })).filter(t => t.text).slice(-12);
    while (turns.length > 1 && new TextEncoder().encode(JSON.stringify({ messages: turns })).length > 20000) turns.shift();
    return { messages: turns };
  }

  /* ---------- sending ---------- */
  let busy = false;
  let preparing = false;
  let turn = 0; // bumped by Clear so a late reply is thrown away
  let thinking = null;
  let leaving = false; // the page is being reloaded or left
  let lost = false; // a request was cut off by that

  function setBusy(on) {
    busy = on;
    if (on && document.activeElement === sendBtn) input.focus({ preventScroll: true });
    sendBtn.disabled = on;
    // aria-disabled, so a keyboard user who just spoke keeps focus on the button
    micBtn.setAttribute('aria-disabled', String(on));
    if (on) {
      thinking = el('div', 'vibe-ai-msg vibe-ai-msg-assistant vibe-ai-thinking');
      thinking.append(el('span', 'vibe-ai-who', 'Thinking'), el('i', 'vibe-ai-dot'), el('i', 'vibe-ai-dot'), el('i', 'vibe-ai-dot'));
      log.append(thinking);
      log.scrollTop = log.scrollHeight;
    } else if (thinking) {
      thinking.remove();
      thinking = null;
    }
  }

  async function send() {
    const text = input.value.trim().slice(0, 1000);
    if (!text || busy || preparing) return;
    stopListening();
    hush();
    voiceNote.textContent = '';
    const mine = turn;

    if (!health || !health.hasKey) {
      preparing = true;
      await checkHealth();
      preparing = false;
      if (mine !== turn) return;
      if (health && !health.hasKey) return; // the note says what to do; the text stays in the box
    }

    input.value = '';
    add({ role: 'user', text, pending: true });
    setBusy(true);
    let answer = null;
    try {
      const data = await Vibe.api('POST', '/api/assistant/chat', chatBody());
      answer = { role: 'assistant', text: str(data.reply), picks: Array.isArray(data.picks) ? data.picks : [] };
      if (!answer.text && !answer.picks.length) answer = null;
      if (!answer) answer = { role: 'assistant', error: true, text: 'The assistant could not answer. Try again.' };
    } catch (error) {
      // Leaving the page cancels the request. Keep the turn pending, so the next load says it was interrupted.
      if (leaving && !(error && error.status)) { lost = true; return; }
      // The key may have been removed since the last check, so look again before the next send.
      if (error && error.status === 503) health = null;
      answer = { role: 'assistant', error: true, text: str(error && error.message) || 'The assistant could not answer. Try again.' };
    }
    if (mine !== turn) return;
    setBusy(false);
    add(answer);
    if (!answer.error) speak(answer.text);
  }

  /* ---------- highlight ---------- */
  let pickTimer = 0;
  let waitTimer = 0;
  let picked = null;

  // Through the box's own input event, so gallery.js resets tiles, groups and its empty message.
  function clearFilter() {
    const search = document.querySelector('header.top input[type=search]');
    if (search && search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const empty = document.querySelector('.empty');
    if (empty) empty.classList.remove('on');
  }

  // Gallery pages build some tiles with script, so wait for the named one to appear.
  function highlight(instant) {
    clearTimeout(waitTimer);
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (!id) return;
    let tries = 0;
    (function look() {
      const tile = document.getElementById(id);
      if (tile) point(tile, instant);
      else if (++tries < 60) waitTimer = setTimeout(look, 100);
    })();
  }

  function point(tile, instant) {
    if (!tile.classList.contains('tile')) return;
    const group = tile.closest('.group');
    if (tile.hidden || (group && group.hidden)) clearFilter();
    tile.hidden = false;
    if (group) group.hidden = false;
    // The tile that was asked for must not sit behind the panel.
    if (!panel.hidden) {
      const a = panel.getBoundingClientRect();
      const b = tile.getBoundingClientRect();
      if (b.right > a.left && b.left < a.right) closePanel(panel.contains(document.activeElement));
    }
    // A long smooth scroll would still be travelling when the 2.4 s pulse ends, so jump instead.
    const far = Math.abs(tile.getBoundingClientRect().top) > innerHeight * 2;
    tile.scrollIntoView({ block: 'center', behavior: instant === true || far || reduce.matches ? 'instant' : 'smooth' });
    clearTimeout(pickTimer);
    if (picked) picked.classList.remove('vibe-ai-pick');
    void tile.offsetWidth; // restart the pulse
    tile.classList.add('vibe-ai-pick');
    picked = tile;
    pickTimer = setTimeout(() => tile.classList.remove('vibe-ai-pick'), 2400);
  }

  // A reload or page change while waiting loses the reply; say so.
  const INTERRUPTED = 'That answer was interrupted. Send it again.';
  function markInterrupted() {
    const last = state.messages[state.messages.length - 1];
    if (!last || !last.pending) return;
    last.pending = false;
    state.messages.push(cleanMsg({ role: 'assistant', error: true, text: INTERRUPTED }));
    save();
  }

  /* ---------- clear confirmation ---------- */
  let noteTimer = 0;

  function confirmCleared() {
    const text = 'Conversation cleared';
    // Docked at the bottom, a toast would cover the input row.
    if (!matchMedia('(max-width: 520px), (max-height: 520px)').matches) {
      Vibe.toast(text);
      return;
    }
    voiceNote.textContent = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { if (voiceNote.textContent === text) voiceNote.textContent = ''; }, 1500);
  }

  /* ---------- wiring ---------- */
  function start() {
    markInterrupted();
    document.body.append(fab, panel);
    if (state.messages.length) state.messages.forEach(show);
    else log.append(intro);
    if (state.open) openPanel(false);

    fab.addEventListener('click', () => {
      if (panel.hidden) { openPanel(true); if (health && !health.hasKey) checkHealth(); }
      else closePanel(true);
    });
    closeBtn.addEventListener('click', () => closePanel(true));
    muteBtn.addEventListener('click', () => {
      muted = !muted;
      muteBtn.setAttribute('aria-pressed', String(muted));
      if (muted) hush();
      try { localStorage.setItem(MUTE, muted ? '1' : '0'); } catch { /* storage blocked */ }
    });
    clearBtn.addEventListener('click', () => {
      turn++;
      stopListening();
      hush();
      setBusy(false);
      state.messages = [];
      save();
      log.replaceChildren(intro);
      input.value = '';
      voiceNote.textContent = '';
      input.focus();
      confirmCleared();
    });
    micBtn.addEventListener('click', () => {
      if (rec) { try { rec.stop(); } catch { stopListening(); } } // stop() still delivers the final text
      else if (clip) {
        if (clip.phase === 'recording') finishClip();
        else if (clip.phase === 'asking') stopClip();
      } else if (!busy) {
        if (Recognition) startListening(); else startClip();
      }
    });
    form.addEventListener('submit', e => { e.preventDefault(); send(); });

    // Keys typed in the panel stay there, away from the page demos' shortcuts.
    const onKey = e => {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); closePanel(true); }
    };
    panel.addEventListener('keydown', e => { onKey(e); e.stopPropagation(); });
    fab.addEventListener('keydown', e => { onKey(e); e.stopPropagation(); });
    document.addEventListener('keydown', e => {
      // Elsewhere, leave Escape to the demo that has focus.
      if (e.target === document.body || e.target === document.documentElement) onKey(e);
    });

    // pagehide is too late: the browser may cancel the request before it fires.
    addEventListener('beforeunload', () => { leaving = true; });
    addEventListener('pagehide', () => { leaving = true; stopListening(); hush(); });
    // Brought back by the back button after its request was cancelled.
    addEventListener('pageshow', () => {
      leaving = false;
      if (!lost) return;
      lost = false;
      setBusy(false);
      add({ role: 'assistant', error: true, text: INTERRUPTED });
    });
    // Sent by settings.js when the Gemini key is saved or removed. A check already running is stale.
    addEventListener('vibe:assistant-key', () => {
      health = null;
      Promise.resolve(checking).then(checkHealth);
    });
    // On gallery pages this owns deep links to tiles: it unfilters the tile and moves the panel off it.
    if (onGallery) {
      window.vibeAssistantDeepLinks = true; // shell.js then leaves tiles alone
      addEventListener('hashchange', () => highlight());
      // After load, so this wins over the browser's own jump to the anchor.
      const first = () => setTimeout(() => highlight(true), 60);
      if (document.readyState === 'complete') first(); else addEventListener('load', first, { once: true });
    }

    checkHealth();
  }

  // Build nothing until the stylesheet is in, so the panel never flashes unstyled.
  const css = document.querySelector('link[href="/assistant.css"]');
  if (!css || css.sheet) start();
  else css.addEventListener('load', start, { once: true });
})();
