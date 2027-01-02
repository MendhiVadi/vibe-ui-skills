'use strict';

// Opens the four inspiration pages. Uses the copy of Vibe UI that its setup saved on this computer
// (~/.vibe-ui/app); without one it runs the published version through npx.
// Usage: node open.cjs [landing] [elements] [colours] [review] [--for "<project name>"] [--no-open]
//        node open.cjs send <review.json>     shows a finished project review on the fourth page
//        node open.cjs stop

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const home = process.env.VIBE_UI_HOME ? path.resolve(process.env.VIBE_UI_HOME) : os.homedir();
const saved = path.join(home, '.vibe-ui', 'app', 'bin', 'vibe-ui.js');
const words = process.argv.slice(2);

// The fourth page reads this file. Nothing in it leaves this computer.
function save(value) {
  const dir = path.join(home, '.vibe-ui');
  const file = path.join(dir, 'review.json');
  const temp = file + '.' + process.pid + '.tmp';
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(temp, file);
}

function fail(message) {
  console.error(message);
  process.exit(2);
}

if (words[0] === 'send') {
  let review;
  try {
    if (fs.statSync(words[1]).size > 190 * 1024) fail('The review is too long. Keep it under 190 KB.');
    review = JSON.parse(fs.readFileSync(words[1], 'utf8').replace(/^\uFEFF/, ''));
  } catch (err) {
    fail('The review could not be read: ' + err.message);
  }
  if (!review || !Array.isArray(review.items)) fail('The review needs an "items" list. It may be empty.');
  const kinds = ['animation', 'theme', 'layout', 'other'];
  review.items.forEach((item, i) => {
    if (!item || !item.title || !item.what || !kinds.includes(item.kind)) fail('Item ' + (i + 1) + ' needs a title, a what, and a kind: ' + kinds.join(', ') + '.');
  });
  save({ state: 'ready', at: new Date().toISOString(), review });
  console.log('Sent ' + review.items.length + ' suggestions. They appear on the "Your project" page in a few seconds.');
  process.exit(0);
}

const named = words.indexOf('--for');
if (named !== -1) {
  const project = String(words[named + 1] || '').trim().slice(0, 80);
  if (!project || project.startsWith('--')) fail('--for needs the name of the project.');
  words.splice(named, 2);
  save({ state: 'looking', at: new Date().toISOString(), project });
}

// Only these words are passed on, so nothing unexpected reaches a shell.
const allowed = /^(landing|elements|colours|colors|review|stop|--no-open)$/;
const bad = words.find((word) => !allowed.test(word));
if (bad) fail('Not a page: ' + bad + '. Use landing, elements, colours, review or stop.');
const args = words.includes('stop') ? ['stop'] : ['inspo', ...words];

let result;
if (fs.existsSync(saved)) {
  result = spawnSync(process.execPath, [saved, ...args], { stdio: 'inherit' });
} else {
  console.log('Vibe UI is not saved on this computer yet, so it is being fetched from GitHub.');
  // npx is a .cmd file on Windows, which needs a shell. Every argument here is fixed or checked above.
  result = spawnSync('npx', ['--yes', 'github:MendhiVadi/vibe-ui-skills', ...args], {
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
}
if (result.error) {
  console.error('The pages could not be opened: ' + result.error.message);
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
