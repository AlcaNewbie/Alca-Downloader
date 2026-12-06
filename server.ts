import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { PLATFORMS, detectPlatform, resolveMedia, streamMedia } from './omdown.js';
import type { MediaFormat, MediaSlide } from './src/types/media.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key if no persistent secret is configured; signs resolved download URLs.
const DOWNLOAD_SIGNING_KEY = process.env.DOWNLOAD_SIGNING_SECRET
  ? Buffer.from(process.env.DOWNLOAD_SIGNING_SECRET, 'utf8')
  : crypto.randomBytes(32);

const TRUSTED_MEDIA_HOST_SUFFIXES = [
  'omdown.site',
  'tiktokcdn.com',
  'tiktokv.com',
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
];

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(normalized.slice(7));
    }
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA
    if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
      return true; // link-local fe80::/10
    }
    return false;
  }

  return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  if (!rawUrl || typeof rawUrl !== 'string' || /[\r\n\0]/.test(rawUrl)) {
    throw new Error('Invalid URL format.');
  }

  let parsed: URL;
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

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records.length || records.some((rec) => isPrivateOrReservedIp(rec.address))) {
      throw new Error('Destination resolves to a restricted network address.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('restricted')) {
      throw err;
    }
    // If DNS lookup fails transiently, reject safely rather than connecting blindly
    throw new Error('Unable to verify destination host DNS.');
  }

  return parsed;
}

function isTrustedMediaHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return TRUSTED_MEDIA_HOST_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`)
  );
}

function signDownloadUrl(url: string): string {
  return crypto.createHmac('sha256', DOWNLOAD_SIGNING_KEY).update(url).digest('hex');
}

function verifyDownloadSignature(url: string, sig: string | undefined): boolean {
  if (!sig || typeof sig !== 'string') return false;
  const expected = signDownloadUrl(url);
  if (sig.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

function sanitizeFilename(rawName: string | undefined, fallbackExt = 'bin'): string {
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

function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*!]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/platforms', (_req, res) => {
    res.json({ count: PLATFORMS.length, platforms: PLATFORMS });
  });

  app.post('/api/resolve', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const rawLocale = typeof req.body?.locale === 'string' ? req.body.locale.trim() : 'en';
    const locale = /^[a-z]{2}(-[A-Z]{2})?$/.test(rawLocale) ? rawLocale : 'en';

    if (!rawUrl) {
      res.status(400).json({ error: 'Please enter a media URL to resolve.' });
      return;
    }

    try {
      const parsed = await assertSafePublicUrl(rawUrl);
      const detected = detectPlatform(parsed.toString());
      if (!detected) {
        res.status(400).json({
          error: 'This domain is not in the 27 supported platforms list.',
          code: 'UNSUPPORTED_PLATFORM',
        });
        return;
      }

      const resolved = await resolveMedia(parsed.toString(), { locale });

      // Attach short-lived HMAC signatures to resolved download URLs for verified proxy streaming
      const formatsWithSig = resolved.formats.map((fmt: MediaFormat) => ({
        ...fmt,
        sig: signDownloadUrl(fmt.downloadUrl),
      }));
      const slidesWithSig = resolved.slides.map((slide: MediaSlide) => ({
        ...slide,
        sig: signDownloadUrl(slide.url),
      }));

      res.json({
        ...resolved,
        formats: formatsWithSig,
        slides: slidesWithSig,
      });
    } catch (err) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 400;
      const message = err instanceof Error ? err.message : 'Failed to resolve media.';
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/download', async (req, res) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const requestedName = typeof req.query.filename === 'string' ? req.query.filename : undefined;
    const sig = typeof req.query.sig === 'string' ? req.query.sig : undefined;

    if (!targetUrl) {
      res.status(400).json({ error: 'Missing required url parameter.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = await assertSafePublicUrl(targetUrl);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid download URL.' });
      return;
    }

    const isSigned = verifyDownloadSignature(targetUrl, sig);
    const isTrusted = isTrustedMediaHost(parsed.hostname) || Boolean(detectPlatform(targetUrl));
    if (!isSigned && !isTrusted) {
      res.status(403).json({ error: 'Untrusted download source host.' });
      return;
    }

    const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;

    try {
      const upstream = await streamMedia(parsed.toString(), { range: rangeHeader });
      const filename = sanitizeFilename(requestedName);
      const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_');

      res.status(upstream.status);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeRfc5987(filename)}`
      );
      if (upstream.headers['content-type']) {
        res.setHeader('Content-Type', upstream.headers['content-type']);
      }
      if (upstream.headers['content-length']) {
        res.setHeader('Content-Length', upstream.headers['content-length']);
      }
      if (upstream.headers['accept-ranges']) {
        res.setHeader('Accept-Ranges', upstream.headers['accept-ranges']);
      }
      if (upstream.headers['content-range']) {
        res.setHeader('Content-Range', upstream.headers['content-range']);
      }

      res.on('close', () => {
        upstream.cleanup();
      });

      upstream.stream.on('error', () => {
        upstream.cleanup();
        if (!res.headersSent) {
          res.status(502).json({ error: 'Media stream interrupted by upstream server.' });
        } else {
          res.end();
        }
      });

      upstream.stream.pipe(res);
    } catch (err) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 502;
      res.status(status).json({
        error: err instanceof Error ? err.message : 'Upstream media stream failed.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Omdown server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Omdown server:', err);
  process.exit(1);
});
