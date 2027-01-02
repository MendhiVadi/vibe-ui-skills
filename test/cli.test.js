'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-cli-'));
process.env.VIBE_UI_HOME = HOME;

const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');

const BIN = path.join(__dirname, '..', 'bin', 'vibe-ui.js');
const env = { ...process.env, VIBE_UI_HOME: HOME };
delete env.VIBE_UI_VOICE_KEY;
delete env.VIBE_UI_ASK;
const CLAUDE = path.join(HOME, '.claude', 'skills');
let child = null;

function cli(...args) {
  return spawnSync(process.execPath, [BIN, ...args], { env, cwd: HOME, encoding: 'utf8', input: '', timeout: 30000 });
}
const installed = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).length : 0);

beforeEach(() => {
  for (const entry of fs.readdirSync(HOME)) fs.rmSync(path.join(HOME, entry), { recursive: true, force: true });
});
after(() => {
  if (child && child.exitCode === null) child.kill();
  fs.rmSync(HOME, { recursive: true, force: true });
});

test('version, help and tools exit 0', () => {
  for (const flag of ['--version', '-v']) assert.equal(cli(flag).stdout.trim(), require('../package.json').version);
  for (const flag of ['help', '--help', '-h']) {
    const res = cli(flag);
    assert.equal(res.status, 0);
    assert.ok(res.stdout.includes('uninstall'));
  }
  const res = cli('tools');
  assert.equal(res.status, 0);
  assert.ok(res.stdout.includes('antigravity') && res.stdout.includes('~/.agents/skills'));
});

test('status prints a table and changes nothing', () => {
  const res = cli('status');
  assert.equal(res.status, 0, res.stderr);
  assert.ok(res.stdout.includes('Claude Code') && res.stdout.includes('~/.claude/skills'));
  assert.deepEqual(fs.readdirSync(HOME), []);
});

test('install --dir and uninstall --dir', () => {
  const dir = path.join(HOME, 'custom');
  const res = cli('install', '--dir', dir);
  assert.equal(res.status, 0, res.stderr);
  assert.equal(installed(dir), 16);
  assert.equal(cli('uninstall', '--dir', dir).status, 0);
  assert.equal(installed(dir), 0);
});

test('install with --skills, --project, --all', () => {
  assert.equal(cli('install', 'claude', '--skills', 'loader-motion,visual-styles').status, 0);
  assert.equal(installed(CLAUDE), 2);
  assert.equal(cli('install', 'kiro', '--project', '--skills', 'loader-motion').status, 0);
  assert.equal(installed(path.join(HOME, '.kiro', 'skills')), 1);
  assert.equal(cli('install', '--all', '--skills', 'icon-state-motion').status, 0);
  assert.equal(installed(CLAUDE), 3);
});

test('setup without a terminal installs into every detected tool', () => {
  fs.mkdirSync(path.join(HOME, '.claude'));
  for (const args of [[], ['setup', '--yes']]) {
    const res = cli(...args);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(installed(CLAUDE), 16);
  }
  assert.ok(!fs.existsSync(path.join(HOME, '.agents')));
});

test('bad usage exits 2 and installs nothing', () => {
  for (const args of [['nonsense'], ['install'], ['install', 'nope'], ['install', 'claude', '--bogus'],
    ['install', '--dir'], ['start', '--port', 'abc'], ['status', 'extra']]) {
    const res = cli(...args);
    assert.equal(res.status, 2, args.join(' '));
    assert.ok(res.stderr.length > 0);
  }
  assert.deepEqual(fs.readdirSync(HOME), []);
});

test('an error result exits 1', () => {
  fs.writeFileSync(path.join(HOME, 'afile'), 'x');
  const res = cli('install', '--dir', path.join(HOME, 'afile'), '--skills', 'loader-motion');
  assert.equal(res.status, 1, res.stdout + res.stderr);
});

test('stop with nothing running exits 0', () => {
  assert.equal(cli('stop').status, 0);
});

test('start serves the site until stop', { timeout: 30000 }, async () => {
  child = spawn(process.execPath, [BIN, 'start', '--port', '4875', '--no-open'], { env, cwd: HOME, stdio: ['ignore', 'pipe', 'pipe'] });
  const exited = new Promise((resolve) => child.once('exit', resolve));
  const url = await new Promise((resolve, reject) => {
    let text = '';
    child.stdout.on('data', (c) => {
      text += c;
      const found = /http:\/\/127\.0\.0\.1:\d+/.exec(text);
      if (found) resolve(found[0]);
    });
    exited.then(() => reject(new Error('start exited early: ' + text)));
  });
  // Without the launch secret the site answers 401; with it (from server.json) it answers.
  assert.equal((await fetch(url + '/api/session', { headers: { Connection: 'close' } })).status, 401);
  const secret = JSON.parse(fs.readFileSync(path.join(HOME, '.vibe-ui', 'server.json'), 'utf8')).secret;
  assert.equal((await fetch(url + '/api/session', { headers: { Connection: 'close', 'X-Vibe-Secret': secret } })).status, 200);
  // A second start finds the running site and prints its launch link.
  const again = cli('start', '--no-open');
  assert.equal(again.status, 0, again.stdout + again.stderr);
  assert.ok(again.stdout.includes(url + '/open/' + secret), again.stdout);
  const res = cli('stop');
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.equal(await exited, 0);
  assert.ok(!fs.existsSync(path.join(HOME, '.vibe-ui', 'server.json')));
});
