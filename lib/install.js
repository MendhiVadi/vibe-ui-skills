'use strict';

// Install, uninstall and status of the skills, per tool folder.
// Every installed skill folder carries a marker file. A folder without one is "foreign": not ours,
// never changed and never removed unless the caller passes force.
// One exception: a folder without a marker whose files are exactly the files of the skill (for
// example copied by install.ps1 or install.sh) counts as 'current', and the next install adopts it by
// writing the marker. None of its files are changed.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const paths = require('./paths.js');
const tools = require('./tools.js');
const appcopy = require('./appcopy.js');

const MARKER = '.vibe-ui.json';
const INSPO = 'inspo'; // the skill that opens the local pages and needs a copy of the app
const NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const VISUAL = new Set(['inspo', 'visual-styles', 'colour-palettes', 'surface-textures', 'ui-craft-checklist']);

// ---------- reading the source skills ----------

function skillNames() {
  let entries;
  try {
    entries = fs.readdirSync(paths.skillsDir(), { withFileTypes: true });
  } catch (err) {
    return [];
  }
  return entries
    .filter((entry) => entry.isDirectory() && NAME_PATTERN.test(entry.name))
    .filter((entry) => fs.existsSync(path.join(paths.skillsDir(), entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
    .sort();
}

// Relative paths (forward slashes, sorted) of every file under dir. The marker file is left out.
function listFiles(dir) {
  const found = [];
  const walk = (current, prefix) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const rel = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.isDirectory()) walk(path.join(current, entry.name), rel);
      else if (entry.isFile() && rel !== MARKER) found.push(rel);
    }
  };
  walk(dir, '');
  return found.sort();
}

// SHA-256 over the relative path and bytes of every file in the folder (sorted).
function hashFolder(dir) {
  const hash = crypto.createHash('sha256');
  for (const rel of listFiles(dir)) {
    hash.update(rel);
    hash.update('\0');
    hash.update(fs.readFileSync(path.join(dir, ...rel.split('/'))));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function readFrontmatter(text) {
  const out = {};
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return out;
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!pair) continue;
    let value = pair[2].trim();
    if (value.startsWith('"')) {
      try {
        value = JSON.parse(value);
      } catch (err) {
        value = value.replace(/^"|"$/g, '');
      }
    } else if (value.startsWith("'") && value.endsWith("'") && value.length > 1) {
      value = value.slice(1, -1).replace(/''/g, "'");
    }
    out[pair[1]] = String(value);
  }
  return out;
}

function listSkills() {
  return skillNames().map((name) => {
    const dir = path.join(paths.skillsDir(), name);
    let text = '';
    try {
      text = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
    } catch (err) {
      text = '';
    }
    const meta = readFrontmatter(text);
    return {
      name,
      description: meta.description || '',
      group: VISUAL.has(name) ? 'Visual design' : 'Motion',
      files: listFiles(dir),
      lines: text === '' ? 0 : text.replace(/\r?\n$/, '').split(/\r?\n/).length
    };
  });
}

// ---------- where a tool's skills go ----------

function fail(message) {
  const err = new Error(message);
  err.code = 'VIBE_UI_BAD_TARGET';
  return err;
}

// -> { tool, dir }. Throws a plain-sentence Error when the target cannot be worked out.
// opts.dir (an extension to the spec, used by "vibe-ui install --dir") installs into exactly that
// folder; the tool is then reported as 'custom'.
function resolveTarget(toolId, opts) {
  const options = opts || {};
  if (options.dir !== undefined && options.dir !== null) {
    if (typeof options.dir !== 'string' || options.dir.trim() === '') {
      throw fail('The folder given with --dir is empty.');
    }
    return { tool: 'custom', dir: paths.expand(options.dir) };
  }
  const tool = tools.get(toolId);
  if (!tool) throw fail('"' + String(toolId) + '" is not a tool this setup knows.');
  const scope = options.scope === undefined ? 'global' : options.scope;
  if (scope === 'global') {
    if (!tool.globalDir) throw fail(tool.label + ' has no user-level skills folder.');
    return { tool: tool.id, dir: paths.expand(tool.globalDir) };
  }
  if (scope === 'project') {
    if (!tool.projectDir) throw fail(tool.label + ' has no project skills folder.');
    const base = path.resolve(options.projectDir || process.cwd());
    return { tool: tool.id, dir: path.join(base, ...tool.projectDir.split('/')) };
  }
  throw fail('Scope must be "global" or "project".');
}

// ---------- state of one installed skill ----------

