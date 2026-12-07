import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDoc,
  Firestore,
} from 'firebase/firestore';
import { TeacherSessionUser } from '../types/figure';

const envVars = (import.meta.env ?? {}) as Record<string, string | undefined>;

// Offizielles Firebase-Projekt der Heimbürgeschule (App-Portal & Sitzungs-Sync)
// API-Key wird zur Buildzeit über VITE_FIREBASE_API_KEY (Vercel / .env.local) injiziert.
export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: envVars.VITE_FIREBASE_API_KEY || '',
  authDomain: 'terminkalender-7f269.firebaseapp.com',
  projectId: 'terminkalender-7f269',
  storageBucket: 'terminkalender-7f269.firebasestorage.app',
  messagingSenderId: '919163141331',
  appId: '1:919163141331:web:12c659f5c2946e7c7e2826',
};

// Autoritative Kollegiums-/PIN-Quelle: Vertretungsstatistik
export const STATISTIK_FIREBASE_CONFIG = {
  apiKey: envVars.VITE_STATISTIK_FIREBASE_API_KEY || '',
  authDomain: 'statistik-91f25.firebaseapp.com',
  projectId: 'statistik-91f25',
  storageBucket: 'statistik-91f25.firebasestorage.app',
  messagingSenderId: '277742289737',
  appId: '1:277742289737:web:b87043732524cc283d5098',
};

export const PORTAL_COLLECTION = 'hbs_appportal';
export const PORTAL_DATA_DOC = 'portal_data';
export const NAWI_SESSIONS_COLLECTION = 'hbs_nawistudio_sessions';
export const NAWI_SHARED_COLLECTION = 'hbs_nawistudio_shared';
const DEFAULT_SCHOOL_ID = 'HBS';
const DIRECTORY_CACHE_KEY = 'hbs_nawi_teacher_directory_v1';

function createPersistentFirestore(firebaseApp: FirebaseApp): Firestore {
  try {
    return initializeFirestore(firebaseApp, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    return getFirestore(firebaseApp);
  }
}

export let db: Firestore | null = null;
export let statistikDb: Firestore | null = null;

try {
  if (DEFAULT_FIREBASE_CONFIG.apiKey) {
    const app = getApps().length === 0 ? initializeApp(DEFAULT_FIREBASE_CONFIG) : getApp();
    db = createPersistentFirestore(app);
  }
} catch (err) {
  console.warn('Cloud-Initialisierung (lokaler Modus aktiv):', err);
}

try {
  if (STATISTIK_FIREBASE_CONFIG.apiKey) {
    const existingStat = getApps().find((a) => a.name === 'hbs-statistik-source');
    const statApp = existingStat || initializeApp(STATISTIK_FIREBASE_CONFIG, 'hbs-statistik-source');
    statistikDb = createPersistentFirestore(statApp);
  }
} catch (err) {
  console.warn('Statistik-Anbindung Warnung:', err);
}

export type TeacherGender = 'f' | 'm' | 'd' | '';

export interface TeacherDirectoryEntry {
  id: string;
  name: string;
  gender?: TeacherGender;
  role: 'teacher' | 'admin';
  sourceTeacherId?: string;
}

interface RawUserRecord {
  id?: string;
  sourceTeacherId?: string;
  name?: string;
  gender?: string;
  pin?: string;
  role?: string;
  active?: boolean;
}

export function normalizeTeacherGender(val: unknown): TeacherGender {
  if (val === 'f' || val === 'm' || val === 'd') return val;
  return '';
}

export function formatTeacherName(
  teacher?: { name?: string | null; gender?: TeacherGender | string | null } | null
): string {
  const rawName = (teacher?.name || '').trim();
  if (!rawName) return '';
  const lower = rawName.toLowerCase();
  if (
    lower.startsWith('frau ') ||
    lower.startsWith('herr ') ||
    lower.startsWith('fr. ') ||
    lower.startsWith('hr. ') ||
    lower === 'gast' ||
    lower === 'nn' ||
    lower.includes('schulleitung')
  ) {
    return rawName;
  }
  if (teacher?.gender === 'f') return `Frau ${rawName}`;
  if (teacher?.gender === 'm') return `Herr ${rawName}`;
  return rawName;
}

async function fetchPortalUsersRaw(): Promise<RawUserRecord[]> {
  if (!db) return [];
  try {
    const portalSnap = await getDoc(doc(db, PORTAL_COLLECTION, PORTAL_DATA_DOC));
    if (portalSnap.exists()) {
      const data = portalSnap.data();
      if (Array.isArray(data?.users)) {
        return data.users as RawUserRecord[];
      }
    }
  } catch {
    // REST fallback below
  }
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/terminkalender-7f269/databases/(default)/documents/${PORTAL_COLLECTION}/${PORTAL_DATA_DOC}`
    );
    if (!res.ok) return [];
    const docJson = await res.json();
    const values = docJson?.fields?.users?.arrayValue?.values;
    if (!Array.isArray(values)) return [];
    return values.map((v: any) => {
      const f = v?.mapValue?.fields || {};
      return {
        id: f.id?.stringValue ?? '',
        sourceTeacherId: f.sourceTeacherId?.stringValue ?? '',
        name: f.name?.stringValue ?? '',
        gender: f.gender?.stringValue ?? '',
        pin: f.pin?.stringValue ?? '',
        role: f.role?.stringValue ?? 'teacher',
        active: f.active?.booleanValue !== undefined ? Boolean(f.active.booleanValue) : true,
      };
    });
  } catch {
    return [];
  }
}

async function fetchStatistikTeachersRaw(): Promise<RawUserRecord[]> {
  if (statistikDb) {
    try {
      const snap = await getDoc(doc(statistikDb, 'schools', DEFAULT_SCHOOL_ID));
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data?.teachers)) {
          return data.teachers as RawUserRecord[];
        }
      }
    } catch {
      // REST fallback below
    }
  }
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/statistik-91f25/databases/(default)/documents/schools/${DEFAULT_SCHOOL_ID}`
    );
    if (!res.ok) return [];
    const docJson = await res.json();
    const values = docJson?.fields?.teachers?.arrayValue?.values;
    if (!Array.isArray(values)) return [];
    return values.map((v: any) => {
      const f = v?.mapValue?.fields || {};
      return {
        id: f.id?.stringValue ?? '',
        name: f.name?.stringValue ?? '',
        gender: f.gender?.stringValue ?? '',
        pin: f.pin?.stringValue ?? '',
        role: 'teacher',
        active: f.active?.booleanValue !== undefined ? Boolean(f.active.booleanValue) : true,
      };
    });
  } catch {
    return [];
  }
}

