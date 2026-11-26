// OneNote-style simulator: notebook > sections > pages, tags, and search across everything.
(function () {
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const plain = h => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  // English labels in the markup are swapped for their translation when drawn; the logic keeps its English keys.
  const ON_WORDS = { "+ Add Page": "on.addPage", "+ New Section": "on.newSection", "? Question": "on.question", "Cancel": "on.cancel", "Delete page": "on.deletePage", "Insert link": "on.insertLink", "Link to a page": "on.linkToPage", "Name or email": "on.nameOrEmail", "New section": "on.newSectionT", "No results": "on.noResults", "OK": "on.ok", "Page": "on.page", "Rename": "on.rename", "Section name": "on.sectionName", "Share": "on.share", "Share this page": "on.shareThis", "Title": "on.title", "★ Important": "on.important", "☐ To Do": "on.todo", "👥 Share": "on.shareBtn", "🔗 Link Page": "on.linkPage", "Search all notebooks": "on.searchAll", "ana@example.com": "on.emailEx", "Page title": "on.pageTitle", "Search": "on.search", "Link to another page": "on.linkAnother", "Give the page a title": "on.needTitle", "A section needs at least one page": "on.needOnePage", "Choose a page to link to": "on.chooseLink", "A page cannot link to itself": "on.noSelfLink", "Type a name or email to share with": "on.typeName", "Click in a line first": "on.clickFirst", "Work Notebook - OneNote": "on.windowTitle", "Results": "on.results", "Untitled page": "on.untitled", "Show on this page": "on.onThisPage", "Link": "on.link" };
  const localiseN = html => (window.I18N ? String(html).replace(/>([^<>]+)</g, (m, w) => { const k = w.trim(); return ON_WORDS[k] ? '>' + I18N.t(ON_WORDS[k]) + '<' : m; }).replace(/(placeholder|title|aria-label)="([^"]+)"/g, (m, a, v) => (ON_WORDS[v] ? a + '="' + I18N.t(ON_WORDS[v]) + '"' : m)) : String(html));
  class OneNoteSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.sections = []; this.cur = [0, 0]; this.q = ''; if (root) this.build(); }
    load(setup) { this.sections = JSON.parse(JSON.stringify(setup.sections)); this.cur = setup.cur || [0, 0]; this.q = ''; this.steps = 0; this.keys = 0; if (this.root) { this.app.close(); this.search.value = ''; } this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    flash(m) { if (this.app) this.app.flash(m); }
    curPage() { const s = this.sections[this.cur[0]]; return s && s.pages[this.cur[1]]; }
    section(name) { return this.sections.find(s => s.name === name); }
    tags() { const d = new DOMParser().parseFromString('<body>' + ((this.curPage() || {}).html || '') + '</body>', 'text/html'); return [...d.querySelectorAll('p[data-tag]')].map(p => ({ tag: p.dataset.tag, text: p.textContent.trim() })); }
    renamePage(i, j, title) { const t = String(title || '').trim(); const pg = this.sections[i] && this.sections[i].pages[j]; if (!pg) return; if (!t) return this.flash('Give the page a title'); this.op(() => { pg.title = t; }); }
    deletePage(i, j) { const s = this.sections[i]; if (!s || !s.pages[j]) return; if (s.pages.length < 2) return this.flash('A section needs at least one page'); this.op(() => { s.pages.splice(j, 1); this.cur = [i, Math.min(j, s.pages.length - 1)]; }); }
    linkPage(fromI, fromJ, toI, toJ) { const from = this.sections[fromI] && this.sections[fromI].pages[fromJ], to = this.sections[toI] && this.sections[toI].pages[toJ]; if (!from || !to) return this.flash('Choose a page to link to'); if (from === to) return this.flash('A page cannot link to itself'); this.op(() => { from.links = from.links || []; const id = toI + ',' + toJ; if (!from.links.includes(id)) from.links.push(id); }); }
    sharePage(i, j, who) { const pg = this.sections[i] && this.sections[i].pages[j]; if (!pg) return; const w = String(who || '').trim(); if (!w) return this.flash('Type a name or email to share with'); this.op(() => { pg.shared = pg.shared || []; if (!pg.shared.includes(w)) pg.shared.push(w); }); }
    pageRef(i, j) { const s = this.sections[i], p = s && s.pages[j]; return p ? { section: s.name, title: p.title || 'Untitled page' } : null; }
    addSection(name) { const n = name.trim(); if (!n) return; this.op(() => { this.sections.push({ name: n, pages: [{ title: '', html: '<p><br></p>' }] }); this.cur = [this.sections.length - 1, 0]; }); }
    addPage() { this.op(() => { const s = this.sections[this.cur[0]]; s.pages.push({ title: '', html: '<p><br></p>' }); this.cur = [this.cur[0], s.pages.length - 1]; }); }
    results() { const q = this.q.trim().toLowerCase(); if (!q) return []; const r = []; this.sections.forEach((s, i) => s.pages.forEach((p, j) => { if ((p.title + ' ' + plain(p.html)).toLowerCase().includes(q)) r.push([i, j]); })); return r; }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Work Notebook - OneNote', color: '#7719aa', tabs: ['File', 'Home', 'Insert', 'Draw', 'View'], on: 1, tip: 'Desktop OneNote: Ctrl+1 To Do, Ctrl+2 Important, Ctrl+3 Question',
        ribbon: `<div class="grp"><button data-a="sec">+ New Section</button><button data-a="page">+ Add Page</button></div><div class="grp"><button data-t="todo">☐ To Do</button><button data-t="important">★ Important</button><button data-t="question">? Question</button></div><div class="grp"><button data-a="link" title="Link to another page">🔗 Link Page</button><button data-a="share" title="Share this page">👥 Share</button></div><div class="grp"><input class="on-q" placeholder="Search all notebooks" aria-label="Search"></div>`,
        body: `<div class="onx"><div class="on-sec"></div><div class="on-wrap"><div class="on-pg"><div class="on-title" contenteditable="true" data-ph="Title" aria-label="Page title"></div><div class="on-body" contenteditable="true" aria-label="Page"></div></div><div class="on-pages"></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.search = $('.on-q'); this.title = $('.on-title'); this.body = $('.on-body'); this.pages = $('.on-pages');
      document.execCommand('defaultParagraphSeparator', false, 'p');
      $('.app-ribbon').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
      $('.app-ribbon').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'page') this.addPage();
        else if (b.dataset.a === 'link') this.openLink();
        else if (b.dataset.a === 'share') this.openShare();
        else if (b.dataset.a === 'sec') { this.app.dialog(localiseN('<h4>New section</h4><label>Section name<input name="n" maxlength="40"></label><div><button class="primary" data-ok>OK</button> <button data-close>Cancel</button></div>')); }
        else if (b.dataset.t) this.tag(b.dataset.t);
      });
      this.app.querySelector('.app-dlg').addEventListener('click', e => { if (e.target.closest('[data-link]')) { const v = this.app.querySelector('.app-dlg [name=lt]').value.split(','); this.app.close(); this.linkPage(this.cur[0], this.cur[1], +v[0], +v[1]); } if (e.target.closest('[data-share]')) { const w = this.app.querySelector('.app-dlg [name=sw]').value; this.app.close(); this.sharePage(this.cur[0], this.cur[1], w); } });
      this.pages.addEventListener('contextmenu', e => { const t = e.target.closest('[data-p]'); if (!t) return; e.preventDefault(); const [i, j] = t.dataset.p.split(',').map(Number); this.openPageMenu(i, j); });
      this.app.querySelector('.app-dlg').addEventListener('click', e => { if (e.target.closest('[data-rename]')) { const i = +e.target.closest('[data-rename]').dataset.i, j = +e.target.closest('[data-rename]').dataset.j, v = this.app.querySelector('.app-dlg [name=nt]').value; this.app.close(); this.renamePage(i, j, v); } if (e.target.closest('[data-delpage]')) { const i = +e.target.closest('[data-delpage]').dataset.i, j = +e.target.closest('[data-delpage]').dataset.j; this.app.close(); this.deletePage(i, j); } });
      this.app.querySelector('.app-dlg').addEventListener('click', e => { if (e.target.closest('[data-ok]')) { const v = this.app.querySelector('.app-dlg [name=n]').value; this.app.close(); this.addSection(v); } });
      this.app.querySelector('.app-dlg').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = this.app.querySelector('[data-ok]'); if (b) b.click(); } });
      $('.on-sec').addEventListener('click', e => { const t = e.target.closest('[data-s]'); if (t) { this.cur = [+t.dataset.s, 0]; this.render(); } });
      this.pages.addEventListener('click', e => {
        const t = e.target.closest('[data-p]'); if (!t) return; const [i, j] = t.dataset.p.split(',').map(Number);
        if (this.q) this.op(() => { this.cur = [i, j]; this.q = ''; this.search.value = ''; }); else { this.cur = [i, j]; this.render(); }
      });
      this.title.addEventListener('input', () => { const p = this.curPage(); if (p) { p.title = this.title.textContent; this.renderNav(); this.onChange(this); } });
      this.body.addEventListener('input', () => { const p = this.curPage(); if (p) { p.html = this.body.innerHTML; this.onChange(this); } });
      this.title.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.body.focus(); } });
      this.search.addEventListener('input', () => { if (!this._s) { this._s = true; this.steps++; } this.q = this.search.value; if (!this.q) this._s = false; this.renderNav(); this.onChange(this); });
    }
    tag(t) {
      const p = this.curPage(); if (!p) return; const sel = getSelection(); let n = sel.anchorNode; while (n && n !== this.body && !(n.nodeType === 1 && n.tagName === 'P')) n = n.parentNode;
      if (!n || n === this.body) return this.app.flash('Click in a line first');
      this.op(() => { n.dataset.tag === t ? n.removeAttribute('data-tag') : (n.dataset.tag = t); p.html = this.body.innerHTML; });
    }
    focus() { this.body.focus(); }
    openLink() {
      this.steps++; const opts = this.sections.flatMap((sec, i) => sec.pages.map((p, j) => (i === this.cur[0] && j === this.cur[1]) ? '' : `<option value="${i},${j}">${E(sec.name)} › ${E(p.title || 'Untitled page')}</option>`)).join('');
      this.app.dialog(localiseN(`<h4>Link to a page</h4><label>Page<select name="lt">${opts}</select></label><div><button class="primary" data-link>Insert link</button> <button data-close>Cancel</button></div>`));
    }
    openShare() { this.steps++; this.app.dialog(localiseN(`<h4>Share this page</h4><label>Name or email<input name="sw" placeholder="ana@example.com"></label><div><button class="primary" data-share>Share</button> <button data-close>Cancel</button></div>`)); }
    openPageMenu(i, j) {
      const p = this.sections[i].pages[j]; this.steps++;
      this.app.dialog(localiseN(`<h4>${E(p.title || 'Untitled page')}</h4><label>Title<input name="nt" value="${E(p.title)}"></label><div><button class="primary" data-rename data-i="${i}" data-j="${j}">Rename</button> <button data-delpage data-i="${i}" data-j="${j}">Delete page</button> <button data-close>Cancel</button></div>`));
    }
    renderNav() {
      this.app.querySelector('.on-sec').innerHTML = localiseN(this.sections.map((s, i) => `<div class="stab ${i === this.cur[0] ? 'on' : ''}" data-s="${i}">${E(s.name)}</div>`).join(''));
      if (this.q.trim()) { const r = this.results(); this.pages.innerHTML = `<h5>Results (${r.length})</h5>` + (r.map(([i, j]) => `<div class="pgi" data-p="${i},${j}"><b>${E(this.sections[i].pages[j].title || 'Untitled page')}</b><small>${E(this.sections[i].name)}</small></div>`).join('') || '<p class="empty">No results</p>'); }
      else this.pages.innerHTML = (this.sections[this.cur[0]] ? this.sections[this.cur[0]].pages : []).map((p, j) => `<div class="pgi ${j === this.cur[1] ? 'on' : ''}" data-p="${this.cur[0]},${j}">${E(p.title || 'Untitled page')}</div>`).join('');
    }
    render() {
      if (!this.root) return; this.renderNav(); const p = this.curPage();
      if (document.activeElement !== this.title) this.title.textContent = p ? p.title : '';
      this.body.innerHTML = p ? p.html : ''; if (p && (p.links || p.shared)) this.body.insertAdjacentHTML('beforeend', `<div class="on-meta">${(p.links || []).map(id => { const [a, b] = id.split(',').map(Number), r = this.pageRef(a, b); return r ? `<span class="on-link">🔗 ${E(r.section)} › ${E(r.title)}</span>` : ''; }).join('')}${p.shared && p.shared.length ? `<span class="on-share">👥 Shared with ${p.shared.map(E).join(', ')}</span>` : ''}</div>`); this.app.querySelector('.rd').textContent = p ? `${this.sections[this.cur[0]].name} › ${p.title || 'Untitled page'}` : 'Ready';
    }
  }
  if (typeof module !== 'undefined') module.exports = OneNoteSim; else window.OneNoteSim = OneNoteSim;
})();
