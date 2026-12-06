import { execFile, spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * @typedef {'Video' | 'Social' | 'Audio' | 'Image'} PlatformCategory
 * @typedef {{ id: string, name: string, category: PlatformCategory, domains: string[], exampleUrl: string }} PlatformDef
 */

/** @type {PlatformDef[]} */
export const PLATFORMS = [
  { id: 'tiktok', name: 'TikTok', category: 'Video', domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'], exampleUrl: 'https://www.tiktok.com/@username/video/7300000000000000000' },
  { id: 'youtube-music', name: 'YouTube Music', category: 'Audio', domains: ['music.youtube.com'], exampleUrl: 'https://music.youtube.com/watch?v=dQw4w9WgXcQ' },
  { id: 'youtube', name: 'YouTube', category: 'Video', domains: ['youtube.com', 'youtu.be', 'm.youtube.com', 'youtube-nocookie.com'], exampleUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
  { id: 'instagram', name: 'Instagram', category: 'Social', domains: ['instagram.com', 'instagr.am'], exampleUrl: 'https://www.instagram.com/reel/C0000000000/' },
  { id: 'x', name: 'X', category: 'Social', domains: ['x.com', 'twitter.com', 'mobile.twitter.com', 'fxtwitter.com', 'vxtwitter.com'], exampleUrl: 'https://x.com/username/status/1700000000000000000' },
  { id: 'facebook', name: 'Facebook', category: 'Social', domains: ['facebook.com', 'fb.watch', 'fb.com', 'm.facebook.com'], exampleUrl: 'https://www.facebook.com/watch/?v=100000000000000' },
  { id: 'spotify', name: 'Spotify', category: 'Audio', domains: ['open.spotify.com', 'spotify.com', 'spotify.link'], exampleUrl: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT' },
  { id: 'soundcloud', name: 'SoundCloud', category: 'Audio', domains: ['soundcloud.com', 'on.soundcloud.com', 'm.soundcloud.com'], exampleUrl: 'https://soundcloud.com/artist/track-name' },
  { id: 'pinterest', name: 'Pinterest', category: 'Image', domains: ['pinterest.com', 'pin.it', 'pinterest.co.uk'], exampleUrl: 'https://www.pinterest.com/pin/100000000000000000/' },
  { id: 'reddit', name: 'Reddit', category: 'Social', domains: ['reddit.com', 'redd.it', 'old.reddit.com', 'v.redd.it'], exampleUrl: 'https://www.reddit.com/r/videos/comments/example/' },
  { id: 'capcut', name: 'CapCut', category: 'Video', domains: ['capcut.com'], exampleUrl: 'https://www.capcut.com/t/Zs0000000/' },
  { id: 'threads', name: 'Threads', category: 'Social', domains: ['threads.net', 'threads.com'], exampleUrl: 'https://www.threads.net/@username/post/C0000000000' },
  { id: 'snackvideo', name: 'SnackVideo', category: 'Video', domains: ['snackvideo.com', 'sck.io'], exampleUrl: 'https://www.snackvideo.com/@username/video/123456789' },
  { id: 'douyin', name: 'Douyin', category: 'Video', domains: ['douyin.com', 'v.douyin.com', 'iesdouyin.com'], exampleUrl: 'https://v.douyin.com/example/' },
  { id: 'bilibili', name: 'Bilibili', category: 'Video', domains: ['bilibili.com', 'b23.tv', 'bilibili.tv'], exampleUrl: 'https://www.bilibili.com/video/BV1xx411c7mD' },
  { id: 'dailymotion', name: 'Dailymotion', category: 'Video', domains: ['dailymotion.com', 'dai.ly'], exampleUrl: 'https://www.dailymotion.com/video/x800000' },
  { id: 'lahelu', name: 'Lahelu', category: 'Social', domains: ['lahelu.com'], exampleUrl: 'https://lahelu.com/post/example' },
  { id: 'bluesky', name: 'Bluesky', category: 'Social', domains: ['bsky.app', 'bsky.social'], exampleUrl: 'https://bsky.app/profile/bsky.app/post/3k000000000' },
  { id: 'twitch', name: 'Twitch', category: 'Video', domains: ['twitch.tv', 'clips.twitch.tv'], exampleUrl: 'https://clips.twitch.tv/ExampleClipSlug' },
  { id: 'snapchat', name: 'Snapchat', category: 'Social', domains: ['snapchat.com', 't.snapchat.com', 'story.snapchat.com'], exampleUrl: 'https://www.snapchat.com/spotlight/example' },
  { id: 'apple-music', name: 'Apple Music', category: 'Audio', domains: ['music.apple.com'], exampleUrl: 'https://music.apple.com/us/album/example/1000000000' },
  { id: 'deviantart', name: 'DeviantArt', category: 'Image', domains: ['deviantart.com', 'fav.me'], exampleUrl: 'https://www.deviantart.com/artist/art/Artwork-100000000' },
  { id: 'pixiv', name: 'Pixiv', category: 'Image', domains: ['pixiv.net'], exampleUrl: 'https://www.pixiv.net/en/artworks/100000000' },
  { id: 'mangadex', name: 'MangaDex', category: 'Image', domains: ['mangadex.org'], exampleUrl: 'https://mangadex.org/chapter/00000000-0000-0000-0000-000000000000' },
  { id: 'imgur', name: 'Imgur', category: 'Image', domains: ['imgur.com', 'i.imgur.com'], exampleUrl: 'https://imgur.com/gallery/example' },
  { id: 'rednote', name: 'RedNote', category: 'Social', domains: ['xiaohongshu.com', 'xhslink.com', 'rednote.com'], exampleUrl: 'https://www.xiaohongshu.com/explore/000000000000000000000000' },
  { id: 'pinedrama', name: 'PineDrama', category: 'Video', domains: ['pinedrama.com'], exampleUrl: 'https://pinedrama.com/watch/example' },
];

const OMDOWN_BASE = process.env.OMDOWN_BASE_URL || 'https://omdown.site';
const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const CURL_BINARIES = [
  process.env.CURL_IMPERSONATE_BIN,
  'curl-impersonate-chrome',
  'curl-impersonate',
  'curl_chrome116',
  'curl_chrome110',
  'curl_ff117',
].filter(Boolean);

/** @type {{ binary: string | null, cookies: string, userAgent: string, expiresAt: number }} */
let sessionCache = {
  binary: null,
  cookies: '',
  userAgent: DEFAULT_USER_AGENT,
  expiresAt: 0,
};

/**
 * Detect which of the 27 supported platforms owns the given URL.
 * @param {string} rawUrl
 * @returns {PlatformDef | null}
 */
export function detectPlatform(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  for (const platform of PLATFORMS) {
    for (const domain of platform.domains) {
      const normalized = domain.toLowerCase().replace(/^www\./, '');
      if (host === normalized || host.endsWith(`.${normalized}`)) {
        return platform;
      }
    }
  }
  return null;
}

async function findCurlImpersonateBinary() {
  for (const bin of CURL_BINARIES) {
    try {
      await execFileAsync('which', [String(bin)], { timeout: 1500 });
      return String(bin);
    } catch {
      // Binary not available on PATH
    }
  }
  return null;
}

/**
 * Bootstrap curl-impersonate binary and upstream session cookies.
 * @param {{ force?: boolean }} [options]
 */
export async function bootstrap(options = {}) {
  const now = Date.now();
  if (!options.force && sessionCache.expiresAt > now) {
    return {
      binary: sessionCache.binary,
      cookies: sessionCache.cookies,
      userAgent: sessionCache.userAgent,
    };
  }

  const binary = await findCurlImpersonateBinary();
  let cookies = process.env.OMDOWN_CF_COOKIE || '';

  if (!cookies) {
    try {
      if (binary) {
        const { stdout } = await execFileAsync(
          binary,
          [
            '-sS',
            '-I',
            '--max-time',
            '8',
            '-A',
            DEFAULT_USER_AGENT,
            OMDOWN_BASE,
          ],
          { timeout: 9000 }
        );
        const setCookies = [];
        for (const line of stdout.split(/\r?\n/)) {
          const match = /^set-cookie:\s*([^;]+)/i.exec(line);
          if (match) setCookies.push(match[1].trim());
        }
        if (setCookies.length > 0) {
          cookies = setCookies.join('; ');
        }
      } else {
        const res = await fetch(OMDOWN_BASE, {
          method: 'HEAD',
          headers: {
            'User-Agent': DEFAULT_USER_AGENT,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: AbortSignal.timeout(6000),
        });
        const getSetCookie = res.headers.getSetCookie?.();
        if (Array.isArray(getSetCookie) && getSetCookie.length > 0) {
          cookies = getSetCookie.map((c) => c.split(';')[0].trim()).join('; ');
        }
      }
    } catch {
      // Upstream bootstrap unavailable in current network environment
    }
  }

  sessionCache = {
    binary,
    cookies,
    userAgent: DEFAULT_USER_AGENT,
    expiresAt: now + 5 * 60 * 1000,
  };

  return {
    binary: sessionCache.binary,
    cookies: sessionCache.cookies,
    userAgent: sessionCache.userAgent,
  };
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

function normalizeResolvedPayload(raw, platformDef, sourceUrl) {
  const payload = raw?.data ?? raw;
  const formats = Array.isArray(payload?.formats)
    ? payload.formats.map((fmt, idx) => ({
        id: String(fmt.id || `fmt-${idx}`),
        type:
          fmt.type === 'audio' || fmt.type === 'image' || fmt.type === 'video'
            ? fmt.type
            : String(fmt.ext || '').toLowerCase().match(/mp3|m4a|ogg|opus|wav|flac|aac/)
              ? 'audio'
              : String(fmt.ext || '').toLowerCase().match(/jpg|jpeg|png|webp|gif/)
                ? 'image'
                : 'video',
        quality: String(fmt.quality || fmt.label || fmt.resolution || 'Standard'),
        ext: String(fmt.ext || fmt.extension || 'mp4').replace(/^\./, '').toUpperCase(),
        size: fmt.size || fmt.fileSize || undefined,
        hasAudio: fmt.hasAudio ?? true,
        noWatermark: Boolean(fmt.noWatermark ?? /no.?watermark/i.test(String(fmt.quality || fmt.label || ''))),
        downloadUrl: String(fmt.downloadUrl || fmt.url || ''),
        filename: fmt.filename || undefined,
      })).filter((f) => Boolean(f.downloadUrl))
    : [];

  const slides = Array.isArray(payload?.slides)
    ? payload.slides.map((slide, idx) => ({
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
      })).filter((s) => Boolean(s.url))
    : [];

  return {
    platform: payload?.platform || platformDef.name,
    platformCategory: platformDef.category,
    title: String(payload?.title || `${platformDef.name} Media`),
    author: payload?.author || payload?.authorName || payload?.creator || undefined,
    authorHandle: payload?.authorHandle || payload?.username || undefined,
    thumbnail: payload?.thumbnail || payload?.cover || slides[0]?.thumbnail || slides[0]?.url || undefined,
    duration: formatDuration(payload?.duration),
    stats: payload?.stats || undefined,
    music: payload?.music || undefined,
    formats,
    slides,
    sourceUrl,
  };
}

async function resolveViaUpstreamOmdown(url, locale, session) {
  const endpoint = `${OMDOWN_BASE}/api/resolve`;
  const body = JSON.stringify({ url, locale });

  if (session.binary) {
    const args = [
      '-sS',
      '--max-time',
      '14',
      '-X',
      'POST',
      '-H',
      'Content-Type: application/json',
      '-H',
      `Accept: application/json`,
      '-H',
      `Origin: ${OMDOWN_BASE}`,
      '-H',
      `Referer: ${OMDOWN_BASE}/`,
      '-A',
      session.userAgent,
    ];
    if (session.cookies) {
      args.push('-H', `Cookie: ${session.cookies}`);
    }
    args.push('-d', body, endpoint);

    const { stdout } = await execFileAsync(session.binary, args, {
      timeout: 16000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return JSON.parse(stdout);
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Origin: OMDOWN_BASE,
    Referer: `${OMDOWN_BASE}/`,
    'User-Agent': session.userAgent,
  };
  if (session.cookies) {
    headers.Cookie = session.cookies;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body,
    signal: AbortSignal.timeout(12000),
  });

  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Upstream resolver returned HTTP ${res.status}`);
    err.status = res.status;
    err.body = text.slice(0, 300);
    throw err;
  }
  return JSON.parse(text);
}

async function resolveViaPublicFallback(url, platformDef) {
  // Real public API/oEmbed fallbacks when omdown.site is blocked or unreachable
  if (platformDef.id === 'reddit') {
    const clean = url.split('?')[0].replace(/\/$/, '');
    const jsonUrl = `${clean}.json`;
    const res = await fetch(jsonUrl, {
      headers: { 'User-Agent': 'OmdownMediaClient/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const json = await res.json();
      const post = json?.[0]?.data?.children?.[0]?.data;
      if (post) {
        const formats = [];
        const slides = [];
        const redditVideo = post.secure_media?.reddit_video || post.media?.reddit_video;
        if (redditVideo?.fallback_url) {
          formats.push({
            id: 'reddit-mp4',
            type: 'video',
            quality: `${redditVideo.height || 720}p`,
            ext: 'MP4',
            hasAudio: false,
            downloadUrl: redditVideo.fallback_url,
          });
        }
        if (post.is_gallery && post.media_metadata) {
          let idx = 1;
          for (const key of Object.keys(post.media_metadata)) {
            const media = post.media_metadata[key];
            const rawSrc = media?.s?.u || media?.s?.gif;
            if (rawSrc) {
              const cleanSrc = rawSrc.replaceAll('&amp;', '&');
              slides.push({
                id: `reddit-slide-${idx}`,
                index: idx++,
                type: media?.e === 'AnimatedImage' ? 'video' : 'image',
                url: cleanSrc,
                ext: media?.e === 'AnimatedImage' ? 'MP4' : 'JPG',
              });
            }
          }
        } else if (post.url_overridden_by_dest && /\.(jpg|jpeg|png|webp|gif)$/i.test(post.url_overridden_by_dest)) {
          formats.push({
            id: 'reddit-img',
            type: 'image',
            quality: 'Original',
            ext: post.url_overridden_by_dest.split('.').pop().toUpperCase(),
            downloadUrl: post.url_overridden_by_dest,
          });
        }
        if (formats.length > 0 || slides.length > 0) {
          return {
            platform: 'Reddit',
            title: post.title || 'Reddit Post',
            author: post.author ? `u/${post.author}` : undefined,
            thumbnail: post.thumbnail?.startsWith('http') ? post.thumbnail : undefined,
            duration: redditVideo?.duration,
            stats: {
              likes: post.score,
              comments: post.num_comments,
            },
            formats,
            slides,
          };
        }
      }
    }
  }

  if (platformDef.id === 'bluesky') {
    const match = /\/profile\/([^/]+)\/post\/([^/?#]+)/.exec(url);
    if (match) {
      const [, handle, rkey] = match;
      const atUri = `at://${handle}/app.bsky.feed.post/${rkey}`;
      const api = `https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(atUri)}&depth=0`;
      const res = await fetch(api, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        const post = data?.thread?.post;
        if (post) {
          const formats = [];
          const slides = [];
          const embed = post.embed;
          if (embed?.images && Array.isArray(embed.images)) {
            embed.images.forEach((img, idx) => {
              if (img.fullsize) {
                slides.push({
                  id: `bsky-img-${idx + 1}`,
                  index: idx + 1,
                  type: 'image',
                  url: img.fullsize,
                  thumbnail: img.thumb || img.fullsize,
                  ext: 'JPG',
                });
              }
            });
          }
          if (embed?.playlist) {
            formats.push({
              id: 'bsky-hls',
              type: 'video',
              quality: 'Stream Playlist',
              ext: 'M3U8',
              downloadUrl: embed.playlist,
            });
          }
          if (formats.length > 0 || slides.length > 0) {
            return {
              platform: 'Bluesky',
              title: post.record?.text?.slice(0, 120) || 'Bluesky Post',
              author: post.author?.displayName || post.author?.handle,
              authorHandle: post.author?.handle ? `@${post.author.handle}` : undefined,
              thumbnail: embed?.thumbnail || slides[0]?.thumbnail,
              stats: {
                likes: post.likeCount,
                comments: post.replyCount,
                shares: post.repostCount,
              },
              formats,
              slides,
            };
          }
        }
      }
    }
  }

  return null;
}

/**
 * Resolve media metadata and downloadable formats for a supported URL.
 * @param {string} url
 * @param {{ locale?: string }} [options]
 */
export async function resolveMedia(url, options = {}) {
  const platformDef = detectPlatform(url);
  if (!platformDef) {
    const err = new Error('Unsupported platform URL.');
    err.status = 400;
    throw err;
  }

  const locale = typeof options.locale === 'string' && options.locale ? options.locale : 'en';
  const session = await bootstrap();

  try {
    const raw = await resolveViaUpstreamOmdown(url, locale, session);
    const normalized = normalizeResolvedPayload(raw, platformDef, url);
    if (normalized.formats.length > 0 || normalized.slides.length > 0) {
      return normalized;
    }
  } catch (upstreamErr) {
    // Try direct public API fallback for supported open platforms before surfacing upstream error
    const fallback = await resolveViaPublicFallback(url, platformDef).catch(() => null);
    if (fallback) {
      return normalizeResolvedPayload(fallback, platformDef, url);
    }

    const err = new Error(
      upstreamErr?.status === 403 || upstreamErr?.status === 503
        ? `Upstream ${platformDef.name} extraction is blocked by Cloudflare protection in this environment. Configure curl-impersonate or OMDOWN_CF_COOKIE on the server.`
        : `Unable to resolve ${platformDef.name} media: ${upstreamErr?.message || 'upstream timeout'}`
    );
    err.status = upstreamErr?.status && upstreamErr.status >= 400 && upstreamErr.status < 600 ? 502 : 504;
    throw err;
  }

  const err = new Error(`No downloadable media streams were returned for this ${platformDef.name} link.`);
  err.status = 404;
  throw err;
}

/**
 * Proxy-stream a media file using curl-impersonate (when installed) or fetch with bootstrapped session.
 * @param {string} targetUrl
 * @param {{ range?: string }} [options]
 */
export async function streamMedia(targetUrl, options = {}) {
  const session = await bootstrap();

  if (session.binary && targetUrl.includes('omdown.site')) {
    const args = [
      '-sS',
      '-L',
      '--max-time',
      '120',
      '-A',
      session.userAgent,
      '-H',
      `Referer: ${OMDOWN_BASE}/`,
    ];
    if (session.cookies) {
      args.push('-H', `Cookie: ${session.cookies}`);
    }
    if (options.range) {
      args.push('-H', `Range: ${options.range}`);
    }
    args.push(targetUrl);

    const child = spawn(session.binary, args, { shell: false });
    return {
      stream: child.stdout,
      status: 200,
      headers: {
        'content-type': 'application/octet-stream',
      },
      cleanup: () => {
        if (!child.killed) child.kill('SIGTERM');
      },
    };
  }

  const headers = {
    'User-Agent': session.userAgent,
    Accept: '*/*',
  };
  if (targetUrl.includes('omdown.site')) {
    headers.Referer = `${OMDOWN_BASE}/`;
    if (session.cookies) headers.Cookie = session.cookies;
  }
  if (options.range) {
    headers.Range = options.range;
  }

  const upstream = await fetch(targetUrl, {
    method: 'GET',
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(45000),
  });

  if (!upstream.ok || !upstream.body) {
    const err = new Error(`Upstream stream returned HTTP ${upstream.status}`);
    err.status = upstream.status === 403 || upstream.status === 503 ? 502 : upstream.status;
    throw err;
  }

  return {
    stream: Readable.fromWeb(/** @type {any} */ (upstream.body)),
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') || 'application/octet-stream',
      'content-length': upstream.headers.get('content-length') || undefined,
      'accept-ranges': upstream.headers.get('accept-ranges') || undefined,
      'content-range': upstream.headers.get('content-range') || undefined,
    },
    cleanup: () => {},
  };
}
