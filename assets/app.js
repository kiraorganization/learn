/* KIRA Learn — الواجهة والتوجيه */
(function () {
  const S = window.KL;
  const app = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  /* ===== أدوات ===== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtH = (secs) => {
    const m = Math.round((secs || 0) / 60);
    if (m < 60) return m + ' دقيقة';
    const h = Math.floor(m / 60), r = m % 60;
    return h + ' ساعة' + (r ? ' و' + r + ' د' : '');
  };
  const LVL = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
  const lvlClass = (l) => (l === 'beginner' ? 'beginner' : l === 'advanced' ? 'advanced' : 'intermediate');
  const ICONS = {
    grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7h7"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18h5a4 4 0 0 0 0-8h-3a4 4 0 0 1 0-8"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    spark: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M18 15l.9 2.3L21 18l-2.1.7L18 21l-.9-2.3L15 18l2.1-.7z"/>',
    cards: '<rect x="3" y="6" width="13" height="13" rx="2"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    flame: '<path d="M12 3c3 4 6 5.5 6 9a6 6 0 0 1-12 0c0-2 1-3.5 2.5-5C9.5 9 10 7 12 3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    star: '<path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9.1 9z"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    code: '<path d="M9 18l-6-6 6-6M15 6l6 6-6 6"/>',
    text: '<path d="M4 6h16M4 12h12M4 18h8"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7"/><circle cx="12" cy="17" r=".8"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 13l5-5 5 5M4 3h16"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 3V3a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 9h0a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 2z"/>',
    send: '<path d="M4 12l16-8-6 16-3-6z"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6"/><path d="M20 4v7h-7"/>'
  };
  const icon = (name, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';

  let ui = { search: '', topic: 'الكل', level: 'all', tab: 'all', modOpen: {}, tutorLog: [], tutorQs: null, quizState: {}, flashIdx: 0, flashShown: false, filterPath: null };

  function toast(msg, kind) {
    const d = document.createElement('div');
    d.className = 'toast ' + (kind || '');
    d.textContent = msg;
    toastRoot.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  }

  function closeModal() { modalRoot.innerHTML = ''; }
  function modal(html) {
    modalRoot.innerHTML = '<div class="modal-back" data-act="modal-back"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
    return modalRoot.firstElementChild;
  }

  /* ===== رسم الغلاف حسب الموضوع ===== */
  const COVER_ART = {
    'برمجة': '<g stroke="rgba(255,255,255,.28)" fill="none" stroke-width="2"><path d="M0 40 H300 M0 96 H300 M0 152 H300"/><path d="M60 20 l-22 22 22 22M110 20 l22 22-22 22" stroke-width="3"/><circle cx="250" cy="120" r="26"/><path d="M238 120h24M250 108v24"/></g>',
    'بيانات': '<g stroke="rgba(255,255,255,.3)" fill="none" stroke-width="2.5"><path d="M20 150 V60 M20 150 H280"/><rect x="50" y="110" width="26" height="40" fill="rgba(255,255,255,.16)"/><rect x="92" y="88" width="26" height="62" fill="rgba(255,255,255,.22)"/><rect x="134" y="70" width="26" height="80" fill="rgba(255,255,255,.16)"/><rect x="176" y="100" width="26" height="50" fill="rgba(255,255,255,.22)"/><path d="M50 96 l42 -26 42 14 42 -30" stroke-dasharray="5 6"/></g>',
    'تصميم': '<g fill="none" stroke="rgba(255,255,255,.32)" stroke-width="2.5"><circle cx="70" cy="80" r="34"/><circle cx="150" cy="120" r="34"/><rect x="196" y="42" width="68" height="68" rx="16"/><path d="M40 160 h220" stroke-dasharray="4 8"/></g>',
    'ذكاء اصطناعي': '<g stroke="rgba(255,255,255,.3)" fill="none" stroke-width="2"><circle cx="60" cy="50" r="9"/><circle cx="60" cy="110" r="9"/><circle cx="150" cy="80" r="11"/><circle cx="240" cy="45" r="8"/><circle cx="240" cy="115" r="8"/><path d="M69 55 L139 76 M69 105 L139 84 M161 74 L232 49 M161 86 L232 110"/></g>'
  };
  const coverArtSvg = (topic) => {
    const art = COVER_ART[topic] || COVER_ART['برمجة'];
    return '<svg class="art2" viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + art + '</svg>';
  };

  /* ===== الغلاف الفني للكورس ===== */
  function coverArt(course) {
    const [c1, c2] = course.color || ['#6d28d9', '#a855f7'];
    return 'background:' +
      'radial-gradient(60% 90% at 88% 12%,rgba(255,255,255,.20),transparent 60%),' +
      'radial-gradient(90% 90% at 8% 100%,rgba(0,0,0,.45),transparent 65%),' +
      'radial-gradient(rgba(255,255,255,.16) 1px,transparent 1px) 0 0/16px 16px,' +
      'linear-gradient(135deg,' + c1 + ',' + c2 + ')';
  }

  /* ===== الشريط الجانبي ===== */
  function sidebar() {
    const streak = S.streak();
    const g = S.todayGoal();
    const last7 = S.last7();
    const nav = [
      ['#/dashboard', 'لوحتي', 'grid'],
      ['#/courses', 'الكورسات', 'book'],
      ['#/paths', 'المسارات', 'route'],
      ['#/goals', 'الأهداف', 'target'],
      ['#/tutor', 'المدرّس الذكي', 'spark'],
      ['#/review', 'المراجعة', 'cards']
    ];
    const route = currentRoute();
    const active = (href) => (route.base === href.replace('#/', '') ? 'active' : '');
    return '<aside class="sidebar">' +
      '<div class="brand"><span class="tile">' + icon('book') + '</span><span class="name">KIRA <b>Learn</b></span></div>' +
      '<nav class="nav">' + nav.map(([href, label, ic]) => '<a href="' + href + '" class="' + active(href) + '">' + icon(ic) + '<span>' + label + '</span></a>').join('') + '</nav>' +
      '<div class="side-cards">' +
        '<div class="streak">' +
          '<div class="top">' + icon('flame') + '<b>سلسلة ' + streak + ' ' + (streak === 1 ? 'يوم' : 'أيام') + '!</b></div>' +
          '<div class="sub">' + (streak ? 'كمّل، أنت ماشي صح' : 'ابدأ سلسلتك النهاردة') + '</div>' +
          '<div class="days">' + last7.map((d, i) => '<span class="' + (d.qualifies ? 'on ' : '') + (i === 6 ? 'today' : '') + '">' + (i + 1) + '</span>').join('') + '</div>' +
        '</div>' +
        '<div class="goalcard">' +
          '<div class="row"><span class="label">' + icon('target') + 'هدف النهاردة</span><span class="val">' + g.lessons + '/' + g.goalL + ' دروس</span></div>' +
          '<div class="bar"><i style="width:' + g.pct + '%"></i></div>' +
          '<div class="hint">' + (g.pct >= 100 ? 'وصلت لهدفك اليومي ✓' : 'باقي ' + Math.max(0, g.goalM - g.mins) + ' دقيقة للوصول لهدفك اليومي') + '</div>' +
        '</div>' +
      '</div>' +
    '</aside>';
  }

  function topbar(title, opts) {
    const o = opts || {};
    return '<div class="topbar">' +
      '<h1>' + esc(title) + '</h1><div class="spacer"></div>' +
      '<div class="search">' + icon('search') + '<input id="global-search" type="search" placeholder="ابحث في كورساتك..." value="' + esc(ui.search) + '" data-act="search"></div>' +
      '<button class="btn primary" data-act="explore">' + icon('plus') + 'استكشف كورسات</button>' +
      '<button class="iconbtn" data-act="theme" title="تبديل الوضع">' + icon(o.theme === 'light' ? 'sun' : 'moon') + '</button>' +
      '<div class="avatar">KL</div>' +
    '</div>';
  }

  /* ===== كارت الكورس ===== */
  function courseCard(c) {
    const pr = S.courseProgress(c);
    const started = pr.done > 0;
    return '<article class="card" data-act="open-course" data-id="' + c.id + '">' +
      '<div class="cover"><div class="art" style="' + coverArt(c) + '"></div>' + coverArtSvg(c.topic) + '<div class="glyph">' + esc(c.glyph || c.title.slice(0, 2)) + '</div>' +
        (pr.pct === 100 ? '<span class="flag">' + icon('check') + ' مكتمل</span>' : '') +
        '<span class="chip">' + esc(c.topic || 'عام') + '</span>' +
        '<span class="rate">' + icon('star') + (c.rating || 4.7) + '</span>' +
      '</div>' +
      '<div class="body">' +
        '<div class="meta-row"><span class="lvl ' + lvlClass(c.level) + '"><i class="d"></i>' + LVL[c.level] + '</span><span class="hours">' + (c.hours || 8) + ' ساعة</span></div>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<p class="desc">' + esc(c.desc) + '</p>' +
        '<div class="tags">' + (c.tags || []).slice(0, 3).map((t) => '<span>' + esc(t) + '</span>').join('') + '</div>' +
        '<div class="progress-line"><span>' + (started ? 'التقدّم' : 'لم تبدأ بعد') + '</span><b>' + pr.pct + '%</b></div>' +
        '<div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
        '<div class="cta"><button class="btn ' + (started ? '' : 'enroll') + '" data-act="open-course" data-id="' + c.id + '">' + (started ? 'أكمل التعلّم' : 'ابدأ الآن') + '</button></div>' +
      '</div>' +
    '</article>';
  }

  /* ===== شاشة الكورسات (المرجع) ===== */
  function viewCourses() {
    const all = S.state.courses;
    const topics = ['الكل'].concat(Array.from(new Set(all.map((c) => c.topic).filter(Boolean))));
    const levels = [['all', 'كل المستويات'], ['beginner', 'مبتدئ'], ['intermediate', 'متوسط'], ['advanced', 'متقدم']];
    const q = ui.search.trim().toLowerCase();
    let list = all.filter((c) => {
      if (ui.topic !== 'الكل' && c.topic !== ui.topic) return false;
      if (ui.level !== 'all' && c.level !== ui.level) return false;
      if (!q) return true;
      const hay = [c.title, c.desc, (c.tags || []).join(' '), c.topic].join(' ').toLowerCase();
      if (hay.includes(q)) return true;
      return S.lessons(c).some(({ lesson }) => lesson.title.toLowerCase().includes(q) || window.KLTutor.lessonText(lesson).toLowerCase().includes(q));
    });
    return sidebar() + '<main class="main">' + topbar('كورساتي', { theme: S.state.settings.theme }) +
      '<div class="pills">' + topics.map((t) => '<button class="pill ' + (ui.topic === t ? 'active' : '') + '" data-act="topic" data-v="' + esc(t) + '">' + esc(t) + '</button>').join('') +
        '<span style="width:10px"></span>' +
        levels.map(([v, l]) => '<button class="pill ' + (ui.level === v ? 'active' : '') + '" data-act="level" data-v="' + v + '"><i class="dot"></i>' + l + '</button>').join('') +
      '</div>' +
      (list.length ? '<div class="grid">' + list.map(courseCard).join('') + '</div>' :
        '<div class="empty"><b>مفيش كورسات مطابقة</b>جرّب كلمة بحث تانية أو أضف كورس جديد من زر «استكشف كورسات».</div>') +
    '</main>';
  }

  /* ===== لوحتي ===== */
  function viewDashboard() {
    const st = S.state;
    const last = st.settings.last;
    const totals = S.totals();
    const g = S.todayGoal();
    const inProgress = st.courses.map((c) => ({ c, pr: S.courseProgress(c) })).filter((x) => x.pr.done > 0 && x.pr.pct < 100);
    const lastLesson = last ? S.findLesson(last.courseId, last.lessonId) : null;
    const week = S.last7();
    const maxS = Math.max(1, ...week.map((w) => w.secs));
    return sidebar() + '<main class="main">' + topbar('لوحتي', { theme: st.settings.theme }) +
      '<div class="stat-grid">' +
        '<div class="stat"><div class="k">وقت التعلّم الكلي</div><div class="v">' + Math.round(totals.secs / 60) + '<small> دقيقة</small></div></div>' +
        '<div class="stat"><div class="k">دروس مكتملة</div><div class="v">' + totals.doneLessons + '<small> / ' + totals.all + '</small></div></div>' +
        '<div class="stat"><div class="k">سلسلة الأيام</div><div class="v">' + S.streak() + '<small> يوم</small></div></div>' +
        '<div class="stat"><div class="k">هدف النهاردة</div><div class="v">' + g.pct + '<small> %</small></div></div>' +
      '</div>' +
      '<div class="section-title"><h2>أكمل من حيث توقفت</h2></div>' +
      (lastLesson ?
        '<div class="panel" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;direction:rtl">' +
          '<div style="width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,' + (lastLesson.course.color || ['#6d28d9', '#a855f7']).join(',') + ');font-weight:900;direction:ltr">' + esc(lastLesson.course.glyph || 'KL') + '</div>' +
          '<div style="flex:1;min-width:200px"><div style="font-size:12px;color:var(--muted)">' + esc(lastLesson.course.title) + ' · ' + esc(lastLesson.module.title) + '</div>' +
          '<div style="font-size:15px;font-weight:800">' + esc(lastLesson.lesson.title) + '</div></div>' +
          '<a class="btn primary" href="#/lesson/' + lastLesson.course.id + '/' + lastLesson.lesson.id + '">' + icon('play') + 'كمّل الدرس</a>' +
        '</div>' :
        '<div class="empty"><b>لسه ما بدأتش</b>افتح أي كورس وابدأ أول درس.</div>') +
      '<div class="section-title"><h2>كورسات شغّالة</h2><a class="btn sm" href="#/courses">كل الكورسات ' + icon('arrow') + '</a></div>' +
      (inProgress.length ? '<div class="grid">' + inProgress.slice(0, 3).map((x) => courseCard(x.c)).join('') + '</div>' :
        '<div class="empty"><b>مفيش كورس شغّال</b>ابدأ كورس من صفحة الكورسات.</div>') +
      '<div class="section-title"><h2>وقت التعلّم آخر ٧ أيام</h2></div>' +
      '<div class="panel"><div class="week">' + week.map((w) => '<div class="col"><div class="b" style="height:' + Math.max(3, Math.round((w.secs / maxS) * 90)) + '%"></div><div class="d">' + esc(w.label) + '</div></div>').join('') + '</div></div>' +
    '</main>';
  }

  /* ===== التوجيه ===== */
  function currentRoute() {
    const h = location.hash.replace(/^#\/?/, '') || 'courses';
    const parts = h.split('/');
    return { base: parts[0] || 'courses', parts };
  }

  function render() {
    const r = currentRoute();
    const V = window.KLViews || {};
    const map = {
      courses: viewCourses, dashboard: viewDashboard, paths: V.viewPaths, path: V.viewPath,
      course: V.viewCourse, lesson: V.viewLesson, goals: V.viewGoals, tutor: V.viewTutor,
      review: V.viewReview, new: V.viewEditor, edit: V.viewEditor, settings: V.viewSettings
    };
    const fn = map[r.base] || viewCourses;
    const html = r.base === 'new' || r.base === 'edit' ? fn(r.parts[1] || null) : fn(r.parts[1], r.parts[2]);
    app.innerHTML = html;
    window.scrollTo({ top: 0 });
    if (window.KLEvents && window.KLEvents.afterRender) window.KLEvents.afterRender(r);
  }

  window.KLUI = { esc, icon, toast, modal, closeModal, render, fmtH, LVL, lvlClass, ui, currentRoute, coverArt, coverArtSvg, sidebar, topbar };
})();
