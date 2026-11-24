// Excel-style simulator. Works in the browser; the model (cells, formulas, sort, filter, chart, pivot) also loads in Node for tests.
(function () {
  const COLS = 'ABCDEFGHIJ'.split('');
  const refOf = (c, r) => COLS[c] + (r + 1);
  const parse = ref => ({ c: COLS.indexOf(ref[0]), r: +ref.slice(1) - 1 });
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const isNum = x => typeof x === 'number';
  const TABS = ['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'], LIVE = ['Home', 'Insert', 'Data'];
  const TAB_KEYS = { File: 'xl.tab.file', Home: 'xl.tab.home', Insert: 'xl.tab.insert', 'Page Layout': 'xl.tab.layout', Formulas: 'xl.tab.formulas', Data: 'xl.tab.data', Review: 'xl.tab.review', View: 'xl.tab.view' };
  // Ribbon labels in English; each visible label is swapped for its translation when the ribbon is drawn.
  const FN_NAMES = () => (typeof FormulaNames !== 'undefined' ? FormulaNames : (typeof require === 'function' && typeof module !== 'undefined' ? (() => { try { return require('./formula-names.js'); } catch { return null; } })() : null));
  const RIBBON_WORDS = { 'Paste': 'xl.paste', 'Copy': 'xl.copy', 'Undo': 'xl.undo', 'Redo': 'xl.redo', 'AutoSum': 'xl.autosum', 'Cancel': 'xl.cancel', 'Fill Down': 'xl.fillDown', 'Sort A to Z': 'xl.sortAZ', 'Sort Z to A': 'xl.sortZA', 'Filter': 'xl.filter', 'Conditional Formatting': 'xl.condFormat', 'Column Chart': 'xl.colChart', 'Line Chart': 'xl.lineChart', 'PivotTable': 'xl.pivot' };
  const localise = html => (window.I18N ? html.replace(/>([^<>]+)</g, (m, w) => (RIBBON_WORDS[w] ? '>' + I18N.t(RIBBON_WORDS[w]) + '<' : m)) : html);
  const tabName = t => (window.I18N ? I18N.t(TAB_KEYS[t] || t) : t);
  const RIB = {
    Home: '<div class="grp"><button data-act="paste" title="Paste (Ctrl+V)"><i>📋</i>Paste</button><div class="col"><button data-act="copy" title="Copy (Ctrl+C)">Copy</button><button data-act="undo" title="Undo (Ctrl+Z)">Undo</button></div></div><div class="grp"><button data-act="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-act="cur" title="Accounting Number Format">$</button><button data-act="pct" title="Percent Style">%</button></div><div class="grp"><button data-act="cf" title="Conditional Formatting"><i>▦</i>Conditional Formatting</button></div><div class="grp"><button data-act="sum" title="AutoSum (Alt+=)"><i>Σ</i>AutoSum</button><button data-act="fill" title="Fill Down (Ctrl+D)">Fill Down</button></div>',
    Insert: '<div class="grp"><button data-act="pivot"><i>▤</i>PivotTable</button></div><div class="grp"><button data-act="col"><i>📊</i>Column Chart</button><button data-act="line"><i>📈</i>Line Chart</button></div>',
    Data: '<div class="grp"><button data-act="sorta" title="Sort A to Z (smallest to largest)"><i>↓</i>Sort A to Z</button><button data-act="sortd" title="Sort Z to A (largest to smallest)"><i>↑</i>Sort Z to A</button></div><div class="grp"><button data-act="filter" title="Filter (Ctrl+Shift+L)"><i>▽</i>Filter</button></div>',
  };

  class Sheet {
    constructor(root, o = {}) {
      this.root = root; this.onChange = o.onChange || (() => {}); this.target = null;
      this.cells = {}; this.undo = []; this.clip = null; this.steps = 0; this.keys = 0; this.editing = null; this.busy = new Set();
      this.rows = 20; this.countNav = false; this.tab = 'Home'; this.reset();
      if (root) this.build();
    }
    reset() { this.chart = null; this.pivot = null; this.cf = []; this.filterOn = false; this.filters = {}; this.fr = null; this.sel = { a: { c: 0, r: 0 }, f: { c: 0, r: 0 } }; }
    load(setup, target) {
      this.cells = {}; this.rows = setup._rows || 20; this.countNav = !!setup._nav;
      for (const k in setup) if (k[0] !== '_') this.cells[k] = { raw: String(setup[k]) };
      this.undo = []; this.steps = 0; this.keys = 0; this.editing = null; this.target = target || null; this.tab = 'Home'; this.reset();
      if (this.root) { this.grid.innerHTML = ''; this.closeDlg(); this.renderRibbon(); this.wrap.scrollTop = 0; }
      this.render();
    }
    // ----- values (used by lesson checks)
    r(ref) { const c = this.cells[ref]; return c && c.raw !== undefined ? c.raw : ''; }
    f(ref) { return (this.cells[ref] || {}).fmt || ''; }
    b(ref) { return !!(this.cells[ref] || {}).bold; }
    at() { return refOf(this.sel.a.c, this.sel.a.r); }
    selText() { const g = this.range(); return g.c1 === g.c2 && g.r1 === g.r2 ? refOf(g.c1, g.r1) : refOf(g.c1, g.r1) + ':' + refOf(g.c2, g.r2); }
    v(ref) {
      const raw = this.r(ref); if (raw === '') return '';
      if (raw[0] !== '=') {
        if (/^-?\d+(\.\d+)?%$/.test(raw.trim())) return parseFloat(raw) / 100;
        return raw.trim() !== '' && !isNaN(raw) ? Number(raw) : raw;
      }
      if (this.busy.has(ref)) return '#CIRC!';
      this.busy.add(ref);
      try { return this.calc(FN_NAMES() ? FN_NAMES().toInternal(raw.slice(1)) : raw.slice(1)); } catch { return '#ERR!'; } finally { this.busy.delete(ref); }
    }
    // Formula parser: compiles to closures (so IF only evaluates the branch it needs). No eval.
    calc(f) {
      const tok = (f.replace(/\$/g, '').match(/"[^"]*"|[A-Ja-j]\d+:[A-Ja-j]\d+|[A-Ja-j]\d+|[A-Za-z]+|\d*\.?\d+|<=|>=|<>|\S/g) || []).map(t => (t[0] === '"' ? t : t.toUpperCase()));
      let i = 0; const bad = () => { throw new Error('#ERR!'); }, err = e => { throw new Error(e); };
      const n = x => { if (x === '') return 0; if (isNum(x)) return x; if (typeof x === 'boolean') return +x; return err(typeof x === 'string' && x[0] === '#' ? x : '#VALUE!'); };
      const str = x => (typeof x === 'boolean' ? (x ? 'TRUE' : 'FALSE') : String(x));
      const truthy = x => (typeof x === 'boolean' ? x : n(x) !== 0);
      const cmp = (a, op, b) => {
        let x = a, y = b; if (x === '' && y !== '') x = typeof y === 'string' ? '' : 0; if (y === '' && x !== '') y = typeof x === 'string' ? '' : 0;
        if (typeof x === 'string') x = x.toLowerCase(); if (typeof y === 'string') y = y.toLowerCase();
        const rk = z => (isNum(z) ? 0 : typeof z === 'string' ? 1 : 2), c = rk(x) !== rk(y) ? rk(x) - rk(y) : x < y ? -1 : x > y ? 1 : 0;
        return { '=': c === 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[op];
      };
      const rng = t => { const [a, b] = t.split(':').map(parse), rows = []; for (let r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) { const row = []; for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) row.push(this.v(refOf(c, r))); rows.push(row); } return { rows }; };
      const flat = x => (x && x.rows ? x.rows.flat() : [x]), nums = a => a.flatMap(t => flat(t())).filter(isNum), sum = q => q.reduce((x, y) => x + y, 0);
      const range = t => { const x = t(); if (!x || !x.rows) err('#VALUE!'); return x; };
      const crit = c => {
        if (typeof c !== 'string') return v => v !== '' && cmp(v, '=', c);
        const m = c.match(/^(<=|>=|<>|<|>|=)?(.*)$/), op = m[1] || '=', rest = m[2], val = rest !== '' && !isNaN(rest) ? Number(rest) : rest;
        return v => (v === '' ? op === '<>' : cmp(v, op, val));
      };
      const FN = {
        SUM: a => sum(nums(a)), MIN: a => { const q = nums(a); return q.length ? Math.min(...q) : 0; }, MAX: a => { const q = nums(a); return q.length ? Math.max(...q) : 0; }, COUNT: a => nums(a).length,
        AVERAGE: a => { const q = nums(a); if (!q.length) err('#DIV/0!'); return sum(q) / q.length; },
        IF: a => { if (!a[1]) bad(); return truthy(a[0]()) ? a[1]() : a[2] ? a[2]() : false; },
        AND: a => a.every(t => flat(t()).every(truthy)), OR: a => a.some(t => flat(t()).some(truthy)), NOT: a => !truthy(a[0]()),
        ROUND: a => { const d = a[1] ? n(a[1]()) : 0, m = 10 ** d; return Math.round(n(a[0]()) * m) / m; },
        SUMIF: a => { const r = range(a[0]).rows.flat(), p = crit(a[1]()), s = a[2] ? range(a[2]).rows.flat() : r; return sum(r.map((v, k) => (p(v) && isNum(s[k]) ? s[k] : 0))); },
        COUNTIF: a => range(a[0]).rows.flat().filter(crit(a[1]())).length,
        VLOOKUP: a => {
          const x = a[0](), t = range(a[1]), col = n(a[2]()), ex = a[3] ? a[3]() : true, exact = ex === false || ex === 0;
          if (col < 1 || col > t.rows[0].length) err('#REF!'); const keys = t.rows.map(r => r[0]); let idx = -1;
          if (exact) idx = keys.findIndex(k => k !== '' && cmp(k, '=', x));
          else { let lo = 0, hi = keys.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (cmp(keys[mid], '<=', x)) { idx = mid; lo = mid + 1; } else hi = mid - 1; } }
          if (idx < 0) err('#N/A'); return t.rows[idx][col - 1];
        },
        XLOOKUP: a => {
          const x = a[0](), L = range(a[1]).rows.flat(), R = range(a[2]).rows.flat(), idx = L.findIndex(k => k !== '' && cmp(k, '=', x));
          if (idx < 0) { if (a[3]) return a[3](); err('#N/A'); } return R[idx];
        },
      };
      const cmpE = () => { let l = cat(); while (['=', '<>', '<', '>', '<=', '>='].includes(tok[i])) { const o = tok[i++], a = l, b = cat(); l = () => cmp(a(), o, b()); } return l; };
      const cat = () => { let l = add(); while (tok[i] === '&') { i++; const a = l, b = add(); l = () => str(a()) + str(b()); } return l; };
      const add = () => { let l = term(); while (tok[i] === '+' || tok[i] === '-') { const o = tok[i++], a = l, b = term(); l = o === '+' ? () => n(a()) + n(b()) : () => n(a()) - n(b()); } return l; };
      const term = () => { let l = un(); while (tok[i] === '*' || tok[i] === '/') { const o = tok[i++], a = l, b = un(); l = o === '*' ? () => n(a()) * n(b()) : () => { const d = n(b()); if (d === 0) err('#DIV/0!'); return n(a()) / d; }; } return l; };
      const un = () => (tok[i] === '-' ? (i++, (a => () => -n(a()))(un())) : tok[i] === '+' ? (i++, un()) : prim());
      const prim = () => {
        const t = tok[i++]; if (t === undefined) bad();
        if (t[0] === '"') return () => t.slice(1, -1);
        if (/^\d*\.?\d+$/.test(t)) return () => parseFloat(t);
        if (/^[A-J]\d+:[A-J]\d+$/.test(t)) return () => rng(t);
        if (/^[A-J]\d+$/.test(t)) return () => { const v = this.v(t); if (typeof v === 'string' && v[0] === '#') err(v); return v; };
        if (t === '(') { const e = cmpE(); if (tok[i++] !== ')') bad(); return e; }
        if (t === 'TRUE' || t === 'FALSE') return () => t === 'TRUE';
        if (FN[t] && tok[i] === '(') { i++; const args = []; if (tok[i] !== ')') { args.push(cmpE()); while (tok[i] === ',') { i++; args.push(cmpE()); } } if (tok[i++] !== ')') bad(); return () => FN[t](args); }
        return bad();
      };
      try {
        const e = cmpE(); if (i < tok.length) bad(); const out = e();
        if (out && out.rows) return '#VALUE!'; if (isNum(out) && !isFinite(out)) return Number.isNaN(out) ? '#VALUE!' : '#DIV/0!'; return out;
      } catch (x) { return x.message[0] === '#' ? x.message : '#ERR!'; }
    }
    show(ref) {
      const v = this.v(ref), fmt = this.f(ref);
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (!isNum(v)) return String(v);
      if (fmt === 'cur') return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (fmt === 'pct') return (v * 100).toFixed(0) + '%';
      return String(+v.toPrecision(12));
    }
    shift(raw, dc, dr) {
      if (raw[0] !== '=') return raw;
      return raw.split(/("[^"]*")/).map((p, k) => (k % 2 ? p : p.replace(/(?<![A-Za-z])(\$?)([A-Ja-j])(\$?)(\d+)/g, (m, d1, col, d2, row) => {
        const ci = COLS.indexOf(col.toUpperCase()) + (d1 ? 0 : dc), ri = +row + (d2 ? 0 : dr);
        return ci < 0 || ci >= COLS.length || ri < 1 ? '#REF!' : d1 + COLS[ci] + d2 + ri;
      }))).join('');
    }
    // ----- data helpers: current region, sort, filter, chart, pivot, conditional formatting
    nonEmpty(c, r) { return this.r(refOf(c, r)) !== ''; }
    regionOf(c, r) {
      if (!this.nonEmpty(c, r)) return { c1: c, c2: c, r1: r, r2: r };
      const seen = new Set([c + ',' + r]), q = [[c, r]]; let c1 = c, c2 = c, r1 = r, r2 = r;
      while (q.length) {
        const [x, y] = q.pop(); c1 = Math.min(c1, x); c2 = Math.max(c2, x); r1 = Math.min(r1, y); r2 = Math.max(r2, y);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx >= 0 && nx < COLS.length && ny >= 0 && ny < this.rows && !seen.has(k) && this.nonEmpty(nx, ny)) { seen.add(k); q.push([nx, ny]); } }
      }
      return { c1, c2, r1, r2 };
    }
    dataBlock() { const g = this.range(); return g.c1 === g.c2 && g.r1 === g.r2 ? this.regionOf(g.c1, g.r1) : g; }
    blockText(R) { return refOf(R.c1, R.r1) + ':' + refOf(R.c2, R.r2); }
    sortBy(desc) {
      const a = this.sel.a, R = this.regionOf(a.c, a.r); if (R.r2 <= R.r1) return this.flash('Click a cell inside your data first');
      this.snap(); const col = a.c, rows = [];
      for (let r = R.r1 + 1; r <= R.r2; r++) { const row = []; for (let c = R.c1; c <= R.c2; c++) row.push(this.cells[refOf(c, r)] ? { ...this.cells[refOf(c, r)] } : null); rows.push({ row, key: this.v(refOf(col, r)) }); }
      const k = x => (isNum(x) ? [0, x] : x === '' ? [2, 0] : [1, String(x).toLowerCase()]);
      rows.sort((p, q) => { const x = k(p.key), y = k(q.key), d = x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0); return desc && x[0] !== 2 && y[0] !== 2 ? -d : d; });
      rows.forEach((o, i) => o.row.forEach((cell, j) => { const ref = refOf(R.c1 + j, R.r1 + 1 + i); if (cell) this.cells[ref] = cell; else delete this.cells[ref]; }));
      this.done();
    }
    toggleFilter() {
      if (this.filterOn) { this.filterOn = false; this.filters = {}; this.fr = null; }
      else { const a = this.sel.a, R = this.regionOf(a.c, a.r); if (R.r2 <= R.r1) return this.flash('Click a cell inside your data first'); this.filterOn = true; this.fr = R; }
      this.done();
    }
    colValues(col) { const out = new Set(); for (let r = this.fr.r1 + 1; r <= this.fr.r2; r++) out.add(this.show(refOf(col, r))); return [...out].sort(); }
    setFilter(col, vals) { if (vals) this.filters[col] = new Set(vals); else delete this.filters[col]; this.done(); }
    hiddenRows() {
      const h = new Set(); if (!this.filterOn || !this.fr) return h;
      for (let r = this.fr.r1 + 1; r <= this.fr.r2; r++) for (const c in this.filters) if (!this.filters[c].has(this.show(refOf(+c, r)))) h.add(r);
      return h;
    }
    visibleValues(col) { const h = this.hiddenRows(), out = []; if (!this.fr) return out; for (let r = this.fr.r1 + 1; r <= this.fr.r2; r++) if (!h.has(r)) out.push(this.show(refOf(col, r))); return out; }
    insertChart(type) { const R = this.dataBlock(); this.snap(); this.chart = { type, range: this.blockText(R), title: this.chart ? this.chart.title : 'Chart Title', edited: this.chart ? this.chart.edited : false }; this.done(); }
    chartData() {
      if (!this.chart) return null; const [a, b] = this.chart.range.split(':').map(parse), cats = [], series = [];
      for (let c = a.c + 1; c <= b.c; c++) series.push({ name: this.show(refOf(c, a.r)), vals: [] });
      for (let r = a.r + 1; r <= b.r; r++) { cats.push(this.show(refOf(a.c, r))); series.forEach((s, k) => { const v = this.v(refOf(a.c + 1 + k, r)); s.vals.push(isNum(v) ? v : 0); }); }
      return { cats, series };
    }
    insertPivot() { const R = this.dataBlock(); this.snap(); this.pivot = { range: this.blockText(R), rows: '', values: '', agg: 'sum' }; this.done(); }
    pivotFields() { if (!this.pivot) return []; const [a, b] = this.pivot.range.split(':').map(parse), out = []; for (let c = a.c; c <= b.c; c++) out.push(this.show(refOf(c, a.r))); return out; }
    setPivot(k, v) { this.pivot[k] = v; this.done(); }
    pivotRows() {
      const p = this.pivot; if (!p || !p.rows || !p.values) return []; const f = this.pivotFields(), rc = f.indexOf(p.rows), vc = f.indexOf(p.values), [a, b] = p.range.split(':').map(parse), g = new Map(); let all = [];
      for (let r = a.r + 1; r <= b.r; r++) { const k = this.show(refOf(a.c + rc, r)), v = this.v(refOf(a.c + vc, r)); if (!g.has(k)) g.set(k, []); if (isNum(v)) { g.get(k).push(v); all.push(v); } }
      const agg = q => (p.agg === 'count' ? q.length : p.agg === 'average' ? (q.length ? sumOf(q) / q.length : 0) : sumOf(q)), sumOf = q => q.reduce((x, y) => x + y, 0);
      return [...g.keys()].sort().map(k => [k, +agg(g.get(k)).toPrecision(10)]).concat([['Grand Total', +agg(all).toPrecision(10)]]);
    }
    addCF(op, value) { this.snap(); this.cf.push({ range: this.selText(), op, value: Number(value) }); this.done(); }
    cfHit(ref, v) {
      if (!isNum(v) || !this.cf.length) return false; const p = parse(ref);
      return this.cf.some(rl => { const [A, B] = rl.range.split(':').map(parse); const b = B || A; if (p.c < A.c || p.c > b.c || p.r < A.r || p.r > b.r) return false; return rl.op === '>' ? v > rl.value : rl.op === '<' ? v < rl.value : v === rl.value; });
    }
    // ----- editing operations
    snap() { this.undo.push(JSON.stringify({ cells: this.cells, chart: this.chart, pivot: this.pivot, cf: this.cf })); if (this.undo.length > 50) this.undo.shift(); }
    set(ref, raw) { const c = (this.cells[ref] = this.cells[ref] || {}); c.raw = raw; }
    range() { const { a, f } = this.sel; return { c1: Math.min(a.c, f.c), c2: Math.max(a.c, f.c), r1: Math.min(a.r, f.r), r2: Math.max(a.r, f.r) }; }
    each(fn) { const g = this.range(); for (let c = g.c1; c <= g.c2; c++) for (let r = g.r1; r <= g.r2; r++) fn(refOf(c, r), c, r); }
    done() { this.steps++; this.render(); this.onChange(this); }
    commit(val, mv) {
      const ref = refOf(this.sel.a.c, this.sel.a.r); this.snap(); this.set(ref, val); this.editing = null;
      if (mv) this.move(mv[0], mv[1], false, true);
      this.done();
    }
    toggle(prop, val) {
      this.snap(); let all = true; this.each(ref => { if ((this.cells[ref] || {})[prop] !== val) all = false; });
      this.each(ref => { const c = (this.cells[ref] = this.cells[ref] || {}); c[prop] = all ? (prop === 'bold' ? false : '') : val; });
      this.done();
    }
    copy() { const g = this.range(), m = []; this.each((ref, c, r) => (m[c - g.c1] = m[c - g.c1] || [])[r - g.r1] = { ...(this.cells[ref] || {}) }); this.clip = { m, c: g.c1, r: g.r1 }; this.flash('Copied'); }
    paste() {
      if (!this.clip) return; this.snap(); const at = this.sel.a, { m, c, r } = this.clip;
      m.forEach((col, i) => col.forEach((cell, j) => {
        const tc = at.c + i, tr = at.r + j; if (tc >= COLS.length || tr >= this.rows) return;
        const n = { ...cell }; if (n.raw !== undefined) n.raw = this.shift(n.raw, tc - (c + i), tr - (r + j));
        this.cells[refOf(tc, tr)] = n;
      }));
      this.done();
    }
    fillDown() {
      const g = this.range(); this.snap();
      const single = g.r1 === g.r2, top = single ? g.r1 - 1 : g.r1; if (top < 0) return;
      for (let c = g.c1; c <= g.c2; c++) {
        const src = this.cells[refOf(c, top)] || {};
        for (let r = single ? g.r1 : g.r1 + 1; r <= g.r2; r++) { const n = { ...src }; if (n.raw !== undefined) n.raw = this.shift(n.raw, 0, r - top); this.cells[refOf(c, r)] = n; }
      }
      this.done();
    }
    autoSum() {
      const { c, r } = this.sel.a; let up = r - 1; while (up >= 0 && typeof this.v(refOf(c, up)) === 'number') up--;
      if (up < r - 1) return this.startEdit('=SUM(' + refOf(c, up + 1) + ':' + refOf(c, r - 1) + ')', true);
      let l = c - 1; while (l >= 0 && typeof this.v(refOf(l, r)) === 'number') l--;
      if (l < c - 1) return this.startEdit('=SUM(' + refOf(l + 1, r) + ':' + refOf(c - 1, r) + ')', true);
    }
    clear() { this.snap(); this.each(ref => { if (this.cells[ref]) this.cells[ref].raw = ''; }); this.done(); }
    undoLast() { if (!this.undo.length) return; const s = JSON.parse(this.undo.pop()); this.cells = s.cells; this.chart = s.chart; this.pivot = s.pivot; this.cf = s.cf; this.steps++; this.render(); this.onChange(this); }
    // ----- selection and navigation
    selMoved() { if (this.countNav) this.steps++; this.render(); this.reveal(); if (this.countNav) this.onChange(this); }
    setSel(a, f, ext) { if (ext) this.sel.f = f; else this.sel = { a, f: { ...a } }; this.selMoved(); }
    move(dc, dr, extend, quiet) {
      const t = extend ? this.sel.f : this.sel.a;
      const n = { c: Math.max(0, Math.min(COLS.length - 1, t.c + dc)), r: Math.max(0, Math.min(this.rows - 1, t.r + dr)) };
      if (extend) this.sel.f = n; else this.sel = { a: n, f: { ...n } };
      if (!quiet) this.selMoved(); else if (this.root) this.render();
    }
    jump(dc, dr, ext) {
      const t = ext ? this.sel.f : this.sel.a; let c = t.c, r = t.r;
      const inb = (x, y) => x >= 0 && x < COLS.length && y >= 0 && y < this.rows, ne = (x, y) => this.nonEmpty(x, y);
      if (inb(c + dc, r + dr) && ne(c, r) && ne(c + dc, r + dr)) { while (inb(c + dc, r + dr) && ne(c + dc, r + dr)) { c += dc; r += dr; } }
      else { do { c += dc; r += dr; } while (inb(c, r) && !ne(c, r)); if (!inb(c, r)) { c -= dc; r -= dr; } }
      this.setSel({ c, r }, { c, r }, ext);
    }
    lastUsed() { let c = 0, r = 0; for (const k in this.cells) if (this.cells[k].raw) { const p = parse(k); c = Math.max(c, p.c); r = Math.max(r, p.r); } return { c, r }; }
    selectRegion() {
      const a = this.sel.a, R = this.regionOf(a.c, a.r), g = this.range();
      const same = g.c1 === R.c1 && g.c2 === R.c2 && g.r1 === R.r1 && g.r2 === R.r2;
      if (same) { this.sel = { a: { c: 0, r: 0 }, f: { c: COLS.length - 1, r: this.rows - 1 } }; this.selMoved(); }
      else { this.sel = { a: { c: R.c1, r: R.r1 }, f: { c: R.c2, r: R.r2 } }; this.selMoved(); }
    }
    // ----- DOM
    build() {
      this.root.innerHTML = `<div class="xl">
        <div class="xl-title"><b>${I18N.t('xl.windowTitle')}</b></div><div class="xl-tabs"></div><div class="xl-ribbon"></div>
        <div class="xl-fbar"><input class="nm" readonly aria-label="Name Box"><span class="fx">fx</span><input class="fm" aria-label="Formula bar" spellcheck="false"></div>
        <div class="xl-wrap" tabindex="0" aria-label="Worksheet grid"><table class="xl-grid"></table></div>
        <div class="xl-chart" hidden></div><div class="xl-pivot" hidden></div>
        <div class="xl-status"><span class="rd">${I18N.t('xl.ready')}</span><span class="st"></span></div><div class="app-dlg" hidden></div></div>`;
      const $ = s => this.root.querySelector(s); this.app = $('.xl');
      this.grid = $('.xl-grid'); this.wrap = $('.xl-wrap'); this.nm = $('.nm'); this.fm = $('.fm'); this.rd = $('.rd'); this.st = $('.st'); this.dlgEl = $('.app-dlg'); this.chartEl = $('.xl-chart'); this.pivotEl = $('.xl-pivot');
      this.renderRibbon();
      this.root.querySelector('.xl-ribbon').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; this.endEdit(); this.wrap.focus();
        ({ copy: () => this.copy(), paste: () => this.paste(), undo: () => this.undoLast(), bold: () => this.toggle('bold', true), cur: () => this.toggle('fmt', 'cur'), pct: () => this.toggle('fmt', 'pct'), sum: () => this.autoSum(), fill: () => this.fillDown(),
          cf: () => this.openCF(), pivot: () => this.insertPivot(), col: () => this.insertChart('column'), line: () => this.insertChart('line'), sorta: () => this.sortBy(false), sortd: () => this.sortBy(true), filter: () => this.toggleFilter() })[b.dataset.act]();
      });
      $('.xl-tabs').addEventListener('click', e => { const t = e.target.dataset.tab; if (!t) return; if (LIVE.includes(t)) { this.endEdit(); this.tab = t; this.renderRibbon(); } else this.flash(`The ${t} tab isn't needed in this lesson`); });
      let drag = false;
      this.grid.addEventListener('mousedown', e => {
        const td = e.target.closest('td[data-ref]'); if (!td || e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return; e.preventDefault(); this.endEdit();
        const p = parse(td.dataset.ref); drag = true; this.setSel(p, p, e.shiftKey); this.wrap.focus();
      });
      this.grid.addEventListener('mouseover', e => { const td = drag && e.target.closest('td[data-ref]'); if (td) { this.sel.f = parse(td.dataset.ref); this.render(); } });
      document.addEventListener('mouseup', () => (drag = false));
      this.grid.addEventListener('dblclick', e => { if (e.target.closest('td[data-ref]') && e.target.tagName !== 'BUTTON') this.startEdit(); });
      this.grid.addEventListener('click', e => { const b = e.target.closest('.fbtn'); if (b) this.openFilter(+b.dataset.fc); });
      this.wrap.addEventListener('keydown', e => this.key(e));
      this.fm.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); this.commit(this.fm.value, [0, 1]); this.wrap.focus(); }
        if (e.key === 'Escape') { this.render(); this.wrap.focus(); }
      });
      this.dlgEl.addEventListener('click', e => this.dlgClick(e));
      this.dlgEl.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeDlg(); });
      this.chartEl.addEventListener('input', e => { if (e.target.classList.contains('ch-title') && this.chart) { if (!this.chart.edited) { this.chart.edited = true; this.steps++; } this.chart.title = e.target.value; this.drawChart(true); this.onChange(this); } });
      this.pivotEl.addEventListener('change', e => { const k = e.target.dataset.pk; if (k && this.pivot) this.setPivot(k, e.target.value); });
    }
    renderRibbon() {
      this.root.querySelector('.xl-tabs').innerHTML = TABS.map(t => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${tabName(t)}</button>`).join('');
      this.root.querySelector('.xl-ribbon').innerHTML = localise(RIB[this.tab]);
    }
    focus() { this.wrap.focus(); }
    flash(msg) { if (!this.rd) return; this.rd.textContent = msg; clearTimeout(this._t); this._t = setTimeout(() => (this.rd.textContent = this.editing ? 'Edit' : 'Ready'), 1800); }
    openDlg(html) { this.dlgEl.innerHTML = `<div class="box" role="dialog">${html}</div>`; this.dlgEl.hidden = false; const f = this.dlgEl.querySelector('input,select'); if (f) f.focus(); }
    closeDlg() { if (this.dlgEl) { this.dlgEl.hidden = true; this.dlgEl.innerHTML = ''; } }
    openCF() { this.steps++; this.openDlg(`<h4>${I18N.t('xl.dlg.highlight')}</h4><label>${I18N.t('xl.dlg.formatThat')}<select name="op"><option value="&gt;">${I18N.t('xl.dlg.gt')}</option><option value="&lt;">${I18N.t('xl.dlg.lt')}</option><option value="=">${I18N.t('xl.dlg.eq')}</option></select></label><label>${I18N.t('xl.dlg.value')}<input name="val" inputmode="decimal"></label><div><button class="primary" data-do="cf">${I18N.t('xl.dlg.ok')}</button> <button data-close>${I18N.t('xl.cancel')}</button></div>`); }
    openFilter(col) {
      if (!this.fr) return; this.steps++; this._fcol = col; const vals = this.colValues(col), allowed = this.filters[col];
      this.openDlg(`<h4>${I18N.t('xl.dlg.filter')}: ${E(this.show(refOf(col, this.fr.r1)))}</h4>${vals.map(v => `<label class="chk"><input type="checkbox" value="${E(v)}" ${!allowed || allowed.has(v) ? 'checked' : ''}> ${E(v) || I18N.t('xl.dlg.blanks')}</label>`).join('')}<div><button class="primary" data-do="flt">${I18N.t('xl.dlg.ok')}</button> <button data-close>${I18N.t('xl.cancel')}</button></div>`);
    }
    dlgClick(e) {
      if (e.target.closest('[data-close]')) return this.closeDlg(); const b = e.target.closest('[data-do]'); if (!b) return;
      if (b.dataset.do === 'cf') { const op = this.dlgEl.querySelector('[name=op]').value, val = this.dlgEl.querySelector('[name=val]').value; if (val.trim() === '' || isNaN(val)) return this.flash('Enter a number'); this.closeDlg(); this.addCF(op, val); this.wrap.focus(); }
      if (b.dataset.do === 'flt') { const all = [...this.dlgEl.querySelectorAll('input[type=checkbox]')], on = all.filter(x => x.checked).map(x => x.value); this.closeDlg(); this.setFilter(this._fcol, on.length === all.length ? null : on); this.wrap.focus(); }
    }
    key(e) {
      if (this.editing) return;
      const k = e.key, lk = k.toLowerCase(), mod = e.ctrlKey || e.metaKey, ext = e.shiftKey;
      if (mod) {
        const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
        if (dirs[k]) { e.preventDefault(); this.keys++; return this.jump(dirs[k][0], dirs[k][1], ext); }
        if (k === 'Home') { e.preventDefault(); this.keys++; return this.setSel({ c: 0, r: 0 }, { c: 0, r: 0 }, ext); }
        if (k === 'End') { e.preventDefault(); this.keys++; const u = this.lastUsed(); return this.setSel(u, u, ext); }
        if (ext && lk === 'l') { e.preventDefault(); this.keys++; return this.toggleFilter(); }
        const m = { c: () => this.copy(), v: () => this.paste(), d: () => this.fillDown(), b: () => this.toggle('bold', true), z: () => this.undoLast(), a: () => this.selectRegion() }[lk];
        if (m) { e.preventDefault(); this.keys++; m(); } return;
      }
      if (e.altKey && k === '=') { e.preventDefault(); this.keys++; return this.autoSum(); }
      const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Enter: [0, 1], Tab: [ext ? -1 : 1, 0] }[k];
      if (dir) { e.preventDefault(); return this.move(dir[0], dir[1], ext && k.startsWith('Arrow')); }
      if (k === 'F2') { e.preventDefault(); return this.startEdit(); }
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); return this.clear(); }
      if (k.length === 1 && !e.altKey) { e.preventDefault(); this.startEdit(k, true); }
    }
    startEdit(init, replace) {
      if (!this.root) { this.pending = init; return; }
      const ref = refOf(this.sel.a.c, this.sel.a.r), td = this.grid.querySelector(`td[data-ref="${ref}"]`); if (!td) return;
      this.editing = ref; this.rd.textContent = 'Edit';
      const inp = document.createElement('input'); inp.value = init !== undefined ? init : this.r(ref); inp.spellcheck = false;
      td.textContent = ''; td.appendChild(inp); inp.focus(); this.fm.value = inp.value;
      inp.addEventListener('input', () => (this.fm.value = inp.value));
      inp.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); this.commit(inp.value, [0, 1]); this.wrap.focus(); }
        else if (e.key === 'Tab') { e.preventDefault(); this.commit(inp.value, [e.shiftKey ? -1 : 1, 0]); this.wrap.focus(); }
        else if (e.key === 'Escape') { this.editing = null; this.render(); this.wrap.focus(); }
        else if (e.key === 'F4') { e.preventDefault(); this.keys++; this.f4(inp); }
      });
    }
    endEdit() { if (this.editing) { const inp = this.grid.querySelector('td input'); const v = inp ? inp.value : this.r(this.editing); this.commit(v); } }
    f4(inp) {
      const p = inp.selectionStart, t = inp.value, m = t.slice(0, p).match(/\$?[A-Ja-j]\$?\d+$/); if (!m) return;
      const x = m[0].replace(/\$/g, '').toUpperCase(), L = x[0], N = x.slice(1), cyc = [L + N, '$' + L + '$' + N, L + '$' + N, '$' + L + N];
      const nx = cyc[(cyc.indexOf(m[0].toUpperCase()) + 1) % 4];
      inp.value = t.slice(0, p - m[0].length) + nx + t.slice(p); inp.setSelectionRange(p - m[0].length + nx.length, p - m[0].length + nx.length); this.fm.value = inp.value;
    }
    reveal() {
      if (!this.wrap) return; const td = this.grid.querySelector('td.act'); if (!td) return;
      const w = this.wrap, hh = this.grid.rows[0] ? this.grid.rows[0].offsetHeight : 22, top = td.offsetTop, bot = top + td.offsetHeight;
      if (top < w.scrollTop + hh) w.scrollTop = Math.max(0, top - hh); else if (bot > w.scrollTop + w.clientHeight) w.scrollTop = bot - w.clientHeight;
    }
    drawChart(svgOnly) {
      const d = this.chartData(); if (!d) return; const W = 560, H = 210, L = 44, T = 14, B = 34, pw = W - L - 12, ph = H - T - B, all = d.series.flatMap(s => s.vals), max = Math.max(1, ...all), cols = ['#1d6f42', '#c26a1b', '#2b579a', '#7719aa'];
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(this.chart.title)}"><line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" stroke="#999"/><line x1="${L}" y1="${T + ph}" x2="${W - 12}" y2="${T + ph}" stroke="#999"/>`;
      [0, 0.5, 1].forEach(f => { const y = T + ph - ph * f; s += `<line x1="${L}" y1="${y}" x2="${W - 12}" y2="${y}" stroke="#eee"/><text x="${L - 4}" y="${y + 4}" font-size="10" text-anchor="end">${+(max * f).toPrecision(3)}</text>`; });
      const n = d.cats.length, band = pw / Math.max(1, n);
      d.cats.forEach((cat, i) => { s += `<text x="${L + band * i + band / 2}" y="${H - 14}" font-size="10" text-anchor="middle">${E(cat)}</text>`; });
      d.series.forEach((se, k) => {
        if (this.chart.type === 'column') { const bw = band * 0.7 / d.series.length; se.vals.forEach((v, i) => { const h = ph * v / max; s += `<rect x="${L + band * i + band * 0.15 + bw * k}" y="${T + ph - h}" width="${bw}" height="${h}" fill="${cols[k % 4]}"/>`; }); }
        else { const pts = se.vals.map((v, i) => `${L + band * i + band / 2},${T + ph - ph * v / max}`); s += `<polyline fill="none" stroke="${cols[k % 4]}" stroke-width="2.5" points="${pts.join(' ')}"/>` + pts.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3" fill="${cols[k % 4]}"/>`).join(''); }
      });
      s += '</svg>' + (d.series.length > 1 ? `<div class="lg">${d.series.map((q, k) => `<span><i style="background:${cols[k % 4]}"></i>${E(q.name)}</span>`).join('')}</div>` : '');
      if (svgOnly) this.chartEl.querySelector('.ch-svg').innerHTML = s;
      else { this.chartEl.innerHTML = `<input class="ch-title" value="${E(this.chart.title)}" aria-label="Chart title"><div class="ch-svg">${s}</div>`; }
    }
    drawPivot() {
      const p = this.pivot, f = this.pivotFields(), opt = (cur, list) => `<option value=""></option>` + list.map(x => `<option ${x === cur ? 'selected' : ''}>${E(x)}</option>`).join('');
      const rows = this.pivotRows();
      this.pivotEl.innerHTML = `<div class="pv-f"><h5>${I18N.t('xl.pv.fields')}</h5><label>${I18N.t('xl.pv.rows')}<select data-pk="rows">${opt(p.rows, f)}</select></label><label>${I18N.t('xl.pv.values')}<select data-pk="values">${opt(p.values, f)}</select></label><label>Summarize by<select data-pk="agg">${['sum', 'count', 'average'].map(a => `<option value="${a}" ${p.agg === a ? 'selected' : ''}>${a[0].toUpperCase() + a.slice(1)}</option>`).join('')}</select></label></div>
        <div class="pv-t">${rows.length ? `<table><tr><th>${I18N.t('xl.pv.rowLabels')}</th><th>${p.agg[0].toUpperCase() + p.agg.slice(1)} of ${E(p.values)}</th></tr>${rows.map(r => `<tr class="${r[0] === 'Grand Total' ? 'gt' : ''}"><td>${E(r[0])}</td><td>${r[1]}</td></tr>`).join('')}</table>` : '<p class="muted">Choose fields to build the report.</p>'}</div>`;
    }
    render() {
      if (!this.root) return;
      const g = this.range(), act = refOf(this.sel.a.c, this.sel.a.r);
      if (!this.grid.rows.length) {
        let h = '<tr><th class="corner"></th>' + COLS.map(l => `<th>${l}</th>`).join('') + '</tr>';
        for (let r = 0; r < this.rows; r++) h += `<tr><th>${r + 1}</th>` + COLS.map((l, c) => `<td data-ref="${refOf(c, r)}"></td>`).join('') + '</tr>';
        this.grid.innerHTML = h;
      }
      const rows = this.grid.rows, hid = this.hiddenRows();
      for (let c = 0; c < COLS.length; c++) rows[0].cells[c + 1].className = c >= g.c1 && c <= g.c2 ? 'hl' : '';
      for (let r = 0; r < this.rows; r++) {
        rows[r + 1].style.display = hid.has(r) ? 'none' : ''; rows[r + 1].cells[0].className = r >= g.r1 && r <= g.r2 ? 'hl' : '';
        for (let c = 0; c < COLS.length; c++) {
          const td = rows[r + 1].cells[c + 1], ref = refOf(c, r), cell = this.cells[ref] || {}, v = this.v(ref), inR = c >= g.c1 && c <= g.c2 && r >= g.r1 && r <= g.r2;
          td.className = (isNum(v) ? 'num' : '') + (inR ? ' in' : '') + (ref === act ? ' act' : '') + (ref === this.target ? ' tgt' : '') + (cell.bold ? ' bold' : '') + (this.cfHit(ref, v) ? ' cf' : '');
          if (this.filterOn && this.fr && r === this.fr.r1 && c >= this.fr.c1 && c <= this.fr.c2) td.innerHTML = `${E(this.show(ref))}<button class="fbtn${this.filters[c] ? ' on' : ''}" data-fc="${c}" aria-label="Filter ${E(this.show(ref))}">▼</button>`;
          else td.textContent = this.show(ref);
        }
      }
      this.nm.value = this.selText(); this.fm.value = this.r(act); this.rd.textContent = I18N.t('xl.ready');
      const n = []; this.each(ref => { const v = this.v(ref); if (isNum(v)) n.push(v); });
      const sum = n.reduce((x, y) => x + y, 0);
      this.st.textContent = this.filterOn && this.fr ? `${this.fr.r2 - this.fr.r1 - hid.size} of ${this.fr.r2 - this.fr.r1} records found` : n.length > 1 ? `Average: ${+(sum / n.length).toPrecision(8)}   Count: ${n.length}   Sum: ${+sum.toPrecision(10)}` : '';
      this.chartEl.hidden = !this.chart; if (this.chart) this.drawChart();
      this.pivotEl.hidden = !this.pivot; if (this.pivot) this.drawPivot();
    }
  }
  if (typeof module !== 'undefined') module.exports = Sheet; else window.Sheet = Sheet;
})();
