/* ========== أدوات الواجهة ==========
   النوافذ، الوضع الغامق، بسيط/متقدّم، الشرح جنب الأزرار، «انحفظ»،
   قائمة المشاريع، التصدير (PNG / JPG / PDF)، و«قبل / بعد». */
(function () {
  'use strict';

  const SBM = window.SBM;
  const $ = (s, r = document) => r.querySelector(s);
  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ولا شي */ } },
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = {
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
  };
  const root = document.documentElement;

  /* ========== النوافذ (dialog) ==========
     <dialog> مع showModal(): بيوقّف الصفحة ورا، Esc بيسكّر، والكيبورد بيضل جوّا */
  function dialog({ title, html, wide, onClose }) {
    const dlg = document.createElement('dialog');
    dlg.className = 'dlg' + (wide ? ' is-wide' : '');
    dlg.innerHTML = `<div class="dlg-in">
      <div class="dlg-head"><h2>${title}</h2><button type="button" class="icon-btn dlg-x" aria-label="سكّر">${ic(IC.x)}</button></div>
      <div class="dlg-body">${html}</div>
    </div>`;
    document.body.appendChild(dlg);
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      dlg.close();
      dlg.remove();
      if (onClose) onClose();
    };
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); }); // كبسة برّا النافذة
    $('.dlg-x', dlg).addEventListener('click', close);
    dlg.showModal();
    return { el: dlg, body: $('.dlg-body', dlg), close };
  }

  /* ========== فاتح / غامق ==========
     بلا اختيار: متل الجهاز. الاختيار بينحفظ (sbm.theme) */
  const darkNow = () => root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);

  function syncTheme() {
    const b = $('#btn-theme');
    if (!b) return;
    const dark = darkNow();
    b.innerHTML = ic(dark ? IC.sun : IC.moon);
    b.setAttribute('aria-label', dark ? 'الوضع الفاتح' : 'الوضع الغامق');
    b.dataset.tip = dark ? 'رجّع مساحة العمل فاتحة' : 'خلّي مساحة العمل غامقة (مريحة بالليل). صفحتك ما بتتغيّر.';
  }

  /* ========== بسيط / متقدّم ==========
     html[data-level="simple"] بيخبّي كل شي عليه class="adv" */
  function syncLevel() {
    const b = $('#btn-level');
    if (b) b.setAttribute('aria-checked', String(root.dataset.level === 'advanced'));
  }

  /* ========== الشرح جنب الأزرار ==========
     أي عنصر عليه data-tip: لما توقف عليه بالماوس (أو توصلو بالكيبورد) بيطلع شرح صغير */
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  let tipTimer;
  let tipFor = null;

  function showTip(el) {
    const text = el.dataset.tip;
    if (!text || !el.isConnected) return;
    tip.textContent = text;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    let top = r.bottom + 8;
    if (top + t.height > innerHeight - 8) top = r.top - t.height - 8;
    const left = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2));
    tip.style.top = top + 'px';
    tip.style.left = left + 'px';
    tipFor = el;
  }

  function hideTip() {
    clearTimeout(tipTimer);
    tip.hidden = true;
    tipFor = null;
  }

  /* ========== «انحفظ» ========== */
  let savedTimer;
  function saved() {
    const el = $('#saved');
    if (!el) return;
    el.textContent = 'انحفظ';
    el.classList.add('is-on');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => el.classList.remove('is-on'), 1600);
  }

  /* ========== المشاريع ========== */
  function mountProjects() {
    const btn = $('#proj-btn');
    const menu = $('#proj-menu');
    const nameEl = $('#proj-name');
    if (!btn) return;
    const P = SBM.projects;
    const fmt = new Intl.DateTimeFormat('ar-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
    const showName = () => {
      nameEl.textContent = P.current().name;
      document.title = `${P.current().name} - see before making`;
    };
    showName();

    function render() {
      const cur = P.current();
      menu.innerHTML = `<div class="proj-head">مشاريعك</div>
        <ul class="proj-list">${P.list().map((p) => `<li><button type="button" class="proj-item" data-open="${p.id}"${p.id === cur.id ? ' aria-current="true"' : ''}>
          <span>${esc(p.name)}</span><small>${fmt.format(p.updated)}</small></button></li>`).join('')}</ul>
        <div class="proj-actions">
          <button type="button" class="tool-btn is-primary" data-pact="new">+ مشروع جديد</button>
          <form class="proj-rename">
            <label class="field">اسم هالمشروع <input type="text" class="text-input" maxlength="40" value="${esc(cur.name)}" /></label>
            <button type="submit" class="tool-btn">غيّر الاسم</button>
          </form>
          <div class="row-btns">
            <button type="button" class="tool-btn" data-pact="dup">اعمل نسخة</button>
            <button type="button" class="tool-btn is-danger" data-pact="del">احذف</button>
          </div>
        </div>`;
    }
    const open = () => { render(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); hideTip(); };
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    /* بيحفظ المفتوح هلّق، بيعمل التغيير، وبيفتح الصفحة من جديد على المشروع الصح */
    const go = (fn) => { SBM.app.flush(); fn(); location.reload(); };

    btn.addEventListener('click', () => (menu.hidden ? open() : close()));
    document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('#proj')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });

    menu.addEventListener('click', (e) => {
      const o = e.target.closest('[data-open]');
      const a = e.target.closest('[data-pact]');
      if (o) {
        if (o.dataset.open === P.current().id) close();
        else go(() => P.open(o.dataset.open));
        return;
      }
      if (!a) return;
      const act = a.dataset.pact;
      if (act === 'new') go(() => P.create());
      if (act === 'dup') go(() => P.duplicate(P.current().id));
      if (act === 'del') {
        /* الحذف بدو كبستين، حتى ما ينحذف مشروع بالغلط */
        if (a.dataset.sure) {
          go(() => P.remove(P.current().id));
        } else {
          a.dataset.sure = '1';
          a.textContent = 'أكيد؟ اكبس كمان مرة';
          setTimeout(() => {
            if (!a.isConnected) return;
            delete a.dataset.sure;
            a.textContent = 'احذف';
          }, 3000);
        }
      }
    });
    menu.addEventListener('submit', (e) => {
      e.preventDefault();
      P.rename(P.current().id, $('input', e.target).value);
      showName();
      render();
      SBM.app.toast('تغيّر اسم المشروع');
    });
  }

  /* ========== التصدير ========== */
  let pdfLib = null;
  const loadPdf = () => pdfLib || (pdfLib = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => res(window.jspdf.jsPDF);
    s.onerror = () => { pdfLib = null; rej(new Error('pdf')); };
    document.head.appendChild(s);
  }));

  const toBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* الصفحات الطويلة كتير بـ 3× ممكن توقّع المتصفح: منحدّ الصورة بـ 60 مليون بكسل */
  function safeScale(scale) {
    const s = SBM.app.pageSize();
    const max = Math.sqrt(60e6 / Math.max(1, s.w * s.h));
    return Math.max(1, Math.min(scale, Math.floor(max * 10) / 10));
  }

  function openExport() {
    if (SBM.app.isEmpty()) {
      SBM.app.toast('الصفحة فاضية، زيد شي أول.');
      return;
    }
    const st = { fmt: ls.get('sbm.exp.fmt') || 'png', scale: Number(ls.get('sbm.exp.scale')) || 2, q: 90 };
    const chip = (g, v, name, tipText) => `<button type="button" class="chip" data-g="${g}" data-v="${v}" data-tip="${tipText || ''}">${name}</button>`;
    const d = dialog({
      title: 'تصدير',
      html: `<div class="ctl-group">
          <h3>الشكل</h3>
          <div class="chips" role="group" aria-label="الشكل">${chip('fmt', 'png', 'PNG', 'أوضح شي')}${chip('fmt', 'jpg', 'JPG', 'حجم أصغر')}${chip('fmt', 'pdf', 'PDF', 'للطباعة أو الإرسال')}</div>
          <p class="hint" id="exp-about"></p>
        </div>
        <div class="ctl-group">
          <h3>الدقة</h3>
          <div class="chips" role="group" aria-label="الدقة">${chip('scale', '1', 'عادية 1×')}${chip('scale', '2', 'واضحة 2×')}${chip('scale', '3', 'واضحة كتير 3×')}</div>
          <p class="hint" id="exp-size"></p>
        </div>
        <label class="range-row" id="exp-q">
          <span class="range-top">جودة JPG <output>90%</output></span>
          <input type="range" min="50" max="100" value="90" />
        </label>
        <label class="field">اسم الملف <input type="text" class="text-input" id="exp-name" maxlength="60" value="${esc(SBM.projects.current().name)}" /></label>
        <div class="row-btns">
          <button type="button" class="tool-btn" id="exp-copy">نسخ الصورة</button>
          <button type="button" class="tool-btn is-primary" id="exp-save">حفظ</button>
        </div>`,
    });
    const b = d.body;
    const about = { png: 'صورة PNG: أوضح شي، والألوان مظبوطة 100%.', jpg: 'صورة JPG: أصغر بكتير، منيحة لواتساب والإيميل.', pdf: 'ملف PDF: الصفحة كلها بصفحة وحدة طويلة، للطباعة أو الإرسال.' };

    function sync() {
      b.querySelectorAll('[data-g]').forEach((c) => c.setAttribute('aria-pressed', String(String(st[c.dataset.g]) === c.dataset.v)));
      $('#exp-q', b).hidden = st.fmt !== 'jpg';
      $('#exp-about', b).textContent = about[st.fmt];
      const s = SBM.app.pageSize();
      const sc = safeScale(st.scale);
      $('#exp-size', b).textContent = `القياس: ${Math.round(s.w * sc)} × ${Math.round(s.h * sc)} بكسل${sc < st.scale ? ' (صغّرناها شوي لأنو الصفحة طويلة كتير)' : ''}.`;
    }
    sync();
    b.addEventListener('click', (e) => {
      const c = e.target.closest('[data-g]');
      if (!c) return;
      st[c.dataset.g] = c.dataset.g === 'scale' ? Number(c.dataset.v) : c.dataset.v;
      ls.set('sbm.exp.' + c.dataset.g, c.dataset.v);
      sync();
    });
    $('#exp-q input', b).addEventListener('input', (e) => {
      st.q = Number(e.target.value);
      $('#exp-q output', b).textContent = st.q + '%';
    });

    const busy = (btn, on) => { btn.disabled = on; btn.textContent = on ? 'لحظة…' : btn.dataset.label; };
    ['#exp-copy', '#exp-save'].forEach((s) => { $(s, b).dataset.label = $(s, b).textContent; });

    $('#exp-save', b).addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      busy(btn, true);
      try {
        const scale = safeScale(st.scale);
        const canvas = await SBM.app.capture(scale);
        const name = ($('#exp-name', b).value.trim() || 'see-before-making').replace(/[\\/:*?"<>|]/g, '-');
        let blob;
        if (st.fmt === 'png') blob = await toBlob(canvas, 'image/png');
        else if (st.fmt === 'jpg') blob = await toBlob(canvas, 'image/jpeg', st.q / 100);
        else {
          const JsPDF = await loadPdf();
          const w = canvas.width / scale;
          const h = canvas.height / scale;
          const pdf = new JsPDF({ orientation: w > h ? 'l' : 'p', unit: 'px', format: [w, h], hotfixes: ['px_scaling'], compress: true });
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h);
          blob = pdf.output('blob');
        }
        download(blob, `${name}.${st.fmt}`);
        d.close();
        SBM.app.toast(`انحفظ «${name}.${st.fmt}» بالتنزيلات.`);
      } catch (err) {
        console.error(err);
        SBM.app.toast(st.fmt === 'pdf' ? 'ما زبط الـ PDF (بدو نت أول مرة). جرّب PNG.' : 'ما زبط الحفظ. جرّب مرة تانية.');
        busy(btn, false);
      }
    });

    $('#exp-copy', b).addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      busy(btn, true);
      try {
        /* منبعت «وعد» بالصورة فورًا، حتى المتصفح يعتبر النسخ من كبستك */
        const png = SBM.app.capture(safeScale(Math.min(st.scale, 2))).then((c) => toBlob(c, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        d.close();
        SBM.app.toast('انسخت الصورة. الصقها وين ما بدك.');
      } catch (err) {
        console.error(err);
        SBM.app.toast('ما زبط النسخ. جرّب «حفظ».');
        busy(btn, false);
      }
    });
  }

  /* ========== قبل / بعد ==========
     الصورة الأصلية فوق التعديل، والخط بيكشف وحدة من التانية */
  async function openCompare() {
    const d = dialog({
      title: 'قبل / بعد',
      wide: true,
      html: `<p class="hint">اسحب الخط: <b>يمين</b> صورة موقعك الأصلية، و<b>يسار</b> تعديلك.</p>
        <div class="cmp" id="cmp"><p class="prog-note">عم نجهّز المقارنة…</p></div>`,
    });
    try {
      const [before, after] = await Promise.all([SBM.app.original(), SBM.app.capture(1)]);
      const box = $('#cmp', d.body);
      if (!before) {
        box.innerHTML = '<p class="prog-note">ما في صورة أصلية لهالتصميم.</p>';
        return;
      }
      box.innerHTML = `<div class="cmp-stage" style="--pos:50%">
        <img class="cmp-after" src="${after.toDataURL('image/jpeg', 0.9)}" alt="بعد التعديل" />
        <div class="cmp-before"><img src="${before.toDataURL('image/jpeg', 0.9)}" alt="قبل (الأصلية)" /></div>
        <span class="cmp-line" aria-hidden="true"></span>
        <span class="cmp-tag is-before">قبل</span>
        <span class="cmp-tag is-after">بعد</span>
        <input type="range" class="cmp-range" min="0" max="100" value="50" dir="ltr" aria-label="قبل وبعد" />
      </div>`;
      const stage = $('.cmp-stage', box);
      $('.cmp-range', box).addEventListener('input', (e) => stage.style.setProperty('--pos', e.target.value + '%'));
    } catch (err) {
      console.error(err);
      $('#cmp', d.body).innerHTML = '<p class="prog-note">ما زبطت المقارنة. جرّب مرة تانية.</p>';
    }
  }

  /* ========== البداية ========== */
  function init() {
    document.body.appendChild(tip);
    syncTheme();
    syncLevel();
    mountProjects();

    const themeBtn = $('#btn-theme');
    if (themeBtn) themeBtn.addEventListener('click', () => {
      const next = darkNow() ? 'light' : 'dark';
      root.dataset.theme = next;
      ls.set('sbm.theme', next);
      syncTheme();
      showTip(themeBtn);
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);

    const levelBtn = $('#btn-level');
    if (levelBtn) levelBtn.addEventListener('click', () => {
      const next = root.dataset.level === 'advanced' ? 'simple' : 'advanced';
      root.dataset.level = next;
      ls.set('sbm.level', next);
      syncLevel();
      if (SBM.app) SBM.app.toast(next === 'advanced' ? 'متقدّم: بيّنت كل الأدوات والخيارات.' : 'بسيط: بس الأشياء المهمة.');
    });

    document.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (el === tipFor) return;
      hideTip();
      if (el && !el.closest('dialog')) tipTimer = setTimeout(() => showTip(el), 350);
    });
    document.addEventListener('pointerdown', hideTip);
    document.addEventListener('scroll', hideTip, true);
    document.addEventListener('focusin', (e) => {
      const el = e.target.closest && e.target.closest('[data-tip]');
      hideTip();
      if (el && !el.closest('dialog') && el.matches(':focus-visible')) showTip(el);
    });
    document.addEventListener('focusout', hideTip);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
  }

  SBM.ui = { dialog, saved, openExport, openCompare };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
