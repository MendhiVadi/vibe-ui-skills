'use strict';

// Records each full landing page's signature animation to app/inspo/video/<id>.mp4 (60 frames a second).
// The page's clock is stepped by hand, one frame at a time, so the video is smooth on any computer.
// Needs Chrome or Edge, Node.js 22 and ffmpeg. Usage: node tools/record-video.cjs [id ...]
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { launch } = require('./chrome.cjs');

const DIR = path.join(__dirname, '..', 'app', 'inspo');
const OUT = path.join(DIR, 'video');
const all = fs.readdirSync(DIR).map((f) => (f.match(/^full-([a-z]+)\.html$/) || [])[1]).filter(Boolean);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
const FPS = 60;
// These numbers are also in app/inspo/prompt.js, which tells the reader how scroll maps to time.
const HOLD = 0.5, TRAVEL = 8, TIMED = 12;

// Replaces the page's clock. __tick(t) moves it to t ms and runs one frame.
const CLOCK = `(() => {
  let now = 0, queue = [];
  performance.now = () => now; Date.now = () => 1767225600000 + now;
  window.requestAnimationFrame = (f) => queue.push(f); window.cancelAnimationFrame = (n) => { queue[n - 1] = null; };
  window.__run = () => { const q = queue; queue = []; q.forEach((f) => f && f(now)); };
  window.__tick = (t) => {
    const dt = t - now; now = t; __run();
    for (const a of document.getAnimations()) {
      if (a.__t === undefined) { a.pause(); a.__t = 0; } else a.__t += dt;
      const end = a.effect.getComputedTiming().endTime;
      if (a.__t >= end) a.finish(); else a.currentTime = a.__t;
    }
  };
})()`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const chrome = await launch();
  try {
    const record = async (id) => {
      if (!all.includes(id)) throw new Error('No page called ' + id);
      const page = await chrome.page({ width: 1280, height: 800, scale: 0.75 });
      await page.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
      await page.go(pathToFileURL(path.join(DIR, `full-${id}.html`)).href + '?plain', 300);
      const sig = await page.eval(`(() => { document.documentElement.style.scrollBehavior = 'auto';
        const s = document.getElementById('signature'), r = s.getBoundingClientRect();
        return { timed: s.dataset.capture === 'time', top: r.top + scrollY, room: Math.max(0, r.height - innerHeight) }; })()`);
      const seconds = sig.timed ? TIMED : HOLD + TRAVEL + HOLD;
      const file = path.join(OUT, id + '.mp4');
      const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-vf', 'scale=960:600', '-threads', '2', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((ok, no) => { ffmpeg.on('error', no); ffmpeg.on('exit', (code) => (code ? no(new Error('ffmpeg stopped with ' + code)) : ok())); });
      await page.eval(`scrollTo(0, ${sig.top})`);
      for (let i = 0; i < seconds * FPS; i += 1) {
        const share = sig.timed ? 0 : Math.min(1, Math.max(0, (i / FPS - HOLD) / TRAVEL));
        // The scroll event is sent at once, so the page paints this position in this frame.
        await page.eval(`scrollTo(0, ${sig.top + sig.room * share}); dispatchEvent(new Event('scroll')); __tick(${i * 1000 / FPS})`);
        const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
        if (!ffmpeg.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }
      ffmpeg.stdin.end();
      await done;
      await page.close();
      console.log(`${id}: ${seconds} s, ${Math.round(fs.statSync(file).size / 1024)} KB, ${page.errors.length} error(s) ${page.errors.slice(0, 2).join(' | ')}`);
    };
    const queue = ids.slice();
    await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await record(queue.shift()); }));
  } finally { await chrome.close(); }
})().catch((err) => { console.error(err.message); process.exitCode = 1; });
