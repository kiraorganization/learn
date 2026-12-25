/* KIRA Learn — التفاعل والأحداث */
(function () {
  const S = window.KL;
  const U = window.KLUI;
  const esc = U.esc, icon = U.icon, ui = U.ui;
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ===== أدوات ===== */
  function go(hash) { location.hash = hash; }

  function searchNow(q) {
    const hits = window.KLTutor.search(q, 8);
    return hits;
  }

  function askTutor(q) {
    if (!q || !q.trim()) return;
    ui.tutorLog.push({ role: 'me', text: q.trim() });
    const res = window.KLTutor.answer(q);
    ui.tutorLog.push({ role: 'bot', text: res.text, sources: res.sources });
    if (ui.tutorLog.length > 40) ui.tutorLog = ui.tutorLog.slice(-40);
    if (U.currentRoute().base !== 'tutor') go('#/tutor'); else U.render();
    const log = qs('#chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  /* ===== بطاقة جديدة ===== */
  function openCardModal(courseId, lessonId) {
    let front = '', back = '';
    if (lessonId) {
      const f = S.findLesson(courseId, lessonId);
      if (f) {
        front = 'ما الفكرة الأساسية في درس: ' + f.lesson.title + '؟';
        const p = (f.lesson.blocks || []).find((b) => b.t === 'p');
        back = p ? p.text : f.lesson.title;
      }
    }
    U.modal('<h2>بطاقة مراجعة جديدة</h2><div class="sub">الوجه = سؤال، الظهر = الإجابة. هتتراجع تلقائيًا بالمراجعة المتباعدة.</div>' +
      '<div class="field" style="margin-bottom:10px"><label>الوجه (سؤال)</label><textarea id="card-front" style="min-height:70px">' + esc(front) + '</textarea></div>' +
      '<div class="field"><label>الظهر (الإجابة)</label><textarea id="card-back" style="min-height:90px">' + esc(back) + '</textarea></div>' +
      '<div class="actions"><button class="btn primary" data-act="save-card" data-c="' + (courseId || '') + '" data-l="' + (lessonId || '') + '">حفظ البطاقة</button>' +
      '<button class="btn" data-act="modal-back">إلغاء</button></div>');
  }

  /* ===== تصدير / استيراد ===== */
  function exportJSON() {
    const data = JSON.stringify(S.exportObject(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    const d = new Date();
    const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    a.href = URL.createObjectURL(blob);
    a.download = 'kira-learn-' + stamp + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    U.toast('تم تصدير نسخة JSON من بياناتك', 'ok');
  }

  function importModal() {
    U.modal('<h2>استيراد نسخة JSON</h2><div class="sub">اختر ملف التصدير، أو الصق محتواه. الاستيراد بيستبدل البيانات الحالية.</div>' +
      '<div class="field" style="margin-bottom:10px"><label>ملف JSON</label><input type="file" id="import-file" accept="application/json,.json"></div>' +
      '<div class="field"><label>أو الصق المحتوى</label><textarea id="import-text" style="min-height:120px;direction:ltr;text-align:left"></textarea></div>' +
      '<div class="actions"><button class="btn primary" data-act="do-import">استيراد</button><button class="btn" data-act="modal-back">إلغاء</button></div>');
  }

  function doImport() {
    const txt = (qs('#import-text') || {}).value || '';
    const apply = (raw) => {
      try {
        const obj = JSON.parse(raw);
        S.importObject(obj);
        U.closeModal(); U.toast('تم الاستيراد بنجاح', 'ok'); go('#/courses'); U.render();
      } catch (e) { U.toast('تعذّر الاستيراد: ' + e.message, 'err'); }
    };
    if (txt.trim()) return apply(txt);
    const f = qs('#import-file');
    if (f && f.files && f.files[0]) {
      const r = new FileReader();
      r.onload = () => apply(String(r.result));
      r.readAsText(f.files[0]);
    } else U.toast('اختر ملفًا أو الصق المحتوى', 'err');
  }

  /* ===== مسار جديد ===== */
  function newPathModal() {
    ui.pathSel = [];
    U.modal('<h2>مسار تعلّم جديد</h2><div class="sub">اختر الكورسات بالترتيب. كل كورس يفتح بعد إكمال ٦٠٪ من اللي قبله.</div>' +
      '<div class="field" style="margin-bottom:10px"><label>عنوان المسار</label><input id="p-title" placeholder="مثال: مسار تطوير الويب"></div>' +
      '<div class="field" style="margin-bottom:10px"><label>وصف مختصر</label><textarea id="p-desc" style="min-height:60px"></textarea></div>' +
      '<div class="field" style="margin-bottom:10px"><label>المستوى</label><select id="p-level"><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option></select></div>' +
      '<div class="field"><label>الكورسات (اضغط للاختيار بالترتيب)</label><div style="display:flex;flex-direction:column;gap:6px;max-height:240px;overflow:auto">' +
        S.state.courses.map((c) => '<button type="button" class="step pick" data-act="pick-course" data-id="' + c.id + '"><span class="idx">+</span>' +
          '<span class="name">' + esc(c.title) + '</span><span class="st">' + esc(c.topic || '') + '</span></button>').join('') +
      '</div></div>' +
      '<div class="actions"><button class="btn primary" data-act="save-path">إنشاء المسار</button><button class="btn" data-act="modal-back">إلغاء</button></div>');
  }

  /* ===== استكشاف الكورسات ===== */
  function exploreModal() {
    const items = S.state.courses.map((c) => {
      const pr = S.courseProgress(c);
      return '<div class="lesson-row" data-act="open-course" data-id="' + c.id + '" style="cursor:pointer">' +
        '<span class="ico">' + icon('book') + '</span><span class="t">' + esc(c.title) + '</span>' +
        '<span class="m">' + U.LVL[c.level] + ' · ' + pr.pct + '%</span><span class="go">افتح</span></div>';
    }).join('');
    U.modal('<h2>استكشف كورسات</h2><div class="sub">كل الكورسات المتاحة على جهازك — بما فيها اللي أنشأتها.</div>' +
      '<div style="max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:12px">' + items + '</div>' +
      '<div class="actions"><button class="btn primary" data-act="new-course">' + icon('plus') + 'كورس جديد</button>' +
      '<button class="btn" data-act="modal-back">إغلاق</button></div>');
  }

  /* ===== أسئلة مولّدة ===== */
  function showQuestions(courseId, lessonId) {
    const qsList = window.KLTutor.generateQuestions(courseId, lessonId, 4);
    if (!qsList.length) { U.toast('محتوى الدرس مش كفاية لتوليد أسئلة', 'err'); return; }
    const body = qsList.map((q, i) => {
      if (q.type === 'mcq') {
        return '<div class="qcard"><div class="q">' + (i + 1) + '. ' + esc(q.q) + '</div><div class="opts">' +
          q.options.map((o, oi) => '<button class="opt" data-act="answer-mcq" data-q="' + i + '" data-o="' + oi + '">' + esc(o) + '</button>').join('') +
          '</div><div class="side-note" data-feedback="' + i + '"></div></div>';
      }
      return '<div class="qcard"><div class="q">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
        '<button class="btn sm" data-act="show-open" data-q="' + i + '">اعرض الإجابة من الدرس</button>' +
        '<div class="side-note" data-open="' + i + '" style="display:none;margin-top:8px">' + esc(q.answer || '') + '</div></div>';
    }).join('');
    window.__genQs = qsList;
    U.modal('<h2>أسئلة مراجعة مولّدة</h2><div class="sub">مستخرجة من نص الدرس نفسه: «' + esc((S.findLesson(courseId, lessonId) || { lesson: {} }).lesson.title || '') + '»</div>' + body +
      '<div class="actions"><button class="btn" data-act="modal-back">إغلاق</button></div>');
  }

  /* ===== معالج النقرات ===== */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    const id = el.getAttribute('data-id');

    switch (act) {
      case 'modal-back':
        if (e.target === el || el.classList.contains('modal-back')) U.closeModal();
        break;
      case 'back': history.back(); break;
      case 'theme': {
        const st = S.state.settings;
        st.theme = st.theme === 'light' ? 'dark' : 'light';
        document.body.classList.toggle('light', st.theme === 'light');
        S.save(); U.render(); break;
      }
      case 'topic': ui.topic = el.getAttribute('data-v'); U.render(); break;
      case 'level': ui.level = el.getAttribute('data-v'); U.render(); break;
      case 'open-course': go('#/course/' + id); break;
      case 'open-lesson': go('#/lesson/' + el.getAttribute('data-c') + '/' + el.getAttribute('data-l')); break;
      case 'toggle-mod': {
        const k = el.getAttribute('data-key');
        ui.modOpen[k] = ui.modOpen[k] === false ? true : false;
        U.render(); break;
      }
      case 'toggle-done': {
        const c = el.getAttribute('data-c'), l = el.getAttribute('data-l');
        const now = !S.isDone(c, l);
        S.setDone(c, l, now);
        U.toast(now ? 'تم إكمال الدرس — تحسب في هدف النهاردة' : 'أُلغي الإكمال', now ? 'ok' : '');
        U.render(); break;
      }
      case 'reveal-answer': {
        const c = el.getAttribute('data-c'), l = el.getAttribute('data-l');
        const k = c + '/' + l;
        const ta = qs('textarea[data-quiz-input]');
        ui.quizState[k] = Object.assign({}, ui.quizState[k], { revealed: true, answer: ta ? ta.value : '' });
        U.render(); break;
      }
      case 'quiz-done': {
        const c = el.getAttribute('data-c'), l = el.getAttribute('data-l');
        const ta = qs('textarea[data-quiz-input]');
        const k = c + '/' + l;
        ui.quizState[k] = Object.assign({}, ui.quizState[k], { answer: ta ? ta.value : '' });
        S.setDone(c, l, true);
        U.toast('تم تسجيل إجابتك وإكمال الدرس', 'ok');
        U.render(); break;
      }
      case 'edit-course': go('#/edit/' + id); break;
      case 'ask-course': {
        const c = S.course(id);
        askTutor('اشرح لي فكرة كورس ' + (c ? c.title : '')); break;
      }
      case 'ask-lesson': {
        const f = S.findLesson(el.getAttribute('data-c'), el.getAttribute('data-l'));
        askTutor(f ? 'اشرح لي درس: ' + f.lesson.title : 'اشرح لي الدرس'); break;
      }
      case 'add-card': openCardModal(el.getAttribute('data-c') || null, el.getAttribute('data-l') || null); break;
      case 'save-card': {
        const f = qs('#card-front'), b = qs('#card-back');
        const card = S.addCard(f ? f.value : '', b ? b.value : '', el.getAttribute('data-c') || null, el.getAttribute('data-l') || null);
        if (!card) { U.toast('اكتب الوجه والظهر', 'err'); break; }
        U.closeModal(); U.toast('تمت إضافة البطاقة', 'ok'); U.render(); break;
      }
      case 'del-card': S.deleteCard(id); U.toast('حُذفت البطاقة'); U.render(); break;
      case 'flip': ui.flashShown = !ui.flashShown; U.render(); break;
      case 'grade': S.gradeCard(S.dueCards()[0] ? S.dueCards()[0].id : '', Number(el.getAttribute('data-g'))); ui.flashShown = false; U.render(); break;
      case 'clear-chat': ui.tutorLog = []; U.render(); break;
      case 'ask': askTutor(el.getAttribute('data-q')); break;
      case 'gen-questions': showQuestions(el.getAttribute('data-c'), el.getAttribute('data-l')); break;
      case 'gen-from-panel': {
        const c = qs('#gen-course'), l = qs('#gen-lesson');
        if (c && l && l.value) showQuestions(c.value, l.value);
        break;
      }
      case 'answer-mcq': {
        const qi = Number(el.getAttribute('data-q')), oi = Number(el.getAttribute('data-o'));
        const q = (window.__genQs || [])[qi];
        if (!q) break;
        const box = el.closest('.qcard');
        qsa('.opt', box).forEach((b, i) => {
          b.classList.remove('right', 'wrong');
          if (i === q.correct) b.classList.add('right');
          if (i === oi && oi !== q.correct) b.classList.add('wrong');
        });
        const fb = qs('[data-feedback="' + qi + '"]', box);
        if (fb) fb.textContent = oi === q.correct ? 'إجابة صحيحة ✓' : 'الإجابة الصحيحة مظللة بالأخضر.';
        break;
      }
      case 'show-open': {
        const qi = el.getAttribute('data-q');
        const box = qs('[data-open="' + qi + '"]');
        if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
        break;
      }
      case 'new-course': U.closeModal(); ui.draft = null; go('#/new'); U.render(); break;
      case 'explore': exploreModal(); break;
      case 'new-path': newPathModal(); break;
      case 'pick-course': {
        const cid = el.getAttribute('data-id');
        ui.pathSel = ui.pathSel || [];
        const i = ui.pathSel.indexOf(cid);
        if (i >= 0) ui.pathSel.splice(i, 1); else ui.pathSel.push(cid);
        qsa('.pick').forEach((b) => {
          const k = ui.pathSel.indexOf(b.getAttribute('data-id'));
          b.classList.toggle('active', k >= 0);
          const badge = b.querySelector('.idx');
          if (badge) badge.textContent = k >= 0 ? String(k + 1) : '+';
        });
        break;
      }
      case 'save-path': {
        const t = qs('#p-title'), d = qs('#p-desc'), lv = qs('#p-level');
        const ids = (ui.pathSel || []).slice();
        if (!t || !t.value.trim()) { U.toast('اكتب عنوان المسار', 'err'); break; }
        if (!ids.length) { U.toast('اختر كورس واحد على الأقل', 'err'); break; }
        S.savePath({
          id: S.uid('path'), title: t.value.trim(), desc: d ? d.value.trim() : '', level: lv ? lv.value : 'beginner',
          courseIds: ids, color: ['#6d28d9', '#a855f7'], glyph: 'P'
        });
        U.closeModal(); U.toast('تم إنشاء المسار', 'ok'); go('#/paths'); U.render(); break;
      }
      case 'del-path': {
        if (confirm('حذف المسار؟ الكورسات نفسها مش هتتحذف.')) { S.deletePath(id); U.toast('حُذف المسار'); U.render(); }
        break;
      }
      case 'locked': U.toast('الكورس ده مقفول — أكمل ٦٠٪ من الكورس السابق أولًا'); break;
      case 'export': exportJSON(); break;
      case 'import': importModal(); break;
      case 'do-import': doImport(); break;
      case 'reset': {
        if (confirm('إعادة ضبط كاملة: هتمسح كل الكورسات والتقدّم والبطاقات من المتصفح. متأكد؟')) {
          S.resetAll(); ui.draft = null; U.toast('تمت إعادة الضبط'); go('#/courses'); U.render();
        }
        break;
      }
      case 'cancel-edit': ui.draft = null; go('#/courses'); break;
      case 'add-module': {
        ui.draft.modules.push({ id: 'm-' + Date.now().toString(36), title: 'وحدة جديدة', lessons: [] });
        U.render(); break;
      }
      case 'del-module': {
        ui.draft.modules = ui.draft.modules.filter((m) => m.id !== id); U.render(); break;
      }
      case 'add-lesson': {
        const m = ui.draft.modules.find((x) => x.id === el.getAttribute('data-m'));
        if (m) {
          m.lessons.push({ id: 'l-' + Date.now().toString(36), title: 'درس جديد', type: 'text', minutes: 8, blocks: [{ t: 'p', text: 'اكتب محتوى الدرس من زر التحرير.' }] });
          U.render();
        }
        break;
      }
      case 'del-lesson': {
        const m = ui.draft.modules.find((x) => x.id === el.getAttribute('data-m'));
        if (m) m.lessons = m.lessons.filter((l) => l.id !== el.getAttribute('data-l'));
        U.render(); break;
      }
      case 'edit-lesson': {
        const m = ui.draft.modules.find((x) => x.id === el.getAttribute('data-m'));
        const l = m && m.lessons.find((x) => x.id === el.getAttribute('data-l'));
        if (l) window.KLEvents.openLessonEditor(m, l);
        break;
      }
      case 'save-lesson': window.KLEvents.saveLessonEditor(); break;
      case 'save-course': window.KLEvents.saveCourse(); break;
      default: break;
    }
  });

  /* ===== النماذج ===== */
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    const kind = f.getAttribute('data-form');
    if (kind === 'goal') {
      const mins = f.querySelector('[name=minutes]').value;
      const lessons = f.querySelector('[name=lessons]').value;
      S.setGoal(mins, lessons);
      U.toast('تم حفظ الهدف اليومي', 'ok');
      U.render();
    } else if (kind === 'ask') {
      const input = f.querySelector('[name=q]');
      const q = input ? input.value : '';
      input.value = '';
      askTutor(q);
    }
  });

  /* ===== البحث والتحرير المباشر ===== */
  let searchTimer = null;
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'global-search') {
      ui.search = t.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const pos = t.value.length;
        U.render();
        const el = qs('#global-search');
        if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) {} }
      }, 130);
      return;
    }
    if (t.id === 'f-title') { ui.draft.title = t.value; return; }
    if (t.id === 'f-desc') { ui.draft.desc = t.value; return; }
    if (t.id === 'f-topic') { ui.draft.topic = t.value; return; }
    if (t.id === 'f-hours') { ui.draft.hours = Number(t.value) || 6; return; }
    if (t.id === 'f-tags') { ui.draft.tags = t.value.split(',').map((x) => x.trim()).filter(Boolean); return; }
    if (t.id === 'f-glyph') { ui.draft.glyph = t.value; return; }
    if (t.matches('[data-mod-title]')) {
      const m = ui.draft.modules.find((x) => x.id === t.getAttribute('data-mod-title'));
      if (m) m.title = t.value;
      return;
    }
    if (t.matches('[data-lesson-title]')) {
      ui.draft.modules.forEach((m) => m.lessons.forEach((l) => { if (l.id === t.getAttribute('data-lesson-title')) l.title = t.value; }));
      return;
    }
    if (t.matches('[data-lesson-min]')) {
      ui.draft.modules.forEach((m) => m.lessons.forEach((l) => { if (l.id === t.getAttribute('data-lesson-min')) l.minutes = Number(t.value) || 8; }));
      return;
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-lesson-type]')) {
      ui.draft.modules.forEach((m) => m.lessons.forEach((l) => {
        if (l.id === t.getAttribute('data-lesson-type')) {
          l.type = t.value;
          if (t.value === 'quiz' && !l.quiz) l.quiz = { prompt: 'اكتب السؤال هنا', answer: 'اكتب الإجابة النموذجية' };
        }
      }));
      return;
    }
    if (t.id === 'gen-course') {
      const sel = qs('#gen-lesson');
      const c = S.course(t.value);
      if (sel && c) sel.innerHTML = S.lessons(c).map(({ lesson }) => '<option value="' + lesson.id + '">' + esc(lesson.title) + '</option>').join('');
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') U.closeModal();
    if (e.key === 'Enter' && e.target.matches('.chat .composer input')) {
      e.preventDefault();
      const q = e.target.value; e.target.value = '';
      askTutor(q);
    }
  });

  window.KLEvents = { go, askTutor, openCardModal, showQuestions, exportJSON, doImport, openLessonEditor: null, saveLessonEditor: null, saveCourse: null };
})();

