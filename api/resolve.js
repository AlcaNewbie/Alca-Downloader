import { assertSafePublicUrl, detectPlatform, resolveMedia } from './_omdown.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = await readJsonBody(req);
  const rawUrl = typeof body?.url === 'string' ? body.url.trim() : '';
  const rawLocale = typeof body?.locale === 'string' ? body.locale.trim() : 'en';
  const locale = /^[a-z]{2}(-[A-Z]{2})?$/.test(rawLocale) ? rawLocale : 'en';

  if (!rawUrl) {
    return res.status(400).json({ error: 'Please provide a media URL to resolve.' });
  }

  let safeUrl;
  try {
    safeUrl = await assertSafePublicUrl(rawUrl);
  } catch (err) {
    return res.status(400).json({
      error: err instanceof Error ? err.message : 'Invalid URL.',
      code: 'INVALID_URL',
    });
  }

  const platform = detectPlatform(safeUrl.toString());
  if (!platform) {
    return res.status(400).json({
      error: `The domain "${safeUrl.hostname}" is not in the 27 supported platforms list.`,
      code: 'UNSUPPORTED_PLATFORM',
    });
  }

  try {
    const data = await resolveMedia(safeUrl.toString(), { locale, platform });
    return res.status(200).json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to resolve media.';
    const status = /unsupported|invalid url/i.test(message) ? 400 : 502;
    return res.status(status).json({ error: message });
  }
}
