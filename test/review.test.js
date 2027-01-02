'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-review-'));
process.env.VIBE_UI_HOME = HOME;

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const review = require('../lib/review.js');

const ROOT = path.join(__dirname, '..');
const OPEN = path.join(ROOT, 'skills', 'inspo', 'open.cjs');
const SAVED = path.join(HOME, '.vibe-ui', 'review.json');
const run = (...args) => spawnSync(process.execPath, [OPEN, ...args], { env: { ...process.env, VIBE_UI_HOME: HOME }, encoding: 'utf8', timeout: 30000 });
const write = (value) => {
  const file = path.join(HOME, 'mine.json');
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value));
  return file;
};

after(() => fs.rmSync(HOME, { recursive: true, force: true }));

test('there is no review until an AI tool sends one', () => {
  assert.deepEqual(review.read(), { state: 'none' });
});

test('a review sent by the skill is cleaned and shown', () => {
  const sent = run('send', write({
    project: 'Shop', summary: 'Good.', reviewedBy: 'A model', extra: 'dropped',
    fixed: [{ title: 'Button', where: 'a.css', change: 'Press' }, null],
    items: [
      { kind: 'theme', title: 'Blue', what: 'One blue', colours: ['#112233', 'red;x', '#12'], example: '../x', effort: 'huge', secret: 'dropped' },
      { kind: 'animation', title: 'x'.repeat(500), what: 'Move', example: 'wheel', effort: 'small' }
    ]
  }));
  assert.equal(sent.status, 0, sent.stderr);
  const got = review.read();
  assert.equal(got.state, 'ready');
  assert.deepEqual(Object.keys(got.review).sort(), ['fixed', 'items', 'project', 'reviewedBy', 'summary']);
  assert.equal(got.review.fixed.length, 1);
  const [theme, motion] = got.review.items;
  assert.deepEqual(theme.colours, ['#112233']);
  assert.equal(theme.example, '');
  assert.equal(theme.effort, '');
  assert.ok(!('secret' in theme));
  assert.equal(motion.title.length, 120);
  assert.equal(motion.example, 'wheel');
});

test('a review that cannot be used is refused and the last one is kept', () => {
  const before = fs.readFileSync(SAVED, 'utf8');
  for (const bad of ['not json', {}, { items: [{ title: 'No kind', what: 'x' }] }, { items: [{ kind: 'theme', title: 'No what' }] }]) {
    assert.equal(run('send', write(bad)).status, 2, JSON.stringify(bad));
  }
  assert.equal(run('send', path.join(HOME, 'missing.json')).status, 2);
  assert.equal(run('--for').status, 2);
  assert.equal(run('landing;x').status, 2);
  assert.equal(fs.readFileSync(SAVED, 'utf8'), before);
});

test('a damaged or oversized file counts as no review', () => {
  for (const text of ['{', '[]', '{"state":"ready","at":"never","review":{}}', JSON.stringify({ state: 'ready', at: new Date().toISOString() }), ' '.repeat(210 * 1024)]) {
    fs.writeFileSync(SAVED, text);
    assert.deepEqual(review.read(), { state: 'none' });
  }
  fs.writeFileSync(SAVED, JSON.stringify({ state: 'looking', project: 'Shop', at: new Date().toISOString() }));
  assert.equal(review.read().state, 'looking');
});
