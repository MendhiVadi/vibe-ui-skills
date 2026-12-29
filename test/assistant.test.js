'use strict';

// The assistant: lib/assistant.js, its settings and its routes. Google is always a fake server on
// this computer, and the key is always a made-up one.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-assistant-'));
process.env.VIBE_UI_HOME = HOME;
delete process.env.VIBE_UI_VOICE_KEY;
delete process.env.VIBE_UI_GEMINI_KEY;
delete process.env.VIBE_UI_GEMINI_ENDPOINT;

const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Safety net: nothing in this file may leave the computer.
const realFetch = global.fetch;
global.fetch = (url, options) => {
  const host = new URL(String(url)).hostname;
  if (host !== '127.0.0.1' && host !== 'localhost') return Promise.reject(new Error('blocked: ' + host));
  return realFetch(url, options);
};

const assistant = require('../lib/assistant.js');
const config = require('../lib/config.js');
const server = require('../lib/server.js');

const KEY = 'test-key-000';
const ENV_KEY = 'test-env-key-999';
const DIR = path.join(HOME, '.vibe-ui');
const FILE = path.join(DIR, 'config.json');
const M = assistant.USER_MESSAGES;
const ASK = [{ role: 'user', text: 'a like button' }];

// ---------------------------------------------------------------- the fake Google

let fake;
let fakeUrl;
let seen = [];
let answer;

const reply = (status, body) => (req, res) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};
const modelSays = (text) =>
  reply(200, { steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text }] }] });
const modelJson = (data) => modelSays(JSON.stringify(data));

before(async () => {
  fake = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks).toString('utf8') });
      answer(req, res);
    });
  });
  await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve));
  fakeUrl = `http://127.0.0.1:${fake.address().port}/v1beta/interactions`;
});

beforeEach(() => {
  process.env.VIBE_UI_GEMINI_ENDPOINT = fakeUrl;
  delete process.env.VIBE_UI_GEMINI_KEY;
  seen = [];
  answer = modelJson({ reply: 'Try these.', picks: [{ n: 1, reason: 'Fits a like.' }] });
});

after(async () => {
  fake.closeAllConnections();
  await new Promise((resolve) => fake.close(resolve));
  global.fetch = realFetch;
  fs.rmSync(HOME, { recursive: true, force: true });
});

const failsWith = (kind) => (err) => {
  assert.equal(err.kind, kind);
  assert.equal(err.message, M[kind]);
  assert.ok(!String(err.stack).includes(KEY));
  assert.equal(err.cause, undefined);
  return true;
};

// ---------------------------------------------------------------- messages

test('cleanMessages keeps the last 12 turns, cuts long text and ends with the user', () => {
  assert.deepEqual(assistant.cleanMessages([{ role: 'user', text: '  hi  ', extra: 1 }]), [{ role: 'user', text: 'hi' }]);
  const many = Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: 'turn ' + i }));
  const kept = assistant.cleanMessages(many);
  assert.equal(kept.length, 12);
  assert.equal(kept[0].text, 'turn 19');
  assert.equal(kept[11].text, 'turn 30');
  assert.equal(assistant.cleanMessages([{ role: 'user', text: 'x'.repeat(5000) }])[0].text.length, 1000);
  const emoji = assistant.cleanMessages([{ role: 'user', text: '\u{1F600}'.repeat(1500) }])[0].text;
  assert.equal(Array.from(emoji).length, 1000);
  assert.ok(!/[\ud800-\udbff]$/.test(emoji));
});

test('cleanMessages throws on anything else', () => {
  const bad = [undefined, null, 'hi', {}, [], [null], ['hi'], [{ role: 'system', text: 'x' }], [{ role: 'user' }],
    [{ role: 'user', text: 5 }], [{ text: 'x' }], [{ role: 'assistant', text: 'x' }], [{ role: 'user', text: '   ' }],
    [{ role: 'user', text: 'a' }, { role: 'assistant', text: 'b' }]];
  for (const raw of bad) assert.throws(() => assistant.cleanMessages(raw), Error, JSON.stringify(raw));
});

// ---------------------------------------------------------------- catalogue and request

