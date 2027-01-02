'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-ui-install-'));
process.env.VIBE_UI_HOME = HOME;

const { test, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const paths = require('../lib/paths.js');
const tools = require('../lib/tools.js');
const installer = require('../lib/install.js');

const CLAUDE = path.join(HOME, '.claude', 'skills');
const SHARED = path.join(HOME, '.agents', 'skills');
const ONE = 'loader-motion';
const TWO = 'visual-styles';

function wipe() {
  for (const entry of fs.readdirSync(HOME)) fs.rmSync(path.join(HOME, entry), { recursive: true, force: true });
}
beforeEach(wipe);
after(() => fs.rmSync(HOME, { recursive: true, force: true }));

function files(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name), prefix + e.name + '/') : [prefix + e.name]).sort();
}
const stateOf = (tool, name, opts) => installer.status(tool, opts).skills.find((s) => s.name === name).state;
const marker = (dir, name) => JSON.parse(fs.readFileSync(path.join(dir, name, '.vibe-ui.json'), 'utf8'));

test('paths follow VIBE_UI_HOME', () => {
  assert.equal(paths.home(), HOME);
  assert.equal(paths.configDir(), path.join(HOME, '.vibe-ui'));
  assert.equal(paths.expand('~/x/y'), path.join(HOME, 'x', 'y'));
  assert.equal(paths.expand('a'), path.resolve('a'));
  assert.equal(paths.display(path.join(HOME, 'x', 'y')), '~/x/y');
  const pkg = require('../package.json');
  assert.equal(paths.version(), pkg.version);
  assert.equal(pkg.name, 'vibe-ui-skills');
  assert.deepEqual(Object.keys(pkg.dependencies || {}), []);
});

