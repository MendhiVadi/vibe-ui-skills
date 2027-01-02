'use strict';

// Local HTTP server and JSON API. Binds 127.0.0.1 only.
// Every header, path, query and body is treated as hostile: see "Request guard" in
// docs/ARCHITECTURE.md. Nothing here logs a request, a body or a setting.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { openBrowser } = require('./browser');

const paths = require('./paths');
const tools = require('./tools');
const install = require('./install');
const config = require('./config');
const voice = require('./voice');
const search = require('./search');
const assistant = require('./assistant');
const review = require('./review');

const HOST = '127.0.0.1';
const PORT_TRIES = 21; // the asked-for port, then the next 20
const JSON_LIMIT = 100 * 1024;
const CHAT_LIMIT = 20 * 1024;
const GEMINI_KEY_HELP = 'https://aistudio.google.com/apikey';
const AUDIO_LIMIT = 10 * 1024 * 1024;
const STATIC_LIMIT = 25 * 1024 * 1024;
const MAX_URL_LENGTH = 2048;
const MAX_QUERY_LENGTH = 200;
const MAX_LIST = 64;
const MAX_TRANSCRIPTIONS = 2;

const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-src 'self'; " +
  "frame-ancestors 'self'; base-uri 'none'; form-action 'self'";

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.md': 'text/plain; charset=utf-8'
};

const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const WINDOWS_DEVICE = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

// ---------------------------------------------------------------- responses

function setHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', CSP);
  // Stops other sites from loading these responses as a script, image or frame resource.
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
}

// The speech-to-text key and the Gemini key, whichever are set.
function currentKeys() {
  const keys = [];
  for (const read of [config.getVoice, config.getAssistant]) {
    try {
      const key = read().apiKey;
      if (typeof key === 'string' && key && !keys.includes(key)) keys.push(key);
    } catch {
      // No key from this source.
    }
  }
  return keys;
}

// Last line of defence: whatever a handler built, no key ever appears in a response.
function scrub(text) {
  let out = text;
  for (const key of currentKeys()) {
    if (key.length < 4) continue;
    for (const form of new Set([key, JSON.stringify(key).slice(1, -1)])) {
      if (out.includes(form)) out = out.split(form).join('[key hidden]');
    }
  }
  return out;
}

function redactAll(message) {
  let out = voice.redact(message, '');
  for (const key of currentKeys()) out = voice.redact(out, key);
  return out;
}

function sendBody(req, res, status, type, body, close) {
  if (res.headersSent || res.destroyed) return;
  setHeaders(res);
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Content-Length', body.length);
  if (close) {
    res.setHeader('Connection', 'close');
    // Let the reply reach the browser, throw away anything still arriving, then hang up.
    req.resume();
    res.once('finish', () => {
      const timer = setTimeout(() => req.destroy(), 1000);
      timer.unref();
      req.once('close', () => clearTimeout(timer));
    });
  }
  res.end(body);
}

function sendJson(req, res, status, value, close) {
  const body = Buffer.from(scrub(JSON.stringify(value)), 'utf8');
  sendBody(req, res, status, 'application/json; charset=utf-8', body, close);
}

function sendError(req, res, status, message) {
  // The rest of an unread body is not wanted, so the connection is closed after an error.
  const close = req.method !== 'GET';
  sendJson(req, res, status, { error: redactAll(message) }, close);
}

// Shown when a page is asked for without the session cookie: the tab was not opened by Vibe UI,
// or the site has been restarted since.
function sendSignedOut(req, res) {
  const page =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Vibe UI</title></head>' +
    '<body style="font:16px/1.5 system-ui,sans-serif;max-width:34em;margin:12vh auto;padding:0 20px;color:#191a1d;background:#f3f1ec">' +
    '<h1 style="font-size:22px">Open Vibe UI from the setup tool</h1>' +
    '<p>This page only opens through the link Vibe UI gives you when it starts. ' +
    'That keeps other people and programs on this computer out of it.</p>' +
    '<p>Double-click <b>start.cmd</b> (Windows) or <b>start.command</b> (macOS), or run <b>start.sh</b> (Linux). ' +
    'If the site is already running, that opens it again.</p></body></html>\n';
  sendBody(req, res, 401, 'text/html; charset=utf-8', Buffer.from(page, 'utf8'), false);
}

