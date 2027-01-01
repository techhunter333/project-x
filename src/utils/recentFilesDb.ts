export interface StoredRecentFile {
  id: string;
  name: string;
  size: number;
  type: string;
  addedAt: number;
  blob: Blob;
}

const DB_NAME = 'projectx_local_db';
const STORE_NAME = 'recent_files';
const DB_VERSION = 1;
const MAX_STORED_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap per cached file

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbLoadRecentFiles(): Promise<StoredRecentFile[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredRecentFile[]) || [];
        items.sort((a, b) => b.addedAt - a.addedAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function idbSaveRecentFile(entry: StoredRecentFile): Promise<void> {
  if (entry.size > MAX_STORED_FILE_BYTES) return;
  try {
    const db = await openDb();
    const existing = await idbLoadRecentFiles();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    // Deduplicate same name+size
    for (const old of existing) {
      if (old.name === entry.name && old.size === entry.size) {
        store.delete(old.id);
      }
    }
    store.put(entry);
    // Keep at most 12 entries
    const kept = existing.filter((o) => !(o.name === entry.name && o.size === entry.size));
    for (const extra of kept.slice(11)) {
      store.delete(extra.id);
    }
  } catch {
    // ignore quota / private mode errors
  }
}

export async function idbClearRecentFiles(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore
  }
}
