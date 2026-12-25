/* KIRA Learn — المدرّس المحلي: استرجاع من محتوى الدروس + توليد أسئلة مراجعة
   لا اتصال بأي خدمة خارجية، ولا توليد حر: كل إجابة مستخرجة من نص الدروس مع أرقام مراجع. */
(function () {
  const AR_STOP = ('من في على إلى عن أن إن ما لا لم لن قد كان كانت يكون تكون هذا هذه ذلك تلك هو هي هم أنا أنت نحن مع أو ثم لكن بل كل بعض غير بين عند حتى إذا كيف لماذا متى أين ماذا هل أي كذلك أيضا حيث كما وقد وهو وهي مثل حول خلال بعد قبل الآن جدا فقط أي شيء شيء شيء').split(/\s+/);
  const EN_STOP = ('the a an of to in on for and or is are was were be been with that this these those it its as at by from not no do does did how what why when where which who whom can could should would will shall may might must i you he she they we me my your our their there here about into over under than then so if else but also just very more most some any all each other such only own same too s t don now').split(/\s+/);
  const STOP = new Set(AR_STOP.concat(EN_STOP));

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  }

  function stem(w) {
    if (w.length <= 3) return w;
    let x = w;
    x = x.replace(/^(وال|بال|كال|فال|لل|ال)/, '');
    x = x.replace(/^(و|ف|ب|ك|ل)(?=[\u0600-\u06FF]{3,})/, '');
    x = x.replace(/(ها|هم|هن|كما|كم|نا|ات|ون|ين|ان|يه|ه)$/, (m) => (x.length - m.length >= 3 ? '' : m));
    return x.length >= 2 ? x : w;
  }

  function tokens(s) {
    const out = [];
    norm(s).split(/\s+/).forEach((w) => {
      if (!w || w.length < 2) return;
      if (STOP.has(w)) return;
      const st = stem(w);
      if (!st || STOP.has(st)) return;
      out.push(st);
    });
    return out;
  }

  /* ===== بناء الفهرس ===== */
  let index = null;
  let indexKey = '';

  function lessonText(lesson) {
    const parts = [];
    if (lesson.type === 'quiz' && lesson.quiz && lesson.quiz.answer) return lesson.quiz.answer;
    (lesson.blocks || []).forEach((b) => {
      if (b.t === 'h') parts.push(b.text);
      else if (b.t === 'p' || b.t === 'note') parts.push(b.text);
      else if (b.t === 'ul') parts.push((b.items || []).join(' . '));
      /* الكود مش جزء من نص الإجابة: المدرّس يجاوب من الشرح */
    });
    if (lesson.quiz && lesson.quiz.answer) parts.push(lesson.quiz.answer);
    return parts.filter(Boolean).join('\n');
  }

  function splitSentences(text) {
    return String(text)
      .split(/(?<=[.!؟?؛])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 12);
  }

  function buildIndex() {
    const S = window.KL;
    const st = S.state;
    const key = st.courses.map((c) => c.id + ':' + c.modules.length + ':' + S.lessons(c).length).join('|') + '#' + st.courses.length;
    if (index && indexKey === key) return index;

    const chunks = [];
    st.courses.forEach((course) => {
      (course.modules || []).forEach((m) => {
        (m.lessons || []).forEach((lesson) => {
          const sentences = splitSentences(lessonText(lesson));
          let buf = [];
          let len = 0;
          const flush = () => {
            if (!buf.length) return;
            const text = buf.join(' ');
            chunks.push({
              courseId: course.id, courseTitle: course.title,
              lessonId: lesson.id, lessonTitle: lesson.title, moduleTitle: m.title,
              text, tokens: tokens(text)
            });
            buf = []; len = 0;
          };
          sentences.forEach((s) => {
            buf.push(s); len += s.length;
            if (len > 240) flush();
          });
          flush();
        });
      });
    });

    const df = new Map();
    chunks.forEach((ch) => {
      const uniq = new Set(ch.tokens);
      uniq.forEach((t) => df.set(t, (df.get(t) || 0) + 1));
      ch.tf = new Map();
      ch.tokens.forEach((t) => ch.tf.set(t, (ch.tf.get(t) || 0) + 1));
      ch.len = ch.tokens.length || 1;
    });
    const N = chunks.length || 1;
    chunks.forEach((ch) => {
      ch.vec = new Map();
      let norm2 = 0;
      ch.tf.forEach((f, t) => {
        const idf = Math.log(1 + N / (1 + (df.get(t) || 0)));
        const w = (f / ch.len) * idf;
        ch.vec.set(t, w); norm2 += w * w;
      });
      ch.norm = Math.sqrt(norm2) || 1;
    });

    index = { chunks, df, N };
    indexKey = key;
    return index;
  }

  function search(query, limit) {
    const idx = buildIndex();
    const qt = tokens(query);
    if (!qt.length) return [];
    const qtf = new Map();
    qt.forEach((t) => qtf.set(t, (qtf.get(t) || 0) + 1));
    const qvec = new Map();
    let qn = 0;
    qtf.forEach((f, t) => {
      const idf = Math.log(1 + idx.N / (1 + (idx.df.get(t) || 0)));
      const w = (f / qt.length) * idf;
      qvec.set(t, w); qn += w * w;
    });
    qn = Math.sqrt(qn) || 1;
    const scored = idx.chunks.map((ch) => {
      let dot = 0;
      qvec.forEach((w, t) => {
        const cw = ch.vec.get(t);
        if (cw) dot += w * cw;
      });
      return { chunk: ch, score: dot / (qn * ch.norm) };
    }).filter((x) => x.score > 0.06);
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit || 5);
  }

  const GREET = /^(اهلا|أهلا|السلام|سلام|هاي|hi|hello|ازيك|إزيك|صباح|مساء|شكرا|شكرًا|تسلم)\b/;

  /* ===== الإجابة من المحتوى ===== */
  function answer(query) {
    const q = String(query || '').trim();
    if (!q) return null;
    if (q.length < 3 || GREET.test(norm(q)) && tokens(q).length < 2) {
      return {
        text: 'أنا المدرّس المحلي في KIRA Learn. اسألني عن أي موضوع داخل دروسك، وأجيبك من نص الدروس نفسها مع رقم المرجع. جرّب: «إيه الفرق بين let وconst؟» أو «إزاي أقيّم نموذج تعلم آلة؟»',
        sources: [], canned: true
      };
    }
    const hits = search(q, 6);
    if (!hits.length) {
      return {
        text: 'مالقيتش إجابة في محتوى الدروس الحالي. جرّب كلمات تانية، أو أضف درسًا يغطي الموضوع وبعدها هقدر أجاوب منه. (مش هألّف إجابة من برّه المحتوى.)',
        sources: [], canned: true
      };
    }
    // جمع الجمل المرشّحة من أفضل المقاطع ثم ترتيبها عالميًا
    const qset = new Set(tokens(q));
    const cands = [];
    hits.slice(0, 4).forEach(({ chunk }) => {
      const sents = splitSentences(chunk.text);
      sents.forEach((sent) => {
        if (/[{};=<>|]|\/\/|=>|\bconst\b|\bconsole\./.test(sent)) return;
        if (/[؟?]\s*$/.test(sent)) return;
        const st = tokens(sent);
        const seenT = new Set();
        let hit = 0;
        st.forEach((t) => { if (qset.has(t) && !seenT.has(t)) { seenT.add(t); hit += 1; } });
        if (hit < 1) return;
        cands.push({ sent, hit, score: hit / Math.sqrt(st.length || 1), chunk });
      });
    });
    cands.sort((a, b) => (b.hit - a.hit) || (b.score - a.score));
    let chosen = cands.filter((c) => c.hit >= 2).slice(0, 3);
    if (!chosen.length) chosen = cands.slice(0, 1);
    const picked = chosen.map((c) => ({ text: c.sent, chunk: c.chunk }));
    const sources = [];
    const srcKey = new Map();
    picked.forEach((p) => {
      const key = p.chunk.courseId + '/' + p.chunk.lessonId;
      if (!srcKey.has(key)) {
        srcKey.set(key, sources.length + 1);
        sources.push({ n: sources.length + 1, courseId: p.chunk.courseId, lessonId: p.chunk.lessonId, courseTitle: p.chunk.courseTitle, lessonTitle: p.chunk.lessonTitle });
      }
      p.n = srcKey.get(key);
    });

    const seen = new Set();
    const lines = [];
    picked.forEach((p) => {
      if (seen.has(p.text)) return;
      seen.add(p.text);
      lines.push(p.text.replace(/\s+/g, ' ').trim() + ' [' + p.n + ']');
    });

    return {
      text: 'من محتوى دروسك:\n' + lines.slice(0, 4).join('\n'),
      sources: sources.slice(0, 4)
    };
  }

  /* ===== توليد أسئلة مراجعة من نص درس ===== */
  function keyTermsOf(text) {
    const t = tokens(text);
    const freq = new Map();
    t.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
    return Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  }

  function generateQuestions(courseId, lessonId, count) {
    const S = window.KL;
    const found = S.findLesson(courseId, lessonId);
    if (!found) return [];
    const lesson = found.lesson;
    const text = lessonText(lesson);
    const sents = splitSentences(text).filter((s) => s.length > 45 && s.length < 260);

    // كلمات من دروس أخرى لتكون مشتتات
    const otherTerms = [];
    S.state.courses.forEach((c) => {
      if (c.id === courseId) return;
      S.lessons(c).forEach(({ lesson: l }) => {
        keyTermsOf(lessonText(l)).slice(0, 6).forEach((w) => otherTerms.push(w));
      });
    });
    const localTerms = keyTermsOf(text);

    const out = [];
    const used = new Set();

    sents.forEach((s) => {
      if (out.length >= (count || 4)) return;
      const defMatch = s.match(/^(.{4,60}?)\s+(?:هو|هي|هما|يعني|تعني|يُعرف|تعريف)\s+(.{20,})$/);
      let term = null;
      let stemText = s;
      if (defMatch) {
        term = defMatch[1].replace(/^(و|ف|ثم)\s*/, '').trim();
      } else {
        const cand = localTerms.find((w) => s.split(/\s+/).some((x) => norm(x).indexOf(w) === 0) && w.length >= 4);
        if (cand) {
          const word = s.split(/\s+/).find((x) => norm(x).indexOf(cand) === 0);
          term = word ? word.replace(/[.،؛:!؟]/g, '') : null;
        }
      }
      if (!term || used.has(term) || term.split(/\s+/).length > 6) return;
      used.add(term);

      const blanked = s.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '_____');
      if (blanked === s) return;

      const distract = localTerms.filter((w) => w !== norm(term) && Math.abs(w.length - term.length) <= 5 && w.length >= 3).slice(0, 3)
        .concat(otherTerms.filter((w) => w !== norm(term)).slice(0, 6));
      const opts = [term];
      const pool = Array.from(new Set(distract)).filter((w) => w && w !== term);
      for (let i = 0; i < pool.length && opts.length < 4; i++) {
        const cand = pool[(i * 3 + out.length) % pool.length];
        if (cand && !opts.includes(cand)) opts.push(cand);
      }
      if (opts.length < 3) return;
      const shuffled = opts.slice().sort(() => Math.random() - 0.5);
      out.push({
        type: 'mcq',
        q: blanked,
        options: shuffled,
        correct: shuffled.indexOf(term),
        ref: { courseId, lessonId, lessonTitle: lesson.title }
      });
    });

    // أسئلة مفتوحة
    if (out.length < (count || 4)) {
      sents.slice(0, 3).forEach((s) => {
        if (out.length >= (count || 4)) return;
        const term = localTerms.find((w) => s.split(/\s+/).some((x) => norm(x) === w) && w.length >= 4);
        if (!term) return;
        out.push({
          type: 'open',
          q: 'اشرح بإيجاز: ' + term + ' — كما ورد في الدرس.',
          answer: s,
          ref: { courseId, lessonId, lessonTitle: lesson.title }
        });
      });
    }

    return out.slice(0, count || 4);
  }

  window.KLTutor = { norm, tokens, buildIndex, search, answer, generateQuestions, lessonText, splitSentences };
})();
