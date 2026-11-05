// PowerPoint-style simulator. The model (slides, master) works without a browser so it can be tested.
(function () {
  const COLORS = { dark: '#1b2a2f', green: '#1d6f42', blue: '#1f5fa8', red: '#b3261e' };
  const THEMES = { Office: '#ffffff', Forest: '#e7f1e8', Ocean: '#e4eef9', Sunset: '#fbeadf' };
  const LAY = { title: 'Title Slide', content: 'Title and Content', blank: 'Blank' };
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  class SlidesSim {
    constructor(root, o = {}) {
      this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0;
      this.reset(); if (root) this.build();
    }
    reset() { this.slides = []; this.sel = 0; this.master = { titleColor: 'dark' }; this.theme = 'Office'; this.mastering = false; this.tab = 'Home'; }
    load(setup) { this.reset(); this.slides = JSON.parse(JSON.stringify(setup.slides)); this.steps = 0; this.keys = 0; this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    titles() { return this.slides.map(s => s.title); }
    newSlide(layout) { this.op(() => { this.slides.splice(this.sel + 1, 0, { layout: layout || 'content', title: '', body: '' }); this.sel++; }); }
    duplicate() { this.op(() => { this.slides.splice(this.sel + 1, 0, { ...this.slides[this.sel] }); this.sel++; }); }
    remove() { if (this.slides.length < 2) return; this.op(() => { this.slides.splice(this.sel, 1); this.sel = Math.min(this.sel, this.slides.length - 1); }); }
    move(from, to) { if (to < 0 || to >= this.slides.length || from === to) return; this.op(() => { const [s] = this.slides.splice(from, 1); this.slides.splice(to, 0, s); this.sel = to; }); }
    setLayout(l) { this.op(() => (this.slides[this.sel].layout = l)); }
    setMasterColor(c) { this.op(() => (this.master.titleColor = c)); }
    setSlideColor(c) { this.op(() => (this.slides[this.sel].titleColor = c)); }
    setTheme(t) { this.op(() => (this.theme = t)); }
    setMaster(on) { this.op(() => (this.mastering = on)); }
    // ----- UI
    build() {
      this.root.innerHTML = `<div class="pp"><div class="pp-title"><b>Presentation1 - PowerPoint</b></div>
        <div class="pp-tabs"></div><div class="pp-ribbon"></div>
        <div class="pp-body"><div class="pp-thumbs" tabindex="0" aria-label="Slide thumbnails"></div><div class="pp-stage"><div class="pp-slide"></div></div></div>
        <div class="pp-status"><span class="rd"></span><span class="hint">Tip: Ctrl+M new slide, Ctrl+D duplicate, Ctrl+Up/Down move</span></div></div>`;
      const $ = s => this.root.querySelector(s);
      this.tabs = $('.pp-tabs'); this.rib = $('.pp-ribbon'); this.th = $('.pp-thumbs'); this.stage = $('.pp-slide'); this.rd = $('.rd');
      this.tabs.addEventListener('click', e => {
        const t = e.target.dataset.tab; if (!t) return;
        if (['Home', 'Design', 'View'].includes(t)) { this.tab = t; this.render(); } else this.flash(`The ${t} tab isn't needed in this lesson`);
      });
      this.rib.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, c = b.dataset.c;
        if (a === 'new') this.newSlide(); else if (a === 'dup') this.duplicate(); else if (a === 'del') this.remove();
        else if (a === 'color') this.setSlideColor(c); else if (a === 'mcolor') this.setMasterColor(c); else if (a === 'theme') this.setTheme(c);
        else if (a === 'master') this.setMaster(true); else if (a === 'closem') this.setMaster(false);
        this.focus();
      });
      this.rib.addEventListener('change', e => { if (e.target.dataset.a === 'layout') this.setLayout(e.target.value); });
      this.th.addEventListener('click', e => { const t = e.target.closest('.th'); if (t) { this.sel = +t.dataset.i; this.mastering = false; this.render(); } });
      let from = null;
      this.th.addEventListener('dragstart', e => { const t = e.target.closest('.th'); if (t) { from = +t.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); } });
      this.th.addEventListener('dragover', e => e.preventDefault());
      this.th.addEventListener('drop', e => { e.preventDefault(); const t = e.target.closest('.th'); if (t && from !== null) this.move(from, +t.dataset.i); from = null; });
      this.th.addEventListener('keydown', e => {
        const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey;
        if (m && e.key === 'ArrowUp') { e.preventDefault(); this.keys++; this.move(this.sel, this.sel - 1); }
        else if (m && e.key === 'ArrowDown') { e.preventDefault(); this.keys++; this.move(this.sel, this.sel + 1); }
        else if (m && k === 'd') { e.preventDefault(); this.keys++; this.duplicate(); }
        else if (m && k === 'm') { e.preventDefault(); this.keys++; this.newSlide(); }
        else if (e.key === 'Delete') { e.preventDefault(); this.keys++; this.remove(); }
        else if (e.key === 'ArrowUp' && this.sel > 0) { e.preventDefault(); this.sel--; this.render(); }
        else if (e.key === 'ArrowDown' && this.sel < this.slides.length - 1) { e.preventDefault(); this.sel++; this.render(); }
      });
      this.stage.addEventListener('focusin', e => { if (e.target.dataset.f) e.target._counted = false; });
      this.stage.addEventListener('input', e => {
        const el = e.target, f = el.dataset.f; if (!f) return;
        if (!el._counted) { el._counted = true; this.steps++; }
        this.slides[this.sel][f] = el.textContent; this.renderThumbs(); this.onChange(this);
      });
    }
    focus() { this.th.focus(); }
    flash(m) { this.rd.textContent = m; clearTimeout(this._t); this._t = setTimeout(() => this.status(), 1800); }
    status() { this.rd.textContent = this.mastering ? 'Slide Master view' : `Slide ${this.sel + 1} of ${this.slides.length}`; }
    render() { if (!this.root) return; this.renderRibbon(); this.renderThumbs(); this.renderStage(); this.status(); }
    renderRibbon() {
      this.tabs.innerHTML = ['File', 'Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'].map(t => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${t}</button>`).join('');
      const sw = (a, extra) => Object.keys(COLORS).map(c => `<button data-a="${a}" data-c="${c}" title="${c}" style="color:${COLORS[c]}"><b>A</b> ${c}</button>`).join('');
      let h;
      if (this.mastering) h = `<div class="grp"><span class="lbl">Master title color</span>${sw('mcolor')}</div><div class="grp"><button data-a="closem">Close Master View</button></div>`;
      else if (this.tab === 'Design') h = `<div class="grp"><span class="lbl">Themes</span>${Object.keys(THEMES).map(t => `<button data-a="theme" data-c="${t}" class="${t === this.theme ? 'on' : ''}">${t}</button>`).join('')}</div>`;
      else if (this.tab === 'View') h = `<div class="grp"><button data-a="master">Slide Master</button></div>`;
      else h = `<div class="grp"><button data-a="new" title="New Slide (Ctrl+M)">New Slide</button><button data-a="dup" title="Duplicate (Ctrl+D)">Duplicate</button><button data-a="del" title="Delete">Delete</button></div>
        <div class="grp"><label>Layout <select data-a="layout">${Object.entries(LAY).map(([k, v]) => `<option value="${k}" ${this.slides[this.sel] && this.slides[this.sel].layout === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
        <div class="grp"><span class="lbl">Title color</span>${sw('color')}</div>`;
      this.rib.innerHTML = h;
    }
    titleColor(s) { return COLORS[s.titleColor || this.master.titleColor]; }
    renderThumbs() {
      this.th.innerHTML = this.slides.map((s, i) => `<div class="th ${i === this.sel && !this.mastering ? 'on' : ''}" draggable="true" data-i="${i}"><span class="n">${i + 1}</span><div class="mini" style="background:${THEMES[this.theme]}"><b style="color:${this.titleColor(s)}">${esc(s.title) || '&nbsp;'}</b></div></div>`).join('');
    }
    renderStage() {
      const s = this.slides[this.sel]; this.stage.style.background = THEMES[this.theme];
      if (this.mastering) { this.stage.innerHTML = `<div class="ph t" style="color:${COLORS[this.master.titleColor]}">Click to edit Master title style</div><div class="ph b">Click to edit Master text styles</div>`; return; }
      if (!s || s.layout === 'blank') { this.stage.innerHTML = ''; return; }
      const cls = s.layout === 'title' ? 'cover' : '';
      this.stage.innerHTML = `<div class="ph t ${cls}" contenteditable="true" data-f="title" data-ph="Click to add title" style="color:${this.titleColor(s)}">${esc(s.title)}</div><div class="ph b ${cls}" contenteditable="true" data-f="body" data-ph="Click to add ${s.layout === 'title' ? 'subtitle' : 'text'}">${esc(s.body)}</div>`;
    }
  }
  if (typeof module !== 'undefined') module.exports = SlidesSim; else window.SlidesSim = SlidesSim;
})();
