// KetikKilat Async Local Persistence (localStorage fast boot + IndexedDB history/keyStats/wallpapers)
// Backward-compatible with existing `ketikcepat_db` and `kc_prefs_v1` data.

import type { DrillMode, KeyAggregateStat, SessionResult, TimerDirection } from '../engine/core';
import type { BgPatternId, KkTheme } from '../themes/apply';

const DB_NAME = 'ketikcepat_db';
const DB_VER = 1;
const STORE_KV = 'kv';
const STORE_HISTORY = 'history';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) db.createObjectStore(STORE_KV);
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        db.createObjectStore(STORE_HISTORY, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
  return dbPromise;
}

export async function idbGet<T = unknown>(key: string): Promise<T | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readonly');
    const req = tx.objectStore(STORE_KV).get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => resolve(null);
  });
}

export async function idbSet(key: string, val: unknown): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    tx.objectStore(STORE_KV).put(val, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function idbDel(key: string): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    tx.objectStore(STORE_KV).delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function addHistoryRecord(entry: SessionResult): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).add(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function getHistoryRecords(limit = 150): Promise<SessionResult[]> {
  const db = await openDB();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readonly');
    const store = tx.objectStore(STORE_HISTORY);
    const items: SessionResult[] = [];
    const req = store.openCursor(null, 'prev');
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor && items.length < limit) {
        items.push(cursor.value as SessionResult);
        cursor.continue();
      } else {
        resolve(items);
      }
    };
    req.onerror = () => resolve([]);
  });
}

export async function clearHistoryRecords(): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export interface UserPrefs {
  mode: DrillMode;
  subMode: string | number;
  lang: 'id' | 'en';
  punctuation: boolean;
  numbers: boolean;
  hardcore: boolean;
  noBackspace: boolean;
  timerDirection: TimerDirection;
  customTimeSec: number;
  targetWpm: number;
  themeId: string;
  fontFamily: 'mono' | 'sans' | 'serif';
  fontSize: number;
  caretStyle: 'line' | 'block' | 'underline';
  smoothCaret: boolean;
  showKeyboard: boolean;
  soundEnabled: boolean;
  soundProfile: 'thock' | 'tactile' | 'clicky' | 'soft';
  soundVolume: number;
  perfMode: 'balanced' | 'ultra';
  bgPattern: BgPatternId;
  bgDim: number;
  lessonId: string;
  customText: string;
}

export const DEFAULT_USER_PREFS: UserPrefs = {
  mode: 'time',
  subMode: 30,
  lang: 'id',
  punctuation: false,
  numbers: false,
  hardcore: false,
  noBackspace: false,
  timerDirection: 'countdown',
  customTimeSec: 60,
  targetWpm: 0,
  themeId: 'ios-system-dark',
  fontFamily: 'mono',
  fontSize: 25,
  caretStyle: 'line',
  smoothCaret: true,
  showKeyboard: false,
  soundEnabled: false,
  soundProfile: 'thock',
  soundVolume: 0.55,
  perfMode: 'balanced',
  bgPattern: 'none',
  bgDim: 0.62,
  lessonId: 'L01',
  customText:
    'Mengetik cepat bukan sekadar menekan tombol dengan tergesa, melainkan membangun ritme jari yang presisi, tenang, dan konsisten di setiap kalimat.'
};

const PREFS_KEY = 'kc_prefs_v1';
const PB_KEY = 'kc_pbs_v1';
const LESSON_KEY = 'kk_lessons_v1';
const STREAK_KEY = 'kk_gamify_v1';

export function loadUserPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_USER_PREFS };
    return { ...DEFAULT_USER_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_USER_PREFS };
  }
}

export function saveUserPrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

export function loadPersonalBests(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(PB_KEY) || '{}');
  } catch {
    return {};
  }
}

export function savePersonalBest(modeKey: string, wpm: number): boolean {
  try {
    const pbs = loadPersonalBests();
    if (!pbs[modeKey] || wpm > pbs[modeKey]) {
      pbs[modeKey] = wpm;
      localStorage.setItem(PB_KEY, JSON.stringify(pbs));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface LessonProgress {
  bestWpm: number;
  bestAcc: number;
  stars: number;
  runs: number;
}

export function loadLessonProgressMap(): Record<string, LessonProgress> {
  try {
    return JSON.parse(localStorage.getItem(LESSON_KEY) || '{}');
  } catch {
    return {};
  }
}

export function recordLessonProgress(lessonId: string, targetWpm: number, wpm: number, acc: number): LessonProgress {
  const map = loadLessonProgressMap();
  const prev = map[lessonId] || { bestWpm: 0, bestAcc: 0, stars: 0, runs: 0 };
  let stars = 1;
  if (acc >= 94 && wpm >= targetWpm * 0.85) stars = 2;
  if (acc >= 97 && wpm >= targetWpm) stars = 3;
  const next: LessonProgress = {
    bestWpm: Math.max(prev.bestWpm, wpm),
    bestAcc: Math.max(prev.bestAcc, acc),
    stars: Math.max(prev.stars, stars),
    runs: prev.runs + 1
  };
  map[lessonId] = next;
  try {
    localStorage.setItem(LESSON_KEY, JSON.stringify(map));
  } catch {}
  return next;
}

export interface ProgressProfile {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  todayTests: number;
  dailyGoalTests: number;
}

export function loadProgressProfile(todayKey: string): ProgressProfile {
  const def: ProgressProfile = {
    xp: 0,
    streakDays: 0,
    lastActiveDate: '',
    todayTests: 0,
    dailyGoalTests: 5
  };
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return def;
    const p = { ...def, ...JSON.parse(raw) };
    if (p.lastActiveDate && p.lastActiveDate !== todayKey) {
      const diff = Math.round((new Date(todayKey).getTime() - new Date(p.lastActiveDate).getTime()) / 86400000);
      if (diff > 1) p.streakDays = 0;
      p.todayTests = 0;
    }
    return p;
  } catch {
    return def;
  }
}

export function recordProgressSession(todayKey: string, wpm: number, acc: number, elapsedSec: number): ProgressProfile {
  const p = loadProgressProfile(todayKey);
  if (p.lastActiveDate !== todayKey) {
    const diff = p.lastActiveDate
      ? Math.round((new Date(todayKey).getTime() - new Date(p.lastActiveDate).getTime()) / 86400000)
      : 0;
    p.streakDays = diff === 1 ? p.streakDays + 1 : 1;
    p.todayTests = 1;
    p.lastActiveDate = todayKey;
  } else {
    p.todayTests += 1;
  }
  p.xp += Math.max(10, Math.round(wpm * (acc / 100) * 0.8 + Math.min(50, elapsedSec * 0.5)));
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(p));
  } catch {}
  return p;
}

export async function mergeAggregateKeyStats(delta: Record<string, KeyAggregateStat>): Promise<Record<string, KeyAggregateStat>> {
  const existing = (await idbGet<Record<string, KeyAggregateStat>>('key_agg_stats')) || {};
  for (const [k, v] of Object.entries(delta)) {
    const cur = existing[k] || { hits: 0, errors: 0, totalMs: 0 };
    cur.hits += v.hits;
    cur.errors += v.errors;
    cur.totalMs += v.totalMs;
    existing[k] = cur;
  }
  await idbSet('key_agg_stats', existing);
  return existing;
}

export async function loadCustomThemes(): Promise<KkTheme[]> {
  const raw = await idbGet<KkTheme[]>('custom_themes_v2');
  return Array.isArray(raw) ? raw : [];
}

export async function saveCustomThemes(list: KkTheme[]): Promise<void> {
  await idbSet('custom_themes_v2', list);
}
