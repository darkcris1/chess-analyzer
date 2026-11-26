// Tiny IndexedDB key-value store. Every call fails soft (private mode, blocked storage).
const DB = 'chess-analyzer';
const STORE = 'reviews';

let dbPromise: Promise<IDBDatabase> | undefined;

function open(): Promise<IDBDatabase> {
	return (dbPromise ??= new Promise((resolve, reject) => {
		const req = indexedDB.open(DB, 1);
		req.onupgradeneeded = () => req.result.createObjectStore(STORE);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	}));
}

export async function cacheGet<T>(key: string): Promise<T | undefined> {
	try {
		const db = await open();
		return await new Promise<T | undefined>((resolve, reject) => {
			const req = db.transaction(STORE).objectStore(STORE).get(key);
			req.onsuccess = () => resolve(req.result as T | undefined);
			req.onerror = () => reject(req.error);
		});
	} catch {
		return undefined;
	}
}

export async function cacheSet(key: string, value: unknown): Promise<void> {
	try {
		const db = await open();
		await new Promise<void>((resolve, reject) => {
			const tx = db.transaction(STORE, 'readwrite');
			tx.objectStore(STORE).put(value, key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	} catch {
		// Cache is optional.
	}
}

export function storageGet(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

export function storageSet(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Optional.
	}
}
