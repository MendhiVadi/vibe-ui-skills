'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-voice-'));
process.env.VIBE_UI_HOME = HOME;
delete process.env.VIBE_UI_VOICE_KEY;

const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const voice = require('../lib/voice.js');
const config = require('../lib/config.js');
const server = require('../lib/server.js');

const KEY = 'test-key-000';
let fake;
let settings;
let site;
let seen = [];
let answer;

before(async () => {
  fake = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks) });
      res.writeHead(answer.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(answer.body));
    });
  });
  await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve));
  settings = {
    provider: 'custom', apiKey: KEY, model: 'test-model', language: 'en',
    baseUrl: 'http://127.0.0.1:' + fake.address().port + '/v1'
  };
  config.setVoice(settings);
  site = await server.start({ port: 4870, open: false });
});

beforeEach(() => {
  seen = [];
  answer = { status: 200, body: { text: 'loading spinner', data: [] } };
});

after(async () => {
  if (site) await site.close();
  fake.closeAllConnections();
  await new Promise((resolve) => fake.close(resolve));
  fs.rmSync(HOME, { recursive: true, force: true });
});

test('providers have the specified shape', () => {
  assert.deepEqual(Object.keys(voice.PROVIDERS), ['openai', 'groq', 'custom']);
  assert.equal(voice.PROVIDERS.openai.baseUrl, 'https://api.openai.com/v1');
  assert.equal(voice.PROVIDERS.groq.baseUrl, 'https://api.groq.com/openai/v1');
  assert.equal(voice.PROVIDERS.custom.label, 'Other (OpenAI-compatible)');
  assert.ok(voice.PROVIDERS.openai.defaultModel && voice.PROVIDERS.groq.defaultModel);
});

test('transcribe posts multipart file, model and language', async () => {
  const out = await voice.transcribe(Buffer.from('AUDIOBYTES'), 'audio/webm;codecs=opus', settings);
  assert.deepEqual(out, { text: 'loading spinner' });
  assert.equal(seen[0].method, 'POST');
  assert.equal(seen[0].url, '/v1/audio/transcriptions');
  assert.equal(seen[0].headers.authorization, 'Bearer ' + KEY);
  assert.match(seen[0].headers['content-type'], /^multipart\/form-data/);
  const body = seen[0].body.toString('latin1');
  for (const part of ['name="file"', 'AUDIOBYTES', 'name="model"', 'test-model', 'name="language"']) {
    assert.ok(body.includes(part), part);
  }
});

test('every listed audio type is accepted, others are refused without a request', async () => {
  for (const type of ['webm', 'ogg', 'mp4', 'mpeg', 'wav', 'x-wav', 'm4a']) {
    await voice.transcribe(Buffer.from('x'), 'audio/' + type, settings);
  }
  assert.equal(seen.length, 7);
  seen = [];
  await assert.rejects(voice.transcribe(Buffer.from('x'), 'video/mp4', settings));
  await assert.rejects(voice.transcribe(Buffer.alloc(10 * 1024 * 1024 + 1), 'audio/webm', settings));
  assert.equal(seen.length, 0);
});

test('plain HTTP to another machine is rejected', async () => {
  const bad = { ...settings, baseUrl: 'http://192.0.2.1/v1' };
  await assert.rejects(voice.transcribe(Buffer.from('x'), 'audio/webm', bad), /https/);
  assert.equal((await voice.test(bad)).ok, false);
});

test('test() calls /models with the key', async () => {
  const out = await voice.test(settings);
  assert.equal(out.ok, true);
  assert.equal(typeof out.message, 'string');
  assert.equal(seen[0].method, 'GET');
  assert.equal(seen[0].url, '/v1/models');
  assert.equal(seen[0].headers.authorization, 'Bearer ' + KEY);
});

test('provider errors are passed on with the key redacted', async () => {
  answer = { status: 401, body: { error: { message: 'Bad key ' + KEY + ' given' } } };
  await assert.rejects(voice.transcribe(Buffer.from('x'), 'audio/webm', settings), (err) => {
    assert.ok(err.message.includes('Bad key'));
    assert.ok(!err.message.includes(KEY));
    return true;
  });
  const out = await voice.test(settings);
  assert.equal(out.ok, false);
  assert.ok(!out.message.includes(KEY));
});

async function post(route, body, type) {
  const session = await (await fetch(site.url + '/api/session', { headers: { 'X-Vibe-Secret': site.secret } })).json();
  const headers = { 'X-Vibe-Token': session.token, 'X-Vibe-Secret': site.secret };
  if (type) headers['Content-Type'] = type;
  const res = await fetch(site.url + route, { method: 'POST', headers, body });
  return { status: res.status, text: await res.text() };
}

test('POST /api/voice/transcribe returns text and search results', async () => {
  const res = await post('/api/voice/transcribe', Buffer.from('AUDIO'), 'audio/webm');
  assert.equal(res.status, 200, res.text);
  const data = JSON.parse(res.text);
  assert.equal(data.text, 'loading spinner');
  assert.ok(data.results.length > 0);
});

test('POST /api/voice/transcribe refuses other types and over 10 MB', async () => {
  assert.ok((await post('/api/voice/transcribe', 'x', 'text/plain')).status >= 400);
  const big = await post('/api/voice/transcribe', Buffer.alloc(10 * 1024 * 1024 + 1), 'audio/webm')
    .catch(() => ({ status: 413 }));
  assert.equal(big.status, 413);
  assert.equal(seen.length, 0);
});

test('API errors and test results never contain the key', async () => {
  answer = { status: 401, body: { error: { message: 'Bad key ' + KEY } } };
  const failed = await post('/api/voice/transcribe', Buffer.from('AUDIO'), 'audio/webm');
  assert.ok(failed.status >= 400);
  assert.equal(typeof JSON.parse(failed.text).error, 'string');
  assert.ok(!failed.text.includes(KEY));
  const tested = await post('/api/voice/test');
  assert.equal(JSON.parse(tested.text).ok, false);
  assert.ok(!tested.text.includes(KEY));
});
