// PowerPoint-style simulator. The model (slides, master, transitions, animations, notes, sections) works without a browser so it can be tested.
(function () {
  const COLORS = { dark: '#1b2a2f', green: '#1d6f42', blue: '#1f5fa8', red: '#b3261e' };
  const THEMES = { Office: '#ffffff', Forest: '#e7f1e8', Ocean: '#e4eef9', Sunset: '#fbeadf' };
  const LAY = { title: 'Title Slide', content: 'Title and Content', two: 'Two Content', section: 'Section Header', blank: 'Blank' };
  const TRANS = ['None', 'Fade', 'Push', 'Wipe'], EFFECTS = ['None', 'Appear', 'Fade', 'Fly In'], LIVE = ['Home', 'Design', 'Transitions', 'Animations', 'Slide Show', 'View'];
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const lines = s => String(s || '').split('\n').filter(x => x.trim());

  // English labels in the markup are swapped for their translation when drawn; the logic keeps its English keys.
  const PP_WORDS = { 'Add Section': 'pp.addSection', 'Animate the text': 'pp.animateText', 'Apply To All': 'pp.applyAll', 'Click to edit Master text styles': 'pp.masterText', 'Click to edit Master title style': 'pp.masterTitle', 'Close Master View': 'pp.closeMaster', 'Delete': 'pp.delete', 'Duplicate': 'pp.duplicate', 'From Beginning': 'pp.fromBeginning', 'From Current Slide': 'pp.fromCurrent', 'Layout': 'pp.layout', 'Master title color': 'pp.masterColor', 'New Slide': 'pp.newSlide', 'Next': 'pp.next', 'Notes': 'pp.notes', 'One by one': 'pp.oneByOne', 'Presentation1 - PowerPoint': 'pp.windowTitle', 'Previous': 'pp.previous', 'Slide Master': 'pp.slideMaster', 'Themes': 'pp.themes', 'Title color': 'pp.titleColor', 'Transition to this slide': 'pp.transitionTo', 'Home': 'pp.tab.home', 'Insert': 'pp.tab.insert', 'Design': 'pp.tab.design', 'Transitions': 'pp.tab.transitions', 'Animations': 'pp.tab.animations', 'Slide Show': 'pp.tab.show', 'Review': 'pp.tab.review', 'View': 'pp.tab.view', 'File': 'pp.tab.file' };
  const PP_TITLES = { 'Duplicate (Ctrl+D)': 'pp.t.duplicate', 'From Beginning (F5)': 'pp.t.fromBeginning', 'From Current Slide (Shift+F5)': 'pp.t.fromCurrent', 'New Slide (Ctrl+M)': 'pp.t.newSlide', 'Effect Options: By Paragraph': 'pp.t.byPara' };
  const localiseP = html => (window.I18N ? String(html).replace(/>([^<>]+)</g, (m, w) => (PP_WORDS[w.trim()] ? '>' + I18N.t(PP_WORDS[w.trim()]) + '<' : m)).replace(/title="([^"]+)"/g, (m, w) => (PP_TITLES[w] ? 'title="' + I18N.t(PP_TITLES[w]) + '"' : m)) : String(html));
  class SlidesSim {
    constructor(root, o = {}) {
      this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0;
      this.reset(); if (root) this.build();
    }
    reset() { this.slides = []; this.sel = 0; this.master = { titleColor: 'dark' }; this.theme = 'Office'; this.mastering = false; this.tab = 'Home'; this.show = null; this.lastShow = null; }
    load(setup) { this.reset(); this.slides = JSON.parse(JSON.stringify(setup.slides)); this.steps = 0; this.keys = 0; this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    titles() { return this.slides.map(s => s.title); }
    sections() { return this.slides.map((s, i) => (s.section ? { name: s.section, index: i } : null)).filter(Boolean); }
    newSlide(layout) { this.op(() => { this.slides.splice(this.sel + 1, 0, { layout: layout || 'content', title: '', body: '' }); this.sel++; }); }
    duplicate() { this.op(() => { const c = JSON.parse(JSON.stringify(this.slides[this.sel])); delete c.section; this.slides.splice(this.sel + 1, 0, c); this.sel++; }); }
    remove() { if (this.slides.length < 2) return; this.op(() => { this.slides.splice(this.sel, 1); this.sel = Math.min(this.sel, this.slides.length - 1); }); }
    move(from, to) { if (to < 0 || to >= this.slides.length || from === to) return; this.op(() => { const [s] = this.slides.splice(from, 1); this.slides.splice(to, 0, s); this.sel = to; }); }
    setLayout(l) { this.op(() => (this.slides[this.sel].layout = l)); }
    setMasterColor(c) { this.op(() => (this.master.titleColor = c)); }
    setSlideColor(c) { this.op(() => (this.slides[this.sel].titleColor = c)); }
    setTheme(t) { this.op(() => (this.theme = t)); }
    setMaster(on) { this.op(() => (this.mastering = on)); }
    setTransition(e) { this.op(() => { this.slides[this.sel].transition = e === 'None' ? '' : e; }); }
    applyTransitionAll() { const t = this.slides[this.sel].transition || ''; this.op(() => this.slides.forEach(s => (s.transition = t))); }
    setAnim(e) { this.op(() => { if (e === 'None') delete this.slides[this.sel].anim; else this.slides[this.sel].anim = { effect: e, byParagraph: !!(this.slides[this.sel].anim && this.slides[this.sel].anim.byParagraph) }; }); }
    setAnimPara() { const a = this.slides[this.sel].anim; if (!a) return this.flash('Choose an animation effect first'); this.op(() => { a.byParagraph = !a.byParagraph; }); }
    addSection(name) { const n = String(name || '').trim(); if (!n) return this.flash('Type a section name first'); this.op(() => { this.slides[this.sel].section = n; }); }
    startShow(mode) { const from = mode === 'begin' ? 0 : this.sel; this.op(() => { this.show = { idx: from, rev: 0 }; this.lastShow = { from }; }); }
    endShow() { this.show = null; this.render(); }
    showStep(d) {
      const sh = this.show; if (!sh) return; const s = this.slides[sh.idx], para = d > 0 && s.anim && s.anim.byParagraph && s.anim.effect !== 'None' && sh.rev < lines(s.body).length;
      if (para) sh.rev++; else { const n = sh.idx + d; if (n < 0 || n >= this.slides.length) { if (d > 0) return this.endShow(); return; } sh.idx = n; sh.rev = 0; }
      this.render();
    }
    // ----- UI
    build() {
      this.root.innerHTML = localiseP(`<div class="pp"><div class="pp-title"><b>Presentation1 - PowerPoint</b></div>
        <div class="pp-tabs"></div><div class="pp-ribbon"></div>
        <div class="pp-body"><div class="pp-thumbs" tabindex="0" aria-label="Slide thumbnails"></div><div class="pp-stage"><div class="pp-slide"></div></div></div>
        <div class="pp-notes"><label>Notes <textarea data-notes rows="2" placeholder="Click to add notes (only you see these)"></textarea></label></div>
        <div class="pp-status"><span class="rd"></span><span class="hint">Ctrl+M new, Ctrl+D duplicate, Ctrl+Up/Down move, F5 / Shift+F5 slide show</span></div>
        <div class="pp-show" tabindex="0" hidden></div></div>`);
      const $ = s => this.root.querySelector(s);
      this.tabs = $('.pp-tabs'); this.rib = $('.pp-ribbon'); this.th = $('.pp-thumbs'); this.stage = $('.pp-slide'); this.rd = $('.rd'); this.notes = $('[data-notes]'); this.showEl = $('.pp-show');
      this.tabs.addEventListener('click', e => {
        const t = e.target.dataset.tab; if (!t) return;
        if (LIVE.includes(t)) { this.tab = t; this.render(); } else this.flash(`The ${t} tab isn't needed in this lesson`);
      });
      this.rib.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, c = b.dataset.c;
        if (a === 'new') this.newSlide(); else if (a === 'dup') this.duplicate(); else if (a === 'del') this.remove();
        else if (a === 'color') this.setSlideColor(c); else if (a === 'mcolor') this.setMasterColor(c); else if (a === 'theme') this.setTheme(c);
        else if (a === 'master') this.setMaster(true); else if (a === 'closem') this.setMaster(false);
        else if (a === 'trans') this.setTransition(c); else if (a === 'transall') this.applyTransitionAll();
        else if (a === 'anim') this.setAnim(c); else if (a === 'animpara') this.setAnimPara();
        else if (a === 'showb') this.startShow('begin'); else if (a === 'showc') this.startShow('current');
        else if (a === 'sec') this.addSection(this.rib.querySelector('[data-secname]').value);
        if (this.show) this.showEl.focus(); else this.focus();
      });
      this.rib.addEventListener('change', e => { if (e.target.dataset.a === 'layout') this.setLayout(e.target.value); });
      this.rib.addEventListener('focusin', e => { if (e.target.dataset.secname !== undefined) e.target._c = false; });
      this.rib.addEventListener('input', e => { if (e.target.dataset.secname !== undefined && !e.target._c) { e.target._c = true; this.steps++; } });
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
        else if (e.key === 'F5') { e.preventDefault(); this.keys++; this.startShow(e.shiftKey ? 'current' : 'begin'); this.showEl.focus(); }
        else if (e.key === 'Delete') { e.preventDefault(); this.keys++; this.remove(); }
        else if (e.key === 'ArrowUp' && this.sel > 0) { e.preventDefault(); this.sel--; this.render(); }
        else if (e.key === 'ArrowDown' && this.sel < this.slides.length - 1) { e.preventDefault(); this.sel++; this.render(); }
      });
      this.stage.addEventListener('focusin', e => { if (e.target.dataset.f) e.target._counted = false; });
      this.stage.addEventListener('input', e => {
        const el = e.target, f = el.dataset.f; if (!f) return;
        if (!el._counted) { el._counted = true; this.steps++; }
        this.slides[this.sel][f] = el.innerText; this.renderThumbs(); this.onChange(this);
      });
      this.notes.addEventListener('focus', () => (this.notes._c = false));
      this.notes.addEventListener('input', () => { if (!this.notes._c) { this.notes._c = true; this.steps++; } this.slides[this.sel].notes = this.notes.value; this.onChange(this); });
      this.showEl.addEventListener('click', e => { const b = e.target.closest('[data-sh]'); if (b) { if (b.dataset.sh === 'end') this.endShow(); else this.showStep(b.dataset.sh === 'next' ? 1 : -1); } else this.showStep(1); });
      this.showEl.addEventListener('keydown', e => {
        if (e.key === 'Escape') { this.endShow(); this.focus(); } else if (['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); this.showStep(1); } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); this.showStep(-1); }
      });
    }
    focus() { if (this.th) this.th.focus(); }
    flash(m) { if (!this.rd) return; this.rd.textContent = m; clearTimeout(this._t); this._t = setTimeout(() => this.status(), 1800); }
    status() { if (this.rd) this.rd.textContent = this.mastering ? 'Slide Master view' : `Slide ${this.sel + 1} of ${this.slides.length}`; }
    render() { if (!this.root) return; this.renderRibbon(); this.renderThumbs(); this.renderStage(); this.renderNotes(); this.renderShow(); this.status(); }
    renderRibbon() {
      this.tabs.innerHTML = ['File', 'Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'].map(t => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${window.I18N ? I18N.t(PP_WORDS[t] || t) : t}</button>`).join('');
      const sw = a => Object.keys(COLORS).map(c => `<button data-a="${a}" data-c="${c}" title="${c}" style="color:${COLORS[c]}"><b>A</b> ${c}</button>`).join('');
      const s = this.slides[this.sel] || {}; let h;
      if (this.mastering) h = `<div class="grp"><span class="lbl">Master title color</span>${sw('mcolor')}</div><div class="grp"><button data-a="closem">Close Master View</button></div>`;
      else if (this.tab === 'Design') h = `<div class="grp"><span class="lbl">Themes</span>${Object.keys(THEMES).map(t => `<button data-a="theme" data-c="${t}" class="${t === this.theme ? 'on' : ''}">${t}</button>`).join('')}</div>`;
      else if (this.tab === 'View') h = `<div class="grp"><button data-a="master">Slide Master</button></div>`;
      else if (this.tab === 'Transitions') h = `<div class="grp"><span class="lbl">Transition to this slide</span>${TRANS.map(t => `<button data-a="trans" data-c="${t}" class="${(s.transition || 'None') === t ? 'on' : ''}">${t}</button>`).join('')}</div><div class="grp"><button data-a="transall">Apply To All</button></div>`;
      else if (this.tab === 'Animations') h = `<div class="grp"><span class="lbl">Animate the text</span>${EFFECTS.map(t => `<button data-a="anim" data-c="${t}" class="${((s.anim && s.anim.effect) || 'None') === t ? 'on' : ''}">${t}</button>`).join('')}</div><div class="grp"><button data-a="animpara" class="${s.anim && s.anim.byParagraph ? 'on' : ''}" title="Effect Options: By Paragraph">One by one</button></div>`;
      else if (this.tab === 'Slide Show') h = `<div class="grp"><button data-a="showb" title="From Beginning (F5)">From Beginning</button><button data-a="showc" title="From Current Slide (Shift+F5)">From Current Slide</button></div>`;
      else h = `<div class="grp"><button data-a="new" title="New Slide (Ctrl+M)">New Slide</button><button data-a="dup" title="Duplicate (Ctrl+D)">Duplicate</button><button data-a="del" title="Delete">Delete</button></div>
        <div class="grp"><label>Layout <select data-a="layout">${Object.entries(LAY).map(([k, v]) => `<option value="${k}" ${s.layout === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
        <div class="grp"><input data-secname placeholder="Section name" size="12" aria-label="Section name"><button data-a="sec">Add Section</button></div>
        <div class="grp"><span class="lbl">Title color</span>${sw('color')}</div>`;
      this.rib.innerHTML = h;
    }
    titleColor(s) { return COLORS[s.titleColor || this.master.titleColor]; }
    renderThumbs() {
      this.th.innerHTML = this.slides.map((s, i) => `${s.section ? `<div class="sec-h">▾ ${esc(s.section)}</div>` : ''}<div class="th ${i === this.sel && !this.mastering ? 'on' : ''}" draggable="true" data-i="${i}"><span class="n">${i + 1}</span><div class="mini" style="background:${THEMES[this.theme]}"><b style="color:${this.titleColor(s)}">${esc(s.title) || '&nbsp;'}</b></div></div>`).join('');
    }
    renderStage() {
      const s = this.slides[this.sel]; this.stage.style.background = THEMES[this.theme];
      if (this.mastering) { this.stage.innerHTML = `<div class="ph t" style="color:${COLORS[this.master.titleColor]}">Click to edit Master title style</div><div class="ph b">Click to edit Master text styles</div>`; return; }
      if (!s || s.layout === 'blank') { this.stage.innerHTML = ''; return; }
      const cover = s.layout === 'title' ? 'cover' : s.layout === 'section' ? 'sec' : '', ph = (f, t, c = '') => `<div class="ph b ${c}" contenteditable="true" data-f="${f}" data-ph="${t}">${esc(s[f] || '')}</div>`;
      const title = `<div class="ph t ${cover}" contenteditable="true" data-f="title" data-ph="Click to add title" style="color:${this.titleColor(s)}">${esc(s.title)}</div>`;
      this.stage.innerHTML = title + (s.layout === 'two' ? `<div class="cols">${ph('body', 'Click to add text')}${ph('body2', 'Click to add text')}</div>` : ph('body', `Click to add ${s.layout === 'title' || s.layout === 'section' ? 'subtitle' : 'text'}`, cover));
    }
    renderNotes() { const s = this.slides[this.sel]; if (document.activeElement !== this.notes) this.notes.value = (s && s.notes) || ''; }
    renderShow() {
      const sh = this.show; this.showEl.hidden = !sh; if (!sh) return; const s = this.slides[sh.idx], an = s.anim && s.anim.effect !== 'None' ? s.anim : null, ls = s.body ? String(s.body).split('\n') : [];
      const body = an && an.byParagraph ? ls.filter(x => x.trim()).slice(0, sh.rev) : ls, cover = s.layout === 'title' ? 'cover' : s.layout === 'section' ? 'sec' : '';
      this.showEl.innerHTML = `<div class="sh-slide" style="background:${THEMES[this.theme]}"><div class="ph t ${cover}" style="color:${this.titleColor(s)}">${esc(s.title)}</div>${s.layout === 'two' ? `<div class="cols"><div class="ph b">${esc(s.body || '')}</div><div class="ph b">${esc(s.body2 || '')}</div></div>` : s.layout === 'blank' ? '' : `<div class="ph b ${cover}">${body.map(esc).join('\n')}</div>`}${s.transition ? `<span class="sh-badge">Transition: ${s.transition}</span>` : ''}${an ? `<span class="sh-badge">Animation: ${an.effect}${an.byParagraph ? ', one by one' : ''}</span>` : ''}</div><div class="sh-bar"><button data-sh="prev">Previous</button><span>Slide ${sh.idx + 1} of ${this.slides.length}</span><button data-sh="next">Next</button><button data-sh="end">End show (Esc)</button></div>`;
    }
  }
  if (typeof module !== 'undefined') module.exports = SlidesSim; else window.SlidesSim = SlidesSim;
})();
