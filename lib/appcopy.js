'use strict';

// Keeps a copy of this app in ~/.vibe-ui/app, so that the /inspo skill can open its pages from any
// folder and without a download. Made when the inspo skill is installed, removed when the last copy
// of that skill is uninstalled. Only folders carrying our marker file are ever replaced or removed.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const paths = require('./paths.js');

const MARKER = '.vibe-ui-app.json';
const PARTS = ['bin', 'lib', 'app', 'skills', 'package.json', 'LICENSE'];

function appCopyDir() {
  return path.join(paths.configDir(), 'app');
}

function isCopy(root) {
  try {
    return fs.realpathSync(root) === fs.realpathSync(appCopyDir());
  } catch {
    return false;
  }
}

function listFiles(root) {
  const found = [];
  const walk = (rel) => {
    const full = path.join(root, rel);
    const stat = fs.lstatSync(full);
    if (stat.isDirectory()) for (const name of fs.readdirSync(full).sort()) walk(path.join(rel, name));
    else if (stat.isFile()) found.push(rel);
  };
  for (const part of PARTS) if (fs.existsSync(path.join(root, part))) walk(part);
  return found;
}

function hashFiles(root, files) {
  const hash = crypto.createHash('sha256');
  for (const rel of files) {
    hash.update(rel.split(path.sep).join('/') + '\0');
    hash.update(fs.readFileSync(path.join(root, rel)));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function readMarker(dir) {
  try {
    const marker = JSON.parse(fs.readFileSync(path.join(dir, MARKER), 'utf8'));
    return marker && typeof marker.hash === 'string' ? marker : null;
  } catch {
    return null;
  }
}

function remove(dir) {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 });
}

// -> 'current' | 'saved' | 'skipped'. Throws only when the copy could not be written.
function saveAppCopy() {
  const root = paths.repoRoot();
  const dest = appCopyDir();
  if (isCopy(root)) return 'current';
  const marker = readMarker(dest);
  if (!marker && fs.existsSync(dest)) return 'skipped'; // not ours
  const files = listFiles(root);
  const hash = hashFiles(root, files);
  if (marker && marker.hash === hash) return 'current';

  const suffix = process.pid + '-' + crypto.randomBytes(4).toString('hex');
  const temp = dest + '.tmp-' + suffix;
  const old = dest + '.old-' + suffix;
  try {
    for (const rel of files) {
      const to = path.join(temp, rel);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(root, rel), to);
    }
    fs.writeFileSync(path.join(temp, MARKER), JSON.stringify({ version: paths.version(), hash }, null, 2) + '\n');
    if (marker) fs.renameSync(dest, old);
    try {
      fs.renameSync(temp, dest);
    } catch (err) {
      if (marker) fs.renameSync(old, dest);
      throw err;
    }
    if (marker) remove(old);
  } finally {
    remove(temp);
  }
  return 'saved';
}

function removeAppCopy() {
  const dest = appCopyDir();
  if (isCopy(paths.repoRoot()) || !readMarker(dest)) return false;
  remove(dest);
  return true;
}

module.exports = { appCopyDir, saveAppCopy, removeAppCopy };
