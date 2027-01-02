'use strict';

// The project review shown on the fourth /inspo page. An AI tool writes it through the inspo skill's
// open.cjs to ~/.vibe-ui/review.json. It is text from outside, so only known fields of a known
// shape and length are passed on, and the page shows them as plain text.

const fs = require('node:fs');
const path = require('node:path');
const paths = require('./paths');

const LIMIT = 200 * 1024;
const KINDS = ['animation', 'theme', 'layout', 'other'];
const EFFORTS = ['small', 'medium', 'large'];

function text(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function clean(review) {
  if (!review || typeof review !== 'object' || Array.isArray(review)) return null;
  const list = (value, max) => (Array.isArray(value) ? value : []).filter((x) => x && typeof x === 'object').slice(0, max);
  const items = list(review.items, 20).map((item, i) => ({
    id: String(i + 1),
    kind: KINDS.includes(item.kind) ? item.kind : 'other',
    title: text(item.title, 120),
    why: text(item.why, 600),
    what: text(item.what, 1200),
    where: text(item.where, 300),
    effort: EFFORTS.includes(item.effort) ? item.effort : '',
    example: /^[a-z]{2,20}$/.test(item.example) ? item.example : '',
    colours: (Array.isArray(item.colours) ? item.colours : []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8)
  })).filter((item) => item.title);
  const fixed = list(review.fixed, 40).map((item) => ({
    title: text(item.title, 120), where: text(item.where, 300), change: text(item.change, 600)
  })).filter((item) => item.title);
  return { project: text(review.project, 80) || 'your project', summary: text(review.summary, 800), reviewedBy: text(review.reviewedBy, 60), fixed, items };
}

function read() {
  let saved;
  try {
    const file = path.join(paths.configDir(), 'review.json');
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > LIMIT) return { state: 'none' };
    saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    return { state: 'none' };
  }
  const time = saved && typeof saved.at === 'string' ? Date.parse(saved.at) : NaN;
  if (Number.isNaN(time)) return { state: 'none' };
  const at = new Date(time).toISOString();
  if (saved.state === 'looking') return { state: 'looking', project: text(saved.project, 80) || 'your project', at };
  const review = saved.state === 'ready' ? clean(saved.review) : null;
  return review ? { state: 'ready', at, review } : { state: 'none' };
}

module.exports = { read, clean };
