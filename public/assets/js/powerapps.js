// Power Apps-style simulator: controls, properties as formulas (a small Power Fx), and Play mode. Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const RE = /"(?:[^"]|"")*"|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?|\d+(?:\.\d+)?|&|\+|\(|\)|,|;|\S/g, ICON = { Label: 'A', TextInput: '▭', Button: '▢' };
  class PowerAppsSim extends Base {
    reset() { this.controls = []; this.sel = null; this.play = false; this.vars = {}; this.inputs = {}; this.notice = ''; this.prop = 'Text'; this.nid = 0; this.counts = {}; }
    load(setup) { this.reset(); this.tables = JSON.parse(JSON.stringify(setup.tables || {})); this.collections = {}; (setup.controls || []).forEach(c => this.mk(c.type, c.props || {})); this.steps = 0; this.keys = 0; this.render(); }
    mk(type, props = {}) { const n = (this.counts[type] = (this.counts[type] || 0) + 1), c = { id: ++this.nid, type, name: type + n, props: type === 'Gallery' ? { Items: '', ...props } : { Text: type === 'TextInput' ? '""' : '"' + (type === 'Button' ? 'Button' : 'Label') + '"', OnSelect: '', ...props } }; this.controls.push(c); return c; }
    by(name) { return this.controls.find(c => c.name === name); }
    addControl(type) { this.op(() => { this.sel = this.mk(type).id; this.prop = 'Text'; }); }
    setProp(id, prop, val) { const c = this.controls.find(x => x.id === id); if (c && c.props[prop] !== val) this.op(() => { c.props[prop] = val; }); }
    // evaluate a formula string; throws on error
    run(src, ctx, depth = 0) {
      const tok = src.match(RE) || []; let i = 0; const err = m => { throw new Error(m); };
      const num = v => { const n = Number(v); if (v === '' || isNaN(n)) err('Invalid number'); return n; };
      const prim = () => {
        const t = tok[i++]; if (t === undefined) err('Unexpected end');
        if (t[0] === '"') return t.slice(1, -1).replace(/""/g, '"');
        if (/^\d/.test(t)) return parseFloat(t);
        if (t === '(') { const v = cat(); if (tok[i++] !== ')') err('Missing )'); return v; }
        if (t === 'Set' && tok[i] === '(') { i++; const n = tok[i++]; if (tok[i++] !== ',') err('Missing ,'); const v = cat(); if (tok[i++] !== ')') err('Missing )'); ctx.vars[n] = v; return ''; }
        if (/^[A-Za-z_]/.test(t)) {
          if (tok[i] === '(') { i++; const a = []; const named = t === 'Collect' || t === 'Patch'; if (tok[i] !== ')') { a.push(named && /^[A-Za-z_]\w*$/.test(tok[i]) && tok[i + 1] === ',' ? (i++, tok[i - 1]) : cat()); while (tok[i] === ',') { i++; a.push(cat()); } } if (tok[i++] !== ')') err('Missing )'); return call(t, a); }
          if (t.includes('.')) { const [n, p] = t.split('.'), c = this.by(n); if (!c) err(`"${n}" isn't recognized`); if (p !== 'Text') err(`${p} is not supported here`); if (depth > 6) err('Circular reference'); if (c.type === 'TextInput' && n in ctx.inputs) return ctx.inputs[n]; return this.run(c.props.Text, ctx, depth + 1); }
          if (t in ctx.vars) return ctx.vars[t]; err(`"${t}" isn't recognized`);
        }
        return err('Unexpected ' + t);
      };
      const call = (f, a) => { if (f === 'Notify') { ctx.notices.push(String(a[0])); return ''; }
        if (f === 'Collect') { const name = String(a[0]); const id = a[1]; if (id === undefined || id === '') return err('Collect needs a record id from a table'); ctx.collect = ctx.collect || []; ctx.collect.push({ name, id: String(id) }); return ''; }
        if (f === 'Patch') { const table = String(a[0]); const id = a[1]; const field = a[2]; if (id === undefined || id === '') return err('Patch needs a record id'); if (field === undefined) return err('Patch needs the value to set'); ctx.patch = ctx.patch || []; ctx.patch.push({ table, id: String(id), changes: { done: String(field) } }); return ''; } if (f === 'Upper') return String(a[0]).toUpperCase(); if (f === 'Lower') return String(a[0]).toLowerCase(); if (f === 'Len') return String(a[0]).length; return err(`"${f}" isn't a supported function`); };
      const add = () => { let v = prim(); while (tok[i] === '+') { i++; v = num(v) + num(prim()); } return v; };
      const cat = () => { let v = add(); while (tok[i] === '&') { i++; v = String(v) + String(add()); } return v; };
      let v = cat(); while (tok[i] === ';') { i++; if (i < tok.length) v = cat(); } if (i < tok.length) err('Unexpected ' + tok[i]); return v;
    }
    // data: a named table of records the app can read, filter and change
    setTable(name, rows) { this.op(() => { this.tables = this.tables || {}; this.tables[name] = JSON.parse(JSON.stringify(rows || [])); }); }
    // Filter(table, field, value): the rows whose field equals the value (exact text match)
    filterRows(table, field, value) { const rows = (this.tables || {})[table]; if (!rows) return null; return rows.filter(r => String(r[field]) === String(value)); }
    // Collect(name, record): add a record to a named collection the app keeps while it runs
    collect(name, record) { const n = String(name || '').trim(); if (!n) return this.flash('Name the collection'); this.op(() => { this.collections = this.collections || {}; this.collections[n] = this.collections[n] || []; this.collections[n].push({ ...record }); }); }
    // Patch(table, id, changes): update the fields of one record in a table
    patch(table, idField, id, changes) { const rows = (this.tables || {})[table]; const r = rows && rows.find(x => String(x[idField]) === String(id)); if (!r) return this.flash('No record with that id'); this.op(() => { Object.assign(r, changes); }); }
    evalProp(name, prop, inputs = {}) { const c = this.by(name); if (!c) return '#NoControl'; try { return String(this.run(c.props[prop], { inputs, vars: { ...this.vars }, notices: [] })); } catch { return '#Error'; } }
    simulatePress(name, inputs = {}) { const c = this.by(name); if (!c || !c.props.OnSelect.trim()) return ''; const ctx = { inputs, vars: { ...this.vars }, notices: [] }; try { this.run(c.props.OnSelect, ctx); return ctx.notices.join('|'); } catch { return '#Error'; } }
    galleryRows(id) { const c = this.controls.find(x => x.id === id); if (!c || c.type !== 'Gallery') return []; const f = String(c.props.Items || '').match(/^Filter\(\s*(\w+)\s*,\s*(\w+)\s*,\s*"([^"]*)"\s*\)$/); if (f) return this.filterRows(f[1], f[2], f[3]) || []; const t = String(c.props.Items || '').trim(); return t && this.tables && this.tables[t] ? this.tables[t] : []; }
    press(id) { const c = this.controls.find(x => x.id === id); if (!c || !c.props.OnSelect.trim()) return; this.op(() => { const ctx = { inputs: this.inputs, vars: this.vars, notices: [] }; try { this.run(c.props.OnSelect, ctx); this.notice = ctx.notices.join(' '); (ctx.collect || []).forEach(x => { const row = Object.values(this.tables || {}).flat().find(y => String(y.id) === String(x.id)); if (!row) return; this.collections = this.collections || {}; this.collections[x.name] = this.collections[x.name] || []; this.collections[x.name].push({ ...row }); }); (ctx.patch || []).forEach(x => { const rows = (this.tables || {})[x.table]; const r = rows && rows.find(y => String(y.id) === String(x.id)); if (r) Object.assign(r, x.changes); }); } catch (e) { this.notice = '⚠ ' + e.message; } }); }
    typeInto(name, v) { this.inputs[name] = v; if (this.root) this.refresh(); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'App1 - Power Apps Studio', color: '#742774', tabs: ['File', 'Home', 'Insert', 'View'], on: 2, tip: 'Select a control, pick a property, and type a formula. Text must be in quotes.',
        ribbon: '<div class="grp"><button data-ins="Label">A Label</button><button data-ins="TextInput">▭ Text input</button><button data-ins="Button">▢ Button</button><button data-ins="Gallery">▤ Gallery</button></div><div class="grp"><button data-play>▶ Play</button></div>', body: '<div class="pa"><div class="pa-tree"></div><div class="pa-mid"><div class="pa-fx"><select data-prop aria-label="Property"><option>Text</option><option>OnSelect</option><option>Items</option></select><span>=</span><input data-fx aria-label="Formula" spellcheck="false"></div><div class="pa-screen"><div class="pa-note" hidden></div><div class="pa-ctl"></div></div></div></div>' });
      const $ = s => this.app.querySelector(s); this.tree = $('.pa-tree'); this.scr = $('.pa-ctl'); this.fx = $('[data-fx]'); this.ps = $('[data-prop]'); this.nt = $('.pa-note');
      $('.app-ribbon').addEventListener('click', e => { const i = e.target.closest('[data-ins]'); if (i) this.addControl(i.dataset.ins); if (e.target.closest('[data-play]')) { this.play = !this.play; this.notice = ''; this.render(); } });
      this.tree.addEventListener('click', e => { const t = e.target.closest('[data-id]'); if (t) { this.sel = +t.dataset.id; this.render(); } });
      this.scr.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (!c) return; const id = +c.dataset.c; if (this.play) this.press(id); else { this.sel = id; this.render(); } });
      this.scr.addEventListener('input', e => { if (e.target.dataset.in) this.typeInto(e.target.dataset.in, e.target.value); });
      this.ps.addEventListener('change', () => { this.prop = this.ps.value; this.render(); });
      this.fx.addEventListener('keydown', e => { if (e.key === 'Enter' && this.sel) { e.preventDefault(); this.setProp(this.sel, this.prop, this.fx.value); } });
      this.fe = this.fx;
    }
    shown(c) { return this.evalProp(c.name, 'Text', this.play ? this.inputs : {}); }
    refresh() { this.scr.querySelectorAll('[data-t]').forEach(el => { const c = this.controls.find(x => x.id === +el.dataset.t); if (c) { const s = this.shown(c); el.textContent = s === '#Error' ? '⚠ error' : s; } }); }
    render() {
      if (!this.root) return;
      this.tree.innerHTML = AppUI_localise('<h5>Tree view</h5><div class="muted">Screen1</div>' + this.controls.map(c => `<div class="ti ${c.id === this.sel ? 'on' : ''}" data-id="${c.id}">${ICON[c.type]} ${c.name}</div>`).join(''));
      this.scr.innerHTML = this.controls.map(c => {
        const s = this.shown(c), txt = s === '#Error' ? '⚠ error' : E(s);
        if (c.type === 'TextInput') return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}">${this.play ? `<input data-in="${c.name}" value="${E(c.name in this.inputs ? this.inputs[c.name] : s === '#Error' ? '' : s)}" aria-label="${c.name}">` : `<input value="${s === '#Error' ? '' : E(s)}" disabled aria-label="${c.name}">`}</div>`;
        if (c.type === 'Gallery') { const rows = this.galleryRows(c.id); const first = rows[0] ? Object.keys(rows[0]).filter(k => k !== 'id')[0] : null; return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}"><div class="pa-gal" aria-label="${E(c.name)} rows">${rows.length ? rows.map(r => `<div>${E(first ? r[first] : '')} <small>(${Object.entries(r).filter(([k]) => k !== 'id').map(([k, v]) => `${E(k)}: ${E(v)}`).join(', ')})</small></div>`).join('') : '<div class="muted">No rows</div>'}</div></div>`; }
        if (c.type === 'Button') return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}"><button class="pb" data-t="${c.id}">${txt}</button></div>`;
        return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}"><span data-t="${c.id}">${txt}</span></div>`;
      }).join('') || '<p class="muted">Insert a control to begin.</p>';
      this.scr.insertAdjacentHTML('beforeend', `<div class="pa-data" aria-label="Data">${Object.entries(this.tables || {}).map(([n, rows]) => `<b>${E(n)}</b><table><tr>${Object.keys(rows[0] || {}).map(k => `<th>${E(k)}</th>`).join('')}</tr>${rows.map(r => `<tr>${Object.values(r).map(v => `<td>${E(v)}</td>`).join('')}</tr>`).join('')}</table>`).join('')}${Object.entries(this.collections || {}).map(([n, rows]) => `<div><b>Collection ${E(n)}:</b> ${rows.map(r => E(r.title || r.id)).join(', ') || 'empty'}</div>`).join('')}</div>`);
      const c = this.controls.find(x => x.id === this.sel);
      const allowed = c ? Object.keys(c.props).filter(k => ['Text', 'OnSelect', 'Items'].includes(k)) : ['Text', 'OnSelect'];
      this.ps.innerHTML = AppUI_localise(['Text', 'OnSelect', 'Items'].filter(k => allowed.includes(k)).map(k => `<option>${k}</option>`).join(''));
      if (!allowed.includes(this.prop)) this.prop = allowed[0] || 'Text';
      this.ps.value = this.prop; this.fx.value = c ? c.props[this.prop] : ''; this.fx.disabled = this.play || !c; this.ps.disabled = this.play;
      this.nt.hidden = !this.notice; this.nt.textContent = this.notice;
      this.app.querySelector('[data-play]').classList.toggle('on', this.play); this.app.querySelector('.rd').textContent = this.play ? 'Playing the app' : c ? `${c.name} selected` : 'Ready';
    }
  }
  if (typeof module !== 'undefined') module.exports = PowerAppsSim; else window.PowerAppsSim = PowerAppsSim;
})();
