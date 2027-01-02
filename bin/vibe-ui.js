#!/usr/bin/env node
'use strict';

// Vibe UI command line. Thin: reads the arguments, calls lib/, prints plain sentences.
// Exit codes: 0 success, 1 an error result, 2 bad usage.

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const readline = require('node:readline');
const { spawn } = require('node:child_process');
const browser = require('../lib/browser.js');
const paths = require('../lib/paths.js');
const tools = require('../lib/tools.js');
const installer = require('../lib/install.js');

// ---------- how this copy was started ----------

// The words a user has to type to run this tool again. Only an installed copy has a "vibe-ui"
// command; a downloaded folder and npx do not, so the hints name what really works.
const NPX_FORM = 'npx github:MendhiVadi/vibe-ui-skills';

function launchKind() {
  if (process.env.npm_command === 'exec') return 'npx';
  if (paths.repoRoot().split(path.sep).includes('node_modules')) return 'bin';
  return 'folder';
}

function prefix() {
  const kind = launchKind();
  if (kind === 'npx') return NPX_FORM;
  if (kind === 'bin') return 'vibe-ui';
  const root = paths.repoRoot();
  if (path.resolve(process.cwd()) === root) return 'node bin/vibe-ui.js';
  return 'node "' + path.join(root, 'bin', 'vibe-ui.js') + '"';
}

// "vibe-ui <words>" in the form that works for this copy.
function cmd(words) {
  return prefix() + ' ' + words;
}

function startHint() {
  if (launchKind() !== 'folder') return 'run: ' + cmd('start');
  let click = 'run start.sh in the Vibe UI folder';
  if (process.platform === 'win32') click = 'double-click start.cmd in the Vibe UI folder';
  else if (process.platform === 'darwin') click = 'double-click start.command in the Vibe UI folder';
  return click + ', or run: ' + cmd('start');
}

function helpText() {
  if (launchKind() === 'bin') return HELP;
  return HELP + '\nIn this copy there is no "vibe-ui" command. Type this in its place:\n  ' + prefix() + '\n';
}

const HELP = `Vibe UI ${paths.version()}
15 UI and motion skills and the /inspo command for AI coding tools, with a local website.

Usage
  vibe-ui                      Same as "vibe-ui setup"
  vibe-ui setup                Choose your tools, install the skills, offer to open the site
                                 --yes   install into every detected tool without asking
  vibe-ui install [tool...]    Install or update the skills
                                 --all            every detected tool
                                 --project        into this project folder instead of your user folder
                                 --dir <path>     into exactly that folder (for a tool not in the list)
                                 --skills a,b     only these skills
                                 --force          replace a folder of the same name that is not ours
  vibe-ui uninstall [tool...]  Remove the skills this tool installed
                                 --all  --project  --dir <path>  --skills a,b
  vibe-ui status               Show each tool, its folder and what is installed
  vibe-ui start                Open the local site and keep it running until Ctrl+C
                                 --port <n>  --no-open
                                 --idle <minutes>  stop by itself after that long unused
  vibe-ui inspo [page...]      Open the four inspiration pages in your browser and return
                                 pages: landing, elements, colours (default: all three)
                                 --no-open  print the links instead
  vibe-ui stop                 Stop a site started earlier
  vibe-ui tools                List the supported tools and their folders
  vibe-ui help                 Show this page (also --help, -h)
  vibe-ui --version            Show the version (also -v)

Examples
  vibe-ui install claude codex
  vibe-ui install --all
  vibe-ui install --dir ./my-tool/skills
  vibe-ui uninstall claude --skills loader-motion

Tool names: ${tools.TOOLS.map((tool) => tool.id).join(', ')}
`;

class UsageError extends Error {}

function out(text) {
  process.stdout.write((text === undefined ? '' : text) + '\n');
}

function plural(count, one, many) {
  return count + ' ' + (count === 1 ? one : many);
}

// ---------- arguments ----------

