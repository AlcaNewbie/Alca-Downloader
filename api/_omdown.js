import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { Impit } from 'impit';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

export const BASE = 'https://www.omdown.site';
const ACTION_ID = '70f0fee9834a4cc82a74032ed2a05ffefcfb6fbddd';
const SESSION_FILE = path.join(os.tmpdir(), 'omdown_session.json');
const SESSION_TTL = 20 * 60 * 1000;
const RSC_TREE =
  '%5B%22%22%2C%7B%22children%22%3A%5B%5B%22locale%22%2C%22en%22%2C%22d%22%2Cnull%5D%2C%7B%22children%22%3A%5B%22__PAGE__%22%2C%7B%7D%2Cnull%2Cnull%2C4096%5D%7D%2Cnull%2Cnull%2C4112%5D%7D%2Cnull%2Cnull%2C4112%5D';

export const httpClient = new Impit({ browser: 'chrome' });

export const PLATFORMS = [
  { name: 'PineDrama', category: 'Video', pattern: /(?:^|\.)(?:shortdrama\.tiktok\.com|pinedrama\.com)$/i },
  { name: 'TikTok', category: 'Video', pattern: /(?:^|\.)tiktok\.com$/i },
  { name: 'Douyin', category: 'Video', pattern: /(?:^|\.)(?:douyin\.com|iesdouyin\.com)$/i },
  { name: 'Kuaishou', category: 'Video', pattern: /(?:^|\.)(?:kuaishou\.com|kwai\.com)$/i },
  { name: 'SnackVideo', category: 'Video', pattern: /(?:^|\.)(?:snackvideo\.com|sck\.io)$/i },
  { name: 'RedNote', category: 'Social', pattern: /(?:^|\.)(?:xiaohongshu\.com|rednote\.com|xhslink\.com)$/i },
  { name: 'YouTube', category: 'Video', pattern: /(?:^|\.)(?:youtu\.be|youtube\.com)$/i },
  { name: 'Instagram', category: 'Social', pattern: /(?:^|\.)(?:instagram\.com|instagr\.am|ig\.me)$/i },
  { name: 'X', category: 'Social', pattern: /(?:^|\.)(?:twitter\.com|x\.com|t\.co)$/i },
  { name: 'Facebook', category: 'Social', pattern: /(?:^|\.)(?:facebook\.com|fb\.watch|fb\.com)$/i },
  { name: 'Threads', category: 'Social', pattern: /(?:^|\.)threads\.(?:net|com)$/i },
  { name: 'Bluesky', category: 'Social', pattern: /(?:^|\.)(?:bsky\.app|bsky\.social)$/i },
  { name: 'Reddit', category: 'Social', pattern: /(?:^|\.)(?:reddit\.com|redd\.it)$/i },
  { name: 'CapCut', category: 'Video', pattern: /(?:^|\.)capcut\.com$/i },
  { name: 'Snapchat', category: 'Social', pattern: /(?:^|\.)snapchat\.com$/i },
  { name: 'Twitch', category: 'Video', pattern: /(?:^|\.)twitch\.tv$/i },
  { name: 'Bilibili', category: 'Video', pattern: /(?:^|\.)(?:bilibili\.com|bilibili\.tv|b23\.tv|bili\.im)$/i },
  { name: 'Dailymotion', category: 'Video', pattern: /(?:^|\.)(?:dailymotion\.com|dai\.ly)$/i },
  { name: 'Lahelu', category: 'Social', pattern: /(?:^|\.)lahelu\.com$/i },
  { name: 'Spotify', category: 'Audio', pattern: /(?:^|\.)(?:spotify\.com|spoti\.fi)$/i },
  { name: 'SoundCloud', category: 'Audio', pattern: /(?:^|\.)soundcloud\.com$/i },
  { name: 'Apple Music', category: 'Audio', pattern: /(?:^|\.)(?:music\.apple\.com|apple\.co)$/i },
  { name: 'Pinterest', category: 'Image', pattern: /(?:^|\.)(?:pinterest\.(?:com|co\.[a-z]{2}|[a-z]{2,3})|pin\.it)$/i },
  { name: 'DeviantArt', category: 'Image', pattern: /(?:^|\.)deviantart\.com$/i },
  { name: 'Pixiv', category: 'Image', pattern: /(?:^|\.)pixiv\.net$/i },
  { name: 'MangaDex', category: 'Image', pattern: /(?:^|\.)mangadex\.org$/i },
  { name: 'Imgur', category: 'Image', pattern: /(?:^|\.)imgur\.com$/i },
];

export const TRUSTED_MEDIA_HOST_SUFFIXES = [
  'omdown.site',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokv.com',
  'byteoversea.com',
  'ibytedtos.com',
  'musical.ly',
  'googlevideo.com',
  'ytimg.com',
  'cdninstagram.com',
  'fbcdn.net',
  'twimg.com',
  'redd.it',
  'redditmedia.com',
  'sndcdn.com',
  'pinimg.com',
  'pximg.net',
  'bsky.app',
  'bsky.network',
  'imgur.com',
  'mangadex.org',
  'mangadex.network',
  'bilivideo.com',
  'hdslb.com',
  'xhscdn.com',
  'scdn.co',
  'mzstatic.com',
  'dmcdn.net',
  'twitch.tv',
  'ttvnw.net',
  'wixmp.com',
  'kwimgs.com',
  'kuaishou.com',
  'capcut.com',
  'snapchat.com',
  'sc-cdn.net',
  'akamaized.net',
  'cloudfront.net',
];