test('the catalogue is numbered from 1 and matches the search index', () => {
  const index = require('../app/gallery/search-index.json');
  const { entries, pages } = assistant.catalog();
  assert.equal(entries.length, index.length, 'every tile in the index is in the catalogue');
  entries.forEach((entry, i) => assert.equal(entry.n, i + 1));
  assert.deepEqual(Object.keys(entries[0]).sort(), ['id', 'n', 'name', 'page', 'pageTitle', 'section', 'tags', 'text']);
  assert.deepEqual([...pages].sort(), [...new Set(index.map((t) => t.page))].sort());
  assert.equal(assistant.get(1), entries[0]);
  assert.equal(assistant.get(entries.length), entries[entries.length - 1]);
  for (const n of [0, -1, entries.length + 1, 1.5, '1', null, undefined, NaN]) assert.equal(assistant.get(n), null, String(n));
  const lines = assistant.promptText().split('\n');
  assert.equal(lines.length, entries.length);
  assert.equal(lines[0].split('\t').length, 6);
  assert.equal(lines[0].split('\t')[0], '1');
  assert.equal(assistant.catalog().entries, entries, 'built once');
});

test('constants: model, endpoint and limits', () => {
  assert.equal(assistant.MODEL, 'gemini-3.5-flash-lite');
  assert.equal(assistant.ENDPOINT, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(assistant.limiter.perMinute, 20);
  assert.equal(assistant.limiter.perDay, 300);
});

test('ask sends the key in a header only, with the revision, model and catalogue', async () => {
  await assistant.ask(KEY, [{ role: 'user', text: 'one\ntwo' }, { role: 'assistant', text: 'ok' }, { role: 'user', text: 'three' }]);
  assert.equal(seen.length, 1);
  const [call] = seen;
  assert.equal(call.method, 'POST');
  assert.equal(call.url, '/v1beta/interactions');
  assert.equal(call.headers['x-goog-api-key'], KEY);
  assert.equal(call.headers['api-revision'], '2026-05-20');
  assert.ok(!call.url.includes(KEY) && !call.body.includes(KEY));
  const sent = JSON.parse(call.body);
  assert.equal(sent.model, assistant.MODEL);
  assert.equal(sent.store, false);
  assert.equal(sent.input, 'User: one two\nAssistant: ok\nUser: three');
  assert.ok(sent.system_instruction.endsWith(assistant.promptText()));
  assert.equal(sent.response_format.mime_type, 'application/json');
});

test('picks come from the catalogue only: no injected ids, bad numbers or duplicates, at most 8', async () => {
  const { entries } = assistant.catalog();
  answer = modelJson({
    reply: 'r'.repeat(900),
    picks: [
      { n: 2, reason: 'x'.repeat(500), id: 'evil', page: 'https://evil.example', name: 'Evil', section: 'Evil' },
      { n: 0 }, { n: -3 }, { n: entries.length + 1 }, { n: 1.5 }, { n: '3' }, { n: true }, { id: 'evil' }, null, 'x',
      { n: 2, reason: 'again' },
      ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => ({ n, reason: 'ok' }))
    ]
  });
  const out = await assistant.ask(KEY, ASK);
  assert.equal(out.reply.length, 400);
  assert.equal(out.picks.length, 8);
  assert.deepEqual(out.picks.map((p) => p.id), [2, 3, 4, 5, 6, 7, 8, 9].map((n) => entries[n - 1].id));
  const first = entries[1];
  assert.deepEqual(out.picks[0], { id: first.id, page: first.page, name: first.name, section: first.section, reason: 'x'.repeat(160) });
  assert.ok(!JSON.stringify(out).includes('evil'));
});

test('a good reply in a code fence or as plain words is read', async () => {
  answer = modelSays('```json\n{"reply":"Fenced.","picks":[]}\n```');
  assert.deepEqual(await assistant.ask(KEY, ASK), { reply: 'Fenced.', picks: [] });
  answer = modelSays('Which screen is it for?');
  assert.deepEqual(await assistant.ask(KEY, ASK), { reply: 'Which screen is it for?', picks: [] });
});