test('tool registry has the specified shape, with the shared folder last', () => {
  const last = tools.TOOLS[tools.TOOLS.length - 1];
  assert.equal(last.id, 'agents');
  assert.equal(last.label, 'Shared folder (~/.agents/skills)');
  assert.deepEqual([...last.detect], ['~/.agents']);
  assert.equal(new Set(tools.TOOLS.map((t) => t.id)).size, tools.TOOLS.length);
  for (const t of tools.TOOLS) {
    assert.match(t.id, /^[a-z][a-z0-9-]*$/);
    assert.equal(t.mode, 'skills');
    assert.ok(t.label && t.after && /^https:\/\//.test(t.docs), t.id);
    assert.equal(typeof t.confirmed, 'boolean');
  }
  assert.equal(tools.get('claude').globalDir, '~/.claude/skills');
  assert.equal(tools.get('nope'), null);
});

test('tool registry matches the table in docs/TOOLS.md', () => {
  const doc = fs.readFileSync(path.join(paths.repoRoot(), 'docs', 'TOOLS.md'), 'utf8');
  for (const t of tools.TOOLS) {
    const row = doc.split(/\r?\n/).find((line) => line.startsWith('|') && line.includes('| `' + t.id + '` |'));
    assert.ok(row, 'no row for ' + t.id);
    assert.ok(row.includes('`' + t.globalDir + '`'), t.id + ' user folder');
    assert.ok(row.includes('`' + t.projectDir + '`'), t.id + ' project folder');
    assert.equal(/\|\s*Unconfirmed\s*\|/i.test(row), !t.confirmed, t.id + ' confirmed');
  }
});

test('detection looks only inside VIBE_UI_HOME', () => {
  assert.ok(tools.detect().every((t) => t.detected === false));
  fs.mkdirSync(path.join(HOME, '.claude'));
  assert.deepEqual(tools.detect().filter((t) => t.detected).map((t) => t.id), ['claude']);
});

test('listSkills returns 16 skills in two groups', () => {
  const list = installer.listSkills();
  assert.equal(list.length, 16);
  const visual = list.filter((s) => s.group === 'Visual design').map((s) => s.name).sort();
  assert.deepEqual(visual, ['colour-palettes', 'inspo', 'surface-textures', 'ui-craft-checklist', 'visual-styles']);
  assert.equal(list.filter((s) => s.group === 'Motion').length, 11);
  for (const s of list) {
    assert.ok(s.description, s.name);
    assert.ok(s.files.includes('SKILL.md') && s.lines > 0, s.name);
  }
});

test('install copies the whole folder and writes a marker with the specified hash', () => {
  const [result] = installer.install(['claude'], { skills: ['colour-palettes'] });
  assert.equal(result.action, 'installed');
  assert.equal(result.tool, 'claude');
  assert.equal(result.path, path.join(CLAUDE, 'colour-palettes'));
  const source = path.join(paths.skillsDir(), 'colour-palettes');
  assert.deepEqual(files(result.path).filter((f) => f !== '.vibe-ui.json'), files(source));
  assert.ok(files(result.path).includes('references/palettes.md'));
  const data = marker(CLAUDE, 'colour-palettes');
  assert.deepEqual(Object.keys(data).sort(), ['hash', 'installedAt', 'name', 'version']);
  assert.equal(data.name, 'colour-palettes');
  assert.equal(data.version, paths.version());
  assert.match(data.hash, /^[0-9a-f]{64}$/);
  assert.equal(data.hash, installer.hashFolder(source));
});

test('the hash depends on file names and file bytes', () => {
  const dir = path.join(HOME, 'h');
  fs.mkdirSync(path.join(dir, 'sub'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'sub', 'a.txt'), 'one');
  const first = installer.hashFolder(dir);
  assert.equal(installer.hashFolder(dir), first);
  fs.writeFileSync(path.join(dir, 'sub', 'a.txt'), 'two');
  const second = installer.hashFolder(dir);
  assert.notEqual(second, first);
  fs.renameSync(path.join(dir, 'sub', 'a.txt'), path.join(dir, 'sub', 'b.txt'));
  assert.notEqual(installer.hashFolder(dir), second);
});

test('missing, current, unchanged, outdated, updated', () => {
  assert.equal(stateOf('claude', ONE), 'missing');
  installer.install(['claude'], { skills: [ONE] });
  assert.equal(stateOf('claude', ONE), 'current');
  assert.equal(installer.install(['claude'], { skills: [ONE] })[0].action, 'unchanged');
  const data = marker(CLAUDE, ONE);
  data.hash = '0'.repeat(64);
  fs.writeFileSync(path.join(CLAUDE, ONE, '.vibe-ui.json'), JSON.stringify(data));
  assert.equal(stateOf('claude', ONE), 'outdated');
  assert.equal(installer.install(['claude'], { skills: [ONE] })[0].action, 'updated');
  assert.equal(stateOf('claude', ONE), 'current');
  assert.deepEqual(fs.readdirSync(CLAUDE), [ONE], 'no temporary folders are left');
});

test('spec: "current" means the marker hash equals the source hash', () => {
  installer.install(['claude'], { skills: [ONE] });
  fs.appendFileSync(path.join(CLAUDE, ONE, 'SKILL.md'), '\nedited by the user\n');
  assert.equal(stateOf('claude', ONE), 'current');
});

test('a foreign folder is never touched without force', () => {
  fs.mkdirSync(path.join(CLAUDE, ONE), { recursive: true });
  fs.writeFileSync(path.join(CLAUDE, ONE, 'mine.txt'), 'keep');
  assert.equal(stateOf('claude', ONE), 'foreign');
  assert.equal(installer.install(['claude'], { skills: [ONE] })[0].action, 'skipped');
  assert.equal(installer.uninstall(['claude'], { skills: [ONE] })[0].action, 'skipped');
  assert.deepEqual(files(path.join(CLAUDE, ONE)), ['mine.txt']);
  assert.equal(installer.install(['claude'], { skills: [ONE], force: true })[0].action, 'installed');
  assert.equal(stateOf('claude', ONE), 'current');
});

test('uninstall removes only marked folders and keeps the skills folder', () => {
  installer.install(['claude'], { skills: [ONE, TWO] });
  fs.mkdirSync(path.join(CLAUDE, 'someone-elses'));
  const results = installer.uninstall(['claude'], {});
  assert.equal(results.filter((r) => r.action === 'removed').length, 2);
  assert.equal(results.filter((r) => r.action === 'skipped').length, 14);
  assert.deepEqual(fs.readdirSync(CLAUDE), ['someone-elses']);
  installer.uninstall(['claude'], {});
  assert.ok(fs.existsSync(CLAUDE));
});

test('the default is all 16 skills', () => {
  const results = installer.install(['claude'], {});
  assert.equal(results.length, 16);
  assert.ok(results.every((r) => r.action === 'installed'));
});

test('tools that share a folder report unchanged the second time', () => {
  const results = installer.install(['codex', 'cursor'], { skills: [ONE] });
  assert.deepEqual(results.map((r) => r.action), ['installed', 'unchanged']);
  assert.equal(results[0].path, path.join(SHARED, ONE));
  assert.equal(results[1].path, path.join(SHARED, ONE));
});

test('unknown skill names and tool ids are error results, not paths', () => {
  const bad = ['../escape', '..', 'a/b', 'nope', path.join(HOME, 'abs'), ''];
  for (const fn of [installer.install, installer.uninstall]) {
    const skills = fn(['claude'], { skills: bad });
    assert.equal(skills.length, bad.length);
    assert.ok(skills.every((r) => r.action === 'error'));
    const ids = fn(['../../x', 'nope', '__proto__'], { skills: [ONE] });
    assert.ok(ids.length === 3 && ids.every((r) => r.action === 'error'));
  }
  assert.deepEqual(fs.readdirSync(HOME), []);
});

test('project scope installs under the project folder', () => {
  const projectDir = path.join(HOME, 'project');
  fs.mkdirSync(projectDir);
  const opts = { skills: [ONE], scope: 'project', projectDir };
  const [result] = installer.install(['cline'], opts);
  assert.equal(result.path, path.join(projectDir, '.cline', 'skills', ONE));
  assert.equal(stateOf('cline', ONE, { scope: 'project', projectDir }), 'current');
  assert.equal(installer.uninstall(['cline'], opts)[0].action, 'removed');
});
