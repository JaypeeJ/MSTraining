// Runs one lesson: Why -> Guided -> Unguided. Saves results to the database.
(async () => {
  if (!(await requireLogin())) return;
  const T = document.body.dataset.tool, C = CATALOG[T], Sim = window[document.body.dataset.sim], LESSONS = C.lessons;
  const id = new URLSearchParams(location.search).get('id'), L = LESSONS.find(l => l.id === id);
  const main = document.getElementById('main'), nav = document.getElementById('stages');
  if (!L) { main.innerHTML = '<p>Lesson not found. <a href="./">Back to lessons</a></p>'; return; }
  const idx = LESSONS.indexOf(L), next = LESSONS[idx + 1];
  document.title = L.title + ' - ' + C.name; document.getElementById('title').textContent = L.title;
  const STAGES = [['why', '1. Why it works'], ['guided', '2. Guided practice'], ['unguided', '3. On your own']];
  let done = {}; try { (await api('progress')).progress.filter(p => p.tool === T && p.lesson === id).forEach(p => (done[p.stage] = p.best)); } catch {}
  const go = s => { location.hash = s; show(); };
  const show = () => {
    const s = STAGES.some(x => x[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'why';
    nav.innerHTML = STAGES.map(([k, t]) => `<a href="#${k}" class="${k === s ? 'on' : ''}">${t}${done[k] !== undefined ? '<span class="tick" aria-label="completed"> ✓</span>' : ''}</a>`).join('');
    s === 'why' ? why() : practice(s);
  };
  const save = (stage, score, seconds, steps) => { done[stage] = Math.max(done[stage] || 0, score); return api('progress', { tool: T, lesson: id, stage, score, seconds, steps }).catch(e => { const el = document.getElementById('live'); if (el) el.textContent = 'Your result could not be saved: ' + e.message; }); };

  function why() {
    main.innerHTML = `<article class="read">${L.why}</article>
      <form class="quiz" id="quiz"><p><b>Check your understanding</b></p><p>${L.quiz.q}</p>
      ${L.quiz.opts.map((o, i) => `<label><input type="radio" name="a" value="${i}"> ${o}</label>`).join('')}
      <button class="btn">Check answer</button><p class="fb" role="status"></p></form>`;
    document.getElementById('quiz').addEventListener('submit', async e => {
      e.preventDefault(); const v = new FormData(e.target).get('a'), fb = e.target.querySelector('.fb'); if (v === null) { fb.textContent = 'Choose an answer first.'; return; }
      if (+v === L.quiz.a) { fb.className = 'fb good'; fb.innerHTML = 'Correct. <a class="btn" href="#guided">Start guided practice</a>'; await save('why', 100, 0, 0); nav.querySelector('a').insertAdjacentHTML('beforeend', '<span class="tick"> ✓</span>'); }
      else { fb.className = 'fb bad'; fb.textContent = 'Not quite. Re-read the explanation above, then try again.'; }
    });
  }

  function practice(stage) {
    const g = L[stage], guided = stage === 'guided';
    main.innerHTML = `<div class="split"><aside class="task"><h2>Your task</h2><p>${g.task}</p>
      ${guided ? `<ol class="steps">${g.steps.map(x => `<li>${x}</li>`).join('')}</ol>${g.target ? '<p class="muted">The yellow cell shows where to begin.</p>' : ''}`
        : `<button class="btn ghost" id="hint">Show hint (-20 points)</button><p id="hinttxt" class="muted"></p>`}
      <p class="warn" id="warn" role="status"></p><p class="muted" id="live">Steps: 0 (target ${g.par})</p><button class="btn ghost" id="reset">Start over</button><div id="result"></div></aside>
      <section><div id="sim"></div></section></div>`;
    let t0 = Date.now(), hinted = false, finished = false;
    const sim = new Sim(document.getElementById('sim'), { onChange: s => {
      document.getElementById('live').textContent = `Steps: ${s.steps} (target ${g.par})`;
      const w = g.warn && g.warn(s); document.getElementById('warn').textContent = w || '';
      if (!finished && g.check(s)) finish(s);
    } });
    const start = () => { finished = false; hinted = false; t0 = Date.now(); sim.load(g.setup, guided ? g.target : null); document.getElementById('result').innerHTML = ''; document.getElementById('warn').textContent = ''; document.getElementById('live').textContent = `Steps: 0 (target ${g.par})`; sim.focus(); };
    start(); document.getElementById('reset').onclick = start;
    if (!guided) document.getElementById('hint').onclick = () => { hinted = true; document.getElementById('hinttxt').textContent = g.hint; };
    async function finish(s) {
      finished = true; const secs = Math.round((Date.now() - t0) / 1000), extra = Math.max(0, s.steps - g.par);
      const score = Math.max(30, 100 - extra * 10 - (hinted ? 20 : 0));
      await save(stage, score, secs, s.steps); show.skip = true;
      nav.querySelectorAll('a')[stage === 'guided' ? 1 : 2].insertAdjacentHTML('beforeend', '<span class="tick"> ✓</span>');
      const nextLink = guided ? '<a class="btn" href="#unguided">Try it on your own</a>' : next ? `<a class="btn" href="lesson.html?id=${next.id}">Next: ${next.title}</a>` : '<a class="btn" href="/dashboard.html">Back to dashboard</a>';
      document.getElementById('result').innerHTML = `<div class="done" role="status"><h3>Task complete: ${score}/100</h3>
        <p>${s.steps} steps (target ${g.par}), ${secs}s, ${s.keys} shortcut${s.keys === 1 ? '' : 's'} used.</p>
        ${extra ? '<p>Fewer steps score higher. Try again and use the shortcuts from the Why page.</p>' : '<p>Efficient. You hit the target.</p>'}
        ${!guided ? `<p class="real"><b>Now try it in real ${C.name}:</b> ${L.real}</p>` : ''}${nextLink}</div>`;
    }
  }
  window.addEventListener('hashchange', show); show();
})();
