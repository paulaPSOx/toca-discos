/* ===== Camada de armazenamento local (IndexedDB) =====
   Guarda os áudios importados e as configurações (playlists, favoritos, histórico, equalizador...). */
const TocaDB = (() => {
    const DB_NAME = 'toca-discos-db', DB_VERSION = 1;
    let db;

    const open = () => new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
            const d = req.result;
            if (!d.objectStoreNames.contains('audio')) d.createObjectStore('audio', { keyPath: 'id' });
            if (!d.objectStoreNames.contains('settings')) d.createObjectStore('settings', { keyPath: 'key' });
        };
        req.onsuccess = () => { db = req.result; resolve(db); };
        req.onerror = () => reject(req.error);
    });

    const getAll = (name) => new Promise((resolve, reject) => {
        const req = db.transaction(name).objectStore(name).getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });

    const write = (name, action) => new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        action(tx.objectStore(name));
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
    });
    const put = (name, value) => write(name, (s) => s.put(value));
    const remove = (name, key) => write(name, (s) => s.delete(key));

    const clearAll = () => new Promise((resolve, reject) => {
        const tx = db.transaction(['audio', 'settings'], 'readwrite');
        tx.objectStore('audio').clear();
        tx.objectStore('settings').clear();
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
    });

    const saveSettings = async (key, value) => {
        try { await put('settings', { key, value }); }
        catch (e) { console.warn('Não foi possível salvar:', e); }
    };
    const loadSettings = async (key, fallback) => {
        try { const all = await getAll('settings'); return all.find((x) => x.key === key)?.value ?? fallback; }
        catch { return fallback; }
    };

    return { open, getAll, put, remove, clearAll, saveSettings, loadSettings };
})();
