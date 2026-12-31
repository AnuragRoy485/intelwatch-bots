#!/usr/bin/env node
// IntelWatch: per-region Telegram intel bot.
// Modes:
//   MODE=push      fetch, filter, format, send (default)
//   MODE=commands  answer /start /status /sources /latest /mute /unmute /help
//   MODE=dry       fetch, filter, format, print to stdout, send nothing
//
// Env: REGION=bangladesh|china|manipur  BOT_TOKEN=...  CHAT_ID=... (optional)
//      STATE_FILE=./state.json  MAX_SEND=12  WINDOW_HOURS=36  MODE=push

import fs from 'node:fs';
import { REGIONS, SHARED_SOURCES } from './config.mjs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const REGION = (process.env.REGION || '').toLowerCase();
const MODE = (process.env.MODE || 'push').toLowerCase();
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const CHAT_ID_ENV = process.env.CHAT_ID || '';
const STATE_FILE = process.env.STATE_FILE || './state.json';
const MAX_SEND = Number(process.env.MAX_SEND || 12);
const WINDOW_HOURS = Number(process.env.WINDOW_HOURS || 36);
const FIRST_RUN_HOURS = Number(process.env.FIRST_RUN_HOURS || 12);
const TZ = 'Asia/Kolkata';

if (!REGIONS[REGION]) { console.error(`REGION must be one of ${Object.keys(REGIONS).join(', ')}`); process.exit(2); }
const CFG = REGIONS[REGION];
// Bangla has no word boundaries, so a keyword like র্যাব was matching inside ক্র্যাব.
// Require the match not to start in the middle of a Bangla word.
const bnGuard = (re) => new RegExp('(?<![\\u0980-\\u09FF])' + re.source);
const MUST_BN = CFG.mustBn ? bnGuard(CFG.mustBn) : null;
const KW_BN = CFG.keywordsBn ? bnGuard(CFG.keywordsBn) : null;

// ---------- state ----------
function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); }
  catch { return { chat_id: '', seen: {}, sent: [], muted_until: 0, offset: 0, cache: {} }; }
}
function saveState(s) {
  // keep state bounded
  const now = Date.now();
  for (const [k, ts] of Object.entries(s.seen || {})) if (now - ts > 7 * 864e5) delete s.seen[k];
  s.sent = (s.sent || []).slice(-200).map(x => ({ ts: x.ts, headline: x.headline, link: x.link, region: x.region }));
  delete s.chat_id;
  const ck = Object.keys(s.cache || {});
  if (ck.length > 500) s.cache = {};
  fs.writeFileSync(STATE_FILE, JSON.stringify(s));
}

// ---------- http ----------
async function get(url, opts = {}) {
  const res = await fetch(url, {
    redirect: 'follow',
    ...opts,
    headers: { 'user-agent': UA, 'accept-language': 'en-IN,en;q=0.9', ...(opts.headers || {}) },
    signal: AbortSignal.timeout(opts.timeout || 12000)
  });
  return res;
}

