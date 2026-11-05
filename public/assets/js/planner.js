// Planner-style board simulator. Model works without a browser.
(function () {
  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const PEOPLE = ['', 'Ana', 'Ben', 'Cy'], PROG = ['Not started', 'In progress', 'Completed'], PRI = ['Low', 'Medium', 'Important', 'Urgent'];
  class PlannerSim extends Base {
    reset() { this.buckets = ['To do', 'Doing', 'Done']; this.tasks = []; this.nid = 1; this.editing = null; }
    load(setup) { this.reset(); this.buckets = setup.buckets || this.buckets; this.tasks = JSON.parse(JSON.stringify(setup.tasks || [])).map((t, i) => ({ id: i + 1, assignee: '', progress: 'Not started', priority: 'Medium', due: '', ...t })); this.nid = this.tasks.length + 1; this.steps = 0; this.keys = 0; if (this.root) this.app.close(); this.render(); }
    get(id) { return this.tasks.find(t => t.id === id); }
    byTitle(t) { return this.tasks.find(x => x.title.trim().toLowerCase() === t.toLowerCase()); }
    add(bucket, title) { const t = title.trim(); if (!t) return; this.op(() => { this.tasks.push({ id: this.nid++, title: t, bucket, assignee: '', progress: 'Not started', priority: 'Medium', due: '' }); }); }
    update(id, patch) { const t = this.get(id); if (t) this.op(() => Object.assign(t, patch)); }
    move(id, bucket) { const t = this.get(id); if (t && t.bucket !== bucket) this.op(() => { t.bucket = bucket; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Project plan - Planner', color: '#31752f', tabs: ['Grid', 'Board', 'Charts', 'Schedule'], on: 1, tip: 'Click a card for details. Drag cards between buckets.', body: '<div class="pl"></div>' });
      this.board = this.app.querySelector('.pl'); const dlg = this.app.querySelector('.app-dlg'); let from = null;
      this.board.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.add !== undefined) { const v = e.target.value; e.target.value = ''; this.add(e.target.dataset.add, v); } });
      this.board.addEventListener('click', e => { const c = e.target.closest('[data-t]'); if (c) this.openCard(+c.dataset.t); });
      this.board.addEventListener('dragstart', e => { const c = e.target.closest('[data-t]'); if (c) { from = +c.dataset.t; e.dataTransfer.setData('text/plain', String(from)); } });
      this.board.addEventListener('dragover', e => e.preventDefault());
      this.board.addEventListener('drop', e => { e.preventDefault(); const b = e.target.closest('[data-b]'); if (b && from) this.move(from, b.dataset.b); from = null; });
      dlg.addEventListener('click', e => { if (e.target.closest('[data-save]')) { const g = n => dlg.querySelector('[name=' + n + ']').value, id = this.editing, patch = { assignee: g('as'), progress: g('pr'), priority: g('pi'), due: g('du'), bucket: g('bk') }; this.app.close(); this.update(id, patch); } });
    }
    openCard(id) {
      const t = this.get(id), sel = (n, list, v) => `<label>${n[1]}<select name="${n[0]}">${list.map(o => `<option ${o === v ? 'selected' : ''} value="${E(o)}">${E(o) || 'Unassigned'}</option>`).join('')}</select></label>`; this.editing = id;
      this.app.dialog(`<h4>${E(t.title)}</h4>${sel(['as', 'Assigned to'], PEOPLE, t.assignee)}${sel(['pr', 'Progress'], PROG, t.progress)}${sel(['pi', 'Priority'], PRI, t.priority)}<label>Due date<input type="date" name="du" value="${E(t.due)}"></label>${sel(['bk', 'Bucket'], this.buckets, t.bucket)}<div><button class="primary" data-save>Save</button> <button data-close>Cancel</button></div>`);
    }
    render() {
      if (!this.root) return; const ini = n => (n ? n[0] : '');
      this.board.innerHTML = this.buckets.map(b => `<div class="pcol" data-b="${E(b)}"><h4>${E(b)}</h4><input class="padd" data-add="${E(b)}" placeholder="+ Add task" aria-label="Add task to ${E(b)}">${this.tasks.filter(t => t.bucket === b).map(t => `<div class="pcard ${t.progress === 'Completed' ? 'dn' : ''}" data-t="${t.id}" draggable="true"><b>${E(t.title)}</b><div class="pm"><span class="pri p-${t.priority}">${t.priority}</span>${t.due ? `<span>📅 ${E(t.due)}</span>` : ''}<span>${t.progress}</span>${t.assignee ? `<span class="av" title="${t.assignee}">${ini(t.assignee)}</span>` : ''}</div></div>`).join('')}</div>`).join('');
      this.app.querySelector('.rd').textContent = `${this.tasks.length} task${this.tasks.length === 1 ? '' : 's'}`;
    }
  }
  if (typeof module !== 'undefined') module.exports = PlannerSim; else window.PlannerSim = PlannerSim;
})();
