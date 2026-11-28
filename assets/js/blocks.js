/* ========== القطع الجاهزة، والألوان الجاهزة، والخطوط ==========
   كل قطعة إلها name (اسمها) و variants (أشكالها). كل شكل إلو name و html.
   data-ce="مفتاح" = كلام بتكبس عليه وبتغيّرو. المفتاح نفسو بكل أشكال القطعة،
   فلما تغيّر الشكل، الكلام اللي كتبتو بينتقل معك.
   لتزيد قطعة: زيدها هون بـ BLOCKS، وزيد اسمها بـ ORDER، وتنسيقها بـ blocks.css. */
(function () {
  'use strict';

  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    zap: ic('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
    shield: ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    heart: ic('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
    layers: ic('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
    image: ic('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
    check: ic('<polyline points="20 6 9 17 4 12"/>'),
    plus: ic('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    minus: ic('<line x1="5" y1="12" x2="19" y2="12"/>'),
    user: ic('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    mail: ic('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    phone: ic('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  };

  const logo = `<div class="b-logo"><span class="b-logo-mark"></span><span data-ce="logo">اسم موقعك</span></div>`;
  const media = (cls = '') => `<div class="b-media ${cls}">${I.image}</div>`;
  const head = (t, s) => `<div class="b-head"><h2 class="b-title" data-ce="t">${t}</h2>${s ? `<p class="b-lead" data-ce="s">${s}</p>` : ''}</div>`;
  const links = `<span data-ce="l1">الرئيسية</span><span data-ce="l2">خدماتنا</span><span data-ce="l3">من نحن</span><span data-ce="l4">تواصل</span>`;

  /* كرت سعر: n الاسم، v السعر، f المميزات، b الزر */
  const plan = (p, name, price, feats, btn, main) => `<div class="b-plan${main ? ' is-main' : ''}">
      ${main ? '<span class="b-badge" data-ce="badge">الأكثر طلبًا</span>' : ''}
      <h3 data-ce="${p}n">${name}</h3>
      <p class="b-price"><span data-ce="${p}v">${price}</span><small data-ce="${p}u">/ شهريًا</small></p>
      <ul>${feats.map((f, i) => `<li>${I.check}<span data-ce="${p}f${i + 1}">${f}</span></li>`).join('')}</ul>
      <span class="b-btn${main ? '' : ' b-btn-ghost'}" data-ce="${p}b">${btn}</span>
    </div>`;

  const quote = (n, q, name, role, letter) => `<figure class="b-card b-tcard">
      <blockquote data-ce="q${n}">${q}</blockquote>
      <figcaption class="b-person"><span class="b-avatar">${letter}</span><span><b data-ce="n${n}">${name}</b><small data-ce="r${n}">${role}</small></span></figcaption>
    </figure>`;

  const step = (n, t, p) => `<div class="b-step"><span class="b-step-n">${n}</span><h3 data-ce="s${n}t">${t}</h3><p data-ce="s${n}p">${p}</p></div>`;

  const BLOCKS = {
    nav: {
      name: 'شريط فوق',
      variants: [
        {
          name: 'كلاسيكي',
          html: () => `<header class="b-nav"><div class="b-wrap b-nav-in">
  ${logo}
  <nav class="b-links">${links}</nav>
  <span class="b-btn b-btn-sm" data-ce="btn">ابدأ الآن</span>
</div></header>`,
        },
        {
          name: 'بالنص',
          html: () => `<header class="b-nav b-nav-center"><div class="b-wrap">
  ${logo}
  <nav class="b-links b-links-center">${links}</nav>
</div></header>`,
        },
        {
          name: 'بسيط',
          html: () => `<header class="b-nav"><div class="b-wrap b-nav-in">
  ${logo}
  <span class="b-btn b-btn-sm b-push" data-ce="btn">ابدأ الآن</span>
</div></header>`,
        },
      ],
    },

    hero: {
      name: 'الواجهة',
      variants: [
        {
          name: 'بطاقة',
          html: () => `<section class="b-hero"><div class="b-wrap"><div class="b-hero-card">
  <h1 data-ce="t">عنوان كبير يشرح فكرتك</h1>
  <p data-ce="s">جملة قصيرة تقول ماذا تقدّم، ولمن، ولماذا هو مهم.</p>
  <div class="b-actions"><span class="b-btn" data-ce="b1">ابدأ</span><span class="b-btn b-btn-ghost" data-ce="b2">اعرف أكثر</span></div>
</div></div></section>`,
        },
        {
          name: 'مقسومة',
          html: () => `<section class="b-hero"><div class="b-wrap b-split">
  <div class="b-split-text b-hero-text">
    <span class="b-eyebrow" data-ce="e">جديد</span>
    <h1 data-ce="t">عنوان كبير يشرح فكرتك</h1>
    <p class="b-lead" data-ce="s">جملة قصيرة تقول ماذا تقدّم، ولمن، ولماذا هو مهم.</p>
    <div class="b-actions b-actions-start"><span class="b-btn" data-ce="b1">ابدأ</span><span class="b-btn b-btn-ghost" data-ce="b2">اعرف أكثر</span></div>
  </div>
  ${media('b-media-tall')}
</div></section>`,
        },
        {
          name: 'بخلفية',
          html: () => `<section class="b-hero b-hero-bleed"><div class="b-wrap b-hero-plain">
  <h1 data-ce="t">عنوان كبير يشرح فكرتك</h1>
  <p data-ce="s">جملة قصيرة تقول ماذا تقدّم، ولمن، ولماذا هو مهم.</p>
  <div class="b-actions"><span class="b-btn" data-ce="b1">ابدأ</span><span class="b-btn b-btn-ghost" data-ce="b2">اعرف أكثر</span></div>
</div></section>`,
        },
        {
          name: 'بسيطة',
          html: () => `<section class="b-hero"><div class="b-wrap b-hero-plain b-hero-min">
  <span class="b-eyebrow" data-ce="e">جديد</span>
  <h1 data-ce="t">عنوان كبير يشرح فكرتك</h1>
  <p class="b-lead" data-ce="s">جملة قصيرة تقول ماذا تقدّم، ولمن، ولماذا هو مهم.</p>
  <div class="b-actions b-actions-start"><span class="b-btn" data-ce="b1">ابدأ</span><span class="b-link" data-ce="b2">اعرف أكثر</span></div>
</div></section>`,
        },
      ],
    },

    logos: {
      name: 'شعارات',
      variants: [
        {
          name: 'سطر',
          html: () => `<section class="b-sec"><div class="b-wrap">
  <p class="b-logos-t" data-ce="t">يثق بنا أكثر من 500 شركة</p>
  <div class="b-grid b-logo-row">
    <span class="b-logo-ph" data-ce="g1">نجمة</span><span class="b-logo-ph" data-ce="g2">مدار</span><span class="b-logo-ph" data-ce="g3">سحابة</span><span class="b-logo-ph" data-ce="g4">رمال</span><span class="b-logo-ph" data-ce="g5">أفق</span>
  </div>
</div></section>`,
        },
      ],
    },

    features: {
      name: 'المميزات',
      variants: [
        {
          name: 'بطاقات',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('لماذا نحن؟', 'ثلاثة أسباب تجعلك تختارنا.')}
  <div class="b-grid">
    <article class="b-card"><span class="b-icon">${I.zap}</span><h3 data-ce="c1t">سريع</h3><p data-ce="c1p">كل شيء جاهز خلال دقائق.</p></article>
    <article class="b-card"><span class="b-icon">${I.shield}</span><h3 data-ce="c2t">آمن</h3><p data-ce="c2p">بياناتك محمية دائمًا.</p></article>
    <article class="b-card"><span class="b-icon">${I.heart}</span><h3 data-ce="c3t">سهل</h3><p data-ce="c3p">واضح من أول استعمال.</p></article>
  </div>
</div></section>`,
        },
        {
          name: 'قائمة',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('لماذا نحن؟', 'ثلاثة أسباب تجعلك تختارنا.')}
  <div class="b-grid b-list">
    <div class="b-li"><span class="b-icon">${I.zap}</span><div><h3 data-ce="c1t">سريع</h3><p data-ce="c1p">كل شيء جاهز خلال دقائق.</p></div></div>
    <div class="b-li"><span class="b-icon">${I.shield}</span><div><h3 data-ce="c2t">آمن</h3><p data-ce="c2p">بياناتك محمية دائمًا.</p></div></div>
    <div class="b-li"><span class="b-icon">${I.heart}</span><div><h3 data-ce="c3t">سهل</h3><p data-ce="c3p">واضح من أول استعمال.</p></div></div>
    <div class="b-li"><span class="b-icon">${I.layers}</span><div><h3 data-ce="c4t">مرن</h3><p data-ce="c4p">يكبر معك كلما كبر عملك.</p></div></div>
  </div>
</div></section>`,
        },
        {
          name: 'متناوبة',
          html: () => `<section class="b-sec"><div class="b-wrap b-alt">
  ${head('لماذا نحن؟', 'ثلاثة أسباب تجعلك تختارنا.')}
  <div class="b-split">${media()}<div class="b-split-text"><h3 class="b-title-sm" data-ce="c1t">سريع</h3><p class="b-lead" data-ce="c1p">كل شيء جاهز خلال دقائق.</p></div></div>
  <div class="b-split is-rev">${media()}<div class="b-split-text"><h3 class="b-title-sm" data-ce="c2t">آمن</h3><p class="b-lead" data-ce="c2p">بياناتك محمية دائمًا.</p></div></div>
  <div class="b-split">${media()}<div class="b-split-text"><h3 class="b-title-sm" data-ce="c3t">سهل</h3><p class="b-lead" data-ce="c3p">واضح من أول استعمال.</p></div></div>
</div></section>`,
        },
      ],
    },

    steps: {
      name: 'خطوات',
      variants: [
        {
          name: 'أرقام',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('كيف تبدأ؟', 'ثلاث خطوات بسيطة.')}
  <div class="b-grid b-steps">
    ${step(1, 'أنشئ حسابك', 'دقيقة واحدة فقط.')}
    ${step(2, 'اختر ما يناسبك', 'من بين خيارات واضحة.')}
    ${step(3, 'ابدأ', 'وكل شيء جاهز أمامك.')}
  </div>
</div></section>`,
        },
        {
          name: 'خط زمني',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('كيف تبدأ؟', 'ثلاث خطوات بسيطة.')}
  <div class="b-timeline">
    ${step(1, 'أنشئ حسابك', 'دقيقة واحدة فقط.')}
    ${step(2, 'اختر ما يناسبك', 'من بين خيارات واضحة.')}
    ${step(3, 'ابدأ', 'وكل شيء جاهز أمامك.')}
  </div>
</div></section>`,
        },
      ],
    },

    split: {
      name: 'صورة وكلام',
      variants: [
        {
          name: 'جنب بعض',
          html: () => `<section class="b-sec"><div class="b-wrap b-split">
  ${media()}
  <div class="b-split-text">
    <h2 class="b-title" data-ce="t">صورة وبجانبها كلام</h2>
    <p class="b-lead" data-ce="s">اشرح هنا ميزة مهمة بتفصيل أكثر، مع صورة توضّحها.</p>
    <span class="b-btn" data-ce="b1">اعرف أكثر</span>
  </div>
</div></section>`,
        },
        {
          name: 'فوق بعض',
          html: () => `<section class="b-sec"><div class="b-wrap b-stack">
  ${media('b-media-wide')}
  <div class="b-stack-text">
    <h2 class="b-title" data-ce="t">صورة وبجانبها كلام</h2>
    <p class="b-lead" data-ce="s">اشرح هنا ميزة مهمة بتفصيل أكثر، مع صورة توضّحها.</p>
    <span class="b-btn" data-ce="b1">اعرف أكثر</span>
  </div>
</div></section>`,
        },
      ],
    },

    stats: {
      name: 'أرقام',
      variants: [
        {
          name: 'بطاقات',
          html: () => `<section class="b-sec"><div class="b-wrap b-grid b-stats">
  <div class="b-stat"><strong dir="ltr" data-ce="n1">+1200</strong><span data-ce="d1">عميل سعيد</span></div>
  <div class="b-stat"><strong dir="ltr" data-ce="n2">98%</strong><span data-ce="d2">رضا العملاء</span></div>
  <div class="b-stat"><strong dir="ltr" data-ce="n3">24/7</strong><span data-ce="d3">دعم متواصل</span></div>
</div></section>`,
        },
        {
          name: 'شريط',
          html: () => `<section class="b-sec b-stats-band"><div class="b-wrap b-grid b-stats b-stats-row">
  <div class="b-stat"><strong dir="ltr" data-ce="n1">+1200</strong><span data-ce="d1">عميل سعيد</span></div>
  <div class="b-stat"><strong dir="ltr" data-ce="n2">98%</strong><span data-ce="d2">رضا العملاء</span></div>
  <div class="b-stat"><strong dir="ltr" data-ce="n3">24/7</strong><span data-ce="d3">دعم متواصل</span></div>
</div></section>`,
        },
      ],
    },

    gallery: {
      name: 'معرض صور',
      variants: [
        {
          name: 'شبكة',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('أعمالنا', 'نماذج من مشاريعنا الأخيرة.')}
  <div class="b-grid b-gallery">${media()}${media()}${media()}${media()}${media()}${media()}</div>
</div></section>`,
        },
        {
          name: 'بينتو',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('أعمالنا', 'نماذج من مشاريعنا الأخيرة.')}
  <div class="b-bento">${media('b-big')}${media()}${media()}${media()}${media()}</div>
</div></section>`,
        },
      ],
    },

    testimonial: {
      name: 'آراء',
      variants: [
        {
          name: 'رأي واحد',
          html: () => `<section class="b-sec"><div class="b-wrap"><figure class="b-quote">
  <blockquote data-ce="q1">«خدمة ممتازة وسريعة. أصبح موقعنا أوضح، والناس يتواصلون معنا أكثر.»</blockquote>
  <figcaption class="b-person"><span class="b-avatar">س</span><span><b data-ce="n1">سارة أحمد</b><small data-ce="r1">صاحبة متجر</small></span></figcaption>
</figure></div></section>`,
        },
        {
          name: 'ثلاث آراء',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('ماذا يقول عملاؤنا')}
  <div class="b-grid">
    ${quote(1, '«خدمة ممتازة وسريعة. أصبح موقعنا أوضح، والناس يتواصلون معنا أكثر.»', 'سارة أحمد', 'صاحبة متجر', 'س')}
    ${quote(2, '«كل شيء واضح من أول يوم، والدعم يرد بسرعة.»', 'مازن يوسف', 'مصمم', 'م')}
    ${quote(3, '«وفّر علينا وقتًا كثيرًا. أنصح به.»', 'لينا كريم', 'مديرة مشروع', 'ل')}
  </div>
</div></section>`,
        },
      ],
    },

    team: {
      name: 'فريق',
      variants: [
        {
          name: 'بطاقات',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('فريقنا', 'الأشخاص الذين يصنعون الفرق.')}
  <div class="b-grid b-team">
    <div class="b-member"><span class="b-photo">${I.user}</span><b data-ce="m1n">أحمد علي</b><small data-ce="m1r">المؤسس</small></div>
    <div class="b-member"><span class="b-photo">${I.user}</span><b data-ce="m2n">ليلى حسن</b><small data-ce="m2r">التصميم</small></div>
    <div class="b-member"><span class="b-photo">${I.user}</span><b data-ce="m3n">عمر خالد</b><small data-ce="m3r">البرمجة</small></div>
    <div class="b-member"><span class="b-photo">${I.user}</span><b data-ce="m4n">نور سامي</b><small data-ce="m4r">التسويق</small></div>
  </div>
</div></section>`,
        },
      ],
    },

    pricing: {
      name: 'أسعار',
      variants: [
        {
          name: 'ثلاث خطط',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('الأسعار', 'اختر الخطة المناسبة لك.')}
  <div class="b-grid b-plans">
    ${plan('p1', 'أساسي', '9$', ['ميزة أولى', 'ميزة ثانية'], 'اختر')}
    ${plan('p2', 'متقدّم', '19$', ['كل ما في الأساسي', 'ميزة ثالثة', 'دعم سريع'], 'اختر', true)}
    ${plan('p3', 'شركات', '49$', ['كل ما في المتقدّم', 'فريق كامل'], 'تواصل معنا')}
  </div>
</div></section>`,
        },
        {
          name: 'خطتين',
          html: () => `<section class="b-sec"><div class="b-wrap">
  ${head('الأسعار', 'اختر الخطة المناسبة لك.')}
  <div class="b-grid b-plans b-plans-2">
    ${plan('p1', 'أساسي', '9$', ['ميزة أولى', 'ميزة ثانية'], 'اختر')}
    ${plan('p2', 'متقدّم', '19$', ['كل ما في الأساسي', 'ميزة ثالثة', 'دعم سريع'], 'اختر', true)}
  </div>
</div></section>`,
        },
      ],
    },

    faq: {
      name: 'أسئلة',
      variants: [
        {
          name: 'قائمة',
          html: () => `<section class="b-sec"><div class="b-wrap">
  <div class="b-head"><h2 class="b-title" data-ce="t">أسئلة متكررة</h2></div>
  <div class="b-faq">
    <div class="b-q"><h3><span data-ce="q1">كيف أبدأ؟</span>${I.minus}</h3><p data-ce="a1">أنشئ حسابًا، اختر الخطة المناسبة، وابدأ مباشرة.</p></div>
    <div class="b-q"><h3><span data-ce="q2">هل يمكنني الإلغاء في أي وقت؟</span>${I.plus}</h3></div>
    <div class="b-q"><h3><span data-ce="q3">هل يوجد دعم؟</span>${I.plus}</h3></div>
  </div>
</div></section>`,
        },
        {
          name: 'عمودين',
          html: () => `<section class="b-sec"><div class="b-wrap b-faq2">
  <div class="b-faq2-head"><h2 class="b-title" data-ce="t">أسئلة متكررة</h2><p class="b-lead" data-ce="s">لم تجد جوابك؟ تواصل معنا.</p></div>
  <div class="b-faq2-list">
    <div class="b-qa"><h3 data-ce="q1">كيف أبدأ؟</h3><p data-ce="a1">أنشئ حسابًا، اختر الخطة المناسبة، وابدأ مباشرة.</p></div>
    <div class="b-qa"><h3 data-ce="q2">هل يمكنني الإلغاء في أي وقت؟</h3><p data-ce="a2">نعم، بضغطة واحدة ومن دون أسئلة.</p></div>
    <div class="b-qa"><h3 data-ce="q3">هل يوجد دعم؟</h3><p data-ce="a3">فريقنا يرد خلال يوم عمل.</p></div>
    <div class="b-qa"><h3 data-ce="q4">هل بياناتي آمنة؟</h3><p data-ce="a4">نعم، كل شيء محمي ومشفّر.</p></div>
  </div>
</div></section>`,
        },
      ],
    },

    cta: {
      name: 'دعوة للبدء',
      variants: [
        {
          name: 'شريط',
          html: () => `<section class="b-sec"><div class="b-wrap"><div class="b-cta-box">
  <div class="b-cta-text"><h2 data-ce="t">جاهز تبدأ؟</h2><p data-ce="s">جرّبه مجانًا، بدون بطاقة.</p></div>
  <span class="b-btn" data-ce="b1">ابدأ مجانًا</span>
</div></div></section>`,
        },
        {
          name: 'بالنص',
          html: () => `<section class="b-sec"><div class="b-wrap"><div class="b-cta-center">
  <h2 class="b-title" data-ce="t">جاهز تبدأ؟</h2>
  <p class="b-lead" data-ce="s">جرّبه مجانًا، بدون بطاقة.</p>
  <div class="b-actions"><span class="b-btn" data-ce="b1">ابدأ مجانًا</span><span class="b-btn b-btn-ghost" data-ce="b2">تحدّث معنا</span></div>
</div></div></section>`,
        },
      ],
    },

    contact: {
      name: 'تواصل',
      variants: [
        {
          name: 'فورم',
          html: () => `<section class="b-sec"><div class="b-wrap b-contact">
  <div class="b-contact-info">
    <h2 class="b-title" data-ce="t">تواصل معنا</h2>
    <p class="b-lead" data-ce="s">نرد عليك خلال يوم عمل.</p>
    <p class="b-info">${I.mail}<span dir="ltr" data-ce="i1">hello@example.com</span></p>
    <p class="b-info">${I.phone}<span dir="ltr" data-ce="i2">+000 000 0000</span></p>
  </div>
  <div class="b-form">
    <span class="b-field"><small data-ce="f1">الاسم</small><i></i></span>
    <span class="b-field"><small data-ce="f2">البريد الإلكتروني</small><i></i></span>
    <span class="b-field b-field-tall"><small data-ce="f3">رسالتك</small><i></i></span>
    <span class="b-btn" data-ce="b1">أرسل</span>
  </div>
</div></section>`,
        },
        {
          name: 'نشرة بريدية',
          html: () => `<section class="b-sec"><div class="b-wrap"><div class="b-news">
  <h2 class="b-title" data-ce="t">اشترك في نشرتنا</h2>
  <p class="b-lead" data-ce="s">جديدنا مرة في الأسبوع، بدون إزعاج.</p>
  <div class="b-news-row"><span class="b-field-inline" data-ce="f2">البريد الإلكتروني</span><span class="b-btn" data-ce="b1">اشترك</span></div>
</div></div></section>`,
        },
      ],
    },

    footer: {
      name: 'فوتر',
      variants: [
        {
          name: 'بسيط',
          html: () => `<footer class="b-foot"><div class="b-wrap b-foot-in">
  ${logo}
  <div class="b-foot-links"><span data-ce="l1">الخصوصية</span><span data-ce="l2">الشروط</span><span data-ce="l3">تواصل</span></div>
  <small dir="ltr" data-ce="copy">© 2026</small>
</div></footer>`,
        },
        {
          name: 'أعمدة',
          html: () => `<footer class="b-foot"><div class="b-wrap">
  <div class="b-foot-grid">
    <div class="b-foot-about">${logo}<p data-ce="about">جملة قصيرة عن موقعك وماذا يقدّم.</p></div>
    <div class="b-foot-col"><h3 data-ce="h1">الشركة</h3><span data-ce="c1a">من نحن</span><span data-ce="c1b">الوظائف</span><span data-ce="c1c">المدونة</span></div>
    <div class="b-foot-col"><h3 data-ce="h2">المساعدة</h3><span data-ce="c2a">الأسئلة</span><span data-ce="l3">تواصل</span><span data-ce="c2c">الدعم</span></div>
    <div class="b-foot-col"><h3 data-ce="h3">قانوني</h3><span data-ce="l1">الخصوصية</span><span data-ce="l2">الشروط</span></div>
  </div>
  <div class="b-foot-bottom"><small dir="ltr" data-ce="copy">© 2026</small></div>
</div></footer>`,
        },
      ],
    },
  };

  /* ترتيب القطع باللوحة (متل ترتيبها بأي صفحة عادية) */
  const ORDER = ['nav', 'hero', 'logos', 'features', 'steps', 'split', 'stats', 'gallery', 'testimonial', 'team', 'pricing', 'faq', 'cta', 'contact', 'footer'];

  /* الصفحة اللي بتبلّش فيها أول مرة (أو «ابدأ من نموذج») */
  const STARTER = ['nav', 'hero', 'features', 'footer'];

  /* الألوان الجاهزة: bg الخلفية، surface البطاقات الصغيرة، brand اللون الأساسي، btn الزر، ink الكتابة */
  const PALETTES = [
    { id: 'lavender', name: 'بنفسجي', bg: '#f7f6fc', surface: '#ffffff', brand: '#a19ce4', btn: '#1c1938', ink: '#1c1938' },
    { id: 'emerald', name: 'زمرّدي', bg: '#faf7f0', surface: '#ffffff', brand: '#cfe3d8', btn: '#0f5b46', ink: '#12261f' },
    { id: 'night', name: 'ليلي', bg: '#0f1115', surface: '#181b22', brand: '#252b3b', btn: '#7c9cff', ink: '#eceef3' },
    { id: 'sand', name: 'رملي', bg: '#fbf6ee', surface: '#ffffff', brand: '#f1dfc2', btn: '#8a4b1f', ink: '#2b1d12' },
    { id: 'ocean', name: 'بحري', bg: '#f2f7fa', surface: '#ffffff', brand: '#bfe0ee', btn: '#0b5c7a', ink: '#0e2430' },
    { id: 'rose', name: 'وردي', bg: '#fdf5f6', surface: '#ffffff', brand: '#f6cfd6', btn: '#9e2a47', ink: '#2e1218' },
  ];

  /* الخطوط (كلها من Google Fonts وفيها عربي). q = اللي بينكتب برابط الخط */
  const FONTS = [
    { name: 'Readex Pro', label: 'Readex Pro (عصري)', q: 'Readex+Pro:wght@400..700' },
    { name: 'IBM Plex Sans Arabic', label: 'IBM Plex (مرتّب)', q: 'IBM+Plex+Sans+Arabic:wght@400;500;600;700' },
    { name: 'Cairo', label: 'Cairo (عريض)', q: 'Cairo:wght@400..800' },
    { name: 'Tajawal', label: 'Tajawal (خفيف)', q: 'Tajawal:wght@400;500;700;800' },
    { name: 'Almarai', label: 'Almarai (بسيط)', q: 'Almarai:wght@400;700;800' },
    { name: 'Noto Kufi Arabic', label: 'Noto Kufi (كوفي)', q: 'Noto+Kufi+Arabic:wght@400..800' },
    { name: 'El Messiri', label: 'El Messiri (فنّي)', q: 'El+Messiri:wght@400..700' },
    { name: 'Amiri', label: 'Amiri (كلاسيكي)', q: 'Amiri:wght@400;700' },
  ];

  window.SBM = { BLOCKS, ORDER, STARTER, PALETTES, FONTS, ICONS: I };
})();
