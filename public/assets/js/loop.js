// Loop-style simulator: one live task list shown on a page and in a Teams chat. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const PEOPLE = ['', 'Ana', 'Ben', 'Cy'];
  class LoopSim extends Base {
    reset() { this.comps = []; this.shared = []; this.log = []; this.nid = 1; }
    load(setup) { this.reset(); this.comps = JSON.parse(JSON.stringify(setup.comps || [])).map((c, i) => ({ id: i + 1, ...c, items: (c.items || []).map((x, k) => ({ id: k + 1, done: false, assignee: '', ...(typeof x === 'string' ? { text: x } : x) })) })); this.nid = this.comps.length + 1; this.shared = (setup.shared || []).slice(); this.steps = 0; this.keys = 0; this.render(); }
    comp(id) { return this.comps.find(c => c.id === id); }
    byTitle(t) { return this.comps.find(c => c.title.trim().toLowerCase() === t.toLowerCase()); }
    item(c, text) { return c && c.items.find(i => i.text.trim().toLowerCase() === text.toLowerCase()); }
    addComp() { this.op(() => { this.comps.push({ id: this.nid++, title: 'Task list', items: [] }); }); }
    addItem(cid, text, ctx = 'page') { const c = this.comp(cid), t = text.trim(); if (!c || !t) return; this.op(() => { c.items.push({ id: c.items.length + 1, text: t, done: false, assignee: '' }); this.log.push({ a: 'add', ctx }); }); }
    toggle(cid, iid, ctx = 'page') { const i = this.comp(cid).items.find(x => x.id === iid); this.op(() => { i.done = !i.done; this.log.push({ a: 'toggle', ctx }); }); }
    assign(cid, iid, who, ctx = 'page') { const i = this.comp(cid).items.find(x => x.id === iid); this.op(() => { i.assignee = who; this.log.push({ a: 'assign', ctx }); }); }
    // due date on an item, shown wherever the component appears
    setDue(cid, iid, date, ctx = 'page') { const c = this.comp(cid), i = c && c.items.find(x => x.id === iid); if (!i) return this.flash('Select an item first'); const d = String(date || '').trim(); if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return this.flash('Use a date like 2026-12-01'); this.op(() => { i.due = d; this.log.push({ a: 'due', ctx }); }); }
    // progress across one component: done items out of all items
    progress(cid) { const c = this.comp(cid); if (!c || !c.items.length) return { done: 0, total: 0, pct: 0 }; const done = c.items.filter(i => i.done).length; return { done, total: c.items.length, pct: Math.round(done / c.items.length * 100) }; }
    // remove an item from a component (it disappears everywhere the component appears)
    removeItem(cid, iid, ctx = 'page') { const c = this.comp(cid); if (!c) return; this.op(() => { c.items = c.items.filter(x => x.id !== iid); this.log.push({ a: 'remove', ctx }); }); }
    share(cid) { if (!this.shared.includes(cid)) this.op(() => { this.shared.push(cid); }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Launch plan - Loop', color: '#7a4bd0', tabs: ['Home', 'Insert', 'Share'], on: 0, tip: 'A component is one live object, wherever it appears', ribbon: '<div class="grp"><button data-a="add">+ Task list</button></div>', body: '<div class="lp"><section class="lp-page"><h4>Loop page</h4><div data-ctx="page"></div></section><section class="lp-chat"><h4>Teams chat</h4><div data-ctx="chat"></div></section></div>' });
      this.page = this.app.querySelector('[data-ctx=page]'); this.chat = this.app.querySelector('[data-ctx=chat]');
      this.app.querySelector('.app-ribbon').addEventListener('click', e => { if (e.target.closest('[data-a=add]')) this.addComp(); });
      const ctxOf = e => e.target.closest('[data-ctx]').dataset.ctx;
      this.app.querySelector('.lp').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.add) { const v = e.target.value; e.target.value = ''; this.addItem(+e.target.dataset.add, v, ctxOf(e)); } });
      this.app.querySelector('.lp').addEventListener('input', e => { const t = e.target; if (t.dataset.title) { if (!t._c) { t._c = true; this.steps++; } this.comp(+t.dataset.title).title = t.value; this.onChange(this); } });
      this.app.querySelector('.lp').addEventListener('change', e => { const t = e.target; if (t.dataset.due) { const [c, i] = t.dataset.due.split('.').map(Number); this.setDue(c, i, t.value, ctxOf(e)); } if (t.dataset.chk) { const [c, i] = t.dataset.chk.split('.').map(Number); this.toggle(c, i, ctxOf(e)); } if (t.dataset.who) { const [c, i] = t.dataset.who.split('.').map(Number); this.assign(c, i, t.value, ctxOf(e)); } });
      this.app.querySelector('.lp').addEventListener('click', e => { const s = e.target.closest('[data-share]'); if (s) this.share(+s.dataset.share); });
      this.app.querySelector('.lp').addEventListener('click', e => { const r = e.target.closest('[data-rm]'); if (r) { const [c, i] = r.dataset.rm.split('.').map(Number); this.removeItem(c, i, ctxOf(e)); } });
      this.fe = this.app.querySelector('button');
    }
    compHtml(c, ctx) {
      return `<div class="lc"><input data-title="${c.id}" value="${E(c.title)}" aria-label="Component title" ${ctx === 'chat' ? 'readonly' : ''}><div class="lprog" aria-label="Progress">${(() => { const p = this.progress(c.id); return p.total ? `<span>${p.done} of ${p.total} done</span><i style="width:${p.pct}%"></i>` : '<span>No items yet</span>'; })()}</div>${c.items.map(i => `<div class="li ${i.done ? 'dn' : ''}"><label><input type="checkbox" data-chk="${c.id}.${i.id}" ${i.done ? 'checked' : ''}> ${E(i.text)}</label><span class="lmeta"><select data-who="${c.id}.${i.id}" aria-label="Assign ${E(i.text)}">${PEOPLE.map(p => `<option ${p === i.assignee ? 'selected' : ''} value="${p}">${p || 'Assign'}</option>`).join('')}</select><input type="date" data-due="${c.id}.${i.id}" value="${E(i.due || '')}" aria-label="Due date for ${E(i.text)}">${ctx === 'page' ? `<button data-rm="${c.id}.${i.id}" aria-label="Remove ${E(i.text)}">✕</button>` : ''}</span></div>`).join('')}<input class="la" data-add="${c.id}" placeholder="Add an item" aria-label="Add an item to ${E(c.title)}">${ctx === 'page' && !this.shared.includes(c.id) ? `<button data-share="${c.id}" class="lnk">Copy to Teams chat</button>` : ''}${ctx === 'page' && this.shared.includes(c.id) ? '<small class="muted">Shared in Teams chat (live)</small>' : ''}</div>`;
    }
    render() {
      if (!this.root) return; const keep = document.activeElement && document.activeElement.dataset ? document.activeElement : null;
      if (keep && keep.dataset.title) return; // do not rebuild while typing a title
      this.page.innerHTML = AppUI_localise(this.comps.map(c => this.compHtml(c, 'page')).join('') || '<p class="muted">Add a component to start.</p>');
      this.chat.innerHTML = AppUI_localise(this.comps.filter(c => this.shared.includes(c.id)).map(c => this.compHtml(c, 'chat')).join('') || '<p class="muted">Nothing shared here yet.</p>');
      this.app.querySelector('.rd').textContent = `${this.comps.length} component${this.comps.length === 1 ? '' : 's'}`;
    }
  }
  if (typeof module !== 'undefined') module.exports = LoopSim; else window.LoopSim = LoopSim;
})();
