(async () => {
  if (!(await requireLogin())) return;
  let d = { progress: [], attempts: [] }; try { d = await api('progress'); } catch {}
  const order = ['excel', 'word', 'powerpoint', 'outlook', 'teams', 'onenote', 'onedrive', 'sharepoint', 'access', 'project', 'visio', 'publisher', 'forms', 'powerautomate', 'planner', 'loop', 'powerbi', 'powerapps', 'copilot'], open = order.filter(k => CATALOG[k]);
  const later = [];
  document.getElementById('tools').innerHTML = open.map(k => {
    const C = CATALOG[k], done = d.progress.filter(p => p.tool === k).length, pct = Math.round(done / (C.lessons.length * 3) * 100);
    return `<a class="tool open" href="/${k}/"><h3>${C.name}</h3><div class="bar"><i style="width:${pct}%"></i></div><p>${pct}% complete, ${C.lessons.length} lessons</p></a>`;
  }).join('') + later.map(([n, p]) => `<div class="tool soon"><h3>${n}</h3><p>Coming in phase ${p}</p></div>`).join('');
  const names = {}; open.forEach(k => CATALOG[k].lessons.forEach(l => (names[k + '/' + l.id] = CATALOG[k].name + ': ' + l.title)));
  const st = { why: 'Why it works', guided: 'Guided', unguided: 'On your own' };
  document.getElementById('recent').innerHTML = d.attempts.length ? `<table class="list"><tr><th>When</th><th>Lesson</th><th>Stage</th><th>Score</th><th>Steps</th><th>Time</th></tr>` +
    d.attempts.map(a => `<tr><td>${new Date(a.created).toLocaleString()}</td><td>${names[a.tool + '/' + a.lesson] || a.lesson}</td><td>${st[a.stage] || a.stage}</td><td>${a.score}</td><td>${a.steps}</td><td>${a.seconds}s</td></tr>`).join('') + '</table>'
    : '<p>Nothing yet. Pick a tool above to start your first lesson.</p>';
})();
