import { useEffect, useState } from 'react';

const DB_NAME = 'nirwana_wedding_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_files';
const IDB_PREFIX = 'idb://';

interface StoredMediaRecord {
  id: string;
  blob: Blob;
  name: string;
  type: string;
  size: number;
  createdAt: number;
}

// In-memory cache of resolved object URLs to avoid flickering or duplicate IndexedDB reads
const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;

function openMediaDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });
  return dbPromise;
}

export function isIdbMediaRef(url?: string | null): boolean {
  return typeof url === 'string' && url.startsWith(IDB_PREFIX);
}

function getMediaIdFromRef(ref: string): string {
  return ref.slice(IDB_PREFIX.length);
}

/**
 * Compress large image files gently so uploads remain crisp and fast while keeping storage lean.
 * Non-image files (or GIF/SVG) are returned untouched.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const tempUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(tempUrl);
      let { width, height } = img;

      // Skip re-encoding if already small enough
      if (width <= maxDimension && height <= maxDimension && file.size < 400 * 1024) {
        resolve(file);
        return;
      }

      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        outputType,
        outputType === 'image/jpeg' ? quality : undefined
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(tempUrl);
      resolve(file);
    };

    img.src = tempUrl;
  });
}

/**
 * Save a Blob/File into IndexedDB and return an `idb://...` reference string.
 */
export async function saveMediaFile(file: File | Blob, customName?: string): Promise<string> {
  const db = await openMediaDB();
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const ref = `${IDB_PREFIX}${id}`;
  const name = customName || (file instanceof File ? file.name : id);
  const record: StoredMediaRecord = {
    id,
    blob: file,
    name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    createdAt: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const objectUrl = URL.createObjectURL(file);
  objectUrlCache.set(ref, objectUrl);
  return ref;
}

/**
 * Compress (for images) and store a File in IndexedDB, returning its `idb://` reference.
 */
export async function uploadImageToStorage(file: File): Promise<string> {
  const processedBlob = await compressImageFile(file);
  return saveMediaFile(processedBlob, file.name);
}

/**
 * Store an audio File in IndexedDB, returning its `idb://` reference.
 */
export async function uploadAudioToStorage(file: File): Promise<string> {
  return saveMediaFile(file, file.name);
}

/**
 * Resolve any URL (`idb://...` or regular URL/path) to a playable/displayable URL string.
 */
export async function resolveMediaUrl(url?: string | null): Promise<string> {
  if (!url) return '';
  if (!isIdbMediaRef(url)) return url;

  const cached = objectUrlCache.get(url);
  if (cached) return cached;

  try {
    const db = await openMediaDB();
    const id = getMediaIdFromRef(url);
    const record = await new Promise<StoredMediaRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as StoredMediaRecord | undefined);
      req.onerror = () => reject(req.error);
    });

    if (!record?.blob) return '';
    const objectUrl = URL.createObjectURL(record.blob);
    objectUrlCache.set(url, objectUrl);
    return objectUrl;
  } catch {
    return '';
  }
}

export async function getMediaMeta(
  ref?: string | null
): Promise<{ name: string; type: string; size: number } | null> {
  if (!ref || !isIdbMediaRef(ref)) return null;
  try {
    const db = await openMediaDB();
    const id = getMediaIdFromRef(ref);
    const record = await new Promise<StoredMediaRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as StoredMediaRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!record) return null;
    return { name: record.name, type: record.type, size: record.size };
  } catch {
    return null;
  }
}

export async function deleteMediaFile(ref?: string | null): Promise<void> {
  if (!ref || !isIdbMediaRef(ref)) return;
  try {
    const db = await openMediaDB();
    const id = getMediaIdFromRef(ref);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const cached = objectUrlCache.get(ref);
    if (cached) {
      URL.revokeObjectURL(cached);
      objectUrlCache.delete(ref);
    }
  } catch {
    // ignore cleanup failure
  }
}

export async function clearAllMediaFiles(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    objectUrlCache.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
    objectUrlCache.clear();
  } catch {
    // ignore
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * React hook that resolves `idb://...` media references into usable object URLs.
 * For regular URLs or local asset paths, returns them synchronously with no delay.
 */
export function useResolvedMediaUrl(src?: string | null, fallbackSrc = ''): string {
  const [resolved, setResolved] = useState<string>(() => {
    if (!src) return fallbackSrc;
    if (!isIdbMediaRef(src)) return src;
    return objectUrlCache.get(src) || '';
  });

  useEffect(() => {
    let active = true;
    if (!src) {
      setResolved(fallbackSrc);
      return;
    }
    if (!isIdbMediaRef(src)) {
      setResolved(src);
      return;
    }

    const cached = objectUrlCache.get(src);
    if (cached) {
      setResolved(cached);
      return;
    }

    resolveMediaUrl(src).then((url) => {
      if (active) setResolved(url || fallbackSrc);
    });

    return () => {
      active = false;
    };
  }, [src, fallbackSrc]);

  return resolved;
}