export function detectPlatform(url) {
  try {
    const host = new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url).hostname;
    const hit = PLATFORMS.find((p) => p.pattern.test(host));
    return hit ? hit.name : null;
  } catch {
    return null;
  }
}

export function detectPlatformMeta(url) {
  try {
    const host = new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url).hostname;
    return PLATFORMS.find((p) => p.pattern.test(host)) || null;
  } catch {
    return null;
  }
}

function isPrivateOrReservedIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === '::1' || norm === '::') return true;
    if (norm.startsWith('::ffff:')) return isPrivateOrReservedIp(norm.slice(7));
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
    if (/^fe[89ab]/.test(norm)) return true;
    return false;
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string' || /[\r\n\0]/.test(rawUrl)) {
    throw new Error('Invalid URL format.');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Malformed URL.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS URLs are allowed.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Local or internal hostnames are not permitted.');
  }
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error('Private or loopback IP addresses are not permitted.');
    }
    return parsed;
  }
  const records = await dns.lookup(hostname, { all: true }).catch(() => []);
  if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error('Destination host resolves to an invalid or restricted address.');
  }
  return parsed;
}

export function isTrustedDownloadHost(hostname) {
  const host = hostname.toLowerCase();
  if (
    TRUSTED_MEDIA_HOST_SUFFIXES.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`)
    )
  ) {
    return true;
  }
  return PLATFORMS.some((p) => p.pattern.test(host));
}

async function resolveBrowserExecutable() {
  if (process.env.CHROME_EXECUTABLE_PATH) {
    return process.env.CHROME_EXECUTABLE_PATH;
  }
  try {
    const sparticuzPath = await chromium.executablePath();
    if (sparticuzPath) return sparticuzPath;
  } catch {
    // Fallback to local system chromium if running outside Vercel
  }
  for (const candidate of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

export async function bootstrap(force = false) {
  if (!force) {
    try {
      const cached = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
      if (cached.cookieStr && Date.now() - cached.ts < SESSION_TTL) return cached;
    } catch {
      // Cache miss
    }
  }

  const executablePath = await resolveBrowserExecutable();
  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: { width: 1366, height: 900 },
    executablePath,
    headless: true,
  });

  try {
    const page = await browser.newPage();
    await page.goto(BASE + '/en', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page
      .waitForFunction(() => !document.title.includes('Just a moment'), { timeout: 30000 })
      .catch(() => {});
    await new Promise((r) => setTimeout(r, 2000));

    const cookies = await page.cookies();
    const ua = await page.evaluate(() => navigator.userAgent);
    const data = {
      cookieStr: cookies.map((c) => `${c.name}=${c.value}`).join('; '),
      ua,
      ts: Date.now(),
    };
    fs.writeFileSync(SESSION_FILE, JSON.stringify(data));
    return data;
  } finally {
    await browser.close();
  }
}

function flight(txt) {
  const map = {};
  let i = 0;
  const n = txt.length;
  while (i < n) {
    if (txt[i] === '\n') {
      i++;
      continue;
    }
    const colon = txt.indexOf(':', i);
    if (colon < 0) break;
    const id = txt.slice(i, colon);
    i = colon + 1;
    if (txt[i] === 'T') {
      const comma = txt.indexOf(',', i);
      const byteLen = parseInt(txt.slice(i + 1, comma), 16);
      const buf = Buffer.from(txt.slice(comma + 1), 'utf8');
      const val = buf.subarray(0, byteLen).toString('utf8');
      map[id] = val;
      i = comma + 1 + val.length;
    } else {
      let nl = txt.indexOf('\n', i);
      if (nl < 0) nl = n;
      try {
        map[id] = JSON.parse(txt.slice(i, nl));
      } catch {
        map[id] = txt.slice(i, nl);
      }
      i = nl;
    }
  }
  return map;
}

function deref(v, map, seen = new Set()) {
  if (typeof v === 'string') {
    if (v === '$undefined') return undefined;
    const m = /^\$([0-9a-f]+)$/.exec(v);
    if (m) {
      if (!(m[1] in map) || seen.has(m[1])) return map[m[1]];
      const nextSeen = new Set(seen);
      nextSeen.add(m[1]);
      return deref(map[m[1]], map, nextSeen);
    }
    return v.startsWith('$$') ? v.slice(1) : v;
  }
  if (Array.isArray(v)) return v.map((x) => deref(x, map, seen));
  if (v && typeof v === 'object') {
    for (const k of Object.keys(v)) v[k] = deref(v[k], map, seen);
    return v;
  }
  return v;
}

function parseResult(txt) {
  const map = flight(txt);
  const key = Object.keys(map).find(
    (k) => map[k] && typeof map[k] === 'object' && !Array.isArray(map[k]) && 'success' in map[k]
  );
  return key ? deref(map[key], map) : null;
}

async function callAction(url, platform, locale, auth) {
  const res = await httpClient.fetch(`${BASE}/${locale}`, {
    method: 'POST',
    headers: {
      accept: 'text/x-component',
      'content-type': 'text/plain;charset=UTF-8',
      'next-action': ACTION_ID,
      'next-router-state-tree': RSC_TREE,
      cookie: auth.cookieStr,
      'user-agent': auth.ua,
      origin: BASE,
      referer: `${BASE}/${locale}`,
    },
    body: JSON.stringify([url, platform, locale]),
  });
  return { status: res.status, txt: await res.text() };
}

function formatDuration(value) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) {
    const total = Math.max(0, Math.round(value));
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return undefined;
}

export function normalizeMediaResult(raw, url) {
  const meta = detectPlatformMeta(url);
  const formats = Array.isArray(raw?.formats)
    ? raw.formats
        .map((fmt, idx) => ({
          id: String(fmt.id || `fmt-${idx}`),
          type:
            fmt.type === 'audio' || fmt.type === 'image' || fmt.type === 'video'
              ? fmt.type
              : /mp3|m4a|ogg|opus|wav|flac|aac/i.test(String(fmt.ext || fmt.extension || ''))
                ? 'audio'
                : /jpg|jpeg|png|webp|gif/i.test(String(fmt.ext || fmt.extension || ''))
                  ? 'image'
                  : 'video',
          quality: String(fmt.quality || fmt.label || fmt.resolution || 'Standard'),
          ext: String(fmt.ext || fmt.extension || 'mp4').replace(/^\./, '').toUpperCase(),
          size: fmt.size || fmt.fileSize || undefined,
          hasAudio: fmt.hasAudio ?? true,
          noWatermark: Boolean(
            fmt.noWatermark ?? /no.?watermark/i.test(String(fmt.quality || fmt.label || ''))
          ),
          downloadUrl: String(fmt.downloadUrl || fmt.url || ''),
          filename: fmt.filename || undefined,
        }))
        .filter((f) => Boolean(f.downloadUrl))
    : [];

  const slides = Array.isArray(raw?.slides)
    ? raw.slides
        .map((slide, idx) => ({
          id: String(slide.id || `slide-${idx}`),
          index: Number(slide.index ?? idx + 1),
          type: slide.type === 'video' ? 'video' : 'image',
          url: String(slide.url || slide.downloadUrl || ''),
          thumbnail: slide.thumbnail || slide.preview || undefined,
          ext: String(slide.ext || (slide.type === 'video' ? 'mp4' : 'jpg'))
            .replace(/^\./, '')
            .toUpperCase(),
          dimensions: slide.dimensions || undefined,
          filename: slide.filename || undefined,
        }))
        .filter((s) => Boolean(s.url))
    : [];

  return {
    platform: raw?.platform || meta?.name || 'Media',
    platformCategory: raw?.platformCategory || meta?.category,
    title: String(raw?.title || `${meta?.name || 'Media'} Download`),
    author: raw?.author || raw?.authorName || raw?.creator || undefined,
    authorHandle: raw?.authorHandle || raw?.username || undefined,
    thumbnail: raw?.thumbnail || raw?.cover || slides[0]?.thumbnail || slides[0]?.url || undefined,
    duration: formatDuration(raw?.duration),
    stats: raw?.stats || undefined,
    music: raw?.music || undefined,
    formats,
    slides,
    sourceUrl: url,
  };
}

export async function resolveMedia(url, opts = {}) {
  const locale = opts.locale || 'en';
  const platform = opts.platform || detectPlatform(url);
  if (!platform) throw new Error('Unsupported platform or invalid URL.');

  let auth = await bootstrap();
  let res = await callAction(url, platform, locale, auth);

  if (res.status === 403 || /Just a moment|cf_chl/i.test(res.txt.slice(0, 400))) {
    auth = await bootstrap(true);
    res = await callAction(url, platform, locale, auth);
  }

  const parsed = parseResult(res.txt);
  if (!parsed) throw new Error(`Unrecognized upstream response (HTTP ${res.status})`);
  if (!parsed.success) throw new Error(parsed.error || 'Failed to resolve media.');
  return normalizeMediaResult(parsed.data, url);
}

export function streamUrl(downloadUrl, filename) {
  const abs = /^https?:\/\//i.test(downloadUrl)
    ? downloadUrl
    : new URL(downloadUrl, BASE).toString();
  const u = new URL(abs);
  if (u.hostname.endsWith('omdown.site')) {
    u.searchParams.set('download', '1');
    if (filename) u.searchParams.set('filename', filename);
  }
  return u.toString();
}

export function sanitizeFilename(rawName, fallbackExt = 'bin') {
  const cleaned = String(rawName || `omdown-media.${fallbackExt}`)
    .replace(/[\r\n\0/\\<>:"|?*]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);

  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return `omdown-media.${fallbackExt}`;
  }
  return cleaned;
}

export function encodeRfc5987(value) {
  return encodeURIComponent(value).replace(
    /['()*!]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}
