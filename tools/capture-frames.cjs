'use strict';

// Takes the frames of each full landing page's signature animation: app/inspo/frames/<id>-1.jpg ...
// and one labelled contact sheet, <id>-sheet.jpg. Run it again after changing a page.
// Usage: node tools/capture-frames.cjs [id ...]
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { launch, sleep } = require('./chrome.cjs');

const DIR = path.join(__dirname, '..', 'app', 'inspo');
const OUT = path.join(DIR, 'frames');
const all = fs.readdirSync(DIR).map((f) => (f.match(/^full-([a-z]+)\.html$/) || [])[1]).filter(Boolean);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;

(async () => {
  const chrome = await launch();
  try {
    const capture = async (id) => {
      if (!all.includes(id)) throw new Error('No page called ' + id);
      const page = await chrome.page({ width: 1280, height: 800, scale: 0.75 });
      await page.go(pathToFileURL(path.join(DIR, `full-${id}.html`)).href + '?plain', 300);
      const sig = await page.eval(`(() => { const s = document.getElementById('signature'), r = s.getBoundingClientRect();
        document.documentElement.style.scrollBehavior = 'auto';
        return { mode: s.dataset.capture, at: s.dataset.at ? s.dataset.at.split(',').map(Number) : null, every: Number(s.dataset.interval) || 2, count: Number(s.dataset.frames) || 8, top: r.top + scrollY, room: Math.max(0, r.height - innerHeight) }; })()`);
      const labels = [];
      let startedAt = 0;
      for (let i = 0; i < sig.count; i += 1) {
        if (sig.mode === 'time') {
          if (i === 0) { await page.eval(`scrollTo(0, ${sig.top})`); await sleep(200); startedAt = Date.now(); }
          else await sleep(Math.max(0, startedAt + i * sig.every * 1000 - Date.now()));
          labels.push(i * sig.every + ' s');
        } else {
          const share = sig.at ? sig.at[i] / 100 : i / (sig.count - 1);
          await page.eval(`scrollTo(0, ${sig.top + sig.room * share})`);
          await sleep(650); // lets short transitions finish
          labels.push(Math.round(share * 100) + '%');
        }
        await page.shot(path.join(OUT, `${id}-${i + 1}.jpg`), 74);
      }
      await page.close();

      const w = 480, h = 300, gap = 12, cols = 4, rows = Math.ceil(sig.count / cols);
      const sheet = await chrome.page({ width: cols * w + (cols + 1) * gap, height: rows * (h + 34) + gap });
      const cells = labels.map((l, i) => `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(OUT, `${id}-${i + 1}.jpg`)).toString('base64')}"><figcaption>${i + 1} · ${l}</figcaption></figure>`).join('');
      const { frameTree } = await sheet.send('Page.getFrameTree');
      await sheet.send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: `<style>body{margin:0;padding:${gap}px;box-sizing:border-box;background:#fff;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:0 ${gap}px;font:600 17px/34px system-ui;color:#111}figure{margin:0;height:${h + 34}px}img{display:block;width:${w}px;height:${h}px}</style>${cells}` });
      await sleep(500);
      await sheet.shot(path.join(OUT, `${id}-sheet.jpg`), 78);
      await sheet.close();
      console.log(`${id}: ${sig.count} frames (${sig.mode}), ${page.errors.length} error(s) ${page.errors.slice(0, 2).join(' | ')}`);
    };
    // Pages that run on a clock are taken one at a time, so that nothing slows the clock down.
    const timed = (id) => /id="signature"[^>]*data-capture="time"/.test(fs.readFileSync(path.join(DIR, `full-${id}.html`), 'utf8'));
    for (const id of ids.filter(timed)) await capture(id);
    const queue = ids.filter((id) => !timed(id));
    await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await capture(queue.shift()); }));
  } finally { await chrome.close(); }
})().catch((err) => { console.error(err.message); process.exitCode = 1; });
