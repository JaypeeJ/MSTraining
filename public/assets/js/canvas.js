// Canvas simulator for Visio (shapes + connectors) and Publisher (boxes, align, master page). Model works without a browser.
(function () {
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));

  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const SIZE = { start: [120, 50], process: [130, 56], decision: [130, 80], text: [170, 50], picture: [120, 80], shape: [110, 60] };
  const LBL = { start: 'Start/End', process: 'Process', decision: 'Decision', text: 'Text Box', picture: 'Picture', shape: 'Shape' };
  const snap = v => Math.max(0, Math.round(v / 10) * 10);
  class CanvasSim extends Base {
    reset() { this.objs = []; this.conns = []; this.sel = []; this.tool = 'select'; this.pend = null; this.page = 1; this.pages = 1; this.mastering = false; this.nid = 100; this.editing = null; }
    load(setup) { this.reset(); this.objs = JSON.parse(JSON.stringify(setup.objs || [])); this.conns = JSON.parse(JSON.stringify(setup.conns || [])); this.pages = setup.pages || 1; this.steps = 0; this.keys = 0; this.render(); }
    get(id) { return this.objs.find(o => o.id === id); }
    pid() { return this.mastering ? 'm' : this.page; }
    visible() { return this.objs.filter(o => !this.cfg.pub || (this.mastering ? o.page === 'm' : o.page === this.page || o.page === 'm')); }
    byText(t) { return this.objs.find(o => (o.text || '').trim().toLowerCase() === t.toLowerCase()); }
    add(kind, x, y) { const [w, h] = SIZE[kind]; this.op(() => { const o = { id: 'o' + this.nid++, kind, x: snap(x - w / 2), y: snap(y - h / 2), w, h, text: '' }; if (this.cfg.pub) o.page = this.pid(); this.objs.push(o); this.sel = [o.id]; this.tool = 'select'; }); }
    connect(a, b) { if (a === b || this.conns.some(c => c.from === a && c.to === b)) return; this.op(() => { this.conns.push({ id: 'c' + this.nid++, from: a, to: b, text: '' }); this.sel = []; }); }
    setText(id, t) { const o = this.get(id) || this.conns.find(c => c.id === id); if (o && o.text !== t) this.op(() => { o.text = t; }); }
    remove() { if (!this.sel.length) return; this.op(() => { this.objs = this.objs.filter(o => !this.sel.includes(o.id)); this.conns = this.conns.filter(c => !this.sel.includes(c.id) && this.get(c.from) && this.get(c.to)); this.sel = []; }); }
    selectAll() { this.sel = this.visible().map(o => o.id); this.render(); }
    objsSel() { return this.sel.map(i => this.get(i)).filter(Boolean); }
    // shape data: a named value kept on a shape (for example its owner), shown beside the label
    setData(id, key, val) { const o = this.get(id); if (!o) return this.flash('Select a shape first'); const k = String(key || '').trim(); if (!k) return; this.op(() => { o.data = o.data || {}; o.data[k] = String(val || ''); }); }
    // lanes: group the shapes by their owner, so each swimlane shows one role's steps
    lanes() { const out = {}; this.objs.forEach(o => { const who = (o.data && o.data.owner) || 'Unassigned'; (out[who] = out[who] || []).push(o.text || o.kind); }); return out; }
    // orphans: a step with no connector in or out is a mistake in a flowchart (except a single start or end)
    orphans() { const linked = new Set(); this.conns.forEach(c => { linked.add(c.from); linked.add(c.to); }); return this.objs.filter(o => !linked.has(o.id)).map(o => o.text || o.kind); }
    // pages: add a page to the publication, and move an object onto another page
    addPage() { this.op(() => { this.pages = (this.pages || 1) + 1; }); }
    moveToPage(id, n) { const o = this.get(id); if (!o || o.page === 'm') return this.flash('Select an object on a page first'); const target = Number(n); if (!Number.isInteger(target) || target < 1 || target > this.pages) return this.flash('Choose a page that exists'); this.op(() => { o.page = target; }); }
    // print check: a text box whose text is longer than its box would be cut off when printed
    overflows() { const per = 7.2, lineH = 19; return this.objs.filter(o => o.kind === 'text' && o.text).filter(o => { const perLine = Math.max(1, Math.floor(o.w / per)), lines = Math.ceil(o.text.length / perLine); return lines * lineH > o.h; }).map(o => o.text); }
    align(mode) {
      const s = this.objsSel(); if (s.length < 2) return this.flash('Select two or more objects first (Shift+click, or Ctrl+A)');
      this.op(() => { const l = Math.min(...s.map(o => o.x)), r = Math.max(...s.map(o => o.x + o.w)), t = Math.min(...s.map(o => o.y)), b = Math.max(...s.map(o => o.y + o.h));
        s.forEach(o => { if (mode === 'left') o.x = l; if (mode === 'right') o.x = r - o.w; if (mode === 'center') o.x = Math.round((l + r) / 2 - o.w / 2); if (mode === 'top') o.y = t; if (mode === 'bottom') o.y = b - o.h; if (mode === 'middle') o.y = Math.round((t + b) / 2 - o.h / 2); }); });
    }
    distribute(axis) {
      const s = this.objsSel(); if (s.length < 3) return this.flash('Select three or more objects first');
      this.op(() => { const p = axis === 'h' ? 'x' : 'y', z = axis === 'h' ? 'w' : 'h'; s.sort((a, b) => a[p] - b[p]); const f = s[0], l = s[s.length - 1], gap = (l[p] + l[z] - f[p] - s.reduce((q, o) => q + o[z], 0)) / (s.length - 1); let cur = f[p] + f[z] + gap; for (let i = 1; i < s.length - 1; i++) { s[i][p] = Math.round(cur); cur += s[i][z] + gap; } });
    }
    setMaster(on) { this.op(() => { this.mastering = on; this.sel = []; }); }
    setPage(n) { this.page = n; this.mastering = false; this.sel = []; this.render(); }
    // ----- DOM
    build() {
      const pub = this.cfg.pub, pal = pub ? ['text', 'picture', 'shape'] : ['start', 'process', 'decision'];
      const arr = ['left', 'center', 'right', 'top', 'middle', 'bottom'].map(m => `<button data-al="${m}" title="Align ${m}">Align ${m[0].toUpperCase() + m.slice(1)}</button>`).join('');
      this.app = AppUI.shell(this.root, { name: this.cfg.name, color: this.cfg.color, tabs: pub ? ['File', 'Home', 'Insert', 'Page Design', 'View'] : ['File', 'Home', 'Insert', 'Design', 'View'], on: 1, tip: pub ? 'Shift+click or Ctrl+A to select several' : 'Select a shape and just start typing to label it',
        ribbon: `<div class="grp">${pub ? '' : '<button data-tool="select">↖ Pointer Tool</button><button data-tool="connect">⤳ Connector</button>'}${pub ? '<button data-master>Master Page</button>' : ''}</div><div class="grp">${arr}</div><div class="grp"><button data-dist="h">Distribute Horizontally</button><button data-dist="v">Distribute Vertically</button></div>`,
        body: `<div class="cvw${this.cfg.pub ? '' : ' has-data'}"><div class="cv-pal"><h5>${pub ? 'Objects' : 'Shapes'}</h5>${pal.map(k => `<button data-k="${k}">${LBL[k]}</button>`).join('')}<button data-edittext>✎ Edit text</button>${pub ? '<h5>Pages</h5><div class="cv-pg"></div>' : ''}</div><div class="cv-box" tabindex="0" aria-label="Drawing canvas"><svg class="cv" viewBox="0 0 600 360"></svg></div><aside class="cv-data" aria-label="Shape data"></aside></div>` });
      const $ = s => this.app.querySelector(s); this.svg = $('.cv'); this.box = $('.cv-box'); this.fe = this.box; this.pg = $('.cv-pg');
      $('.app-ribbon').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.al) this.align(d.al); else if (d.dist) this.distribute(d.dist); else if (d.master !== undefined) this.setMaster(!this.mastering); else if (d.tool) { this.tool = d.tool; this.pend = null; this.render(); }
        this.box.focus();
      });
      $('.cv-pal').addEventListener('click', e => { if (e.target.closest('[data-edittext]')) { const sel = this.objsSel()[0]; if (!sel) return this.flash('Select a shape first'); this.startEdit(sel.id); return; } const b = e.target.closest('[data-k]'), p = e.target.closest('[data-p]'), ap = e.target.closest('[data-addpage]'), mv = e.target.closest('[data-movepage]'); if (b) { this.tool = 'place:' + b.dataset.k; this.render(); this.flash('Click the drawing area to place it'); } if (p) this.setPage(+p.dataset.p); if (ap) this.addPage(); if (mv) { const sel = this.objsSel()[0]; if (!sel) return this.flash('Select an object first'); this.moveToPage(sel.id, +mv.dataset.movepage); } });
      const pt = e => { const r = this.svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * 600 / r.width, y: (e.clientY - r.top) * 360 / r.height }; };
      let drag = null;
      this.svg.addEventListener('mousedown', e => {
        if (this.editing && e.detail !== 2) return this.finishEdit(); if (e.detail === 2 && this.editing) return; e.preventDefault(); const p = pt(e), og = e.target.closest('[data-o]'), cg = e.target.closest('[data-c]'); this.box.focus();
        if (og) {
          const id = og.dataset.o, o = this.get(id);
          if (this.tool === 'connect') { if (!this.pend) { this.pend = id; this.sel = [id]; this.render(); } else { const a = this.pend; this.pend = null; this.connect(a, id); } return; }
          if (e.shiftKey) this.sel = this.sel.includes(id) ? this.sel.filter(x => x !== id) : [...this.sel, id]; else if (!this.sel.includes(id)) this.sel = [id];
          drag = { id, dx: p.x - o.x, dy: p.y - o.y, moved: false }; this.render();
        } else if (cg) { this.sel = [cg.dataset.c]; this.render(); }
        else if (this.tool.startsWith('place:')) this.add(this.tool.slice(6), p.x, p.y); else { this.sel = []; this.pend = null; this.render(); }
      });
      this.svg.addEventListener('mousedown', e => { if (this.editing || e.detail !== 2) return; const hit = e.target.closest('[data-o]') || e.target.closest('[data-c]'); if (hit) this.startEdit(hit.dataset.o || hit.dataset.c); }, true);
      this.svg.addEventListener('mousemove', e => { if (!drag) return; const p = pt(e), o = this.get(drag.id); o.x = Math.max(0, p.x - drag.dx); o.y = Math.max(0, p.y - drag.dy); drag.moved = true; this.render(); });
      document.addEventListener('mouseup', () => { if (drag && drag.moved) { const o = this.get(drag.id); o.x = snap(o.x); o.y = snap(o.y); this.steps++; this.render(); this.onChange(this); } drag = null; });
      
      this.box.addEventListener('keydown', e => {
        if (this.editing) return; const k = e.key;
        if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'a') { e.preventDefault(); this.keys++; return this.selectAll(); }
        if (k === 'Delete') { e.preventDefault(); return this.remove(); } if (k === 'Escape') { this.tool = 'select'; this.pend = null; return this.render(); }
        if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && this.sel.length === 1) { e.preventDefault(); this.startEdit(this.sel[0], k); }
      });
    }
    renderMove() { const el = this.app.querySelector('.cv-pal'); if (!el || !this.cfg.pub) return; let row = el.querySelector('.cv-move'); const o = this.objsSel()[0]; if (!row) { row = document.createElement('div'); row.className = 'cv-move'; el.appendChild(row); } row.innerHTML = o && o.page !== 'm' ? '<h5>Move to page</h5>' + Array.from({ length: this.pages }, (_, i) => `<button data-movepage="${i + 1}" class="${o.page === i + 1 ? 'on' : ''}">Page ${i + 1}</button>`).join('') : ''; }
    renderData() {
      const el = this.app.querySelector('.cv-data'); if (!el) return; const o = this.objsSel()[0];
      if (!o) { el.innerHTML = '<h5>Shape data</h5><p class="muted">Select a shape to see and add its data.</p>'; return; }
      const rows = Object.entries(o.data || {}).map(([k, v]) => `<div class="sdr"><b>${k}</b> ${String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</div>`).join('');
      el.innerHTML = AppUI_localise(`<h5>Shape data: ${String(o.text || o.kind).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</h5>${rows || '<p class="muted">No data yet.</p>'}<form class="sdf"><input name="k" placeholder="name, e.g. owner" aria-label="Data name"><input name="v" placeholder="value" aria-label="Data value"><button type="submit">Add</button></form>`);
      const f = el.querySelector('form'); f.addEventListener('submit', e => { e.preventDefault(); const k = f.elements.k.value, v = f.elements.v.value; this.setData(o.id, k, v); });
    }
    orphanNote() { const x = this.orphans(); return x.length ? 'Not connected: ' + x.join(', ') : ''; }
    printNote() { if (!this.cfg.pub || !this.overflows) return ''; const x = this.overflows(); return x.length ? 'Text cut off when printed: ' + x.map(t => '“' + t.slice(0, 24) + '…”').join(', ') : ''; }
    startEdit(id, init) {
      const o = this.get(id), c = this.conns.find(x => x.id === id); if (!o && !c) return; const r = this.svg.getBoundingClientRect(), k = r.width / 600; let cx, cy;
      if (o) { cx = o.x + o.w / 2; cy = o.y + o.h / 2; } else { const a = this.get(c.from), b = this.get(c.to); cx = (a.x + a.w / 2 + b.x + b.w / 2) / 2; cy = (a.y + a.h / 2 + b.y + b.h / 2) / 2; }
      const i = document.createElement('input'); i.className = 'cv-in'; i.value = init !== undefined ? init : (o || c).text || ''; i.style.left = (cx * k - 60) + 'px'; i.style.top = (cy * k - 13) + 'px'; i.setAttribute('aria-label', 'Shape text');
      this.box.appendChild(i); this.editing = { id, i }; i.focus(); setTimeout(() => { if (this.editing && this.editing.i === i) i.focus(); }, 0);
      i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); this.finishEdit(); this.box.focus(); } if (e.key === 'Escape') { this.editing = null; i.remove(); this.box.focus(); } });
      i.addEventListener('blur', () => { if (this.editing && this.editing.i === i) this.finishEdit(); });
    }
    finishEdit() { const ed = this.editing; if (!ed) return; this.editing = null; const v = ed.i.value; ed.i.remove(); this.setText(ed.id, v); this.render(); }
    render() {
      if (!this.root) return; const vis = this.visible(), by = Object.fromEntries(this.objs.map(o => [o.id, o])), vs = new Set(vis.map(o => o.id));
      const clip = (a, b) => { const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by_ = b.y + b.h / 2, dx = bx - ax, dy = by_ - ay; if (!dx && !dy) return [ax, ay]; const t = Math.min(dx ? a.w / 2 / Math.abs(dx) : 9, dy ? a.h / 2 / Math.abs(dy) : 9); return [ax + dx * t, ay + dy * t]; };
      let s = '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#444"/></marker></defs>';
      if (this.mastering) s += '<text x="10" y="18" font-size="12" fill="#a33">Master Page: objects here appear on every page</text>';
      this.conns.filter(c => vs.has(c.from) && vs.has(c.to)).forEach(c => {
        const a = by[c.from], b = by[c.to], [x1, y1] = clip(a, b), [x2, y2] = clip(b, a), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, on = this.sel.includes(c.id);
        s += `<g data-c="${c.id}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? '#0f6cbd' : '#444'}" stroke-width="2" marker-end="url(#ar)"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="14"/>${c.text ? `<rect x="${mx - 4 - c.text.length * 3.4}" y="${my - 9}" width="${c.text.length * 6.8 + 8}" height="16" fill="#fff"/><text x="${mx}" y="${my + 4}" font-size="12" text-anchor="middle">${E(c.text)}</text>` : ''}</g>`;
      });
      vis.forEach(o => {
        const on = this.sel.includes(o.id), st = on ? '#0f6cbd' : '#555', dim = this.cfg.pub && !this.mastering && o.page === 'm' ? ' opacity="0.55"' : '', cx = o.x + o.w / 2, cy = o.y + o.h / 2; let shp;
        if (o.kind === 'decision') shp = `<polygon points="${cx},${o.y} ${o.x + o.w},${cy} ${cx},${o.y + o.h} ${o.x},${cy}" fill="#fff8e1" stroke="${st}" stroke-width="2"/>`;
        else if (o.kind === 'start') shp = `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="${o.h / 2}" fill="#e6f4ea" stroke="${st}" stroke-width="2"/>`;
        else if (o.kind === 'picture') shp = `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="#eef" stroke="${st}" stroke-width="2"/><path d="M${o.x},${o.y} L${o.x + o.w},${o.y + o.h} M${o.x + o.w},${o.y} L${o.x},${o.y + o.h}" stroke="#99a"/>`;
        else if (o.kind === 'text') shp = `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="#fff" stroke="${st}" stroke-width="${on ? 2 : 1}" stroke-dasharray="4 3"/>`;
        else shp = `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${o.kind === 'shape' ? '#cfe3f7' : '#e8eefc'}" stroke="${st}" stroke-width="2"/>`;
        s += `<g data-o="${o.id}"${dim}>${shp}<text x="${cx}" y="${cy + 4}" font-size="${o.kind === 'text' ? 15 : 13}" text-anchor="middle">${E(o.text || (o.kind === 'picture' ? 'Picture' : ''))}</text>${this.pend === o.id ? `<rect x="${o.x - 3}" y="${o.y - 3}" width="${o.w + 6}" height="${o.h + 6}" fill="none" stroke="#c26a1b" stroke-width="2"/>` : ''}</g>`;
      });
      this.svg.innerHTML = AppUI_localise(s);
      this.app.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', this.tool === 'place:' + b.dataset.k));
      this.app.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', this.tool === b.dataset.tool));
      const mb = this.app.querySelector('[data-master]'); if (mb) mb.classList.toggle('on', this.mastering);
      if (this.pg) this.pg.innerHTML = AppUI_localise(Array.from({ length: this.pages }, (_, i) => `<button data-p="${i + 1}" class="${!this.mastering && this.page === i + 1 ? 'on' : ''}">Page ${i + 1}</button>`).join('') + '<button data-addpage>+ Add page</button>');
      this.renderMove(); this.renderData(); const on = this.orphanNote() || this.printNote(); this.app.querySelector('.rd').textContent = on || 'Ready';
      this.app.querySelector('.rd').textContent = this.tool.startsWith('place:') ? 'Click to place' : this.tool === 'connect' ? (this.pend ? 'Click the shape to connect to' : 'Connector tool: click a shape to start') : this.mastering ? 'Master page' : 'Ready';
    }
  }
  class VisioSim extends CanvasSim { constructor(r, o) { super(r, o, { name: 'Drawing1 - Visio', color: '#3955a3' }); } }
  class PublisherSim extends CanvasSim { constructor(r, o) { super(r, o, { name: 'Publication1 - Publisher', color: '#077568', pub: true }); } }
  if (typeof module !== 'undefined') module.exports = { CanvasSim, VisioSim, PublisherSim }; else Object.assign(window, { VisioSim, PublisherSim });
})();
