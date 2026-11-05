(async () => {
  if (!(await requireLogin())) return;
  const T = document.body.dataset.tool, C = CATALOG[T]; let p = [];
  try { p = (await api('progress')).progress.filter(x => x.tool === T); } catch {}
  let last = '';
  document.getElementById('path').innerHTML = C.lessons.map(l => {
    const head = l.group && l.group !== last ? (last = l.group, `<li class="grp"><h2>${l.group}</h2></li>`) : '';
    const n = ['why', 'guided', 'unguided'].filter(s => p.find(x => x.lesson === l.id && x.stage === s)).length;
    return head + `<li><a href="lesson.html?id=${l.id}"><h3>${l.title}</h3><p>${l.summary}</p><p class="muted">${l.time} · ${n === 3 ? 'Complete' : n + ' of 3 steps done'}</p></a></li>`;
  }).join('');
})();