function sendNotFound(req, res) {
  sendBody(req, res, 404, 'text/plain; charset=utf-8', Buffer.from('Page not found.\n', 'utf8'), false);
}

// ---------------------------------------------------------------- request guard

function headerCount(req, name) {
  let count = 0;
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    if (req.rawHeaders[i].toLowerCase() === name) count += 1;
  }
  return count;
}

function sameToken(given, expected) {
  if (typeof given !== 'string' || !given) return false;
  const a = crypto.createHash('sha256').update(given, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

// Returns null when the request may go on, or { status, message } when it must be refused.
function guard(req, ctx, isApi) {
  const host = typeof req.headers.host === 'string' ? req.headers.host.toLowerCase() : '';
  if (headerCount(req, 'host') !== 1 || !ctx.hosts.has(host)) {
    return { status: 403, message: 'This address is not allowed. Open the local site at ' + ctx.url };
  }

  const originCount = headerCount(req, 'origin');
  if (originCount > 1) return { status: 403, message: 'Requests from other sites are not allowed.' };
  if (originCount === 1 && req.headers.origin !== 'http://' + host) {
    return { status: 403, message: 'Requests from other sites are not allowed.' };
  }

  const site = req.headers['sec-fetch-site'];
  if (site !== undefined) {
    const value = String(site).trim().toLowerCase();
    if (value === 'cross-site') return { status: 403, message: 'Requests from other sites are not allowed.' };
    // The API is stricter: only the site itself (or an address typed by the user) may call it.
    if (isApi && value !== 'same-origin' && value !== 'none') {
      return { status: 403, message: 'Requests from other sites are not allowed.' };
    }
  }

  if (req.method !== 'GET') {
    if (headerCount(req, 'x-vibe-token') !== 1 || !sameToken(req.headers['x-vibe-token'], ctx.token)) {
      return { status: 403, message: 'This request did not come from the local site. Reload the page and try again.' };
    }
    if (req.method !== 'POST' && req.method !== 'DELETE') {
      return { status: 405, message: 'That kind of request is not supported.' };
    }
  }
  return null;
}

// ---------------------------------------------------------------- who is asking

function cookieValue(req, name) {
  const header = req.headers.cookie;
  if (typeof header !== 'string' || header.length > 4096) return '';
  for (const part of header.split(';')) {
    const at = part.indexOf('=');
    if (at !== -1 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return '';
}

// True for the browser that Vibe UI opened (session cookie) and for the command line tool on this
// account (the launch secret, read from server.json, sent as a header).
function signedIn(req, ctx) {
  if (sameToken(cookieValue(req, ctx.cookie), ctx.session)) return true;
  return headerCount(req, 'x-vibe-secret') === 1 && sameToken(req.headers['x-vibe-secret'], ctx.secret);
}

// Where /open/<launch secret>/<name> may send the browser. Nothing else is accepted.
const OPEN_PAGES = {
  '': '/',
  landing: '/inspo/landing.html',
  elements: '/inspo/elements.html',
  colours: '/inspo/colours.html',
  review: '/inspo/review.html'
};

// GET /open/<launch secret>[/<name>]: gives this browser the session cookie, then sends it to the page.
function handleOpen(req, res, ctx, rawPath) {
  const [secret, name = '', ...more] = rawPath.slice('/open/'.length).split('/');
  const known = more.length === 0 && Object.prototype.hasOwnProperty.call(OPEN_PAGES, name);
  if (req.method !== 'GET' || !known || !sameToken(secret, ctx.secret)) {
    return sendSignedOut(req, res);
  }
  res.setHeader('Set-Cookie', `${ctx.cookie}=${ctx.session}; Path=/; HttpOnly; SameSite=Strict`);
  const page =
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${OPEN_PAGES[name]}">` +
    `<title>Vibe UI</title></head><body><p><a href="${OPEN_PAGES[name]}">Open Vibe UI</a></p></body></html>\n`;
  return sendBody(req, res, 200, 'text/html; charset=utf-8', Buffer.from(page, 'utf8'), false);
}

// ---------------------------------------------------------------- bodies

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const tooLarge = () => httpError(413, limit === AUDIO_LIMIT ? 'The recording is larger than 10 MB.' : 'That request is too large.');
    const declared = req.headers['content-length'];
    if (declared !== undefined && (!/^\d{1,12}$/.test(declared) || Number(declared) > limit)) {
      reject(tooLarge());
      return;
    }
    const chunks = [];
    let total = 0;
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      total += chunk.length;
      if (total > limit) {
        done = true;
        chunks.length = 0;
        reject(tooLarge());
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      resolve(Buffer.concat(chunks));
    });
    const broken = () => {
      if (done) return;
      done = true;
      chunks.length = 0;
      reject(httpError(400, 'The request was cut off before it finished.'));
    };
    req.on('error', broken);
    req.on('aborted', broken);
  });
}

