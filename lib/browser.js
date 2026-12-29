'use strict';

// Opens an address in the default browser. Used by the server and by the command line tool.
// The helper programs are started by full path where the system has a fixed one, from a system
// folder, so a program of the same name in the current folder can never be run by mistake.

const path = require('node:path');
const { spawn } = require('node:child_process');

function windowsSystemFolder() {
  const root = process.env.SystemRoot || process.env.windir || 'C:\\Windows';
  return path.win32.join(root, 'System32');
}

// `fallback` is called (with no arguments) when the browser could not be opened, so the caller can
// print the address instead. Failing to open is never an error.
function openBrowser(url, fallback) {
  const failed = typeof fallback === 'function' ? fallback : () => {};
  // Only this app's own local addresses are ever opened.
  if (typeof url !== 'string' || !/^http:\/\/127\.0\.0\.1:\d{1,5}\/[A-Za-z0-9/_-]*$/.test(url)) {
    failed();
    return;
  }
  try {
    let child;
    if (process.platform === 'win32') {
      const folder = windowsSystemFolder();
      child = spawn(path.win32.join(folder, 'cmd.exe'), ['/c', 'start', '""', url], {
        cwd: folder,
        stdio: 'ignore',
        detached: true,
        windowsHide: true,
        windowsVerbatimArguments: true
      });
    } else if (process.platform === 'darwin') {
      child = spawn('/usr/bin/open', [url], { cwd: '/', stdio: 'ignore', detached: true });
    } else {
      // No fixed location on Linux; the search path is used, and the current folder is not on it.
      child = spawn('xdg-open', [url], { cwd: '/', stdio: 'ignore', detached: true });
    }
    child.once('error', failed);
    child.unref();
  } catch {
    failed();
  }
}

module.exports = { openBrowser };
