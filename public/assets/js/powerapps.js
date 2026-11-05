// Power Apps-style simulator: controls, properties as formulas (a small Power Fx), and Play mode. Model works without a browser.
(function () {
  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const RE = /"(?:[^"]|"")*"|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?|\d+(?:\.\d+)?|&|\+|\(|\)|,|;|\S/g, ICON = { Label: 'A', TextInput: '▭', Button: '▢' };
  class PowerAppsSim extends Base {
    reset() { this.controls = []; this.sel = null; this.play = false; this.vars = {}; this.inputs = {}; this.notice = ''; this.prop = 'Text'; this.nid = 0; this.counts = {}; }
    load(setup) { this.reset(); (setup.controls || []).forEach(c => this.mk(c.type, c.props || {})); this.steps = 0; this.keys = 0; this.render(); }
    mk(type, props = {}) { const n = (this.counts[type] = (this.counts[type] || 0) + 1), c = { id: ++this.nid, type, name: type + n, props: { Text: type === 'TextInput' ? '""' : '"' + (type === 'Button' ? 'Button' : 'Label') + '"', OnSelect: '', ...props } }; this.controls.push(c); return c; }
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
          if (tok[i] === '(') { i++; const a = []; if (tok[i] !== ')') { a.push(cat()); while (tok[i] === ',') { i++; a.push(cat()); } } if (tok[i++] !== ')') err('Missing )'); return call(t, a); }
          if (t.includes('.')) { const [n, p] = t.split('.'), c = this.by(n); if (!c) err(`"${n}" isn't recognized`); if (p !== 'Text') err(`${p} is not supported here`); if (depth > 6) err('Circular reference'); if (c.type === 'TextInput' && n in ctx.inputs) return ctx.inputs[n]; return this.run(c.props.Text, ctx, depth + 1); }
          if (t in ctx.vars) return ctx.vars[t]; err(`"${t}" isn't recognized`);
        }
        return err('Unexpected ' + t);
      };
      const call = (f, a) => { if (f === 'Notify') { ctx.notices.push(String(a[0])); return ''; } if (f === 'Upper') return String(a[0]).toUpperCase(); if (f === 'Lower') return String(a[0]).toLowerCase(); if (f === 'Len') return String(a[0]).length; return err(`"${f}" isn't a supported function`); };
      const add = () => { let v = prim(); while (tok[i] === '+') { i++; v = num(v) + num(prim()); } return v; };
      const cat = () => { let v = add(); while (tok[i] === '&') { i++; v = String(v) + String(add()); } return v; };
      let v = cat(); while (tok[i] === ';') { i++; if (i < tok.length) v = cat(); } if (i < tok.length) err('Unexpected ' + tok[i]); return v;
    }
    evalProp(name, prop, inputs = {}) { const c = this.by(name); if (!c) return '#NoControl'; try { return String(this.run(c.props[prop], { inputs, vars: { ...this.vars }, notices: [] })); } catch { return '#Error'; } }
    simulatePress(name, inputs = {}) { const c = this.by(name); if (!c || !c.props.OnSelect.trim()) return ''; const ctx = { inputs, vars: { ...this.vars }, notices: [] }; try { this.run(c.props.OnSelect, ctx); return ctx.notices.join('|'); } catch { return '#Error'; } }
    press(id) { const c = this.controls.find(x => x.id === id); if (!c || !c.props.OnSelect.trim()) return; this.op(() => { const ctx = { inputs: this.inputs, vars: this.vars, notices: [] }; try { this.run(c.props.OnSelect, ctx); this.notice = ctx.notices.join(' '); } catch (e) { this.notice = '⚠ ' + e.message; } }); }
    typeInto(name, v) { this.inputs[name] = v; if (this.root) this.refresh(); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'App1 - Power Apps Studio', color: '#742774', tabs: ['File', 'Home', 'Insert', 'View'], on: 2, tip: 'Select a control, pick a property, and type a formula. Text must be in quotes.',
        ribbon: '<div class="grp"><button data-ins="Label">A Label</button><button data-ins="TextInput">▭ Text input</button><button data-ins="Button">▢ Button</button></div><div class="grp"><button data-play>▶ Play</button></div>', body: '<div class="pa"><div class="pa-tree"></div><div class="pa-mid"><div class="pa-fx"><select data-prop aria-label="Property"><option>Text</option><option>OnSelect</option></select><span>=</span><input data-fx aria-label="Formula" spellcheck="false"></div><div class="pa-screen"><div class="pa-note" hidden></div><div class="pa-ctl"></div></div></div></div>' });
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
      this.tree.innerHTML = '<h5>Tree view</h5><div class="muted">Screen1</div>' + this.controls.map(c => `<div class="ti ${c.id === this.sel ? 'on' : ''}" data-id="${c.id}">${ICON[c.type]} ${c.name}</div>`).join('');
      this.scr.innerHTML = this.controls.map(c => {
        const s = this.shown(c), txt = s === '#Error' ? '⚠ error' : E(s);
        if (c.type === 'TextInput') return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}">${this.play ? `<input data-in="${c.name}" value="${E(c.name in this.inputs ? this.inputs[c.name] : s === '#Error' ? '' : s)}" aria-label="${c.name}">` : `<input value="${s === '#Error' ? '' : E(s)}" disabled aria-label="${c.name}">`}</div>`;
        if (c.type === 'Button') return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}"><button class="pb" data-t="${c.id}">${txt}</button></div>`;
        return `<div class="pc ${c.id === this.sel && !this.play ? 'on' : ''}" data-c="${c.id}"><span data-t="${c.id}">${txt}</span></div>`;
      }).join('') || '<p class="muted">Insert a control to begin.</p>';
      const c = this.controls.find(x => x.id === this.sel);
      this.ps.value = this.prop; this.fx.value = c ? c.props[this.prop] : ''; this.fx.disabled = this.play || !c; this.ps.disabled = this.play;
      this.nt.hidden = !this.notice; this.nt.textContent = this.notice;
      this.app.querySelector('[data-play]').classList.toggle('on', this.play); this.app.querySelector('.rd').textContent = this.play ? 'Playing the app' : c ? `${c.name} selected` : 'Ready';
    }
  }
  if (typeof module !== 'undefined') module.exports = PowerAppsSim; else window.PowerAppsSim = PowerAppsSim;
})();