function decodeEntities(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ');
}
const stripTags = (s = '') => decodeEntities(decodeEntities(s)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- feed parsing ----------
function firstTag(block, names) {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`, 'i'));
    if (m) return m[1];
  }
  return '';
}
function parseFeed(xml) {
  const out = [];
  const chunks = xml.split(/<item[\s>]|<entry[\s>]/i).slice(1);
  for (const raw of chunks) {
    const block = raw.split(/<\/item>|<\/entry>/i)[0];
    let link = stripTags(firstTag(block, ['link']));
    if (!link) {
      const href = block.match(/<link[^>]*href="([^"]+)"/i);
      if (href) link = href[1];
    }
    const title = stripTags(firstTag(block, ['title']));
    const dateRaw = stripTags(firstTag(block, ['pubDate', 'published', 'updated', 'dc:date']));
    const desc = stripTags(firstTag(block, ['description', 'summary', 'content:encoded', 'content']));
    if (!title || !link) continue;
    const t = Date.parse(dateRaw);
    if (isNaN(t)) continue; // no usable date: skip rather than treat as new
    out.push({ title, link: link.trim(), date: t, desc });
  }
  return out;
}

// ---------- google news link resolution ----------
function gnewsId(url) {
  const m = url.match(/news\.google\.com\/(?:rss\/)?articles\/([^?]+)/);
  return m ? m[1] : '';
}
async function resolveGnews(url, state) {
  const id = gnewsId(url);
  if (!id) return url;
  if (state.cache && state.cache[id]) return state.cache[id];
  try {
    const page = await get(`https://news.google.com/rss/articles/${id}`);
    const html = await page.text();
    const sig = (html.match(/data-n-a-sg="([^"]+)"/) || [])[1];
    const ts = (html.match(/data-n-a-ts="([^"]+)"/) || [])[1];
    if (!sig || !ts) return '';
    const inner = JSON.stringify(['garturlreq', [['X', 'X', ['X', 'X'], null, null, 1, 1, 'IN:en', null, 1, null, null, null, null, null, 0, 1], 'X', 'X', 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0], id, ts, sig]);
    const body = 'f.req=' + encodeURIComponent(JSON.stringify([[["Fbv4je", inner]]]));
    const res = await get('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body
    });
    const txt = await res.text();
    const m = txt.match(/https?:\\?\/\\?\/[^"\\\s]+/);
    const real = m ? m[0].replace(/\\\//g, '/') : '';
    if (real) state.cache[id] = real;
    return real;
  } catch { return ''; }
}

// ---------- article body ----------
function looksProse(t) {
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length < 18) return false;
  const lower = words.filter(w => /^[a-z]/.test(w)).length;
  return lower / words.length > 0.55 && /[.!?]/.test(t) && !/[|»]/.test(t);
}

async function fetchLede(url) {
  try {
    const res = await get(url, { timeout: 10000 });
    if (!res.ok) return '';
    const html = (await res.text()).slice(0, 500000);
    const meta = html.match(/<meta[^>]+(?:property|name)=["'](?:og:description|twitter:description)["'][^>]+content=["']([^"']{60,})["']/i)
      || html.match(/<meta[^>]+content=["']([^"']{60,})["'][^>]+(?:property|name)=["'](?:og:description|twitter:description)["']/i);
    if (meta) {
      const d = stripTags(meta[1]);
      if (looksProse(d) || d.length > 140) return d;
    }
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]{80,}?)<\/p>/gi)]
      .map(m => stripTags(m[1]).replace(/^Home\s*[»>][^.]{0,80}/i, '').trim())
      .filter(looksProse);
    return sentences(paras.slice(0, 4).join(' '), 3, 620);
  } catch { return ''; }
}

// ---------- text helpers ----------
const OUTLET_SUFFIX = /\s+[-–|]\s+([A-Z][^|–-]{2,40})$/;
function splitTitle(title) {
  const m = title.match(OUTLET_SUFFIX);
  if (!m) return { headline: title.trim(), outlet: '' };
  return { headline: title.replace(OUTLET_SUFFIX, '').trim(), outlet: m[1].trim() };
}
function sentences(text, max = 3, cap = 620) {
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["')\]]?/g) || [text];
  let out = '';
  for (const p of parts.slice(0, max)) {
    if ((out + p).length > cap) break;
    out += (out ? ' ' : '') + p.trim();
  }
  return out || text.slice(0, cap);
}
function istTime(ms) {
  const f = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return `${p.day} ${p.month}, ${p.hour}:${p.minute} IST`;
}
function domainOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } }
function tokens(s) {
  return new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
}
function similar(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / Math.min(A.size, B.size);
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

// ---------- format ----------
function formatItem(it, alsoCarriedBy) {
  const outlet = it.outlet || domainOf(it.link);
  const lede = it.lede ? sentences(it.lede, 3) : '';
  const attribution = it.official
    ? `This is an official release carried by ${outlet}.`
    : alsoCarriedBy.length
      ? `Reported by ${outlet}; also carried by ${alsoCarriedBy.slice(0, 3).join(', ')}.`
      : `Reported by ${outlet}. Single source so far; no official statement seen.`;
  const body = lede ? `${lede}\n${attribution}` : `Headline as filed by ${outlet}; the full text could not be read from the publisher.\n${attribution}`;
  return `${it.headline}\nNews time: ${istTime(it.date)}\n\nSir,\n${it.link}\n${body}\nRegards`;
}

// ---------- collect ----------
async function collect(state) {
  const sources = [...CFG.sources, ...SHARED_SOURCES.map(s => ({ ...s, shared: true }))];
  const items = [];
  const firstRun = Object.keys(state.seen || {}).length === 0;
  const windowH = firstRun ? Math.min(WINDOW_HOURS, FIRST_RUN_HOURS) : WINDOW_HOURS;
  const queue = [...sources];
  const worker = async () => {
    while (queue.length) {
      const src = queue.shift();
      try {
        const res = await get(src.url);
        if (!res.ok) { console.error(`${src.id}: HTTP ${res.status}`); continue; }
        const parsed = parseFeed(await res.text());
        for (const p of parsed) {
          if (Date.now() - p.date > windowH * 3600e3) continue;
          if (p.date - Date.now() > 6 * 3600e3) continue;
          items.push({ ...p, src: src.id, gnews: src.type === 'gnews' || /news\.google\.com/.test(p.link) });
        }
        console.error(`${src.id}: ${parsed.length} items`);
      } catch (e) { console.error(`${src.id}: ${e.message}`); }
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, sources.length) }, worker));

  // region gate + keyword gate + exclusions
  const keep = [];
  for (const it of items) {
    const pre = splitTitle(it.title);
    const descClean = pre.outlet ? String(it.desc || '').split(pre.outlet).join(' ') : (it.desc || '');
    const blob = `${pre.headline} ${descClean}`;
    const bangla = /[\u0980-\u09FF]/.test(blob) && MUST_BN && KW_BN;
    const han = /[\u4e00-\u9fff]/.test(blob) && CFG.mustZh && CFG.keywordsZh;
    if (bangla) {
      if (!MUST_BN.test(blob)) continue;
      if (!KW_BN.test(pre.headline)) continue;
    } else if (han) {
      if (!CFG.mustZh.test(blob)) continue;
      if (!CFG.keywordsZh.test(it.title)) continue;
    } else {
      if (!CFG.must.test(blob)) continue;
      if (!CFG.keywords.test(it.title)) continue;
    }
    if (CFG.exclude.test(blob)) continue;
    if (/\/videos?\//i.test(it.link)) continue;
    const { headline, outlet } = pre;
    if (headline.length < 20) continue;
    keep.push({ ...it, headline, outlet, official: /^(pib|mea|army|ispr|mod)\b/i.test(outlet) || /pib\.gov\.in|mod\.gov\.in|mea\.gov\.in|indianarmy\.nic\.in|ispr\.gov\.bd/.test(it.link) });
  }

  // newest first, then de-duplicate on headline similarity
  keep.sort((a, b) => b.date - a.date);
  const clusters = [];
  for (const it of keep) {
    const hit = clusters.find(c => similar(c.headline, it.headline) > 0.6);
    if (hit) {
      const name = (it.outlet || domainOf(it.link) || '').trim();
      const ok = name.length >= 3 && name.length <= 40 && !/[?.!]$/.test(name) && !/\b(why|what|how|will|who)\b/i.test(name) && !/news\.google\.com/.test(name);
      if (ok && !hit.also.includes(name) && name.toLowerCase() !== (hit.outlet || '').toLowerCase()) hit.also.push(name);
      continue;
    }
    clusters.push({ ...it, also: [] });
  }

  // drop already-sent
  const PER_SOURCE = Number(process.env.PER_SOURCE || 4);
  const perSrc = {};
  const capped = clusters.filter(c => {
    const k = c.src || 'x';
    perSrc[k] = (perSrc[k] || 0) + 1;
    return perSrc[k] <= PER_SOURCE;
  });
  const fresh = capped.filter(c => !state.seen[hash(c.headline.toLowerCase())]);
  // oldest first, so a slow-publishing official feed is never starved by a busy news tick
  return fresh.sort((a, b) => a.date - b.date).slice(0, MAX_SEND);
}

// ---------- send ----------
async function api(method, payload) {
  if (!BOT_TOKEN) throw new Error('BOT_TOKEN missing');
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000)
  });
  const j = await res.json().catch(() => ({}));
  if (!j.ok) throw new Error(`${method} failed: ${j.description || res.status}`);
  return j.result;
}
function chatId(state) { return CHAT_ID_ENV || state.chat_id; }

