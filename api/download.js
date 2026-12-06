import {
  BASE,
  assertSafePublicUrl,
  bootstrap,
  encodeRfc5987,
  httpClient,
  isTrustedDownloadHost,
  sanitizeFilename,
  streamUrl,
} from './_omdown.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const rawUrl = typeof req.query?.url === 'string' ? req.query.url.trim() : '';
  const rawFilename = typeof req.query?.filename === 'string' ? req.query.filename : undefined;

  if (!rawUrl) {
    return res.status(400).json({ error: 'Missing required url parameter.' });
  }

  let targetUrl;
  try {
    const prepared = streamUrl(rawUrl, rawFilename);
    const parsed = await assertSafePublicUrl(prepared);
    if (!isTrustedDownloadHost(parsed.hostname)) {
      return res.status(403).json({ error: 'Untrusted download source host.' });
    }
    targetUrl = parsed.toString();
  } catch (err) {
    return res.status(400).json({
      error: err instanceof Error ? err.message : 'Invalid download URL.',
    });
  }

  const fetchStream = async (auth) => {
    const headers = {
      'user-agent': auth.ua,
      accept: '*/*',
    };
    if (targetUrl.includes('omdown.site')) {
      headers.cookie = auth.cookieStr;
      headers.referer = `${BASE}/`;
      headers.origin = BASE;
    }
    return httpClient.fetch(targetUrl, { method: 'GET', headers });
  };

  try {
    let auth = await bootstrap();
    let upstream = await fetchStream(auth);

    if ((upstream.status === 403 || upstream.status === 503) && targetUrl.includes('omdown.site')) {
      auth = await bootstrap(true);
      upstream = await fetchStream(auth);
    }

    if (!upstream.ok) {
      return res.status(502).json({
        error: `Upstream media stream failed (HTTP ${upstream.status}).`,
      });
    }

    const arrayBuf = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const filename = sanitizeFilename(rawFilename);
    const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_');

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeRfc5987(filename)}`
    );
    res.setHeader(
      'Content-Type',
      upstream.headers.get('content-type') || 'application/octet-stream'
    );
    res.setHeader('Content-Length', String(buffer.byteLength));
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to proxy media download.',
    });
  }
}