function mergeRecords(portalRaw: RawUserRecord[], statRaw: RawUserRecord[]): RawUserRecord[] {
  const byKey = new Map<string, RawUserRecord>();
  for (const u of portalRaw) {
    const name = String(u.name || '').trim();
    if (!name) continue;
    const key = (u.sourceTeacherId || u.id || name).toLowerCase();
    byKey.set(key, {
      ...u,
      id: u.id || `t-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      name,
      gender: normalizeTeacherGender(u.gender),
      role: u.role === 'admin' ? 'admin' : 'teacher',
      active: u.active !== false,
    });
  }
  for (const s of statRaw) {
    const name = String(s.name || '').trim();
    if (!name) continue;
    const matchEntry = Array.from(byKey.values()).find(
      (u) =>
        (s.id && (u.sourceTeacherId === s.id || u.id === s.id)) ||
        u.name?.toLowerCase() === name.toLowerCase()
    );
    if (matchEntry) {
      if (!matchEntry.gender && s.gender) matchEntry.gender = normalizeTeacherGender(s.gender);
      if (s.pin) matchEntry.pin = String(s.pin).trim();
      if (s.active === false) matchEntry.active = false;
    } else {
      byKey.set((s.id || name).toLowerCase(), {
        id: s.id || `t-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        sourceTeacherId: s.id,
        name,
        gender: normalizeTeacherGender(s.gender),
        pin: String(s.pin || '').trim(),
        role: 'teacher',
        active: s.active !== false,
      });
    }
  }
  return Array.from(byKey.values());
}

export function getCachedTeacherDirectory(): TeacherDirectoryEntry[] {
  try {
    const raw = localStorage.getItem(DIRECTORY_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

/**
 * Lädt die aktive Kollegiumsliste ohne PINs für die Namensauswahl im Anmelde-Modal.
 */
export async function loadTeacherDirectory(): Promise<TeacherDirectoryEntry[]> {
  const [portalRaw, statRaw] = await Promise.all([
    fetchPortalUsersRaw(),
    fetchStatistikTeachersRaw(),
  ]);
  const merged = mergeRecords(portalRaw, statRaw);
  const directory: TeacherDirectoryEntry[] = merged
    .filter(
      (u) =>
        u.active !== false &&
        u.role !== 'admin' &&
        !String(u.name || '').toLowerCase().includes('schulleitung') &&
        String(u.name || '').toLowerCase() !== 'nn'
    )
    .map((u) => ({
      id: u.id!,
      name: String(u.name),
      gender: normalizeTeacherGender(u.gender),
      role: u.role === 'admin' ? ('admin' as const) : ('teacher' as const),
      sourceTeacherId: u.sourceTeacherId,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  if (directory.length > 0) {
    try {
      localStorage.setItem(DIRECTORY_CACHE_KEY, JSON.stringify(directory));
    } catch {
      // ignore
    }
    return directory;
  }

  return getCachedTeacherDirectory();
}

/**
 * Prüft ausgewählte Lehrkraft + 4-stellige HBS-PIN direkt gegen die Kollegiumsdatenbank.
 */
export async function verifyTeacherLogin(
  teacherId: string,
  pinInput: string
): Promise<TeacherSessionUser | null> {
  const pin = pinInput.trim();
  const targetId = teacherId.trim();
  if (!pin || !targetId) return null;

  const [portalRaw, statRaw] = await Promise.all([
    fetchPortalUsersRaw(),
    fetchStatistikTeachersRaw(),
  ]);
  const merged = mergeRecords(portalRaw, statRaw);

  const match = merged.find(
    (u) =>
      u.active !== false &&
      (u.id === targetId || u.sourceTeacherId === targetId) &&
      String(u.pin || '').trim() === pin
  );

  if (!match) return null;
  return {
    id: match.id!,
    name: formatTeacherName(match),
    gender: normalizeTeacherGender(match.gender),
    role: match.role === 'admin' ? 'admin' : 'teacher',
  };
}

/**
 * Direkte PIN-Prüfung (Fallback ohne vorherige Namensauswahl).
 */
export async function verifyTeacherPin(pinInput: string): Promise<TeacherSessionUser | null> {
  const pin = pinInput.trim();
  if (!pin) return null;

  const [portalRaw, statRaw] = await Promise.all([
    fetchPortalUsersRaw(),
    fetchStatistikTeachersRaw(),
  ]);
  const merged = mergeRecords(portalRaw, statRaw);

  const match = merged.find(
    (u) => u.active !== false && String(u.pin || '').trim() === pin
  );

  if (!match) return null;
  return {
    id: match.id!,
    name: formatTeacherName(match),
    gender: normalizeTeacherGender(match.gender),
    role: match.role === 'admin' ? 'admin' : 'teacher',
  };
}