function readMarker(dest, name) {
  try {
    const marker = JSON.parse(fs.readFileSync(path.join(dest, MARKER), 'utf8'));
    if (marker && typeof marker === 'object' && marker.name === name && typeof marker.hash === 'string') {
      return marker;
    }
  } catch (err) {
    // no marker, or not readable: treated as foreign
  }
  return null;
}

// True when the folder holds only plain files and folders (no links or other entries).
function onlyPlainEntries(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!onlyPlainEntries(path.join(dir, entry.name))) return false;
    } else if (!entry.isFile()) {
      return false;
    }
  }
  return true;
}

// True when a folder without a marker holds exactly the files of the source skill.
function sameAsSource(dest, sourceHash) {
  try {
    return onlyPlainEntries(dest) && hashFolder(dest) === sourceHash;
  } catch (err) {
    return false;
  }
}

// -> { state, adopt }. As the spec says, 'current' means the marker hash equals the source hash;
// the installed files are not hashed again, so a copy the user edited stays 'current' and is not
// overwritten until the skill itself changes.
// adopt is true for a folder with no marker whose content is exactly the source: it is reported as
// 'current' and the next install writes the marker.
function inspect(dest, name, sourceHash) {
  let stat;
  try {
    stat = fs.lstatSync(dest);
  } catch (err) {
    return { state: 'missing', adopt: false };
  }
  if (!stat.isDirectory()) return { state: 'foreign', adopt: false };
  const marker = readMarker(dest, name);
  if (marker) return { state: marker.hash === sourceHash ? 'current' : 'outdated', adopt: false };
  if (sameAsSource(dest, sourceHash)) return { state: 'current', adopt: true };
  return { state: 'foreign', adopt: false };
}

function stateOf(dest, name, sourceHash) {
  return inspect(dest, name, sourceHash).state;
}

// Writes the marker file through a temporary file, so a failed write never leaves half a marker.
function writeMarker(dest, name, hash) {
  const marker = { name, version: paths.version(), hash, installedAt: new Date().toISOString() };
  const file = path.join(dest, MARKER);
  const temp = file + '.tmp-' + process.pid + '-' + crypto.randomBytes(4).toString('hex');
  try {
    fs.writeFileSync(temp, JSON.stringify(marker, null, 2) + '\n');
    renameWithRetry(temp, file);
  } finally {
    try {
      fs.rmSync(temp, { force: true });
    } catch (err) {
      // nothing more to do
    }
  }
}

function status(toolId, opts) {
  const target = resolveTarget(toolId, opts);
  const skills = skillNames().map((name) => ({
    name,
    state: stateOf(path.join(target.dir, name), name, hashFolder(path.join(paths.skillsDir(), name)))
  }));
  return { tool: target.tool, dir: target.dir, skills };
}

// ---------- copying ----------

function copyFolder(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyFolder(source, target);
    else if (entry.isFile()) fs.copyFileSync(source, target);
  }
}

function pause(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  } catch (err) {
    // no pause available: carry on
  }
}

// Windows can refuse a rename for a moment while a scanner holds the folder.
function renameWithRetry(from, to) {
  let lastError = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      fs.renameSync(from, to);
      return;
    } catch (err) {
      lastError = err;
      if (!['EPERM', 'EBUSY', 'EACCES', 'ENOTEMPTY'].includes(err.code)) break;
      pause(60);
    }
  }
  throw lastError;
}

function remove(target) {
  fs.rmSync(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 60 });
}

