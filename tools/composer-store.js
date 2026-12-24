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

export function saveProject(project, key = "current", overwrite = true) {
  return transaction("readwrite", (store) => overwrite ? store.put(project, key) : store.add(project, key));
}

export function loadProject(key = "current") {
  return transaction("readonly", (store) => store.get(key));
}

export async function listProjects() {
  const keys = await transaction("readonly", (store) => store.getAllKeys());
  return keys.filter((key) => typeof key === "string" && (key === "current" || key.startsWith("project:")));
}

export function deleteProject(key) {
  return transaction("readwrite", (store) => store.delete(key));
}
