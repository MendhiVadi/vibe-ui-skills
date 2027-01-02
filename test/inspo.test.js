'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-inspo-'));
process.env.VIBE_UI_HOME = HOME;

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const installer = require('../lib/install.js');
const server = require('../lib/server.js');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'app', 'inspo');
const COPY = path.join(HOME, '.vibe-ui', 'app');
const env = { ...process.env, VIBE_UI_HOME: HOME };
const run = (file, ...args) => spawnSync(process.execPath, [file, ...args], { env, cwd: HOME, encoding: 'utf8', timeout: 30000 });
const get = (url, headers) => new Promise((resolve, reject) => {
  http.get(url, { headers, agent: false }, (res) => {
    let text = '';
    res.on('data', (c) => { text += c; });
    res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text }));
  }).on('error', reject);
});

after(() => {
  run(path.join(ROOT, 'bin', 'vibe-ui.js'), 'stop');
  fs.rmSync(HOME, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

test('the launch link opens only the known pages, and only with the secret', async () => {
  const site = await server.start({ port: 4890, open: false });
  try {
    for (const [name, to] of [['', '/'], ['/landing', '/inspo/landing.html'], ['/elements', '/inspo/elements.html'], ['/colours', '/inspo/colours.html'], ['/review', '/inspo/review.html']]) {
      const res = await get(site.openUrl + name);
      assert.equal(res.status, 200, name);
      assert.ok(res.text.includes('url=' + to + '"'), name);
      assert.ok(res.headers['set-cookie'], name);
    }
    for (const bad of ['/other', '/landing/x', '/constructor', '//landing']) assert.equal((await get(site.openUrl + bad)).status, 401, bad);
    assert.equal((await get(site.url + '/open/' + 'a'.repeat(48) + '/landing')).status, 401);
    const key = { 'X-Vibe-Secret': site.secret };
    assert.equal((await get(site.url + '/inspo/landing.html')).status, 401, 'needs the launch link');
    assert.equal((await get(site.url + '/inspo/landing.html', key)).status, 200);
    const frame = await get(site.url + '/inspo/frames/wheel-sheet.jpg', key);
    assert.equal(frame.headers['content-type'], 'image/jpeg');
    const clip = site.url + '/inspo/video/wheel.mp4';
    const size = fs.statSync(path.join(DIR, 'video', 'wheel.mp4')).size;
    const whole = await get(clip, key);
    assert.equal(whole.status, 200);
    assert.equal(whole.headers['content-type'], 'video/mp4');
    const part = await get(clip, { ...key, Range: 'bytes=100-199' });
    assert.equal(part.status, 206);
    assert.equal(part.headers['content-range'], `bytes 100-199/${size}`);
    assert.equal(part.headers['content-length'], '100');
    assert.equal((await get(clip, { ...key, Range: 'bytes=5-' })).headers['content-range'], `bytes 5-${size - 1}/${size}`);
    assert.equal((await get(clip, { ...key, Range: `bytes=${size}-` })).status, 416);
    assert.equal((await get(clip)).status, 401, 'videos need the launch link too');
    for (const bad of ['/inspo/video/x.jpg', '/inspo/frames/%2e%2e', '/inspo/frames/x.html', '/inspo/a/b']) {
      assert.equal((await get(site.url + bad, key)).status, 404, bad);
    }
    assert.ok(JSON.parse((await get(site.url + '/api/inspo', key)).text).app);
  } finally { await site.close(); }
});

test('installing the inspo skill saves the app, and the last uninstall removes it', () => {
  installer.install(['kiro'], { skills: ['loader-motion'] });
  assert.ok(!fs.existsSync(COPY), 'other skills do not need it');
  installer.install(['kiro', 'claude'], { skills: ['inspo'] });
  assert.ok(fs.existsSync(path.join(COPY, 'bin', 'vibe-ui.js')) && fs.existsSync(path.join(COPY, 'app', 'inspo', 'landing.html')));
  installer.uninstall(['kiro'], {});
  assert.ok(fs.existsSync(COPY), 'claude still has the skill');
  installer.uninstall(['claude'], {});
  assert.ok(!fs.existsSync(COPY));
});

test('a folder that is not ours is never replaced', () => {
  fs.mkdirSync(COPY, { recursive: true });
  fs.writeFileSync(path.join(COPY, 'mine.txt'), 'keep');
  installer.install(['claude'], { skills: ['inspo'] });
  installer.uninstall(['claude'], { skills: ['inspo'] });
  assert.deepEqual(fs.readdirSync(COPY), ['mine.txt']);
  fs.rmSync(COPY, { recursive: true });
});

test('the skill starts the site from the saved copy, returns, reuses it and stops it', async () => {
  installer.install(['claude'], { skills: ['inspo'] });
  const open = path.join(HOME, '.claude', 'skills', 'inspo', 'open.cjs');
  const first = run(open, '--no-open');
  assert.equal(first.status, 0, first.stdout + first.stderr);
  const links = first.stdout.match(/http:\S+\/open\/\S+/g);
  assert.equal(links.length, 4);
  assert.equal((await get(links[0])).status, 200);
  const again = run(open, 'colours', '--no-open');
  assert.equal(again.stdout.match(/http:\S+\/open\/\S+/g)[0], links[2], 'the same site is reused');
  assert.equal(run(open, 'nonsense').status, 2);
  const stop = run(open, 'stop');
  assert.ok(stop.stdout.includes('has stopped'), stop.stdout);
  installer.uninstall(['claude'], { skills: ['inspo'] });
});

test('every full page is listed, complete and offline', () => {
  const window = {};
  new Function('window', fs.readFileSync(path.join(DIR, 'pages.js'), 'utf8'))(window);
  const files = fs.readdirSync(DIR).filter((f) => /^full-/.test(f)).map((f) => f.slice(5, -5)).sort();
  assert.deepEqual(window.INSPO_PAGES.map((p) => p.id).sort(), files);
  assert.equal(files.length, 12);
  for (const id of files) {
    const html = fs.readFileSync(path.join(DIR, `full-${id}.html`), 'utf8');
    const section = html.match(/<section[^>]*id="signature"[^>]*>/)[0];
    const count = Number(section.match(/data-frames="(\d+)"/)[1]);
    assert.match(section, /data-capture="(scroll|time)"/, id);
    const brief = JSON.parse(html.match(/<script type="application\/json" id="brief">([\s\S]*?)<\/script>/)[1]);
    for (const key of ['name', 'summary', 'mobile']) assert.ok(brief[key], id + ' ' + key);
    for (const key of ['how', 'values', 'pitfalls']) assert.ok(brief[key].length > 1, id + ' ' + key);
    assert.equal(brief.frames.length, count, id + ' frame notes');
    assert.equal(count, 8, id);
    for (let i = 1; i <= count; i += 1) assert.ok(fs.existsSync(path.join(DIR, 'frames', `${id}-${i}.jpg`)), `${id}-${i}.jpg`);
    assert.ok(fs.existsSync(path.join(DIR, 'frames', id + '-sheet.jpg')), id + ' sheet');
    const video = fs.readFileSync(path.join(DIR, 'video', id + '.mp4'));
    assert.ok(video.length > 100000 && video.toString('latin1', 4, 8) === 'ftyp', id + ' video');
    assert.ok(html.includes('src="smooth-scroll.js"'), id + ' smooth scrolling');
    assert.ok(/<style data-signature>/.test(html) && /<script data-signature>/.test(html) && html.includes('src="page-bar.js"'), id);
    assert.ok(!/(?:src|href)="(?:https?:)?\/\//.test(html) && !/url\(\s*["']?https?:/.test(html) && !/@import/.test(html), id + ' loads nothing from the web');
    assert.ok(html.includes('prefers-reduced-motion'), id);
  }
});
