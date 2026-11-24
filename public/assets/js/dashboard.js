(async () => {
  if (!(await requireLogin())) return;
  let d = { progress: [], attempts: [] }; try { d = await api('progress'); } catch {}
  const CATS = [
    ['dash.cat.create', ['word', 'powerpoint', 'publisher', 'visio', 'onenote'], '#2b6cb0'],
    ['dash.cat.data', ['excel', 'access', 'powerbi', 'forms'], '#1d7a4f'],
    ['dash.cat.comms', ['outlook', 'teams', 'planner', 'project', 'loop'], '#7a4bd0'],
    ['dash.cat.store', ['onedrive', 'sharepoint'], '#0b7a86'],
    ['dash.cat.automate', ['powerautomate', 'powerapps', 'copilot'], '#c2561b'],
  ];
  const MONO = { excel: 'Xl', word: 'Wd', powerpoint: 'Pp', outlook: 'Ol', teams: 'Tm', onenote: 'On', onedrive: 'Od', sharepoint: 'Sp', access: 'Ac', project: 'Pj', visio: 'Vs', publisher: 'Pb', forms: 'Fm', powerautomate: 'Pa', planner: 'Pl', loop: 'Lp', powerbi: 'Bi', powerapps: 'Ap', copilot: 'Co' };
  const open = CATS.flatMap(c => c[1]).filter(k => CATALOG[k]);
  const STG = ['why', 'guided', 'unguided'], LAB = { why: 'Why it works', guided: 'Guided', unguided: 'On your own', challenge: 'Speed run' };
  const core = d.progress.filter(p => p.stage !== 'challenge'), speeds = d.progress.filter(p => p.stage === 'challenge').length;
  const has = (t, l, s) => d.progress.find(p => p.tool === t && p.lesson === l && p.stage === s);
  const total = open.reduce((n, k) => n + CATALOG[k].lessons.length * 3, 0), pctAll = total ? Math.round(core.length / total * 100) : 0;
  document.getElementById('summary').innerHTML = `<div class="ringbox"><div class="ring" role="img" aria-label="${pctAll} percent complete" style="--p:${pctAll}"><b>${pctAll}%</b></div><span>of all steps done</span></div><div><b>${core.length} / ${total}</b><span>steps completed</span></div><div><b>${speeds}</b><span>speed runs finished</span></div>`;
  // Continue where you left off, or start at the beginning
  const firstOpen = (t, l) => STG.find(s => !has(t, l.id, s));
  let target = null; const last = d.attempts[0];
  if (last && CATALOG[last.tool]) { const L = CATALOG[last.tool].lessons, i = L.findIndex(l => l.id === last.lesson); for (let j = Math.max(0, i); j < L.length && !target; j++) { const s = firstOpen(last.tool, L[j]); if (s) target = { t: last.tool, l: L[j], s }; } }
  for (const k of open) { if (target) break; for (const l of CATALOG[k].lessons) { const s = firstOpen(k, l); if (s) { target = { t: k, l, s }; break; } } }
  document.getElementById('next').innerHTML = target
    ? `<div class="nextcard"><div><h3>${d.progress.length ? I18N.t('dash.continue') : I18N.t('dash.startHere')}: ${CATALOG[target.t].name}, ${target.l.title}</h3><p>${I18N.t('dash.nextStep')}: ${LAB[target.s]} · about ${target.l.time}</p></div><a class="btn" href="/${target.t}/lesson.html?id=${target.l.id}#${target.s}">${d.progress.length ? I18N.t('dash.continue') : I18N.t('dash.start')}</a></div>`
    : `<div class="nextcard"><div><h3>${I18N.t('dash.allDone')}</h3><p>${I18N.t('dash.allDoneHint')}</p></div></div>`;
  const card = (k, color) => {
    const C = CATALOG[k], steps = core.filter(p => p.tool === k).length, pct = Math.round(steps / (C.lessons.length * 3) * 100), lessonsDone = C.lessons.filter(l => STG.every(s => has(k, l.id, s))).length;
    return `<a class="tool open ${pct === 100 ? 'full' : ''}" href="/${k}/" style="--accent:${color}"><span class="mono" aria-hidden="true">${MONO[k]}</span><div class="tbody"><h3>${C.name}</h3><div class="bar" role="img" aria-label="${pct} percent"><i style="width:${pct}%"></i></div><p>${pct === 100 ? I18N.t('dash.complete') + ' · ' : ''}${I18N.t('dash.lessonsOf', { done: lessonsDone, total: C.lessons.length })} · ${pct}%</p></div></a>`;
  };
  document.getElementById('tools').innerHTML = CATS.map(([name, keys, color]) => {
    const ks = keys.filter(k => CATALOG[k]), st = ks.reduce((n, k) => n + core.filter(p => p.tool === k).length, 0), tt = ks.reduce((n, k) => n + CATALOG[k].lessons.length * 3, 0);
    return `<section class="cat" style="--accent:${color}"><h3 class="cath"><span>${I18N.t(name)}</span><small>${Math.round(st / tt * 100)}% ${I18N.t('dash.done')}</small></h3><div class="catgrid">${ks.map(k => card(k, color)).join('')}</div></section>`;
  }).join('');
  // Scores below 80 are worth another go
  const exists = p => CATALOG[p.tool] && CATALOG[p.tool].lessons.some(l => l.id === p.lesson), title = p => CATALOG[p.tool].lessons.find(l => l.id === p.lesson).title;
  const weak = d.progress.filter(p => p.stage !== 'why' && p.best < 80 && exists(p)).sort((a, b) => a.best - b.best).slice(0, 6);
  document.getElementById('review').innerHTML = weak.length ? `<ul class="review">${weak.map(p => `<li><a href="/${p.tool}/lesson.html?id=${p.lesson}#${p.stage}"><span>${CATALOG[p.tool].name}: ${title(p)} (${LAB[p.stage]})</span><b>${p.best}</b></a></li>`).join('')}</ul>` : `<p class="muted">${d.progress.length ? I18N.t('dash.niceWork') : I18N.t('dash.reviewHint')}</p>`;
  const names = {}; open.forEach(k => CATALOG[k].lessons.forEach(l => (names[k + '/' + l.id] = CATALOG[k].name + ': ' + l.title)));
  document.getElementById('recent').innerHTML = d.attempts.length ? `<div class="tablewrap"><table class="list"><tr><th>${I18N.t('dash.col.when')}</th><th>${I18N.t('dash.col.lesson')}</th><th>${I18N.t('dash.col.stage')}</th><th>${I18N.t('dash.col.score')}</th><th>${I18N.t('dash.col.steps')}</th><th>${I18N.t('dash.col.time')}</th></tr>` +
    d.attempts.map(a => `<tr><td>${new Date(a.created).toLocaleString()}</td><td>${names[a.tool + '/' + a.lesson] || a.lesson}</td><td>${LAB[a.stage] || a.stage}</td><td>${a.score}</td><td>${a.steps}</td><td>${a.seconds}s</td></tr>`).join('') + '</table></div>'
    : `<p>${I18N.t('dash.nothing')}</p>`;
})();