const FLAGS = {
  setup: { '--yes': false, '-y': false },
  install: { '--all': false, '--project': false, '--dir': true, '--skills': true, '--force': false },
  uninstall: { '--all': false, '--project': false, '--dir': true, '--skills': true },
  status: {},
  start: { '--port': true, '--no-open': false, '--idle': true },
  inspo: { '--no-open': false },
  stop: {},
  tools: {},
  help: {},
  version: {}
};

function parse(argv) {
  const args = argv.slice();
  let command = 'setup';
  if (args.length > 0) {
    const first = args[0];
    if (first === '--help' || first === '-h') return { command: 'help', flags: {}, rest: [] };
    if (first === '--version' || first === '-v') return { command: 'version', flags: {}, rest: [] };
    if (!first.startsWith('-')) {
      command = args.shift();
      if (!Object.prototype.hasOwnProperty.call(FLAGS, command) || command === 'version') {
        throw new UsageError('"' + command + '" is not a command.');
      }
    }
  }
  const allowed = FLAGS[command];
  const flags = {};
  const rest = [];
  for (let i = 0; i < args.length; i += 1) {
    let arg = args[i];
    if (arg === '--help' || arg === '-h') return { command: 'help', flags: {}, rest: [] };
    if (!arg.startsWith('-')) {
      rest.push(arg);
      continue;
    }
    let value = null;
    const equals = arg.indexOf('=');
    if (arg.startsWith('--') && equals > 0) {
      value = arg.slice(equals + 1);
      arg = arg.slice(0, equals);
    }
    if (!Object.prototype.hasOwnProperty.call(allowed, arg)) {
      throw new UsageError('"' + arg + '" is not an option of "' + command + '".');
    }
    if (allowed[arg]) {
      if (value === null) {
        i += 1;
        if (i >= args.length || args[i].startsWith('--')) throw new UsageError(arg + ' needs a value.');
        value = args[i];
      }
      if (value === '') throw new UsageError(arg + ' needs a value.');
      flags[arg] = value;
    } else {
      if (value !== null) throw new UsageError(arg + ' does not take a value.');
      flags[arg] = true;
    }
  }
  return { command, flags, rest };
}

// Works out which tools and options an install or uninstall is for. Throws UsageError.
function targetFrom(parsed, verb) {
  const flags = parsed.flags;
  const opts = {};
  if (flags['--skills'] !== undefined) {
    const wanted = flags['--skills'].split(',').map((name) => name.trim()).filter(Boolean);
    const known = installer.listSkills().map((skill) => skill.name);
    const bad = wanted.filter((name) => !known.includes(name));
    if (wanted.length === 0) throw new UsageError('--skills needs at least one skill name.');
    if (bad.length > 0) {
      throw new UsageError('Not a skill: ' + bad.join(', ') + '.\nSkills: ' + known.join(', '));
    }
    opts.skills = wanted;
  }
  if (flags['--force']) opts.force = true;

  if (flags['--dir'] !== undefined) {
    if (parsed.rest.length > 0 || flags['--all'] || flags['--project']) {
      throw new UsageError('Use --dir on its own, without tool names, --all or --project.');
    }
    opts.dir = flags['--dir'];
    return { ids: [], opts, none: false };
  }
  if (flags['--project']) {
    opts.scope = 'project';
    opts.projectDir = process.cwd();
  }
  const bad = parsed.rest.filter((id) => !tools.get(id));
  if (bad.length > 0) {
    throw new UsageError(
      'Not a tool this setup knows: ' + bad.join(', ') + '.\nTool names: ' +
      tools.TOOLS.map((tool) => tool.id).join(', ') +
      '\nFor a tool that is not in the list, use --dir <its skills folder>.'
    );
  }
  let ids = parsed.rest.slice();
  if (flags['--all']) {
    for (const tool of tools.detect()) {
      if (tool.detected && !ids.includes(tool.id)) ids.push(tool.id);
    }
    if (ids.length === 0) return { ids, opts, none: true };
  }
  if (ids.length === 0) {
    throw new UsageError(
      'Say which tool to ' + verb + ' for, for example "' + cmd(verb + ' claude') + '", or use --all.'
    );
  }
  ids = ids.filter((id, index) => ids.indexOf(id) === index);
  return { ids, opts, none: false };
}

