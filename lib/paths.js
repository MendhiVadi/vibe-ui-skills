'use strict';

const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

// The home directory everything is built from. VIBE_UI_HOME replaces it (tests and manual checks).
function home() {
  const override = process.env.VIBE_UI_HOME;
  return override ? path.resolve(override) : os.homedir();
}

function configDir() {
  return path.join(home(), '.vibe-ui');
}

function repoRoot() {
  return path.resolve(__dirname, '..');
}

function skillsDir() {
  return path.join(repoRoot(), 'skills');
}

function appDir() {
  return path.join(repoRoot(), 'app');
}

// '~/x/y' -> <home>/x/y. Any other path is returned resolved.
function expand(p) {
  const text = String(p);
  if (text === '~') return home();
  if (text.startsWith('~/') || text.startsWith('~\\')) {
    const parts = text.slice(2).split(/[\\/]+/).filter(Boolean);
    return path.join(home(), ...parts);
  }
  return path.resolve(text);
}

// Absolute path -> '~/...' with forward slashes when it is inside home(). For showing to users.
function display(p) {
  const abs = path.resolve(String(p));
  const rel = path.relative(home(), abs);
  if (rel === '') return '~';
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
    return '~/' + rel.split(path.sep).join('/');
  }
  return abs;
}

let cachedVersion = null;
function version() {
  if (cachedVersion === null) {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot(), 'package.json'), 'utf8'));
      cachedVersion = String(pkg.version || '0.0.0');
    } catch (err) {
      cachedVersion = '0.0.0';
    }
  }
  return cachedVersion;
}

module.exports = { home, configDir, repoRoot, skillsDir, appDir, expand, display, version };
