'use strict';

// Search over gallery tiles (app/gallery/search-index.json) and the skills.
// Works with skills only when the gallery index has not been generated yet.

const fs = require('node:fs');
const path = require('node:path');
const paths = require('./paths');
const install = require('./install');

const STOP_WORDS = new Set([
  'a', 'the', 'make', 'my', 'me', 'it', 'please', 'want', 'need', 'like', 'to', 'for', 'with', 'that',
  'this', 'some', 'add', 'of', 'and', 'is', 'feel', 'look'
]);

const MAX_INDEX_BYTES = 5 * 1024 * 1024;
const MAX_QUERY_LENGTH = 200;
const MAX_QUERY_WORDS = 12;
const MAX_LIMIT = 100;
const MAX_TEXT = 300;
const RESERVED_SKILLS = 3;

let entries = [];

function words(text) {
  if (typeof text !== 'string') return [];
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function clip(text, max) {
  const flat = String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max - 1) + '\u2026' : flat;
}

function loadTiles() {
  const file = path.join(paths.appDir(), 'gallery', 'search-index.json');
  let list;
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > MAX_INDEX_BYTES) return [];
    list = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const tiles = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const page = typeof item.page === 'string' ? item.page : '';
    const id = typeof item.id === 'string' ? item.id : '';
    const name = clip(item.name, 120);
    // The url is built from these two, so only plain file names and ids are accepted.
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*\.html$/.test(page)) continue;
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) continue;
    if (!name) continue;
    const pageTitle = clip(item.pageTitle, 80);
    const text = clip(item.text, MAX_TEXT);
    tiles.push({
      type: 'tile',
      name,
      text,
      url: '/gallery/' + page + '#' + id,
      group: pageTitle,
      nameWords: words(name),
      tagWords: words(typeof item.tags === 'string' ? item.tags : ''),
      textWords: words(text)
    });
  }
  return tiles;
}

function loadSkills() {
  let list;
  try {
    list = install.listSkills();
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const skills = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const name = typeof item.name === 'string' ? item.name : '';
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(name)) continue;
    const description = clip(item.description, 1000);
    skills.push({
      type: 'skill',
      name,
      text: clip(description, MAX_TEXT),
      url: '/skills.html#' + name,
      group: clip(item.group, 80),
      nameWords: words(name),
      tagWords: [],
      textWords: words(description)
    });
  }
  return skills;
}

function build() {
  const tiles = loadTiles();
  const skills = loadSkills();
  entries = tiles.concat(skills);
  return { tiles: tiles.length, skills: skills.length };
}

// 1 for a whole-word match, 0.5 when a word in the field starts with the query word, else 0.
function matchIn(fieldWords, queryWord) {
  let best = 0;
  for (const word of fieldWords) {
    if (word === queryWord) return 1;
    if (best === 0 && queryWord.length >= 2 && word.startsWith(queryWord)) best = 0.5;
  }
  return best;
}

function queryWords(q) {
  if (typeof q !== 'string') return [];
  const all = [...new Set(words(q.slice(0, MAX_QUERY_LENGTH)))];
  return all.filter((word) => !STOP_WORDS.has(word)).slice(0, MAX_QUERY_WORDS);
}

function byRank(a, b) {
  return b.score - a.score || a.name.length - b.name.length || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
}

function search(q, limit = 24) {
  const terms = queryWords(q);
  if (!terms.length) return [];
  let max = Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : 24;
  if (max < 1) max = 1;
  if (max > MAX_LIMIT) max = MAX_LIMIT;

  const results = [];
  for (const entry of entries) {
    let score = 0;
    let inDescription = false;
    for (const term of terms) {
      const inText = matchIn(entry.textWords, term);
      score += matchIn(entry.nameWords, term) * 3 + matchIn(entry.tagWords, term) * 2 + inText;
      if (inText > 0) inDescription = true;
    }
    if (entry.type === 'skill' && inDescription) score += 1;
    if (score > 0) {
      results.push({ type: entry.type, name: entry.name, text: entry.text, url: entry.url, score, group: entry.group });
    }
  }
  results.sort(byRank);
  if (results.length <= max) return results;

  // Tiles far outnumber skills, so a common word can fill the whole list with tiles. The best few
  // matching skills are always kept: they take the places of the lowest-ranked tiles.
  const top = results.slice(0, max);
  const reserve = Math.min(RESERVED_SKILLS, Math.floor(max / 4));
  if (reserve > 0) {
    const bestSkills = results.filter((result) => result.type === 'skill').slice(0, reserve);
    const left = bestSkills.filter((skill) => !top.includes(skill));
    for (let i = top.length - 1; i >= 0 && left.length; i -= 1) {
      if (top[i].type === 'skill') continue;
      top[i] = left.pop();
    }
    top.sort(byRank);
  }
  return top;
}

module.exports = { build, search };
