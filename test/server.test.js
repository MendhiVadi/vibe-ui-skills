'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-server-'));
process.env.VIBE_UI_HOME = HOME;
delete process.env.VIBE_UI_VOICE_KEY;

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const server = require('../lib/server.js');

const KEY = 'test-key-000';
const SERVER_FILE = path.join(HOME, '.vibe-ui', 'server.json');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'";
let site;
let token;

before(async () => {
  site = await server.start({ port: 4860, open: false });
  token = (await get('/api/session')).json.token;
});
after(async () => {
  if (site) await site.close();
  fs.rmSync(HOME, { recursive: true, force: true });
});

// Raw request, so the path, Host and Origin are sent exactly as written.
// Every request carries the launch secret (as the command line tool does) unless a test passes
// 'X-Vibe-Secret': null to act as a stranger.
const secrets = new Map();
function raw(method, urlPath, given = {}, body, port = site.port) {
  const headers = { 'X-Vibe-Secret': port === site.port ? site.secret : secrets.get(port) || '', ...given };
  for (const name of Object.keys(headers)) if (headers[name] === null) delete headers[name];
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: urlPath, headers, agent: false }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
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
const get = (p, headers) => raw('GET', p, headers);
function send(method, p, data, headers = {}) {
  const body = data === undefined ? undefined : typeof data === 'string' ? data : JSON.stringify(data);
  const all = { 'X-Vibe-Token': token, ...headers };
  if (body !== undefined) {
    all['Content-Type'] = all['Content-Type'] || 'application/json';
    all['Content-Length'] = Buffer.byteLength(body);
  }
  return raw(method, p, all, body);
}

test('start returns url, port and close, and writes server.json', () => {
  assert.equal(site.url, 'http://127.0.0.1:' + site.port);
  assert.ok(site.port >= 4860 && site.port <= 4880);
  const info = JSON.parse(fs.readFileSync(SERVER_FILE, 'utf8'));
  assert.equal(info.pid, process.pid);
  assert.equal(info.port, site.port);
  assert.equal(info.url, site.url);
  assert.ok(info.startedAt);
});

test('a taken port moves on to the next, and close removes server.json', async () => {
  const second = await server.start({ port: site.port, open: false });
  try {
    assert.ok(second.port > site.port && second.port <= site.port + 20);
  } finally {
    await second.close();
  }
  assert.ok(!fs.existsSync(SERVER_FILE));
});

test('guard: Host', async () => {
  assert.equal((await get('/api/session', { Host: 'localhost:' + site.port })).status, 200);
  for (const host of ['evil.example', 'evil.example:' + site.port, '127.0.0.1', '127.0.0.1:1']) {
    assert.equal((await get('/api/session', { Host: host })).status, 403, host);
    assert.equal((await get('/', { Host: host })).status, 403, host);
  }
});

