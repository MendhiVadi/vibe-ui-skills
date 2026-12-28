'use strict';

// Settings file and API key storage.
// The API key is never logged, never sent to the browser and never put in a URL.
// It is written to one place only: <configDir>/config.json.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const paths = require('./paths');
const voice = require('./voice');

const ENV_KEY = 'VIBE_UI_VOICE_KEY';
const ASSISTANT_ENV_KEY = 'VIBE_UI_GEMINI_KEY';
const MAX_FILE_BYTES = 256 * 1024;
const MAX_KEY_LENGTH = 512;
const MAX_MODEL_LENGTH = 100;

const VOICE_DEFAULTS = Object.freeze({ provider: 'openai', apiKey: '', model: '', baseUrl: '', language: '' });
const ASSISTANT_DEFAULTS = Object.freeze({ apiKey: '', model: '' });
const KEY_PATTERN = /^[\x21-\x7e]+$/;
const MODEL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:\/@-]*$/;

function configFile() {
  return path.join(paths.configDir(), 'config.json');
}

function inputError(message) {
  const err = new Error(message);
  err.status = 400;
  err.expose = true;
  return err;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function str(value) {
  return typeof value === 'string' ? value : '';
}

// Turns whatever was read from disk into a safe voice object. Never throws.
function cleanStoredVoice(raw) {
  const out = { ...VOICE_DEFAULTS };
  if (!isPlainObject(raw)) return out;
  const provider = str(raw.provider);
  if (Object.prototype.hasOwnProperty.call(voice.PROVIDERS, provider)) out.provider = provider;
  const apiKey = str(raw.apiKey).trim();
  if (apiKey && apiKey.length <= MAX_KEY_LENGTH && /^[\x21-\x7e]+$/.test(apiKey)) out.apiKey = apiKey;
  const model = str(raw.model).trim();
  if (/^[A-Za-z0-9][A-Za-z0-9._:\/@-]*$/.test(model) && model.length <= MAX_MODEL_LENGTH) out.model = model;
  const baseUrl = str(raw.baseUrl).trim();
  if (baseUrl) {
    try {
      out.baseUrl = voice.checkBaseUrl(baseUrl);
    } catch {
      out.baseUrl = '';
    }
  }
  const language = str(raw.language).trim();
  if (/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(language)) out.language = language.toLowerCase();
  return out;
}

// The same for the assistant's settings. Never throws.
function cleanStoredAssistant(raw) {
  const out = { ...ASSISTANT_DEFAULTS };
  if (!isPlainObject(raw)) return out;
  const apiKey = str(raw.apiKey).trim();
  if (apiKey && apiKey.length <= MAX_KEY_LENGTH && KEY_PATTERN.test(apiKey)) out.apiKey = apiKey;
  const model = str(raw.model).trim();
  if (MODEL_PATTERN.test(model) && model.length <= MAX_MODEL_LENGTH) out.model = model;
  return out;
}

function load() {
  let parsed = {};
  try {
    const file = configFile();
    const stat = fs.statSync(file);
    if (stat.isFile() && stat.size <= MAX_FILE_BYTES) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (isPlainObject(data)) parsed = data;
    }
  } catch {
    parsed = {};
  }
  const config = {};
  for (const key of Object.keys(parsed)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    config[key] = parsed[key];
  }
  config.voice = cleanStoredVoice(parsed.voice);
  config.assistant = cleanStoredAssistant(parsed.assistant);
  return config;
}

