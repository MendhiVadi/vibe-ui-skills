'use strict';

// A tiny headless Chrome driver for the maintainer scripts in this folder (no dependencies).
// Needs Node 22 or newer (built-in WebSocket) and Chrome or Edge. Set BROWSER_PATH to choose one.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  const dirs = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  return [process.env.BROWSER_PATH,
    ...dirs.map((d) => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    ...dirs.map((d) => path.join(d, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']
    .find((p) => p && fs.existsSync(p));
}

async function launch() {
  const exe = findBrowser();
  if (!exe) throw new Error('No Chrome or Edge found. Set BROWSER_PATH.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-chrome-'));
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars',
    '--force-color-profile=srgb', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !(fs.existsSync(portFile) && fs.readFileSync(portFile, 'utf8').includes('\n')); i += 1) await sleep(100);
  const [port, wsPath] = fs.readFileSync(portFile, 'utf8').trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); if (d.error) w.no(new Error(d.error.message)); else w.ok(d.result); }
    else if (listeners.has(d.sessionId)) listeners.get(d.sessionId)(d);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    id += 1; waiting.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function page({ width = 1440, height = 900, mobile = false, scale = 1, reduced = false } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    const errors = [];
    let loaded = null;
    listeners.set(sessionId, (d) => {
      if (d.method === 'Page.loadEventFired' && loaded) loaded();
      if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' '));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || ''));
    });
    for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable']) await s(m);
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
    await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: 'light' }] });
    return {
      errors,
      async go(url, settle = 600) { const p = new Promise((r) => { loaded = r; }); await s('Page.navigate', { url }); await p; await sleep(settle); },
      async eval(expression) {
        const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      async shot(file, quality = 72) {
        const { data } = await s('Page.captureScreenshot', { format: 'jpeg', quality });
        fs.writeFileSync(file, Buffer.from(data, 'base64'));
      },
      send: s,
      close: () => send('Target.closeTarget', { targetId })
    };
  }
  async function close() {
    try { await send('Browser.close'); } catch { /* already closing */ }
    await new Promise((r) => { if (child.exitCode !== null) r(); else { child.once('exit', r); setTimeout(r, 4000); } });
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 300 }); } catch { /* left in the temp folder */ }
  }
  return { page, close };
}

module.exports = { launch, sleep };
