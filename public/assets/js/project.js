// Project-style simulator: tasks, dependencies, Gantt, critical path. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  class ProjectSim extends Base {
    reset() { this.tasks = []; this.sel = []; this.crit = false; this.nid = 1; }
    load(setup) { this.reset(); this.tasks = JSON.parse(JSON.stringify(setup.tasks)); this.nid = this.tasks.length + 1; this.steps = 0; this.keys = 0; this.render(); }
    get(id) { return this.tasks.find(t => t.id === id); }
    sched() {
      const t = this.tasks, by = Object.fromEntries(t.map(x => [x.id, x])), m = {};
      // lag: a task may carry lag[pred] (days after the predecessor finishes; negative = overlap); a 'start no earlier' constraint sets a floor
      const es = id => { if (m[id]) return m[id]; const k = by[id], lag = k.lag || {}, starts = k.pred.filter(p => by[p]).map(p => es(p).f + (lag[p] || 0)); const s = Math.max(0, k.notBefore || 0, ...starts); return (m[id] = { s, f: s + k.dur }); };
      t.forEach(x => es(x.id)); const fin = Math.max(0, ...t.map(x => m[x.id].f)), lf = {};
      const lt = id => { if (lf[id] !== undefined) return lf[id]; const succ = t.filter(x => x.pred.includes(id)); return (lf[id] = succ.length ? Math.min(...succ.map(x => lt(x.id) - x.dur)) : fin); };
      t.forEach(x => { m[x.id].slack = lt(x.id) - m[x.id].f; m[x.id].crit = m[x.id].slack === 0; }); return { m, fin };
    }
    // resources: a person can be assigned to tasks; a clash is any day when one person is on two tasks
    assign(id, who) { const t = this.get(id); if (!t) return this.flash('Select a task first'); const w = String(who || '').trim(); this.op(() => { t.resource = w; }); }
    overlaps() { const { m } = this.sched(), out = []; const by = {}; this.tasks.forEach(t => { if (!t.resource || t.dur === 0) return; (by[t.resource] = by[t.resource] || []).push(t); }); for (const who in by) { const L = by[who]; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const x = m[L[a].id], y = m[L[b].id]; if (x.s < y.f && y.s < x.f) out.push({ who, a: L[a].name, b: L[b].name, day: Math.max(x.s, y.s) }); } } return out; }
    // move a task later by whole days (its predecessors are unchanged); used to resolve a clash
    delayTask(id, days) { const t = this.get(id); if (!t) return this.flash('Select a task first'); const d = Number(days); if (!Number.isInteger(d) || d < 0) return this.flash('Enter a whole number of days'); this.op(() => { t.notBefore = ((this.sched().m[id] || {}).s || 0) + d; }); }
    finish() { return this.sched().fin; }
    saveBaseline() { this.op(() => { const { m } = this.sched(); this.baseline = Object.fromEntries(Object.entries(m).map(([id, v]) => [id, { s: v.s, f: v.f }])); }); this.flash('Baseline saved'); }
    slips() { if (!this.baseline) return []; const { m } = this.sched(); return this.tasks.filter(t => this.baseline[t.id] && m[t.id].f > this.baseline[t.id].f).map(t => ({ id: t.id, name: t.name, days: m[t.id].f - this.baseline[t.id].f })); }
    setLag(id, pred, days) { const t = this.get(id), n = Number(days); if (!t || !Number.isInteger(n) || Math.abs(n) > 60) return this.flash('Lag must be a whole number of days'); this.op(() => { t.lag = t.lag || {}; if (n === 0) delete t.lag[pred]; else t.lag[pred] = n; }); }
    setNotBefore(id, day) { const t = this.get(id), n = Number(day); if (!t || !Number.isInteger(n) || n < 0) return this.flash('Enter a day number, 0 or more'); this.op(() => { t.notBefore = n; }); }
    info(id) { return this.sched().m[id]; }
    cyclic() { const seen = {}, on = {}; const dfs = id => { if (on[id]) return true; if (seen[id]) return false; seen[id] = on[id] = true; const k = this.get(id); const r = k && k.pred.some(dfs); on[id] = false; return r; }; return this.tasks.some(t => dfs(t.id)); }
    addTask() { this.op(() => { this.tasks.push({ id: this.nid++, name: 'New task', dur: 1, pred: [] }); }); }
    setName(id, v) { const t = this.get(id); if (t && t.name !== v) this.op(() => { t.name = v; }); }
    setDur(id, v) { const t = this.get(id), n = Number(v); if (!t || v === '' || !Number.isInteger(n) || n < 0) return this.flash('Duration must be a whole number of days'); if (t.dur !== n) this.op(() => { t.dur = n; }); }
    setPred(id, str) {
      const t = this.get(id); if (!t) return; const old = t.pred, ids = [...new Set(String(str).split(/[,;\s]+/).map(Number).filter(n => n && n !== id && this.get(n)))];
      if (JSON.stringify(ids) === JSON.stringify(old)) return; t.pred = ids; if (this.cyclic()) { t.pred = old; return this.flash('That link would create a loop'); } t.pred = old; this.op(() => { t.pred = ids; });
    }
    link() {
      const ids = this.tasks.filter(t => this.sel.includes(t.id)).map(t => t.id); if (ids.length < 2) return this.flash('Select two or more tasks to link');
      this.op(() => { for (let i = 1; i < ids.length; i++) { const t = this.get(ids[i]); if (!t.pred.includes(ids[i - 1])) t.pred.push(ids[i - 1]); } });
    }
    remove() { if (!this.sel.length) return this.flash('Select a task first'); this.op(() => { this.tasks = this.tasks.filter(t => !this.sel.includes(t.id)); this.tasks.forEach(t => (t.pred = t.pred.filter(p => !this.sel.includes(p)))); this.sel = []; }); }
    toggleCrit() { this.op(() => { this.crit = !this.crit; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Project1 - Project', color: '#31752f', tabs: ['File', 'Task', 'Resource', 'Report', 'Project', 'View', 'Format'], on: 1, tip: 'Click a row to select, Shift+click to select several',
        ribbon: '<div class="grp"><button data-a="link" title="Link Tasks">🔗 Link Tasks</button><button data-a="add">+ Add Task</button><button data-a="del">Delete</button></div><div class="grp"><button data-a="base" title="Save the plan as the baseline">▣ Save Baseline</button><button data-a="slips" title="Show tasks that moved after the baseline">⚠ Show Slippage</button></div><div class="grp"><button data-a="crit" class="tog">Critical Tasks</button></div>', body: '<div class="pj"><div class="pj-t"></div><div class="pj-g"></div></div>' });
      const $ = s => this.app.querySelector(s); this.tb = $('.pj-t'); this.gt = $('.pj-g'); let last = null;
      $('.app-ribbon').addEventListener('click', e => { const a = (e.target.closest('button') || {}).dataset; if (a) ({ link: () => this.link(), add: () => this.addTask(), del: () => this.remove(), base: () => this.saveBaseline(), slips: () => this.showSlips(), crit: () => this.toggleCrit() })[a.a](); });
      this.tb.addEventListener('mousedown', e => {
        const r = e.target.closest('tr[data-id]'); if (!r || e.target.tagName === 'INPUT') return; const id = +r.dataset.id, ix = this.tasks.findIndex(t => t.id === id);
        if (e.shiftKey && last !== null) { const a = Math.min(last, ix), b = Math.max(last, ix); this.sel = this.tasks.slice(a, b + 1).map(t => t.id); }
        else if (e.ctrlKey || e.metaKey) this.sel = this.sel.includes(id) ? this.sel.filter(x => x !== id) : [...this.sel, id]; else { this.sel = [id]; last = ix; }
        this.render();
      });
      this.tb.addEventListener('change', e => { const i = e.target, id = +i.dataset.id, k = i.dataset.k; if (!k) return; if (k === 'name') this.setName(id, i.value); if (k === 'dur') this.setDur(id, i.value); if (k === 'pred') this.setPred(id, i.value); if (k === 'lag') { const t = this.get(id); if (t && t.pred.length) this.setLag(id, t.pred[0], i.value); } if (k === 'notbefore') this.setNotBefore(id, i.value); if (k === 'resource') this.assign(id, i.value); this.render(); });
    }
    clashText() { const c = this.overlaps(); return c.length ? '⚠ Clash: ' + c.map(x => `${x.who} is on "${x.a}" and "${x.b}" on day ${x.day}`).join('; ') : (this.tasks.some(t => t.resource) ? '✓ No clashes' : ''); }
    showSlips() { const sl = this.slips(); this.flash(sl.length ? 'Slipped: ' + sl.map(x => x.name + ' +' + x.days + 'd').join(', ') : (this.baseline ? 'Nothing has slipped since the baseline' : 'Save a baseline first')); }
    render() {
      if (!this.root) return; const { m, fin } = this.sched(), u = Math.max(8, Math.min(30, 330 / (fin || 1)));
      this.tb.innerHTML = AppUI_localise(`<table class="pt"><tr><th>ID</th><th>Task Name</th><th>Duration (days)</th><th>Predecessors</th><th>Lag (days)</th><th>Not before day</th><th>Resource</th><th>Start</th><th>Finish</th></tr>${this.tasks.map(t => `<tr data-id="${t.id}" class="${this.sel.includes(t.id) ? 'on' : ''}"><td>${t.id}</td><td><input data-id="${t.id}" data-k="name" value="${E(t.name)}" aria-label="Task name ${t.id}"></td><td><input data-id="${t.id}" data-k="dur" value="${t.dur}" size="3" aria-label="Duration ${t.id}"></td><td><input data-id="${t.id}" data-k="pred" value="${t.pred.join(',')}" size="6" aria-label="Predecessors ${t.id}"></td><td><input data-id="${t.id}" data-k="lag" value="${t.pred.length && t.lag && t.lag[t.pred[0]] || 0}" size="3" aria-label="Lag ${t.id}"></td><td><input data-id="${t.id}" data-k="notbefore" value="${t.notBefore || 0}" size="3" aria-label="Not before day ${t.id}"></td><td><input data-id="${t.id}" data-k="resource" value="${E(t.resource || '')}" size="8" aria-label="Resource for task ${t.id}"></td><td>${m[t.id].s}</td><td>${m[t.id].f}</td></tr>`).join('')}</table><div class="clashes" role="status">${this.clashText()}</div>`);
      this.gt.innerHTML = AppUI_localise(`<div class="gh">Gantt (day 0 to ${fin})</div>` + this.tasks.map(t => { const i = m[t.id]; return `<div class="gr"><div class="${t.dur === 0 ? 'ms' : 'bar'} ${this.crit && i.crit ? 'crit' : ''}" style="left:${i.s * u}px;${t.dur === 0 ? '' : `width:${Math.max(4, t.dur * u)}px`}" title="${E(t.name)}"></div></div>`; }).join(''));
      this.app.querySelector('.tog').classList.toggle('on', this.crit); this.app.querySelector('.rd').textContent = `Project finishes on day ${fin}`;
    }
  }
  if (typeof module !== 'undefined') module.exports = ProjectSim; else window.ProjectSim = ProjectSim;
})();