test('a key echoed by the model is hidden', async () => {
  answer = modelJson({ reply: 'key ' + KEY, picks: [{ n: 1, reason: KEY }] });
  assert.ok(!JSON.stringify(await assistant.ask(KEY, ASK)).includes(KEY));
});

test('empty or malformed replies map to "empty"', async () => {
  const bad = [reply(200, ''), reply(200, 'not json <html>'), reply(200, {}), reply(200, { steps: [] }),
    reply(200, { steps: 'x' }), modelSays(''), modelJson({ reply: '', picks: [] }),
    modelJson({ reply: '', picks: [{ n: 999999, reason: 'x' }] })];
  for (const handler of bad) {
    answer = handler;
    await assert.rejects(assistant.ask(KEY, ASK), failsWith('empty'));
  }
});

test('error statuses map to fixed sentences and provider text is dropped', async () => {
  const cases = [[401, 'auth'], [403, 'auth'], [429, 'quota'], [500, 'unavailable'], [503, 'unavailable'],
    [400, 'rejected'], [404, 'rejected']];
  for (const [status, kind] of cases) {
    answer = reply(status, { error: { code: status, message: 'PROVIDER-WORDS ' + KEY } });
    await assert.rejects(assistant.ask(KEY, ASK), (err) => {
      failsWith(kind)(err);
      assert.ok(!(err.message + String(err.detail)).includes('PROVIDER-WORDS'), String(status));
      return true;
    });
  }
});

test('a redirect is not followed, and no server means "offline"', async () => {
  answer = (req, res) => { res.writeHead(302, { Location: '/elsewhere' }); res.end(); };
  await assert.rejects(assistant.ask(KEY, ASK), failsWith('offline'));
  assert.equal(seen.length, 1);
  process.env.VIBE_UI_GEMINI_ENDPOINT = 'http://127.0.0.1:1/';
  await assert.rejects(assistant.ask(KEY, ASK), failsWith('offline'));
});

test('a slow reply maps to "timeout" after the 20 second limit', async () => {
  const original = AbortSignal.timeout;
  const asked = [];
  AbortSignal.timeout = (ms) => { asked.push(ms); return original.call(AbortSignal, 200); };
  try {
    answer = () => {}; // never answers
    await assert.rejects(assistant.ask(KEY, ASK), failsWith('timeout'));
  } finally {
    AbortSignal.timeout = original;
    fake.closeAllConnections();
  }
  assert.deepEqual(asked, [20000]);
});

test('test() reports ok or a fixed sentence', async () => {
  assert.equal((await assistant.test(KEY)).ok, true);
  assert.equal(seen[0].headers['x-goog-api-key'], KEY);
  assert.ok(seen[0].body.length < 1000, 'cheap: no catalogue');
  answer = reply(403, { error: { message: 'PROVIDER-WORDS' } });
  assert.deepEqual(await assistant.test(KEY), { ok: false, message: M.auth });
  seen = [];
  assert.equal((await assistant.test('')).ok, false);
  assert.equal(seen.length, 0);
});

test('VIBE_UI_GEMINI_ENDPOINT with a non-local host is ignored', async () => {
  const guarded = global.fetch;
  const urls = [];
  global.fetch = async (url) => {
    urls.push(String(url));
    return new Response(JSON.stringify({ output_text: '{"reply":"ok","picks":[]}' }), { status: 200 });
  };
  try {
    for (const value of ['http://evil.example/x', 'https://evil.example/x', 'http://127.0.0.1.evil.example/',
      'http://localhost.evil.example/', 'http://127.0.0.1@evil.example/', 'http://user:pw@127.0.0.1:9/',
      'file://localhost/x', 'not a url', '']) {
      process.env.VIBE_UI_GEMINI_ENDPOINT = value;
      await assistant.ask(KEY, ASK);
    }
  } finally {
    global.fetch = guarded;
  }
  assert.equal(urls.length, 9);
  for (const url of urls) assert.equal(url, assistant.ENDPOINT);
});

// ---------------------------------------------------------------- limiter

