'use strict';

// Speech-to-text providers. Every provider speaks the OpenAI audio API.
// This module does not read settings itself: callers pass them in.
// No error that leaves this module contains the API key.

const PROVIDERS = {
  openai: {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-transcribe',
    keyHelp: 'https://platform.openai.com/api-keys'
  },
  groq: {
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'whisper-large-v3-turbo',
    keyHelp: 'https://console.groq.com/keys'
  },
  custom: { label: 'Other (OpenAI-compatible)', baseUrl: '', defaultModel: '' }
};

const TIMEOUT_MS = 60 * 1000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const MAX_REPLY_BYTES = 1024 * 1024;
const MAX_TEXT_LENGTH = 2000;

const AUDIO_TYPES = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'mp4',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/m4a': 'm4a'
};

function fail(message, status) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

// "audio/webm;codecs=opus" -> "audio/webm"; anything not on the list -> ''.
function cleanAudioType(mimeType) {
  if (typeof mimeType !== 'string') return '';
  const base = mimeType.split(';')[0].trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(AUDIO_TYPES, base) ? base : '';
}

// Accepts https://… anywhere, and plain http:// only for localhost and 127.0.0.1.
// Returns the tidy URL (no trailing slash) or throws a plain-English error.
function checkBaseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) throw fail('Enter the base URL of the speech server.', 400);
  const text = value.trim();
  if (text.length > 300 || /[\s\\]/.test(text) || /[\x00-\x1f\x7f]/.test(text)) {
    throw fail('That base URL is not valid.', 400);
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    throw fail('That base URL is not valid. It should look like https://example.com/v1', 400);
  }
  if (url.username || url.password) throw fail('The base URL must not contain a user name or password.', 400);
  if (url.search || url.hash || text.includes('?') || text.includes('#')) {
    throw fail('The base URL must not contain a question mark or a hash.', 400);
  }
  const host = url.hostname.toLowerCase();
  if (!host) throw fail('That base URL is not valid.', 400);
  const local = host === 'localhost' || host === '127.0.0.1';
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw fail('The base URL must start with https://. Plain http:// is allowed only for localhost or 127.0.0.1.', 400);
  }
  return url.origin + url.pathname.replace(/\/+$/, '');
}

function isLocalBaseUrl(value) {
  try {
    const url = new URL(checkBaseUrl(value));
    return url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Removes the key (and anything that looks like a key) from text that may be shown to the user.
function redact(text, apiKey) {
  let out = typeof text === 'string' ? text : String(text === undefined || text === null ? '' : text);
  const key = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (key) {
    const forms = new Set([key, encodeURIComponent(key), Buffer.from(key, 'utf8').toString('base64')]);
    for (const form of forms) {
      if (form) out = out.replace(new RegExp(escapeRegExp(form), 'g'), '[key hidden]');
    }
    // Providers sometimes echo a shortened key such as "sk-ab...wxyz" or "sk-ab****wxyz".
    if (key.length >= 12) {
      // Longest pieces first, so a match never leaves part of the key behind.
      for (const headLength of [8, 7, 6, 5, 4, 3]) {
        for (const tailLength of [6, 4, 3, 2]) {
          const pattern = escapeRegExp(key.slice(0, headLength)) + '[*.\u2026xX_-]{2,}' + escapeRegExp(key.slice(-tailLength));
          out = out.replace(new RegExp(pattern, 'g'), '[key hidden]');
        }
      }
    }
  }
  out = out.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+\/=*-]{4,}/gi, '$1 [key hidden]');
  out = out.replace(/\b(?:sk|gsk|pk|rk|xai|key)[-_][A-Za-z0-9_*.\u2026-]{8,}/g, '[key hidden]');
  return out;
}

// One line, no control characters, capped length.
function tidy(text, max) {
  const flat = String(text).replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max - 1) + '\u2026' : flat;
}

// Works out where to send the request. Built-in providers always use their own address, so a key
// saved for one of them can never be sent to another host by changing the base URL.
function resolve(voiceSettings) {
  const settings = voiceSettings && typeof voiceSettings === 'object' ? voiceSettings : {};
  const id = typeof settings.provider === 'string' ? settings.provider : '';
  if (!Object.prototype.hasOwnProperty.call(PROVIDERS, id)) throw fail('Choose a speech provider in Settings.', 400);
  const provider = PROVIDERS[id];
  const baseUrl = checkBaseUrl(id === 'custom' ? settings.baseUrl : provider.baseUrl);
  const apiKey = typeof settings.apiKey === 'string' ? settings.apiKey.trim() : '';
  if (apiKey && !/^[\x21-\x7e]+$/.test(apiKey)) throw fail('The saved API key contains characters that are not allowed. Save it again in Settings.', 400);
  const host = new URL(baseUrl).hostname;
  const local = host === 'localhost' || host === '127.0.0.1';
  if (!apiKey && !local) throw fail('No API key is saved. Add one in Settings.', 400);
  const model = (typeof settings.model === 'string' && settings.model.trim()) || provider.defaultModel;
  const language = typeof settings.language === 'string' ? settings.language.trim() : '';
  return { id, label: provider.label, baseUrl, apiKey, model, language };
}