// ---------- commands ----------
async function runCommands(state) {
  const cid = chatId(state);
  if (!cid) { console.error('no chat id yet; waiting for /start'); return; }
  const upd = await api('getUpdates', { offset: state.offset || 0, timeout: 0, allowed_updates: ['message'] });
  for (const u of upd) {
    state.offset = u.update_id + 1;
    const msg = u.message; if (!msg || !msg.text) continue;
    const text = msg.text.trim();
    const chat = msg.chat.id;
    if (!state.chat_id) state.chat_id = String(chat);
    if (/^\/start/.test(text)) {
      await api('sendMessage', { chat_id: chat, text: `${CFG.label} intel bot is live.\nChat id: ${chat}\n\nCommands:\n/status\n/sources\n/latest\n/mute 6h\n/unmute\n/help` });
    } else if (/^\/status/.test(text)) {
      const day = (state.sent || []).filter(s => Date.now() - s.ts < 864e5);
      const last = (state.sent || []).slice(-1)[0];
      await api('sendMessage', { chat_id: chat, text: `${CFG.label}\nSent last 24h: ${day.length}\nLast item: ${last ? new Date(last.ts).toISOString().slice(11, 16) + ' UTC' : 'none yet'}\nMuted: ${state.muted_until > Date.now() ? 'yes' : 'no'}` });
    } else if (/^\/sources/.test(text)) {
      const list = [...CFG.sources, ...SHARED_SOURCES].map(s => `${s.id}${s.type === 'gnews' ? ' (Google News)' : ''}`).join('\n');
      await api('sendMessage', { chat_id: chat, text: `${CFG.label} sources:\n${list}` });
    } else if (/^\/latest/.test(text)) {
      const last = (state.sent || []).slice(-5).reverse();
      await api('sendMessage', { chat_id: chat, text: last.length ? last.map(s => `${s.headline}\n${s.link}`).join('\n\n') : 'Nothing sent yet.' });
    } else if (/^\/mute/.test(text)) {
      state.muted_until = Date.now() + 6 * 3600e3;
      await api('sendMessage', { chat_id: chat, text: 'Muted for 6 hours. /unmute to resume.' });
    } else if (/^\/unmute/.test(text)) {
      state.muted_until = 0;
      await api('sendMessage', { chat_id: chat, text: 'Alerts back on.' });
    } else if (/^\/help/.test(text)) {
      await api('sendMessage', { chat_id: chat, text: '/status /sources /latest /mute /unmute /help\n\nEvery item arrives as: headline, news time in IST, Sir, source link, brief, Regards.' });
    } else {
      await api('sendMessage', { chat_id: chat, text: 'Commands: /status /sources /latest /mute /unmute /help' });
    }
  }
}