test('limiter: 20 a minute, 300 a day, kept in <configDir>/assistant-usage.json', () => {
  const file = path.join(DIR, 'assistant-usage.json');
  fs.rmSync(file, { force: true });
  let now = new Date(2026, 0, 10, 9, 0, 0).getTime();
  const first = assistant.createLimiter({ clock: () => now });
  for (let i = 0; i < 20; i += 1) assert.equal(first.check(), null);
  assert.equal(first.check(), 'minute');
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).count, 20);
  now += 60000;
  assert.equal(first.check(), null);
  for (let i = 21; i < 300; i += 1) {
    now += 4000;
    assert.equal(first.check(), null, 'request ' + i);
  }
  assert.equal(first.check(), 'day');
  assert.equal(assistant.createLimiter({ clock: () => now }).check(), 'day', 'survives a restart');
  now += 24 * 60 * 60 * 1000;
  assert.equal(first.check(), null);
  fs.writeFileSync(file, '{broken');
  assert.equal(assistant.createLimiter({ clock: () => now }).check(), null);
  fs.rmSync(file, { force: true });
});

// ---------------------------------------------------------------- settings

describe('config: assistant key', () => {
  const stored = () => JSON.parse(fs.readFileSync(FILE, 'utf8')).assistant;
  beforeEach(() => fs.rmSync(DIR, { recursive: true, force: true }));

  test('empty by default', () => {
    assert.deepEqual(config.publicAssistant(), { configured: false, keyHint: '', keySource: null, model: '' });
    assert.deepEqual(config.load().assistant, { apiKey: '', model: '' });
  });

  test('saved, masked, kept and cleared', () => {
    const out = config.setAssistant({ apiKey: KEY });
    assert.deepEqual(out, { configured: true, keyHint: '\u2026-000', keySource: 'file', model: '' });
    assert.equal(stored().apiKey, KEY);
    config.setAssistant({ model: 'gemini-other' });
    assert.equal(config.getAssistant().apiKey, KEY);
    assert.equal(config.getAssistant().model, 'gemini-other');
    assert.equal(config.clearAssistantKey().configured, false);
    assert.equal(stored().apiKey, '');
  });

  test('VIBE_UI_GEMINI_KEY wins and is not written to the file', () => {
    config.setAssistant({ apiKey: KEY });
    process.env.VIBE_UI_GEMINI_KEY = ENV_KEY;
    assert.equal(config.getAssistant().apiKey, ENV_KEY);
    assert.deepEqual(config.publicAssistant(), { configured: true, keyHint: '\u2026-999', keySource: 'env', model: '' });
    config.setAssistant({ model: 'gemini-other' });
    assert.ok(!fs.readFileSync(FILE, 'utf8').includes(ENV_KEY));
  });

  test('bad input is rejected, and voice settings are left alone', () => {
    for (const patch of [null, 'x', { apiKey: 5 }, { apiKey: 'a b' }, { apiKey: 'x'.repeat(600) }, { model: 'bad model' }]) {
      assert.throws(() => config.setAssistant(patch), Error, JSON.stringify(patch));
    }
    assert.ok(!fs.existsSync(FILE));
    config.setVoice({ provider: 'openai', apiKey: KEY });
    config.setAssistant({ apiKey: ENV_KEY });
    assert.equal(config.getVoice().apiKey, KEY);
    config.clearAssistantKey();
    assert.equal(config.getVoice().apiKey, KEY);
  });
});

// ---------------------------------------------------------------- routes

