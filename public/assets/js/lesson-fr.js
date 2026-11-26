// Applies a French version of a lesson's display text. Only titles, explanations, quiz wording, task wording,
// steps and hints are replaced. Checks, setups, step targets and scoring always come from the English lesson.
(function () {
  function apply(tool, L) {
    const lang = window.I18N && I18N.current ? I18N.current() : 'en';
    const all = window.LESSON_FR || {};
    const t = all[tool] && all[tool][L.id];
    if (lang === 'en' || !t) return L;
    const copy = Object.assign({}, L);
    ['title', 'summary', 'group', 'why', 'real'].forEach(k => { if (typeof t[k] === 'string') copy[k] = t[k]; });
    if (t.quiz && Array.isArray(t.quiz.opts) && t.quiz.opts.length === L.quiz.opts.length) {
      copy.quiz = Object.assign({}, L.quiz, { q: t.quiz.q || L.quiz.q, opts: t.quiz.opts });
    }
    ['guided', 'unguided'].forEach(stage => {
      if (!t[stage] || !L[stage]) return;
      const s = t[stage];
      const steps = Array.isArray(s.steps) && L[stage].steps && s.steps.length === L[stage].steps.length ? s.steps : L[stage].steps;
      copy[stage] = Object.assign({}, L[stage], { task: s.task || L[stage].task, hint: s.hint || L[stage].hint }, steps ? { steps } : {});
    });
    return copy;
  }
  window.LessonFR = { apply };
})();
