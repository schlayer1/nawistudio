import { S3Client, DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';

const NAWI_PREFIX = 'nawistudio/';

function isOriginAllowed(urlStr: string, requestHost: string): boolean {
  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname.toLowerCase();
    const host = parsed.host.toLowerCase();
    if (requestHost && host === requestHost.toLowerCase()) return true;
    if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
    if (hostname.endsWith('.vercel.app') && hostname.includes('nawistudio')) return true;
    const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return extraOrigins.includes(parsed.origin.toLowerCase());
  } catch {
    return false;
  }
}

function applyOriginProtection(req: any, res: any): boolean {
  const rawHost = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
  const requestHost = (Array.isArray(rawHost) ? rawHost[0] : String(rawHost)).split(',')[0].trim();
  const rawOrigin = req.headers?.origin;
  const origin = Array.isArray(rawOrigin) ? rawOrigin[0] : (rawOrigin || '');
  const rawReferer = req.headers?.referer;
  const referer = Array.isArray(rawReferer) ? rawReferer[0] : (rawReferer || '');

  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Vary', 'Origin');

  if (origin && isOriginAllowed(origin, requestHost)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  if (req.method === 'OPTIONS') {
    if (origin && !isOriginAllowed(origin, requestHost)) {
      res.status(403).json({ error: 'CORS: Herkunft nicht erlaubt.' });
      return false;
    }
    res.status(200).end();
    return false;
  }

  if (origin && isOriginAllowed(origin, requestHost)) return true;
  if (referer && isOriginAllowed(referer, requestHost)) return true;

  res.status(403).json({ error: 'Zugriff verweigert.' });
  return false;
}

function getS3Client() {
  const accountId = process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) return null;

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

function sanitizeNawiKey(k: string): string {
  const clean = (k || '').replace(/\.\./g, '').replace(/^\/+/, '');
  return clean.startsWith(NAWI_PREFIX) ? clean : '';
}

export default async function handler(req: any, res: any) {
  if (!applyOriginProtection(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Nur POST-Anfragen sind zulässig.' });
  }

  const s3 = getS3Client();
  const bucketName = process.env.R2_BUCKET_NAME;

  if (!s3 || !bucketName) {
    return res.status(500).json({ error: 'Cloudflare R2 Umgebungsvariablen nicht konfiguriert.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Ungültiger JSON-Body.' });
      }
    }
    body = body || {};

    const { key, keys } = body;

    if (Array.isArray(keys)) {
      const sanitizedKeys = keys
        .filter((k): k is string => typeof k === 'string')
        .map(sanitizeNawiKey)
        .filter(Boolean);

      if (sanitizedKeys.length === 0) {
        return res.status(200).json({ success: true, deletedCount: 0 });
      }

      for (let i = 0; i < sanitizedKeys.length; i += 1000) {
        const chunk = sanitizedKeys.slice(i, i + 1000);
        await s3.send(
          new DeleteObjectsCommand({
            Bucket: bucketName,
            Delete: { Objects: chunk.map((k) => ({ Key: k })), Quiet: true },
          })
        );
      }
      return res.status(200).json({ success: true, deletedCount: sanitizedKeys.length });
    }

    if (!key || typeof key !== 'string') {
      return res.status(400).json({ error: 'Dateischlüssel (key) fehlt.' });
    }

    const sanitized = sanitizeNawiKey(key);
    if (!sanitized) {
      return res.status(403).json({ error: 'Pfad außerhalb von nawistudio/ unzulässig.' });
    }

    await s3.send(new DeleteObjectCommand({ Bucket: bucketName, Key: sanitized }));
    return res.status(200).json({ success: true, key: sanitized });
  } catch (err: any) {
    console.error('NaWi Studio R2 Delete Fehler:', err);
    return res.status(500).json({ error: 'Fehler beim Löschen aus Cloudflare R2.' });
  }
}
