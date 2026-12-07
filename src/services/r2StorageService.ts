export interface R2ListObject {
  key: string;
  size: number;
  etag: string;
  lastModified: number;
}

export async function uploadJsonToR2(key: string, data: unknown): Promise<boolean> {
  const jsonText = JSON.stringify(data);
  const blob = new Blob([jsonText], { type: 'application/json' });

  const presignRes = await fetch('/api/r2-presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'upload',
      key,
      contentType: 'application/json',
      fileSize: blob.size,
    }),
  });

  if (!presignRes.ok) {
    throw new Error(`R2 Presign Fehler (${presignRes.status})`);
  }

  const { uploadUrl } = (await presignRes.json()) as { uploadUrl?: string };
  if (!uploadUrl) throw new Error('Keine signierte R2 Upload-URL erhalten');

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: blob,
  });

  if (!putRes.ok) {
    throw new Error(`R2 Upload fehlgeschlagen (${putRes.status})`);
  }
  return true;
}

export async function downloadJsonFromR2<T = unknown>(key: string): Promise<T | null> {
  try {
    const res = await fetch('/api/r2-presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'download', key }),
    });
    if (!res.ok) return null;
    const { downloadUrl } = (await res.json()) as { downloadUrl?: string };
    if (!downloadUrl) return null;
    const dataRes = await fetch(downloadUrl);
    if (!dataRes.ok) return null;
    return (await dataRes.json()) as T;
  } catch {
    return null;
  }
}

export async function listR2Objects(prefix: string): Promise<R2ListObject[]> {
  try {
    const res = await fetch('/api/r2-presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list', prefix }),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { objects?: R2ListObject[] };
    return Array.isArray(data.objects) ? data.objects : [];
  } catch {
    return [];
  }
}

export async function deleteFromR2(key: string): Promise<boolean> {
  try {
    const res = await fetch('/api/r2-delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
