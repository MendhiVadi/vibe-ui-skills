'use strict';

// Opens the three inspiration pages. Uses the copy of Vibe UI that its setup saved on this computer
// (~/.vibe-ui/app); without one it runs the published version through npx.
// Usage: node open.cjs [landing] [elements] [colours] [--no-open]   or   node open.cjs stop

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const home = process.env.VIBE_UI_HOME ? path.resolve(process.env.VIBE_UI_HOME) : os.homedir();
const saved = path.join(home, '.vibe-ui', 'app', 'bin', 'vibe-ui.js');
const words = process.argv.slice(2);

// Only these words are passed on, so nothing unexpected reaches a shell.
const allowed = /^(landing|elements|colours|colors|stop|--no-open)$/;
const bad = words.find((word) => !allowed.test(word));
if (bad) {
  console.error('Not a page: ' + bad + '. Use landing, elements, colours or stop.');
  process.exit(2);
}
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