function contentType(req) {
  const value = req.headers['content-type'];
  return typeof value === 'string' ? value.split(';')[0].trim().toLowerCase() : '';
}

async function readJson(req, limit = JSON_LIMIT) {
  if (contentType(req) !== 'application/json') throw httpError(415, 'This request must be sent as JSON.');
  const body = await readBody(req, limit);
  let data;
  try {
    data = JSON.parse(body.toString('utf8'));
  } catch {
    throw httpError(400, 'The request could not be read as JSON.');
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw httpError(400, 'The request could not be read as JSON.');
  }
  return data;
}

function nameList(value, what, required) {
  if (value === undefined || value === null) {
    if (required) throw httpError(400, `Choose at least one ${what}.`);
    return undefined;
  }
  if (!Array.isArray(value) || value.length > MAX_LIST) throw httpError(400, `The list of ${what}s was not understood.`);
  if (required && value.length === 0) throw httpError(400, `Choose at least one ${what}.`);
  const out = [];
  for (const item of value) {
    if (typeof item !== 'string' || !NAME.test(item)) throw httpError(400, `The list of ${what}s contains a name that is not valid.`);
    if (!out.includes(item)) out.push(item);
  }
  return out;
}

// ---------------------------------------------------------------- data for the API

function skillList() {
  const list = install.listSkills();
  return Array.isArray(list) ? list : [];
}

function knownSkillNames() {
  const names = new Set();
  for (const skill of skillList()) {
    if (skill && typeof skill.name === 'string' && NAME.test(skill.name)) names.add(skill.name);
  }
  return names;
}

function toolIds(body) {
  const ids = nameList(body.tools, 'tool', true);
  for (const id of ids) {
    if (!tools.get(id)) throw httpError(400, 'One of the chosen tools is not in the list of supported tools.');
  }
  return ids;
}

async function buildState() {
  const skills = skillList();
  const list = [];
  // Many tools share one folder, and working out a folder's status means hashing every skill in it,
  // so each distinct folder is checked once per request.
  const byFolder = new Map();
  for (const tool of tools.detect()) {
    let counts = { current: 0, outdated: 0, foreign: 0, missing: 0 };
    let dir = null;
    if (tool.globalDir) {
      const folder = path.resolve(paths.expand(tool.globalDir));
      const key = process.platform === 'win32' ? folder.toLowerCase() : folder;
      let known = byFolder.get(key);
      if (!known) {
        known = { counts, dir: null };
        try {
          const status = await install.status(tool.id, { scope: 'global' });
          if (status && typeof status.dir === 'string') known.dir = paths.display(status.dir);
          for (const item of (status && status.skills) || []) {
            if (Object.prototype.hasOwnProperty.call(counts, item.state)) counts[item.state] += 1;
          }
        } catch {
          counts.missing = skills.length;
        }
        if (known.dir === null) known.dir = paths.display(folder);
        byFolder.set(key, known);
      }
      counts = known.counts;
      dir = known.dir;
    }
    list.push({
      id: tool.id,
      label: tool.label,
      detected: Boolean(tool.detected),
      mode: tool.mode,
      dir,
      after: tool.after,
      docs: tool.docs,
      confirmed: tool.confirmed,
      total: skills.length,
      current: counts.current,
      outdated: counts.outdated,
      foreign: counts.foreign,
      missing: counts.missing
    });
  }
  return {
    version: paths.version(),
    platform: process.platform,
    home: '~',
    tools: list,
    skills,
    voice: config.publicVoice(),
    assistant: config.publicAssistant()
  };
}

