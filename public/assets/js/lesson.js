// Runs one lesson: Why -> Guided -> Unguided -> optional timed Speed run. Saves every result (to SQLite or Supabase).
(async () => {
  if (!(await requireLogin())) return;
  const T = document.body.dataset.tool, C = CATALOG[T], Sim = window[document.body.dataset.sim], LESSONS = C.lessons;
  const id = new URLSearchParams(location.search).get('id'), L0 = LESSONS.find(l => l.id === id), L = L0 && window.LessonFR ? LessonFR.apply(T, L0) : L0;
  const main = document.getElementById('main'), nav = document.getElementById('stages');
  if (!L) { main.innerHTML = '<p>Lesson not found. <a href="./">Back to lessons</a></p>'; return; }
  const idx = LESSONS.indexOf(L0), next = LESSONS[idx + 1];
  document.title = L.title + ' - ' + C.name; document.getElementById('title').textContent = L.title;
  const esc = v => String(v).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const X = (window.LESSON_EXTRAS || {})[T + '/' + id] || {}, ttl = document.getElementById('title');
  ttl.insertAdjacentHTML('afterend', `<p class="mchips"><span class="mchip">${C.name}</span>${L.group ? `<span class="mchip">${L.group}</span>` : ''}<span class="mchip">About ${L.time}</span></p>`);
  const STAGE_KEYS = [['why', 'stage.why', '1'], ['guided', 'stage.guided', '2'], ['unguided', 'stage.own', '3'], ['challenge', 'stage.speed', '4']];
  const stages = () => STAGE_KEYS.map(([k, key, n]) => [k, n + '. ' + I18N.t(key)]);
  let done = {}, clock = null; try { (await api('progress')).progress.filter(p => p.tool === T && p.lesson === id).forEach(p => (done[p.stage] = p.best)); } catch {}
  const tick = k => { const a = nav.querySelector(`a[href="#${k}"]`); if (a && !a.querySelector('.tick')) a.insertAdjacentHTML('beforeend', '<span class="tick" aria-label="completed"> ✓</span>'); };
  const show = () => {
    clearInterval(clock);
    const STAGES = stages(); const s = STAGES.some(x => x[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'why';
    nav.innerHTML = STAGES.map(([k, t]) => `<a href="#${k}" class="${k === s ? 'on' : ''}">${t}${done[k] !== undefined ? '<span class="tick" aria-label="completed"> ✓</span>' : ''}</a>`).join('');
    s === 'why' ? why() : practice(s);
  };
  const save = (stage, score, seconds, steps) => { done[stage] = Math.max(done[stage] || 0, score); return api('progress', { tool: T, lesson: id, stage, score, seconds, steps }).catch(e => { const el = document.getElementById('live'); if (el) el.textContent = 'Your result could not be saved: ' + e.message; }); };

  function why() {
    const order = L.quiz.opts.map((_, i) => i); // shuffle so the right answer is not always first
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const side = `${X.goal ? `<div class="goal"><h4>${I18N.t('lesson.byEnd')}</h4><p>${esc(X.goal)}</p></div>` : ''}${X.key ? `<div class="keyidea"><h4>${I18N.t('lesson.keyIdea')}</h4><p>${esc(X.key)}</p></div>` : ''}${X.mistakes ? `<div class="mistakes"><h4>${I18N.t('lesson.mistakes')}</h4><ul>${X.mistakes.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : ''}`;
    main.innerHTML = `<div class="why-grid"><article class="read">${L.why}</article><aside class="why-side" aria-label="Lesson aids">${side}</aside></div>
      <form class="quiz" id="quiz"><p><b>${I18N.t('lesson.check')}</b></p><p>${L.quiz.q}</p>
      ${order.map(i => `<label><input type="radio" name="a" value="${i}"> ${L.quiz.opts[i]}</label>`).join('')}
      <button class="btn">Check answer</button><p class="fb" role="status"></p></form>`;
    document.getElementById('quiz').addEventListener('submit', async e => {
      e.preventDefault(); const v = new FormData(e.target).get('a'), fb = e.target.querySelector('.fb'); if (v === null) { fb.textContent = 'Choose an answer first.'; return; }
      if (+v === L.quiz.a) { fb.className = 'fb good'; fb.innerHTML = 'Correct. <a class="btn" href="#guided">Start guided practice</a>'; await save('why', 100, 0, 0); tick('why'); }
      else { fb.className = 'fb bad'; fb.textContent = 'Not quite. Re-read the explanation above, then try again.'; }
    });
  }

  function practice(stage) {
    const speed = stage === 'challenge', g = L[speed ? 'unguided' : stage], guided = stage === 'guided', target = L.speed || g.par * 12 + 20;
    main.innerHTML = `<div class="split"><aside class="task"><h2>${speed ? I18N.t('lesson.speedRun') : I18N.t('lesson.task')}</h2><p>${g.task}</p>
      ${guided ? `<ol class="steps">${g.steps.map(x => `<li>${x}</li>`).join('')}</ol>${g.target ? '<p class="muted">The yellow cell shows where to begin.</p>' : ''}`
        : speed ? `<p class="muted">The same task as "On your own", against the clock. Aim for ${target} seconds or less, with no extra steps. Practising until it feels automatic is how a skill becomes fast.</p><p class="clock" id="clock">Time: 0s (target ${target}s)</p>`
        : `<button class="btn ghost" id="hint">Show hint (-20 points)</button><p id="hinttxt" class="muted"></p>`}
      <p class="warn" id="warn" role="status"></p><p class="muted" id="live">${I18N.t('lesson.steps', { n: 0, target: g.par })}</p><button class="btn ghost" id="reset">${speed ? I18N.t('lesson.restartClock') : I18N.t('lesson.startOver')}</button><div id="result"></div></aside>
      <section><div class="sr-wrap"><div id="sim"></div>${speed ? '<div class="sr-cover" id="cover"><button class="btn" id="go">Start the speed run</button></div>' : ''}</div></section></div>`;
    let t0 = Date.now(), hinted = false, finished = false;
    const sim = new Sim(document.getElementById('sim'), { onChange: s => {
      document.getElementById('live').textContent = I18N.t('lesson.steps', { n: s.steps, target: g.par });
      const w = g.warn && g.warn(s); document.getElementById('warn').textContent = w || '';
      if (!finished && g.check(s)) finish(s);
    } });
    const start = () => {
      finished = false; hinted = false; t0 = Date.now(); sim.load(g.setup, guided ? g.target : null);
      document.getElementById('result').innerHTML = ''; document.getElementById('warn').textContent = ''; document.getElementById('live').textContent = I18N.t('lesson.steps', { n: 0, target: g.par }); sim.focus();
      if (speed) { clearInterval(clock); const c = document.getElementById('clock'); clock = setInterval(() => { c.textContent = `Time: ${Math.round((Date.now() - t0) / 1000)}s (target ${target}s)`; }, 250); }
    };
    if (speed) { sim.load(g.setup, null); document.getElementById('go').onclick = () => { document.getElementById('cover').remove(); start(); }; document.getElementById('reset').onclick = () => { if (!document.getElementById('cover')) start(); }; }
    else { start(); document.getElementById('reset').onclick = start; }
    if (!speed && !guided) document.getElementById('hint').onclick = () => { hinted = true; document.getElementById('hinttxt').textContent = g.hint; };
    async function finish(s) {
      finished = true; clearInterval(clock); const secs = Math.round((Date.now() - t0) / 1000), extra = Math.max(0, s.steps - g.par), late = Math.max(0, secs - target);
      const score = speed ? Math.max(30, Math.min(100, 100 - extra * 10 - late * 2)) : Math.max(30, 100 - extra * 10 - (hinted ? 20 : 0));
      await save(stage, score, secs, s.steps); tick(stage);
      const nh = next ? `lesson.html?id=${next.id}` : '/dashboard.html', nt = next ? 'Next: ' + next.title : 'Back to dashboard';
      const links = guided ? '<a class="btn" href="#unguided">Try it on your own</a>' : stage === 'unguided' ? `<a class="btn" href="#challenge">Try the speed run</a> <a class="btn ghost" href="${nh}">${nt}</a>` : `<a class="btn" href="${nh}">${nt}</a>`;
      const how = speed ? 'Scoring: 100 points, minus 10 for each step over the target and 2 for each second over the target. Minimum 30.' : `Scoring: 100 points, minus 10 for each step over the target${hinted ? ', and 20 for using the hint' : ''}. Minimum 30.`;
      document.getElementById('result').innerHTML = `<div class="done" role="status"><h3>${speed ? I18N.t('lesson.speedDone') : I18N.t('lesson.taskDone')}: <span class="sc">${score}/100</span></h3>
        <p>${s.steps} steps (target ${g.par}), ${secs}s${speed ? ` (target ${target}s)` : ''}, ${s.keys} shortcut${s.keys === 1 ? '' : 's'} used.</p>
        ${extra || late ? `<p>${speed ? 'Faster and with fewer steps scores higher. Restart the clock and beat your time.' : 'Fewer steps score higher. Try again and use the shortcuts from the Why page.'}</p>` : '<p>Efficient. You hit the target.</p>'}
        <p class="muted">${how}</p>
        ${X.key ? `<div class="recap"><b>${I18N.t('lesson.remember')}</b> ${esc(X.key)}</div>` : ''}
        ${stage !== 'guided' ? `<p class="real"><b>${I18N.t('lesson.tryReal', { tool: C.name })}</b> ${L.real}</p>` : ''}${links}</div>`;
    }
  }
  window.addEventListener('hashchange', show); show();
})();
