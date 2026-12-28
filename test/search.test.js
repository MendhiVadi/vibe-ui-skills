'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-search-'));
process.env.VIBE_UI_HOME = HOME;

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const paths = require('../lib/paths.js');
const search = require('../lib/search.js');

const gallery = path.join(paths.appDir(), 'gallery');
let index;

before(() => {
  index = JSON.parse(fs.readFileSync(path.join(gallery, 'search-index.json'), 'utf8'));
  search.build();
});
after(() => fs.rmSync(HOME, { recursive: true, force: true }));

const STOP = new Set(['a', 'the', 'make', 'my', 'me', 'it', 'please', 'want', 'need', 'like', 'to', 'for', 'with',
  'that', 'this', 'some', 'add', 'of', 'and', 'is', 'feel', 'look']);
const words = (s) => String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const match = (field, q) => (field.includes(q) ? 1 : field.some((w) => w.startsWith(q)) ? 0.5 : 0);

test('search-index.json has the specified shape and points at real pages', () => {
  assert.ok(index.length > 0);
  const seen = new Set();
  for (const e of index) {
    for (const key of ['page', 'pageTitle', 'id', 'name', 'text', 'tags']) assert.equal(typeof e[key], 'string', key);
    assert.ok(fs.existsSync(path.join(gallery, e.page)), e.page);
    assert.ok(!seen.has(e.page + '#' + e.id), 'duplicate ' + e.page + '#' + e.id);
    seen.add(e.page + '#' + e.id);
  }
});

test('results have the specified shape and urls', () => {
  const results = search.search('loader spinner', 100);
  assert.ok(results.some((r) => r.type === 'skill' && r.name === 'loader-motion' && r.url === '/skills.html#loader-motion'));
  for (const r of results) {
    assert.deepEqual(Object.keys(r).sort(), ['group', 'name', 'score', 'text', 'type', 'url']);
    if (r.type === 'tile') assert.match(r.url, /^\/gallery\/[\w-]+\.html#[\w-]+$/);
  }
});

test('limit defaults to 24', () => {
  assert.equal(search.search('button').length <= 24, true);
  assert.equal(search.search('button', 3).length, 3);
});

test('ordered by score, then shorter name', () => {
  const results = search.search('button press', 100);
  for (let i = 1; i < results.length; i += 1) {
    const a = results[i - 1];
    const b = results[i];
    assert.ok(a.score > b.score || (a.score === b.score && a.name.length <= b.name.length), a.name + ' / ' + b.name);
  }
});

test('empty and unmatched queries return nothing; case is ignored', () => {
  assert.deepEqual(search.search(''), []);
  assert.deepEqual(search.search('zzzzqqqq'), []);
  assert.deepEqual(search.search('LOADER'), search.search('loader'));
});

test('stop words do not change the result', () => {
  assert.deepEqual(search.search('please make my loader feel like that'), search.search('loader'));
});

test('a query made only of stop words returns nothing', () => {
  assert.deepEqual(search.search('please make it for me'), []);
});

test('tile scores are name x3 + tags x2 + text x1, prefixes half', () => {
  for (const query of ['heart', 'button', 'tab', 'scroll', 'glass', 'icons', 'pointer', 'num']) {
    assert.ok(!STOP.has(query));
    const expected = new Map();
    for (const e of index) {
      const score = 3 * match(words(e.name), query) + 2 * match(words(e.tags), query) + match(words(e.text), query);
      if (score > 0) expected.set('/gallery/' + e.page + '#' + e.id, score);
    }
    const got = search.search(query, 100).filter((r) => r.type === 'tile');
    for (const r of got) assert.equal(r.score, expected.get(r.url) || 0, query + ' ' + r.url);
  }
});

test('a skill gets +1 when the query matches its description', () => {
  const skills = require('../lib/install.js').listSkills();
  const query = 'spinner';
  const skill = skills.find((s) => s.name === 'loader-motion');
  const expected = 3 * match(words(skill.name), query) + match(words(skill.description), query) + 1;
  assert.ok(match(words(skill.description), query) > 0);
  assert.equal(search.search(query, 100).find((r) => r.name === 'loader-motion').score, expected);
});
