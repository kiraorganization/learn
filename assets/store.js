/* KIRA Learn — الحالة والتخزين المحلي */
(function () {
  const KEY = 'kira-learn:v1';
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const todayKey = (d) => {
    const x = d ? new Date(d) : new Date();
    const p = (n) => String(n).padStart(2, '0');
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  };

  function freshState() {
    const seed = window.KL_SEED || { courses: [], paths: [] };
    return {
      v: 1,
      createdAt: new Date().toISOString(),
      courses: clone(seed.courses),
      paths: clone(seed.paths),
      progress: { lessons: {} },
      activity: {},
      cards: [],
      settings: { dailyMinutes: 30, dailyLessons: 2, theme: 'dark', last: null, sidebar: true }
    };
  }

  let state = null;

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) { state = freshState(); save(); return state; }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.courses)) throw new Error('bad shape');
      state = Object.assign(freshState(), parsed);
      state.settings = Object.assign({ dailyMinutes: 30, dailyLessons: 2, theme: 'dark', last: null, sidebar: true }, parsed.settings || {});
      state.progress = parsed.progress && parsed.progress.lessons ? parsed.progress : { lessons: {} };
      state.activity = parsed.activity || {};
      state.cards = Array.isArray(parsed.cards) ? parsed.cards : [];
      state.paths = Array.isArray(parsed.paths) && parsed.paths.length ? parsed.paths : clone((window.KL_SEED || {}).paths || []);
      return state;
    } catch (e) {
      state = freshState();
      save();
      return state;
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('تعذّر الحفظ المحلي', e); }
  }

  const S = {
    get state() { return state; },
    load, save, todayKey,

    uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); },

    course(id) { return state.courses.find((c) => c.id === id) || null; },
    path(id) { return state.paths.find((p) => p.id === id) || null; },

    lessons(course) {
      const out = [];
      (course.modules || []).forEach((m) => (m.lessons || []).forEach((l) => out.push({ module: m, lesson: l })));
      return out;
    },

    findLesson(courseId, lessonId) {
      const c = S.course(courseId);
      if (!c) return null;
      for (const m of c.modules || []) {
        for (const l of m.lessons || []) if (l.id === lessonId) return { course: c, module: m, lesson: l };
      }
      return null;
    },

    isDone(courseId, lessonId) {
      const p = state.progress.lessons[courseId + '/' + lessonId];
      return !!(p && p.done);
    },

    courseProgress(course) {
      const all = S.lessons(course);
      const done = all.filter((x) => S.isDone(course.id, x.lesson.id)).length;
      return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
    },

    pathProgress(path) {
      let done = 0, total = 0;
      (path.courseIds || []).forEach((id) => {
        const c = S.course(id);
        if (!c) return;
        const pr = S.courseProgress(c);
        done += pr.done; total += pr.total;
      });
      return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
    },

    pathUnlocked(path, courseId) {
      const ids = path.courseIds || [];
      const i = ids.indexOf(courseId);
      if (i <= 0) return true;
      const prev = S.course(ids[i - 1]);
      if (!prev) return true;
      return S.courseProgress(prev).pct >= 60;
    },

    day(dateKey) {
      const k = dateKey || todayKey();
      if (!state.activity[k]) state.activity[k] = { secs: 0, lessons: 0, opens: 0 };
      return state.activity[k];
    },

    touchDay() {
      const d = S.day();
      save();
      return d;
    },

    openLesson(courseId, lessonId) {
      const d = S.day();
      d.opens += 1;
      state.settings.last = { courseId, lessonId, at: Date.now() };
      save();
    },

    setDone(courseId, lessonId, done) {
      const key = courseId + '/' + lessonId;
      const prev = state.progress.lessons[key] || {};
      state.progress.lessons[key] = Object.assign({}, prev, { done: !!done, at: Date.now() });
      const d = S.day();
      if (done && !prev.done) d.lessons += 1;
      if (!done && prev.done) d.lessons = Math.max(0, d.lessons - 1);
      state.settings.last = { courseId, lessonId, at: Date.now() };
      save();
    },

    addTime(secs) {
      if (!secs || secs < 1) return;
      const d = S.day();
      d.secs += Math.round(secs);
      save();
    },

    dayQualifies(k) {
      const d = state.activity[k];
      if (!d) return false;
      return (d.lessons || 0) >= 1 || (d.secs || 0) >= 300;
    },

    streak() {
      let count = 0;
      const now = new Date();
      const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      // اليوم الحالي: إن لم يحقق بعد، نبدأ العد من أمس
      if (!S.dayQualifies(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
      while (S.dayQualifies(todayKey(cursor))) {
        count += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
      return count;
    },

    last7() {
      const out = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const k = todayKey(d);
        const a = state.activity[k] || { secs: 0, lessons: 0 };
        out.push({ key: k, label: d.toLocaleDateString('ar-EG', { weekday: 'short' }), secs: a.secs || 0, lessons: a.lessons || 0, qualifies: S.dayQualifies(k) });
      }
      return out;
    },

    totals() {
      const keys = Object.keys(state.activity);
      let secs = 0, lessons = 0, activeDays = 0;
      keys.forEach((k) => {
        const d = state.activity[k];
        secs += d.secs || 0; lessons += d.lessons || 0;
        if (S.dayQualifies(k)) activeDays += 1;
      });
      const all = state.courses.reduce((n, c) => n + S.lessons(c).length, 0);
      const doneLessons = Object.keys(state.progress.lessons).filter((k) => state.progress.lessons[k].done).length;
      return { secs, lessons, activeDays, all, doneLessons };
    },

    todayGoal() {
      const d = S.day();
      const goalM = state.settings.dailyMinutes || 30;
      const goalL = state.settings.dailyLessons || 2;
      const pctM = Math.min(100, Math.round((d.secs / (goalM * 60)) * 100)) || 0;
      const pctL = Math.min(100, Math.round((d.lessons / goalL) * 100)) || 0;
      return { mins: Math.round(d.secs / 60), goalM, lessons: d.lessons, goalL, pct: Math.max(pctM, pctL), pctM, pctL };
    },

    setGoal(minutes, lessons) {
      state.settings.dailyMinutes = Math.max(5, Math.min(600, Number(minutes) || 30));
      state.settings.dailyLessons = Math.max(1, Math.min(20, Number(lessons) || 2));
      save();
    },

    /* ===== البطاقات والمراجعة ===== */
    addCard(front, back, courseId, lessonId) {
      const card = {
        id: S.uid('card'), front: String(front || '').trim(), back: String(back || '').trim(),
        courseId: courseId || null, lessonId: lessonId || null,
        due: Date.now(), ease: 2.5, interval: 0, reps: 0, lapses: 0, createdAt: Date.now(), last: null
      };
      if (!card.front || !card.back) return null;
      state.cards.push(card); save();
      return card;
    },

    dueCards() {
      const now = Date.now();
      return state.cards.filter((c) => (c.due || 0) <= now).sort((a, b) => (a.due || 0) - (b.due || 0));
    },

    gradeCard(id, grade) {
      const c = state.cards.find((x) => x.id === id);
      if (!c) return;
      const DAY = 86400000;
      c.reps = (c.reps || 0) + 1;
      c.last = Date.now();
      if (grade === 0) { // أعد
        c.lapses = (c.lapses || 0) + 1; c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2);
        c.interval = 0; c.due = Date.now() + 10 * 60000;
      } else if (grade === 1) { // صعب
        c.ease = Math.max(1.3, (c.ease || 2.5) - 0.15);
        c.interval = Math.max(1, Math.round((c.interval || 1) * 1.2)); c.due = Date.now() + c.interval * DAY;
      } else if (grade === 2) { // جيد
        c.interval = c.interval ? Math.round(c.interval * (c.ease || 2.5)) : 1; c.due = Date.now() + c.interval * DAY;
      } else { // سهل
        c.ease = Math.min(3.2, (c.ease || 2.5) + 0.15);
        c.interval = Math.max(3, Math.round((c.interval || 1) * (c.ease || 2.5) * 1.3)); c.due = Date.now() + c.interval * DAY;
      }
      save();
    },

    deleteCard(id) { state.cards = state.cards.filter((c) => c.id !== id); save(); },

    /* ===== تحرير الكورسات ===== */
    saveCourse(course) {
      const i = state.courses.findIndex((c) => c.id === course.id);
      if (i >= 0) state.courses[i] = course; else state.courses.unshift(course);
      save();
    },

    deleteCourse(id) {
      state.courses = state.courses.filter((c) => c.id !== id);
      state.paths.forEach((p) => { p.courseIds = (p.courseIds || []).filter((x) => x !== id); });
      save();
    },

    savePath(path) {
      const i = state.paths.findIndex((p) => p.id === path.id);
      if (i >= 0) state.paths[i] = path; else state.paths.push(path);
      save();
    },

    deletePath(id) { state.paths = state.paths.filter((p) => p.id !== id); save(); },

    /* ===== تصدير واستيراد ===== */
    exportObject() {
      return {
        app: 'kira-learn', v: 1, exportedAt: new Date().toISOString(),
        courses: state.courses, paths: state.paths, progress: state.progress,
        activity: state.activity, cards: state.cards, settings: state.settings
      };
    },

    importObject(obj) {
      if (!obj || typeof obj !== 'object' || !Array.isArray(obj.courses)) throw new Error('ملف غير صالح: لازم يحتوي على مصفوفة كورسات');
      state = {
        v: 1, createdAt: obj.createdAt || new Date().toISOString(),
        courses: obj.courses, paths: Array.isArray(obj.paths) ? obj.paths : [],
        progress: obj.progress && obj.progress.lessons ? obj.progress : { lessons: {} },
        activity: obj.activity || {}, cards: Array.isArray(obj.cards) ? obj.cards : [],
        settings: Object.assign({ dailyMinutes: 30, dailyLessons: 2, theme: 'dark', last: null, sidebar: true }, obj.settings || {})
      };
      save();
      return true;
    },

    resetAll() { state = freshState(); save(); return state; },

    /* إحصاءات لكل كورس */
    timeByCourse() {
      // الوقت الكلي موزّع تقريبًا حسب الدروس المكتملة × دقائق الدرس
      const map = {};
      state.courses.forEach((c) => {
        let secs = 0;
        S.lessons(c).forEach(({ lesson }) => {
          const p = state.progress.lessons[c.id + '/' + lesson.id];
          if (p && p.done) secs += (lesson.minutes || 8) * 60;
        });
        map[c.id] = secs;
      });
      return map;
    }
  };

  window.KL = S;
  load();
})();