// ---------- main ----------
const state = loadState();
try {
  if (MODE === 'commands') {
    await runCommands(state);
  } else {
    const items = await collect(state);
    console.error(`${items.length} fresh item(s) for ${CFG.label}`);
    const out = [];
    for (const it of items) {
      let link = it.link;
      if (it.gnews) {
        const real = await resolveGnews(it.link, state);
        if (!real) { console.error(`unresolved gnews link, dropped: ${it.headline.slice(0, 60)}`); continue; }
        link = real;
      }
      if (/\/videos?\//i.test(link)) { console.error(`video page skipped: ${it.headline.slice(0, 60)}`); continue; }
      const descIsHeadline = it.desc ? similar(it.desc, it.headline) > 0.55 : true;
      let lede = it.desc && it.desc.length > 120 && !descIsHeadline ? it.desc : await fetchLede(link);
      if (lede && (lede.length < 110 || /^[A-Z][A-Za-z .]{2,20},?\s+\d{1,2}\s+[A-Z][a-z]+/.test(lede) && lede.length < 200)) lede = '';
      const item = { ...it, link, lede };
      const text = formatItem(item, it.also);
      if (MODE === 'dry') { out.push(text); continue; }
      if (state.muted_until > Date.now()) { console.error('muted, not sending'); continue; }
      const cid = chatId(state);
      if (!cid) { console.error('no chat id; tap Start in the bot once'); break; }
      await api('sendMessage', { chat_id: cid, text, disable_web_page_preview: false });
      state.seen[hash(it.headline.toLowerCase())] = Date.now();
      state.sent.push({ ts: Date.now(), headline: it.headline, link, region: REGION });
      console.error(`sent: ${it.headline.slice(0, 70)}`);
      await new Promise(r => setTimeout(r, 1200));
    }
    if (MODE === 'dry') console.log(out.join('\n\n=====\n\n'));
  }
} catch (e) {
  console.error('ERROR', e.message);
  process.exitCode = 1;
} finally {
  saveState(state);
}