// ---------- printing results ----------

const ORDER = ['installed', 'updated', 'removed', 'unchanged', 'skipped', 'error'];
const WORDS = {
  installed: 'installed',
  updated: 'updated',
  removed: 'removed',
  unchanged: 'already up to date',
  skipped: 'left alone',
  error: 'failed'
};

function labelOf(id) {
  if (id === 'custom') return 'Chosen folder';
  const tool = tools.get(id);
  return tool ? tool.label : id;
}

// Tools that share one folder are shown together, once.
function printResults(results) {
  const folders = new Map();
  const loose = [];
  for (const result of results) {
    if (!result.path) {
      loose.push(result);
      continue;
    }
    const dir = path.dirname(result.path);
    if (!folders.has(dir)) folders.set(dir, { ids: [], rows: [] });
    const group = folders.get(dir);
    if (!group.ids.includes(result.tool)) group.ids.push(result.tool);
    if (result.tool === group.ids[0]) group.rows.push(result);
  }
  for (const [dir, group] of folders) {
    out('');
    out(group.ids.map(labelOf).join(', '));
    out('  Folder: ' + paths.display(dir));
    const parts = [];
    for (const action of ORDER) {
      const count = group.rows.filter((row) => row.action === action).length;
      if (count > 0) parts.push(count + ' ' + WORDS[action]);
    }
    out('  ' + (parts.length > 0 ? parts.join(', ') : 'Nothing to do') + '.');
    for (const row of group.rows) {
      if (row.action === 'error') out('  Problem: ' + row.message);
    }
    const foreign = group.rows.filter((row) => row.action === 'skipped' && /not put there by Vibe UI/.test(row.message));
    if (foreign.length > 0) {
      out('  Not ours, left alone: ' + foreign.map((row) => row.skill).join(', ') + '.');
    }
  }
  const seen = new Set();
  for (const result of loose) {
    const line = labelOf(result.tool) + ': ' + result.message;
    if (seen.has(line)) continue;
    seen.add(line);
    out('');
    out('Problem: ' + line);
  }
  return results.some((result) => result.action === 'error') ? 1 : 0;
}

function printAfter(ids, results) {
  const worked = ids.filter((id) =>
    results.some((r) => r.tool === id && ['installed', 'updated', 'unchanged'].includes(r.action))
  );
  const lines = worked.map((id) => tools.get(id)).filter(Boolean);
  if (lines.length === 0) return;
  out('');
  out('What to do next');
  for (const tool of lines) out('  ' + tool.label + ': ' + tool.after);
}

function nothingDetected() {
  out('No supported AI tool was found on this computer.');
  out('You can still put the skills in the shared folder that many tools read:');
  out('  ' + cmd('install agents'));
  out('Or name a tool (see "' + cmd('tools') + '"), or give a folder with --dir <path>.');
}

// ---------- commands ----------

function runInstall(parsed) {
  const target = targetFrom(parsed, 'install');
  if (target.none) {
    nothingDetected();
    return 0;
  }
  const results = installer.install(target.ids, target.opts);
  const code = printResults(results);
  printAfter(target.ids, results);
  if (results.some((r) => r.action === 'skipped') && !target.opts.force) {
    out('');
    out('To replace the folders that were left alone, run the same command with --force.');
  }
  return code;
}

function runUninstall(parsed) {
  const target = targetFrom(parsed, 'uninstall');
  if (target.none) {
    out('No supported AI tool was found on this computer, so there is nothing to remove.');
    return 0;
  }
  const results = installer.uninstall(target.ids, target.opts);
  const code = printResults(results);
  const shared = target.ids
    .map((id) => tools.get(id))
    .filter((tool) => tool && !target.opts.scope && tool.globalDir === '~/.agents/skills');
  if (shared.length > 0 && results.some((r) => r.action === 'removed')) {
    out('');
    out('Note: ~/.agents/skills is shared, so the skills are gone for every tool that reads it.');
  }
  return code;
}