function save(config) {
  const dir = paths.configDir();
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try {
    fs.chmodSync(dir, 0o700);
  } catch {
    // Not supported on every file system; the folder is still inside the user's home.
  }
  const toWrite = isPlainObject(config) ? { ...config } : {};
  toWrite.voice = cleanStoredVoice(toWrite.voice);
  toWrite.assistant = cleanStoredAssistant(toWrite.assistant);
  const file = configFile();
  const temp = path.join(dir, `.config-${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`);
  try {
    fs.writeFileSync(temp, JSON.stringify(toWrite, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    fs.renameSync(temp, file);
  } catch (err) {
    try {
      fs.rmSync(temp, { force: true });
    } catch {
      // Nothing more to do.
    }
    const failure = new Error('The settings file could not be saved.');
    failure.status = 500;
    failure.expose = true;
    failure.code = err && err.code;
    throw failure;
  }
  try {
    fs.chmodSync(file, 0o600);
  } catch {
    // As above.
  }
}

function envKey() {
  const value = process.env[ENV_KEY];
  return typeof value === 'string' ? value.trim() : '';
}

function getVoice() {
  const stored = load().voice;
  const fromEnv = envKey();
  return {
    provider: stored.provider,
    apiKey: fromEnv || stored.apiKey,
    model: stored.model,
    baseUrl: stored.baseUrl,
    language: stored.language
  };
}

function keyHint(key) {
  if (!key) return '';
  // A very short key would be mostly revealed by its last four characters, so show none of it.
  return key.length >= 12 ? '\u2026' + key.slice(-4) : '\u2026';
}

function publicVoice() {
  const stored = load().voice;
  const fromEnv = envKey();
  const key = fromEnv || stored.apiKey;
  const keySource = fromEnv ? 'env' : stored.apiKey ? 'file' : null;
  // A speech server on this computer may need no key at all.
  const localNoKey = stored.provider === 'custom' && voice.isLocalBaseUrl(stored.baseUrl);
  return {
    configured: Boolean(key) || localNoKey,
    provider: stored.provider,
    model: stored.model,
    baseUrl: stored.baseUrl,
    language: stored.language,
    keyHint: keyHint(key),
    keySource
  };
}

function field(patch, name, current) {
  const value = patch[name];
  if (value === undefined || value === null) return current;
  if (typeof value !== 'string') throw inputError(`The ${name} setting must be text.`);
  return value.trim();
}

function setVoice(patch) {
  if (!isPlainObject(patch)) throw inputError('The voice settings were not understood.');
  const config = load();
  const before = config.voice;
  const next = { ...before };

  next.provider = field(patch, 'provider', before.provider);
  if (!Object.prototype.hasOwnProperty.call(voice.PROVIDERS, next.provider)) {
    throw inputError('Choose a speech provider from the list.');
  }

  next.model = field(patch, 'model', before.model);
  if (next.model && (next.model.length > MAX_MODEL_LENGTH || !/^[A-Za-z0-9][A-Za-z0-9._:\/@-]*$/.test(next.model))) {
    throw inputError('The model name can only contain letters, numbers, dots, dashes, colons and slashes.');
  }

  next.language = field(patch, 'language', before.language).toLowerCase();
  if (next.language && !/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(next.language)) {
    throw inputError('The language must be a short code such as "en" or "fr".');
  }

  const baseUrl = field(patch, 'baseUrl', before.baseUrl);
  if (next.provider === 'custom') {
    if (!baseUrl) throw inputError('Enter the base URL of the speech server.');
    next.baseUrl = voice.checkBaseUrl(baseUrl);
  } else {
    // Built-in providers always use their own address, so nothing is stored for them.
    next.baseUrl = '';
  }

  let newKey;
  if (patch.apiKey !== undefined && patch.apiKey !== null) {
    if (typeof patch.apiKey !== 'string') throw inputError('The API key must be text.');
    const trimmed = patch.apiKey.trim();
    if (trimmed) {
      if (trimmed.length > MAX_KEY_LENGTH) throw inputError('That API key is too long.');
      if (!/^[\x21-\x7e]+$/.test(trimmed)) throw inputError('The API key contains spaces or characters that are not allowed.');
      newKey = trimmed;
    }
  }

  // A stored key belongs to the place it was saved for. If the destination changes and no new key
  // comes with the change, the old key is dropped, so it can never be sent somewhere else.
  const destinationChanged = next.provider !== before.provider || next.baseUrl !== before.baseUrl;

  // A key from the environment variable cannot be dropped from here, and it is used in place of any
  // saved key, so it must never follow a change to a server address typed into Settings. Choosing
  // between the built-in providers is still allowed: those always use their own fixed addresses.
  if (destinationChanged && next.provider === 'custom' && envKey()) {
    throw inputError(
      'The API key comes from the ' + ENV_KEY + ' environment variable, so the speech server cannot be changed here. ' +
        'Remove that variable, start the local site again, then choose the server and save its key in Settings.'
    );
  }
  if (newKey !== undefined) next.apiKey = newKey;
  else if (destinationChanged) next.apiKey = '';

  config.voice = next;
  save(config);
  return publicVoice();
}

function clearVoiceKey() {
  const config = load();
  config.voice.apiKey = '';
  save(config);
  return publicVoice();
}

// ---------------------------------------------------------------- assistant (Gemini key)

// A value that could not be sent as a header (spaces, characters outside printable ASCII, or too
// long) is treated as not set, the same rule as for a key saved from Settings.
function assistantEnvKey() {
  const value = process.env[ASSISTANT_ENV_KEY];
  if (typeof value !== 'string') return '';
  const key = value.replace(/^[\s\x1c-\x1f\x85]+/, '').trimEnd().replace(/[\x1c-\x1f\x85]+$/, '');
  return key && key.length <= MAX_KEY_LENGTH && KEY_PATTERN.test(key) ? key : '';
}

function getAssistant() {
  const stored = load().assistant;
  return { apiKey: assistantEnvKey() || stored.apiKey, model: stored.model };
}

function publicAssistant() {
  const stored = load().assistant;
  const fromEnv = assistantEnvKey();
  const key = fromEnv || stored.apiKey;
  return {
    configured: Boolean(key),
    keyHint: keyHint(key),
    keySource: fromEnv ? 'env' : stored.apiKey ? 'file' : null,
    model: stored.model
  };
}

function setAssistant(patch) {
  if (!isPlainObject(patch)) throw inputError('The assistant settings were not understood.');
  const config = load();
  const next = { ...config.assistant };

  next.model = field(patch, 'model', next.model);
  if (next.model && (next.model.length > MAX_MODEL_LENGTH || !MODEL_PATTERN.test(next.model))) {
    throw inputError('The model name can only contain letters, numbers, dots, dashes, colons and slashes.');
  }

  // The Gemini key is only ever sent to Google's own address, so there is no destination to check.
  if (patch.apiKey !== undefined && patch.apiKey !== null) {
    if (typeof patch.apiKey !== 'string') throw inputError('The API key must be text.');
    const trimmed = patch.apiKey.trim();
    if (trimmed) {
      if (trimmed.length > MAX_KEY_LENGTH) throw inputError('That API key is too long.');
      if (!KEY_PATTERN.test(trimmed)) throw inputError('The API key contains spaces or characters that are not allowed.');
      next.apiKey = trimmed;
    }
  }

  config.assistant = next;
  save(config);
  return publicAssistant();
}

function clearAssistantKey() {
  const config = load();
  config.assistant.apiKey = '';
  save(config);
  return publicAssistant();
}

module.exports = {
  load,
  save,
  getVoice,
  publicVoice,
  setVoice,
  clearVoiceKey,
  getAssistant,
  publicAssistant,
  setAssistant,
  clearAssistantKey
};
