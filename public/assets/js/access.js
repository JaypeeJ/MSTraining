// Access-style simulator: tables, relationships, queries. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const TYPES = ['AutoNumber', 'Short Text', 'Number', 'Date/Time', 'Yes/No'];
  class AccessSim extends Base {
    reset() { this.tables = {}; this.rels = []; this.queries = {}; this.open = null; this.last = null; }
    load(setup) { this.reset(); this.tables = JSON.parse(JSON.stringify(setup.tables || {})); this.steps = 0; this.keys = 0; if (this.root) this.app.close(); this.render(); }
    createTable(name, fields) {
      const n = name.trim(), f = fields.filter(x => x.name.trim()).map(x => ({ name: x.name.trim(), type: x.type, pk: !!x.pk }));
      if (!n || !f.length) return this.flash('Name the table and add at least one field'); if (this.tables[n]) return this.flash('That table already exists');
      this.op(() => { this.tables[n] = { fields: f, rows: [] }; this.open = n; });
    }
    relate(parent, child, enforce) {
      const [pt, pf] = parent.split('.'), [ct] = child.split('.'), f = this.tables[pt] && this.tables[pt].fields.find(x => x.name === pf);
      if (pt === ct) return this.flash('Choose fields from two different tables'); if (!f || !f.pk) return this.flash('The "one" side must be a primary key');
      this.op(() => { this.rels.push({ parent, child, enforce: !!enforce }); });
    }
    match(v, c) {
      const m = String(c).trim().match(/^(<=|>=|<>|<|>|=)?\s*(.*)$/), op = m[1] || '=', r = m[2], num = r !== '' && !isNaN(r) && v !== '' && !isNaN(v);
      const a = num ? Number(v) : String(v).toLowerCase(), b = num ? Number(r) : r.toLowerCase();
      return { '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[op];
    }
    compute(q) {
      const t = this.tables[q.table]; if (!t) return [];
      let rows = t.rows.filter(r => Object.entries(q.crit || {}).every(([k, c]) => !String(c).trim() || this.match(r[k], c)));
      if (q.sort && q.sort.field) { const d = q.sort.dir === 'desc' ? -1 : 1, f = q.sort.field; rows = [...rows].sort((a, b) => (!isNaN(a[f]) && !isNaN(b[f]) ? a[f] - b[f] : String(a[f]).localeCompare(String(b[f]))) * d); }
      return rows.map(r => q.fields.map(f => r[f]));
    }
    // join: rows from a child table matched to its parent through a relationship key (parent.field = child.field)
    joinRows(parentTable, parentField, childTable, childField) {
      const P = this.tables[parentTable], C = this.tables[childTable]; if (!P || !C) return [];
      return C.rows.flatMap(c => P.rows.filter(p => String(p[parentField]) === String(c[childField])).map(p => ({ p, c })));
    }
    // a join query: fields may come from either table, written as Table.Field; criteria apply to the joined row
    runJoin(j) {
      const need = j.fields || []; if (!this.tables[j.parent] || !this.tables[j.child] || !need.length) return this.flash('Choose both tables and at least one field');
      const pairs = this.joinRows(j.parent, j.parentField, j.child, j.childField);
      const get = (r, f) => { const [t, name] = f.split('.'); return t === j.parent ? r.p[name] : r.c[name]; };
      const rows = pairs.filter(r => Object.entries(j.crit || {}).every(([f, c]) => !String(c).trim() || this.match(get(r, f), c))).map(r => need.map(f => get(r, f)));
      this.op(() => { this.last = { q: JSON.parse(JSON.stringify({ ...j, fields: need })), rows, join: true }; this.open = null; });
    }
    // validation: rules checked before a record is saved
    addRule(table, field, rule) { const T = this.tables[table]; if (!T || !T.fields.some(f => f.name === field)) return this.flash('Choose a field in this table'); this.op(() => { T.rules = T.rules || []; T.rules.push({ field, rule }); }); }
    checkRecord(table, rec) { const T = this.tables[table]; const errs = []; (T && T.rules || []).forEach(r => { const v = rec[r.field]; if (r.rule === 'required' && (v === undefined || String(v).trim() === '')) errs.push(r.field + ' is required'); if (r.rule === 'positive' && !(Number(v) > 0)) errs.push(r.field + ' must be more than 0'); if (r.rule === 'unique' && T.rows.some(x => String(x[r.field]) === String(v))) errs.push(r.field + ' must be unique'); }); return errs; }
    addRecord(table, rec) { const errs = this.checkRecord(table, rec); if (errs.length) { this.flash(errs[0]); return errs; } this.op(() => { this.tables[table].rows.push({ ...rec }); }); return []; }
    runQuery(q) { if (!this.tables[q.table] || !q.fields.length) return this.flash('Pick a table and at least one field'); this.op(() => { this.last = { q: JSON.parse(JSON.stringify(q)), rows: this.compute(q) }; this.open = null; }); }
    saveQuery(name) { if (!this.last || !name.trim()) return this.flash('Run a query and name it first'); this.op(() => { this.queries[name.trim()] = this.last.q; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Database1 - Access', color: '#a4373a', tabs: ['File', 'Home', 'Create', 'Database Tools'], on: 2, tip: 'Tables hold data, queries ask questions of it',
        ribbon: '<div class="grp"><button data-a="td">▦ Table Design</button><button data-a="qd">⌕ Query Design</button><button data-a="join">⋈ Join Query</button><button data-a="rule">✓ Validation Rule</button><button data-a="form">▤ Form</button></div><div class="grp"><button data-a="rel">⇄ Relationships</button></div>', body: '<div class="ac"><div class="ac-nav"></div><div class="ac-main"></div></div>' });
      const $ = s => this.app.querySelector(s), dlg = $('.app-dlg'); this.nav = $('.ac-nav'); this.main = $('.ac-main');
      $('.app-ribbon').addEventListener('click', e => { const a = (e.target.closest('button') || {}).dataset; if (a) this[{ td: 'tdDlg', qd: 'qdDlg', join: 'joinDlg', rule: 'ruleDlg', form: 'formDlg' }[a.a] || 'relDlg'](); });
      this.nav.addEventListener('click', e => { const t = e.target.closest('[data-t]'), q = e.target.closest('[data-q]'); if (t) { this.open = t.dataset.t; this.render(); } if (q) { const d = this.queries[q.dataset.q]; this.last = { q: d, rows: this.compute(d) }; this.open = null; this.render(); } });
      this.main.addEventListener('click', e => { if (e.target.closest('[data-save]')) this.saveQuery(this.main.querySelector('.qn').value); });
      const g = n => { const x = dlg.querySelector('[name=' + n + ']'); return x ? x.value : ''; }, c = n => { const x = dlg.querySelector('[name=' + n + ']'); return x && x.checked; };
      dlg.addEventListener('change', e => { if (e.target.name === 'qt') dlg.querySelector('.qd-f').innerHTML = this.qdFields(e.target.value); });
      dlg.addEventListener('change', e => { if (e.target.name === 'ft') { const f = this.tables[e.target.value]; dlg.querySelector('.ac-fields').innerHTML = f ? f.fields.map(x => `<label>${x.name}<input data-fld="${x.name}"></label>`).join('') : ''; } });
      dlg.addEventListener('click', e => {
        const d = (e.target.closest('[data-do]') || {}).dataset; if (!d) return; const g = n => { const x = dlg.querySelector('[name=' + n + ']'); return x ? x.value : ''; };
        if (d.do === 'join') { const fields = g('jf').split(',').map(x => x.trim()).filter(Boolean), crit = {}; const cf = g('jcrit').trim(); if (cf) crit[cf] = g('jv'); const jp = g('jp'), jpf = g('jpf').trim(), jc = g('jc'), jcf = g('jcf').trim(); this.app.close(); this.runJoin({ parent: jp, parentField: jpf, child: jc, childField: jcf, fields, crit }); }
        if (d.do === 'rule') { const t = g('rt'), f = g('rf').trim(), r = g('rr'); this.app.close(); this.addRule(t, f, r); }
        if (d.do === 'form') { const err = dlg.querySelector('.ac-err'); const t = g('ft'), rec = {}; dlg.querySelectorAll('[data-fld]').forEach(x => { const fd = (this.tables[t] && this.tables[t].fields.find(f => f.name === x.dataset.fld)) || {}; const raw = x.value; rec[x.dataset.fld] = fd.type === 'Number' || fd.type === 'AutoNumber' ? (raw === '' ? '' : Number(raw)) : fd.type === 'Yes/No' ? !!x.checked : raw; }); const errs = this.checkRecord(t, rec); if (errs.length) { dlg.querySelector('.ac-err').textContent = errs.join('; '); return; } this.app.close(); this.addRecord(t, rec); }
      });
      dlg.addEventListener('click', e => {
        const d = (e.target.closest('[data-do]') || {}).dataset; if (!d) return;
        if (d.do === 'td') { const f = [0, 1, 2, 3, 4, 5].map(i => ({ name: g('fn' + i), type: g('ft' + i), pk: c('fp' + i) })), n = g('tn'); this.app.close(); this.createTable(n, f); }
        if (d.do === 'rel') { const p = g('rp'), ch = g('rc'), en = c('re'); this.app.close(); this.relate(p, ch, en); }
        if (d.do === 'qd') { const t = g('qt'), fields = [...dlg.querySelectorAll('[name=qf]:checked')].map(x => x.value), crit = {}; dlg.querySelectorAll('[name=qc]').forEach(x => { if (x.value.trim()) crit[x.dataset.f] = x.value.trim(); }); const sf = g('qs'), sd = g('qd') || 'asc'; this.app.close(); this.runQuery({ table: t, fields, crit, sort: sf ? { field: sf, dir: sd } : null }); }
      });
    }
    tdDlg() { this.steps++; this.app.dialog(`<h4>Table Design</h4><label>Table name<input name="tn"></label><div class="ac-fl">${[0, 1, 2, 3, 4, 5].map(i => `<div class="ac-fr"><input name="fn${i}" placeholder="Field name" aria-label="Field name ${i + 1}"><select name="ft${i}" aria-label="Data type ${i + 1}">${TYPES.map(t => `<option>${t}</option>`).join('')}</select><label class="chk"><input type="checkbox" name="fp${i}"> Primary key</label></div>`).join('')}</div><div><button class="primary" data-do="td">Save</button> <button data-close>Cancel</button></div>`); }
    relDlg() { const fl = Object.entries(this.tables).flatMap(([t, d]) => d.fields.map(f => t + '.' + f.name)), o = fl.map(x => `<option>${x}</option>`).join(''); this.steps++; this.app.dialog(`<h4>Edit Relationships</h4><label>Table/Query (the "one" side)<select name="rp">${o}</select></label><label>Related Table/Query (the "many" side)<select name="rc">${o}</select></label><label class="chk"><input type="checkbox" name="re"> Enforce Referential Integrity</label><div><button class="primary" data-do="rel">Create</button> <button data-close>Cancel</button></div>`); }
    qdFields(t) { const d = this.tables[t]; if (!d) return ''; return d.fields.map(f => `<div class="qd-r"><label class="chk"><input type="checkbox" name="qf" value="${E(f.name)}"> ${E(f.name)}</label><input name="qc" data-f="${E(f.name)}" placeholder="Criteria" aria-label="Criteria for ${E(f.name)}"></div>`).join('') + `<label>Sort by<select name="qs"><option value=""></option>${d.fields.map(f => `<option>${E(f.name)}</option>`).join('')}</select></label><label>Order<select name="qd"><option value="asc">Ascending</option><option value="desc">Descending</option></select></label>`; }
    qdDlg() { const ts = Object.keys(this.tables); this.steps++; this.app.dialog(`<h4>Query Design</h4><label>Table<select name="qt">${ts.map(t => `<option>${E(t)}</option>`).join('')}</select></label><div class="qd-f">${this.qdFields(ts[0])}</div><div><button class="primary" data-do="qd">Run</button> <button data-close>Cancel</button></div>`); }
    joinDlg() { const ts = Object.keys(this.tables), fl = ts.flatMap(t => this.tables[t].fields.map(f => t + '.' + f.name)); this.steps++; this.app.dialog(`<h4>Join Query</h4><label>Parent table (the "one" side)<select name="jp">${ts.map(t => `<option>${t}</option>`).join('')}</select></label><label>Key on parent<input name="jpf" placeholder="CustomerID"></label><label>Child table (the "many" side)<select name="jc">${ts.map(t => `<option>${t}</option>`).join('')}</select></label><label>Key on child<input name="jcf" placeholder="CustomerID"></label><label>Fields (comma separated, for example Customers.Name,Orders.Total)<input name="jf"></label><label>Criteria on one field (optional)<input name="jcrit" placeholder="Orders.Total"></label><label>Value<input name="jv" placeholder=">100"></label><div><button class="primary" data-do="join">Run join</button> <button data-close>Cancel</button></div>`); }
    ruleDlg() { const ts = Object.keys(this.tables); this.steps++; this.app.dialog(`<h4>Validation rule</h4><label>Table<select name="rt">${ts.map(t => `<option>${t}</option>`).join('')}</select></label><label>Field<input name="rf" placeholder="Total"></label><label>Rule<select name="rr"><option value="required">Required (must have a value)</option><option value="positive">Positive (more than 0)</option><option value="unique">Unique (no duplicates)</option></select></label><div><button class="primary" data-do="rule">Add rule</button> <button data-close>Cancel</button></div>`); }
    formDlg() { const ts = Object.keys(this.tables); this.steps++; this.app.dialog(`<h4>Enter a record</h4><label>Table<select name="ft">${ts.map(t => `<option>${t}</option>`).join('')}</select></label><div class="ac-fields">${ts.length ? this.tables[ts[0]].fields.map(f => `<label>${f.name}<input data-fld="${f.name}"></label>`).join('') : ''}</div><div class="ac-ferr" role="alert"></div><p class="ac-err" role="alert"></p><div><button class="primary" data-do="form">Save record</button> <button data-close>Cancel</button></div>`); }
    tbl(h, rows) { return `<table class="ds"><tr>${h.map(x => `<th>${E(x)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${E(v)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${h.length}" class="muted">No records</td></tr>`}</table>`; }
    render() {
      if (!this.root) return;
      this.nav.innerHTML = AppUI_localise('<h5>Tables</h5>' + Object.keys(this.tables).map(t => `<div class="ni ${this.open === t ? 'on' : ''}" data-t="${E(t)}">▦ ${E(t)}</div>`).join('') + '<h5>Queries</h5>' + (Object.keys(this.queries).map(q => `<div class="ni" data-q="${E(q)}">⌕ ${E(q)}</div>`).join('') || '<div class="muted">None yet</div>') + (this.rels.length ? `<h5>Relationships</h5>${this.rels.map(r => `<div class="muted">${E(r.parent)} 1—∞ ${E(r.child)}${r.enforce ? ' ✓' : ''}</div>`).join('')}` : ''));
      const t = this.tables[this.open];
      this.main.innerHTML = t ? `<h4>${E(this.open)}</h4>` + this.tbl(t.fields.map(f => (f.pk ? '🔑 ' : '') + f.name + ' (' + f.type + ')'), t.rows.map(r => t.fields.map(f => r[f.name] === undefined ? '' : r[f.name])))
        : this.last ? `<h4>Query result</h4>${this.tbl(this.last.q.fields, this.last.rows)}<div class="qs"><input class="qn" placeholder="Query name" aria-label="Query name"><button data-save>Save query</button></div>` : '<p class="muted">Use Table Design to create a table, Query Design to ask a question, or open a table on the left.</p>';
    }
  }
  if (typeof module !== 'undefined') module.exports = AccessSim; else window.AccessSim = AccessSim;
})();
