const DB_NAME = "mood-workshop-gallery";
const STORE = "images";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error("Хранилище изображений недоступно в этом браузере."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Закройте другие вкладки мастерской и попробуйте снова."));
    };
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return; }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

async function transaction(mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    let result;
    tx.oncomplete = () => { db.close(); resolve(result); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Не удалось сохранить данные.")); };
    try { action(tx.objectStore(STORE), (value) => { result = value; }); }
    catch (error) { tx.abort(); db.close(); reject(error); }
  });
}

export async function saveImage(item) {
  return transaction("readwrite", (store, done) => {
    const request = store.add(item);
    request.onsuccess = () => done(request.result);
  });
}

export async function listImages(limit = 8) {
  return transaction("readonly", (store, done) => {
    const items = [];
    const request = store.openCursor(null, "prev");
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor && items.length <= limit) {
        items.push(cursor.value);
        cursor.continue();
      } else {
        done({ items: items.slice(0, limit), hasMore: items.length > limit });
      }
    };
  });
}

export async function deleteImage(id) {
  return transaction("readwrite", (store) => { store.delete(id); });
}