describe('routes', () => {
  let site;
  let token;
  const bodies = [];

  function raw(method, urlPath, given = {}, body) {
    const headers = { 'X-Vibe-Secret': site.secret, ...given };
    return new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: site.port, method, path: urlPath, headers, agent: false }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          bodies.push(text + JSON.stringify(res.headers));
          let json = null;
          try { json = JSON.parse(text); } catch { /* not JSON */ }
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      });
      req.on('error', reject);
      req.setTimeout(10000, () => req.destroy(new Error('timeout')));
      req.end(body);
    });
  }
  function send(method, p, data, headers = {}) {
    const body = data === undefined ? undefined : typeof data === 'string' ? data : JSON.stringify(data);
    const all = { 'X-Vibe-Token': token, ...headers };
    if (body !== undefined) {
      all['Content-Type'] = 'application/json';
      all['Content-Length'] = Buffer.byteLength(body);
    }
    return raw(method, p, all, body);
  }
  const chat = (data, headers) => send('POST', '/api/assistant/chat', data, headers);
  const save = (data) => send('POST', '/api/settings', data);
  const ROUTES = [['GET', '/api/assistant/health'], ['POST', '/api/assistant/chat'], ['POST', '/api/assistant/test'],
    ['DELETE', '/api/settings/assistant-key']];

  before(async () => {
    fs.rmSync(DIR, { recursive: true, force: true });
    site = await server.start({ port: 4950, open: false });
    token = (await raw('GET', '/api/session')).json.token;
  });
  after(async () => {
    if (site) await site.close();
  });

  test('guard: no token and foreign Origin', async () => {
    config.setAssistant({ apiKey: KEY });
    for (const [method, route] of ROUTES) {
      if (method !== 'GET') assert.equal((await raw(method, route)).status, 403, 'no token ' + route);
      const foreign = await raw(method, route, { Origin: 'http://evil.example', 'X-Vibe-Token': token });
      assert.equal(foreign.status, 403, 'origin ' + route);
    }
    assert.equal(seen.length, 0);
    assert.equal(config.getAssistant().apiKey, KEY, 'refused delete changed nothing');
    config.clearAssistantKey();
  });

  test('without a key: health says so, chat is 503, test says why', async () => {
    const health = await raw('GET', '/api/assistant/health');
    assert.equal(health.status, 200);
    assert.deepEqual(health.json, {
      ok: true, hasKey: false, tiles: assistant.catalog().entries.length,
      pages: [...assistant.catalog().pages], limits: { perMinute: 20, perDay: 300 }
    });
    const res = await chat({ messages: ASK });
    assert.equal(res.status, 503);
    assert.deepEqual(res.json, { error: M.no_key });
    const check = await send('POST', '/api/assistant/test');
    assert.deepEqual(check.json, { ok: false, message: M.no_key });
    assert.equal(seen.length, 0);
  });

  test('settings: assistant only, voice only, both', async () => {
    const only = await save({ assistant: { apiKey: KEY } });
    assert.equal(only.status, 200, only.text);
    assert.deepEqual(only.json.assistant, { configured: true, keyHint: '\u2026-000', keySource: 'file', model: '' });
    assert.equal(only.json.voice.configured, false);

    const voiceOnly = await save({ voice: { provider: 'groq', apiKey: KEY } });
    assert.equal(voiceOnly.status, 200, voiceOnly.text);
    assert.equal(voiceOnly.json.voice.provider, 'groq');
    assert.equal(voiceOnly.json.assistant.configured, true);

    const both = await save({ assistant: { model: 'gemini-other' }, voice: { provider: 'groq', language: 'en' } });
    assert.equal(both.status, 200, both.text);
    assert.equal(both.json.assistant.model, 'gemini-other');
    assert.equal(both.json.voice.language, 'en');

    assert.equal((await save({ assistant: { model: '' }, voice: { language: 'fr' } })).status, 400, 'voice needs a provider');
    assert.equal((await save({})).status, 400);
    const half = await save({ assistant: { model: 'gemini-third' }, voice: { provider: 'nobody' } });
    assert.equal(half.status, 400);
    assert.equal(config.getAssistant().model, 'gemini-other', 'nothing half saved');
    await save({ assistant: { model: '' } });

    const settings = (await raw('GET', '/api/settings')).json;
    assert.deepEqual(settings.assistant, { configured: true, keyHint: '\u2026-000', keySource: 'file', model: '' });
    assert.deepEqual(settings.assistantInfo, { model: assistant.MODEL, keyHelp: 'https://aistudio.google.com/apikey' });
    assert.deepEqual((await raw('GET', '/api/state')).json.assistant, settings.assistant);
  });

  test('chat answers with a reply and picks, and test succeeds', async () => {
    const res = await chat({ messages: ASK });
    assert.equal(res.status, 200, res.text);
    const tile = assistant.get(1);
    assert.deepEqual(res.json, {
      reply: 'Try these.',
      picks: [{ id: tile.id, page: tile.page, name: tile.name, section: tile.section, reason: 'Fits a like.' }]
    });
    assert.equal(seen[0].headers['x-goog-api-key'], KEY);
    assert.equal((await raw('GET', '/api/assistant/health')).json.hasKey, true);
    assert.equal((await send('POST', '/api/assistant/test')).json.ok, true);
  });

  test('a bad chat request is 400, an oversized one 413, and Google is not called', async () => {
    for (const data of [{}, { messages: [] }, { messages: 'x' }, { messages: [{ role: 'system', text: 'x' }] }]) {
      const res = await chat(data);
      assert.equal(res.status, 400, JSON.stringify(data));
      assert.deepEqual(res.json, { error: M.bad_request });
    }
    assert.equal((await chat('{bad')).status, 400);
    const big = await chat({ messages: ASK, pad: 'x'.repeat(21 * 1024) }).catch(() => ({ status: 413 }));
    assert.equal(big.status, 413);
    assert.equal(seen.length, 0);
  });

  test('provider trouble is 502 with the fixed sentence only, even if the key is echoed', async () => {
    for (const [status, kind] of [[401, 'auth'], [429, 'quota'], [500, 'unavailable'], [400, 'rejected']]) {
      answer = reply(status, { error: { message: 'PROVIDER-WORDS ' + KEY } });
      const res = await chat({ messages: ASK });
      assert.equal(res.status, 502, String(status));
      assert.deepEqual(res.json, { error: M[kind] });
    }
    answer = reply(200, 'nonsense');
    assert.deepEqual((await chat({ messages: ASK })).json, { error: M.empty });
    answer = modelJson({ reply: 'your key is ' + KEY, picks: [] });
    assert.ok(!(await chat({ messages: ASK })).text.includes(KEY));
  });

  test('the environment key is used and never shown', async () => {
    process.env.VIBE_UI_GEMINI_KEY = ENV_KEY;
    answer = modelJson({ reply: 'echo ' + ENV_KEY, picks: [] });
    assert.ok(!(await chat({ messages: ASK })).text.includes(ENV_KEY));
    assert.equal(seen[0].headers['x-goog-api-key'], ENV_KEY);
    assert.equal((await raw('GET', '/api/settings')).json.assistant.keySource, 'env');
  });

  test('the app files are served and shell.js loads them after voice.js', async () => {
    const js = await raw('GET', '/assistant.js');
    assert.equal(js.status, 200);
    assert.equal((await raw('GET', '/assistant.css')).status, 200);
    const shell = (await raw('GET', '/shell.js')).text;
    assert.ok(shell.indexOf('/voice.js') !== -1 && shell.indexOf('/assistant.js') > shell.indexOf('/voice.js'));
  });

  test('429 once the limit is reached', async () => {
    let refused = null;
    for (let i = 0; i < 40 && !refused; i += 1) refused = assistant.limiter.check();
    assert.equal(refused, 'minute');
    const res = await chat({ messages: ASK });
    assert.equal(res.status, 429);
    assert.deepEqual(res.json, { error: M.minute });
    assert.equal(seen.length, 0);
  });

  test('DELETE removes the Gemini key only', async () => {
    const res = await send('DELETE', '/api/settings/assistant-key');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.assistant, { configured: false, keyHint: '', keySource: null, model: '' });
    assert.equal(res.json.voice.configured, true);
    assert.equal(config.getAssistant().apiKey, '');
  });

  test('no response ever held a key', () => {
    assert.ok(bodies.length > 20);
    for (const body of bodies) assert.ok(!body.includes(KEY) && !body.includes(ENV_KEY), body.slice(0, 200));
  });
});

test('a reply with an unclosed code fence and a long run of spaces is parsed quickly', () => {
  const started = process.hrtime.bigint();
  try {
    assistant.parseResponse({ output_text: '```' + ' '.repeat(100000) + 'x' });
  } catch {
    // An unusable reply may throw; only the time matters here.
  }
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  assert.ok(ms < 200, `took ${ms} ms`);
});