function table(rows) {
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => String(row[column]).length)));
  for (const row of rows) {
    out(row.map((cell, column) => String(cell).padEnd(widths[column])).join('  ').trimEnd());
  }
}

function countStates(id) {
  const counts = { current: 0, outdated: 0, missing: 0, foreign: 0, total: 0, dir: '' };
  const state = installer.status(id);
  counts.dir = state.dir;
  for (const skill of state.skills) {
    counts[skill.state] += 1;
    counts.total += 1;
  }
  return counts;
}

function runStatus() {
  const rows = [['Tool', 'Detected', 'Folder', 'Installed', 'Outdated', 'Missing', 'Not ours']];
  for (const tool of tools.detect()) {
    const counts = countStates(tool.id);
    rows.push([
      tool.label,
      tool.detected ? 'yes' : 'no',
      paths.display(counts.dir),
      counts.current + ' of ' + counts.total,
      counts.outdated,
      counts.missing,
      counts.foreign
    ]);
  }
  table(rows);
  out('');
  out('Tools that show the same folder share one copy of the skills.');
  out('"Not ours" means a folder of the same name that Vibe UI did not install. It is never changed without --force.');
  return 0;
}

function runTools() {
  const rows = [['Name', 'Tool', 'User folder', 'Project folder', 'Paths']];
  for (const tool of tools.TOOLS) {
    rows.push([
      tool.id,
      tool.label,
      tool.globalDir || 'none',
      tool.projectDir || 'none',
      tool.confirmed ? 'confirmed' : 'unconfirmed'
    ]);
  }
  table(rows);
  out('');
  out('"unconfirmed" means the folder has not yet been checked against the tool\'s own documentation.');
  out('For a tool that is not in the list: ' + cmd('install --dir <its skills folder>'));
  out('Sources and notes for each tool are in docs/TOOLS.md.');
  return 0;
}

async function runStart(options) {
  let server;
  try {
    server = require('../lib/server.js');
  } catch (err) {
    if (err && err.code === 'MODULE_NOT_FOUND' && /server\.js/.test(String(err.message))) {
      out('The local site is missing from this copy of Vibe UI (lib/server.js was not found).');
      out('Download Vibe UI again, then start the site.');
      return 1;
    }
    throw err;
  }
  // One site at a time: a second copy would take the next port and overwrite the record of the
  // first, which "stop" could then no longer find.
  const already = await findRunning();
  if (already) {
    out('Vibe UI is already running at ' + already.url);
    out('To stop it, run: ' + cmd('stop'));
    if (options.open) openBrowser(already.openUrl);
    else out('Open it with this link: ' + already.openUrl);
    return 0;
  }
  let running;
  try {
    running = await server.start({
      port: options.port,
      open: options.open,
      idleMinutes: options.idle || 0,
      onIdle: () => process.exit(0)
    });
  } catch (err) {
    out('The local site could not start: ' + String(err && err.message ? err.message : err).split('\n')[0]);
    return 1;
  }
  out('Vibe UI is running at ' + running.url);
  if (!options.open) out('Open it with this link: ' + running.openUrl);
  out('It is only reachable from this computer. Press Ctrl+C to stop it.');
  let closing = false;
  const stop = async () => {
    if (closing) return;
    closing = true;
    try {
      await running.close();
    } catch (err) {
      // closing anyway
    }
    out('');
    out('The local site has stopped.');
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  return null; // keep running: the server holds the process open
}

function request(port, method, urlPath, headers) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: '127.0.0.1', port, method, path: urlPath, headers: headers || {}, timeout: 3000 },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          let body = null;
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          } catch (err) {
            body = null;
          }
          resolve({ status: res.statusCode, body });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('no answer')));
    req.on('error', reject);
    if (method !== 'GET') req.write('{}');
    req.end();
  });
}

