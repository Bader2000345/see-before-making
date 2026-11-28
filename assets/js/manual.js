/* ========== يدوي: صفحة فاضية بترسم عليها، أو صورة موقعك بتعدّل عليها ==========
   + ← بتختار عنصر (مربع، دائرة، كتابة، زر، صورة) ← بتسحب عالصفحة لترسمو.
   أو: بتصوّر موقعك وبتحط الصورة (لصق، سحب، أو زر)، وبتعدّل عليها دغري:
   «غطّي» بتشيل شي، «قص» بتحرّك قطعة، والقطّارة بتاخد ألوان الموقع.
   work.js بينادي SBM.createManual(api) ومنرجّعلو شوية دوال يتحكّم فيها. */
(function () {
  'use strict';

  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  /* أنواع العناصر: الاسم، وزر الكيبورد، والأيقونة */
  const KINDS = {
    rect: { name: 'مربع', code: 'KeyR', key: 'R', icon: '<rect x="3" y="5" width="18" height="14" rx="2"/>' },
    ellipse: { name: 'دائرة', code: 'KeyO', key: 'O', icon: '<circle cx="12" cy="12" r="9"/>' },
    text: { name: 'كتابة', code: 'KeyT', key: 'T', icon: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>' },
    button: { name: 'زر', code: 'KeyB', key: 'B', icon: '<rect x="3" y="8" width="18" height="8" rx="4"/>' },
    image: { name: 'صورة', code: 'KeyI', key: 'I', icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>' },
    line: { name: 'خط', code: 'KeyL', key: 'L', icon: '<line x1="4" y1="20" x2="20" y2="4"/>' },
    icon: { name: 'أيقونة', code: 'KeyK', key: 'K', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
    input: { name: 'خانة', code: 'KeyN', key: 'N', icon: '<rect x="2" y="7" width="20" height="10" rx="2"/><line x1="6" y1="10" x2="6" y2="14"/>' },
  };

  /* شرح كل أداة (بيطلع لما توقف عليها) */
  const TIPS = {
    select: 'تحديد (V): اكبس على شي لتختارو، واسحبو لتحرّكو',
    rect: 'مربع (R): اسحب عالصفحة لترسم مربع. Shift = مربع مظبوط',
    ellipse: 'دائرة (O): اسحب لترسم دائرة. Shift = دائرة مظبوطة',
    text: 'كتابة (T): اسحب أو اكبس، وبلّش اكتب',
    button: 'زر (B): اسحب لترسم زر، ودبل كليك لتغيّر كلامو',
    image: 'صورة (I): ارسم مربع، وبعدين اختار صورة من جهازك',
    line: 'خط (L): اسحب لترسم خط فاصل (أفقي أو عمودي)',
    icon: 'أيقونة (K): نجمة، قلب، سلة، هاتف... بتختارها من اللوحة',
    input: 'خانة (N): خانة كتابة متل تبع الفورم (اسم، إيميل...)',
    patch: 'غطّي (E): اسحب فوق شي بصورة موقعك لتشيلو، بيتغطّى بلون اللي حواليه',
    cut: 'قص (X): اسحب حوالين قطعة من صورة موقعك لتحرّكها لمكان تاني',
  };

  /* أيقونات عنصر «أيقونة» */
  const ICONS = {
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    arrowL: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowR: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    play: '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  };

  const IC = {
    select: '<path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>',
    eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
    shot: '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><line x1="16" y1="5" x2="22" y2="5"/><line x1="19" y1="2" x2="19" y2="8"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.83 0L6 21"/>',
    pick: '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    up: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    down: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    top: '<polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>',
    bottom: '<polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
    alLeft: '<line x1="4" y1="3" x2="4" y2="21"/><rect x="8" y="6" width="10" height="4" rx="1"/><rect x="8" y="14" width="6" height="4" rx="1"/>',
    alCenter: '<line x1="12" y1="3" x2="12" y2="21"/><rect x="6" y="6" width="12" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>',
    alRight: '<line x1="20" y1="3" x2="20" y2="21"/><rect x="6" y="6" width="10" height="4" rx="1"/><rect x="10" y="14" width="6" height="4" rx="1"/>',
    alTop: '<line x1="3" y1="4" x2="21" y2="4"/><rect x="6" y="8" width="4" height="10" rx="1"/><rect x="14" y="8" width="4" height="6" rx="1"/>',
    alMiddle: '<line x1="3" y1="12" x2="21" y2="12"/><rect x="6" y="6" width="4" height="12" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>',
    alBottom: '<line x1="3" y1="20" x2="21" y2="20"/><rect x="6" y="6" width="4" height="10" rx="1"/><rect x="14" y="10" width="4" height="6" rx="1"/>',
    taRight: '<line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="12" x2="9" y2="12"/><line x1="21" y1="18" x2="7" y2="18"/>',
    taCenter: '<line x1="21" y1="6" x2="3" y2="6"/><line x1="17" y1="12" x2="7" y2="12"/><line x1="19" y1="18" x2="5" y2="18"/>',
    taLeft: '<line x1="21" y1="6" x2="3" y2="6"/><line x1="15" y1="12" x2="3" y2="12"/><line x1="17" y1="18" x2="3" y2="18"/>',
  };

  /* أدوات ما بتعمل عنصر جديد من نوعها، بتشتغل على صورة موقعك */
  const EXTRA = {
    patch: { name: 'غطّي', code: 'KeyE', key: 'E', icon: IC.eraser },
    cut: { name: 'قص', code: 'KeyX', key: 'X', icon: IC.scissors },
  };
  const toolInfo = (t) => KINDS[t] || EXTRA[t];

  const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const SHADOWS = {
    none: '',
    soft: '0 8px 24px -8px rgba(0, 0, 0, 0.25)',
    strong: '0 22px 48px -12px rgba(0, 0, 0, 0.45)',
  };
  const MIN = 8;          // أصغر عرض أو طول لعنصر
  const SNAP = 6;         // قديش لازم تقرّب (بالبكسل عالشاشة) لحتى يلزق
  const MAX_H = 20000;    // أطول صفحة (صور المواقع الكاملة طويلة)
  const PRESETS = { mobile: 390, tablet: 768, desktop: 1280 };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* خلط لونين hex: t = قديش من التاني (0 لـ 1) */
  function mixHex(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [p(a), p(b)];
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  const hexOf = (rgb) => rgb && '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  window.SBM.createManual = function (api) {
    const $ = (s, r = document) => r.querySelector(s);

    const els = {
      wrap: $('#m-wrap'),
      canvas: $('#m-canvas'),
      stage: $('#m-stage'),
      board: $('#artboard'),
      empty: $('#m-empty'),
      fab: $('#m-fab'),
      menu: $('#m-menu'),
      tools: $('#m-tools'),
      hint: $('#m-hint'),
      insp: $('#m-inspector'),
      layers: $('#m-layers'),
      pageCtl: $('#m-page-ctl'),
      zoomVal: $('#m-zoom-val'),
      undoBtn: $('#m-undo'),
      redoBtn: $('#m-redo'),
    };

    let m = api.get();          // state.manual: { w, h, bg, els: [...] }
    let selected = null;        // id العنصر المختار
    let tool = 'select';
    let zoom = 1;
    let fitMode = true;         // «ملائم»: الصفحة على قد المكان
    let is3d = false;
    let drag = null;            // شو عم نعمل هلّق بالماوس (رسم، تحريك، تكبير، تحديد منطقة)
    let picking = null;         // القطّارة بلا EyeDropper: اسم اللون اللي عم ناخدو
    let started = false;
    let uid = 0;
    const ui = { sel: null, guides: null, marq: null };

    const newId = () => 'e' + Date.now().toString(36) + (uid++).toString(36);
    const byId = (id) => m.els.find((o) => o.id === id);
    const sel = () => byId(selected);
    const node = (id) => els.board.querySelector(`.m-el[data-id="${id}"]`);
    const isText = (o) => o.kind === 'text' || o.kind === 'button' || o.kind === 'input';
    const hasFill = (o) => !['line', 'image'].includes(o.kind) || (o.kind === 'image' && !o.base && !o.piece);
    const group = (o) => (o.base ? 'base' : o.patch ? 'patch' : o.piece ? 'piece' : o.kind);
    const nextN = (g) => 1 + Math.max(0, ...m.els.filter((o) => group(o) === g).map((o) => o.n || 0));

    /* ========== الصور (بـ assets.js) ========== */
    const A = window.SBM.assets;
    const addAsset = (blob) => A.add(blob);
    const urlOf = (src) => A.url(src);
    A.onFail(() => api.toast('المتصفح مانع حفظ الصور. صورك بتضل بس لحد ما تسكّر الصفحة.'));

    /* الصور اللي ما عاد في مشروع بيستعملها بتنمسح (مرة وحدة، أول ما تفتح) */
    const prune = () => A.prune(api.allRefs());

    /* بتقرا صورة من جهازك، بتصغّرها إذا كبيرة، وبتحوّلها WebP.
       fail بينادى إذا ما زبطت (حتى اللي عم يستنّى يكمّل) */
    function readImage(file, maxW, cb, fail = () => {}) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      const bad = () => {
        api.toast('ما قدرت إقرا هالصورة.');
        fail();
      };
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const s = Math.min(1, maxW / w, Math.sqrt(16e6 / (w * h))); // أكبر شي 16 مليون بكسل
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * s));
        c.height = Math.max(1, Math.round(h * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((blob) => (blob ? cb(blob, w, h) : bad()), 'image/webp', 0.88);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        bad();
      };
      img.src = url;
    }

    function pickFile(cb) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', () => { if (input.files[0]) cb(input.files[0]); });
      input.click();
    }

    /* ========== قراية لون من صورة موقعك ==========
       منرسم بكسل واحد من الصورة على canvas صغير (1×1) ومنقرا لونو */
    const samplers = {};
    const px = document.createElement('canvas');
    px.width = 1;
    px.height = 1;
    const pctx = px.getContext('2d', { willReadFrequently: true });

    function sampler(o) {
      const key = o.src;
      if (!key) return null;
      const rec = samplers[key];
      if (rec) return rec.ready ? rec : null;
      const url = urlOf(key);
      if (!url) return null;
      const r = (samplers[key] = { ready: false });
      const img = new Image();
      img.onload = () => Object.assign(r, { ready: true, img, w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => { delete samplers[key]; };
      img.src = url;
      return null;
    }

    /* لون صورة موقعك بنقطة (x, y) بالصفحة */
    function rgbAt(x, y) {
      for (let i = m.els.length - 1; i >= 0; i--) {
        const o = m.els[i];
        if (!o.base || o.hidden || x < o.x || y < o.y || x >= o.x + o.w || y >= o.y + o.h) continue;
        const s = sampler(o);
        if (!s) return null;
        pctx.clearRect(0, 0, 1, 1);
        pctx.drawImage(s.img, Math.floor((x - o.x) * s.w / o.w), Math.floor((y - o.y) * s.h / o.h), 1, 1, 0, 0, 1, 1);
        const d = pctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2]];
      }
      return null;
    }

    /* اللون الأكتر حوالين منطقة: منقرا 52 نقطة برّا حدودها بشوي،
       منجمّع الألوان المتشابهة، ومناخد أكبر مجموعة. هاد غالبًا لون الخلفية */
    function perimeterColor(r) {
      const pts = [];
      const N = 12;
      const off = 2;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        pts.push([r.x + r.w * t, r.y - off], [r.x + r.w * t, r.y + r.h + off], [r.x - off, r.y + r.h * t], [r.x + r.w + off, r.y + r.h * t]);
      }
      const buckets = new Map();
      pts.forEach(([x, y]) => {
        const c = rgbAt(x, y);
        if (!c) return;
        const k = c.map((v) => v >> 4).join(',');
        const b = buckets.get(k) || { n: 0, s: [0, 0, 0] };
        b.n++;
        c.forEach((v, i) => { b.s[i] += v; });
        buckets.set(k, b);
      });
      let best = null;
      buckets.forEach((b) => { if (!best || b.n > best.n) best = b; });
      return best && hexOf(best.s.map((v) => v / best.n));
    }

    /* ========== الرجوع (Ctrl+Z) ==========
       منحفظ نسخة نص من الصفحة بعد كل تغيير. الرجوع = نرجع للنسخة اللي قبل.
       الصور مش جوّا النسخة (بس «asset:رقم»)، فالنسخ بتضل صغيرة */
    let undoStack = [];
    let redoStack = [];
    let lastSnap = '';
    let commitTimer;
    const snap = () => JSON.stringify({ w: m.w, h: m.h, bg: m.bg, els: m.els });

    function commit() {
      clearTimeout(commitTimer);
      commitTimer = null;
      const s = snap();
      if (s === lastSnap) return;
      undoStack.push(lastSnap);
      if (undoStack.length > 80) undoStack.shift();
      redoStack = [];
      lastSnap = s;
      api.save();
      updateUndoBtns();
    }

    function commitSoon() {
      clearTimeout(commitTimer);
      commitTimer = setTimeout(commit, 400);
    }

    function restore(s) {
      const d = JSON.parse(s);
      Object.assign(m, { w: d.w, h: d.h, bg: d.bg, els: d.els });
      if (!byId(selected)) selected = null;
      renderAll();
      api.save();
      updateUndoBtns();
      api.onResize();
    }

    function undo() {
      if (commitTimer) commit();
      if (!undoStack.length) return;
      redoStack.push(lastSnap);
      lastSnap = undoStack.pop();
      restore(lastSnap);
    }

    function redo() {
      if (!redoStack.length) return;
      undoStack.push(lastSnap);
      lastSnap = redoStack.pop();
      restore(lastSnap);
    }

    function updateUndoBtns() {
      els.undoBtn.disabled = !undoStack.length;
      els.redoBtn.disabled = !redoStack.length;
    }

    /* ========== العنصر الجديد: شكلو الأصلي من ألوان «الشكل» ========== */
    function defaults(kind) {
      const p = api.palette();
      const base = { fill: '', stroke: p.ink, strokeW: 0, radius: 0, shadow: 'none', opacity: 100, hidden: false, locked: false };
      if (kind === 'rect') return { ...base, fill: p.brand, radius: 12, w: 200, h: 120 };
      if (kind === 'ellipse') return { ...base, fill: p.brand, w: 120, h: 120 };
      if (kind === 'text') return { ...base, text: 'اكتب هون', font: p.font, size: 28, weight: 700, color: p.ink, align: 'right', w: 280, h: 48 };
      if (kind === 'button') return { ...base, fill: p.btn, radius: 10, text: 'زر', font: p.font, size: 17, weight: 600, color: api.textOn(p.btn, p.bg), align: 'center', w: 140, h: 48 };
      if (kind === 'line') return { ...base, stroke: p.ink, strokeW: 2, strokeStyle: 'solid', vertical: false, w: 240, h: 12 };
      if (kind === 'icon') return { ...base, icon: 'star', color: p.btn, sw: 2, w: 56, h: 56 };
      if (kind === 'input') {
        return { ...base, fill: p.surface, stroke: mixHex(p.ink, p.bg, 0.8), strokeW: 1, radius: 10, text: 'اكتب هون…', font: p.font, size: 16, weight: 400, color: mixHex(p.ink, p.bg, 0.45), align: 'right', w: 280, h: 48 };
      }
      return { ...base, fill: mixHex(p.brand, p.bg, 0.55), radius: 12, src: '', fit: 'cover', w: 240, h: 160 };
    }

    function create(kind, x, y, w, h) {
      const o = { ...defaults(kind), id: newId(), kind, n: nextN(kind), x: Math.round(x), y: Math.round(y), w, h };
      m.els.push(o);
      selected = o.id;
      renderAll();
      return o;
    }

    /* ========== صورة موقعك ==========
       أول صورة بتحدّد عرض الصفحة. اللي بعدها بتنزل تحتها بنفس العرض (لصفحة طويلة) */
    /* بترجّع Promise: بيخلص لما تنحط الصورة، حتى كذا صورة ينحطّو بالترتيب */
    function importShot(file) {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        api.toast('هاد مش صورة. جرّب PNG أو JPG.');
        return Promise.resolve();
      }
      return new Promise((done) => readImage(file, 2400, (blob, iw, ih) => {
        const bases = m.els.filter((o) => o.base);
        let W = m.w;
        if (!bases.length) {
          /* صورة طويلة وضيّقة = جوال (بنعرضها بعرض 390). غير هيك أكبر شي 1440 */
          W = ih / iw > 1.7 && iw <= 1400 ? 390 : Math.min(iw, 1440);
        }
        W = Math.max(200, Math.round(W));
        const H = Math.max(MIN, Math.round(ih * W / iw));
        const y = bases.reduce((mx, o) => Math.max(mx, o.y + o.h), 0);
        const o = {
          ...defaults('image'),
          id: newId(), kind: 'image', base: true, locked: true, n: nextN('base'),
          fill: '', radius: 0, src: addAsset(blob), fit: 'fill', x: 0, y, w: W, h: H,
        };
        m.els.splice(bases.length, 0, o); // تحت كل شي، بس فوق الصور اللي قبلها
        m.w = W;
        m.h = Math.min(MAX_H, bases.length ? Math.max(m.h, y + H) : H);
        selected = null;
        fitMode = true;
        setTool('select');
        renderAll();
        commit();
        api.onResize();
        els.canvas.scrollTo({ top: y * zoom, behavior: 'smooth' });
        api.toast(bases.length
          ? 'انزادت الصورة تحت اللي قبلها.'
          : 'حطّيت صورة موقعك. هلّق عدّل عليها: «غطّي» لتشيل شي، «قص» لتحرّك قطعة، أو اكتب وارسم فوقها.');
        done();
      }, done));
    }

    /* «غطّي»: مربع بلون اللي حوالين المنطقة */
    function addPatch(r) {
      const fill = perimeterColor(r) || m.bg;
      const o = { ...defaults('rect'), id: newId(), kind: 'rect', patch: true, n: nextN('patch'), fill, radius: 0, ...r };
      m.els.push(o);
      selected = o.id;
      renderAll();
      commit();
    }

    /* «قص»: منقص المنطقة من صورة موقعك لصورة جديدة، ومنغطّي محلها */
    function cutPiece(r) {
      const bases = m.els.filter((o) => o.base && !o.hidden && o.x < r.x + r.w && o.x + o.w > r.x && o.y < r.y + r.h && o.y + o.h > r.y);
      if (!bases.length) {
        api.toast('اسحب فوق صورة موقعك لتقص منها.');
        return;
      }
      const ss = bases.map(sampler);
      if (ss.some((s) => !s)) {
        api.toast('لحظة، الصورة لسا عم تحمّل. جرّب كمان مرة.');
        return;
      }
      const k = ss[0].w / bases[0].w; // كم بكسل بالصورة لكل بكسل بالصفحة
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(r.w * k));
      c.height = Math.max(1, Math.round(r.h * k));
      const ctx = c.getContext('2d');
      bases.forEach((b, i) => {
        const s = ss[i];
        const x1 = Math.max(r.x, b.x);
        const y1 = Math.max(r.y, b.y);
        const x2 = Math.min(r.x + r.w, b.x + b.w);
        const y2 = Math.min(r.y + r.h, b.y + b.h);
        if (x2 <= x1 || y2 <= y1) return;
        const fx = s.w / b.w;
        const fy = s.h / b.h;
        ctx.drawImage(s.img, (x1 - b.x) * fx, (y1 - b.y) * fy, (x2 - x1) * fx, (y2 - y1) * fy, (x1 - r.x) * k, (y1 - r.y) * k, (x2 - x1) * k, (y2 - y1) * k);
      });
      const fill = perimeterColor(r) || m.bg;
      c.toBlob((blob) => {
        if (!blob) return;
        const patch = { ...defaults('rect'), id: newId(), kind: 'rect', patch: true, n: nextN('patch'), fill, radius: 0, ...r };
        const piece = { ...defaults('image'), id: newId(), kind: 'image', piece: true, n: nextN('piece'), fill: '', radius: 0, src: addAsset(blob), fit: 'fill', ...r };
        m.els.push(patch, piece);
        selected = piece.id;
        setTool('select');
        renderAll();
        commit();
        api.toast('قصّيتها. هلّق اسحبها لوين ما بدك، ومحلها انغطّى.');
      }, 'image/webp', 0.92);
    }

    /* ========== الرسم ========== */
    function styleOf(o, i) {
      const line = o.kind === 'line';
      const s = [
        `left:${o.x}px`, `top:${o.y}px`, `width:${o.w}px`, `height:${o.h}px`, `--z:${i}`,
        `background-color:${(!line && o.fill) || 'transparent'}`,
        `border-radius:${o.kind === 'ellipse' ? '50%' : (o.radius || 0) + 'px'}`,
        `opacity:${o.opacity / 100}`,
      ];
      /* تدرّج: لونين وزاوية (للعناصر اللي إلها تعبئة، مش الصور) */
      if (o.fill && o.fill2 && hasFill(o) && o.kind !== 'image') s.push(`background-image:linear-gradient(${o.angle || 135}deg, ${o.fill}, ${o.fill2})`);
      if (o.strokeW && !line) s.push(`border:${o.strokeW}px ${o.strokeStyle || 'solid'} ${o.stroke}`);
      if (SHADOWS[o.shadow]) s.push(`box-shadow:${SHADOWS[o.shadow]}`);
      /* علامات ' مش " لأنو هالنص بينحط جوّا style="..." وعلامة " كانت تقطعو */
      if (isText(o)) {
        s.push(`font-family:'${o.font}', 'Segoe UI', Tahoma, sans-serif`, `font-size:${o.size}px`, `font-weight:${o.weight}`, `color:${o.color}`, `text-align:${o.align}`, `line-height:${o.lh || 1.4}`);
        if (o.kind === 'button') s.push('padding:0 12px');
        if (o.kind === 'input') s.push('padding:0 14px');
      }
      if (o.kind === 'image') {
        const u = urlOf(o.src);
        if (u) s.push(`background-image:url('${u}')`, `background-size:${o.fit === 'fill' ? '100% 100%' : o.fit}`, 'background-position:center', 'background-repeat:no-repeat');
      }
      return s.join(';');
    }

    function innerOf(o) {
      if (isText(o)) return `<div class="m-text" dir="auto">${esc(o.text)}</div>`;
      if (o.kind === 'line') {
        return `<i class="m-line-in${o.vertical ? ' is-v' : ''}" style="border-${o.vertical ? 'left' : 'top'}:${Math.max(1, o.strokeW)}px ${o.strokeStyle || 'solid'} ${o.stroke}"></i>`;
      }
      if (o.kind === 'icon') {
        return `<svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:${o.color};stroke-width:${o.sw}">${ICONS[o.icon] || ICONS.star}</svg>`;
      }
      if (o.kind === 'image' && !o.src) return `<span class="m-ph">${ic(KINDS.image.icon)}</span>`;
      return '';
    }

    function renderAll() {
      m = api.get();
      els.board.style.width = m.w + 'px';
      els.board.style.height = m.h + 'px';
      els.board.style.backgroundColor = m.bg;
      els.board.innerHTML = m.els.map((o, i) => {
        if (isText(o)) api.loadFont(o.font);
        if (o.base) sampler(o); // منجهّز قراية الألوان من هلّق
        const cls = ['m-el', `m-${o.kind}`];
        if (o.hidden) cls.push('is-hidden');
        if (o.locked) cls.push('is-locked');
        return `<div class="${cls.join(' ')}" data-id="${o.id}" style="${styleOf(o, i)}">${innerOf(o)}</div>`;
      }).join('') + '<div class="m-ui"><div class="m-ui-sel"></div><div class="m-ui-guides"></div><div class="m-ui-marq"></div></div>';
      ui.sel = $('.m-ui-sel', els.board);
      ui.guides = $('.m-ui-guides', els.board);
      ui.marq = $('.m-ui-marq', els.board);
      els.empty.hidden = m.els.length > 0;
      updateStage();
      renderSelection();
      renderInspector();
      renderLayers();
      renderPageCtl();
    }

    /* تحديث عنصر واحد بس (أسرع، وقت السحب) */
    function updateEl(o) {
      const n = node(o.id);
      if (!n) return;
      n.style.cssText = styleOf(o, m.els.indexOf(o));
      if (!n.classList.contains('is-editing')) n.innerHTML = innerOf(o);
    }

    function renderSelection() {
      const o = sel();
      if (!o || o.hidden) {
        ui.sel.innerHTML = '';
        return;
      }
      /* المقفول: إطار بس، بلا مقابض */
      ui.sel.innerHTML = `<div class="m-sel${o.locked ? ' is-locked' : ''}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px">
        ${o.locked ? '' : HANDLES.map((h) => `<span class="m-h" data-h="${h}"></span>`).join('')}
        <span class="m-size">${o.locked ? 'مقفولة' : `${Math.round(o.w)} × ${Math.round(o.h)}`}</span>
      </div>`;
    }

    function showGuides(gx, gy) {
      ui.guides.innerHTML = (gx != null ? `<i class="m-guide v" style="left:${gx}px"></i>` : '') +
        (gy != null ? `<i class="m-guide h" style="top:${gy}px"></i>` : '');
    }

    /* ========== التكبير ========== */
    function fitZoom() {
      const room = els.canvas.clientWidth - 64;
      return Math.min(1, Math.max(0.05, room / m.w));
    }

    function updateStage() {
      if (fitMode) zoom = fitZoom();
      els.stage.style.width = m.w * zoom + 'px';
      els.stage.style.height = m.h * zoom + 'px';
      els.board.style.setProperty('--zoom', zoom);
      els.zoomVal.textContent = Math.round(zoom * 100) + '%';
    }

    function setZoom(z) {
      fitMode = false;
      zoom = Math.min(4, Math.max(0.05, Math.round(z * 100) / 100));
      updateStage();
    }

    /* مكان الماوس جوّا الصفحة، بالبكسل الحقيقي (بدون التكبير) */
    function pt(e) {
      const r = els.board.getBoundingClientRect();
      return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom };
    }

    /* ========== اللزق (snap) ==========
       الخطوط اللي ممكن يلزق عليها: أطراف الصفحة ونصها، وأطراف ونص كل عنصر تاني.
       صور موقعك ما منلزق عليها (كبيرة وبتغطّي كل الصفحة) */
    function snapLines(exceptId) {
      const xs = [0, m.w / 2, m.w];
      const ys = [0, m.h / 2, m.h];
      m.els.forEach((o) => {
        if (o.id === exceptId || o.hidden || o.base) return;
        xs.push(o.x, o.x + o.w / 2, o.x + o.w);
        ys.push(o.y, o.y + o.h / 2, o.y + o.h);
      });
      return { xs, ys };
    }

    /* أقرب خط لأي وحدة من النقاط (edges)، إذا قريب كفاية */
    function nearest(edges, lines) {
      const th = SNAP / zoom;
      let best = null;
      edges.forEach((v) => lines.forEach((L) => {
        const d = L - v;
        if (Math.abs(d) <= th && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, L };
      }));
      return best;
    }

    /* ========== الماوس: رسم، تحريك، تكبير، تحديد منطقة ========== */
    function onDown(e) {
      if (e.button !== 0 || is3d) return;
      closeMenu();
      const editing = els.board.querySelector('.m-el.is-editing');
      if (editing && editing.contains(e.target)) return; // عم تكتب: خلّي الماوس يحط المؤشر
      if (editing) finishEdit();

      const p = pt(e);

      /* القطّارة بلا EyeDropper: الكبسة بتاخد اللون */
      if (picking) {
        const c = hexOf(rgbAt(p.x, p.y));
        const o = sel();
        if (c && o) setProp(o, picking, c);
        else api.toast('هون ما في صورة موقعك لناخد منها لون.');
        picking = null;
        els.wrap.classList.remove('is-picking');
        return;
      }

      const handle = e.target.closest('.m-h');
      const hit = e.target.closest('.m-el');

      if (tool === 'patch' || tool === 'cut') {
        if (tool === 'cut' && !m.els.some((o) => o.base && !o.hidden)) {
          api.toast('«قص» بيشتغل على صورة موقعك. حط صورة أول.');
          setTool('select');
          return;
        }
        drag = { type: 'marquee', x0: p.x, y0: p.y, r: { x: p.x, y: p.y, w: 0, h: 0 }, color: tool === 'patch' ? hexOf(rgbAt(p.x, p.y)) : null };
      } else if (tool !== 'select') {
        const o = create(tool, p.x, p.y, 0, 0);
        drag = { type: 'draw', id: o.id, x0: p.x, y0: p.y };
      } else if (handle && sel()) {
        drag = { type: 'resize', id: selected, h: handle.dataset.h, o0: { ...sel() }, p0: p };
      } else if (hit) {
        select(hit.dataset.id);
        drag = { type: 'move', id: selected, o0: { ...sel() }, p0: p, moved: false };
      } else {
        select(null);
        return;
      }
      /* الماوس بيضل «ماسك» العنصر حتى لو طلع برّا الصفحة وإنت عم تسحب */
      try { els.board.setPointerCapture(e.pointerId); } catch (err) { /* بعض المتصفحات ما بتقبل */ }
      e.preventDefault();
    }

    function onMove(e) {
      if (!drag) return;
      const p = pt(e);

      if (drag.type === 'marquee') {
        const r = {
          x: Math.round(Math.min(drag.x0, p.x)),
          y: Math.round(Math.min(drag.y0, p.y)),
          w: Math.round(Math.abs(p.x - drag.x0)),
          h: Math.round(Math.abs(p.y - drag.y0)),
        };
        drag.r = r;
        ui.marq.innerHTML = `<div class="m-marquee${tool === 'cut' ? ' is-cut' : ''}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px${drag.color ? `;background-color:${drag.color}` : ''}"></div>`;
        return;
      }

      const o = byId(drag.id);
      if (!o) return;
      const lines = e.altKey ? { xs: [], ys: [] } : snapLines(o.id);
      let gx = null;
      let gy = null;

      if (drag.type === 'move') {
        let dx = p.x - drag.p0.x;
        let dy = p.y - drag.p0.y;
        if (!drag.moved && Math.hypot(dx, dy) < 3 / zoom) return;
        drag.moved = true;
        if (e.shiftKey) {
          if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; // Shift = بخط مستقيم
        }
        let x = drag.o0.x + dx;
        let y = drag.o0.y + dy;
        const bx = nearest([x, x + o.w / 2, x + o.w], lines.xs);
        const by = nearest([y, y + o.h / 2, y + o.h], lines.ys);
        if (bx) { x += bx.d; gx = bx.L; }
        if (by) { y += by.d; gy = by.L; }
        o.x = Math.round(x);
        o.y = Math.round(y);
      } else if (drag.type === 'resize') {
        const { o0, h } = drag;
        let x1 = o0.x;
        let y1 = o0.y;
        let x2 = o0.x + o0.w;
        let y2 = o0.y + o0.h;
        if (h.includes('w')) x1 += p.x - drag.p0.x;
        if (h.includes('e')) x2 += p.x - drag.p0.x;
        if (h.includes('n')) y1 += p.y - drag.p0.y;
        if (h.includes('s')) y2 += p.y - drag.p0.y;
        const sx = nearest([h.includes('w') ? x1 : x2], h.includes('w') || h.includes('e') ? lines.xs : []);
        const sy = nearest([h.includes('n') ? y1 : y2], h.includes('n') || h.includes('s') ? lines.ys : []);
        if (sx) { if (h.includes('w')) x1 = sx.L; else x2 = sx.L; gx = sx.L; }
        if (sy) { if (h.includes('n')) y1 = sy.L; else y2 = sy.L; gy = sy.L; }
        if (e.shiftKey && h.length === 2) {
          /* Shift بالزوايا = نفس النسبة */
          const ratio = o0.w / o0.h;
          let w = x2 - x1;
          let hh = y2 - y1;
          if (Math.abs(w) / ratio > Math.abs(hh)) hh = Math.sign(hh || 1) * Math.abs(w) / ratio;
          else w = Math.sign(w || 1) * Math.abs(hh) * ratio;
          if (h.includes('w')) x1 = x2 - w; else x2 = x1 + w;
          if (h.includes('n')) y1 = y2 - hh; else y2 = y1 + hh;
          gx = gy = null;
        }
        o.x = Math.round(Math.min(x1, x2));
        o.y = Math.round(Math.min(y1, y2));
        o.w = Math.round(Math.max(MIN, Math.abs(x2 - x1)));
        o.h = Math.round(Math.max(MIN, Math.abs(y2 - y1)));
      } else if (drag.type === 'draw') {
        let x2 = p.x;
        let y2 = p.y;
        const sx = nearest([x2], lines.xs);
        const sy = nearest([y2], lines.ys);
        if (sx) { x2 = sx.L; gx = sx.L; }
        if (sy) { y2 = sy.L; gy = sy.L; }
        if (e.shiftKey) {
          /* Shift = مربع أو دائرة مظبوطة */
          const d = Math.max(Math.abs(x2 - drag.x0), Math.abs(y2 - drag.y0));
          x2 = drag.x0 + Math.sign(x2 - drag.x0 || 1) * d;
          y2 = drag.y0 + Math.sign(y2 - drag.y0 || 1) * d;
          gx = gy = null;
        }
        o.x = Math.round(Math.min(drag.x0, x2));
        o.y = Math.round(Math.min(drag.y0, y2));
        o.w = Math.round(Math.abs(x2 - drag.x0));
        o.h = Math.round(Math.abs(y2 - drag.y0));
        /* الخط: أفقي أو عمودي حسب وين سحبت أكتر، والمربع حواليه 12 حتى تقدر تكبسو */
        if (o.kind === 'line') {
          o.vertical = Math.abs(y2 - drag.y0) > Math.abs(x2 - drag.x0);
          if (o.vertical) { o.x = Math.round(drag.x0 - 6); o.w = 12; } else { o.y = Math.round(drag.y0 - 6); o.h = 12; }
        }
      }

      updateEl(o);
      renderSelection();
      showGuides(gx, gy);
      syncNumbers(o);
    }

    function onUp() {
      if (!drag) return;

      if (drag.type === 'marquee') {
        const r = drag.r;
        drag = null;
        ui.marq.innerHTML = '';
        if (r.w < 4 || r.h < 4) return;
        if (tool === 'patch') addPatch(r); // «غطّي» بتضل شغّالة لحتى Esc
        else cutPiece(r);
        return;
      }

      const o = byId(drag.id);
      const wasDraw = drag.type === 'draw';
      drag = null;
      showGuides(null, null);
      if (!o) return;
      if (wasDraw) {
        /* كبسة بلا سحب = حجم جاهز */
        if ((o.w < 6 && o.h < 6) || (o.kind === 'line' && Math.max(o.w, o.h) < 14)) {
          const d = defaults(o.kind);
          o.w = d.w;
          o.h = d.h;
          o.vertical = false;
        }
        o.w = Math.max(MIN, o.w);
        o.h = Math.max(MIN, o.h);
        updateEl(o);
        setTool('select');
      }
      renderSelection();
      renderInspector();
      renderLayers();
      commit();
      if (wasDraw && o.kind === 'text') startEdit(o.id);
    }

    /* ========== الكتابة ========== */
    function startEdit(id) {
      const n = node(id);
      const t = n && n.querySelector('.m-text');
      if (!t) return;
      select(id);
      n.classList.add('is-editing');
      try { t.contentEditable = 'plaintext-only'; } catch (e) { t.contentEditable = 'true'; }
      t.focus();
      const r = document.createRange();
      r.selectNodeContents(t);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      t.addEventListener('blur', finishEdit, { once: true });
    }

    function finishEdit() {
      const n = els.board.querySelector('.m-el.is-editing');
      if (!n) return;
      const t = n.querySelector('.m-text');
      const o = byId(n.dataset.id);
      t.contentEditable = 'false';
      n.classList.remove('is-editing');
      if (!o) return;
      o.text = t.innerText.replace(/\n$/, '');
      growText(o, t);
      renderLayers();
      renderSelection();
      commit();
    }

    /* الكتابة الطويلة بتطوّل المربع لحالها */
    function growText(o, t) {
      if (o.kind !== 'text') return;
      const need = Math.ceil(t.scrollHeight);
      if (need > o.h) {
        o.h = need;
        updateEl(o);
        renderSelection();
      }
    }

    /* ========== الاختيار والأدوات ========== */
    function select(id) {
      if (selected === id) return;
      selected = id;
      renderSelection();
      renderInspector();
      renderLayers();
    }

    const HINTS = {
      select: 'اختار أداة، وبعدين اسحب عالصفحة لترسم.',
      patch: 'اسحب فوق الشي اللي بدك تشيلو (كلام، زر، صورة). بيتغطّى بلون اللي حواليه. الأداة بتضل شغّالة لحتى تكبس Esc.',
      cut: 'اسحب حوالين قطعة من صورة موقعك. بتنقص وبتقدر تحرّكها، ومحلها بيتغطّى.',
    };

    function setTool(t) {
      tool = t;
      els.wrap.dataset.tool = t;
      els.tools.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
      els.hint.textContent = HINTS[t] || `اسحب عالصفحة لترسم «${KINDS[t].name}»، أو كبسة وحدة لحجم جاهز. Shift = مظبوط.`;
    }

    function renderTools() {
      const all = [['select', { name: 'تحديد', icon: IC.select, key: 'V' }], ...Object.entries(KINDS), ...Object.entries(EXTRA)];
      els.tools.innerHTML = all.map(([id, v]) => `<button type="button" class="m-tool" data-tool="${id}" aria-pressed="${tool === id}" data-tip="${TIPS[id] || v.name}">
        ${ic(v.icon)}<span>${v.name}</span><kbd>${v.key}</kbd></button>`).join('');
      els.menu.innerHTML = `<button type="button" role="menuitem" data-shot>${ic(IC.shot)}<span>صورة موقعك</span><kbd>Ctrl+V</kbd></button>` +
        [...Object.entries(KINDS), ...Object.entries(EXTRA)].map(([id, v]) => `<button type="button" role="menuitem" data-tool="${id}">
        ${ic(v.icon)}<span>${v.name}</span><kbd>${v.key}</kbd></button>`).join('');
    }

    function openMenu() {
      els.menu.hidden = false;
      els.fab.setAttribute('aria-expanded', 'true');
      const first = els.menu.querySelector('button');
      if (first) first.focus();
    }

    function closeMenu() {
      if (els.menu.hidden) return;
      els.menu.hidden = true;
      els.fab.setAttribute('aria-expanded', 'false');
    }

    /* ========== أفعال على العنصر المختار ========== */
    function setProp(o, prop, v) {
      o[prop] = v;
      updateEl(o);
      renderInspector();
      commit();
    }

    /* القطّارة: EyeDropper بياخد لون من أي مكان عالشاشة (Chrome و Edge).
       غير هيك: الكبسة الجاية عالصفحة بتاخد لون صورة موقعك */
    async function pickColor(prop) {
      const o = sel();
      if (!o) return;
      if (window.EyeDropper) {
        try {
          const r = await new window.EyeDropper().open();
          setProp(o, prop, r.sRGBHex);
        } catch (e) { /* سكّرتها بـ Esc */ }
        return;
      }
      picking = prop;
      els.wrap.classList.add('is-picking');
      api.toast('اكبس على صورة موقعك لتاخد اللون.');
    }

    function duplicate() {
      const o = sel();
      if (!o || o.base) return;
      const c = { ...o, id: newId(), n: nextN(group(o)), x: o.x + 16, y: o.y + 16 };
      m.els.splice(m.els.indexOf(o) + 1, 0, c);
      selected = c.id;
      renderAll();
      commit();
    }

    function remove(id) {
      const i = m.els.findIndex((o) => o.id === id);
      if (i < 0) return;
      const [o] = m.els.splice(i, 1);
      if (selected === id) selected = null;
      renderAll();
      commit();
      api.toast(`انحذف «${label(o)}»`, 'رجّعو', () => {
        m.els.splice(Math.min(i, m.els.length), 0, o);
        selected = o.id;
        renderAll();
        commit();
      });
    }

    /* الترتيب: لقدّام = آخر القائمة (بينرسم فوق الكل) */
    function reorder(id, how) {
      const i = m.els.findIndex((o) => o.id === id);
      if (i < 0) return;
      const [o] = m.els.splice(i, 1);
      const to = { fwd: i + 1, back: i - 1, front: m.els.length, backmost: 0 }[how];
      m.els.splice(Math.max(0, Math.min(m.els.length, to)), 0, o);
      renderAll();
      commit();
    }

    function align(how) {
      const o = sel();
      if (!o || o.locked) return;
      if (how === 'left') o.x = 0;
      if (how === 'center') o.x = Math.round((m.w - o.w) / 2);
      if (how === 'right') o.x = m.w - o.w;
      if (how === 'top') o.y = 0;
      if (how === 'middle') o.y = Math.round((m.h - o.h) / 2);
      if (how === 'bottom') o.y = m.h - o.h;
      updateEl(o);
      renderSelection();
      syncNumbers(o);
      commit();
    }

    function toggleLock(o) {
      o.locked = !o.locked;
      renderAll();
      commit();
    }

    function label(o) {
      if (o.base) return o.n > 1 ? `صورة موقعك ${o.n}` : 'صورة موقعك';
      if (o.patch) return `رقعة ${o.n}`;
      if (o.piece) return `قطعة ${o.n}`;
      if (isText(o) && o.text.trim()) return o.text.trim().split('\n')[0].slice(0, 20);
      return `${KINDS[o.kind].name} ${o.n}`;
    }

    const layerIcon = (o) => (o.patch ? IC.eraser : o.piece ? IC.scissors : o.base ? IC.shot : KINDS[o.kind].icon);

    /* ========== اللوحة: العنصر المختار ========== */
    function swatches(prop, current, allowNone) {
      const p = api.palette();
      const colors = [...new Set([p.bg, p.surface, p.brand, p.btn, p.ink, '#ffffff', '#000000'])];
      return `<div class="swatches">
        ${allowNone ? `<button type="button" class="sw sw-none" data-sw="${prop}" data-v="" aria-label="بلا لون" aria-pressed="${!current}"></button>` : ''}
        ${colors.map((c) => `<button type="button" class="sw" data-sw="${prop}" data-v="${c}" style="background:${c}" aria-label="${c}" aria-pressed="${current === c}"></button>`).join('')}
        <input type="color" class="sw-input" data-p="${prop}" value="${current || '#ffffff'}" aria-label="لون تاني" />
        <button type="button" class="sw sw-pick" data-pick="${prop}" aria-label="قطّارة: خود لون من الشاشة" title="قطّارة: خود لون من صورة موقعك">${ic(IC.pick)}</button>
      </div>`;
    }

    const range = (prop, name, v, min, max, unit = 'px', step = 1, cls = '') => `<label class="range-row ${cls}">
      <span class="range-top">${name} <output>${v}${unit}</output></span>
      <input type="range" data-p="${prop}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${v}" />
    </label>`;

    const iconBtn = (act, icon, name, pressed) => `<button type="button" class="icon-btn" data-do="${act}" aria-label="${name}" data-tip="${name}"${pressed != null ? ` aria-pressed="${pressed}"` : ''}>${ic(icon)}</button>`;

    const chipRow = (prop, cur, list, label) => `<div class="chips" role="group" aria-label="${label}">${list.map(([v, n]) =>
      `<button type="button" class="chip" data-chip="${prop}" data-v="${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;

    function renderInspector() {
      const o = sel();
      if (!o) {
        els.insp.innerHTML = '';
        return;
      }

      if (o.locked) {
        els.insp.innerHTML = `<div class="insp">
          <div class="sec-title">
            <strong>${esc(label(o))}</strong>
            <span class="icon-row">${iconBtn('lock', IC.unlock, 'فك القفل')}${iconBtn('del', IC.trash, 'احذف')}</span>
          </div>
          <p class="hint">${o.base ? 'صورة موقعك مقفولة حتى ما تتحرّك وإنت عم ترسم وتغطّي فوقها.' : 'هالعنصر مقفول.'} فكّ القفل إذا بدك تحرّكو أو تغيّرو.</p>
        </div>`;
        return;
      }

      const fonts = api.fonts.map((f) => `<option value="${f.name}"${f.name === o.font ? ' selected' : ''}>${f.label}</option>`).join('');
      const weights = [[400, 'عادي'], [500, 'وسط'], [600, 'نص عريض'], [700, 'عريض'], [800, 'عريض كتير']]
        .map(([v, n]) => `<option value="${v}"${v === o.weight ? ' selected' : ''}>${n}</option>`).join('');

      els.insp.innerHTML = `<div class="insp">
        <div class="sec-title">
          <strong>${esc(label(o))}</strong>
          <span class="icon-row">${o.base ? '' : iconBtn('dup', IC.copy, 'نسخة (Ctrl+D)')}${iconBtn('lock', IC.lock, 'اقفل')}${iconBtn('del', IC.trash, 'احذف (Delete)')}</span>
        </div>

        <div class="ctl-group adv">
          <h3>المكان والحجم</h3>
          <div class="num-grid">
            <label class="num"><span>X</span><input type="number" data-p="x" value="${o.x}" /></label>
            <label class="num"><span>Y</span><input type="number" data-p="y" value="${o.y}" /></label>
            <label class="num"><span>العرض</span><input type="number" data-p="w" min="${MIN}" value="${o.w}" /></label>
            <label class="num"><span>الطول</span><input type="number" data-p="h" min="${MIN}" value="${o.h}" /></label>
          </div>
          <div class="icon-row" role="group" aria-label="محاذاة عالصفحة">
            ${iconBtn('al-right', IC.alRight, 'لليمين')}${iconBtn('al-center', IC.alCenter, 'بالنص')}${iconBtn('al-left', IC.alLeft, 'لليسار')}
            ${iconBtn('al-top', IC.alTop, 'لفوق')}${iconBtn('al-middle', IC.alMiddle, 'بالنص عموديًا')}${iconBtn('al-bottom', IC.alBottom, 'لتحت')}
          </div>
        </div>

        ${isText(o) ? `<div class="ctl-group">
          <h3>الكتابة</h3>
          <label class="field">الخط <select class="select" data-p="font">${fonts}</select></label>
          ${range('size', 'الحجم', o.size, 10, 120)}
          <label class="field">السماكة <select class="select" data-p="weight">${weights}</select></label>
          ${range('lh', 'المسافة بين السطور', o.lh || 1.4, 1, 2.4, '', 0.1, 'adv')}
          <div class="color-line"><span>لون الكتابة</span>${swatches('color', o.color, false)}</div>
          <div class="icon-row" role="group" aria-label="محاذاة الكلام">
            ${iconBtn('ta-right', IC.taRight, 'الكلام يمين', o.align === 'right')}${iconBtn('ta-center', IC.taCenter, 'الكلام بالنص', o.align === 'center')}${iconBtn('ta-left', IC.taLeft, 'الكلام يسار', o.align === 'left')}
          </div>
          <p class="hint">دبل كليك عالكلام لتغيّرو.</p>
        </div>` : ''}

        ${o.kind === 'line' ? `<div class="ctl-group">
          <h3>الخط</h3>
          <div class="color-line"><span>لونو</span>${swatches('stroke', o.stroke, false)}</div>
          ${range('strokeW', 'السماكة', o.strokeW, 1, 20)}
          ${chipRow('strokeStyle', o.strokeStyle || 'solid', [['solid', 'متصل'], ['dashed', 'متقطّع'], ['dotted', 'نقط']], 'نوع الخط')}
          <div class="chips" role="group" aria-label="الاتجاه">
            <button type="button" class="chip" data-do="dir-h" aria-pressed="${!o.vertical}">أفقي</button>
            <button type="button" class="chip" data-do="dir-v" aria-pressed="${!!o.vertical}">عمودي</button>
          </div>
        </div>` : ''}

        ${o.kind === 'icon' ? `<div class="ctl-group">
          <h3>الأيقونة</h3>
          <div class="ico-grid" role="group" aria-label="اختار أيقونة">${Object.entries(ICONS).map(([k, d]) =>
            `<button type="button" class="ico-pick" data-icon="${k}" aria-pressed="${o.icon === k}" aria-label="${k}">${ic(d)}</button>`).join('')}</div>
          <div class="color-line"><span>لونها</span>${swatches('color', o.color, false)}</div>
          ${range('sw', 'سماكة الخطوط', o.sw, 1, 3, '', 0.5, 'adv')}
        </div>` : ''}

        ${o.kind === 'image' && !o.base && !o.piece ? `<div class="ctl-group">
          <h3>الصورة</h3>
          <button type="button" class="tool-btn" data-do="pick-img">اختار صورة من جهازك</button>
          ${o.src ? `<button type="button" class="tool-btn" data-do="rm-img">شيل الصورة</button>` : ''}
        </div>` : ''}

        ${o.kind === 'image' && o.src ? `<div class="ctl-group">
          <h3>كيف تبيّن الصورة</h3>
          <div class="chips" role="group" aria-label="كيف تبيّن">
            <button type="button" class="chip" data-chip="fit" data-v="cover" aria-pressed="${o.fit === 'cover'}">تعبّي المربع</button>
            <button type="button" class="chip" data-chip="fit" data-v="contain" aria-pressed="${o.fit === 'contain'}">تبيّن كلها</button>
            <button type="button" class="chip" data-chip="fit" data-v="fill" aria-pressed="${o.fit === 'fill'}">تتمطّط</button>
          </div>
        </div>` : ''}

        ${o.base ? '' : `${hasFill(o) ? `<div class="ctl-group">
          <h3>${isText(o) && o.kind === 'text' ? 'الخلفية' : o.kind === 'icon' ? 'خلفية الأيقونة' : o.patch ? 'لون الرقعة' : 'التعبئة'}</h3>
          ${swatches('fill', o.fill, true)}
          ${o.patch ? '<p class="hint">ما زبط اللون؟ خود اللون بالقطّارة من جنب الرقعة.</p>' : ''}
          ${o.fill && o.kind !== 'image' ? `<div class="adv grad-box">
            <label class="check-row"><input type="checkbox" data-do="grad" ${o.fill2 ? 'checked' : ''} /> تدرّج للون تاني</label>
            ${o.fill2 ? `<div class="color-line"><span>اللون التاني</span>${swatches('fill2', o.fill2, false)}</div>
            ${range('angle', 'اتجاه التدرّج', o.angle || 135, 0, 360, '°', 5)}` : ''}
          </div>` : ''}
        </div>` : ''}

        ${o.kind === 'line' ? '' : `<div class="ctl-group adv">
          <h3>الحدود والزوايا</h3>
          ${range('strokeW', 'سماكة الحدود', o.strokeW, 0, 16)}
          ${o.strokeW ? `<div class="color-line"><span>لون الحدود</span>${swatches('stroke', o.stroke, false)}</div>
          ${chipRow('strokeStyle', o.strokeStyle || 'solid', [['solid', 'متصل'], ['dashed', 'متقطّع'], ['dotted', 'نقط']], 'نوع الحدود')}` : ''}
          ${o.kind !== 'ellipse' ? range('radius', 'تدوير الزوايا', o.radius || 0, 0, 200) : ''}
        </div>`}

        <div class="ctl-group adv">
          <h3>الظل والشفافية</h3>
          <div class="chips" role="group" aria-label="الظل">
            <button type="button" class="chip" data-chip="shadow" data-v="none" aria-pressed="${o.shadow === 'none'}">بلا ظل</button>
            <button type="button" class="chip" data-chip="shadow" data-v="soft" aria-pressed="${o.shadow === 'soft'}">خفيف</button>
            <button type="button" class="chip" data-chip="shadow" data-v="strong" aria-pressed="${o.shadow === 'strong'}">قوي</button>
          </div>
          ${range('opacity', 'الوضوح', o.opacity, 10, 100, '%')}
        </div>`}

        <div class="ctl-group adv">
          <h3>الترتيب</h3>
          <div class="icon-row" role="group" aria-label="الترتيب">
            ${iconBtn('front', IC.top, 'لقدّام الكل')}${iconBtn('fwd', IC.up, 'لقدّام خطوة')}${iconBtn('back', IC.down, 'لورا خطوة')}${iconBtn('backmost', IC.bottom, 'لورا الكل')}
          </div>
        </div>
      </div>`;
    }

    /* وقت السحب منحدّث الأرقام بس، بلا ما نرسم اللوحة كلها */
    function syncNumbers(o) {
      ['x', 'y', 'w', 'h'].forEach((k) => {
        const input = els.insp.querySelector(`[data-p="${k}"]`);
        if (input && document.activeElement !== input) input.value = o[k];
      });
    }

    function onInspectorInput(e) {
      const input = e.target.closest('[data-p]');
      const o = sel();
      if (!input || !o) return;
      const prop = input.dataset.p;
      let v = input.type === 'number' || input.type === 'range' ? Number(input.value) : input.value;
      if (prop === 'weight') v = Number(v);
      if ((prop === 'w' || prop === 'h') && v < MIN) return;
      if (Number.isNaN(v)) return;
      o[prop] = v;
      if (prop === 'font') api.loadFont(v);
      const out = input.closest('.range-row') && input.closest('.range-row').querySelector('output');
      if (out) out.textContent = v + (input.dataset.unit || '');
      updateEl(o);
      renderSelection();
      if (prop === 'strokeW' && (v === 0) !== !els.insp.querySelector('[data-sw="stroke"]')) {
        /* الحدود طلعت أو اختفت: منرسم اللوحة من جديد بس لما يخلص السحب */
        input.addEventListener('change', renderInspector, { once: true });
      }
      if (input.type === 'color') input.addEventListener('change', renderInspector, { once: true });
      commitSoon();
    }

    function onInspectorClick(e) {
      const o = sel();
      if (!o) return;
      const sw = e.target.closest('[data-sw]');
      const chip = e.target.closest('[data-chip]');
      const pick = e.target.closest('[data-pick]');
      const icon = e.target.closest('[data-icon]');
      const act = e.target.closest('[data-do]');
      if (sw) setProp(o, sw.dataset.sw, sw.dataset.v);
      else if (chip) setProp(o, chip.dataset.chip, chip.dataset.v);
      else if (pick) pickColor(pick.dataset.pick);
      else if (icon) setProp(o, 'icon', icon.dataset.icon);
      else if (act) {
        const a = act.dataset.do;
        if (a === 'grad') {
          /* التدرّج: اللون التاني من ألوانك (غير الأول) */
          const p = api.palette();
          o.fill2 = act.checked ? ([p.btn, p.brand, p.surface, p.ink, '#ffffff'].find((c) => c && c.toLowerCase() !== String(o.fill).toLowerCase()) || '#ffffff') : '';
          o.angle = o.angle || 135;
          setProp(o, 'fill2', o.fill2);
        } else if (a === 'dir-h' || a === 'dir-v') {
          /* الخط بيلف حوالين نصّو */
          const v = a === 'dir-v';
          if (!!o.vertical !== v) {
            const cx = o.x + o.w / 2;
            const cy = o.y + o.h / 2;
            const len = Math.max(o.w, o.h);
            o.vertical = v;
            o.w = v ? 12 : len;
            o.h = v ? len : 12;
            o.x = Math.round(cx - o.w / 2);
            o.y = Math.round(cy - o.h / 2);
            updateEl(o);
            renderSelection();
            renderInspector();
            commit();
          }
        } else if (a === 'dup') duplicate();
        else if (a === 'del') remove(o.id);
        else if (a === 'lock') toggleLock(o);
        else if (a.startsWith('al-')) align(a.slice(3));
        else if (a.startsWith('ta-')) setProp(o, 'align', a.slice(3));
        else if (['front', 'fwd', 'back', 'backmost'].includes(a)) reorder(o.id, a);
        else if (a === 'pick-img') {
          pickFile((file) => readImage(file, 1600, (blob, iw, ih) => {
            o.src = addAsset(blob);
            o.h = Math.round(o.w * ih / iw); // نفس نسبة الصورة
            updateEl(o);
            renderSelection();
            renderInspector();
            commit();
          }));
        } else if (a === 'rm-img') setProp(o, 'src', '');
      }
    }

    /* ========== اللوحة: الطبقات ========== */
    function renderLayers() {
      if (!m.els.length) {
        els.layers.innerHTML = '<li class="hint">الصفحة فاضية. زيد عناصر بالـ +، أو حط صورة موقعك.</li>';
        return;
      }
      const last = m.els.length - 1;
      els.layers.innerHTML = m.els.map((o, i) => ({ o, i })).reverse().map(({ o, i }) => {
        const cls = ['order-item'];
        if (o.id === selected) cls.push('is-selected');
        if (o.hidden) cls.push('is-hidden');
        return `<li class="${cls.join(' ')}" data-id="${o.id}">
          <span class="layer-ic">${ic(layerIcon(o))}</span>
          <button type="button" class="order-name" data-do="sel">${esc(label(o))}</button>
          <button type="button" class="icon-btn" data-do="fwd" aria-label="لقدّام" ${i === last ? 'disabled' : ''}>${ic(IC.up)}</button>
          <button type="button" class="icon-btn" data-do="back" aria-label="لورا" ${i === 0 ? 'disabled' : ''}>${ic(IC.down)}</button>
          <button type="button" class="icon-btn" data-do="lock" aria-pressed="${!!o.locked}" aria-label="${o.locked ? 'فك القفل' : 'اقفل'}">${ic(o.locked ? IC.lock : IC.unlock)}</button>
          <button type="button" class="icon-btn" data-do="hide" aria-pressed="${!!o.hidden}" aria-label="${o.hidden ? 'بيّن' : 'خبّي'}">${ic(o.hidden ? IC.eyeOff : IC.eye)}</button>
          <button type="button" class="icon-btn" data-do="del" aria-label="احذف">${ic(IC.trash)}</button>
        </li>`;
      }).join('');
    }

    function onLayersClick(e) {
      const btn = e.target.closest('[data-do]');
      const item = e.target.closest('.order-item');
      if (!btn || !item) return;
      const id = item.dataset.id;
      const o = byId(id);
      const a = btn.dataset.do;
      if (a === 'sel') select(id);
      else if (a === 'fwd' || a === 'back') reorder(id, a);
      else if (a === 'del') remove(id);
      else if (a === 'lock') toggleLock(o);
      else if (a === 'hide') {
        o.hidden = !o.hidden;
        if (o.hidden && selected === id) selected = null;
        renderAll();
        commit();
      }
      const again = els.layers.querySelector(`[data-id="${id}"] [data-do="${a}"]:not(:disabled)`);
      if (again && a !== 'del') again.focus({ preventScroll: true });
    }

    /* ========== اللوحة: الصفحة ========== */
    function renderPageCtl() {
      const p = api.palette();
      const colors = [...new Set(['#ffffff', p.bg, p.surface, p.brand, p.ink, '#000000'])];
      els.pageCtl.innerHTML = `<div class="ctl-group">
          <h3>المقاس</h3>
          <div class="chips" role="group" aria-label="مقاسات جاهزة">
            ${Object.entries({ mobile: 'جوال 390', tablet: 'تابلت 768', desktop: 'كمبيوتر 1280' }).map(([k, n]) =>
              `<button type="button" class="chip" data-preset="${k}" aria-pressed="${m.w === PRESETS[k]}">${n}</button>`).join('')}
          </div>
          <div class="num-grid">
            <label class="num"><span>العرض</span><input type="number" data-pg="w" min="200" max="3000" value="${m.w}" /></label>
            <label class="num"><span>الطول</span><input type="number" data-pg="h" min="200" max="${MAX_H}" value="${m.h}" /></label>
          </div>
          ${m.els.some((o) => o.base) ? '<p class="hint">صورة موقعك ما بتتغيّر مع المقاس. إذا بدك مقاس تاني، صوّر الموقع بهالمقاس.</p>' : ''}
        </div>
        <div class="ctl-group">
          <h3>لون الخلفية</h3>
          <div class="swatches">
            ${colors.map((c) => `<button type="button" class="sw" data-pgsw="${c}" style="background:${c}" aria-label="${c}" aria-pressed="${m.bg === c}"></button>`).join('')}
            <input type="color" class="sw-input" data-pg="bg" value="${m.bg}" aria-label="لون تاني" />
          </div>
        </div>
        <div class="ctl-group adv">
          <h3>اختصارات</h3>
          <ul class="shortcuts">
            <li>حط صورة موقعك <kbd>Ctrl+V</kbd></li>
            <li>تحديد <kbd>V</kbd></li>
            <li>مربع، دائرة، كتابة، زر، صورة <span><kbd>R</kbd> <kbd>O</kbd> <kbd>T</kbd> <kbd>B</kbd> <kbd>I</kbd></span></li>
            <li>خط، أيقونة، خانة <span><kbd>L</kbd> <kbd>K</kbd> <kbd>N</kbd></span></li>
            <li>غطّي، قص <span><kbd>E</kbd> <kbd>X</kbd></span></li>
            <li>رسم مظبوط، أو تحريك بخط مستقيم <kbd>Shift</kbd></li>
            <li>بلا لزق عالخطوط <kbd>Alt</kbd></li>
            <li>تحريك شوي (مع Shift: 10) <span><kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd></span></li>
            <li>نسخة <kbd>Ctrl+D</kbd></li>
            <li>حذف <kbd>Delete</kbd></li>
            <li>رجوع / رجّع <span><kbd>Ctrl+Z</kbd> <kbd>Ctrl+Y</kbd></span></li>
            <li>تكبير <kbd>Ctrl + عجلة الماوس</kbd></li>
          </ul>
        </div>`;
    }

    function setSize(w, h) {
      m.w = Math.max(200, Math.min(3000, Math.round(w)));
      m.h = Math.max(200, Math.min(MAX_H, Math.round(h)));
      fitMode = true;
      renderAll();
      commit();
      api.onResize(); // زر جوال/كمبيوتر فوق بيتحدّث
    }

    function onPageInput(e) {
      const input = e.target.closest('[data-pg]');
      if (!input) return;
      if (input.dataset.pg === 'bg') {
        m.bg = input.value;
        els.board.style.backgroundColor = m.bg;
        commitSoon();
        return;
      }
      const v = Number(input.value);
      if (!v || v < 200) return;
      if (input.dataset.pg === 'w') m.w = Math.min(3000, v); else m.h = Math.min(MAX_H, v);
      fitMode = true;
      els.board.style.width = m.w + 'px';
      els.board.style.height = m.h + 'px';
      updateStage();
      commitSoon();
      api.onResize();
    }

    function onPageClick(e) {
      const preset = e.target.closest('[data-preset]');
      const sw = e.target.closest('[data-pgsw]');
      if (preset) setDevice(preset.dataset.preset);
      if (sw) {
        m.bg = sw.dataset.pgsw;
        renderAll();
        commit();
      }
    }

    function setDevice(device) {
      const w = PRESETS[device] || PRESETS.desktop;
      setSize(w, device === 'mobile' ? Math.max(m.h, 844) : m.h);
    }

    /* ========== الكيبورد ========== */
    function onKey(e) {
      if (!api.isActive()) return;
      const t = e.target;
      if (t.closest && t.closest('input, select, textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')) {
        if (e.key === 'Escape' && t.isContentEditable) t.blur();
        if (e.key === 'Enter' && t.isContentEditable && t.closest('.m-button, .m-input')) {
          e.preventDefault();
          t.blur();
        }
        return;
      }
      if (t.closest && t.closest('[role="tab"], [role="menu"]')) return; // التبويبات والقائمة إلها أسهمها
      const onButton = t.closest && t.closest('button');
      if (onButton && (e.key === 'Enter' || e.key === ' ')) return; // Enter على زر = كبسة الزر
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.code === 'KeyZ') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.code === 'KeyY') { e.preventDefault(); redo(); return; }
      if (mod && e.code === 'KeyD') { e.preventDefault(); duplicate(); return; }
      if (mod || e.altKey || is3d) return;

      const o = sel();
      if ((e.key === 'Delete' || e.key === 'Backspace') && o) { e.preventDefault(); remove(o.id); return; }
      if (e.key.startsWith('Arrow') && o && !o.locked) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowLeft') o.x -= step;
        if (e.key === 'ArrowRight') o.x += step;
        if (e.key === 'ArrowUp') o.y -= step;
        if (e.key === 'ArrowDown') o.y += step;
        updateEl(o);
        renderSelection();
        syncNumbers(o);
        commitSoon();
        return;
      }
      if (e.key === 'Escape') {
        if (picking) { picking = null; els.wrap.classList.remove('is-picking'); }
        else if (!els.menu.hidden) closeMenu();
        else if (tool !== 'select') setTool('select');
        else select(null);
        return;
      }
      if (e.key === 'Enter' && o && isText(o)) { e.preventDefault(); startEdit(o.id); return; }
      if (e.code === 'KeyV') { setTool('select'); return; }
      const t2 = Object.keys({ ...KINDS, ...EXTRA }).find((k) => toolInfo(k).code === e.code);
      if (t2) setTool(t2);
    }

    /* ========== ربط الأحداث ========== */
    function bind() {
      els.board.addEventListener('pointerdown', onDown);
      els.board.addEventListener('pointermove', onMove);
      els.board.addEventListener('pointerup', onUp);
      els.board.addEventListener('pointercancel', onUp);

      els.board.addEventListener('dblclick', (e) => {
        const hit = e.target.closest('.m-el');
        const o = hit && byId(hit.dataset.id);
        if (o && isText(o) && !is3d) startEdit(o.id);
      });

      /* وإنت عم تكتب، المربع بيطوّل */
      els.board.addEventListener('input', (e) => {
        const n = e.target.closest('.m-el');
        const o = n && byId(n.dataset.id);
        if (o) growText(o, e.target);
      });

      /* كبسة عالفاضي حوالين الصفحة */
      els.canvas.addEventListener('pointerdown', (e) => {
        if (e.target === els.canvas || e.target === els.stage) {
          finishEdit();
          select(null);
        }
      });

      els.canvas.addEventListener('wheel', (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
      }, { passive: false });

      if ('ResizeObserver' in window) new ResizeObserver(() => { if (fitMode) updateStage(); }).observe(els.canvas);

      els.tools.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tool]');
        if (b) setTool(b.dataset.tool);
      });

      els.fab.addEventListener('click', () => (els.menu.hidden ? openMenu() : closeMenu()));
      els.menu.addEventListener('click', (e) => {
        if (e.target.closest('[data-shot]')) { closeMenu(); return; } // «صورة موقعك» بيمسكو work.js
        const b = e.target.closest('[data-tool]');
        if (!b) return;
        setTool(b.dataset.tool);
        closeMenu();
        api.toast(HINTS[b.dataset.tool] || `اسحب عالصفحة لترسم «${KINDS[b.dataset.tool].name}»`);
      });
      document.addEventListener('pointerdown', (e) => {
        if (!els.menu.hidden && !e.target.closest('.m-fab-box')) closeMenu();
      });

      els.undoBtn.addEventListener('click', undo);
      els.redoBtn.addEventListener('click', redo);
      $('#m-zoom-in').addEventListener('click', () => setZoom(zoom * 1.25));
      $('#m-zoom-out').addEventListener('click', () => setZoom(zoom / 1.25));
      $('#m-zoom-fit').addEventListener('click', () => { fitMode = true; updateStage(); });

      els.insp.addEventListener('input', onInspectorInput);
      els.insp.addEventListener('click', onInspectorClick);
      els.layers.addEventListener('click', onLayersClick);
      els.pageCtl.addEventListener('input', onPageInput);
      els.pageCtl.addEventListener('change', (e) => { if (e.target.closest('[data-pg]')) renderPageCtl(); });
      els.pageCtl.addEventListener('click', onPageClick);

      document.addEventListener('keydown', onKey);
    }

    renderTools();
    bind();

    /* ========== اللي بيستعملو work.js ========== */
    return {
      activate() {
        m = api.get();
        if (!started) {
          started = true;
          lastSnap = snap();
          updateUndoBtns();
          /* الصور بتجي من IndexedDB بعد شوي: لما توصل، منمسح اللي ما إلو لزوم ومنرسم */
          A.ready.then(() => {
            prune();
            if (api.isActive()) renderAll();
          });
        }
        renderAll();
      },
      deactivate() {
        finishEdit();
        closeMenu();
        if (is3d) this.set3d(false);
      },
      setDevice,
      importShot,
      pickShot: () => pickFile(importShot),
      set3d(on) {
        finishEdit();
        is3d = on;
        els.wrap.classList.toggle('is-3d', on);
      },
      newPage() {
        if (!m.els.length) return;
        const old = m.els;
        m.els = [];
        selected = null;
        renderAll();
        commit();
        api.toast('صفحة جديدة', 'رجّع القديمة', () => {
          m.els = old;
          renderAll();
          commit();
        });
      },
      isEmpty: () => !m.els.some((o) => !o.hidden),
      /* الصورة: الصفحة بقياسها الحقيقي، بلا تكبير ولا تحديد */
      /* صور موقعك لحالها (بلا تعديلاتك)، لـ«قبل / بعد» */
      async originalCanvas() {
        await A.ready;
        const c = document.createElement('canvas');
        c.width = m.w;
        c.height = m.h;
        const g = c.getContext('2d');
        g.fillStyle = m.bg;
        g.fillRect(0, 0, c.width, c.height);
        for (const o of m.els.filter((x) => x.base && !x.hidden)) {
          const img = new Image();
          img.src = urlOf(o.src);
          try { await img.decode(); g.drawImage(img, o.x, o.y, o.w, o.h); } catch (e) { /* الصورة مش موجودة */ }
        }
        return c;
      },
      exportTarget() {
        return {
          node: els.board,
          bg: m.bg,
          options: {
            width: m.w,
            height: m.h,
            style: { transform: 'none', left: '0', top: '0', boxShadow: 'none' },
            filter: (n) => !(n.classList && n.classList.contains('m-ui')),
          },
          before() {
            finishEdit();
            els.board.classList.add('is-exporting');
          },
          after() {
            els.board.classList.remove('is-exporting');
          },
        };
      },
      is3d: () => is3d,
    };
  };
})();