function readText(file) {
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > STATIC_LIMIT) return '';
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function skillDetail(name) {
  // `name` has already been checked against the list of known skills.
  const meta = skillList().find((skill) => skill && skill.name === name);
  if (!meta) throw httpError(404, 'There is no skill with that name.');
  const dir = path.join(paths.skillsDir(), name);
  let hasExample = false;
  try {
    hasExample = fs.statSync(path.join(dir, 'example.html')).isFile();
  } catch {
    hasExample = false;
  }
  return {
    name,
    description: meta.description,
    group: meta.group,
    skillMd: readText(path.join(dir, 'SKILL.md')),
    referenceMd: readText(path.join(dir, 'reference.md')),
    hasExample
  };
}

// ---------------------------------------------------------------- API

async function handleApi(req, res, ctx, route, query) {
  const method = req.method;
  const is = (m, p) => method === m && route === p;

  if (is('GET', '/api/session')) {
    return sendJson(req, res, 200, { token: ctx.token, version: paths.version() });
  }

  // Where the page files are on this computer, in the short form (~/...), for the copied prompts.
  if (is('GET', '/api/inspo')) {
    return sendJson(req, res, 200, { app: paths.display(paths.appDir()) });
  }

  // What the AI tool found in the user's project, for the fourth page.
  if (is('GET', '/api/review')) {
    return sendJson(req, res, 200, review.read());
  }

  if (is('GET', '/api/state')) {
    return sendJson(req, res, 200, await buildState());
  }

  if (is('POST', '/api/install')) {
    const body = await readJson(req);
    const ids = toolIds(body);
    const skills = nameList(body.skills, 'skill', false);
    if (body.force !== undefined && typeof body.force !== 'boolean') throw httpError(400, 'The force option must be true or false.');
    const options = { force: body.force === true, scope: 'global' };
    if (skills) options.skills = skills;
    return sendJson(req, res, 200, { results: await install.install(ids, options) });
  }

  if (is('POST', '/api/uninstall')) {
    const body = await readJson(req);
    const ids = toolIds(body);
    const skills = nameList(body.skills, 'skill', false);
    const options = { scope: 'global' };
    if (skills) options.skills = skills;
    return sendJson(req, res, 200, { results: await install.uninstall(ids, options) });
  }

  if (method === 'GET' && route.startsWith('/api/skill/')) {
    const name = route.slice('/api/skill/'.length);
    if (!NAME.test(name) || !knownSkillNames().has(name)) throw httpError(404, 'There is no skill with that name.');
    return sendJson(req, res, 200, skillDetail(name));
  }

  if (is('GET', '/api/settings')) {
    return sendJson(req, res, 200, {
      voice: config.publicVoice(),
      providers: voice.PROVIDERS,
      assistant: config.publicAssistant(),
      assistantInfo: { model: assistant.MODEL, keyHelp: GEMINI_KEY_HELP }
    });
  }

  if (is('POST', '/api/settings')) {
    const body = await readJson(req);
    const has = (name) => Object.prototype.hasOwnProperty.call(body, name) && body[name] !== undefined;
    if (!has('voice') && !has('assistant')) throw httpError(400, 'The voice settings were not understood.');
    const pick = (given, fields, what) => {
      if (given === null || typeof given !== 'object' || Array.isArray(given)) throw httpError(400, `The ${what} settings were not understood.`);
      const patch = {};
      for (const field of fields) {
        if (!Object.prototype.hasOwnProperty.call(given, field) || given[field] === undefined || given[field] === null) continue;
        if (typeof given[field] !== 'string') throw httpError(400, `The ${field} setting must be text.`);
        patch[field] = given[field];
      }
      // An empty key field means "keep the key that is already saved".
      if (patch.apiKey !== undefined && patch.apiKey.trim() === '') delete patch.apiKey;
      return patch;
    };
    const voicePatch = has('voice') ? pick(body.voice, ['provider', 'apiKey', 'model', 'baseUrl', 'language'], 'voice') : null;
    const assistantPatch = has('assistant') ? pick(body.assistant, ['apiKey', 'model'], 'assistant') : null;
    if (voicePatch && voicePatch.provider === undefined) throw httpError(400, 'Choose a speech provider from the list.');
    // Both parts are saved or neither is: if the second is refused, the first is put back.
    const before = voicePatch && assistantPatch ? config.load() : null;
    try {
      if (assistantPatch) config.setAssistant(assistantPatch);
      if (voicePatch) config.setVoice(voicePatch);
    } catch (err) {
      if (before) {
        try {
          config.save(before);
        } catch {
          // The original error is the one worth reporting.
        }
      }
      throw err;
    }
    return sendJson(req, res, 200, { voice: config.publicVoice(), assistant: config.publicAssistant() });
  }

  if (is('DELETE', '/api/settings/assistant-key')) {
    req.resume();
    config.clearAssistantKey();
    return sendJson(req, res, 200, { assistant: config.publicAssistant(), voice: config.publicVoice() });
  }

  if (is('GET', '/api/assistant/health')) {
    const cat = assistant.catalog();
    return sendJson(req, res, 200, {
      ok: true,
      hasKey: Boolean(config.getAssistant().apiKey),
      tiles: cat.entries.length,
      pages: cat.pages,
      limits: { perMinute: assistant.limiter.perMinute, perDay: assistant.limiter.perDay }
    });
  }

  if (is('POST', '/api/assistant/chat')) {
    const sentences = assistant.USER_MESSAGES;
    const body = await readJson(req, CHAT_LIMIT);
    let messages;
    try {
      messages = assistant.cleanMessages(body.messages);
    } catch {
      throw httpError(400, sentences.bad_request);
    }
    const settings = config.getAssistant();
    if (!settings.apiKey) throw httpError(503, sentences.no_key);
    if (assistant.catalog().entries.length === 0) throw httpError(503, sentences.building);
    const refused = assistant.limiter.check();
    if (refused) throw httpError(429, sentences[refused] || sentences.minute);
    let result;
    try {
      result = await assistant.ask(settings.apiKey, messages, { model: settings.model });
    } catch (err) {
      // Only the fixed sentence for the kind of failure goes to the browser, never the provider's words.
      const kind = err instanceof assistant.GeminiError ? err.kind : 'empty';
      throw httpError(502, Object.prototype.hasOwnProperty.call(sentences, kind) ? sentences[kind] : sentences.empty);
    }
    // ask() has already looked every pick up in the catalogue; this only fixes the shape that is sent.
    const picks = [];
    for (const pick of Array.isArray(result.picks) ? result.picks.slice(0, assistant.PICKS_MAX) : []) {
      picks.push({
        id: String(pick.id),
        page: String(pick.page),
        name: String(pick.name),
        section: String(pick.section),
        reason: String(pick.reason) // already cut to whole characters by ask()
      });
    }
    const reply = typeof result.reply === 'string' ? result.reply : '';
    if (!reply && picks.length === 0) throw httpError(502, sentences.empty);
    return sendJson(req, res, 200, { reply, picks });
  }

  if (is('POST', '/api/assistant/test')) {
    req.resume();
    const settings = config.getAssistant();
    if (!settings.apiKey) return sendJson(req, res, 200, { ok: false, message: assistant.USER_MESSAGES.no_key });
    const refused = assistant.limiter.check();
    if (refused) {
      return sendJson(req, res, 200, { ok: false, message: assistant.USER_MESSAGES[refused] || assistant.USER_MESSAGES.minute });
    }
    const result = await assistant.test(settings.apiKey, { model: settings.model });
    return sendJson(req, res, 200, { ok: Boolean(result && result.ok), message: String((result && result.message) || '') });
  }

  if (is('DELETE', '/api/settings/key')) {
    req.resume();
    config.clearVoiceKey();
    return sendJson(req, res, 200, { voice: config.publicVoice() });
  }

  if (is('POST', '/api/voice/test')) {
    req.resume();
    const result = await voice.test(config.getVoice());
    return sendJson(req, res, 200, { ok: Boolean(result && result.ok), message: String((result && result.message) || '') });
  }

  if (is('POST', '/api/voice/transcribe')) {
    const type = voice.cleanAudioType(req.headers['content-type']);
    if (!type) throw httpError(415, 'That kind of audio is not supported.');
    if (!config.publicVoice().configured) throw httpError(400, 'No API key is saved. Add one in Settings.');
    if (ctx.transcribing >= MAX_TRANSCRIPTIONS) throw httpError(429, 'Another recording is still being worked on. Try again in a moment.');
    ctx.transcribing += 1;
    try {
      const audio = await readBody(req, AUDIO_LIMIT);
      if (audio.length === 0) throw httpError(400, 'The recording was empty.');
      const result = await voice.transcribe(audio, type, config.getVoice());
      const text = result && typeof result.text === 'string' ? result.text : '';
      return sendJson(req, res, 200, { text, results: text ? search.search(text) : [] });
    } finally {
      ctx.transcribing -= 1;
    }
  }

  if (is('GET', '/api/search')) {
    let q = '';
    try {
      q = new URLSearchParams(query).get('q') || '';
    } catch {
      q = '';
    }
    q = q.replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);
    return sendJson(req, res, 200, { q, results: search.search(q) });
  }

  if (is('POST', '/api/shutdown')) {
    req.resume();
    res.once('finish', () => setImmediate(() => Promise.resolve().then(ctx.close).catch(() => {})));
    return sendJson(req, res, 200, { ok: true }, true);
  }

  throw httpError(404, 'That address does not exist on the local site.');
}

