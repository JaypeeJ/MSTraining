// OneNote-style simulator: notebook > sections > pages, tags, and search across everything.
(function () {
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const plain = h => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  class OneNoteSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.sections = []; this.cur = [0, 0]; this.q = ''; if (root) this.build(); }
    load(setup) { this.sections = JSON.parse(JSON.stringify(setup.sections)); this.cur = setup.cur || [0, 0]; this.q = ''; this.steps = 0; this.keys = 0; this.app.close(); this.search.value = ''; this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    curPage() { const s = this.sections[this.cur[0]]; return s && s.pages[this.cur[1]]; }
    section(name) { return this.sections.find(s => s.name === name); }
    tags() { const d = new DOMParser().parseFromString('<body>' + ((this.curPage() || {}).html || '') + '</body>', 'text/html'); return [...d.querySelectorAll('p[data-tag]')].map(p => ({ tag: p.dataset.tag, text: p.textContent.trim() })); }
    addSection(name) { const n = name.trim(); if (!n) return; this.op(() => { this.sections.push({ name: n, pages: [{ title: '', html: '<p><br></p>' }] }); this.cur = [this.sections.length - 1, 0]; }); }
    addPage() { this.op(() => { const s = this.sections[this.cur[0]]; s.pages.push({ title: '', html: '<p><br></p>' }); this.cur = [this.cur[0], s.pages.length - 1]; }); }
    results() { const q = this.q.trim().toLowerCase(); if (!q) return []; const r = []; this.sections.forEach((s, i) => s.pages.forEach((p, j) => { if ((p.title + ' ' + plain(p.html)).toLowerCase().includes(q)) r.push([i, j]); })); return r; }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Work Notebook - OneNote', color: '#7719aa', tabs: ['File', 'Home', 'Insert', 'Draw', 'View'], on: 1, tip: 'Desktop OneNote: Ctrl+1 To Do, Ctrl+2 Important, Ctrl+3 Question',
        ribbon: `<div class="grp"><button data-a="sec">+ New Section</button><button data-a="page">+ Add Page</button></div><div class="grp"><button data-t="todo">☐ To Do</button><button data-t="important">★ Important</button><button data-t="question">? Question</button></div><div class="grp"><input class="on-q" placeholder="Search all notebooks" aria-label="Search"></div>`,
        body: `<div class="onx"><div class="on-sec"></div><div class="on-wrap"><div class="on-pg"><div class="on-title" contenteditable="true" data-ph="Title" aria-label="Page title"></div><div class="on-body" contenteditable="true" aria-label="Page"></div></div><div class="on-pages"></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.search = $('.on-q'); this.title = $('.on-title'); this.body = $('.on-body'); this.pages = $('.on-pages');
      document.execCommand('defaultParagraphSeparator', false, 'p');
      $('.app-ribbon').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
      $('.app-ribbon').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'page') this.addPage();
        else if (b.dataset.a === 'sec') { this.app.dialog('<h4>New section</h4><label>Section name<input name="n" maxlength="40"></label><div><button class="primary" data-ok>OK</button> <button data-close>Cancel</button></div>'); }
        else if (b.dataset.t) this.tag(b.dataset.t);
      });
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
    renderNav() {
      this.app.querySelector('.on-sec').innerHTML = this.sections.map((s, i) => `<div class="stab ${i === this.cur[0] ? 'on' : ''}" data-s="${i}">${E(s.name)}</div>`).join('');
      if (this.q.trim()) { const r = this.results(); this.pages.innerHTML = `<h5>Results (${r.length})</h5>` + (r.map(([i, j]) => `<div class="pgi" data-p="${i},${j}"><b>${E(this.sections[i].pages[j].title || 'Untitled page')}</b><small>${E(this.sections[i].name)}</small></div>`).join('') || '<p class="empty">No results</p>'); }
      else this.pages.innerHTML = (this.sections[this.cur[0]] ? this.sections[this.cur[0]].pages : []).map((p, j) => `<div class="pgi ${j === this.cur[1] ? 'on' : ''}" data-p="${this.cur[0]},${j}">${E(p.title || 'Untitled page')}</div>`).join('');
    }
    render() {
      if (!this.root) return; this.renderNav(); const p = this.curPage();
      if (document.activeElement !== this.title) this.title.textContent = p ? p.title : '';
      this.body.innerHTML = p ? p.html : ''; this.app.querySelector('.rd').textContent = p ? `${this.sections[this.cur[0]].name} › ${p.title || 'Untitled page'}` : 'Ready';
    }
  }
  window.OneNoteSim = OneNoteSim;
})();