test('guard: Origin and Sec-Fetch-Site', async () => {
  assert.equal((await get('/api/session', { Origin: site.url })).status, 200);
  for (const origin of ['http://evil.example', 'null', 'https://127.0.0.1:' + site.port]) {
    assert.equal((await get('/api/session', { Origin: origin })).status, 403, origin);
  }
  assert.equal((await get('/api/session', { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await get('/', { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await get('/api/session', { 'Sec-Fetch-Site': 'same-origin' })).status, 200);
});

test('guard: every non-GET request needs the token', async () => {
  for (const [method, route] of [['POST', '/api/install'], ['POST', '/api/uninstall'], ['POST', '/api/settings'],
    ['DELETE', '/api/settings/key'], ['POST', '/api/voice/test'], ['POST', '/api/voice/transcribe'], ['POST', '/api/shutdown']]) {
    for (const headers of [{}, { 'X-Vibe-Token': 'wrong' }]) {
      const res = await raw(method, route, headers);
      assert.equal(res.status, 403, method + ' ' + route);
      assert.equal(typeof res.json.error, 'string');
    }
  }
  assert.ok(token.length >= 24);
});

test('response headers on everything, and no CORS', async () => {
  for (const res of [await get('/'), await get('/api/session'), await get('/nope.html'), await get('/', { Host: 'x' })]) {
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['referrer-policy'], 'no-referrer');
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
    assert.equal(res.headers['content-security-policy'], CSP);
    assert.ok(!Object.keys(res.headers).some((h) => h.startsWith('access-control-')));
  }
});

test('static routes serve the app, gallery and skill files', async () => {
  const wanted = [['/', 'text/html'], ['/skills.html', 'text/html'], ['/settings.html', 'text/html'], ['/shell.css', 'text/css'],
    ['/shell.js', 'javascript'], ['/home.js', 'javascript'], ['/skills.js', 'javascript'], ['/settings.js', 'javascript'],
    ['/voice.js', 'javascript'], ['/gallery/index.html', 'text/html'], ['/gallery/gallery.css', 'text/css'],
    ['/gallery/search-index.json', 'application/json'], ['/skills/loader-motion/example.html', 'text/html'],
    ['/skills/loader-motion/SKILL.md', 'text/plain']];
  for (const [url, type] of wanted) {
    const res = await get(url);
    assert.equal(res.status, 200, url);
    assert.ok(res.headers['content-type'].includes(type), url);
  }
  for (const url of ['/', '/skills.html', '/settings.html']) {
    const { text } = await get(url);
    assert.ok(text.includes('href="/shell.css"') && text.includes('src="/shell.js"'), url);
  }
});

test('static: no traversal, listings, unknown types or unknown skills', async () => {
  const bad = ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json', '/%2e%2e%2fpackage.json',
    '/..%5cpackage.json', '/gallery/../../package.json', '/gallery/..%2f..%2fpackage.json', '/skills/loader-motion/..%2f..%2fREADME.md',
    '/skills/../README.md', '/skills/nope/SKILL.md', '//etc/passwd', '/C:/Windows/win.ini', '/gallery', '/gallery/',
    '/skills/', '/skills/loader-motion', '/%00', '/%', '/lib/config.js', '/../.vibe-ui/server.json'];
  for (const url of bad) assert.equal((await get(url)).status, 404, url);
});

test('GET /api/session and /api/state', async () => {
  const session = (await get('/api/session')).json;
  assert.equal(session.version, require('../package.json').version);
  const state = (await get('/api/state')).json;
  assert.equal(state.home, '~');
  assert.equal(state.platform, process.platform);
  assert.equal(state.skills.length, 15);
  assert.equal(state.voice.configured, false);
  const claude = state.tools.find((t) => t.id === 'claude');
  assert.deepEqual(Object.keys(claude).sort(), ['after', 'confirmed', 'current', 'detected', 'dir', 'docs', 'foreign',
    'id', 'label', 'missing', 'mode', 'outdated', 'total']);
  assert.equal(claude.dir, '~/.claude/skills');
  assert.equal(claude.total, 15);
  assert.equal(claude.missing, 15);
  assert.ok(!(await get('/api/state')).text.includes(JSON.stringify(HOME).slice(1, -1)), 'no full home path');
});

test('install and uninstall through the API', async () => {
  const done = await send('POST', '/api/install', { tools: ['claude'], skills: ['loader-motion'] });
  assert.equal(done.status, 200, done.text);
  assert.equal(done.json.results[0].action, 'installed');
  assert.ok(fs.existsSync(path.join(HOME, '.claude', 'skills', 'loader-motion', 'SKILL.md')));
  const state = (await get('/api/state')).json;
  assert.equal(state.tools.find((t) => t.id === 'claude').current, 1);
  const gone = await send('POST', '/api/uninstall', { tools: ['claude'], skills: ['loader-motion'] });
  assert.equal(gone.json.results[0].action, 'removed');
});

test('API input is checked', async () => {
  const cases = [{ tools: ['../x'] }, { tools: ['nope'] }, { tools: 'claude' }, {}, { tools: ['claude'], skills: ['../x'] }];
  for (const body of cases) {
    const res = await send('POST', '/api/install', body);
    assert.ok(res.status >= 400 && res.status < 500, JSON.stringify(body));
    assert.equal(typeof res.json.error, 'string');
  }
  assert.ok((await send('POST', '/api/install', '{bad')).status === 400);
  assert.ok((await send('POST', '/api/install', '{}', { 'Content-Type': 'text/plain' })).status >= 400);
  const big = await send('POST', '/api/install', { tools: ['claude'], pad: 'x'.repeat(101 * 1024) }).catch(() => ({ status: 413 }));
  assert.equal(big.status, 413);
  assert.equal((await get('/api/nope')).status, 404);
});

test('GET /api/skill/<name>', async () => {
  const data = (await get('/api/skill/loader-motion')).json;
  assert.deepEqual(Object.keys(data).sort(), ['description', 'group', 'hasExample', 'name', 'referenceMd', 'skillMd']);
  assert.equal(data.hasExample, true);
  assert.ok(data.skillMd.startsWith('---') && data.referenceMd.length > 0);
  for (const name of ['nope', '..', '..%2f..', '']) assert.equal((await get('/api/skill/' + name)).status, 404, name);
});

test('settings: save, mask, delete, never send the key back', async () => {
  const first = (await get('/api/settings')).json;
  assert.deepEqual(Object.keys(first.providers), ['openai', 'groq', 'custom']);
  const saved = await send('POST', '/api/settings', { voice: { provider: 'openai', apiKey: KEY } });
  assert.equal(saved.status, 200, saved.text);
  assert.equal(saved.json.voice.keyHint, '\u2026-000');
  for (const res of [saved, await get('/api/settings'), await get('/api/state')]) assert.ok(!res.text.includes(KEY));
  const bad = await send('POST', '/api/settings', { voice: { provider: 'custom', baseUrl: 'http://example.com', apiKey: KEY } });
  assert.equal(bad.status, 400);
  assert.ok(!bad.text.includes(KEY));
  const cleared = await send('DELETE', '/api/settings/key');
  assert.equal(cleared.json.voice.configured, false);
});

test('GET /api/search', async () => {
  const res = (await get('/api/search?q=loader')).json;
  assert.equal(res.q, 'loader');
  assert.ok(res.results.length > 0);
});

test('POST /api/shutdown closes the server', async () => {
  const other = await server.start({ port: 4865, open: false });
  secrets.set(other.port, other.secret);
  try {
    const session = await raw('GET', '/api/session', {}, undefined, other.port);
    const res = await raw('POST', '/api/shutdown', { 'X-Vibe-Token': session.json.token }, undefined, other.port);
    assert.deepEqual(res.json, { ok: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    await assert.rejects(raw('GET', '/api/session', {}, undefined, other.port));
  } finally {
    await other.close();
  }
});

// ---------------------------------------------------------------- signing in

const STRANGER = { 'X-Vibe-Secret': null };

test('a stranger gets no page, no token and no API', async () => {
  for (const p of ['/', '/skills.html', '/shell.js', '/gallery/index.html', '/skills/loader-motion/example.html']) {
    const res = await raw('GET', p, STRANGER);
    assert.equal(res.status, 401, p);
    assert.ok(!res.text.includes(token) && !res.text.includes(site.secret), p);
  }
  for (const p of ['/api/session', '/api/state', '/api/settings', '/api/search?q=button', '/api/assistant/health']) {
    const res = await raw('GET', p, STRANGER);
    assert.equal(res.status, 401, p);
    assert.equal(typeof res.json.error, 'string');
    assert.ok(!res.text.includes(token), p);
  }
  const post = await raw('POST', '/api/shutdown', { ...STRANGER, 'X-Vibe-Token': token });
  assert.equal(post.status, 401);
  assert.equal((await raw('GET', '/api/session')).status, 200, 'the site is still up');
});

test('a wrong launch link or secret is refused', async () => {
  for (const p of ['/open/', '/open/' + 'a'.repeat(48), '/open/' + site.secret + 'x', '/open/' + token]) {
    const res = await raw('GET', p, STRANGER);
    assert.equal(res.status, 401, p);
    assert.equal(res.headers['set-cookie'], undefined, p);
  }
  assert.equal((await raw('GET', '/api/session', { 'X-Vibe-Secret': 'a'.repeat(48) })).status, 401);
  assert.equal((await raw('GET', '/api/session', { ...STRANGER, Cookie: 'vibe_sid_' + site.port + '=' + 'a'.repeat(48) })).status, 401);
});

test('the launch link gives a session cookie that opens the site', async () => {
  assert.equal(site.openUrl, site.url + '/open/' + site.secret);
  const opened = await raw('GET', '/open/' + site.secret, STRANGER);
  assert.equal(opened.status, 200);
  const cookie = String(opened.headers['set-cookie'][0]);
  assert.match(cookie, new RegExp('^vibe_sid_' + site.port + '=[0-9a-f]{48}; Path=/; HttpOnly; SameSite=Strict$'));
  assert.ok(!cookie.includes(site.secret) && !cookie.includes(token), 'the cookie is its own value');
  const jar = { ...STRANGER, Cookie: cookie.split(';')[0] };
  assert.equal((await raw('GET', '/', jar)).status, 200);
  const session = await raw('GET', '/api/session', jar);
  assert.equal(session.json.token, token);
  // The cookie alone does not allow changes: the token header is still needed.
  assert.equal((await raw('POST', '/api/install', { ...jar, 'Content-Type': 'application/json' }, '{"tools":["claude"]}')).status, 403);
  // A cookie for another port's name is not accepted.
  const wrongName = { ...STRANGER, Cookie: cookie.split(';')[0].replace('vibe_sid_' + site.port, 'vibe_sid_1') };
  assert.equal((await raw('GET', '/api/session', wrongName)).status, 401);
});

test('a launch link opened from another site is refused', async () => {
  const res = await raw('GET', '/open/' + site.secret, { ...STRANGER, 'Sec-Fetch-Site': 'cross-site' });
  assert.equal(res.status, 403);
  assert.equal(res.headers['set-cookie'], undefined);
});

test('server.json holds the launch secret and not the token', async () => {
  const other = await server.start({ port: 4866, open: false });
  try {
    const info = JSON.parse(fs.readFileSync(SERVER_FILE, 'utf8'));
    assert.equal(info.secret, other.secret);
    assert.match(info.secret, /^[0-9a-f]{48}$/);
    const session = await raw('GET', '/api/session', { 'X-Vibe-Secret': other.secret }, undefined, other.port);
    assert.ok(!JSON.stringify(info).includes(session.json.token));
    // One site's secret does not open another.
    assert.equal((await raw('GET', '/api/session', { 'X-Vibe-Secret': site.secret }, undefined, other.port)).status, 401);
  } finally {
    await other.close();
  }
});