// ---------------------------------------------------------------- static files

// Turns a request path into { base, parts } or null. Only these shapes exist:
// /<file>, /gallery/<file>, /inspo/<file>, /inspo/frames/<file>, /inspo/video/<file> and /skills/<name>/<file>.
function staticTarget(rawPath, ctx) {
  if (rawPath === '/') return { base: paths.appDir(), parts: ['index.html'], extensions: null };

  const segments = [];
  for (const raw of rawPath.slice(1).split('/')) {
    let part;
    try {
      part = decodeURIComponent(raw);
    } catch {
      return null;
    }
    // One strict pattern rules out '', '.', '..', slashes, backslashes, colons, NUL and dotfiles.
    if (!SEGMENT.test(part) || part.includes('..') || WINDOWS_DEVICE.test(part)) return null;
    segments.push(part);
  }

  if (segments.length === 1) return { base: paths.appDir(), parts: segments, extensions: null };
  if (segments.length === 2 && (segments[0] === 'gallery' || segments[0] === 'inspo')) {
    return { base: path.join(paths.appDir(), segments[0]), parts: [segments[1]], extensions: null };
  }
  if (segments.length === 3 && segments[0] === 'inspo' && segments[1] === 'frames') {
    return { base: path.join(paths.appDir(), 'inspo', 'frames'), parts: [segments[2]], extensions: ['.jpg'] };
  }
  if (segments.length === 3 && segments[0] === 'inspo' && segments[1] === 'video') {
    return { base: path.join(paths.appDir(), 'inspo', 'video'), parts: [segments[2]], extensions: ['.mp4'] };
  }
  if (segments.length === 3 && segments[0] === 'skills' && ctx.skillNames.has(segments[1])) {
    return { base: path.join(paths.skillsDir(), segments[1]), parts: [segments[2]], extensions: ['.html', '.md'] };
  }
  return null;
}

