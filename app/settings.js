(function () {
  'use strict';

  function byId(id) { return document.getElementById('vibe-settings-' + id); }

  var form = byId('form');
  var aiForm = byId('ai-form');
  if (!form || !aiForm) return;

  var fields = {
    provider: byId('provider'),
    key: byId('key'),
    model: byId('model'),
    baseUrl: byId('baseurl'),
    language: byId('language')
  };
  var saveButton = byId('save');
  var testButton = byId('test');
  var removeButton = byId('remove');

  var aiFields = { key: byId('ai-key'), model: byId('ai-model') };
  var aiSaveButton = byId('ai-save');
  var aiTestButton = byId('ai-test');
  var aiRemoveButton = byId('ai-remove');

  var saved = null;
  var aiSaved = null;
  var providers = {};
  var loaded = false;

  function api(method, path, body) {
    if (!window.Vibe || typeof window.Vibe.api !== 'function') {
      return Promise.reject(new Error('The page did not load completely. Reload it and try again.'));
    }
    return window.Vibe.api(method, path, body);
  }

  // Each section has its own status line and busy state, so one never blocks the other.
  function section(statusLine, fallbackField, refresh) {
    var self = { busy: false };

    self.say = function (text, kind) {
      statusLine.setAttribute('data-kind', kind || '');
      statusLine.textContent = text;
    };

    self.run = function (working, task) {
      if (self.busy) return;
      var focused = document.activeElement;
      self.busy = true;
      refresh();
      self.say(working);
      task().catch(function (error) {
        self.say((error && error.message) || 'Something went wrong. Try again.', 'error');
      }).then(function () {
        self.busy = false;
        refresh();
        // Disabling a button drops keyboard focus to the page, so put it back.
        if (!document.activeElement || document.activeElement === document.body) {
          (focused && !focused.disabled ? focused : fallbackField).focus();
        }
      });
    };

    return self;
  }

  var voiceSection = section(byId('status'), fields.key, refreshButtons);
  var aiSection = section(byId('ai-status'), aiFields.key, refreshAiButtons);
  var say = voiceSection.say;
  var run = voiceSection.run;

  function showLink(paragraph, url) {
    var link = paragraph.querySelector('a');
    if (url && /^https:\/\//.test(url)) {
      link.href = url;
      paragraph.hidden = false;
    } else {
      link.removeAttribute('href');
      paragraph.hidden = true;
    }
  }

  // Assistant

  function aiFromEnv() {
    return Boolean(aiSaved && aiSaved.keySource === 'env');
  }

  function refreshAiButtons() {
    aiSaveButton.disabled = aiSection.busy || !loaded;
    aiTestButton.disabled = aiSection.busy || !loaded;
    aiRemoveButton.disabled = aiSection.busy || !loaded || !aiSaved || aiSaved.keySource !== 'file';
  }

  function refreshAiKeyState() {
    var text;
    aiFields.key.readOnly = aiFromEnv();
    if (aiFromEnv()) {
      aiFields.key.placeholder = 'Set outside this page';
      text = 'The key comes from the VIBE_UI_GEMINI_KEY environment variable' +
        (aiSaved.keyHint ? ' (ends ' + aiSaved.keyHint + ')' : '') + ', so it cannot be changed here.';
    } else if (aiSaved && aiSaved.keySource === 'file') {
      aiFields.key.placeholder = 'Leave empty to keep the saved key';
      text = 'A key is saved' + (aiSaved.keyHint ? ', ending ' + aiSaved.keyHint : '') + '.';
    } else {
      aiFields.key.placeholder = 'Paste your key';
      text = 'No key is saved yet.';
    }
    byId('ai-keystate').textContent = text;
  }

  function showAssistant(assistant) {
    aiSaved = assistant || {};
    aiFields.key.value = '';
    aiFields.model.value = aiSaved.model || '';
    refreshAiKeyState();
    refreshAiButtons();
  }

  function aiIsDirty() {
    if (aiFields.key.value.trim()) return true;
    return aiFields.model.value.trim() !== (aiSaved.model || '');
  }

  // The assistant panel on this page keeps its own note about the key.
  function announceKey() {
    window.dispatchEvent(new Event('vibe:assistant-key'));
  }

  aiForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!loaded) return;
    var assistant = { model: aiFields.model.value.trim() };
    var key = aiFields.key.value.trim();
    if (key && !aiFromEnv()) assistant.apiKey = key;
    if (!assistant.apiKey && !aiSaved.keySource) {
      aiSection.say('Paste your Gemini API key, then save.', 'error');
      aiFields.key.focus();
      return;
    }
    aiSection.run('Saving.', function () {
      return api('POST', '/api/settings', { assistant: assistant }).then(function (data) {
        showAssistant(data.assistant);
        announceKey();
        aiSection.say(aiSaved.keyHint ? 'Saved. Key ending ' + aiSaved.keyHint + '.' : 'Saved.', 'ok');
      });
    });
  });

  aiTestButton.addEventListener('click', function () {
    if (aiIsDirty()) {
      aiSection.say('Save your changes first, then test.', 'error');
      return;
    }
    if (!aiSaved.keySource) {
      aiSection.say('Paste your Gemini API key and save it, then test.', 'error');
      aiFields.key.focus();
      return;
    }
    aiSection.run('Testing the connection.', function () {
      return api('POST', '/api/assistant/test').then(function (result) {
        aiSection.say(result.message || (result.ok ? 'The test passed.' : 'The test failed.'), result.ok ? 'ok' : 'error');
      });
    });
  });

  aiRemoveButton.addEventListener('click', function () {
    aiSection.run('Removing the key.', function () {
      return api('DELETE', '/api/settings/assistant-key').then(function (data) {
        showAssistant(data.assistant);
        announceKey();
        aiSection.say(aiFromEnv() ? 'The saved key is removed. The environment variable is still in use.' : 'The key is removed.', 'ok');
        aiFields.key.focus();
      });
    });
  });

  // Speech-to-text

  function providerLabel(id) {
    return (providers[id] && providers[id].label) || id;
  }

  function fromEnv() {
    return Boolean(saved && saved.keySource === 'env');
  }

  function baseUrlValue() {
    return fields.provider.value === 'custom' ? fields.baseUrl.value.trim() : '';
  }

  // The server drops a saved key when the provider or base URL changes without a new one.
  function destinationChanged() {
    return fields.provider.value !== saved.provider || baseUrlValue() !== (saved.baseUrl || '');
  }

  function refreshButtons() {
    saveButton.disabled = voiceSection.busy || !loaded;
    testButton.disabled = voiceSection.busy || !loaded;
    removeButton.disabled = voiceSection.busy || !loaded || !saved || saved.keySource !== 'file';
  }

  function refreshProvider() {
    var id = fields.provider.value;
    var info = providers[id] || {};
    byId('baseurl-field').hidden = id !== 'custom';
    fields.model.placeholder = info.defaultModel || '';

    showLink(byId('keyhelp'), info.keyHelp);

    refreshWarning();
  }

  function refreshWarning() {
    var warn = byId('keywarn');
    var id = fields.provider.value;
    if (!saved || !saved.keySource || !destinationChanged()) {
      warn.hidden = true;
      return;
    }
    if (fromEnv()) {
      warn.textContent = 'The key from the VIBE_UI_VOICE_KEY environment variable will be used with ' + providerLabel(id) + '.';
    } else if (id !== saved.provider) {
      warn.textContent = 'The saved key belongs to ' + providerLabel(saved.provider) +
        '. Saving removes it unless you enter a key for ' + providerLabel(id) + '.';
    } else {
      warn.textContent = 'The saved key belongs to the old base URL. Saving removes it unless you enter a key for the new one.';
    }
    warn.hidden = false;
  }

  function refreshKeyState() {
    var text;
    fields.key.readOnly = fromEnv();
    if (fromEnv()) {
      fields.key.value = '';
      fields.key.placeholder = 'Set outside this page';
      text = 'The key comes from the VIBE_UI_VOICE_KEY environment variable' +
        (saved.keyHint ? ' (ends ' + saved.keyHint + ')' : '') + ', so it cannot be changed here.';
    } else if (saved && saved.keySource === 'file') {
      fields.key.placeholder = 'Leave empty to keep the saved key';
      text = 'A key is saved' + (saved.keyHint ? ', ending ' + saved.keyHint : '') + '.';
    } else {
      fields.key.placeholder = 'Paste your key';
      text = 'No key is saved yet.';
    }
    byId('keystate').textContent = text;
  }

  function show(voice) {
    saved = voice || {};
    if (saved.provider && providers[saved.provider]) fields.provider.value = saved.provider;
    fields.key.value = '';
    fields.model.value = saved.model || '';
    fields.baseUrl.value = saved.baseUrl || '';
    fields.language.value = saved.language || '';
    refreshKeyState();
    refreshProvider();
    refreshButtons();
  }

  function isDirty() {
    if (fields.key.value.trim()) return true;
    if (fields.provider.value !== saved.provider) return true;
    if (fields.model.value.trim() !== (saved.model || '')) return true;
    if (fields.language.value.trim() !== (saved.language || '')) return true;
    return fields.provider.value === 'custom' && baseUrlValue() !== (saved.baseUrl || '');
  }

  fields.provider.addEventListener('change', function () {
    var same = saved && fields.provider.value === saved.provider;
    fields.model.value = same ? saved.model || '' : '';
    fields.baseUrl.value = same ? saved.baseUrl || '' : '';
    refreshProvider();
    say('');
  });

  fields.baseUrl.addEventListener('input', refreshWarning);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!loaded) return;
    var voice = {
      provider: fields.provider.value,
      model: fields.model.value.trim(),
      baseUrl: baseUrlValue(),
      language: fields.language.value.trim()
    };
    if (voice.provider === 'custom' && !voice.baseUrl) {
      say('Enter the base URL of your speech server.', 'error');
      fields.baseUrl.focus();
      return;
    }
    var key = fields.key.value.trim();
    if (key && !fromEnv()) voice.apiKey = key;
    var dropsKey = saved.keySource === 'file' && destinationChanged() && !voice.apiKey;
    run('Saving.', function () {
      return api('POST', '/api/settings', { voice: voice }).then(function (data) {
        show(data.voice);
        var removed = 'Saved. The old key was removed';
        if (!saved.configured) {
          if (dropsKey) say(removed + '; enter a key for ' + providerLabel(saved.provider) + '.');
          else say('There is no API key yet. Paste one to turn on voice search.', 'error');
          fields.key.focus();
        } else if (dropsKey) {
          say(removed + '.', 'ok');
        } else {
          say(saved.keyHint ? 'Saved. Key ending ' + saved.keyHint + '.' : 'Saved.', 'ok');
        }
      });
    });
  });

  testButton.addEventListener('click', function () {
    if (isDirty()) {
      say('Save your changes first, then test.', 'error');
      return;
    }
    run('Testing the connection.', function () {
      return api('POST', '/api/voice/test').then(function (result) {
        say(result.message || (result.ok ? 'The test passed.' : 'The test failed.'), result.ok ? 'ok' : 'error');
      });
    });
  });

  removeButton.addEventListener('click', function () {
    run('Removing the key.', function () {
      return api('DELETE', '/api/settings/key').then(function (data) {
        show(data.voice);
        say(fromEnv() ? 'The saved key is removed. The environment variable is still in use.' : 'The key is removed.', 'ok');
        fields.key.focus();
      });
    });
  });

  api('GET', '/api/settings').then(function (data) {
    providers = data.providers || {};
    Object.keys(providers).forEach(function (id) {
      var option = document.createElement('option');
      option.value = id;
      option.textContent = providerLabel(id);
      fields.provider.appendChild(option);
    });
    loaded = true;
    show(data.voice);
    say('');
    var info = data.assistantInfo || {};
    aiFields.model.placeholder = info.model || '';
    showLink(byId('ai-keyhelp'), info.keyHelp);
    showAssistant(data.assistant);
    aiSection.say('');
  }).catch(function (error) {
    byId('keystate').textContent = 'The saved key could not be checked.';
    byId('ai-keystate').textContent = 'The saved key could not be checked.';
    var message = 'Settings could not be loaded. ' + ((error && error.message) || '');
    say(message, 'error');
    aiSection.say(message, 'error');
  });
}());
