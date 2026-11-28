/* ========== صورة موقعك ← قطع جاهزة ==========
   1. بالمتصفح: منقرا ألوان موقعك، ومنقسم الصفحة لأقسام (حسب الخلفية والفراغات).
   2. بالسيرفر (Cloudflare Workers AI): كل قسم بيروح لحالو، والذكاء الاصطناعي بيقول
      أي قطعة بتشبهو (شريط، واجهة، بطاقات...) وأي شكل، وبيقرا الكلام اللي فيه.
   3. منبني مشروع جديد من القطع، بنفس الألوان والكلام، وبتعدّلو متل أي صفحة جاهزة.
   بلا سيرفر: الألوان والتقسيم بيضلّو، والقطع منخمّنها، والكلام بتكتبو إنت. */
(function () {
  'use strict';

  const SBM = window.SBM;
  /* رابط سيرفرك على Cloudflare (server/worker.js). هيك بيشتغل لكل الناس بلا ما حدا يحطّو.
     إذا حدا حط رابط تاني من «وصّل سيرفر»، تبعو بيغلب (sbm.ai بمتصفحو) */
  const DEFAULT_AI = '';
  const AI_KEY = 'sbm.ai';          // رابط سيرفر تاني (لكل متصفح)
  const WK = 600;                   // عرض الصورة الصغيرة اللي منحلّل عليها
  const MAX_SECTIONS = 14;

  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON_BLOCKS = '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>';
  const ICON_PEN = '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>';

  /* وصف إنجليزي قصير لكل قطعة وشكل: بيساعد الذكاء الاصطناعي يفهم */
  const EN = {
    nav: ['navbar: logo, links, button', 'navbar: centered logo with links below', 'navbar: logo and one button only'],
    hero: ['hero: centered text inside a colored rounded card', 'hero: text on one side, big image on the other', 'hero: full-width dark or colored background, centered text', 'hero: big text aligned to one side, no card, no image'],
    logos: ['row of partner/client logos'],
    features: ['features: grid of cards with icons', 'features: list with icons in two columns', 'features: alternating rows of image and text'],
    steps: ['how it works: numbered steps in a row', 'how it works: vertical timeline'],
    split: ['image beside a title, text and button', 'wide image above centered text'],
    stats: ['numbers/statistics as cards', 'numbers on a colored band'],
    gallery: ['gallery: grid of images', 'gallery: one big image with small ones (bento)'],
    testimonial: ['one big customer quote', 'three customer quote cards'],
    team: ['team members with round photos'],
    pricing: ['three pricing plans', 'two pricing plans'],
    faq: ['FAQ: list of questions', 'FAQ: title on one side, questions and answers on the other'],
    cta: ['call to action: wide colored banner with a button', 'call to action: centered box with buttons'],
    contact: ['contact form with contact info', 'newsletter: email field and subscribe button'],
    footer: ['footer: one simple row', 'footer: several columns of links'],
  };

  const $ = (s, r = document) => r.querySelector(s);
  const server = () => { try { return (localStorage.getItem(AI_KEY) || DEFAULT_AI).trim(); } catch (e) { return DEFAULT_AI; } };
  const setServer = (u) => { try { localStorage.setItem(AI_KEY, u); } catch (e) { /* ولا شي */ } };

  /* ========== الألوان ========== */
  const hex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const sat = (c) => { const mx = Math.max(...c); return mx ? (mx - Math.min(...c)) / mx : 0; };
  /* «ملوّن» = مشبّع ومش غامق كتير ولا فاتح كتير (الكحلي الغامق متلًا مش لون أساسي، هو لون كتابة) */
  const vivid = (c) => {
    const mx = Math.max(...c);
    const mn = Math.min(...c);
    const l = (mx + mn) / 510;
    return sat(c) > 0.35 && l > 0.22 && l < 0.85;
  };
  function lum(c) {
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  /* ألوان موقعك: منعدّ كل الألوان، منجمّع المتشابهة، ومنختار:
     الخلفية = الأكتر، الكتابة = الأوضح عالخلفية، الأساسي = الملوّن الأكتر، الزر = الملوّن القوي */
  function paletteOf(data, w, h) {
    const m = new Map();
    let total = 0;
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        const k = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
        let e = m.get(k);
        if (!e) m.set(k, (e = { n: 0, r: 0, g: 0, b: 0 }));
        e.n++; e.r += data[i]; e.g += data[i + 1]; e.b += data[i + 2];
        total++;
      }
    }
    const list = [...m.values()].map((e) => ({ n: e.n / total, c: [e.r / e.n, e.g / e.n, e.b / e.n] })).sort((a, b) => b.n - a.n);
    const groups = [];
    list.forEach((x) => {
      const g = groups.find((y) => dist(y.c, x.c) < 26);
      if (g) g.n += x.n; else groups.push({ ...x });
    });
    groups.sort((a, b) => b.n - a.n);

    const bg = groups[0].c;
    const darkBg = lum(bg) < 0.3;
    const seen = groups.filter((g) => g.n > 0.002);
    const ink = seen.slice().sort((a, b) => contrast(b.c, bg) - contrast(a.c, bg))[0];
    const colorful = seen.filter((g) => vivid(g.c) && dist(g.c, bg) > 40);
    const brand = colorful[0];
    const btn = colorful.filter((g) => contrast(g.c, bg) >= 2.2).sort((a, b) => b.n * sat(b.c) - a.n * sat(a.c))[0] || brand;
    const surface = groups.slice(1).find((g) => g.n > 0.01 && sat(g.c) < 0.2 && Math.abs(lum(g.c) - lum(bg)) < 0.25 && dist(g.c, bg) > 6);

    const inkC = ink ? ink.c : (darkBg ? [240, 240, 240] : [20, 20, 20]);
    const btnC = btn ? btn.c : inkC;
    return {
      bg: hex(bg),
      ink: hex(inkC),
      btn: hex(btnC),
      brand: hex(brand ? brand.c : mix(btnC, bg, 0.6)),
      surface: hex(surface ? surface.c : (darkBg ? mix(bg, [255, 255, 255], 0.06) : [255, 255, 255])),
    };
  }

  /* ========== التقسيم ==========
     لكل سطر بالصورة: شو اللون الأكتر فيه (k) وقديش مسيطر (f).
     منقطع: (1) وين بتتغيّر الخلفية، (2) بنص فراغ طويل بنفس الخلفية */
  function rowsOf(data, w, h) {
    const rows = [];
    for (let y = 0; y < h; y++) {
      const counts = new Map();
      let n = 0;
      for (let x = 0; x < w; x += 3) {
        const i = (y * w + x) * 4;
        /* 5 بت لكل لون (32 درجة): دقيق كفاية حتى بطاقة فاتحة عخلفية بيضا ما تنحسب فراغ */
        const k = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
        counts.set(k, (counts.get(k) || 0) + 1);
        n++;
      }
      let bk = 0;
      let bn = 0;
      counts.forEach((c, k) => { if (c > bn) { bn = c; bk = k; } });
      rows.push({ k: bk, f: bn / n });
    }
    return rows;
  }

  const keyRgb = (k) => [((k >> 10) & 31) * 8 + 4, ((k >> 5) & 31) * 8 + 4, (k & 31) * 8 + 4];
  const sameKey = (a, b) => a === b || dist(keyRgb(a), keyRgb(b)) <= 26;

  function cutRows(rows) {
    const H = rows.length;
    const GAP = Math.round(WK * 0.085);  // فراغ طويل ≈ 120px بصفحة 1440: بين الأقسام بيكون أكبر من جوّاتها
    const MIN = Math.round(WK * 0.024);  // أصغر قسم ≈ 35px
    const cuts = new Set([0, H]);

    /* (1) الخلفية تغيّرت وضلّت متغيّرة 4 أسطر */
    for (let i = 1; i < H; i++) {
      const a = rows[i - 1];
      const b = rows[i];
      if (a.f > 0.6 && b.f > 0.6 && !sameKey(a.k, b.k)) {
        let ok = true;
        for (let j = i; j < Math.min(H, i + 4); j++) if (!(rows[j].f > 0.6 && sameKey(rows[j].k, b.k))) { ok = false; break; }
        if (ok) cuts.add(i);
      }
    }

    /* (2) فراغ طويل (أسطر بلون واحد) */
    let start = -1;
    for (let i = 0; i <= H; i++) {
      const blank = i < H && rows[i].f >= 0.97;
      if (blank && start < 0) start = i;
      if (!blank && start >= 0) {
        if (i - start >= GAP && start > 0 && i < H) cuts.add(Math.round(start + (i - start) / 2));
        start = -1;
      }
    }

    let list = [...cuts].sort((a, b) => a - b);
    /* القطع القريبة من بعض بتصير وحدة */
    list = list.filter((c, i) => i === 0 || c === H || c - list[i - 1] >= MIN);
    if (list[list.length - 1] !== H) list.push(H);
    let segs = [];
    for (let i = 0; i < list.length - 1; i++) segs.push({ y0: list[i], y1: list[i + 1] });

    /* قسم كلو فراغ بنفس خلفية اللي قبلو بينضم إلو. (إذا خلفيتو غير، متل فوتر غامق بلا كلام، بيضل قسم لحالو) */
    segs = segs.reduce((out, s) => {
      const empty = rows.slice(s.y0, s.y1).every((r) => r.f >= 0.97);
      const prev = out[out.length - 1];
      if (empty && prev && sameKey(rows[s.y0].k, rows[prev.y1 - 1].k)) prev.y1 = s.y1; else out.push(s);
      return out;
    }, []);

    /* قسم صغير بالنص (غالبًا عنوان لحالو) بنفس خلفية اللي بعدو = عنوان القسم اللي بعدو، فمنضمّهن */
    const SMALL = Math.round(WK * 0.09); // ≈ 130px
    const bgKey = (s) => {
      const w = new Map();
      for (let y = s.y0; y < s.y1; y++) w.set(rows[y].k, (w.get(rows[y].k) || 0) + rows[y].f);
      return [...w.entries()].sort((a, b) => b[1] - a[1])[0][0];
    };
    for (let i = segs.length - 2; i >= 1; i--) {
      const s = segs[i];
      if (s.y1 - s.y0 < SMALL && sameKey(bgKey(s), bgKey(segs[i + 1]))) {
        segs.splice(i, 2, { y0: s.y0, y1: segs[i + 1].y1 });
      }
    }

    /* كتير أقسام؟ منضم أصغر تنين جنب بعض */
    while (segs.length > MAX_SECTIONS) {
      let best = 0;
      for (let i = 1; i < segs.length - 1; i++) {
        if (segs[i].y1 - segs[i - 1].y0 < segs[best + 1].y1 - segs[best].y0) best = i - 1;
      }
      segs.splice(best, 2, { y0: segs[best].y0, y1: segs[best + 1].y1 });
    }
    return segs;
  }

  /* لون خلفية القسم، وكم «عمود» محتوى فيه (للتخمين بلا سيرفر) */
  function describe(seg, rows, data, w) {
    const weights = new Map();
    for (let y = seg.y0; y < seg.y1; y++) weights.set(rows[y].k, (weights.get(rows[y].k) || 0) + rows[y].f);
    let bk = 0;
    let bw = -1;
    weights.forEach((v, k) => { if (v > bw) { bw = v; bk = k; } });
    const bgK = keyRgb(bk);

    let sum = [0, 0, 0];
    let cnt = 0;
    const busy = new Float32Array(w);
    let ry = 0;
    for (let y = seg.y0; y < seg.y1; y += 2) {
      ry++;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const c = [data[i], data[i + 1], data[i + 2]];
        if (dist(c, bgK) < 30) { sum = [sum[0] + c[0], sum[1] + c[1], sum[2] + c[2]]; cnt++; } else busy[x]++;
      }
    }
    const bg = cnt ? sum.map((v) => v / cnt) : bgK;

    /* الأعمدة: مجموعات أعمدة فيها محتوى، بيناتها فراغ ≥ 2% من العرض */
    let groups = 0;
    let run = 0;
    let gap = 99;
    for (let x = 0; x <= w; x++) {
      const on = x < w && busy[x] / ry > 0.03;
      if (on) {
        if (!run && gap >= w * 0.02) groups++;
        run++;
        gap = 0;
      } else {
        if (run) run = 0;
        gap++;
      }
    }
    return { bg, groups };
  }

  /* خلفية القسم ← خيار «الخلفية» تبع القسم */
  function bgOption(c, style) {
    const d = (h) => dist(c, rgbOf(h));
    if (d(style.bg) < 24) return '';
    const near = [['surface', d(style.surface)], ['brand', d(style.brand)]].sort((a, b) => a[1] - b[1])[0];
    if (near[1] < 40) return near[0];
    if (Math.abs(lum(c) - lum(rgbOf(style.bg))) > 0.4) return 'ink';
    return 'surface';
  }

  /* بلا سيرفر: منخمّن القطعة من مكانها وطولها وعدد أعمدتها */
  function guess(i, n, h, info, prevNav, bgOpt) {
    if (i === 0 && h <= 140) return { type: 'nav', variant: 0 };
    if (i === n - 1 && h <= 320) return { type: 'footer', variant: h > 180 ? 1 : 0 };
    if (i === 0 || (i === 1 && prevNav)) {
      if (info.groups >= 2) return { type: 'hero', variant: 1 };
      return { type: 'hero', variant: bgOpt === 'ink' ? 2 : 0 };
    }
    if (info.groups >= 3) return { type: 'features', variant: 0 };
    if (info.groups === 2) return { type: 'split', variant: 0 };
    if (h < 340) return { type: 'cta', variant: 1 };
    return { type: 'features', variant: 0 };
  }

  /* ========== الكتالوج: كل القطع وأشكالها ومفاتيح كلامها (للسيرفر) ========== */
  function keysOf(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    const out = {};
    t.content.querySelectorAll('[data-ce]').forEach((n) => { out[n.dataset.ce] = n.textContent.trim().slice(0, 40); });
    return out;
  }

  let catalogCache = null;
  const catalog = () => catalogCache || (catalogCache = SBM.ORDER.map((type) => ({
    type,
    variants: SBM.BLOCKS[type].variants.map((v, i) => ({ i, about: (EN[type] || [])[i] || v.name, keys: keysOf(v.html()) })),
  })));

  /* جواب السيرفر بيتنضّف: نوع موجود، شكل موجود، ومفاتيح موجودة بس */
  function clean(res) {
    const d = res && SBM.BLOCKS[res.type];
    if (!d) return null;
    const v = Math.max(0, Math.min(d.variants.length - 1, Number(res.variant) | 0));
    const keys = keysOf(d.variants[v].html());
    const texts = {};
    if (res.texts && typeof res.texts === 'object') {
      Object.entries(res.texts).forEach(([k, t]) => {
        if (k in keys && typeof t === 'string' && t.trim()) texts[k] = t.trim().slice(0, 300);
      });
    }
    return { type: res.type, variant: v, texts };
  }

  async function askServer(url, image, i, n, signal) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    signal.addEventListener('abort', () => ctrl.abort());
    try {
      const res = await fetch(url.replace(/\/+$/, '') + '/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, index: i, total: n, catalog: catalog() }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error((data && data.error) || 'http ' + res.status);
      return clean(data);
    } finally {
      clearTimeout(timer);
    }
  }

  async function ping(url) {
    try {
      const res = await fetch(url.replace(/\/+$/, '') + '/health', { cache: 'no-store' });
      const data = await res.json();
      return !!(data && data.ok && data.ai);
    } catch (e) {
      return false;
    }
  }

  /* ========== الصور ========== */
  async function loadImage(file) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try { await img.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    return img;
  }

  /* كذا صورة ← صورة وحدة طويلة (فوق بعض) بنفس العرض */
  function stitch(imgs) {
    const FW = Math.min(2000, Math.max(...imgs.map((i) => i.naturalWidth)));
    const hs = imgs.map((i) => Math.round(i.naturalHeight * FW / i.naturalWidth));
    const H = Math.min(20000, hs.reduce((a, b) => a + b, 0));
    const c = document.createElement('canvas');
    c.width = FW;
    c.height = H;
    const g = c.getContext('2d');
    let y = 0;
    imgs.forEach((img, i) => { g.drawImage(img, 0, y, FW, hs[i]); y += hs[i]; });
    return c;
  }

  function crop(full, y0, y1) {
    const w = Math.min(1024, full.width);
    const s = Math.min(w / full.width, 1600 / Math.max(1, y1 - y0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(full.width * s));
    c.height = Math.max(1, Math.round((y1 - y0) * s));
    c.getContext('2d').drawImage(full, 0, y0, full.width, y1 - y0, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  }

  const toBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));

  /* ========== النوافذ ========== */
  function serverBox() {
    const url = server();
    return `<div class="ai-box" id="ai-box">
      <p class="ai-line" id="ai-line">${url
        ? '<span class="dot is-wait"></span> عم نتأكد من السيرفر…'
        : '<span class="dot"></span> بلا سيرفر: التقسيم والألوان بيشتغلو، بس القطع بتكون تخمين والكلام بتكتبو إنت.'}</p>
      <details class="ai-more"${url ? '' : ''}>
        <summary>${url ? 'غيّر السيرفر' : 'وصّل سيرفر (حتى ينقرا الكلام وتطلع القطع أدق)'}</summary>
        <div class="ai-form">
          <input type="url" class="ai-input" id="ai-url" placeholder="https://…workers.dev" value="${url.replace(/"/g, '&quot;')}" dir="ltr" />
          <button type="button" class="tool-btn" id="ai-save">جرّب واحفظ</button>
        </div>
        <p class="hint">السيرفر هو ملف <code>server/worker.js</code> بالمشروع، بتنسخو لـ Cloudflare مرة وحدة (الخطوات بالـ README).</p>
      </details>
    </div>`;
  }

  async function checkServer(box) {
    const line = $('#ai-line', box);
    const url = server();
    if (!url) return false;
    const ok = await ping(url);
    line.innerHTML = ok
      ? '<span class="dot is-ok"></span> السيرفر موصول: رح ينقرا الكلام من الصورة، والقطع بتطلع أدق.'
      : '<span class="dot is-bad"></span> السيرفر ما ردّ. فيك تكمّل بلاه (تخمين)، أو تصلّح الرابط.';
    return ok;
  }

  function bindServerBox(box) {
    checkServer(box);
    $('#ai-save', box).addEventListener('click', async () => {
      const v = $('#ai-url', box).value.trim();
      setServer(v);
      $('#ai-line', box).innerHTML = '<span class="dot is-wait"></span> عم نجرّب…';
      if (v) await checkServer(box);
      else $('#ai-line', box).innerHTML = '<span class="dot"></span> بلا سيرفر.';
    });
  }

  /* أول ما تحط صورة: شو بدك تعمل فيها؟ */
  SBM.shotFlow = function (files) {
    const images = (files || []).filter((f) => f && f.type && f.type.startsWith('image/'));
    if (!images.length) {
      SBM.app.toast('هاد مش صورة. جرّب PNG أو JPG.');
      return;
    }
    const d = SBM.ui.dialog({
      title: 'صورة موقعك',
      html: `<p class="dlg-lead">${images.length > 1 ? `${images.length} صور، رح ينحطّو فوق بعض كصفحة وحدة. ` : ''}شو بدك تعمل فيها؟</p>
        <div class="choice">
          <button type="button" class="choice-card is-main" data-choice="blocks">
            <span class="choice-ic">${ic(ICON_BLOCKS)}</span>
            <strong>قسّمها لقطع جاهزة</strong>
            <span>الموقع بيقرا الصورة وبيعمل منها صفحة من القطع (شريط، واجهة، بطاقات...) بألوانك وكلامك. بعدها بتغيّر أي شي بكبسة.</span>
            <em>مستحسن</em>
          </button>
          <button type="button" class="choice-card" data-choice="image">
            <span class="choice-ic">${ic(ICON_PEN)}</span>
            <strong>عدّل عالصورة نفسها</strong>
            <span>الصورة بتضل متل ما هي، وبتغطّي، بتقص، وبتكتب فوقها.</span>
          </button>
        </div>
        ${serverBox()}`,
    });
    bindServerBox(d.body);
    d.body.addEventListener('click', (e) => {
      const c = e.target.closest('[data-choice]');
      if (!c) return;
      d.close();
      if (c.dataset.choice === 'blocks') analyze(images);
      else SBM.app.importToManual(images);
    });
  };

  /* ========== التحليل ========== */
  async function analyze(files) {
    const stop = new AbortController();
    const steps = [['read', 'قراية الصورة'], ['colors', 'ألوان موقعك'], ['split', 'تقسيم الصفحة'], ['ai', 'قراية كل قسم'], ['build', 'بناء الصفحة']];
    const d = SBM.ui.dialog({
      title: 'عم نقسم صورة موقعك',
      wide: true,
      onClose: () => stop.abort(),
      html: `<div class="prog">
        <div class="prog-shot" id="prog-shot"></div>
        <div class="prog-side">
          <ol class="prog-steps">${steps.map(([k, t]) => `<li data-step="${k}">${t}</li>`).join('')}</ol>
          <div class="prog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i id="prog-fill"></i></div>
          <p class="prog-note" id="prog-note" aria-live="polite"></p>
          <button type="button" class="tool-btn" id="prog-stop">وقّف</button>
        </div>
      </div>`,
    });
    const body = d.body;
    const step = (k) => {
      let done = true;
      body.querySelectorAll('[data-step]').forEach((li) => {
        const now = li.dataset.step === k;
        if (now) done = false;
        li.classList.toggle('is-now', now);
        li.classList.toggle('is-done', done && !now);
      });
    };
    const note = (t) => { $('#prog-note', body).textContent = t; };
    const bar = (p) => {
      $('#prog-fill', body).style.width = Math.round(p * 100) + '%';
      $('.prog-bar', body).setAttribute('aria-valuenow', Math.round(p * 100));
    };
    $('#prog-stop', body).addEventListener('click', () => { stop.abort(); d.close(); });

    try {
      /* 1. الصورة */
      step('read');
      bar(0.05);
      const imgs = [];
      for (const f of files) imgs.push(await loadImage(f));
      const full = stitch(imgs);
      const first = imgs[0];
      const mobile = first.naturalHeight / first.naturalWidth > 1.7 && first.naturalWidth <= 1400;
      const W = mobile ? 390 : Math.min(full.width, 1440);
      const pxToCss = W / full.width;

      const wk = document.createElement('canvas');
      wk.width = WK;
      wk.height = Math.max(1, Math.round(full.height * WK / full.width));
      const g = wk.getContext('2d', { willReadFrequently: true });
      g.drawImage(full, 0, 0, wk.width, wk.height);
      const data = g.getImageData(0, 0, wk.width, wk.height).data;
      /* الصورة الصغيرة وخطوط التقسيم فوقها (بنفس نسبة الصورة، حتى الخطوط تجي بمكانها) */
      $('#prog-shot', body).innerHTML = `<div class="prog-img"><img src="${wk.toDataURL('image/jpeg', 0.7)}" alt="صورة موقعك" /></div>`;

      /* 2. الألوان */
      step('colors');
      bar(0.12);
      const pal = paletteOf(data, wk.width, wk.height);
      note('هيدي ألوان موقعك:');
      $('#prog-note', body).insertAdjacentHTML('afterend', `<div class="prog-pal" aria-label="ألوان موقعك">${Object.values(pal).map((c) => `<i style="background:${c}" title="${c}"></i>`).join('')}</div>`);

      /* 3. التقسيم */
      step('split');
      bar(0.2);
      const rows = rowsOf(data, wk.width, wk.height);
      const segs = cutRows(rows);
      const shot = $('.prog-img', body);
      segs.slice(1).forEach((s) => shot.insertAdjacentHTML('beforeend', `<i class="prog-cut" style="top:${(s.y0 / wk.height) * 100}%"></i>`));
      note(`قسّمنا الصفحة لـ ${segs.length} أقسام.`);

      /* 4. كل قسم */
      step('ai');
      const style = {
        ...SBM.app.palette(),
        palette: 'custom',
        bg: pal.bg, surface: pal.surface, brand: pal.brand, btn: pal.btn, ink: pal.ink,
        width: W >= 1200 ? 1120 : 960,
      };
      const url = server();
      const useAI = url ? await ping(url) : false;
      let aiOk = 0;
      const blocks = [];
      for (let i = 0; i < segs.length; i++) {
        if (stop.signal.aborted) return;
        const s = segs[i];
        const y0 = Math.round(s.y0 * full.width / WK);
        const y1 = Math.min(full.height, Math.round(s.y1 * full.width / WK));
        const info = describe(s, rows, data, wk.width);
        const bgOpt = bgOption(info.bg, style);
        const h = (y1 - y0) * pxToCss;
        note(useAI ? `عم نقرا القسم ${i + 1} من ${segs.length}…` : `عم نخمّن القسم ${i + 1} من ${segs.length}…`);
        bar(0.25 + 0.65 * (i / segs.length));

        let r = null;
        if (useAI) {
          try { r = await askServer(url, crop(full, y0, y1), i, segs.length, stop.signal); } catch (e) { r = null; }
          if (r) aiOk++;
        }
        const gs = guess(i, segs.length, h, info, blocks[0] && blocks[0].type === 'nav', bgOpt);
        if (!r) r = { type: gs.type, variant: gs.variant, texts: {} };
        const opts = {};
        if (bgOpt && !['nav', 'footer'].includes(r.type)) opts.bg = bgOpt;
        if (r.type === 'footer' && bgOpt === 'ink') opts.bg = 'ink';
        /* عدد الأعمدة منتركو «تلقائي»: البطاقات بتترتّب لحالها، والتخمين ممكن يغلط */
        blocks.push({ id: 'b' + Date.now().toString(36) + i, type: r.type, variant: r.variant, hidden: false, texts: r.texts, opts });
      }

      /* 5. المشروع الجديد */
      step('build');
      bar(0.95);
      note('عم نبني صفحتك…');
      const blob = await toBlob(full, 'image/webp', 0.86);
      const src = SBM.assets.add(blob);
      const Hcss = Math.round(full.height * pxToCss);
      const data2 = {
        v: 3,
        mode: 'ready',
        source: { src, w: W, h: Hcss },
        ready: { blocks, style, device: mobile ? 'mobile' : 'desktop' },
        manual: {
          w: W, h: Math.min(20000, Hcss), bg: '#ffffff',
          els: [{ id: 'e' + Date.now().toString(36), kind: 'image', base: true, locked: true, n: 1, fill: '', stroke: pal.ink, strokeW: 0, radius: 0, shadow: 'none', opacity: 100, hidden: false, src, fit: 'fill', x: 0, y: 0, w: W, h: Hcss }],
        },
      };
      await SBM.assets.ready;
      SBM.app.flush();
      SBM.projects.create('من صورة موقعك', data2);
      try { sessionStorage.setItem('sbm.analyzed', JSON.stringify({ n: blocks.length, ai: aiOk, useAI })); } catch (e) { /* ولا شي */ }
      bar(1);
      location.reload();
    } catch (e) {
      console.error(e);
      note('صار في مشكلة بقراية الصورة. جرّب صورة تانية (PNG أو JPG).');
    }
  }

  /* للتجربة بس: منقدر نجرّب التقسيم والألوان من الـ console بلا ما ينعمل مشروع */
  SBM.analyzer = {
    async inspect(file) {
      const full = stitch([await loadImage(file)]);
      const wk = document.createElement('canvas');
      wk.width = WK;
      wk.height = Math.round(full.height * WK / full.width);
      const g = wk.getContext('2d', { willReadFrequently: true });
      g.drawImage(full, 0, 0, wk.width, wk.height);
      const data = g.getImageData(0, 0, wk.width, wk.height).data;
      const rows = rowsOf(data, wk.width, wk.height);
      const k = full.width / WK;
      return {
        palette: paletteOf(data, wk.width, wk.height),
        sections: cutRows(rows).map((s) => [Math.round(s.y0 * k), Math.round(s.y1 * k)]),
      };
    },
  };

  /* بعد ما ينعمل المشروع والصفحة تفتح من جديد: رسالة بتشرح شو صار */
  window.addEventListener('load', () => {
    let info = null;
    try { info = JSON.parse(sessionStorage.getItem('sbm.analyzed')); sessionStorage.removeItem('sbm.analyzed'); } catch (e) { /* ولا شي */ }
    if (!info || !SBM.app) return;
    const how = info.useAI
      ? (info.ai === info.n ? 'والكلام انقرا من الصورة.' : `والكلام انقرا من ${info.ai} أقسام (الباقي تخمين).`)
      : 'القطع تخمين والكلام بتكتبو إنت (بلا سيرفر).';
    setTimeout(() => SBM.app.toast(`عملنا صفحتك من ${info.n} قطع بألوان موقعك، ${how} كبسة على أي قسم بتغيّرو.`), 400);
  });
})();