async function handleStatic(req, res, ctx, rawPath) {
  const target = staticTarget(rawPath, ctx);
  if (!target) return sendNotFound(req, res);

  const ext = path.extname(target.parts[0]).toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(TYPES, ext)) return sendNotFound(req, res);
  if (target.extensions && !target.extensions.includes(ext)) return sendNotFound(req, res);

  const base = path.resolve(target.base);
  const file = path.resolve(base, ...target.parts);
  if (path.dirname(file) !== base || !file.startsWith(base + path.sep)) return sendNotFound(req, res);

  let body;
  try {
    // Follow links, then check again that the real file sits directly inside the real folder.
    const realBase = await fs.promises.realpath(base);
    const realFile = await fs.promises.realpath(file);
    if (path.dirname(realFile) !== realBase || !realFile.startsWith(realBase + path.sep)) return sendNotFound(req, res);
    const stat = await fs.promises.stat(realFile);
    if (!stat.isFile() || stat.size > STATIC_LIMIT) return sendNotFound(req, res);
    body = await fs.promises.readFile(realFile);
  } catch {
    return sendNotFound(req, res);
  }
  if (ext === '.mp4') return sendVideo(req, res, body);
  return sendBody(req, res, 200, TYPES[ext], body, false);
}

// A browser asks for parts of a video so that it can loop and jump. One range per request.
function sendVideo(req, res, body) {
  res.setHeader('Accept-Ranges', 'bytes');
  const m = /^bytes=(\d{1,12})-(\d{0,12})$/.exec(req.headers.range || '');
  if (!m) return sendBody(req, res, 200, TYPES['.mp4'], body, false);
  const from = Number(m[1]);
  const to = Math.min(m[2] ? Number(m[2]) : body.length - 1, body.length - 1);
  if (from > to) {
    res.setHeader('Content-Range', 'bytes */' + body.length);
    return sendBody(req, res, 416, TYPES['.mp4'], Buffer.alloc(0), false);
  }
  res.setHeader('Content-Range', `bytes ${from}-${to}/${body.length}`);
  return sendBody(req, res, 206, TYPES['.mp4'], body.subarray(from, to + 1), false);
}

