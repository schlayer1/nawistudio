import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB pro NaWi-Datei
const NAWI_PREFIX = 'nawistudio/';

const ALLOWED_EXTENSIONS = new Set(['json', 'svg', 'png']);
const ALLOWED_EXACT_MIMES = new Set([
  'application/json',
  'image/svg+xml',
  'image/png',
  'application/octet-stream',
]);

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

  if (origin) {
    if (!isOriginAllowed(origin, requestHost)) {
      res.status(403).json({ error: 'Zugriff verweigert: Unzulässige Origin.' });
      return false;
    }
    return true;
  }

  if (referer && isOriginAllowed(referer, requestHost)) {
    return true;
  }

  res.status(403).json({ error: 'Zugriff verweigert: Fehlender Origin-Header.' });
  return false;
}

function isAllowedUploadType(key: string, contentType: string): boolean {
  const ext = key.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext)) return false;
  const normalizedMime = (contentType || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  return ALLOWED_EXACT_MIMES.has(normalizedMime);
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

export default async function handler(req: any, res: any) {
  if (!applyOriginProtection(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Nur POST-Anfragen sind zulässig.' });
  }

  const s3 = getS3Client();
  const bucketName = process.env.R2_BUCKET_NAME;

  if (!s3 || !bucketName) {
    return res.status(500).json({
      error: 'Cloudflare R2 Umgebungsvariablen sind serverseitig nicht konfiguriert.',
    });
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

    const { action = 'upload', key, prefix, contentType = 'application/json', fileSize } = body;

    if (action === 'list') {
      const rawPrefix = typeof prefix === 'string' ? prefix.replace(/\.\./g, '').replace(/^\/+/, '') : '';
      if (!rawPrefix || !rawPrefix.startsWith(NAWI_PREFIX)) {
        return res.status(400).json({ error: 'Ungültiges Prefix für NaWi Studio R2-Listing.' });
      }
      const command = new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: rawPrefix,
        MaxKeys: 500,
      });
      const listed = await s3.send(command);
      const objects = (listed.Contents || [])
        .filter((obj) => obj.Key)
        .map((obj) => ({
          key: obj.Key!,
          size: obj.Size ?? 0,
          etag: obj.ETag ? obj.ETag.replace(/"/g, '') : '',
          lastModified: obj.LastModified ? obj.LastModified.getTime() : 0,
        }));
      return res.status(200).json({ success: true, action: 'list', prefix: rawPrefix, objects });
    }

    if (!key || typeof key !== 'string') {
      return res.status(400).json({ error: 'Dateischlüssel (key) fehlt.' });
    }

    const sanitizedKey = key.replace(/\.\./g, '').replace(/^\/+/, '');
    if (!sanitizedKey.startsWith(NAWI_PREFIX)) {
      return res.status(403).json({ error: 'Zugriff auf diesen R2-Pfad außerhalb von nawistudio/ nicht erlaubt.' });
    }

    if (action === 'upload') {
      if (!isAllowedUploadType(sanitizedKey, contentType)) {
        return res.status(400).json({ error: 'Dateiformat nicht zulässig (erlaubt: json, svg, png).' });
      }
      const parsedSize = typeof fileSize === 'number' ? Math.floor(fileSize) : NaN;
      if (!Number.isFinite(parsedSize) || parsedSize <= 0 || parsedSize > MAX_FILE_SIZE_BYTES) {
        return res.status(413).json({ error: 'Dateigröße fehlt oder überschreitet 15 MB.' });
      }

      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: sanitizedKey,
        ContentType: contentType,
        ContentLength: parsedSize,
      });
      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 });
      return res.status(200).json({ success: true, action: 'upload', key: sanitizedKey, uploadUrl });
    }

    if (action === 'download') {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: sanitizedKey,
      });
      const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
      return res.status(200).json({ success: true, action: 'download', key: sanitizedKey, downloadUrl });
    }

    return res.status(400).json({ error: 'Unbekannte Aktion.' });
  } catch (err: any) {
    console.error('NaWi Studio R2 Presign Fehler:', err);
    return res.status(500).json({ error: 'Fehler beim Erzeugen der signierten R2-URL.' });
  }
}
