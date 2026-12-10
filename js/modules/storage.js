// Hybrid Async Storage: Instant boot via localStorage + heavy assets/history via IndexedDB

const DB_NAME = 'ketikcepat_db';
const DB_VER = 1;
const STORE_KV = 'kv';
const STORE_HISTORY = 'history';

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return resolve(null);
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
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

export async function idbGet(key) {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readonly');
    const req = tx.objectStore(STORE_KV).get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => resolve(null);
  });
}

export async function idbSet(key, val) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    tx.objectStore(STORE_KV).put(val, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function idbDel(key) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    tx.objectStore(STORE_KV).delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function addHistoryEntry(entry) {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).add(entry);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function getHistory(limit = 200) {
  const db = await openDB();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readonly');
    const store = tx.objectStore(STORE_HISTORY);
    const items = [];
    const req = store.openCursor(null, 'prev');
    req.onsuccess = (e) => {
      const cursor = e.target.result;
      if (cursor && items.length < limit) {
        items.push(cursor.value);
        cursor.continue();
      } else {
        resolve(items);
      }
    };
    req.onerror = () => resolve([]);
  });
}

export async function clearHistory() {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    tx.objectStore(STORE_HISTORY).clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

// Fast synchronous prefs in localStorage
const PREFS_KEY = 'kc_prefs_v1';
const PB_KEY = 'kc_pbs_v1';

export const DEFAULT_PREFS = {
  mode: 'time',
  subMode: 30,
  lang: 'id',
  punctuation: false,
  numbers: false,
  hardcore: false,
  themeId: 'obsidian-amber',
  fontType: 'mono',
  fontSize: 27,
  caretStyle: 'line',
  smoothCaret: true,
  soundEnabled: false,
  soundProfile: 'thock',
  soundVolume: 0.6,
  perfMode: 'balanced', // 'balanced' | 'ultra'
  ghostCaret: true,
  showKeyboard: false,
  bgPattern: 'aurora',
  bgBlur: 0,
  bgDim: 0.55,
  cardAlpha: 0.78,
  topicId: 'lirik-tanah-airku',
  topicCat: 'Semua',
  lessonId: 'L01',
  timerDirection: 'countdown', // 'countdown' | 'countup' | 'free'
  customTimeSec: 60,
  customWordsCount: 75,
  targetWpm: 0,
  noBackspace: false,
  customText: 'Mengetik cepat bukan sekadar menekan tombol dengan tergesa, melainkan membangun ritme jari yang presisi, tenang, dan konsisten di setiap kata.'
};

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

export function cacheBootTheme(vars, perf) {
  try {
    localStorage.setItem('kc_boot_theme', JSON.stringify({ vars, perf }));
  } catch {}
}

export function loadPBs() {
  try {
    return JSON.parse(localStorage.getItem(PB_KEY) || '{}');
  } catch {
    return {};
  }
}

export function savePB(modeKey, wpm) {
  try {
    const pbs = loadPBs();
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
