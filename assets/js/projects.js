/* ========== المشاريع: كذا تصميم، كل واحد باسمو ==========
   sbm.projects  = القائمة: { current: رقم المشروع المفتوح، list: [{ id, name, updated }] }
   sbm.p.<رقم>   = التصميم نفسو (نفس الشكل اللي كان بـ sbm.workspace.v1)
   أول مرة: التصميم القديم (sbm.workspace.v1) بيصير «تصميمي الأول». */
(function () {
  'use strict';

  const INDEX = 'sbm.projects';
  const OLD = 'sbm.workspace.v1';
  const dataKey = (id) => 'sbm.p.' + id;
  const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const drop = (k) => { try { localStorage.removeItem(k); } catch (e) { /* ولا شي */ } };

  function loadIndex() {
    let idx = null;
    try { idx = JSON.parse(read(INDEX)); } catch (e) { /* أول مرة */ }
    if (!idx || !Array.isArray(idx.list)) {
      idx = { current: null, list: [] };
      const old = read(OLD);
      if (old) {
        const id = newId();
        write(dataKey(id), old);
        idx.list.push({ id, name: 'تصميمي الأول', updated: Date.now() });
        idx.current = id;
      }
    }
    if (!idx.list.length) {
      const id = newId();
      idx.list.push({ id, name: 'تصميم 1', updated: Date.now() });
      idx.current = id;
    }
    if (!idx.list.some((p) => p.id === idx.current)) idx.current = idx.list[0].id;
    write(INDEX, JSON.stringify(idx));
    return idx;
  }

  let idx = loadIndex();
  /* إذا صفحة تانية (تاب تاني) غيّرت القائمة، منقراها من جديد قبل أي تغيير */
  window.addEventListener('storage', (e) => {
    if (e.key === INDEX) {
      try { const fresh = JSON.parse(e.newValue); if (fresh && Array.isArray(fresh.list)) idx.list = fresh.list; } catch (err) { /* ولا شي */ }
    }
  });
  const cur = () => idx.list.find((p) => p.id === idx.current);
  const saveIndex = () => write(INDEX, JSON.stringify(idx));

  function nextName() {
    let n = idx.list.length + 1;
    while (idx.list.some((p) => p.name === `تصميم ${n}`)) n++;
    return `تصميم ${n}`;
  }

  window.SBM.projects = {
    current: () => ({ ...cur() }),
    list: () => idx.list.slice().sort((a, b) => b.updated - a.updated),

    load() {
      try { return JSON.parse(read(dataKey(idx.current))); } catch (e) { return null; }
    },

    /* بيحفظ بمشروع معيّن (id). إذا المشروع انحذف، ما بيعمل شي.
       مهم: الصفحة بتحفظ بالمشروع اللي فتحتو، حتى لو بلّشت تفتح مشروع تاني */
    saveTo(id, data) {
      const p = idx.list.find((x) => x.id === id);
      if (!p) return true;
      const ok = write(dataKey(id), JSON.stringify(data));
      if (ok) {
        p.updated = Date.now();
        saveIndex();
      }
      return ok;
    },

    /* بيعمل مشروع جديد وبيخلّيه هو المفتوح (data اختياري) */
    create(name, data) {
      const id = newId();
      idx.list.push({ id, name: name || nextName(), updated: Date.now() });
      if (data) write(dataKey(id), JSON.stringify(data));
      idx.current = id;
      saveIndex();
      return id;
    },

    open(id) {
      if (!idx.list.some((p) => p.id === id)) return;
      idx.current = id;
      saveIndex();
    },

    rename(id, name) {
      const p = idx.list.find((x) => x.id === id);
      const clean = String(name || '').trim().slice(0, 40);
      if (p && clean) {
        p.name = clean;
        saveIndex();
      }
    },

    duplicate(id) {
      const p = idx.list.find((x) => x.id === id);
      if (!p) return null;
      const nid = newId();
      const raw = read(dataKey(id));
      if (raw) write(dataKey(nid), raw);
      idx.list.push({ id: nid, name: `${p.name} (نسخة)`, updated: Date.now() });
      idx.current = nid;
      saveIndex();
      return nid;
    },

    remove(id) {
      idx.list = idx.list.filter((x) => x.id !== id);
      drop(dataKey(id));
      if (!idx.list.length) idx.list.push({ id: newId(), name: 'تصميم 1', updated: Date.now() });
      if (idx.current === id) idx.current = this.list()[0].id;
      saveIndex();
    },

    /* أرقام كل الصور اللي بيستعملها أي مشروع (حتى ما ننضّف صورة مشروع تاني) */
    allRefs(extra = '') {
      const out = new Set();
      const add = (raw) => (String(raw || '').match(/asset:[a-z0-9]+/g) || []).forEach((r) => out.add(r.slice(6)));
      idx.list.forEach((p) => add(read(dataKey(p.id))));
      add(extra);
      return out;
    },
  };
})();