// ---------------------------------------------------------------- request entry

async function handle(req, res, ctx) {
  const rawUrl = typeof req.url === 'string' ? req.url : '';
  const mark = rawUrl.indexOf('?');
  const rawPath = mark === -1 ? rawUrl : rawUrl.slice(0, mark);
  const query = mark === -1 ? '' : rawUrl.slice(mark + 1);
  const isApi = rawPath === '/api' || rawPath.startsWith('/api/');

  const refused = guard(req, ctx, isApi);
  if (refused) return sendError(req, res, refused.status, refused.message);

  if (!rawPath.startsWith('/') || rawUrl.length > MAX_URL_LENGTH || /[\x00-\x20\x7f\\]/.test(rawUrl)) {
    return isApi ? sendError(req, res, 404, 'That address does not exist on the local site.') : sendNotFound(req, res);
  }

  if (rawPath.startsWith('/open/')) return handleOpen(req, res, ctx, rawPath);
  if (!signedIn(req, ctx)) {
    if (isApi) {
      return sendError(req, res, 401, 'This tab is not connected to the local site any more. Open Vibe UI again from start.cmd, start.command or start.sh.');
    }
    return req.method === 'GET' ? sendSignedOut(req, res) : sendError(req, res, 405, 'That kind of request is not supported.');
  }

  if (isApi) {
    try {
      return await handleApi(req, res, ctx, rawPath, query);
    } catch (err) {
      if (err && err.expose === true && Number.isInteger(err.status) && err.status >= 400 && err.status <= 599) {
        return sendError(req, res, err.status, String(err.message));
      }
      return sendError(req, res, 500, 'Something went wrong on the local site. Try again.');
    }
  }

  if (req.method !== 'GET') return sendError(req, res, 405, 'That kind of request is not supported.');
  return handleStatic(req, res, ctx, rawPath);
}

// ---------------------------------------------------------------- start and stop

function serverFile() {
  return path.join(paths.configDir(), 'server.json');
}

