// Step-builder simulator for Forms (questions) and Power Automate (trigger, actions, condition, test run). Model works without a browser.
(function () {
  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ACTS = ['Do nothing', 'Start approval', 'Send an email', 'Post a message in Teams', 'Create a task in Planner'];
  const SCHEMA = {
    forms: {
      palette: [['choice', 'Choice'], ['text', 'Text'], ['rating', 'Rating'], ['date', 'Date']], names: { choice: 'Choice', text: 'Text', rating: 'Rating', date: 'Date' },
      fields: { choice: [['text', 'Question', 'text'], ['options', 'Options (one per line)', 'area'], ['required', 'Required', 'check']], text: [['text', 'Question', 'text'], ['long', 'Long answer', 'check'], ['required', 'Required', 'check']], rating: [['text', 'Question', 'text'], ['levels', 'Levels', 'select', ['5', '10']]], date: [['text', 'Question', 'text'], ['required', 'Required', 'check']] },
      defaults: { choice: { text: '', options: '', required: false }, text: { text: '', long: false, required: false }, rating: { text: '', levels: '5' }, date: { text: '', required: false } },
    },
    flow: {
      palette: [['trigger', 'Trigger'], ['email', 'Send an email'], ['teams', 'Post a message in Teams'], ['planner', 'Create a task in Planner'], ['approval', 'Start approval'], ['condition', 'Condition']],
      names: { trigger: 'Trigger', email: 'Send an email', teams: 'Post a message in Teams', planner: 'Create a task in Planner', approval: 'Start approval', condition: 'Condition' },
      fields: { trigger: [['event', 'When', 'select', ['', 'When a new response is submitted', 'When an email arrives', 'Recurrence']], ], email: [['to', 'To', 'text'], ['subject', 'Subject', 'text']], teams: [['channel', 'Channel', 'text'], ['message', 'Message', 'text']], planner: [['plan', 'Plan', 'text'], ['title', 'Title', 'text']], approval: [['approver', 'Approver', 'text'], ['details', 'Details', 'text']], condition: [['field', 'If field', 'select', ['Amount', 'Status']], ['op', 'is', 'select', ['=', '>', '<']], ['value', 'Value', 'text'], ['yes', 'If yes', 'select', ACTS], ['no', 'If no', 'select', ACTS]] },
      defaults: { trigger: { event: '' }, email: { to: '', subject: '' }, teams: { channel: '', message: '' }, planner: { plan: '', title: '' }, approval: { approver: '', details: '' }, condition: { field: 'Amount', op: '=', value: '', yes: 'Do nothing', no: 'Do nothing' } },
    },
  };
  const REQ = { email: [['to', 'To']], teams: [['channel', 'Channel'], ['message', 'Message']], planner: [['title', 'Title']], approval: [['approver', 'Approver']], condition: [['value', 'Value']] };
  class StepSim extends Base {
    reset() { this.items = []; this.meta = ''; this.settings = { orgOnly: true, onePerPerson: false, closeDate: '' }; this.run = null; this.inp = { Amount: '', Status: '' }; this.nid = 1; }
    load(setup) { this.reset(); this.items = JSON.parse(JSON.stringify(setup.items || [])).map((i, k) => ({ id: k + 1, ...i })); this.nid = this.items.length + 1; this.meta = setup.meta || ''; Object.assign(this.settings, setup.settings || {}); this.steps = 0; this.keys = 0; if (this.root) this.metaIn.value = this.meta; this.render(); }
    get S() { return SCHEMA[this.cfg.kind]; }
    get(id) { return this.items.find(i => i.id === id); }
    add(type) {
      if (type === 'trigger' && this.items.some(i => i.type === 'trigger')) return this.flash('A flow has only one trigger');
      this.op(() => { const it = { id: this.nid++, type, ...this.S.defaults[type] }; if (type === 'trigger') this.items.unshift(it); else this.items.push(it); });
    }
    set(id, k, v) { const it = this.get(id); if (it) { it[k] = v; this.run = null; } }
    setStep(id, k, v) { this.op(() => this.set(id, k, v)); }
    remove(id) { this.op(() => { this.items = this.items.filter(i => i.id !== id); }); }
    setSetting(k, v) { this.op(() => { this.settings[k] = v; }); }
    testFlow(inp) {
      const it = this.items, bad = e => ({ ok: false, error: e, path: null, input: { ...inp } });
      this.op(() => {
        if (!it.length || it[0].type !== 'trigger' || !it[0].event) { this.run = bad('Add a trigger and choose when the flow runs.'); return; }
        for (const x of it.slice(1)) for (const [k, l] of REQ[x.type] || []) if (!String(x[k]).trim()) { this.run = bad(`"${this.S.names[x.type]}": ${l} is required.`); return; }
        let path = null; const c = it.find(x => x.type === 'condition');
        if (c) { const v = inp[c.field], a = isNaN(v) || v === '' || isNaN(c.value) ? String(v).toLowerCase() : Number(v), b = isNaN(v) || v === '' || isNaN(c.value) ? String(c.value).toLowerCase() : Number(c.value); path = { '=': a === b, '>': a > b, '<': a < b }[c.op] ? 'yes' : 'no'; }
        this.run = { ok: true, error: '', path, input: { ...inp } };
      });
    }
    build() {
      const forms = this.cfg.kind === 'forms';
      this.app = AppUI.shell(this.root, { name: this.cfg.name, color: this.cfg.color, tabs: forms ? ['Questions', 'Responses', 'Settings'] : ['Home', 'My flows', 'Templates'], on: 0, tip: forms ? 'Add questions, then check the settings before sharing' : 'A flow starts with a trigger, then does actions',
        ribbon: '', body: `<div class="sb"><div class="sb-pal"><h5>${forms ? 'Add new' : 'Add step'}</h5>${this.S.palette.map(([k, l]) => `<button data-add="${k}">+ ${l}</button>`).join('')}</div><div class="sb-main"><label class="sb-meta">${forms ? 'Form title' : 'Flow name'}<input class="sb-name" aria-label="${forms ? 'Form title' : 'Flow name'}"></label><div class="sb-list"></div><div class="sb-extra"></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.metaIn = $('.sb-name'); this.list = $('.sb-list'); this.extra = $('.sb-extra');
      $('.sb-pal').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) this.add(b.dataset.add); });
      this.metaIn.addEventListener('input', () => { if (!this._m) { this._m = true; this.steps++; } this.meta = this.metaIn.value; this.onChange(this); });
      this.metaIn.addEventListener('blur', () => (this._m = false));
      this.list.addEventListener('focusin', e => { e.target._c = false; });
      this.list.addEventListener('input', e => { const t = e.target, id = +t.dataset.id; if (!t.dataset.k || t.tagName === 'SELECT' || t.type === 'checkbox') return; if (!t._c) { t._c = true; this.steps++; } this.set(id, t.dataset.k, t.value); this.onChange(this); });
      this.list.addEventListener('change', e => { const t = e.target, id = +t.dataset.id; if (!t.dataset.k) return; if (t.tagName === 'SELECT' || t.type === 'checkbox') { this.setStep(id, t.dataset.k, t.type === 'checkbox' ? t.checked : t.value); this.onChange(this); } });
      this.list.addEventListener('click', e => { const r = e.target.closest('[data-rm]'); if (r) this.remove(+r.dataset.rm); });
      this.extra.addEventListener('change', e => { const t = e.target, k = t.dataset.s; if (k) this.setSetting(k, t.type === 'checkbox' ? t.checked : t.value); });
      this.extra.addEventListener('click', e => { if (e.target.closest('[data-test]')) { const g = n => this.extra.querySelector('[data-in=' + n + ']').value; this.testFlow({ Amount: g('Amount'), Status: g('Status') }); } });
      this.fe = this.metaIn;
    }
    fieldHtml(it, [k, l, kind, opts]) {
      const v = it[k], a = `data-id="${it.id}" data-k="${k}" aria-label="${E(l)}"`;
      if (kind === 'check') return `<label class="chk"><input type="checkbox" ${a} ${v ? 'checked' : ''}> ${l}</label>`;
      if (kind === 'area') return `<label>${l}<textarea ${a} rows="3">${E(v)}</textarea></label>`;
      if (kind === 'select') return `<label>${l}<select ${a}>${opts.map(o => `<option ${o === v ? 'selected' : ''} value="${E(o)}">${E(o) || '(choose)'}</option>`).join('')}</select></label>`;
      return `<label>${l}<input ${a} value="${E(v)}"></label>`;
    }
    render() {
      if (!this.root) return; const forms = this.cfg.kind === 'forms';
      this.list.innerHTML = this.items.map((it, n) => `<div class="sc"><div class="sch"><b>${forms ? n + 1 + '. ' : ''}${this.S.names[it.type]}</b><button data-rm="${it.id}" aria-label="Remove">✕</button></div>${this.S.fields[it.type].map(f => this.fieldHtml(it, f)).join('')}</div>`).join('') || `<p class="muted">${forms ? 'Add your first question.' : 'Start by adding a trigger.'}</p>`;
      this.extra.innerHTML = forms ? `<div class="sx"><h5>Settings</h5><label class="chk"><input type="checkbox" data-s="orgOnly" ${this.settings.orgOnly ? 'checked' : ''}> Only people in my organization can respond</label><label class="chk"><input type="checkbox" data-s="onePerPerson" ${this.settings.onePerPerson ? 'checked' : ''}> One response per person</label><label>Close date<input type="date" data-s="closeDate" value="${E(this.settings.closeDate)}"></label></div>`
        : `<div class="sx"><h5>Test the flow</h5><label>Amount<input data-in="Amount" value="${E(this.inp.Amount)}"></label><label>Status<input data-in="Status" value="${E(this.inp.Status)}"></label><button data-test class="primary">Test</button>${this.run ? `<p class="${this.run.ok ? 'ok' : 'bad'}" role="status">${this.run.ok ? '✔ Flow ran successfully' + (this.run.path ? ' (took the ' + this.run.path.toUpperCase() + ' branch)' : '') : '✖ ' + E(this.run.error)}</p>` : ''}</div>`;
      if (!forms) this.extra.querySelectorAll('[data-in]').forEach(i => i.addEventListener('input', () => (this.inp[i.dataset.in] = i.value)));
      this.app.querySelector('.rd').textContent = forms ? `${this.items.length} question${this.items.length === 1 ? '' : 's'}` : `${this.items.length} step${this.items.length === 1 ? '' : 's'}`;
    }
  }
  class FormsSim extends StepSim { constructor(r, o) { super(r, o, { kind: 'forms', name: 'Untitled form - Microsoft Forms', color: '#077568' }); } }
  class PowerAutomateSim extends StepSim { constructor(r, o) { super(r, o, { kind: 'flow', name: 'New flow - Power Automate', color: '#0066ff' }); } }
  if (typeof module !== 'undefined') module.exports = { StepSim, FormsSim, PowerAutomateSim }; else Object.assign(window, { FormsSim, PowerAutomateSim });
})();
