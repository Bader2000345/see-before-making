/* ========== الصور (IndexedDB) ==========
   localStorage صغير (5 ميغا) وبيخزّن نص بس. الصور بتروح لـ IndexedDB: أكبر بكتير وبيخزّن الصورة نفسها.
   بالتصميم منحفظ بس «asset:رقم»، والصورة نفسها هون.
   بيستعملو: manual.js (صور «يدوي») و analyze.js (صورة موقعك الأصلية). */
(function () {
  'use strict';

  const store = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      if (!window.indexedDB) { rej(new Error('no indexedDB')); return; }
      const r = indexedDB.open('see-before-making', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('assets');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
    const write = async (fn) => {
      const db = await open();
      return new Promise((res, rej) => {
        const t = db.transaction('assets', 'readwrite');
        fn(t.objectStore('assets'));
        t.oncomplete = () => res();
        t.onerror = () => rej(t.error);
      });
    };
    return {
      set: (k, v) => write((s) => s.put(v, k)),
      del: (k) => write((s) => s.delete(k)),
      all: async () => {
        const db = await open();
        return new Promise((res, rej) => {
          const out = {};
          const t = db.transaction('assets');
          const cur = t.objectStore('assets').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (c) { out[c.key] = c.value; c.continue(); }
          };
          t.oncomplete = () => res(out);
          t.onerror = () => rej(t.error);
        });
      },
    };
  })();

  const blobs = {}; // id → Blob
  const urls = {};  // id → رابط مؤقت (blob:)
  let uid = 0;
  let warned = false;
  const onFail = [];

  const ready = store.all().then((all) => { Object.assign(blobs, all); }).catch(() => {});

  window.SBM.assets = {
    ready,

    /* بتحط صورة وبترجّع «asset:رقم» */
    add(blob) {
      const id = 'a' + Date.now().toString(36) + (uid++).toString(36);
      blobs[id] = blob;
      store.set(id, blob).catch(() => {
        if (warned) return;
        warned = true;
        onFail.forEach((f) => f());
      });
      return 'asset:' + id;
    },

    /* رابط تعرض فيه الصورة. الصور القديمة (data:) بترجع متل ما هي */
    url(src) {
      if (!src) return '';
      if (!src.startsWith('asset:')) return src;
      const id = src.slice(6);
      if (urls[id]) return urls[id];
      if (!blobs[id]) return '';
      urls[id] = URL.createObjectURL(blobs[id]);
      return urls[id];
    },

    blob: (src) => (src && src.startsWith('asset:') ? blobs[src.slice(6)] || null : null),

    /* بيمسح الصور اللي ما حدا بيستعملها. used = Set فيه أرقام الصور المستعملة بكل المشاريع */
    prune(used) {
      Object.keys(blobs).forEach((id) => {
        if (used.has(id)) return;
        delete blobs[id];
        if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; }
        store.del(id).catch(() => {});
      });
    },

    onFail: (f) => onFail.push(f),
  };
})();
