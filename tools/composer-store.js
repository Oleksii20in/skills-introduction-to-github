function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error("Project storage unavailable"));
      return;
    }
    const request = indexedDB.open("op-studio-composer", 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore("projects");
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Project storage blocked"));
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
    const tx = db.transaction("projects", mode);
    let result;
    tx.oncomplete = () => { db.close(); resolve(result); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Project storage failed")); };
    try {
      const request = action(tx.objectStore("projects"));
      request.onsuccess = () => { result = request.result; };
    } catch (error) {
      tx.abort();
      db.close();
      reject(error);
    }
  });
}

export function saveProject(project) {
  return transaction("readwrite", (store) => store.put(project, "current"));
}

export function loadProject() {
  return transaction("readonly", (store) => store.get("current"));
}