// Copy to a temporary sibling folder, then rename into place.
function place(source, dir, name, hash) {
  const dest = path.join(dir, name);
  const suffix = process.pid + '-' + crypto.randomBytes(4).toString('hex');
  const temp = path.join(dir, '.' + name + '.tmp-' + suffix);
  const old = path.join(dir, '.' + name + '.old-' + suffix);
  fs.mkdirSync(dir, { recursive: true });
  try {
    copyFolder(source, temp);
    const marker = { name, version: paths.version(), hash, installedAt: new Date().toISOString() };
    fs.writeFileSync(path.join(temp, MARKER), JSON.stringify(marker, null, 2) + '\n');
    let moved = false;
    try {
      fs.lstatSync(dest);
      renameWithRetry(dest, old);
      moved = true;
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    try {
      renameWithRetry(temp, dest);
    } catch (err) {
      if (moved) {
        try {
          fs.renameSync(old, dest);
        } catch (restoreError) {
          // the earlier copy stays under its temporary name
        }
      }
      throw err;
    }
    if (moved) remove(old);
  } finally {
    try {
      remove(temp);
    } catch (err) {
      // nothing more to do
    }
  }
  return dest;
}

// ---------- install and uninstall ----------

function reason(err) {
  const text = err && err.message ? String(err.message) : 'unknown error';
  return text.split('\n')[0];
}

function asIdList(toolIds, opts) {
  if (opts && opts.dir !== undefined && opts.dir !== null) return ['custom'];
  if (Array.isArray(toolIds)) return toolIds;
  if (toolIds === undefined || toolIds === null) return [];
  return [toolIds];
}

// Splits the wanted names into known and unknown. Default: all skills.
function pickSkills(wanted) {
  const known = skillNames();
  if (!Array.isArray(wanted)) return { names: known, unknown: [] };
  const names = [];
  const unknown = [];
  for (const item of wanted) {
    if (typeof item === 'string' && known.includes(item)) {
      if (!names.includes(item)) names.push(item);
    } else {
      unknown.push(String(item).slice(0, 80));
    }
  }
  return { names, unknown };
}

function run(toolIds, opts, each) {
  const options = opts || {};
  const results = [];
  const picked = pickSkills(options.skills);
  for (const id of asIdList(toolIds, options)) {
    let target;
    try {
      target = resolveTarget(id, options);
    } catch (err) {
      results.push({ tool: String(id), skill: null, action: 'error', path: null, message: reason(err) });
      continue;
    }
    for (const bad of picked.unknown) {
      results.push({
        tool: target.tool,
        skill: bad,
        action: 'error',
        path: null,
        message: '"' + bad + '" is not one of the skills.'
      });
    }
    for (const name of picked.names) {
      const dest = path.join(target.dir, name);
      let outcome;
      try {
        outcome = each(target, name, dest);
      } catch (err) {
        outcome = { action: 'error', message: 'Could not finish ' + name + ': ' + reason(err) };
      }
      results.push({ tool: target.tool, skill: name, action: outcome.action, path: dest, message: outcome.message });
    }
  }
  return results;
}

function install(toolIds, opts) {
  const force = Boolean(opts && opts.force);
  const results = run(toolIds, opts, (target, name, dest) => {
    const source = path.join(paths.skillsDir(), name);
    const hash = hashFolder(source);
    const found = inspect(dest, name, hash);
    const state = found.state;
    if (found.adopt) {
      writeMarker(dest, name, hash);
      return { action: 'unchanged', message: name + ' was already there and up to date. Vibe UI now keeps track of it.' };
    }
    if (state === 'current') {
      return { action: 'unchanged', message: name + ' is already up to date.' };
    }
    if (state === 'foreign' && !force) {
      return {
        action: 'skipped',
        message: 'A folder called ' + name + ' is already there and was not put there by Vibe UI. It was left alone. Use --force to replace it.'
      };
    }
    place(source, target.dir, name, hash);
    if (state === 'outdated') return { action: 'updated', message: name + ' was updated.' };
    if (state === 'foreign') return { action: 'installed', message: name + ' was installed in place of the folder that was there.' };
    return { action: 'installed', message: name + ' was installed.' };
  });
  const inspo = results.find((r) => r.skill === INSPO && ['installed', 'updated', 'unchanged'].includes(r.action));
  if (inspo) {
    try {
      appcopy.saveAppCopy();
    } catch (err) {
      inspo.message += ' Its pages could not be saved for offline use, so /inspo will download them when it runs.';
    }
  }
  return results;
}

// True when the inspo skill is still in the user folder of any tool.
function inspoInstalled() {
  return tools.TOOLS.some((tool) => tool.globalDir && readMarker(path.join(paths.expand(tool.globalDir), INSPO), INSPO));
}

function uninstall(toolIds, opts) {
  const results = run(toolIds, opts, (target, name, dest) => {
    let stat;
    try {
      stat = fs.lstatSync(dest);
    } catch (err) {
      return { action: 'skipped', message: name + ' is not installed here.' };
    }
    if (stat.isDirectory() && !readMarker(dest, name) &&
        sameAsSource(dest, hashFolder(path.join(paths.skillsDir(), name)))) {
      return {
        action: 'skipped',
        message: name + ' was copied here without the Vibe UI setup tool, so it was left alone. Install once so that Vibe UI keeps track of it, then remove it.'
      };
    }
    if (!stat.isDirectory() || !readMarker(dest, name)) {
      return {
        action: 'skipped',
        message: 'The folder called ' + name + ' was not put there by Vibe UI. It was left alone.'
      };
    }
    remove(dest);
    return { action: 'removed', message: name + ' was removed.' };
  });
  if (results.some((r) => r.skill === INSPO && r.action === 'removed') && !inspoInstalled()) {
    try {
      appcopy.removeAppCopy();
    } catch (err) {
      // a file is in use: the copy stays and the next install replaces it
    }
  }
  return results;
}

module.exports = { status, install, uninstall, listSkills, hashFolder, MARKER };
