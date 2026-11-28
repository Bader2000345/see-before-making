/* ========== مساحة العمل: المنطق ==========
   فيها طريقتين:
   - جاهز: قطع جاهزة (كل وحدة إلها كذا شكل) بتركّب منها صفحة، وبتتحكّم بكل قسم.
   - يدوي: صفحة فاضية بترسم عليها (المنطق بـ manual.js).
   state = كل شي. بينحفظ بالمتصفح (localStorage)، فإذا سكّرت ورجعت بتلاقي تصميمك. */
(function () {
  'use strict';

  const { BLOCKS, ORDER, STARTER, PALETTES, FONTS } = window.SBM;
  const MINI_WIDTH = 760; // عرض الصفحة جوّا القطعة قبل ما تصغر
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* الشكل الأصلي. headFont فاضي = نفس خط الكلام */
  const DEFAULT_STYLE = {
    palette: 'lavender',
    bg: '#f7f6fc', surface: '#ffffff', brand: '#a19ce4', btn: '#1c1938', ink: '#1c1938',
    font: 'Readex Pro', headFont: '', headWeight: 700, h1: 48, body: 17, lh: 1.6,
    space: 16, radius: 16, width: 960,
    btnShape: 'round', btnKind: 'solid', card: 'border',
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const els = {
    workspace: $('#workspace'),
    canvas: $('#canvas'),
    stage: $('#stage'),
    page: $('#page'),
    mWrap: $('#m-wrap'),
    panel: $('.panel'),
    readyPanel: $('#ready-panel'),
    manualPanel: $('#manual-panel'),
    tiles: $('#tiles'),
    sectionCtl: $('#section-ctl'),
    palettes: $('#palettes'),
    fontSelect: $('#font-select'),
    order: $('#order-list'),
    toast: $('#toast'),
    btn3d: $('#btn-3d'),
    btnCompare: $('#btn-compare'),
  };

  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON = {
    up: svg('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>'),
    down: svg('<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>'),
    eye: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'),
    trash: svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  };

  /* ========== الحالة والحفظ ========== */
  let uid = 0;
  const newId = () => 'b' + Date.now().toString(36) + (uid++).toString(36);
  const newBlock = (type, variant = 0) => ({ id: newId(), type, variant, hidden: false, texts: {}, opts: {} });
  const starter = () => STARTER.map((type) => newBlock(type));
  const freshManual = () => ({ w: 1280, h: 900, bg: '#ffffff', els: [] });

  /* المشروع اللي انفتح مع الصفحة: كل الحفظ بيروح لعندو */
  const PROJECT_ID = window.SBM.projects.current().id;

  let state = load() || {
    v: 3,
    mode: 'ready',
    ready: { blocks: starter(), style: { ...DEFAULT_STYLE }, device: 'desktop' },
    manual: freshManual(),
  };
  const R = () => state.ready;
  let selected = null;
  let is3d = false;

  function parse(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    return t.content;
  }

  function normBlock(b) {
    const max = BLOCKS[b.type].variants.length - 1;
    return {
      id: b.id || newId(),
      type: b.type,
      variant: Math.max(0, Math.min(max, b.variant | 0)),
      hidden: !!b.hidden,
      texts: b.texts && typeof b.texts === 'object' ? b.texts : {},
      opts: b.opts && typeof b.opts === 'object' ? b.opts : {},
    };
  }

  /* الإصدار 2 كان يحفظ كل القسم كـ HTML. هلّق منحفظ الكلام بس، بمفاتيح.
     منقرا الكلام القديم بالترتيب، ومنحطو على مفاتيح الشكل الأول (نفس الترتيب) */
  function migrateV2(b) {
    const nb = normBlock({ ...b, variant: 0 });
    if (b.html) {
      const old = $$('[data-ce]', parse(b.html)).map((n) => n.textContent);
      const keys = $$('[data-ce]', parse(BLOCKS[b.type].variants[0].html())).map((n) => n.dataset.ce);
      if (old.length === keys.length) keys.forEach((k, i) => { nb.texts[k] = old[i]; });
    }
    return nb;
  }

  function load() {
    try {
      const s = window.SBM.projects.load(); // التصميم تبع المشروع المفتوح
      if (!s) return null;
      const valid = (b) => b && BLOCKS[b.type];
      if (s.v === 3 && s.ready && s.manual) {
        s.ready.blocks = (s.ready.blocks || []).filter(valid).map(normBlock);
        s.ready.style = { ...DEFAULT_STYLE, ...s.ready.style };
        s.ready.device = s.ready.device === 'mobile' ? 'mobile' : 'desktop';
        if (!Array.isArray(s.manual.els)) s.manual = freshManual();
        s.mode = s.mode === 'manual' ? 'manual' : 'ready';
        return s;
      }
      if (Array.isArray(s.blocks) && s.style) {
        return {
          v: 3,
          mode: 'ready',
          ready: { blocks: s.blocks.filter(valid).map(migrateV2), style: { ...DEFAULT_STYLE, ...s.style }, device: s.device === 'mobile' ? 'mobile' : 'desktop' },
          manual: freshManual(),
        };
      }
    } catch (e) { /* أول مرة، أو المتصفح مانع الحفظ */ }
    return null;
  }

  let saveTimer = null;
  let warned = false;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 250);
    if (els.btnCompare) els.btnCompare.hidden = !hasOriginal();
  }

  /* الحفظ هلّق (مش بعد 250). منستعملو كمان قبل ما نسكّر الصفحة أو نفتح مشروع تاني */
  function flush() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (window.SBM.projects.saveTo(PROJECT_ID, state)) {
      if (window.SBM.ui) window.SBM.ui.saved();
    } else if (!warned) {
      warned = true;
      toast('التخزين بالمتصفح امتلى. آخر تغييراتك ما انحفظت.');
    }
  }

  /* في صورة أصلية نقارن فيها؟ (صورة موقعك بـ«يدوي»، أو الصورة اللي انعمل منها التصميم) */
  const hasOriginal = () => !!(state.source && state.source.src) || state.manual.els.some((o) => o.base && !o.hidden);

  /* ========== الألوان: لون الكتابة لحالو حسب الخلفية ========== */
  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const x = luminance(a);
    const y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  function textOn(bg, preferred) {
    if (preferred && contrast(preferred, bg) >= 4.5) return preferred;
    return contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111';
  }

  /* ========== الشكل: من الإعدادات لمتغيرات CSS ========== */
  function applyStyle() {
    const s = R().style;
    const v = els.workspace.style;
    const set = (k, val) => v.setProperty(k, val);
    /* شكل الأزرار والبطاقات: خصائص data-*، و blocks.css بيقراها */
    els.workspace.dataset.btnShape = s.btnShape;
    els.workspace.dataset.btnKind = s.btnKind;
    els.workspace.dataset.card = s.card;
    set('--p-font-h', `'${s.headFont || s.font}', 'Segoe UI', Tahoma, sans-serif`);
    set('--p-h-weight', s.headWeight);
    set('--p-lh', s.lh);
    loadFont(s.headFont);
    set('--p-bg', s.bg);
    set('--p-surface', s.surface);
    set('--p-brand', s.brand);
    set('--p-btn', s.btn);
    set('--p-ink', s.ink);
    /* نسخ «بصفر» ما بتتغيّر جوّا الأقسام، حتى قسم يقدر يقلب ألوانو */
    set('--p-bg0', s.bg);
    set('--p-surface0', s.surface);
    set('--p-brand0', s.brand);
    set('--p-ink0', s.ink);
    set('--p-btn-ink', textOn(s.btn, s.bg));
    set('--p-brand-ink', textOn(s.brand, s.ink));
    set('--p-font', `"${s.font}", "Segoe UI", Tahoma, sans-serif`);
    set('--p-h1', s.h1 + 'px');
    set('--p-body', s.body + 'px');
    set('--p-space', s.space + 'px');
    set('--p-radius', s.radius + 'px');
    set('--p-width', s.width + 'px');
    loadFont(s.font);
  }

  const loadedFonts = new Set(['Readex Pro']);
  function loadFont(name) {
    if (!name || loadedFonts.has(name)) return;
    const f = FONTS.find((x) => x.name === name);
    if (!f) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.crossOrigin = 'anonymous';
    link.href = `https://fonts.googleapis.com/css2?family=${f.q}&display=swap`;
    document.head.appendChild(link);
    loadedFonts.add(name);
  }

  function syncControls() {
    const s = R().style;
    $$('[data-key]').forEach((input) => { input.value = s[input.dataset.key]; });
    $$('[data-out]').forEach((out) => { out.textContent = s[out.dataset.out] + (out.dataset.unit ?? 'px'); });
    $$('.palette').forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.id === s.palette)));
    $$('[data-skey]').forEach((b) => b.setAttribute('aria-pressed', String(String(s[b.dataset.skey]) === b.dataset.v)));
  }

  /* ========== جاهز: رسم الصفحة ========== */
  function optAttrs(o) {
    return [
      o.bg && `data-bg="${o.bg}"`,
      o.align && `data-align="${o.align}"`,
      o.pad && `data-pad="${o.pad}"`,
      o.width && `data-width="${o.width}"`,
      o.cols && `data-cols="${o.cols}"`,
      o.flip && 'data-flip',
    ].filter(Boolean).join(' ');
  }

  function render() {
    const page = els.page;
    const blocks = R().blocks;
    if (!blocks.length) {
      page.innerHTML = `<div class="page-empty">
        <strong>الصفحة فاضية</strong>
        <span>اختار قطع من اللوحة، أو ابدأ من نموذج جاهز.</span>
        <button type="button" class="tool-btn" data-act="starter">ابدأ من نموذج</button>
      </div>`;
      renderOrder();
      renderSection();
      return;
    }

    page.innerHTML = blocks.map((b, i) => {
      const cls = ['blk'];
      if (b.hidden) cls.push('is-hidden');
      if (b.id === selected) cls.push('is-selected');
      const style = `--i:${i}${b.opts.cols ? `;--cols:${b.opts.cols}` : ''}`;
      return `<div class="${cls.join(' ')}" data-id="${b.id}" ${optAttrs(b.opts)} style="${style}">${tools(b, i)}${BLOCKS[b.type].variants[b.variant].html()}</div>`;
    }).join('');

    /* الكلام اللي كتبتو إنت بيرجع لمكانو حسب المفتاح */
    blocks.forEach((b) => {
      const el = blockEl(b.id);
      if (!el) return;
      $$('[data-ce]', el).forEach((n) => {
        const t = b.texts[n.dataset.ce];
        if (t != null) n.textContent = t;
      });
    });

    setEditable(!is3d);
    renderOrder();
    renderSection();
  }

  function tools(b, i) {
    const name = BLOCKS[b.type].name;
    const first = neighbor(i, -1) < 0;
    const last = neighbor(i, 1) < 0;
    return `<div class="blk-tools">
      <span class="blk-name">${name}</span>
      <button type="button" data-act="up" aria-label="طلّع ${name} لفوق" ${first ? 'disabled' : ''}>${ICON.up}</button>
      <button type="button" data-act="down" aria-label="نزّل ${name} لتحت" ${last ? 'disabled' : ''}>${ICON.down}</button>
      <button type="button" data-act="dup" aria-label="نسخة من ${name}">${ICON.copy}</button>
      <button type="button" data-act="del" aria-label="احذف ${name}">${ICON.trash}</button>
    </div>`;
  }

  /* أقرب قسم ظاهر فوق (-1) أو تحت (1). بالصفحة منتخطّى المخبّى */
  function neighbor(i, dir) {
    const blocks = R().blocks;
    for (let j = i + dir; j >= 0 && j < blocks.length; j += dir) {
      if (!blocks[j].hidden) return j;
    }
    return -1;
  }

  function setEditable(on) {
    $$('[data-ce]', els.page).forEach((el) => {
      if (!on) { el.removeAttribute('contenteditable'); return; }
      try { el.contentEditable = 'plaintext-only'; } catch (e) { el.contentEditable = 'true'; }
      el.spellcheck = false;
    });
  }

  function renderOrder() {
    const blocks = R().blocks;
    if (!blocks.length) {
      els.order.innerHTML = '<li class="hint">ما في أقسام بعد. زيد من «القطع».</li>';
      return;
    }
    const n = blocks.length;
    els.order.innerHTML = blocks.map((b, i) => {
      const name = BLOCKS[b.type].name;
      const cls = ['order-item'];
      if (b.hidden) cls.push('is-hidden');
      if (b.id === selected) cls.push('is-selected');
      return `<li class="${cls.join(' ')}" data-id="${b.id}">
        <button type="button" class="order-name" data-act="sel">${name}</button>
        <button type="button" class="icon-btn" data-act="up" aria-label="طلّع ${name} لفوق" ${i === 0 ? 'disabled' : ''}>${ICON.up}</button>
        <button type="button" class="icon-btn" data-act="down" aria-label="نزّل ${name} لتحت" ${i === n - 1 ? 'disabled' : ''}>${ICON.down}</button>
        <button type="button" class="icon-btn" data-act="hide" aria-pressed="${b.hidden}" aria-label="${b.hidden ? 'بيّن' : 'خبّي'} ${name}">${b.hidden ? ICON.eyeOff : ICON.eye}</button>
        <button type="button" class="icon-btn" data-act="del" aria-label="احذف ${name}">${ICON.trash}</button>
      </li>`;
    }).join('');
  }

  /* ========== جاهز: القطع باللوحة (3D) ========== */
  function tileHTML(type, v, pressed) {
    const d = BLOCKS[type];
    const name = d.variants[v].name;
    const pick = pressed !== undefined;
    return `<button type="button" class="tile" data-type="${type}" data-variant="${v}" aria-label="${pick ? 'الشكل' : 'زيد ' + d.name}: ${name}"${pick ? ` aria-pressed="${pressed}"` : ''}>
      <span class="tile-3d" aria-hidden="true"><span class="mini-stage"><span class="pv" inert>${d.variants[v].html()}</span></span></span>
      <span class="tile-name" aria-hidden="true">${name}</span>
    </button>`;
  }

  function renderTiles() {
    els.tiles.innerHTML = ORDER.map((type) => {
      const d = BLOCKS[type];
      const n = d.variants.length;
      const count = n === 1 ? 'شكل واحد' : n === 2 ? 'شكلين' : `${n} أشكال`;
      return `<div class="tile-group">
        <h4>${d.name} <small>${count}</small></h4>
        <div class="tiles">${d.variants.map((_, i) => tileHTML(type, i)).join('')}</div>
      </div>`;
    }).join('');
    fitTiles();
  }

  /* الصفحة المصغّرة لازم تعبّي عرض القطعة بالزبط */
  function fitTiles() {
    $$('.tiles', els.panel).forEach((t) => {
      const f = $('.tile-3d', t);
      if (f && f.clientWidth) t.style.setProperty('--mini-s', (f.clientWidth / MINI_WIDTH).toFixed(4));
    });
  }

  function renderPalettes() {
    els.palettes.innerHTML = PALETTES.map((p) => `<button type="button" class="palette" data-id="${p.id}" aria-pressed="false">
      <span class="palette-sw" aria-hidden="true"><i style="background:${p.bg}"></i><i style="background:${p.brand}"></i><i style="background:${p.btn}"></i><i style="background:${p.ink}"></i></span>
      ${p.name}
    </button>`).join('');
  }

  function renderFonts() {
    const opts = FONTS.map((f) => `<option value="${f.name}">${f.label}</option>`).join('');
    els.fontSelect.innerHTML = opts;
    const head = $('#head-font-select');
    if (head) head.innerHTML = '<option value="">نفس خط الكلام</option>' + opts;
  }

  /* ========== جاهز: تبويب «القسم» ========== */
  function renderSection() {
    const b = R().blocks.find((x) => x.id === selected);
    if (!b) {
      els.sectionCtl.innerHTML = '<p class="hint">اكبس على أي قسم بالصفحة لتتحكّم فيه هون: شكلو، خلفيتو، محاذاتو، مسافاتو، وعدد أعمدتو.</p>';
      return;
    }
    const d = BLOCKS[b.type];
    const el = blockEl(b.id);
    const o = b.opts;
    const chips = (key, list) => `<div class="chips" role="group">${list.map(([v, n]) =>
      `<button type="button" class="chip" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key] || '') === v}">${n}</button>`).join('')}</div>`;

    els.sectionCtl.innerHTML = `<div class="insp">
      <div class="sec-title">
        <strong>${d.name}</strong>
        <span class="icon-row">
          <button type="button" class="icon-btn" data-act="dup" aria-label="نسخة من القسم" title="نسخة">${ICON.copy}</button>
          <button type="button" class="icon-btn" data-act="del" aria-label="احذف القسم" title="احذف">${ICON.trash}</button>
        </span>
      </div>
      ${d.variants.length > 1 ? `<div class="ctl-group"><h3>الشكل</h3><div class="tiles">${d.variants.map((_, i) => tileHTML(b.type, i, i === b.variant)).join('')}</div>
        <p class="hint">الكلام اللي كتبتو بينتقل معك للشكل الجديد.</p></div>` : ''}
      <div class="ctl-group"><h3>الخلفية</h3>${chips('bg', [['', 'عادية'], ['surface', 'فاتحة'], ['brand', 'ملوّنة'], ['grad', 'متدرّجة'], ['ink', 'عكسية']])}</div>
      <div class="ctl-group adv"><h3>المحاذاة</h3>${chips('align', [['', 'حسب الشكل'], ['start', 'يمين'], ['center', 'بالنص']])}</div>
      <div class="ctl-group adv"><h3>المسافة فوق وتحت</h3>${chips('pad', [['s', 'صغيرة'], ['', 'وسط'], ['l', 'كبيرة']])}</div>
      <div class="ctl-group adv"><h3>عرض المحتوى</h3>${chips('width', [['narrow', 'ضيّق'], ['', 'عادي'], ['wide', 'عريض'], ['full', 'كامل']])}</div>
      ${el && $('.b-grid', el) ? `<div class="ctl-group adv"><h3>عدد الأعمدة</h3>${chips('cols', [['', 'تلقائي'], ['2', '2'], ['3', '3'], ['4', '4']])}</div>` : ''}
      ${el && $('.b-split', el) ? `<label class="check-row adv"><input type="checkbox" data-flip ${o.flip ? 'checked' : ''} /> اقلب الصورة للجهة التانية</label>` : ''}
      <p class="hint simple-only">بدك تتحكّم أكتر (المحاذاة، المسافات، الأعمدة)؟ شغّل «متقدّم» فوق.</p>
    </div>`;
    fitTiles();
  }

  function onSectionClick(e) {
    const b = R().blocks.find((x) => x.id === selected);
    if (!b) return;
    const tile = e.target.closest('.tile');
    const chip = e.target.closest('[data-opt]');
    const act = e.target.closest('[data-act]');
    let again = null;
    if (tile) {
      b.variant = Number(tile.dataset.variant);
      again = `.tile[data-variant="${b.variant}"]`;
    } else if (chip) {
      const key = chip.dataset.opt;
      if (chip.dataset.v) b.opts[key] = chip.dataset.v; else delete b.opts[key];
      again = `[data-opt="${key}"][data-v="${chip.dataset.v}"]`;
    } else if (act) {
      act.dataset.act === 'dup' ? duplicateBlock(b.id) : doAct('del', b.id, 'section');
      return;
    } else {
      return;
    }
    render();
    save();
    const btn = again && $(again, els.sectionCtl);
    if (btn) btn.focus({ preventScroll: true });
  }

  function onSectionChange(e) {
    const b = R().blocks.find((x) => x.id === selected);
    if (!b || !e.target.matches('[data-flip]')) return;
    if (e.target.checked) b.opts.flip = true; else delete b.opts.flip;
    render();
    save();
  }

  /* ========== جاهز: الأفعال ========== */
  function addBlock(type, variant) {
    const blocks = R().blocks;
    const b = newBlock(type, variant);
    let at = blocks.length;
    if (type === 'nav') {
      at = 0; // الشريط دايمًا فوق
    } else if (type !== 'footer') {
      const f = blocks.map((x) => x.type).lastIndexOf('footer');
      if (f >= 0) at = f; // قبل الفوتر
    }
    blocks.splice(at, 0, b);
    selected = b.id;
    render();
    save();
    dropIn(b.id);
    toast(`نزل «${BLOCKS[type].name}: ${BLOCKS[type].variants[variant].name}»`);
  }

  function dropIn(id) {
    const el = blockEl(id);
    if (!el) return;
    el.classList.add('is-new');
    el.addEventListener('animationend', () => el.classList.remove('is-new'), { once: true });
    el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  }

  function duplicateBlock(id) {
    const blocks = R().blocks;
    const i = blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const copy = { ...JSON.parse(JSON.stringify(blocks[i])), id: newId() };
    blocks.splice(i + 1, 0, copy);
    selected = copy.id;
    render();
    save();
    dropIn(copy.id);
  }

  function doAct(action, id, from) {
    const blocks = R().blocks;
    if (action === 'starter') {
      R().blocks = starter();
      render();
      save();
      return;
    }

    const i = blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const b = blocks[i];
    const name = BLOCKS[b.type].name;

    if (action === 'sel') {
      select(id, true);
      return;
    }
    if (action === 'dup') {
      duplicateBlock(id);
      return;
    }

    if (action === 'up' || action === 'down') {
      const dir = action === 'up' ? -1 : 1;
      const j = from === 'page' ? neighbor(i, dir) : i + dir;
      if (j < 0 || j >= blocks.length) return;
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    } else if (action === 'hide') {
      b.hidden = !b.hidden;
    } else if (action === 'del') {
      blocks.splice(i, 1);
      if (selected === id) selected = null;
      toast(`انحذف «${name}»`, 'رجّعو', () => {
        R().blocks.splice(Math.min(i, R().blocks.length), 0, b);
        render();
        save();
      });
    }

    render();
    save();

    /* الكيبورد بيضل عنفس الزر بعد ما ترسم من جديد */
    const box = from === 'page' ? blockEl(id) : els.order.querySelector(`[data-id="${id}"]`);
    const again = box && box.querySelector(`[data-act="${action}"]:not(:disabled)`);
    if (again && action !== 'del') again.focus({ preventScroll: true });
    if (from === 'page' && action !== 'del') select(id, true);
  }

  function select(id, scroll) {
    selected = id;
    $$('.blk', els.page).forEach((el) => el.classList.toggle('is-selected', el.dataset.id === id));
    $$('.order-item', els.order).forEach((el) => el.classList.toggle('is-selected', el.dataset.id === id));
    renderSection();
    if (scroll) {
      const el = blockEl(id);
      if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  function blockEl(id) {
    return els.page.querySelector(`.blk[data-id="${id}"]`);
  }

  function newPage() {
    if (!R().blocks.length) return;
    const old = R().blocks;
    R().blocks = [];
    selected = null;
    render();
    save();
    toast('صفحة جديدة', 'رجّع القديمة', () => {
      R().blocks = old;
      render();
      save();
    });
  }

  function setDevice(device) {
    R().device = device;
    els.stage.dataset.device = device;
    syncDeviceButtons();
    save();
  }

  function syncDeviceButtons() {
    const device = state.mode === 'manual' ? (state.manual.w <= 420 ? 'mobile' : 'desktop') : R().device;
    $$('.seg [data-device]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.device === device)));
  }

  function set3d(on) {
    if (on) {
      /* الصفحة بتميل حوالين نص الشي اللي عم تشوفو هلّق، فبتضل قدّامك */
      const c = els.canvas.getBoundingClientRect();
      const p = els.page.getBoundingClientRect();
      els.page.style.setProperty('--oy', Math.round(c.top + els.canvas.clientHeight / 2 - p.top) + 'px');
    }
    is3d = on;
    els.canvas.classList.toggle('is-3d', on);
    els.btn3d.setAttribute('aria-pressed', String(on));
    setEditable(!on);
  }

  /* ========== جاهز / يدوي ========== */
  const manual = window.SBM.createManual({
    get: () => state.manual,
    save,
    toast,
    textOn,
    loadFont,
    fonts: FONTS,
    palette: () => R().style,
    isActive: () => state.mode === 'manual',
    onResize: () => syncDeviceButtons(),
    /* أرقام الصور المستعملة بكل المشاريع + المشروع المفتوح هلّق (حتى لو لسا ما انحفظ) */
    allRefs: () => window.SBM.projects.allRefs(JSON.stringify(state)),
  });

  function setMode(mode) {
    if (is3d) set3d(false);
    if (manual.is3d()) manual.set3d(false);
    els.btn3d.setAttribute('aria-pressed', 'false');
    state.mode = mode;
    els.workspace.dataset.mode = mode;
    els.canvas.hidden = mode !== 'ready';
    els.mWrap.hidden = mode !== 'manual';
    els.readyPanel.hidden = mode !== 'ready';
    els.manualPanel.hidden = mode !== 'manual';
    $$('.mode-switch [data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    if (mode === 'manual') manual.activate(); else manual.deactivate();
    syncDeviceButtons();
    fitTiles();
    save();
  }

  /* ========== الصورة ==========
     makeImage بترجّع شو لازم نصوّر (العنصر، الخلفية، الخيارات) وشو نعمل قبل وبعد */
  function makeImage() {
    let t;
    if (state.mode === 'manual') {
      const was3d = manual.is3d();
      t = manual.exportTarget();
      const { before, after } = t;
      t.before = () => { if (was3d) manual.set3d(false); before(); };
      t.after = () => { after(); if (was3d) manual.set3d(true); };
    } else {
      const was3d = is3d;
      t = {
        node: els.page,
        bg: R().style.bg,
        options: { filter: (n) => !(n.classList && n.classList.contains('blk-tools')) },
        before() {
          if (was3d) set3d(false);
          if (document.activeElement && els.page.contains(document.activeElement)) document.activeElement.blur();
          els.page.classList.add('is-exporting');
          /* الصورة دايمًا بعرض ثابت (كمبيوتر أو جوال)، مش بعرض نافذتك */
          els.stage.style.width = exportWidth() + 'px';
          els.stage.style.maxWidth = 'none';
        },
        after() {
          els.stage.style.width = '';
          els.stage.style.maxWidth = '';
          els.page.classList.remove('is-exporting');
          if (was3d) set3d(true);
        },
      };
    }
    return t;
  }

  /* بيرسم التصميم على canvas. scale = الدقة (1، 2، 3). ui.js بيستعملو للتصدير و«قبل / بعد» */
  async function capture(scale = 2) {
    if (!window.htmlToImage) throw new Error('no-lib');
    const t = makeImage();
    t.before();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      return await window.htmlToImage.toCanvas(t.node, { pixelRatio: scale, backgroundColor: t.bg, ...t.options });
    } finally {
      t.after();
    }
  }

  const isEmpty = () => (state.mode === 'manual' ? manual.isEmpty() : !R().blocks.some((b) => !b.hidden));

  /* عرض صورة «جاهز»: جوال 390، كمبيوتر 1280 (أو عرض صورة موقعك الأصلية، حتى «قبل / بعد» يتطابقو) */
  const exportWidth = () => (R().device === 'mobile' ? 390 : Math.max(1024, (state.source && state.source.w) || 1280));

  /* الصورة الأصلية (للمقارنة): اللي انعمل منها التصميم، أو صور موقعك بـ«يدوي» */
  async function original() {
    if (state.mode === 'manual' && state.manual.els.some((o) => o.base && !o.hidden)) return manual.originalCanvas();
    if (state.source && state.source.src) {
      const url = window.SBM.assets.url(state.source.src);
      if (!url) return null;
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return c;
    }
    if (state.manual.els.some((o) => o.base && !o.hidden)) return manual.originalCanvas();
    return null;
  }

  /* ========== الرسالة الصغيرة ========== */
  let toastTimer;
  function toast(msg, actionLabel, onAction) {
    const t = els.toast;
    t.textContent = '';
    const span = document.createElement('span');
    span.textContent = msg;
    t.appendChild(span);
    if (actionLabel) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionLabel;
      b.addEventListener('click', () => { onAction(); hideToast(); });
      t.appendChild(b);
    }
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, actionLabel ? 6000 : 2600);
  }

  function hideToast() {
    els.toast.classList.remove('is-on');
  }

  /* ========== التبويبات (لكل مجموعة لحالها) ========== */
  function initTabs(list) {
    const tabs = $$('[role="tab"]', list);
    const show = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      fitTiles();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      /* بالعربي اليسار = اللي بعدو */
      t.addEventListener('keydown', (e) => {
        const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        show(tabs[(i + step + tabs.length) % tabs.length], true);
      });
    });
    return { show: (id) => show(tabs.find((t) => t.id === id)) };
  }

  /* ========== ربط الأحداث ========== */
  function bind() {
    const readyTabs = initTabs($('#ready-panel .tabs'));
    initTabs($('#manual-panel .tabs'));

    /* جاهز / يدوي */
    $$('.mode-switch [data-mode]').forEach((b) => b.addEventListener('click', () => {
      if (state.mode !== b.dataset.mode) setMode(b.dataset.mode);
    }));

    /* القطع */
    els.tiles.addEventListener('click', (e) => {
      const tile = e.target.closest('.tile');
      if (tile) addBlock(tile.dataset.type, Number(tile.dataset.variant));
    });

    /* الصفحة: أدوات القسم، واختيارو */
    els.page.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const blk = e.target.closest('.blk');
      if (btn) {
        doAct(btn.dataset.act, blk && blk.dataset.id, 'page');
        return;
      }
      if (blk && !is3d) {
        select(blk.dataset.id, false);
        /* إذا ما كبست على كلام (يعني مش عم تكتب)، افتح تبويب «القسم» */
        if (!e.target.closest('[data-ce]')) readyTabs.show('tab-section');
      }
    });

    /* الكتابة: منحفظ الكلام بمفتاحو */
    els.page.addEventListener('input', (e) => {
      const n = e.target.closest('[data-ce]');
      const blk = e.target.closest('.blk');
      const b = blk && R().blocks.find((x) => x.id === blk.dataset.id);
      if (!n || !b) return;
      b.texts[n.dataset.ce] = n.textContent;
      save();
    });

    /* Enter بيخلّص الكتابة بدل ما يعمل سطر جديد */
    els.page.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.closest('[data-ce]')) {
        e.preventDefault();
        e.target.blur();
      }
    });

    els.canvas.addEventListener('click', (e) => {
      if (e.target === els.canvas || e.target === els.stage) select(null, false);
    });

    els.sectionCtl.addEventListener('click', onSectionClick);
    els.sectionCtl.addEventListener('change', onSectionChange);

    els.order.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const item = e.target.closest('.order-item');
      if (btn && item) doAct(btn.dataset.act, item.dataset.id, 'order');
    });

    /* الألوان الجاهزة */
    els.palettes.addEventListener('click', (e) => {
      const btn = e.target.closest('.palette');
      if (!btn) return;
      const p = PALETTES.find((x) => x.id === btn.dataset.id);
      Object.assign(R().style, { palette: p.id, bg: p.bg, surface: p.surface, brand: p.brand, btn: p.btn, ink: p.ink });
      applyStyle();
      syncControls();
      save();
    });

    /* الألوان والخط والقياسات */
    $$('[data-key]').forEach((input) => {
      input.addEventListener('input', () => {
        const key = input.dataset.key;
        R().style[key] = input.type === 'range' || 'num' in input.dataset ? Number(input.value) : input.value;
        if (input.type === 'color') R().style.palette = 'custom';
        applyStyle();
        syncControls();
        save();
      });
    });

    /* أزرار الخيارات (شكل الأزرار، نوعها، البطاقات) */
    els.readyPanel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-skey]');
      if (!b) return;
      R().style[b.dataset.skey] = b.dataset.v;
      applyStyle();
      syncControls();
      save();
    });

    $('#btn-reset-style').addEventListener('click', () => {
      R().style = { ...DEFAULT_STYLE };
      applyStyle();
      syncControls();
      save();
      toast('رجع الشكل الأصلي');
    });

    /* الشريط فوق: بيشتغل عالطريقة اللي إنت فيها */
    $$('.seg [data-device]').forEach((b) => b.addEventListener('click', () => {
      if (state.mode === 'manual') {
        manual.setDevice(b.dataset.device);
        syncDeviceButtons();
      } else {
        setDevice(b.dataset.device);
      }
    }));
    els.btn3d.addEventListener('click', () => {
      if (state.mode === 'manual') {
        manual.set3d(!manual.is3d());
        els.btn3d.setAttribute('aria-pressed', String(manual.is3d()));
      } else {
        set3d(!is3d);
      }
    });
    $('#btn-export').addEventListener('click', () => window.SBM.ui.openExport());
    els.btnCompare.addEventListener('click', () => window.SBM.ui.openCompare());
    $('#btn-new').addEventListener('click', () => (state.mode === 'manual' ? manual.newPage() : newPage()));

    if ('ResizeObserver' in window) new ResizeObserver(fitTiles).observe(els.panel);

    /* قبل ما تسكّر الصفحة (أو تفتح مشروع تاني) منحفظ فورًا */
    window.addEventListener('pagehide', flush);

    /* ========== صورة موقعك: زر، أو لصق (Ctrl+V)، أو سحب ==========
       من أي طريقة: analyze.js بيسألك: «قسّمها لقطع» ولا «عدّل عالصورة نفسها» */
    const importAll = (files) => window.SBM.shotFlow(files);

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-shot]')) return;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.addEventListener('change', () => importAll([...input.files]));
      input.click();
    });

    document.addEventListener('paste', (e) => {
      const t = e.target;
      if (t.closest && t.closest('input, textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')) return;
      const files = e.clipboardData ? [...e.clipboardData.items].filter((i) => i.kind === 'file').map((i) => i.getAsFile()) : [];
      if (!files.some((f) => f && f.type.startsWith('image/'))) return;
      e.preventDefault();
      importAll(files);
    });

    let dragDepth = 0;
    const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    els.workspace.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      dragDepth++;
      els.workspace.classList.add('is-drop');
    });
    els.workspace.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    els.workspace.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) els.workspace.classList.remove('is-drop');
    });
    els.workspace.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      els.workspace.classList.remove('is-drop');
      importAll([...e.dataTransfer.files]);
    });
  }

  /* ========== اللي بيستعملوه الملفات التانية (ui.js و analyze.js) ========== */
  window.SBM.app = {
    state: () => state,
    flush,
    toast,
    capture,
    original,
    isEmpty,
    hasOriginal,
    setMode: (m) => { if (state.mode !== m) setMode(m); },
    importToManual: async (files) => {
      if (state.mode !== 'manual') setMode('manual');
      for (const f of files) await manual.importShot(f); // وحدة ورا التانية، بالترتيب
    },
    palette: () => R().style,
    textOn,
    /* بـ«جاهز» الطول تقريبي (الصفحة الأعرض بتطلع أقصر) */
    pageSize: () => (state.mode === 'manual'
      ? { w: state.manual.w, h: state.manual.h }
      : { w: exportWidth(), h: Math.round(els.page.offsetHeight * Math.min(1, Math.max(0.5, els.page.offsetWidth / exportWidth()) + 0.2)) }),
  };

  /* ========== البداية ========== */
  renderTiles();
  renderPalettes();
  renderFonts();
  applyStyle();
  syncControls();
  els.stage.dataset.device = R().device;
  render();
  bind();
  setMode(state.mode);
  els.btnCompare.hidden = !hasOriginal();
})();
