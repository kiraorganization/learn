/* KIRA Learn — الشاشات */
(function () {
  const S = window.KL;
  const U = window.KLUI;
  const esc = U.esc, icon = U.icon, fmtH = U.fmtH, LVL = U.LVL, lvlClass = U.lvlClass, ui = U.ui;

  function ring(pct, label) {
    const r = 40, c = 2 * Math.PI * r;
    const off = c * (1 - pct / 100);
    return '<div class="ring"><svg viewBox="0 0 96 96" width="96" height="96">' +
      '<circle cx="48" cy="48" r="' + r + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/>' +
      '<circle cx="48" cy="48" r="' + r + '" fill="none" stroke="url(#g1)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>' +
      '</svg><div><b>' + pct + '%</b><small>' + esc(label || '') + '</small></div></div>';
  }

  function typeIcon(t) { return t === 'code' ? icon('code') : t === 'quiz' ? icon('quiz') : icon('text'); }

  /* ================= تفاصيل الكورس ================= */
  function viewCourse(courseId) {
    const c = S.course(courseId);
    if (!c) return '<main class="main"><div class="empty"><b>الكورس غير موجود</b><a class="btn sm" href="#/courses">رجوع للكورسات</a></div></main>';
    const pr = S.courseProgress(c);
    const lessons = S.lessons(c);
    const firstUndone = lessons.find((x) => !S.isDone(c.id, x.lesson.id)) || lessons[0];
    const mods = c.modules.map((m, i) => {
      const done = m.lessons.filter((l) => S.isDone(c.id, l.id)).length;
      const closed = ui.modOpen[c.id + m.id] === false;
      return '<section class="mod ' + (closed ? 'closed' : '') + '">' +
        '<header data-act="toggle-mod" data-key="' + c.id + m.id + '"><span class="n">' + (i + 1) + '</span><h3>' + esc(m.title) + '</h3>' +
        '<span class="cnt">' + done + '/' + m.lessons.length + ' دروس</span>' + icon('chev', 'chev') + '</header>' +
        '<div class="lessons ' + (closed ? 'closed' : '') + '">' + m.lessons.map((l) => {
          const doneL = S.isDone(c.id, l.id);
          return '<div class="lesson-row ' + (doneL ? 'done' : '') + '" data-act="open-lesson" data-c="' + c.id + '" data-l="' + l.id + '">' +
            '<span class="ico">' + (doneL ? icon('check') : typeIcon(l.type)) + '</span>' +
            '<span class="t">' + esc(l.title) + '</span><span class="m">' + (l.minutes || 8) + ' دقيقة</span>' +
            '<span class="go">' + (doneL ? 'مراجعة' : 'ابدأ') + '</span></div>';
        }).join('') + '</div></section>';
    }).join('');

    return U.sidebar() +
    '<main class="main">' +
      '<div class="topbar"><button class="iconbtn" data-act="back" title="رجوع">' + icon('back') + '</button><h1 style="font-size:17px">تفاصيل الكورس</h1><div class="spacer"></div>' +
        '<button class="btn sm" data-act="edit-course" data-id="' + c.id + '">' + icon('edit') + 'تحرير</button>' +
        '<button class="btn sm" data-act="ask-course" data-id="' + c.id + '">' + icon('spark') + 'اسأل المدرّس</button>' +
      '</div>' +
      '<div class="hero"><div class="art" style="' + U.coverArt(c) + ';opacity:.55"></div>' + U.coverArtSvg(c.topic) + '<div class="inner">' +
        '<div class="txt"><h1>' + esc(c.title) + '</h1><p>' + esc(c.desc) + '</p>' +
          '<div class="badges"><span class="badge">' + LVL[c.level] + '</span><span class="badge">' + (c.hours || 8) + ' ساعة</span>' +
          '<span class="badge">' + lessons.length + ' درس</span><span class="badge">★ ' + (c.rating || 4.7) + '</span>' +
          (c.topic ? '<span class="badge">' + esc(c.topic) + '</span>' : '') + '</div>' +
        '</div>' +
        '<div class="side">' + ring(pr.pct, pr.done + ' من ' + pr.total) +
          '<a class="btn primary" href="#/lesson/' + c.id + '/' + firstUndone.lesson.id + '">' + icon('play') + (pr.done ? 'أكمل التعلّم' : 'ابدأ الآن') + '</a>' +
        '</div>' +
      '</div></div>' +
      '<div class="modlist">' + mods + '</div>' +
      '<div class="section-title"><h2>بطاقات هذا الكورس</h2><button class="btn sm" data-act="add-card" data-c="' + c.id + '">' + icon('plus') + 'بطاقة</button></div>' +
      '<div class="grid two">' + (S.state.cards.filter((x) => x.courseId === c.id).slice(0, 4).map((x) =>
        '<div class="panel" style="direction:rtl"><div style="font-size:13px;font-weight:700">' + esc(x.front) + '</div><div class="muted" style="font-size:12px;margin-top:6px;line-height:1.8">' + esc(x.back) + '</div></div>').join('') ||
        '<div class="empty" style="grid-column:1/-1"><b>مفيش بطاقات بعد</b>أضف بطاقة من أي درس لتراجعها لاحقًا بالمراجعة المتباعدة.</div>') + '</div>' +
    '</main>';
  }

  /* ================= الدرس ================= */
  function blockHtml(b) {
    if (b.t === 'h') return '<h2>' + esc(b.text) + '</h2>';
    if (b.t === 'p') return '<p>' + esc(b.text) + '</p>';
    if (b.t === 'note') return '<div class="note">' + esc(b.text) + '</div>';
    if (b.t === 'ul') return '<ul>' + (b.items || []).map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>';
    if (b.t === 'code') {
      const code = esc(b.code || '')
        .replace(/(\/\/[^\n]*)/g, '<span class="cm">$1</span>')
        .replace(/(#[^\n]*)/g, '<span class="cm">$1</span>');
      return '<pre dir="ltr"><code>' + code + '</code></pre>';
    }
    return '';
  }

  function viewLesson(courseId, lessonId) {
    const f = S.findLesson(courseId, lessonId);
    if (!f) return '<main class="main"><div class="empty"><b>الدرس غير موجود</b><a class="btn sm" href="#/courses">رجوع</a></div></main>';
    const { course, module, lesson } = f;
    const flat = S.lessons(course);
    const idx = flat.findIndex((x) => x.lesson.id === lesson.id);
    const prev = flat[idx - 1], next = flat[idx + 1];
    const done = S.isDone(course.id, lesson.id);
    if (!ui.openedLesson || ui.openedLesson !== course.id + '/' + lesson.id) {
      ui.openedLesson = course.id + '/' + lesson.id;
      S.openLesson(course.id, lesson.id);
    }
    const quiz = lesson.type === 'quiz' && lesson.quiz ? lesson.quiz : null;
    const state = ui.quizState[course.id + '/' + lesson.id] || {};

    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><button class="iconbtn" data-act="back" title="رجوع">' + icon('back') + '</button>' +
        '<h1 style="font-size:17px">' + esc(course.title) + '</h1><div class="spacer"></div>' +
        '<span class="pill">' + (idx + 1) + ' / ' + flat.length + '</span>' +
      '</div>' +
      '<div class="lesson-wrap">' +
        '<article class="article">' +
          '<div class="crumbs"><a href="#/course/' + course.id + '">' + esc(course.title) + '</a> · ' + esc(module.title) + '</div>' +
          '<h1>' + esc(lesson.title) + '</h1>' +
          '<div class="lead">' + (lesson.minutes || 8) + ' دقيقة قراءة · ' + (lesson.type === 'code' ? 'درس كود' : lesson.type === 'quiz' ? 'سؤال قصير' : 'درس نصي') + '</div>' +
          '<div class="blocks">' + (lesson.blocks || []).map(blockHtml).join('') + '</div>' +
          (quiz ? '<div class="quizbox"><h3>سؤال قصير</h3><p>' + esc(quiz.prompt) + '</p>' +
            '<textarea placeholder="اكتب إجابتك هنا..." data-quiz-input="1">' + esc(state.answer || '') + '</textarea>' +
            '<div style="display:flex;gap:8px;margin-top:10px;direction:rtl"><button class="btn sm primary" data-act="reveal-answer" data-c="' + course.id + '" data-l="' + lesson.id + '">اعرض الإجابة النموذجية</button>' +
            '<button class="btn sm" data-act="quiz-done" data-c="' + course.id + '" data-l="' + lesson.id + '">قيّم إجابتي كصحيحة</button></div>' +
            (state.revealed ? '<div class="model"><b>الإجابة النموذجية:</b> ' + esc(quiz.answer) + '</div>' : '') +
          '</div>' : '') +
          '<div class="lesson-foot">' +
            (prev ? '<a class="btn sm" href="#/lesson/' + course.id + '/' + prev.lesson.id + '">' + icon('back') + 'السابق</a>' : '<span></span>') +
            '<button class="btn ' + (done ? 'primary' : 'primary') + '" data-act="toggle-done" data-c="' + course.id + '" data-l="' + lesson.id + '">' + icon('check') + (done ? 'تم الإكمال ✓' : 'علّم كمكتمل') + '</button>' +
            (next ? '<a class="btn sm" href="#/lesson/' + course.id + '/' + next.lesson.id + '">التالي' + icon('arrow') + '</a>' : '<span></span>') +
          '</div>' +
        '</article>' +
        '<aside class="side-stack">' +
          '<div class="panel"><h2>عن الدرس</h2>' +
            '<div class="kv"><span>الكورس</span><b>' + esc(course.title) + '</b></div>' +
            '<div class="kv"><span>الوحدة</span><b>' + esc(module.title) + '</b></div>' +
            '<div class="kv"><span>المدة</span><b>' + (lesson.minutes || 8) + ' دقيقة</b></div>' +
            '<div class="kv"><span>الحالة</span><b>' + (done ? 'مكتمل' : 'قيد التعلّم') + '</b></div>' +
            '<div class="bar" style="margin-top:10px"><i style="width:' + S.courseProgress(course).pct + '%"></i></div>' +
          '</div>' +
          '<div class="panel"><h2>المدرّس المحلي</h2><div class="side-note">اسأل عن أي حاجة في الدرس، أو ولّد أسئلة مراجعة من نصه.</div>' +
            '<button class="btn block sm primary" style="margin-top:10px" data-act="ask-lesson" data-c="' + course.id + '" data-l="' + lesson.id + '">' + icon('spark') + 'اسأل عن الدرس</button>' +
            '<button class="btn block sm" style="margin-top:8px" data-act="gen-questions" data-c="' + course.id + '" data-l="' + lesson.id + '">' + icon('quiz') + 'ولّد أسئلة مراجعة</button>' +
            '<button class="btn block sm" style="margin-top:8px" data-act="add-card" data-c="' + course.id + '" data-l="' + lesson.id + '">' + icon('plus') + 'أضف بطاقة مراجعة</button>' +
          '</div>' +
        '</aside>' +
      '</div>' +
    '</main>';
  }

  window.KLViews = { viewCourse, viewLesson, ring, typeIcon, blockHtml };
})();

(function () {
  const S = window.KL;
  const U = window.KLUI;
  const esc = U.esc, icon = U.icon, fmtH = U.fmtH, LVL = U.LVL, ui = U.ui;

  /* ================= المسارات ================= */
  function pathCard(p) {
    const pr = S.pathProgress(p);
    const [c1, c2] = p.color || ['#6d28d9', '#a855f7'];
    return '<div class="path-card">' +
      '<div class="path-head">' +
        '<div class="tile" style="background:linear-gradient(135deg,' + c1 + ',' + c2 + ')">' + esc(p.glyph || 'P') + '</div>' +
        '<div style="flex:1"><h3>' + esc(p.title) + '</h3><div class="s">' + LVL[p.level] + ' · ' + (p.courseIds || []).length + ' كورسات · ' + pr.pct + '% مكتمل</div></div>' +
      '</div>' +
      '<div class="path-steps">' + (p.courseIds || []).map((cid, i) => {
        const c = S.course(cid);
        if (!c) return '';
        const unlocked = S.pathUnlocked(p, cid);
        const cp = S.courseProgress(c);
        return '<div class="step ' + (unlocked ? '' : 'locked') + '"><span class="idx">' + (cp.pct === 100 ? '✓' : (i + 1)) + '</span>' +
          '<span class="name">' + esc(c.title) + '</span><span class="st">' + (unlocked ? cp.pct + '%' : 'مقفول') + '</span>' +
          (unlocked ? '' : icon('lock')) + '</div>';
      }).join('') + '</div>' +
      '<div class="bar"><i style="width:' + pr.pct + '%"></i></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px;direction:rtl"><a class="btn sm primary" href="#/path/' + p.id + '">افتح المسار</a>' +
      '<button class="btn sm danger" data-act="del-path" data-id="' + p.id + '">' + icon('trash') + '</button></div>' +
    '</div>';
  }

  function viewPaths() {
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><h1>مسارات التعلّم</h1><div class="spacer"></div>' +
        '<button class="btn primary" data-act="new-path">' + icon('plus') + 'مسار جديد</button></div>' +
      '<div class="pills"><span class="pill active">كل المسارات</span><span class="pill">مرتّبة حسب المتطلبات</span></div>' +
      (S.state.paths.length ? '<div class="grid two">' + S.state.paths.map(pathCard).join('') + '</div>' :
        '<div class="empty"><b>مفيش مسارات بعد</b>أنشئ مسارًا واربط فيه الكورسات بترتيب ومتطلبات سابقة.</div>') +
    '</main>';
  }

  function viewPath(pathId) {
    const p = S.path(pathId);
    if (!p) return U.sidebar() + '<main class="main"><div class="empty"><b>المسار غير موجود</b><a class="btn sm" href="#/paths">رجوع</a></div></main>';
    const pr = S.pathProgress(p);
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><button class="iconbtn" data-act="back">' + icon('back') + '</button><h1 style="font-size:17px">' + esc(p.title) + '</h1></div>' +
      '<div class="panel" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;direction:rtl;margin-bottom:18px">' +
        '<div style="flex:1;min-width:240px"><div style="font-size:13px;color:var(--muted);line-height:1.9">' + esc(p.desc) + '</div>' +
        '<div class="bar" style="margin-top:12px"><i style="width:' + pr.pct + '%"></i></div>' +
        '<div class="kv" style="margin-top:6px"><span>' + pr.done + ' من ' + pr.total + ' درس</span><b>' + pr.pct + '%</b></div></div>' +
        U.KLring ? '' : '' +
      '</div>' +
      '<div class="grid two">' + (p.courseIds || []).map((cid, i) => {
        const c = S.course(cid);
        if (!c) return '';
        const unlocked = S.pathUnlocked(p, cid);
        const cp = S.courseProgress(c);
        return '<article class="card" data-act="' + (unlocked ? 'open-course' : 'locked') + '" data-id="' + c.id + '" style="' + (unlocked ? '' : 'opacity:.62') + '">' +
          '<div class="cover"><div class="art" style="' + U.coverArt(c) + '"></div><div class="glyph">' + esc(c.glyph) + '</div>' +
          '<span class="chip">خطوة ' + (i + 1) + '</span><span class="rate">' + (unlocked ? cp.pct + '%' : '🔒') + '</span></div>' +
          '<div class="body"><div class="meta-row"><span class="lvl ' + U.lvlClass(c.level) + '"><i class="d"></i>' + LVL[c.level] + '</span><span class="hours">' + (c.hours || 8) + ' ساعة</span></div>' +
          '<h3>' + esc(c.title) + '</h3><p class="desc">' + esc(c.desc) + '</p>' +
          '<div class="cta"><button class="btn ' + (unlocked ? '' : 'ghost') + '" data-act="' + (unlocked ? 'open-course' : 'locked') + '" data-id="' + c.id + '">' +
          (unlocked ? (cp.pct ? 'أكمل التعلّم' : 'ابدأ الآن') : 'مقفول — أكمل الكورس السابق أولًا') + '</button></div></div></article>';
      }).join('') + '</div>' +
    '</main>';
  }

  /* ================= الأهداف ================= */
  function viewGoals() {
    const g = S.todayGoal();
    const totals = S.totals();
    const week = S.last7();
    const maxS = Math.max(1, ...week.map((w) => w.secs));
    const cells = [];
    const today = new Date();
    for (let i = 55; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const k = S.todayKey(d);
      const a = S.state.activity[k] || { secs: 0, lessons: 0 };
      const lvl = !a.secs && !a.lessons ? '' : a.secs >= 1800 ? 'l3' : a.secs >= 600 ? 'l2' : 'l1';
      cells.push('<i class="' + lvl + (i === 0 ? ' today' : '') + '" title="' + k + ' — ' + Math.round(a.secs / 60) + ' دقيقة"></i>');
    }
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><h1>الأهداف والسلسلة</h1></div>' +
      '<div class="stat-grid">' +
        '<div class="stat"><div class="k">سلسلة الأيام الحالية</div><div class="v">' + S.streak() + '<small> يوم</small></div></div>' +
        '<div class="stat"><div class="k">إجمالي وقت التعلّم</div><div class="v">' + Math.round(totals.secs / 60) + '<small> دقيقة</small></div></div>' +
        '<div class="stat"><div class="k">أيام نشطة</div><div class="v">' + totals.activeDays + '</div></div>' +
        '<div class="stat"><div class="k">دروس مكتملة</div><div class="v">' + totals.doneLessons + '<small> / ' + totals.all + '</small></div></div>' +
      '</div>' +
      '<div class="section-title"><h2>هدف النهاردة</h2></div>' +
      '<div class="grid two">' +
        '<div class="panel">' +
          '<div class="kv"><span>الوقت اليوم</span><b>' + g.mins + ' / ' + g.goalM + ' دقيقة</b></div>' +
          '<div class="bar"><i style="width:' + g.pctM + '%"></i></div>' +
          '<div class="kv" style="margin-top:12px"><span>الدروس</span><b>' + g.lessons + ' / ' + g.goalL + '</b></div>' +
          '<div class="bar"><i style="width:' + g.pctL + '%"></i></div>' +
          '<form class="form-row" style="margin-top:16px" data-form="goal">' +
            '<div class="field"><label>دقائق يوميًا</label><input type="number" name="minutes" min="5" max="600" value="' + g.goalM + '"></div>' +
            '<div class="field"><label>دروس يوميًا</label><input type="number" name="lessons" min="1" max="20" value="' + g.goalL + '"></div>' +
            '<button class="btn primary" type="submit">حفظ الهدف</button>' +
          '</form>' +
        '</div>' +
        '<div class="panel"><h2>آخر ٧ أيام</h2><div class="week">' + week.map((w) =>
          '<div class="col"><div class="b" style="height:' + Math.max(3, Math.round((w.secs / maxS) * 100)) + '%"></div><div class="d">' + esc(w.label) + '</div></div>').join('') + '</div>' +
          '<div class="side-note" style="margin-top:8px">السلسلة بتتحسب من نشاط حقيقي: إكمال درس واحد أو ٥ دقايق تعلّم في اليوم.</div>' +
        '</div>' +
      '</div>' +
      '<div class="section-title"><h2>نشاط آخر ٨ أسابيع</h2></div>' +
      '<div class="panel"><div class="heat">' + cells.join('') + '</div>' +
      '<div class="side-note" style="margin-top:10px">كل مربع يوم. الأغمق = وقت تعلّم أطول.</div></div>' +
    '</main>';
  }

  /* ================= الإعدادات ================= */
  function viewSettings() {
    const bytes = (() => { try { return new Blob([localStorage.getItem('kira-learn:v1') || '']).size; } catch (e) { return 0; } })();
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><h1>الإعدادات</h1></div>' +
      '<div class="grid two">' +
        '<div class="panel"><h2>النسخ الاحتياطي</h2>' +
          '<div class="side-note">كل بياناتك (الكورسات، التقدّم، الأهداف، البطاقات) محفوظة في متصفحك فقط. صدّرها كملف JSON للاحتفاظ بها أو نقلها لجهاز تاني.</div>' +
          '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;direction:rtl">' +
            '<button class="btn primary" data-act="export">' + icon('download') + 'تصدير JSON</button>' +
            '<button class="btn" data-act="import">' + icon('upload') + 'استيراد JSON</button>' +
          '</div>' +
          '<div class="kv" style="margin-top:14px"><span>حجم البيانات المحفوظة</span><b>' + Math.round(bytes / 1024) + ' كيلوبايت</b></div>' +
        '</div>' +
        '<div class="panel"><h2>بيانات المنصة</h2>' +
          '<div class="kv"><span>الكورسات</span><b>' + S.state.courses.length + '</b></div>' +
          '<div class="kv"><span>المسارات</span><b>' + S.state.paths.length + '</b></div>' +
          '<div class="kv"><span>البطاقات</span><b>' + S.state.cards.length + '</b></div>' +
          '<div class="kv"><span>دروس مكتملة</span><b>' + S.totals().doneLessons + '</b></div>' +
          '<div style="display:flex;gap:8px;margin-top:14px;direction:rtl"><button class="btn danger" data-act="reset">' + icon('refresh') + 'إعادة ضبط كاملة</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="panel" style="margin-top:16px"><h2>عن KIRA Learn</h2>' +
        '<div class="side-note">منصة تعلّم منظّم: كورسات ومسارات وتقدّم وأهداف وسلسلة أيام ومدرّس محلي يجاوب من محتوى دروسك. مجانية بالكامل، بدون حسابات، وكل شيء محفوظ في متصفحك. تعمل بدون أي API مدفوع.</div>' +
      '</div>' +
    '</main>';
  }

  window.KLViews.viewPaths = viewPaths;
  window.KLViews.viewPath = viewPath;
  window.KLViews.viewGoals = viewGoals;
  window.KLViews.viewSettings = viewSettings;
})();

(function () {
  const S = window.KL;
  const U = window.KLUI;
  const esc = U.esc, icon = U.icon, LVL = U.LVL, ui = U.ui;

  /* ================= المدرّس ================= */
  function tutorMsg(m) {
    if (m.role === 'me') return '<div class="msg me">' + esc(m.text) + '</div>';
    let body = esc(m.text).replace(/\n/g, '<br>').replace(/\[(\d+)\]/g, '<span class="cite" data-act="cite" data-n="$1">$1</span>');
    let src = '';
    if (m.sources && m.sources.length) {
      src = '<div class="src">المصادر: ' + m.sources.map((s) =>
        '<a href="#/lesson/' + s.courseId + '/' + s.lessonId + '">[' + s.n + '] ' + esc(s.courseTitle) + ' — ' + esc(s.lessonTitle) + '</a>').join(' · ') + '</div>';
    }
    return '<div class="msg bot">' + body + src + '</div>';
  }

  function viewTutor() {
    const log = ui.tutorLog.length ? ui.tutorLog : [{ role: 'bot', text: 'أنا المدرّس المحلي في KIRA Learn. بجاوب من محتوى دروسك نفسها وأحطّ رقم مرجع لكل جملة — مفيش توليد حر. اسألني عن أي موضوع في كورساتك.' }];
    const courses = S.state.courses;
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><h1>المدرّس الذكي</h1><div class="spacer"></div>' +
        '<button class="btn sm" data-act="clear-chat">' + icon('refresh') + 'محادثة جديدة</button></div>' +
      '<div class="tutor-wrap">' +
        '<section class="chat">' +
          '<div class="log" id="chat-log">' + log.map(tutorMsg).join('') + '</div>' +
          '<div class="suggest">' +
            ['إيه الفرق بين let وconst؟', 'إزاي أقيّم نموذج تعلم آلة؟', 'ما هو التطبيع في قواعد البيانات؟', 'إيه الفرق بين UX وUI؟']
              .map((q) => '<button data-act="ask" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') +
          '</div>' +
          '<form class="composer" data-form="ask"><input name="q" placeholder="اسأل عن أي حاجة في الدروس..." autocomplete="off"><button class="btn primary" type="submit">' + icon('send') + 'اسأل</button></form>' +
        '</section>' +
        '<aside class="side-stack">' +
          '<div class="panel"><h2>ولّد أسئلة من درس</h2>' +
            '<div class="field" style="margin-bottom:8px"><label>الكورس</label><select id="gen-course" data-act="gen-course">' +
              courses.map((c) => '<option value="' + c.id + '">' + esc(c.title) + '</option>').join('') + '</select></div>' +
            '<div class="field" style="margin-bottom:10px"><label>الدرس</label><select id="gen-lesson"></select></div>' +
            '<button class="btn block sm primary" data-act="gen-from-panel">' + icon('quiz') + 'ولّد ٤ أسئلة</button>' +
          '</div>' +
          '<div class="panel"><h2>كيف يعمل؟</h2><div class="side-note">المدرّس يفهرس نص كل درس محليًا، ويستخرج أقرب الجمل لسؤالك، ويعرضها مع رقم المرجع. مفيش اتصال بأي خدمة خارجية، ومفيش اختراع إجابات خارج المحتوى.</div></div>' +
        '</aside>' +
      '</div>' +
    '</main>';
  }

  /* ================= المراجعة ================= */
  function viewReview() {
    const due = S.dueCards();
    const card = due[0];
    const total = S.state.cards.length;
    const reviewed = S.state.cards.filter((c) => (c.reps || 0) > 0).length;
    let flash = '<div class="empty"><b>مفيش بطاقات مستحقة</b>أضف بطاقة من أي درس أو من النموذج جنب.</div>';
    if (card) {
      flash = '<div class="flash ' + (ui.flashShown ? 'flipped' : '') + '" data-act="flip">' +
        '<div class="inner"><div class="face">' + esc(card.front) + '</div><div class="face back">' + esc(card.back) + '</div></div></div>' +
        '<div class="grade-row">' +
          '<button class="btn" data-act="grade" data-g="0">أعد<small>١٠ دقايق</small></button>' +
          '<button class="btn" data-act="grade" data-g="1">صعب<small>+يوم</small></button>' +
          '<button class="btn" data-act="grade" data-g="2">جيد<small>حسب الفاصل</small></button>' +
          '<button class="btn primary" data-act="grade" data-g="3">سهل<small>فاصل أطول</small></button>' +
        '</div>';
    }
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><h1>المراجعة المتباعدة</h1><div class="spacer"></div><button class="btn sm" data-act="add-card">' + icon('plus') + 'بطاقة جديدة</button></div>' +
      '<div class="stat-grid">' +
        '<div class="stat"><div class="k">مستحقة الآن</div><div class="v">' + due.length + '</div></div>' +
        '<div class="stat"><div class="k">كل البطاقات</div><div class="v">' + total + '</div></div>' +
        '<div class="stat"><div class="k">تمت مراجعتها</div><div class="v">' + reviewed + '</div></div>' +
        '<div class="stat"><div class="k">دقة التذكّر</div><div class="v">' + (total ? Math.round((S.state.cards.reduce((n, c) => n + (c.reps || 0), 0) / Math.max(1, S.state.cards.reduce((n, c) => n + (c.reps || 0) + (c.lapses || 0), 0))) * 100) : 0) + '<small> %</small></div></div>' +
      '</div>' +
      '<div class="grid two" style="margin-top:18px">' +
        '<div class="panel"><h2>البطاقة الحالية</h2>' + flash +
          (card ? '<div class="side-note" style="margin-top:10px">اضغط البطاقة لرؤية الظهر، ثم قيّم نفسك بصدق حتى يعمل الجدول صح.</div>' : '') +
        '</div>' +
        '<div class="panel"><h2>بطاقاتك (' + total + ')</h2>' +
          '<div style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto">' +
          (S.state.cards.length ? S.state.cards.slice().sort((a, b) => (a.due || 0) - (b.due || 0)).map((c) => {
            const dt = new Date(c.due || Date.now());
            const dueTxt = (c.due || 0) <= Date.now() ? 'مستحقة الآن' : 'بعد ' + Math.max(1, Math.round(((c.due - Date.now()) / 86400000))) + ' يوم';
            return '<div class="step"><span class="idx">' + (c.reps || 0) + '</span><span class="name">' + esc(c.front) + '</span>' +
              '<span class="st">' + dueTxt + '</span><button class="iconbtn" style="width:26px;height:26px" data-act="del-card" data-id="' + c.id + '">' + icon('trash') + '</button></div>';
          }).join('') : '<div class="side-note">لسه مفيش بطاقات. أضف أول بطاقة من زر «بطاقة جديدة».</div>') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</main>';
  }

  /* ================= محرّر الكورس ================= */
  function viewEditor(courseId) {
    const isNew = !courseId;
    if (!ui.draft || (isNew && !ui.draftIsNew) || (!isNew && (ui.draftIsNew || ui.draft.id !== courseId))) {
      if (courseId) {
        const c = S.course(courseId);
        ui.draft = c ? JSON.parse(JSON.stringify(c)) : null;
        ui.draftIsNew = false;
      } else {
        ui.draft = {
          id: 'c-' + Date.now().toString(36), title: '', desc: '', level: 'beginner', topic: 'برمجة',
          hours: 6, rating: 4.7, tags: [], glyph: 'NEW', color: ['#6d28d9', '#a855f7'],
          modules: [{ id: 'm-' + Date.now().toString(36), title: 'الوحدة الأولى', lessons: [] }]
        };
        ui.draftIsNew = true;
      }
    }
    const d = ui.draft;
    if (!d) return U.sidebar() + '<main class="main"><div class="empty"><b>الكورس غير موجود</b></div></main>';
    const lessonsCount = d.modules.reduce((n, m) => n + m.lessons.length, 0);
    return U.sidebar() + '<main class="main">' +
      '<div class="topbar"><button class="iconbtn" data-act="back">' + icon('back') + '</button>' +
        '<h1 style="font-size:17px">' + (courseId ? 'تحرير كورس' : 'كورس جديد') + '</h1><div class="spacer"></div>' +
        '<button class="btn sm" data-act="cancel-edit">إلغاء</button>' +
        '<button class="btn sm primary" data-act="save-course">' + icon('check') + 'حفظ الكورس</button></div>' +
      '<div class="editor">' +
        '<div>' +
          '<div class="panel" style="margin-bottom:14px">' +
            '<div class="form-row">' +
              '<div class="field" style="flex:1;min-width:240px"><label>عنوان الكورس</label><input id="f-title" value="' + esc(d.title) + '" placeholder="مثال: أساسيات React"></div>' +
              '<div class="field"><label>المستوى</label><select id="f-level">' +
                ['beginner', 'intermediate', 'advanced'].map((v) => '<option value="' + v + '"' + (d.level === v ? ' selected' : '') + '>' + LVL[v] + '</option>').join('') + '</select></div>' +
              '<div class="field"><label>الموضوع</label><input id="f-topic" value="' + esc(d.topic || '') + '" placeholder="برمجة"></div>' +
              '<div class="field" style="width:90px"><label>ساعات</label><input id="f-hours" type="number" min="1" max="100" value="' + (d.hours || 6) + '"></div>' +
            '</div>' +
            '<div class="field" style="margin-top:10px"><label>الوصف</label><textarea id="f-desc" placeholder="سطرين يوضحوا الكورس بيتعلّم إيه">' + esc(d.desc) + '</textarea></div>' +
            '<div class="form-row" style="margin-top:10px">' +
              '<div class="field" style="flex:1"><label>وسوم (مفصولة بفاصلة)</label><input id="f-tags" value="' + esc((d.tags || []).join(', ')) + '"></div>' +
              '<div class="field" style="width:90px"><label>رمز الغلاف</label><input id="f-glyph" value="' + esc(d.glyph || '') + '" maxlength="4"></div>' +
            '</div>' +
          '</div>' +
          '<div class="section-title"><h2>الوحدات والدروس (' + lessonsCount + ' درس)</h2>' +
            '<button class="btn sm" data-act="add-module">' + icon('plus') + 'وحدة</button></div>' +
          d.modules.map((m, mi) => '<div class="mod-edit">' +
            '<div class="mtitle"><span class="n" style="width:24px;height:24px;border-radius:7px;display:grid;place-items:center;background:rgba(139,92,246,.18);font-size:11px;font-weight:800">' + (mi + 1) + '</span>' +
              '<input value="' + esc(m.title) + '" data-mod-title="' + m.id + '" placeholder="عنوان الوحدة">' +
              '<button class="iconbtn" style="width:30px;height:30px" data-act="del-module" data-id="' + m.id + '">' + icon('trash') + '</button></div>' +
            m.lessons.map((l) => '<div class="lesson-edit">' +
              '<select data-lesson-type="' + l.id + '">' +
                [['text', 'نص'], ['code', 'كود'], ['quiz', 'سؤال']].map(([v, t]) => '<option value="' + v + '"' + (l.type === v ? ' selected' : '') + '>' + t + '</option>').join('') +
              '</select>' +
              '<input value="' + esc(l.title) + '" data-lesson-title="' + l.id + '">' +
              '<input style="width:58px" type="number" min="1" max="120" value="' + (l.minutes || 8) + '" data-lesson-min="' + l.id + '">' +
              '<button class="iconbtn" style="width:30px;height:30px" data-act="edit-lesson" data-m="' + m.id + '" data-l="' + l.id + '">' + icon('edit') + '</button>' +
              '<button class="iconbtn" style="width:30px;height:30px" data-act="del-lesson" data-m="' + m.id + '" data-l="' + l.id + '">' + icon('trash') + '</button>' +
            '</div>').join('') +
            '<button class="btn sm" data-act="add-lesson" data-m="' + m.id + '">' + icon('plus') + 'درس</button>' +
          '</div>').join('') +
        '</div>' +
        '<aside class="side-stack">' +
          '<div class="panel"><h2>معاينة</h2>' +
            '<div class="card"><div class="cover" style="height:110px"><div class="art" style="' + U.coverArt(d) + '"></div><div class="glyph" style="font-size:36px">' + esc(d.glyph || 'NEW') + '</div>' +
            '<span class="chip">' + esc(d.topic || 'عام') + '</span></div>' +
            '<div class="body"><div class="meta-row"><span class="lvl ' + U.lvlClass(d.level) + '"><i class="d"></i>' + LVL[d.level] + '</span><span class="hours">' + (d.hours || 6) + ' ساعة</span></div>' +
            '<h3>' + esc(d.title || 'عنوان الكورس') + '</h3><p class="desc">' + esc(d.desc || 'وصف مختصر يظهر هنا.') + '</p></div></div>' +
          '</div>' +
          '<div class="panel"><h2>ملاحظات</h2><div class="side-note">كل حاجة بتتحفظ في متصفحك. بعد الحفظ هتلاقي الكورس في صفحة الكورسات وتقدر تضيفه لمسار.</div></div>' +
        '</aside>' +
      '</div>' +
    '</main>';
  }

  window.KLViews.viewTutor = viewTutor;
  window.KLViews.viewReview = viewReview;
  window.KLViews.viewEditor = viewEditor;
  window.KLViews.tutorMsg = tutorMsg;
})();