(function () {
  const S = window.KL;
  const U = window.KLUI;
  const esc = U.esc, icon = U.icon, ui = U.ui;
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));
  let editing = null;

  const BLOCK_TYPES = [['p', 'فقرة'], ['h', 'عنوان'], ['ul', 'قائمة'], ['note', 'ملاحظة'], ['code', 'كود']];

  function blockField(b, i) {
    const val = b.t === 'ul' ? (b.items || []).join('\n') : b.t === 'code' ? (b.code || '') : (b.text || '');
    return '<div class="ed-block" data-block="' + i + '">' +
      '<div class="head"><select data-btype="' + i + '">' +
        BLOCK_TYPES.map(([v, t]) => '<option value="' + v + '"' + (b.t === v ? ' selected' : '') + '>' + t + '</option>').join('') +
      '</select><span class="sp"></span>' +
      '<button class="iconbtn" style="width:26px;height:26px" data-act="del-block" data-i="' + i + '">' + icon('trash') + '</button></div>' +
      '<textarea data-btext="' + i + '" class="' + (b.t === 'code' ? 'code' : '') + '" rows="' + (b.t === 'code' ? 5 : 3) + '">' + esc(val) + '</textarea>' +
    '</div>';
  }

  function lessonEditorHtml(l) {
    return '<h2>تحرير الدرس</h2><div class="sub">المحتوى ده اللي المدرّس المحلي بيقرأ منه، فاكتبه واضح.</div>' +
      '<div class="form-row">' +
        '<div class="field" style="flex:1;min-width:200px"><label>عنوان الدرس</label><input id="le-title" value="' + esc(l.title) + '"></div>' +
        '<div class="field" style="width:100px"><label>النوع</label><select id="le-type">' +
          [['text', 'نص'], ['code', 'كود'], ['quiz', 'سؤال قصير']].map(([v, t]) => '<option value="' + v + '"' + (l.type === v ? ' selected' : '') + '>' + t + '</option>').join('') +
        '</select></div>' +
        '<div class="field" style="width:90px"><label>دقايق</label><input id="le-min" type="number" min="1" max="120" value="' + (l.minutes || 8) + '"></div>' +
      '</div>' +
      '<div style="margin-top:12px" id="le-blocks">' + (l.blocks || []).map(blockField).join('') + '</div>' +
      '<button class="btn sm" data-act="add-block">' + icon('plus') + 'إضافة عنصر</button>' +
      '<div id="le-quiz" style="margin-top:14px;' + (l.type === 'quiz' ? '' : 'display:none') + '">' +
        '<div class="field" style="margin-bottom:8px"><label>نص السؤال</label><textarea id="le-q" style="min-height:60px">' + esc((l.quiz || {}).prompt || '') + '</textarea></div>' +
        '<div class="field"><label>الإجابة النموذجية</label><textarea id="le-a" style="min-height:70px">' + esc((l.quiz || {}).answer || '') + '</textarea></div>' +
      '</div>' +
      '<div class="actions"><button class="btn primary" data-act="save-lesson">حفظ الدرس</button><button class="btn" data-act="modal-back">إلغاء</button></div>';
  }

  window.KLEvents.openLessonEditor = function (m, l) {
    editing = { m, l, blocks: JSON.parse(JSON.stringify(l.blocks || [])) };
    U.modal(lessonEditorHtml(l));
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (act === 'add-block') {
      editing.blocks.push({ t: 'p', text: '' });
      const box = qs('#le-blocks');
      if (box) box.innerHTML = editing.blocks.map(blockField).join('');
    }
    if (act === 'del-block') {
      const i = Number(el.getAttribute('data-i'));
      editing.blocks.splice(i, 1);
      const box = qs('#le-blocks');
      if (box) box.innerHTML = editing.blocks.map(blockField).join('');
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'le-type') {
      const box = qs('#le-quiz');
      if (box) box.style.display = e.target.value === 'quiz' ? 'block' : 'none';
    }
    if (e.target.matches('[data-btype]')) {
      const i = Number(e.target.getAttribute('data-btype'));
      if (editing && editing.blocks[i]) {
        editing.blocks[i].t = e.target.value;
        const box = qs('#le-blocks');
        if (box) box.innerHTML = editing.blocks.map(blockField).join('');
      }
    }
  });

  document.addEventListener('input', (e) => {
    if (!editing) return;
    if (e.target.matches('[data-btext]')) {
      const i = Number(e.target.getAttribute('data-btext'));
      const b = editing.blocks[i];
      if (!b) return;
      if (b.t === 'ul') b.items = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
      else if (b.t === 'code') b.code = e.target.value;
      else b.text = e.target.value;
    }
  });

  window.KLEvents.saveLessonEditor = function () {
    if (!editing) return;
    const l = editing.l;
    const t = qs('#le-title'), ty = qs('#le-type'), mn = qs('#le-min');
    l.title = t && t.value.trim() ? t.value.trim() : l.title;
    l.type = ty ? ty.value : l.type;
    l.minutes = mn ? Number(mn.value) || 8 : 8;
    l.blocks = editing.blocks.filter((b) => (b.t === 'ul' ? (b.items || []).length : (b.t === 'code' ? b.code : b.text)));
    if (l.type === 'quiz') {
      l.quiz = { prompt: (qs('#le-q') || {}).value || '', answer: (qs('#le-a') || {}).value || '' };
    }
    editing = null;
    U.closeModal();
    U.render();
    U.toast('تم تحديث الدرس', 'ok');
  };

  window.KLEvents.saveCourse = function () {
    const d = ui.draft;
    if (!d) return;
    const title = (qs('#f-title') || {}).value || '';
    if (!title.trim()) { U.toast('اكتب عنوان الكورس', 'err'); return; }
    d.title = title.trim();
    d.desc = (qs('#f-desc') || {}).value || '';
    d.level = (qs('#f-level') || {}).value || 'beginner';
    d.topic = (qs('#f-topic') || {}).value || 'عام';
    d.hours = Number((qs('#f-hours') || {}).value) || 6;
    d.glyph = ((qs('#f-glyph') || {}).value || d.title.slice(0, 2)).slice(0, 4);
    d.tags = ((qs('#f-tags') || {}).value || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!d.modules.length) d.modules = [{ id: 'm-' + Date.now().toString(36), title: 'الوحدة الأولى', lessons: [] }];
    S.saveCourse(d);
    const id = d.id;
    ui.draft = null;
    U.toast('تم حفظ الكورس', 'ok');
    location.hash = '#/course/' + id;
    U.render();
  };

  /* ===== بعد كل رسم ===== */
  window.KLEvents.afterRender = function (r) {
    document.body.classList.toggle('light', S.state.settings.theme === 'light');
    const gc = qs('#gen-course'), gl = qs('#gen-lesson');
    if (gc && gl && !gl.options.length) {
      const c = S.course(gc.value);
      if (c) gl.innerHTML = S.lessons(c).map(({ lesson }) => '<option value="' + lesson.id + '">' + esc(lesson.title) + '</option>').join('');
    }
    const log = qs('#chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  };

  /* ===== التتبّع الزمني ===== */
  setInterval(() => {
    const r = U.currentRoute();
    if (r.base === 'lesson' && !document.hidden) S.addTime(20);
  }, 20000);

  /* ===== الإقلاع ===== */
  window.addEventListener('hashchange', () => U.render());
  if (!location.hash) location.hash = '#/courses';
  U.render();
})();
