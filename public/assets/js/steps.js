// Step-builder simulator for Forms (questions) and Power Automate (trigger, actions, condition, test run). Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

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
      palette: [['trigger', 'Trigger'], ['email', 'Send an email'], ['teams', 'Post a message in Teams'], ['planner', 'Create a task in Planner'], ['approval', 'Start approval'], ['condition', 'Condition'], ['loop', 'Apply to each']],
      names: { trigger: 'Trigger', email: 'Send an email', teams: 'Post a message in Teams', planner: 'Create a task in Planner', approval: 'Start approval', condition: 'Condition', loop: 'Apply to each' },
      fields: { trigger: [['event', 'When', 'select', ['', 'When a new response is submitted', 'When an email arrives', 'Recurrence']], ], loop: [['list', 'Items (one per line)', 'area']], email: [['to', 'To', 'text'], ['subject', 'Subject', 'text']], teams: [['channel', 'Channel', 'text'], ['message', 'Message', 'text']], planner: [['plan', 'Plan', 'text'], ['title', 'Title', 'text']], approval: [['approver', 'Approver', 'text'], ['details', 'Details', 'text']], condition: [['field', 'If field', 'select', ['Amount', 'Status']], ['op', 'is', 'select', ['=', '>', '<']], ['value', 'Value', 'text'], ['yes', 'If yes', 'select', ACTS], ['no', 'If no', 'select', ACTS]] },
      defaults: { trigger: { event: '' }, loop: { list: '' }, email: { to: '', subject: '' }, teams: { channel: '', message: '' }, planner: { plan: '', title: '' }, approval: { approver: '', details: '' }, condition: { field: 'Amount', op: '=', value: '', yes: 'Do nothing', no: 'Do nothing' } },
    },
  };
  const REQ = { email: [['to', 'To']], teams: [['channel', 'Channel'], ['message', 'Message']], planner: [['title', 'Title']], approval: [['approver', 'Approver']], condition: [['value', 'Value']] };
  const optionsOf = it => String(it.options || '').split('\n').map(x => x.trim()).filter(Boolean);
  class StepSim extends Base {
    reset() { this.items = []; this.meta = ''; this.settings = { orgOnly: true, onePerPerson: false, closeDate: '' }; this.run = null; this.inp = { Amount: '', Status: '' }; this.nid = 1; }
    load(setup) { this.reset(); this.items = JSON.parse(JSON.stringify(setup.items || [])).map((i, k) => ({ id: k + 1, ...i })); this.nid = this.items.length + 1; this.responses = JSON.parse(JSON.stringify(setup.responses || [])); this.summary = setup.summary || ''; this.meta = setup.meta || ''; Object.assign(this.settings, setup.settings || {}); this.steps = 0; this.keys = 0; if (this.root) this.metaIn.value = this.meta; this.render(); }
    get S() { return SCHEMA[this.cfg.kind]; }
    get(id) { return this.items.find(i => i.id === id); }
    add(type) {
      if (type === 'trigger' && this.items.some(i => i.type === 'trigger')) return this.flash('A flow has only one trigger');
      this.op(() => { const it = { id: this.nid++, type, ...this.S.defaults[type] }; if (type === 'trigger') this.items.unshift(it); else { const last = this.items[this.items.length - 1]; if (last && last.type === 'loop' && type !== 'loop') it.loop = true; this.items.push(it); } });
    }
    set(id, k, v) { const it = this.get(id); if (it) { it[k] = v; this.run = null; } }
    setStep(id, k, v) { this.op(() => this.set(id, k, v)); }
    remove(id) { this.op(() => { this.items = this.items.filter(i => i.id !== id); }); }
    moveStep(id, dir) { const i = this.items.findIndex(x => x.id === id); const j = i + (dir === 'up' ? -1 : 1); if (i < 0 || j < 0 || j >= this.items.length) return; if (this.items[i].type === 'trigger' || this.items[j].type === 'trigger') return; this.op(() => { const [it] = this.items.splice(i, 1); this.items.splice(j, 0, it); }); }
    // branching: a follow-up question appears only when the question it depends on has the chosen answer
    branch(id, parentId, answer) { const it = this.get(id), parent = this.get(parentId); if (!it || !parent) return this.flash('Choose a question to depend on'); if (parentId === id) return this.flash('A question cannot depend on itself'); if (parent.type !== 'choice') return this.flash('Only a Choice question can control another question'); if (!optionsOf(parent).includes(answer)) return this.flash('Choose one of the answers that question offers'); this.op(() => { it.showIf = { id: parentId, answer }; }); }
    // should a question be shown, given the answers so far (answers: {questionId: answer})
    visible(it, answers) { if (!it.showIf) return true; return (answers || {})[it.showIf.id] === it.showIf.answer; }
    // quizzes: a correct answer earns points; the score is the sum over the questions the respondent saw
    setPoints(id, correct, points) { const it = this.get(id); if (!it) return this.flash('Select a question first'); const n = Number(points); if (!Number.isInteger(n) || n < 0) return this.flash('Points must be a whole number'); if (!optionsOf(it).includes(correct)) return this.flash('Choose one of the answers as correct'); this.op(() => { it.correct = correct; it.points = n; }); }
    score(answers) { return this.items.filter(i => this.visible(i, answers) && i.correct !== undefined).reduce((t, i) => t + ((answers || {})[i.id] === i.correct ? (i.points || 0) : 0), 0); }
    setSummary(text) { const t = String(text || '').trim(); if (!t) return this.flash('Write a summary first'); this.op(() => { this.summary = t; }); }
    // results: how many people chose each option of a choice question
    tally(id, responses) { const it = this.get(id); if (!it) return {}; const out = Object.fromEntries(optionsOf(it).map(o => [o, 0])); (responses || []).forEach(r => { const v = (r || {})[id]; if (v in out) out[v]++; }); return out; }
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
    // apply to each: run an action once for every item in a list (for example each spreadsheet row)
    applyEach(items, action) { if (!Array.isArray(items) || !items.length) return { ran: 0, error: 'The list is empty, so nothing runs.' }; if (!action || !String(action.to || '').trim()) return { ran: 0, error: 'The action needs a value to work on.' }; return { ran: items.length, error: '', each: items.map(x => ({ ...action, to: String(x).trim() })) }; }
    // configure run after: a step runs after the previous one only when that outcome is chosen ('succeeded', 'failed')
    runsAfter(stepOutcome, configured) { const ok = (configured || ['succeeded']).includes(stepOutcome); return ok; }
    // a flow with an error handler: when the main step fails, the handler runs and the flow still completes
    simulateWithHandler(mainFails, hasHandler) { if (!mainFails) return { completed: true, handlerRan: false }; return { completed: !!hasHandler, handlerRan: !!hasHandler }; }
    build() {
      const forms = this.cfg.kind === 'forms';
      this.app = AppUI.shell(this.root, { name: this.cfg.name, color: this.cfg.color, tabs: forms ? ['Questions', 'Responses', 'Settings'] : ['Home', 'My flows', 'Templates'], on: 0, tip: forms ? 'Add questions, then check the settings before sharing' : 'A flow starts with a trigger, then does actions',
        ribbon: '', body: `<div class="sb"><div class="sb-pal"><h5>${forms ? 'Add new' : 'Add step'}</h5>${this.S.palette.map(([k, l]) => `<button data-add="${k}">+ ${l}</button>`).join('')}</div><div class="sb-main"><label class="sb-meta">${forms ? 'Form title' : 'Flow name'}<input class="sb-name" aria-label="${forms ? 'Form title' : 'Flow name'}"></label><div class="sb-list"></div><div class="sb-extra"></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.metaIn = $('.sb-name'); this.list = $('.sb-list'); this.extra = $('.sb-extra');
      $('.sb-pal').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) this.add(b.dataset.add); });
      this.list.addEventListener('click', e => { const u = e.target.closest('[data-up]'), d = e.target.closest('[data-down]'); if (u) this.moveStep(+u.dataset.up, 'up'); if (d) this.moveStep(+d.dataset.down, 'down'); });
      this.metaIn.addEventListener('input', () => { if (!this._m) { this._m = true; this.steps++; } this.meta = this.metaIn.value; this.onChange(this); });
      this.metaIn.addEventListener('blur', () => (this._m = false));
      this.list.addEventListener('focusin', e => { e.target._c = false; });
      this.list.addEventListener('input', e => { const t = e.target, id = +t.dataset.id; if (!t.dataset.k || t.tagName === 'SELECT' || t.type === 'checkbox') return; if (!t._c) { t._c = true; this.steps++; } this.set(id, t.dataset.k, t.value); this.onChange(this); });
      this.list.addEventListener('change', e => { const t = e.target, id = +t.dataset.id; if (!t.dataset.k) return; if (t.tagName === 'SELECT' || t.type === 'checkbox') { this.setStep(id, t.dataset.k, t.type === 'checkbox' ? t.checked : t.value); this.onChange(this); } });
      this.list.addEventListener('click', e => { const r = e.target.closest('[data-rm]'); if (r) this.remove(+r.dataset.rm); });
      this.list.addEventListener('change', e => { const t = e.target; if (t.dataset.onfail) { const id = +t.dataset.onfail; this.op(() => { const it = this.get(id); it.onFail = t.checked ? [{ type: 'email', to: '', subject: 'Step failed' }] : []; }); } if (t.dataset.errto) { const id = +t.dataset.errto; this.op(() => { const it = this.get(id); if (it.onFail && it.onFail[0]) it.onFail[0].to = t.value; }); } });
      this.list.addEventListener('change', e => { const t = e.target; if (t.dataset.branch) { const v = t.value; const id = +t.dataset.branch; this.op(() => { const it = this.get(id); if (!v) delete it.showIf; else { const [pid, ans] = v.split('|'); it.showIf = { id: +pid, answer: ans }; } }); } if (t.dataset.quiz) { const id = +t.dataset.quiz; const it = this.get(id); const correct = t.value; if (!correct) this.op(() => { delete it.correct; delete it.points; }); else this.setPoints(id, correct, it.points !== undefined ? it.points : 1); } if (t.dataset.qpts) { const id = +t.dataset.qpts; const it = this.get(id); if (it.correct !== undefined) this.setPoints(id, it.correct, t.value); } });
      this.extra.addEventListener('click', e => { if (e.target.closest('[data-savesum]')) { const v = this.extra.querySelector('[data-summary]').value; this.setSummary(v); } });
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
    branchHtml(it) {
      const parents = this.items.filter(p => p.type === 'choice' && p.id !== it.id && (p.options || '').trim());
      if (!parents.length) return '';
      const cur = it.showIf ? it.showIf.id + '|' + it.showIf.answer : '';
      const opts = parents.flatMap(p => optionsOf(p).map(a => `<option value="${p.id}|${E(a)}" ${cur === p.id + '|' + a ? 'selected' : ''}>${E(p.text || 'Question ' + p.id)}: ${E(a)}</option>`)).join('');
      return `<label class="branch">Show only when<select data-branch="${it.id}"><option value="">Always show</option>${opts}</select></label>`;
    }
    quizHtml(it) {
      const opts = optionsOf(it);
      return `<div class="quiz-f"><b>Quiz</b><label>Correct answer<select data-quiz="${it.id}"><option value="">Not a quiz question</option>${opts.map(o => `<option ${it.correct === o ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></label><label>Points<input type="number" min="0" step="1" data-qpts="${it.id}" value="${it.points !== undefined ? it.points : ''}" aria-label="Points for ${E(it.text || 'this question')}"></label></div>`;
    }
    resultsHtml() {
      const choice = this.items.find(i => i.type === 'choice');
      const rows = choice ? Object.entries(this.tally(choice.id, this.responses)).map(([o, n]) => `<div class="tr"><span>${E(o)}</span><b>${n}</b></div>`).join('') : '<p class="muted">Add a Choice question to see results.</p>';
      return `<div class="sx results"><h5>Responses (${(this.responses || []).length})</h5>${choice ? `<p class="muted">${E(choice.text || '')}</p>` : ''}${rows}<label>Summary<input data-summary value="${E(this.summary || '')}" aria-label="Summary of the results"></label><button data-savesum type="button">Save summary</button></div>`;
    }
    failHtml(it) {
      if (it.type === 'trigger' || it.type === 'loop') return '';
      const hasErr = Array.isArray(it.onFail) && it.onFail.length;
      return `<div class="runafter"><label class="chk"><input type="checkbox" data-onfail="${it.id}" ${hasErr ? 'checked' : ''}> Configure run after: when this step has failed, notify</label>${hasErr ? `<label>Notify<input data-errto="${it.id}" value="${E(it.onFail[0].to || '')}" aria-label="Who to notify when this step fails"></label>` : ''}</div>`;
    }
    render() {
      if (!this.root) return; const forms = this.cfg.kind === 'forms';
      this.list.innerHTML = AppUI_localise(this.items.map((it, n) => `<div class="sc"><div class="sch"><b>${forms ? n + 1 + '. ' : ''}${this.S.names[it.type]}</b><button data-rm="${it.id}" aria-label="Remove">✕</button></div>${this.S.fields[it.type].map(f => this.fieldHtml(it, f)).join('')}${forms ? this.branchHtml(it) : ''}${forms && it.type === 'choice' ? this.quizHtml(it) : ''}${!forms ? this.failHtml(it) : ''}${!forms && it.type !== 'trigger' ? `<div class="mvs"><button data-up="${it.id}" aria-label="Move up">↑ Move up</button><button data-down="${it.id}" aria-label="Move down">↓ Move down</button></div>` : ''}</div>`).join('') || `<p class="muted">${forms ? 'Add your first question.' : 'Start by adding a trigger.'}</p>`);
      this.extra.innerHTML = forms ? `${this.resultsHtml()}<div class="sx"><h5>Settings</h5><label class="chk"><input type="checkbox" data-s="orgOnly" ${this.settings.orgOnly ? 'checked' : ''}> Only people in my organization can respond</label><label class="chk"><input type="checkbox" data-s="onePerPerson" ${this.settings.onePerPerson ? 'checked' : ''}> One response per person</label><label>Close date<input type="date" data-s="closeDate" value="${E(this.settings.closeDate)}"></label></div>`
        : `<div class="sx"><h5>Test the flow</h5><label>Amount<input data-in="Amount" value="${E(this.inp.Amount)}"></label><label>Status<input data-in="Status" value="${E(this.inp.Status)}"></label><button data-test class="primary">Test</button>${this.run ? `<p class="${this.run.ok ? 'ok' : 'bad'}" role="status">${this.run.ok ? '✔ Flow ran successfully' + (this.run.path ? ' (took the ' + this.run.path.toUpperCase() + ' branch)' : '') : '✖ ' + E(this.run.error)}</p>` : ''}</div>`;
      if (!forms) this.extra.querySelectorAll('[data-in]').forEach(i => i.addEventListener('input', () => (this.inp[i.dataset.in] = i.value)));
      this.app.querySelector('.rd').textContent = forms ? `${this.items.length} question${this.items.length === 1 ? '' : 's'}` : `${this.items.length} step${this.items.length === 1 ? '' : 's'}`;
    }
  }
  class FormsSim extends StepSim { constructor(r, o) { super(r, o, { kind: 'forms', name: 'Untitled form - Microsoft Forms', color: '#077568' }); } }
  class PowerAutomateSim extends StepSim { constructor(r, o) { super(r, o, { kind: 'flow', name: 'New flow - Power Automate', color: '#0066ff' }); } }
  if (typeof module !== 'undefined') module.exports = { StepSim, FormsSim, PowerAutomateSim }; else Object.assign(window, { FormsSim, PowerAutomateSim });
})();