function headersFor(target) {
  const headers = { Accept: 'application/json' };
  if (target.apiKey) headers.Authorization = 'Bearer ' + target.apiKey;
  return headers;
}

// Reads at most `limit` bytes of a reply, so a misbehaving server cannot fill memory.
async function readLimited(response, limit) {
  if (!response.body) return '';
  const chunks = [];
  let total = 0;
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        chunks.push(Buffer.from(value).subarray(0, value.byteLength - (total - limit)));
        break;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.cancel().catch(() => {});
  }
  return Buffer.concat(chunks).toString('utf8');
}

function providerMessage(body) {
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return '';
  }
  if (!data || typeof data !== 'object') return '';
  const error = data.error;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message;
  if (typeof data.message === 'string') return data.message;
  return '';
}

function statusSentence(label, status) {
  if (status === 401 || status === 403) return `${label} did not accept the API key. Check it in Settings.`;
  if (status === 404) return `${label} did not recognise the request. Check the base URL and the model in Settings.`;
  if (status === 413) return `${label} said the recording is too large.`;
  if (status === 429) return `${label} is limiting requests or the account is out of credit. Try again shortly.`;
  if (status >= 500) return `${label} is having trouble at the moment. Try again shortly.`;
  return `${label} refused the request (status ${status}).`;
}

function httpFailure(target, status, body) {
  const said = tidy(redact(providerMessage(body), target.apiKey), 300);
  const sentence = statusSentence(target.label, status);
  return fail(said ? `${sentence} It said: ${said}` : sentence, 502);
}

function networkFailure(target, err) {
  const name = err && err.name;
  if (name === 'TimeoutError' || name === 'AbortError') {
    return fail(`${target.label} took longer than 60 seconds to answer. Try again.`, 504);
  }
  const cause = err && err.cause;
  const code = (cause && cause.code) || (err && err.code) || '';
  let sentence = `Could not reach ${target.label}. Check the internet connection`;
  sentence += target.id === 'custom' ? ' and the base URL in Settings.' : '.';
  // Only a short error code is passed on, never the raw error text.
  const safeCode = typeof code === 'string' && /^[A-Z][A-Z0-9_]{2,40}$/.test(code) ? ` (${code})` : '';
  return fail(redact(sentence + safeCode, target.apiKey), 502);
}

async function request(target, pathname, options) {
  let response;
  try {
    response = await fetch(target.baseUrl + pathname, {
      ...options,
      headers: headersFor(target),
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
  } catch (err) {
    throw networkFailure(target, err);
  }
  let body;
  try {
    body = await readLimited(response, MAX_REPLY_BYTES);
  } catch (err) {
    throw networkFailure(target, err);
  }
  return { status: response.status, ok: response.ok, body };
}

async function transcribe(buffer, mimeType, voiceSettings) {
  const type = cleanAudioType(mimeType);
  if (!type) throw fail('That kind of audio is not supported.', 415);
  if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) throw fail('No audio was received.', 400);
  if (buffer.length === 0) throw fail('The recording was empty.', 400);
  if (buffer.length > MAX_AUDIO_BYTES) throw fail('The recording is larger than 10 MB.', 413);

  const target = resolve(voiceSettings);
  try {
    const form = new FormData();
    form.append('file', new Blob([buffer], { type }), 'clip.' + AUDIO_TYPES[type]);
    if (target.model) form.append('model', target.model);
    if (target.language) form.append('language', target.language);

    const reply = await request(target, '/audio/transcriptions', { method: 'POST', body: form });
    if (!reply.ok) throw httpFailure(target, reply.status, reply.body);

    let text = '';
    try {
      const data = JSON.parse(reply.body);
      if (data && typeof data === 'object' && typeof data.text === 'string') text = data.text;
      else throw new Error('no text');
    } catch {
      throw fail(`${target.label} sent back a reply that could not be read.`, 502);
    }
    return { text: tidy(text, MAX_TEXT_LENGTH) };
  } catch (err) {
    if (err && err.expose) {
      err.message = redact(err.message, target.apiKey);
      throw err;
    }
    throw fail('The recording could not be turned into text.', 500);
  }
}

async function test(voiceSettings) {
  let target;
  try {
    target = resolve(voiceSettings);
  } catch (err) {
    return { ok: false, message: err && err.expose ? err.message : 'The voice settings are not complete.' };
  }
  try {
    const reply = await request(target, '/models', { method: 'GET' });
    if (!reply.ok) return { ok: false, message: httpFailure(target, reply.status, reply.body).message };
    return {
      ok: true,
      message: target.apiKey ? `${target.label} accepted the API key.` : `${target.label} answered. No API key was needed.`
    };
  } catch (err) {
    const message = err && err.expose ? err.message : 'The test could not be completed.';
    return { ok: false, message: redact(message, target.apiKey) };
  }
}

module.exports = {
  PROVIDERS,
  transcribe,
  test,
  checkBaseUrl,
  isLocalBaseUrl,
  cleanAudioType,
  redact,
  AUDIO_TYPES: Object.keys(AUDIO_TYPES),
  MAX_AUDIO_BYTES,
  TIMEOUT_MS
};