// -> { port, url, openUrl, secret } when the site named in server.json answers as a Vibe UI site,
// otherwise null.
// The address is built from the checked port number, never taken as text from the file.
async function findRunning() {
  let info;
  try {
    info = JSON.parse(fs.readFileSync(path.join(paths.configDir(), 'server.json'), 'utf8'));
  } catch (err) {
    return null;
  }
  const port = Number(info && info.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  const secret = launchSecret(info);
  if (!secret) return null;
  try {
    const session = await request(port, 'GET', '/api/session', { 'X-Vibe-Secret': secret });
    const token = session.body && typeof session.body.token === 'string' ? session.body.token : '';
    if (session.status !== 200 || !token) return null;
  } catch (err) {
    return null;
  }
  const url = 'http://127.0.0.1:' + port;
  return { version: info.version, port, url, openUrl: url + '/open/' + secret, secret };
}

// The launch secret from server.json, or '' if it is missing or not in the expected form.
function launchSecret(info) {
  const value = info && typeof info.secret === 'string' ? info.secret : '';
  return /^[0-9a-f]{48}$/.test(value) ? value : '';
}

// Opens the default browser. Failing to open is not an error: the address is printed.
function openBrowser(url) {
  browser.openBrowser(url, () => out('Open this address in your browser: ' + url));
}

const INSPO_PAGES = ['landing', 'elements', 'colours', 'review'];
const INSPO_IDLE_MINUTES = 120;

// Opens the four inspiration pages and returns, so an AI agent that runs it is not kept waiting.
// The site runs in the background and stops by itself when it has not been used for two hours.
async function runInspo(parsed) {
  const alias = { colors: 'colours', color: 'colours', colour: 'colours', ui: 'elements', pages: 'landing' };
  const pages = [];
  for (const word of parsed.rest) {
    const name = alias[word.toLowerCase()] || word.toLowerCase();
    if (!INSPO_PAGES.includes(name)) throw new UsageError('"' + word + '" is not one of the pages: ' + INSPO_PAGES.join(', ') + '.');
    if (!pages.includes(name)) pages.push(name);
  }
  if (pages.length === 0) pages.push(...INSPO_PAGES);

  let site = await findRunning();
  if (site && site.version !== paths.version()) {
    out('An older version of the site was running. Restarting it.');
    if ((await runStop()) !== 0) return 1;
    site = null;
  }
  if (!site) {
    const child = spawn(process.execPath, [__filename, 'start', '--no-open', '--idle', String(INSPO_IDLE_MINUTES)], {
      cwd: os.tmpdir(), // not the app folder, which an update must be able to replace
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    });
    let failed = false;
    child.once('error', () => { failed = true; });
    child.once('exit', () => { failed = true; });
    child.unref();
    for (let attempt = 0; attempt < 75 && !site && !failed; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      site = await findRunning();
    }
    if (!site) {
      out('The pages could not be started. Run "' + cmd('start') + '" to see why.');
      return 1;
    }
  }

  const titles = { landing: 'Landing pages', elements: 'UI elements', colours: 'Colours and designs', review: 'Your project' };
  out(parsed.flags['--no-open'] ? 'Open these links in your browser:' : 'Opening in your browser:');
  for (const page of pages) {
    const link = site.openUrl + '/' + page;
    if (parsed.flags['--no-open']) out('  ' + titles[page] + ': ' + link);
    else {
      out('  ' + titles[page] + ': ' + site.url + '/inspo/' + page + '.html');
      openBrowser(link);
      await new Promise((resolve) => setTimeout(resolve, 350)); // keeps the tabs in this order
    }
  }
  out('Press "Copy prompt" or "Use this" on anything you like, then paste it into your AI tool.');
  out('The site stops by itself after two hours unused. To stop it now: ' + cmd('stop'));
  return 0;
}

async function runStop() {
  const file = path.join(paths.configDir(), 'server.json');
  let info;
  try {
    info = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    out('No local site is running.');
    return 0;
  }
  const port = Number(info && info.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    out('The record of the running site could not be read: ' + paths.display(file));
    return 1;
  }
  try {
    const secret = launchSecret(info);
    const session = await request(port, 'GET', '/api/session', { 'X-Vibe-Secret': secret });
    const token = session.body && typeof session.body.token === 'string' ? session.body.token : '';
    if (session.status !== 200 || !token) throw new Error('not a Vibe UI site');
    const stopped = await request(port, 'POST', '/api/shutdown', {
      'Content-Type': 'application/json',
      'Content-Length': '2',
      'X-Vibe-Token': token,
      'X-Vibe-Secret': secret
    });
    if (stopped.status !== 200) throw new Error('refused');
    out('The local site on port ' + port + ' has stopped.');
    return 0;
  } catch (err) {
    if (err && (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET')) {
      try {
        fs.unlinkSync(file);
      } catch (removeError) {
        // nothing to clear
      }
      out('No local site is running. An old record of one was cleared.');
      return 0;
    }
    out('The site on port ' + port + ' did not accept the request to stop.');
    out('Close the window it was started from, or press Ctrl+C there.');
    return 1;
  }
}

// ---------- setup ----------

// One reader for the whole conversation, so piped answers are never lost between questions.
function makeAsker() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
  const lines = [];
  const waiting = [];
  let closed = false;
  rl.on('line', (line) => {
    if (waiting.length > 0) waiting.shift()(line);
    else lines.push(line);
  });
  rl.on('close', () => {
    closed = true;
    while (waiting.length > 0) waiting.shift()(null);
  });
  rl.on('SIGINT', () => {
    process.stdout.write('\nSetup was cancelled. Nothing more was changed.\n');
    process.exit(130);
  });
  return {
    // Resolves with the typed line, or null when there is no more input.
    ask(question) {
      process.stdout.write(question);
      if (lines.length > 0) return Promise.resolve(lines.shift());
      if (closed) return Promise.resolve(null);
      return new Promise((resolve) => waiting.push(resolve));
    },
    close() {
      rl.close();
    }
  };
}

// -> array of tool ids, or null when the answer cannot be understood.
function readChoice(answer, list, defaults) {
  const text = answer.trim().toLowerCase();
  if (text === '') return defaults;
  if (text === 'a' || text === 'all') return list.map((tool) => tool.id);
  if (text === 'n' || text === 'none' || text === 'q') return [];
  const picked = [];
  for (const piece of text.split(/[\s,]+/).filter(Boolean)) {
    if (!/^\d+$/.test(piece)) return null;
    const index = Number(piece);
    if (index < 1 || index > list.length) return null;
    const id = list[index - 1].id;
    if (!picked.includes(id)) picked.push(id);
  }
  return picked;
}

function showAfterSetup() {
  out('');
  out('To browse the skills and live demos on this computer, ' + startHint());
}

async function runSetup(parsed) {
  if (parsed.rest.length > 0) throw new UsageError('"setup" takes no tool names. Use "' + cmd('install ' + parsed.rest.join(' ')) + '".');
  const list = tools.detect();
  const detected = list.filter((tool) => tool.detected);
  // VIBE_UI_ASK=1 makes setup ask its questions even when input is piped (used by tests).
  const interactive = !(parsed.flags['--yes'] || parsed.flags['-y']) &&
    (Boolean(process.stdin.isTTY && process.stdout.isTTY) || process.env.VIBE_UI_ASK === '1');

  out('Vibe UI setup ' + paths.version());
  out('This copies 15 UI and motion skills and the /inspo command into the skills folder of your AI coding tools.');
  out('');

  if (!interactive) {
    if (detected.length === 0) {
      nothingDetected();
      return 0;
    }
    out('Installing into every tool found: ' + detected.map((tool) => tool.label).join(', ') + '.');
    const ids = detected.map((tool) => tool.id);
    const results = installer.install(ids, {});
    const code = printResults(results);
    printAfter(ids, results);
    showAfterSetup();
    return code;
  }

  const shared = list[list.length - 1];
  const defaults = detected.length > 0 ? detected.map((tool) => tool.id) : [shared.id];
  const width = String(list.length).length;
  list.forEach((tool, index) => {
    const tick = tool.detected ? '[x]' : '[ ]';
    const note = tool.confirmed ? '' : '  (unconfirmed)';
    out('  ' + String(index + 1).padStart(width) + '. ' + tick + ' ' + tool.label + '  ' + tool.globalDir + note);
  });
  out('');
  if (detected.length > 0) {
    out('[x] marks the tools found on this computer.');
  } else {
    out('None of these tools was found on this computer.');
    out('The shared folder (number ' + list.length + ') is read by many of them, so it is the suggested choice.');
  }
  out('Tools that show the same folder share one copy of the skills.');
  out('');

  const asker = makeAsker();
  const hint = detected.length > 0 ? 'the tools marked [x]' : 'the shared folder';
  let chosen = null;
  while (chosen === null) {
    const answer = await asker.ask(
      'Press Enter for ' + hint + ', or type numbers (for example 1,3), a for all, n for none: '
    );
    if (answer === null) {
      out('');
      chosen = defaults;
      break;
    }
    chosen = readChoice(answer, list, defaults);
    if (chosen === null) out('Please type numbers from 1 to ' + list.length + ', a, n, or just press Enter.');
  }

  if (chosen.length === 0) {
    asker.close();
    out('Nothing was installed.');
    showAfterSetup();
    return 0;
  }

  const results = installer.install(chosen, {});
  let code = printResults(results);
  printAfter(chosen, results);
  if (results.some((r) => r.action === 'skipped')) {
    out('');
    out('To replace the folders that were left alone, run "' + cmd('install <tool> --force') + '".');
  }

  out('');
  const open = await asker.ask('Open the local site now to browse the skills and demos? (Y/n): ');
  asker.close();
  if (open !== null && /^(y|yes|)$/i.test(open.trim())) {
    const started = await runStart({ port: 4747, open: true });
    if (started === null) return code === 0 ? null : code;
    code = code || started;
    return code;
  }
  if (open === null) out('');
  showAfterSetup();
  return code;
}

// ---------- main ----------

async function main(argv) {
  let parsed;
  try {
    parsed = parse(argv);
    switch (parsed.command) {
      case 'help':
        out(helpText());
        return 0;
      case 'version':
        out(paths.version());
        return 0;
      case 'setup':
        return await runSetup(parsed);
      case 'install':
        return runInstall(parsed);
      case 'uninstall':
        return runUninstall(parsed);
      case 'status':
      case 'tools':
      case 'stop':
        if (parsed.rest.length > 0) throw new UsageError('"' + parsed.command + '" takes no extra words.');
        if (parsed.command === 'status') return runStatus();
        if (parsed.command === 'tools') return runTools();
        return await runStop();
      case 'inspo':
        return await runInspo(parsed);
      case 'start': {
        if (parsed.rest.length > 0) throw new UsageError('"start" takes no extra words.');
        let port = 4747;
        if (parsed.flags['--port'] !== undefined) {
          port = Number(parsed.flags['--port']);
          if (!/^\d+$/.test(parsed.flags['--port']) || port < 1 || port > 65535) {
            throw new UsageError('--port needs a number from 1 to 65535.');
          }
        }
        let idle = 0;
        if (parsed.flags['--idle'] !== undefined) {
          idle = Number(parsed.flags['--idle']);
          if (!/^\d{1,5}$/.test(parsed.flags['--idle']) || idle < 1) throw new UsageError('--idle needs a number of minutes.');
        }
        return await runStart({ port, idle, open: !parsed.flags['--no-open'] });
      }
      default:
        throw new UsageError('"' + parsed.command + '" is not a command.');
    }
  } catch (err) {
    if (err instanceof UsageError) {
      process.stderr.write(err.message + '\n\nRun "' + cmd('help') + '" to see the commands.\n');
      return 2;
    }
    process.stderr.write('Something went wrong: ' + String(err && err.message ? err.message : err).split('\n')[0] + '\n');
    return 1;
  }
}

main(process.argv.slice(2)).then((code) => {
  // null means a server is running and holds the process open.
  if (code !== null) process.exitCode = code;
});