function writeServerFile(info) {
  const dir = paths.configDir();
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const temp = path.join(dir, `.server-${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`);
  try {
    fs.writeFileSync(temp, JSON.stringify(info, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    fs.renameSync(temp, serverFile());
  } catch (err) {
    fs.rmSync(temp, { force: true });
    throw err;
  }
}

// Removes server.json only if it still describes this server.
function removeServerFile(port) {
  try {
    const info = JSON.parse(fs.readFileSync(serverFile(), 'utf8'));
    if (info && info.pid === process.pid && info.port === port) fs.rmSync(serverFile(), { force: true });
  } catch {
    // Already gone or not readable: nothing to remove.
  }
}

function listen(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.removeListener('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen({ port, host: HOST, exclusive: true });
  });
}

// idleMinutes > 0 closes the site after that long without a request (used when it runs in the background).
async function start({ port = 4747, open = true, idleMinutes = 0, onIdle = null } = {}) {
  const first = Number(port);
  if (!Number.isInteger(first) || first < 1 || first > 65535) {
    throw new Error('The port must be a whole number between 1 and 65535.');
  }

  const ctx = {
    token: crypto.randomBytes(24).toString('hex'),
    secret: crypto.randomBytes(24).toString('hex'),
    session: crypto.randomBytes(24).toString('hex'),
    cookie: '',
    port: 0,
    url: '',
    hosts: new Set(),
    skillNames: knownSkillNames(),
    transcribing: 0,
    close: null
  };
  search.build();
  assistant.catalog();

  let lastRequest = Date.now();
  const server = http.createServer((req, res) => {
    // The review page asks again and again by itself, which is not somebody using the site.
    if (req.url !== '/api/review') lastRequest = Date.now();
    handle(req, res, ctx).catch(() => {
      if (!res.headersSent) sendError(req, res, 500, 'Something went wrong on the local site. Try again.');
      else res.destroy();
    });
  });
  server.headersTimeout = 15 * 1000;
  server.requestTimeout = 120 * 1000;
  server.keepAliveTimeout = 5 * 1000;
  server.maxConnections = 200;
  server.on('clientError', (err, socket) => {
    if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    else socket.destroy();
  });

  let bound = 0;
  let lastError = null;
  for (let candidate = first; candidate < first + PORT_TRIES && candidate <= 65535; candidate += 1) {
    try {
      await listen(server, candidate);
      bound = candidate;
      break;
    } catch (err) {
      lastError = err;
      if (!err || (err.code !== 'EADDRINUSE' && err.code !== 'EACCES')) break;
    }
  }
  if (!bound) {
    const busy = lastError && (lastError.code === 'EADDRINUSE' || lastError.code === 'EACCES');
    throw new Error(
      busy
        ? `Ports ${first} to ${Math.min(first + PORT_TRIES - 1, 65535)} are all in use. Choose another with --port.`
        : 'The local site could not be started.'
    );
  }

  ctx.port = bound;
  ctx.url = `http://${HOST}:${bound}`;
  ctx.hosts = new Set([`${HOST}:${bound}`, `localhost:${bound}`]);
  // Cookies are shared between ports of one host, so the name carries the port.
  ctx.cookie = 'vibe_sid_' + bound;
  const openUrl = `${ctx.url}/open/${ctx.secret}`;

  let closing = null;
  let idleTimer = null;
  const onExit = () => removeServerFile(bound);
  const close = () => {
    if (!closing) {
      clearInterval(idleTimer);
      closing = new Promise((resolve) => {
        process.removeListener('exit', onExit);
        removeServerFile(bound);
        server.close(() => resolve());
        // Added in Node 18.2; on 18.0 and 18.1 open connections end on their own (keep-alive is 5 s).
        if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      });
    }
    return closing;
  };
  ctx.close = close;
  process.once('exit', onExit);
  if (idleMinutes > 0) {
    const limit = idleMinutes * 60 * 1000;
    idleTimer = setInterval(() => {
      if (Date.now() - lastRequest >= limit) close().then(() => { if (onIdle) onIdle(); });
    }, Math.min(limit, 60 * 1000));
    idleTimer.unref();
  }

  try {
    // The launch secret is kept here (a file only this account can read) so that "vibe-ui start"
    // can open the running site again and "vibe-ui stop" can stop it.
    writeServerFile({ pid: process.pid, version: paths.version(), port: bound, url: ctx.url, secret: ctx.secret, startedAt: new Date().toISOString() });
  } catch {
    // The site still works without the file; only "vibe-ui stop" needs it.
    console.log('Note: the file that lets "vibe-ui stop" find this site could not be written.');
  }

  if (open) openBrowser(openUrl, () => console.log('Open this address in your browser: ' + openUrl));
  return { url: ctx.url, openUrl, secret: ctx.secret, port: bound, close };
}

module.exports = { start };
