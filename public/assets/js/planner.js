// Planner-style board simulator. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const PEOPLE = ['', 'Ana', 'Ben', 'Cy'], PROG = ['Not started', 'In progress', 'Completed'], PRI = ['Low', 'Medium', 'Important', 'Urgent'];
  class PlannerSim extends Base {
    reset() { this.buckets = ['To do', 'Doing', 'Done']; this.tasks = []; this.nid = 1; this.editing = null; }
    load(setup) { this.reset(); this.buckets = setup.buckets || this.buckets; this.tasks = JSON.parse(JSON.stringify(setup.tasks || [])).map((t, i) => ({ id: i + 1, assignee: '', progress: 'Not started', priority: 'Medium', due: '', ...t })); this.nid = this.tasks.length + 1; this.steps = 0; this.keys = 0; if (this.root) this.app.close(); this.render(); }
    get(id) { return this.tasks.find(t => t.id === id); }
    byTitle(t) { return this.tasks.find(x => x.title.trim().toLowerCase() === t.toLowerCase()); }
    add(bucket, title) { const t = title.trim(); if (!t) return; this.op(() => { this.tasks.push({ id: this.nid++, title: t, bucket, assignee: '', progress: 'Not started', priority: 'Medium', due: '' }); }); }
    // checklist: sub-steps on a task; the task's progress follows them
    addCheck(id, text) { const t = this.get(id); const x = String(text || '').trim(); if (!t) return this.flash('Select a task first'); if (!x) return this.flash('Type the checklist item'); this.op(() => { t.checks = t.checks || []; t.checks.push({ text: x, done: false }); }); }
    toggleCheck(id, i) { const t = this.get(id); if (!t || !t.checks || !t.checks[i]) return; this.op(() => { t.checks[i].done = !t.checks[i].done; const n = t.checks.filter(c => c.done).length; if (t.checks.length && n === t.checks.length) t.progress = 'Completed'; else if (n > 0) t.progress = 'In progress'; else if (t.progress === 'Completed' || t.progress === 'In progress') t.progress = 'Not started'; }); }
    // labels: short tags on a task, used to filter the board
    addLabel(id, label) { const t = this.get(id); const l = String(label || '').trim().toLowerCase(); if (!t) return this.flash('Select a task first'); if (!l) return; this.op(() => { t.labels = t.labels || []; if (!t.labels.includes(l)) t.labels.push(l); }); }
    // filter: show tasks matching a label, a person, or 'overdue' (due before the date given)
    applyFilter(f) { this.activeFilter = f || null; this.op(() => {}); }
    filter(f, today) { const pick = t => { if (!f) return true; if (f.label) return (t.labels || []).includes(f.label); if (f.who) return t.assignee === f.who; if (f.overdue) return !!t.due && t.due < today && t.progress !== 'Completed'; return true; }; return this.tasks.filter(pick).map(t => t.id); }
    update(id, patch) { const t = this.get(id); if (t) this.op(() => Object.assign(t, patch)); }
    move(id, bucket) { const t = this.get(id); if (t && t.bucket !== bucket) this.op(() => { t.bucket = bucket; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Project plan - Planner', color: '#31752f', tabs: ['Grid', 'Board', 'Charts', 'Schedule'], on: 1, tip: 'Click a card for details. Drag cards between buckets.', body: '<div class="pl"></div>' });
      this.board = this.app.querySelector('.pl'); const dlg = this.app.querySelector('.app-dlg'); let from = null;
      this.board.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.add !== undefined) { const v = e.target.value; e.target.value = ''; this.add(e.target.dataset.add, v); } });
      this.board.addEventListener('click', e => { const fb = e.target.closest('[data-f]'); if (fb) { const v = fb.dataset.f; this.applyFilter(v === 'clear' ? null : v === 'overdue' ? { overdue: true } : { who: v.split(':')[1] }); return; } const c = e.target.closest('[data-t]'); if (c) this.openCard(+c.dataset.t); });
      this.board.addEventListener('dragstart', e => { const c = e.target.closest('[data-t]'); if (c) { from = +c.dataset.t; e.dataTransfer.setData('text/plain', String(from)); } });
      this.board.addEventListener('dragover', e => e.preventDefault());
      this.board.addEventListener('drop', e => { e.preventDefault(); const b = e.target.closest('[data-b]'); if (b && from) this.move(from, b.dataset.b); from = null; });
      dlg.addEventListener('click', e => { if (e.target.closest('[data-save]')) { const g = n => dlg.querySelector('[name=' + n + ']').value, id = this.editing, patch = { assignee: g('as'), progress: g('pr'), priority: g('pi'), due: g('du'), bucket: g('bk') }, lbl = g('lb'); this.app.close(); this.update(id, patch); if (lbl.trim()) lbl.split(',').forEach(x => this.addLabel(id, x)); } if (e.target.closest('[data-addcheck]')) { const v = dlg.querySelector('[data-newcheck]').value; this.addCheck(this.editing, v); this.openCard(this.editing); } if (e.target.closest('[data-tick]')) { this.toggleCheck(this.editing, +e.target.closest('[data-tick]').dataset.tick); this.openCard(this.editing); } });
    }
    openCard(id) {
      const t = this.get(id), sel = (n, list, v) => `<label>${n[1]}<select name="${n[0]}">${list.map(o => `<option ${o === v ? 'selected' : ''} value="${E(o)}">${E(o) || 'Unassigned'}</option>`).join('')}</select></label>`; this.editing = id;
      this.app.dialog(`<h4>${E(t.title)}</h4>${sel(['as', 'Assigned to'], PEOPLE, t.assignee)}${sel(['pr', 'Progress'], PROG, t.progress)}${sel(['pi', 'Priority'], PRI, t.priority)}<label>Due date<input type="date" name="du" value="${E(t.due)}"></label>${sel(['bk', 'Bucket'], this.buckets, t.bucket)}<div class="chk-sec"><b>Checklist</b>${(t.checks || []).map((c, i) => `<label class="chk"><input type="checkbox" data-tick="${i}" ${c.done ? 'checked' : ''}> ${E(c.text)}</label>`).join('')}<div class="chk-add"><input data-newcheck placeholder="Add a checklist item" aria-label="New checklist item"><button type="button" data-addcheck>Add</button></div></div><label>Labels (comma separated)<input name="lb" value="${E((t.labels || []).join(', '))}"></label><div><button class="primary" data-save>Save</button> <button data-close>Cancel</button></div>`);
    }
    matchesVisible(t) { return this.filter(this.activeFilter, '2026-11-19').includes(t.id); }
    render() {
      if (!this.root) return; const ini = n => (n ? n[0] : '');
      this.board.innerHTML = AppUI_localise(`<div class="pfilt"><button data-f="overdue" class="${this.activeFilter && this.activeFilter.overdue ? 'on' : ''}">Overdue</button>${['Ana', 'Ben', 'Cy'].map(w => `<button data-f="who:${w}" class="${this.activeFilter && this.activeFilter.who === w ? 'on' : ''}">${w}</button>`).join('')}<button data-f="clear">Show all</button></div>` + this.buckets.map(b => `<div class="pcol" data-b="${E(b)}"><h4>${E(b)}</h4><input class="padd" data-add="${E(b)}" placeholder="+ Add task" aria-label="Add task to ${E(b)}">${this.tasks.filter(t => t.bucket === b && (!this.activeFilter || this.matchesVisible(t))).map(t => `<div class="pcard ${t.progress === 'Completed' ? 'dn' : ''}" data-t="${t.id}" draggable="true"><b>${E(t.title)}</b><div class="pm"><span class="pri p-${t.priority}">${t.priority}</span>${t.due ? `<span>📅 ${E(t.due)}</span>` : ''}<span>${t.progress}</span>${t.assignee ? `<span class="av" title="${t.assignee}">${ini(t.assignee)}</span>` : ''}</div></div>`).join('')}</div>`).join(''));
      this.app.querySelector('.rd').textContent = `${this.tasks.length} task${this.tasks.length === 1 ? '' : 's'}`;
    }
  }
  if (typeof module !== 'undefined') module.exports = PlannerSim; else window.PlannerSim = PlannerSim;
})();
