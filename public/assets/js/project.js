// Project-style simulator: tasks, dependencies, Gantt, critical path. Model works without a browser.
(function () {
  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  class ProjectSim extends Base {
    reset() { this.tasks = []; this.sel = []; this.crit = false; this.nid = 1; }
    load(setup) { this.reset(); this.tasks = JSON.parse(JSON.stringify(setup.tasks)); this.nid = this.tasks.length + 1; this.steps = 0; this.keys = 0; this.render(); }
    get(id) { return this.tasks.find(t => t.id === id); }
    sched() {
      const t = this.tasks, by = Object.fromEntries(t.map(x => [x.id, x])), m = {};
      const es = id => { if (m[id]) return m[id]; const k = by[id], s = Math.max(0, ...k.pred.filter(p => by[p]).map(p => es(p).f)); return (m[id] = { s, f: s + k.dur }); };
      t.forEach(x => es(x.id)); const fin = Math.max(0, ...t.map(x => m[x.id].f)), lf = {};
      const lt = id => { if (lf[id] !== undefined) return lf[id]; const succ = t.filter(x => x.pred.includes(id)); return (lf[id] = succ.length ? Math.min(...succ.map(x => lt(x.id) - x.dur)) : fin); };
      t.forEach(x => { m[x.id].slack = lt(x.id) - m[x.id].f; m[x.id].crit = m[x.id].slack === 0; }); return { m, fin };
    }
    finish() { return this.sched().fin; }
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
        ribbon: '<div class="grp"><button data-a="link" title="Link Tasks">🔗 Link Tasks</button><button data-a="add">+ Add Task</button><button data-a="del">Delete</button></div><div class="grp"><button data-a="crit" class="tog">Critical Tasks</button></div>', body: '<div class="pj"><div class="pj-t"></div><div class="pj-g"></div></div>' });
      const $ = s => this.app.querySelector(s); this.tb = $('.pj-t'); this.gt = $('.pj-g'); let last = null;
      $('.app-ribbon').addEventListener('click', e => { const a = (e.target.closest('button') || {}).dataset; if (a) ({ link: () => this.link(), add: () => this.addTask(), del: () => this.remove(), crit: () => this.toggleCrit() })[a.a](); });
      this.tb.addEventListener('mousedown', e => {
        const r = e.target.closest('tr[data-id]'); if (!r || e.target.tagName === 'INPUT') return; const id = +r.dataset.id, ix = this.tasks.findIndex(t => t.id === id);
        if (e.shiftKey && last !== null) { const a = Math.min(last, ix), b = Math.max(last, ix); this.sel = this.tasks.slice(a, b + 1).map(t => t.id); }
        else if (e.ctrlKey || e.metaKey) this.sel = this.sel.includes(id) ? this.sel.filter(x => x !== id) : [...this.sel, id]; else { this.sel = [id]; last = ix; }
        this.render();
      });
      this.tb.addEventListener('change', e => { const i = e.target, id = +i.dataset.id, k = i.dataset.k; if (!k) return; if (k === 'name') this.setName(id, i.value); if (k === 'dur') this.setDur(id, i.value); if (k === 'pred') this.setPred(id, i.value); this.render(); });
    }
    render() {
      if (!this.root) return; const { m, fin } = this.sched(), u = Math.max(8, Math.min(30, 330 / (fin || 1)));
      this.tb.innerHTML = `<table class="pt"><tr><th>ID</th><th>Task Name</th><th>Duration (days)</th><th>Predecessors</th><th>Start</th><th>Finish</th></tr>${this.tasks.map(t => `<tr data-id="${t.id}" class="${this.sel.includes(t.id) ? 'on' : ''}"><td>${t.id}</td><td><input data-id="${t.id}" data-k="name" value="${E(t.name)}" aria-label="Task name ${t.id}"></td><td><input data-id="${t.id}" data-k="dur" value="${t.dur}" size="3" aria-label="Duration ${t.id}"></td><td><input data-id="${t.id}" data-k="pred" value="${t.pred.join(',')}" size="6" aria-label="Predecessors ${t.id}"></td><td>${m[t.id].s}</td><td>${m[t.id].f}</td></tr>`).join('')}</table>`;
      this.gt.innerHTML = `<div class="gh">Gantt (day 0 to ${fin})</div>` + this.tasks.map(t => { const i = m[t.id]; return `<div class="gr"><div class="${t.dur === 0 ? 'ms' : 'bar'} ${this.crit && i.crit ? 'crit' : ''}" style="left:${i.s * u}px;${t.dur === 0 ? '' : `width:${Math.max(4, t.dur * u)}px`}" title="${E(t.name)}"></div></div>`; }).join('');
      this.app.querySelector('.tog').classList.toggle('on', this.crit); this.app.querySelector('.rd').textContent = `Project finishes on day ${fin}`;
    }
  }
  if (typeof module !== 'undefined') module.exports = ProjectSim; else window.ProjectSim = ProjectSim;
})();
