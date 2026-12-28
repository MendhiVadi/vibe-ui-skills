'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-config-'));
process.env.VIBE_UI_HOME = HOME;
delete process.env.VIBE_UI_VOICE_KEY;

const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const config = require('../lib/config.js');

const DIR = path.join(HOME, '.vibe-ui');
const FILE = path.join(DIR, 'config.json');
const KEY = 'test-key-000';
const stored = () => JSON.parse(fs.readFileSync(FILE, 'utf8')).voice;

beforeEach(() => {
  fs.rmSync(DIR, { recursive: true, force: true });
  delete process.env.VIBE_UI_VOICE_KEY;
});
after(() => fs.rmSync(HOME, { recursive: true, force: true }));

test('load never throws on a missing or broken file', () => {
  const expected = { provider: 'openai', apiKey: '', model: '', baseUrl: '', language: '' };
  assert.deepEqual(config.load().voice, expected);
  fs.mkdirSync(DIR, { recursive: true });
  for (const text of ['{not json', 'null', '[1]', '{"voice":5}']) {
    fs.writeFileSync(FILE, text);
    assert.deepEqual(config.load().voice, expected, text);
  }
});

test('save writes the file and leaves no temporary files', () => {
  config.save({ voice: { provider: 'groq', apiKey: KEY, model: '', baseUrl: '', language: 'en' } });
  assert.equal(stored().apiKey, KEY);
  assert.deepEqual(fs.readdirSync(DIR), ['config.json']);
});

test('file mode 0600 and folder mode 0700', { skip: process.platform === 'win32' }, () => {
  config.save(config.load());
  assert.equal(fs.statSync(FILE).mode & 0o777, 0o600);
  assert.equal(fs.statSync(DIR).mode & 0o777, 0o700);
});

test('publicVoice shows only the last four characters', () => {
  assert.deepEqual(config.publicVoice(), {
    configured: false, provider: 'openai', model: '', baseUrl: '', language: '', keyHint: '', keySource: null
  });
  const out = config.setVoice({ provider: 'openai', apiKey: KEY });
  assert.equal(out.configured, true);
  assert.equal(out.keySource, 'file');
  assert.equal(out.keyHint, '\u2026-000');
  assert.ok(!JSON.stringify(out).includes(KEY));
  assert.ok(!('apiKey' in out));
});

test('VIBE_UI_VOICE_KEY wins and is not written to the file', () => {
  config.setVoice({ provider: 'openai', apiKey: KEY });
  process.env.VIBE_UI_VOICE_KEY = 'test-env-key-999';
  assert.equal(config.getVoice().apiKey, 'test-env-key-999');
  assert.equal(config.publicVoice().keySource, 'env');
  assert.equal(config.publicVoice().keyHint, '\u2026-999');
  config.setVoice({ language: 'fr' });
  assert.equal(stored().apiKey, KEY);
});

test('setVoice keeps the stored key when apiKey is not given', () => {
  config.setVoice({ provider: 'openai', apiKey: KEY });
  config.setVoice({ provider: 'openai', model: 'whisper-1', language: 'en' });
  assert.equal(config.getVoice().apiKey, KEY);
  assert.equal(config.getVoice().model, 'whisper-1');
});

// Safer than the letter of the spec: a saved key must never reach a destination it was not saved for.
test('the stored key is dropped when the destination changes without a new key', () => {
  config.setVoice({ provider: 'openai', apiKey: KEY });
  assert.equal(config.setVoice({ provider: 'groq' }).configured, false);
  assert.equal(stored().apiKey, '');
  config.setVoice({ provider: 'custom', baseUrl: 'https://example.com/v1', apiKey: KEY });
  config.setVoice({ baseUrl: 'https://example.org/v1' });
  assert.equal(stored().apiKey, '');
  config.setVoice({ provider: 'openai', apiKey: KEY });
  assert.equal(stored().apiKey, KEY);
});

test('clearVoiceKey removes the key', () => {
  config.setVoice({ provider: 'openai', apiKey: KEY });
  assert.equal(config.clearVoiceKey().configured, false);
  assert.equal(stored().apiKey, '');
});

test('setVoice rejects bad input and saves nothing', () => {
  const bad = [
    { provider: 'nobody' },
    { provider: '__proto__' },
    { provider: 'custom', baseUrl: 'http://example.com/v1' },
    { provider: 'custom', baseUrl: 'http://127.0.0.1.example.com/v1' },
    { provider: 'custom', baseUrl: 'ftp://localhost/v1' },
    { provider: 'custom', baseUrl: 'https://user:pass@example.com/v1' },
    { provider: 'openai', apiKey: 'test key\r\n000' }
  ];
  for (const patch of bad) assert.throws(() => config.setVoice(patch), Error, JSON.stringify(patch));
  assert.ok(!fs.existsSync(FILE));
  for (const baseUrl of ['https://example.com/v1', 'http://localhost:8000/v1', 'http://127.0.0.1:8000/v1']) {
    assert.equal(config.setVoice({ provider: 'custom', baseUrl }).baseUrl, baseUrl);
  }
});
