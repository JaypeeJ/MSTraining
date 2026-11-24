(async () => {
  if (!(await requireLogin())) return;
  const T = document.body.dataset.tool, C = CATALOG[T]; let p = [];
  try { p = (await api('progress')).progress.filter(x => x.tool === T); } catch {}
  const LAB = { guided: 'Guided', unguided: 'On your own', challenge: 'Speed run' }, best = (l, s) => { const r = p.find(x => x.lesson === l.id && x.stage === s); return r ? r.best : null; };
  let last = '';
  document.getElementById('path').innerHTML = C.lessons.map(l => {
    const head = l.group && l.group !== last ? (last = l.group, `<li class="grp"><h2>${l.group}</h2></li>`) : '';
    const n = ['why', 'guided', 'unguided'].filter(s => best(l, s) !== null).length;
    const sc = ['why', 'guided', 'unguided', 'challenge'].filter(s => best(l, s) !== null).map(s => (s === 'why' ? 'Why ✓' : `${LAB[s]} ${best(l, s)}`)).join(' · ');
    return head + `<li><a href="lesson.html?id=${l.id}"><h3>${l.title}</h3><p>${l.summary}</p><p class="muted">${l.time} · ${n === 3 ? 'Complete' : n ? n + ' of 3 steps done' : 'Not started'}</p>${sc ? `<p class="scores">${sc}</p>` : ''}</a></li>`;
  }).join('');
})();
