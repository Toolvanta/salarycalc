import { safeStorage } from "#shared/core";
import type { Doc, Kind } from "./doc";

export type BusinessProfile = {
  fromText: string;
  ntnStrn: string;
  bankDetails: string;
  logoDataUrl: string;
  signatureDataUrl: string;
};

export type SavedRecord = {
  id: string;
  kind: Kind;
  number: string;
  date: string;
  client: string;
  status: string;
  total: number;
  paid: number;
  balance: number;
  updatedAt: string;
  doc: Doc;
};

export type SavedClient = {
  id: string;
  name: string;
  details: string;
};

export type SavedItem = {
  id: string;
  description: string;
  price: string;
  tax: string;
  sku?: string;
  unit?: string;
};

const DB_NAME = "make_bills_v1";
const STORE = "kv";
const PROFILE_KEY = "make-bills:profile";
const HISTORY_KEY = "make-bills:history";
const CLIENTS_KEY = "make-bills:clients";
const ITEMS_KEY = "make-bills:items";

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, val: T): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadProfile(): Promise<BusinessProfile> {
  const fromIdb = await idbGet<BusinessProfile>(PROFILE_KEY);
  if (fromIdb) return fromIdb;
  const raw = safeStorage.get(PROFILE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as BusinessProfile;
    } catch {
      /* fallback */
    }
  }
  return { fromText: "", ntnStrn: "", bankDetails: "", logoDataUrl: "", signatureDataUrl: "" };
}

export async function saveProfile(profile: BusinessProfile): Promise<void> {
  await idbSet(PROFILE_KEY, profile);
  // Keep lightweight copy in localStorage without oversized images
  safeStorage.set(
    PROFILE_KEY,
    JSON.stringify({ ...profile, logoDataUrl: "", signatureDataUrl: "" }),
  );
}

export async function loadHistory(): Promise<SavedRecord[]> {
  const fromIdb = await idbGet<SavedRecord[]>(HISTORY_KEY);
  if (fromIdb) return fromIdb;
  const raw = safeStorage.get(HISTORY_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as SavedRecord[];
    } catch {
      /* fallback */
    }
  }
  return [];
}

export async function saveHistory(records: SavedRecord[]): Promise<void> {
  await idbSet(HISTORY_KEY, records);
  try {
    safeStorage.set(HISTORY_KEY, JSON.stringify(records.slice(0, 80)));
  } catch {
    /* ignore storage quota */
  }
}

export function loadClients(): SavedClient[] {
  const raw = safeStorage.get(CLIENTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SavedClient[];
  } catch {
    return [];
  }
}

export function saveClients(clients: SavedClient[]): void {
  safeStorage.set(CLIENTS_KEY, JSON.stringify(clients.slice(0, 100)));
}

export function loadItems(): SavedItem[] {
  const raw = safeStorage.get(ITEMS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SavedItem[];
  } catch {
    return [];
  }
}

export function saveItems(items: SavedItem[]): void {
  safeStorage.set(ITEMS_KEY, JSON.stringify(items.slice(0, 150)));
}

/** Downscales image data URLs so stored logos/signatures stay well below 300 KB. */
export async function downscaleImageFile(file: File, maxPx = 420, maxBytes = 280_000): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  if (file.size <= maxBytes && (file.type === "image/png" || file.type === "image/jpeg")) {
    return dataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height, 1));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
