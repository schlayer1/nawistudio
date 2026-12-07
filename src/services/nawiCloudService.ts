import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  deleteDoc,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  db,
  NAWI_SESSIONS_COLLECTION,
  NAWI_SHARED_COLLECTION,
} from './firebase';
import {
  downloadJsonFromR2,
  uploadJsonToR2,
  deleteFromR2,
} from './r2StorageService';
import {
  NawiSessionPayload,
  SharedNawiItem,
  TeacherSessionUser,
} from '../types/figure';

const IDB_NAME = 'hbs-nawistudio-db';
const IDB_STORE = 'keyval';
const LOCAL_SESSIONS_FALLBACK = 'hbs_nawistudio_sessions_v1';
const LOCAL_TEACHER_KEY = 'hbs_nawistudio_teacher_v1';
const NAWI_R2_PREFIX = 'nawistudio';

let dbPromise: Promise<IDBDatabase> | null = null;

function openNawiIdb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB nicht verfügbar'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      req.result.onclose = () => {
        dbPromise = null;
      };
      resolve(req.result);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const idb = await openNawiIdb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`${LOCAL_SESSIONS_FALLBACK}_${key}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const idb = await openNawiIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(`${LOCAL_SESSIONS_FALLBACK}_${key}`, JSON.stringify(value));
    } catch {
      // Speicher voll ignorieren
    }
  }
}

export function sanitizeSlug(input: string): string {
  return (
    (input || 'unbekannt')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'item'
  );
}

export function getTeacherSessionR2Key(authorId: string, sessionId: string): string {
  return `${NAWI_R2_PREFIX}/teachers/${sanitizeSlug(authorId)}/sessions/${sanitizeSlug(sessionId)}.json`;
}

export function getSharedR2Key(code: string): string {
  return `${NAWI_R2_PREFIX}/shared/${sanitizeSlug(code)}.json`;
}

export function loadStoredTeacher(): TeacherSessionUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_TEACHER_KEY);
    return raw ? (JSON.parse(raw) as TeacherSessionUser) : null;
  } catch {
    return null;
  }
}

export function storeTeacher(user: TeacherSessionUser | null): void {
  try {
    if (!user) localStorage.removeItem(LOCAL_TEACHER_KEY);
    else localStorage.setItem(LOCAL_TEACHER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export async function loadLocalSessions(scopeKey = 'guest'): Promise<NawiSessionPayload[]> {
  const list = await idbGet<NawiSessionPayload[]>(`sessions_${scopeKey}`);
  return Array.isArray(list) ? list : [];
}

async function saveLocalSessionList(scopeKey: string, sessions: NawiSessionPayload[]): Promise<void> {
  await idbSet(`sessions_${scopeKey}`, sessions.slice(0, 50));
}

export interface SaveSessionResult {
  session: NawiSessionPayload;
  savedToLocal: boolean;
  savedToR2: boolean;
  savedToFirestore: boolean;
}

export async function saveNawiSession(
  sessionInput: Omit<NawiSessionPayload, 'r2Key'>,
  teacher: TeacherSessionUser | null
): Promise<SaveSessionResult> {
  const scopeKey = teacher?.id || 'guest';
  const r2Key = teacher ? getTeacherSessionR2Key(teacher.id, sessionInput.id) : undefined;
  const session: NawiSessionPayload = { ...sessionInput, r2Key };

  // 1. Immer zuerst lokal sichern (IndexedDB)
  const existing = await loadLocalSessions(scopeKey);
  const nextLocal = [session, ...existing.filter((s) => s.id !== session.id)];
  await saveLocalSessionList(scopeKey, nextLocal);

  let savedToR2 = false;
  let savedToFirestore = false;

  if (teacher && r2Key) {
    // 2. Vollständige Sitzungsdaten in Cloudflare R2 sichern
    try {
      await uploadJsonToR2(r2Key, session);
      savedToR2 = true;
    } catch (err) {
      console.warn('R2 Upload-Fallback (Firestore/Lokal bleibt aktiv):', err);
    }

    // 3. Metadaten + kompakten Fallback in Firebase Firestore speichern
    if (db) {
      try {
        const docId = `${sanitizeSlug(teacher.id)}_${sanitizeSlug(session.id)}`;
        await setDoc(doc(db, NAWI_SESSIONS_COLLECTION, docId), {
          id: session.id,
          title: session.title,
          authorId: teacher.id,
          authorName: teacher.name,
          subjectFilter: session.subjectFilter,
          activeView: session.activeView,
          activeFigureId: session.activeFigureId || '',
          worksheetCount: session.worksheetItems.length,
          r2Key,
          // Falls R2 lokal nicht konfiguriert ist, kompaktes JSON direkt mitablegen (max < 400KB)
          inlineFallbackJson: savedToR2 ? '' : JSON.stringify(session).slice(0, 350000),
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
        });
        savedToFirestore = true;
      } catch (err) {
        console.warn('Firestore Session-Sync Warnung:', err);
      }
    }
  }

  return {
    session,
    savedToLocal: true,
    savedToR2,
    savedToFirestore,
  };
}

export async function listTeacherCloudSessions(teacher: TeacherSessionUser): Promise<NawiSessionPayload[]> {
  const local = await loadLocalSessions(teacher.id);
  const byId = new Map<string, NawiSessionPayload>(local.map((s) => [s.id, s]));

  if (db) {
    try {
      const q = query(
        collection(db, NAWI_SESSIONS_COLLECTION),
        where('authorId', '==', teacher.id),
        limit(40)
      );
      const snap = await getDocs(q);
      for (const docSnap of snap.docs) {
        const meta = docSnap.data() as {
          id: string;
          title: string;
          r2Key?: string;
          inlineFallbackJson?: string;
          updatedAt?: number;
        };
        const existingLocal = byId.get(meta.id);
        if (!existingLocal || (meta.updatedAt || 0) > existingLocal.updatedAt) {
          let loaded: NawiSessionPayload | null = null;
          if (meta.r2Key) {
            loaded = await downloadJsonFromR2<NawiSessionPayload>(meta.r2Key);
          }
          if (!loaded && meta.inlineFallbackJson) {
            try {
              loaded = JSON.parse(meta.inlineFallbackJson) as NawiSessionPayload;
            } catch {
              loaded = null;
            }
          }
          if (loaded) byId.set(meta.id, loaded);
        }
      }
    } catch (err) {
      console.warn('Firestore Sitzungsliste Warnung:', err);
    }
  }

  return Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteNawiSession(
  sessionId: string,
  teacher: TeacherSessionUser | null
): Promise<void> {
  const scopeKey = teacher?.id || 'guest';
  const existing = await loadLocalSessions(scopeKey);
  const target = existing.find((s) => s.id === sessionId);
  await saveLocalSessionList(
    scopeKey,
    existing.filter((s) => s.id !== sessionId)
  );

  if (teacher) {
    const r2Key = target?.r2Key || getTeacherSessionR2Key(teacher.id, sessionId);
    await deleteFromR2(r2Key);
    if (db) {
      try {
        const docId = `${sanitizeSlug(teacher.id)}_${sanitizeSlug(sessionId)}`;
        await deleteDoc(doc(db, NAWI_SESSIONS_COLLECTION, docId));
      } catch {
        // ignore
      }
    }
  }
}

export function generateShareCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function publishSharedNawiItem(
  item: Omit<SharedNawiItem, 'code' | 'createdAt' | 'updatedAt' | 'r2Key'>
): Promise<{ item: SharedNawiItem; syncedCloud: boolean }> {
  const code = generateShareCode();
  const now = Date.now();
  const r2Key = getSharedR2Key(code);

  const fullItem: SharedNawiItem = {
    ...item,
    code,
    r2Key,
    createdAt: now,
    updatedAt: now,
  };

  let uploadedR2 = false;
  try {
    await uploadJsonToR2(r2Key, fullItem);
    uploadedR2 = true;
  } catch {
    uploadedR2 = false;
  }

  let savedFs = false;
  if (db) {
    try {
      await setDoc(doc(db, NAWI_SHARED_COLLECTION, code), {
        code,
        title: fullItem.title,
        kind: fullItem.kind,
        authorId: fullItem.authorId,
        authorName: fullItem.authorName,
        summary: fullItem.summary,
        r2Key,
        inlinePayloadJson: uploadedR2 ? '' : JSON.stringify(fullItem.payload).slice(0, 350000),
        createdAt: now,
        updatedAt: now,
      });
      savedFs = true;
    } catch (err) {
      console.warn('Firestore Freigabe Warnung:', err);
    }
  }

  // Lokal als Backup merken
  await idbSet(`shared_${code}`, fullItem);
  return { item: fullItem, syncedCloud: uploadedR2 || savedFs };
}

export async function fetchSharedByCode(rawCode: string): Promise<SharedNawiItem | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code)) return null;

  if (db) {
    try {
      const snap = await getDoc(doc(db, NAWI_SHARED_COLLECTION, code));
      if (snap.exists()) {
        const data = snap.data() as {
          code: string;
          title: string;
          kind: SharedNawiItem['kind'];
          authorId: string;
          authorName: string;
          summary: string;
          r2Key?: string;
          inlinePayloadJson?: string;
          createdAt: number;
          updatedAt: number;
        };
        if (data.r2Key) {
          const fromR2 = await downloadJsonFromR2<SharedNawiItem>(data.r2Key);
          if (fromR2) return fromR2;
        }
        if (data.inlinePayloadJson) {
          return {
            code: data.code,
            title: data.title,
            kind: data.kind,
            authorId: data.authorId,
            authorName: data.authorName,
            summary: data.summary,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            payload: JSON.parse(data.inlinePayloadJson),
          };
        }
      }
    } catch {
      // Fallback
    }
  }

  return idbGet<SharedNawiItem>(`shared_${code}`);
}

export async function listCommunitySharedItems(): Promise<SharedNawiItem[]> {
  if (!db) return [];
  try {
    const q = query(
      collection(db, NAWI_SHARED_COLLECTION),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as any;
      let payload: Record<string, any> = {};
      if (data.inlinePayloadJson) {
        try {
          payload = JSON.parse(data.inlinePayloadJson);
        } catch {
          payload = {};
        }
      }
      return {
        code: data.code || d.id,
        title: data.title || 'Vorlage',
        kind: data.kind || 'figure',
        authorId: data.authorId || '',
        authorName: data.authorName || 'Kollegium',
        summary: data.summary || '',
        r2Key: data.r2Key,
        createdAt: data.createdAt || 0,
        updatedAt: data.updatedAt || 0,
        payload,
      };
    });
  } catch {
    return [];
  }
}
