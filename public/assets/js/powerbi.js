// Power BI-style simulator: a Sales dataset, visuals (bar, card, slicer), cross-filtering and DAX-style measures. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const RAW = [['North', 'Pens', 120, 10], ['North', 'Books', 80, 4], ['North', 'Pens', 300, 25], ['South', 'Pens', 200, 16], ['South', 'Books', 90, 6], ['South', 'Pens', 110, 9], ['East', 'Pens', 150, 12], ['East', 'Books', 60, 5], ['West', 'Pens', 70, 6], ['West', 'Books', 130, 9], ['East', 'Pens', 40, 3], ['North', 'Books', 50, 2]];
  const DATA = RAW.map(r => ({ Region: r[0], Product: r[1], Amount: r[2], Units: r[3] })), TEXT = ['Region', 'Product'], NUM = ['Amount', 'Units'];
  class PowerBISim extends Base {
    reset() { this.rows = DATA; this.visuals = []; this.measures = {}; this.sel = null; this.slices = {}; this.nid = 1; }
    load(setup) { this.reset(); this.visuals = (setup.visuals || []).map((v, i) => ({ id: i + 1, type: 'bar', field: '', value: '', agg: 'sum', measure: '', ...v })); this.nid = this.visuals.length + 1; this.measures = JSON.parse(JSON.stringify(setup.measures || {})); this.steps = 0; this.keys = 0; if (this.root) this.app.close(); this.render(); }
    vis(id) { return this.visuals.find(v => v.id === id); }
    addVisual(type) { this.op(() => { const v = { id: this.nid++, type, field: '', value: '', agg: 'sum', measure: '' }; this.visuals.push(v); this.sel = v.id; }); }
    setCfg(id, k, val) { this.op(() => { this.vis(id)[k] = val; }); }
    toggleSlice(id, val) { this.op(() => { const a = (this.slices[id] = this.slices[id] || []), i = a.indexOf(val); if (i < 0) a.push(val); else a.splice(i, 1); }); }
    addMeasure(name, formula) {
      const n = name.trim(), m = String(formula).match(/^\s*(SUM|AVERAGE|COUNTROWS)\s*\(\s*Sales(?:\[(\w+)\])?\s*\)\s*$/i);
      if (!n) { this.flash('Name the measure'); return false; } if (!m) { this.flash('Use SUM(Sales[Column]), AVERAGE(Sales[Column]) or COUNTROWS(Sales)'); return false; }
      const fn = m[1].toLowerCase(), col = m[2] || ''; if (fn !== 'countrows' && !NUM.includes(col)) { this.flash('Choose Sales[Amount] or Sales[Units]'); return false; }
      this.op(() => { this.measures[n] = { formula: String(formula).trim(), fn, col }; }); return true;
    }
    filtered(skip) { const pf = this.pageFilter && this.pageFilter.value ? this.pageFilter : null; return this.rows.filter(r => (!pf || String(r[pf.field]) === String(pf.value)) && this.visuals.every(v => v.type !== 'slicer' || v.id === skip || !v.field || !(this.slices[v.id] || []).length || this.slices[v.id].includes(String(r[v.field])))); }
    // page filter: one value that applies to every visual on the page (unlike a slicer, it is not shown on the page)
    setPageFilter(field, value) { this.op(() => { if (!field) { this.pageFilter = null; return; } this.pageFilter = { field, value: value ? String(value) : '' }; }); }
    // table visual: one row per group, with its total; the basis for reading exact numbers
    tableData(id) { const v = this.vis(id); if (!v || !v.field || !v.value) return []; const g = {}; this.filtered(id).forEach(r => { g[r[v.field]] = (g[r[v.field]] || 0) + r[v.value]; }); const rows = Object.keys(g).sort().map(k => [k, g[k]]); return rows.concat([['Total', rows.reduce((t, r) => t + r[1], 0)]]); }
    // conditional colour: a value is 'above' or 'below' a target, or 'on track' when it reaches it
    recordStatus(key, value, target) { this.op(() => { this.statuses = this.statuses || {}; this.statuses[key] = this.status(value, target); }); }
    status(value, target) { if (value === '' || value === null || target === '' || target === null) return 'unknown'; const v = Number(value), t = Number(target); if (!isFinite(v) || !isFinite(t)) return 'unknown'; return v >= t ? 'on track' : 'below'; }
    agg(rows, col, fn) { const n = rows.map(r => r[col]), s = n.reduce((a, b) => a + b, 0); return fn === 'count' ? n.length : fn === 'average' ? (n.length ? s / n.length : 0) : s; }
    barData(id) { const v = this.vis(id); if (!v.field || !v.value) return []; const g = {}; this.filtered(id).forEach(r => (g[r[v.field]] = g[r[v.field]] || []).push(r)); return Object.keys(g).sort().map(k => [k, +this.agg(g[k], v.value, v.agg).toPrecision(10)]); }
    cardValue(id) {
      const v = this.vis(id), rows = this.filtered(id), m = v.measure && this.measures[v.measure];
      if (m) return +(m.fn === 'countrows' ? rows.length : this.agg(rows, m.col, m.fn === 'sum' ? 'sum' : 'average')).toPrecision(10);
      return v.value ? +this.agg(rows, v.value, v.agg).toPrecision(10) : null;
    }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Sales report - Power BI Desktop', color: '#d19a00', tabs: ['File', 'Home', 'Insert', 'Modeling', 'View'], on: 1, tip: 'Pick a visual, then choose its fields. Slicers filter the other visuals.', ribbon: '<div class="grp"><button data-a="meas">ƒx New measure</button></div>', body: '<div class="bi"><div class="bi-c"></div><div class="bi-p"></div></div>' });
      const $ = s => this.app.querySelector(s), dlg = $('.app-dlg'); this.cv = $('.bi-c'); this.pn = $('.bi-p');
      $('.app-ribbon').addEventListener('click', e => { if (e.target.closest('[data-a=meas]')) { this.steps++; this.app.dialog('<h4>New measure</h4><label>Name<input name="mn"></label><label>Formula (DAX)<input name="mf" placeholder="SUM(Sales[Units])"></label><div><button class="primary" data-do="meas">Save</button> <button data-close>Cancel</button></div>'); } });
      dlg.addEventListener('click', e => { if (e.target.closest('[data-do=meas]')) { const n = dlg.querySelector('[name=mn]').value, f = dlg.querySelector('[name=mf]').value; if (this.addMeasure(n, f)) this.app.close(); } });
      this.cv.addEventListener('click', e => { const sv = e.target.closest('[data-sv]'), c = e.target.closest('[data-v]'); if (sv) return this.toggleSlice(+sv.dataset.sv, sv.dataset.val); if (c) { this.sel = +c.dataset.v; this.render(); } });
      this.pn.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) this.addVisual(b.dataset.add); });
      this.pn.addEventListener('change', e => { const k = e.target.dataset.pf; if (k) { const f = this.pn.querySelector('[data-pf=field]').value; const v = k === 'value' ? this.pn.querySelector('[data-pf=value]').value : ''; this.setPageFilter(f, v); this.render(); } });
      this.pn.addEventListener('click', e => { if (e.target.closest('[data-st]') && e.target.closest('[data-st]').dataset.st === 'save') { const k = this.pn.querySelector('[data-st=key]').value.trim(), tg = this.pn.querySelector('[data-st=target]').value; const typed = this.pn.querySelector('[data-st=value]').value.trim(); if (!k) return; if (typed !== '') this.recordStatus(k, Number(typed), tg); else if (this.sel && this.cardValue(this.sel) !== null) this.recordStatus(k, this.cardValue(this.sel), tg); else this.recordStatus(k, '', tg); } });
      this.pn.addEventListener('change', e => { const k = e.target.dataset.cfg; if (k && this.sel) this.setCfg(this.sel, k, e.target.value); });
    }
    sel2(k, label, list, cur, empty = '') { return `<label>${label}<select data-cfg="${k}"><option value="">${empty}</option>${list.map(o => `<option ${o === cur ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></label>`; }
    render() {
      if (!this.root) return;
      this.cv.innerHTML = this.visuals.map(v => {
        let body;
        if (v.type === 'bar') { const d = this.barData(v.id), mx = Math.max(1, ...d.map(x => x[1])); body = d.length ? d.map(([k, n]) => `<div class="bb"><span>${E(k)}</span><i style="width:${n / mx * 100}%"></i><b>${n}</b></div>`).join('') : '<p class="muted">Choose an Axis and Values</p>'; }
        else if (v.type === 'card') { const n = this.cardValue(v.id); body = n === null ? '<p class="muted">Choose a value or measure</p>' : `<div class="big">${n}</div><div class="muted">${E(v.measure || (v.value ? v.agg + ' of ' + v.value : ''))}</div>`; }
        else if (v.type === 'table') { const rows = this.tableData(v.id); body = rows.length ? `<table class="bi-t"><tr><th>${E(v.field)}</th><th>${E(v.value)}</th></tr>${rows.map(r => `<tr class="${r[0] === 'Total' ? 'tot' : ''}"><td>${E(r[0])}</td><td>${r[1]}</td></tr>`).join('')}</table>` : '<p class="muted">Choose Group by and Values</p>'; }
        else body = v.field ? [...new Set(this.rows.map(r => String(r[v.field])))].sort().map(x => `<button class="sl ${(this.slices[v.id] || []).includes(x) ? 'on' : ''}" data-sv="${v.id}" data-val="${E(x)}">${E(x)}</button>`).join('') : '<p class="muted">Choose a Field</p>';
        return `<div class="bv ${this.sel === v.id ? 'on' : ''}" data-v="${v.id}"><h5>${v.type === 'bar' ? 'Bar chart' : v.type === 'card' ? 'Card' : v.type === 'table' ? 'Table' : 'Slicer'}</h5>${body}</div>`;
      }).join('') || '<p class="muted">Pick a visualization on the right to add it to the report.</p>';
      const v = this.vis(this.sel);
      this.pn.innerHTML = AppUI_localise(`<h5>Visualizations</h5><div class="bi-b"><button data-add="bar">▥ Bar chart</button><button data-add="card">▭ Card</button><button data-add="slicer">☰ Slicer</button><button data-add="table">▦ Table</button></div>` + (v ? `<h5>${v.type === 'bar' ? 'Bar chart' : v.type === 'card' ? 'Card' : 'Slicer'} settings</h5>` + (v.type === 'bar' ? this.sel2('field', 'Axis', TEXT, v.field) + this.sel2('value', 'Values', NUM, v.value) + this.sel2('agg', 'Aggregation', ['sum', 'count', 'average'], v.agg) : v.type === 'card' ? this.sel2('value', 'Values', NUM, v.value) + this.sel2('agg', 'Aggregation', ['sum', 'count', 'average'], v.agg) + this.sel2('measure', 'Or a measure', Object.keys(this.measures), v.measure) : v.type === 'table' ? this.sel2('field', 'Group by', TEXT, v.field) + this.sel2('value', 'Values', NUM, v.value) : this.sel2('field', 'Field', TEXT, v.field)) : '') + `<h5>Page filter</h5><label>Field<select data-pf="field"><option value="">None</option>${TEXT.map(t => `<option ${this.pageFilter && this.pageFilter.field === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Value<select data-pf="value"><option value="">Any</option>${[...new Set(this.rows.map(r => String(this.pageFilter && this.pageFilter.field ? r[this.pageFilter.field] : '')))].filter(Boolean).sort().map(x => `<option ${this.pageFilter && this.pageFilter.value === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`+ `<h5>Status</h5><label>Key<input data-st="key" placeholder="e.g. north" aria-label="Status key"></label><label>Value (optional, else the selected card)<input data-st="value" type="number" aria-label="Value to check"></label><label>Target<input data-st="target" type="number" aria-label="Target"></label><button data-st="save" type="button">Record status</button>${Object.entries(this.statuses || {}).map(([k, v]) => `<div class="stv">${E(k)}: <b>${E(v)}</b></div>`).join('')}`
        + `<h5>Fields (Sales)</h5><div class="muted">${[...TEXT, ...NUM].join(' · ')}${Object.keys(this.measures).map(m => ' · ƒx ' + E(m)).join('')}</div>`);
      this.app.querySelector('.rd').textContent = `${this.visuals.length} visual${this.visuals.length === 1 ? '' : 's'}`;
    }
  }
  PowerBISim.DATA = DATA;
  if (typeof module !== 'undefined') module.exports = PowerBISim; else window.PowerBISim = PowerBISim;
})();
