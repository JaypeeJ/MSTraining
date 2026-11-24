// Word-style simulator: a real editable page with Home, Insert, References and Review tabs
// (styles, lists, alignment, tables, header and footer, table of contents, comments, Find and Replace).
(function () {
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  // English labels in the markup are swapped for their translation when drawn; the logic keeps its English keys.
  const WORDS = { 'Cancel': 'wd.cancel', 'Center': 'wd.center', 'Close': 'wd.close', 'Comment': 'wd.comment', 'Contents': 'wd.contents', 'Delete': 'wd.delete', 'Find and Replace': 'wd.findReplace', 'Find what': 'wd.findWhat', 'Footer': 'wd.footer', 'Header': 'wd.header', 'Heading 1': 'wd.h1', 'Heading 2': 'wd.h2', 'Insert Table': 'wd.insertTable', 'Justify': 'wd.justify', 'Left': 'wd.left', 'New Comment': 'wd.newComment', 'Normal': 'wd.normal', 'Number of columns': 'wd.cols', 'Number of rows': 'wd.rows', 'OK': 'wd.ok', 'Page Number': 'wd.pageNumber', 'Post': 'wd.post', 'Replace': 'wd.replace', 'Replace All': 'wd.replaceAll', 'Replace with': 'wd.replaceWith', 'Right': 'wd.right', 'Table of Contents': 'wd.toc', 'Undo': 'wd.undo', 'Update Table': 'wd.updateToc', 'Numbering': 'wd.numbering', 'Bullets': 'wd.bullets', 'Document1 - Word': 'wd.windowTitle', 'Ready': 'wd.ready' };
  const TITLES = { 'Align Left': 'wd.t.alignLeft', 'Align Right': 'wd.t.alignRight', 'Bold (Ctrl+B)': 'wd.t.bold', 'Bullets': 'wd.t.bullets', 'Center (Ctrl+E)': 'wd.t.center', 'Insert a table': 'wd.t.table', 'Italic (Ctrl+I)': 'wd.t.italic', 'Justify': 'wd.t.justify', 'Numbering': 'wd.t.numbering', 'Replace (Ctrl+H)': 'wd.t.replace', 'Underline (Ctrl+U)': 'wd.t.underline', 'Undo (Ctrl+Z)': 'wd.t.undo' };
  const localiseW = html => (window.I18N ? String(html).replace(/>([^<>]+)</g, (m, w) => (WORDS[w.trim()] ? '>' + I18N.t(WORDS[w.trim()]) + '<' : m)).replace(/title="([^"]+)"/g, (m, w) => (TITLES[w] ? 'title="' + I18N.t(TITLES[w]) + '"' : m)) : String(html));
  const TABS = ['File', 'Home', 'Insert', 'Draw', 'Design', 'Layout', 'References', 'Review', 'View'], LIVE = ['Home', 'Insert', 'References', 'Review'];
  const RIB = {
    Home: `<div class="grp"><button data-c="undo" title="Undo (Ctrl+Z)">Undo</button></div>
      <div class="grp"><button data-c="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-c="italic" title="Italic (Ctrl+I)"><i>I</i></button><button data-c="underline" title="Underline (Ctrl+U)"><u>U</u></button></div>
      <div class="grp"><button data-c="insertUnorderedList" title="Bullets">• Bullets</button><button data-c="insertOrderedList" title="Numbering">1. Numbering</button></div>
      <div class="grp"><button data-c="justifyLeft" title="Align Left">Left</button><button data-c="justifyCenter" title="Center (Ctrl+E)">Center</button><button data-c="justifyRight" title="Align Right">Right</button><button data-c="justifyFull" title="Justify">Justify</button></div>
      <div class="grp styles"><button data-s="p">Normal</button><button data-s="h1">Heading 1</button><button data-s="h2">Heading 2</button></div>
      <div class="grp"><button data-act="replace" title="Replace (Ctrl+H)">Replace</button></div>`,
    Insert: `<div class="grp"><button data-act="table" title="Insert a table">▦ Table</button></div><div class="grp"><button data-act="header">Header</button><button data-act="footer">Footer</button><button data-act="pgnum">Page Number</button></div>`,
    References: `<div class="grp"><button data-act="toc">Table of Contents</button><button data-act="tocup">Update Table</button></div>`,
    Review: `<div class="grp"><button data-act="comment">New Comment</button></div>`,
  };
  class WordSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.tab = 'Home'; this.comments = []; this.saved = null; this.build(); }
    build() {
      this.root.innerHTML = localiseW(`<div class="wd">
        <div class="wd-title"><b>Document1 - Word</b></div><div class="wd-tabs"></div><div class="wd-ribbon"></div>
        <div class="wd-page"><div class="wd-sheet"><div class="wd-hf" data-hf="header" contenteditable="true" data-ph="Type header text" aria-label="Header" hidden></div><div class="doc" contenteditable="true" spellcheck="false" aria-label="Document"></div><div class="wd-hf" data-hf="footer" contenteditable="true" data-ph="Type footer text" aria-label="Footer" hidden></div></div><aside class="wd-cm" aria-label="Comments" hidden></aside></div>
        <div class="wd-status"><span class="rd">Ready</span><span class="wc"></span></div>
        <div class="wd-dialog" role="dialog" aria-label="Find and Replace" hidden><h4>Find and Replace</h4>
          <label>Find what <input class="f"></label><label>Replace with <input class="r"></label>
          <div><button class="all">Replace All</button> <button class="x">Close</button></div><p class="msg" role="status"></p></div>
        <div class="wd-dlg2" hidden></div></div>`);
      const $ = s => this.root.querySelector(s);
      this.doc = $('.doc'); this.dlg = $('.wd-dialog'); this.rd = $('.rd'); this.hd = $('[data-hf=header]'); this.ft = $('[data-hf=footer]'); this.cmEl = $('.wd-cm'); this.d2 = $('.wd-dlg2'); this.ribEl = $('.wd-ribbon'); this.tabsEl = $('.wd-tabs');
      this.renderRibbon();
      this.ribEl.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
      this.ribEl.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset.act;
        if (b.dataset.s) this.exec('formatBlock', '<' + b.dataset.s + '>'); else if (b.dataset.c) this.exec(b.dataset.c);
        else if (a === 'replace') this.openDlg(); else if (a === 'table') this.openTable(); else if (a === 'header') this.showHF('header'); else if (a === 'footer') this.showHF('footer');
        else if (a === 'pgnum') this.pageNumber(); else if (a === 'toc') this.insertToc(); else if (a === 'tocup') this.updateToc(); else if (a === 'comment') this.openComment();
      });
      this.tabsEl.addEventListener('click', e => { const t = e.target.dataset.tab; if (!t) return; if (LIVE.includes(t)) { this.tab = t; this.renderRibbon(); } else this.flash(`The ${t} tab isn't needed in this lesson`); });
      const changed = () => { this.count(); this.onChange(this); };
      this.doc.addEventListener('input', changed); this.hd.addEventListener('input', changed); this.ft.addEventListener('input', changed);
      this.doc.addEventListener('keydown', e => {
        const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey;
        if (m && k === 'h') { e.preventDefault(); this.keys++; this.openDlg(); }
        else if (m && k === 'e') { e.preventDefault(); this.keys++; this.exec('justifyCenter'); }
        else if (m && k.length === 1 && 'biuz'.includes(k)) { this.keys++; this.steps++; }
        else if (e.key === 'Tab' && this.cell()) { e.preventDefault(); this.tabCell(e.shiftKey); }
      });
      $('.all').addEventListener('click', () => this.replaceAll());
      $('.x').addEventListener('click', () => this.closeDlg());
      this.dlg.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeDlg(); if (e.key === 'Enter') { e.preventDefault(); this.replaceAll(); } });
      this.d2.addEventListener('click', e => {
        if (e.target.closest('[data-close]')) return this.close2(); const b = e.target.closest('[data-do]'); if (!b) return; const g = n => this.d2.querySelector('[name=' + n + ']').value;
        if (b.dataset.do === 'table') { const r = +g('rows'), c = +g('cols'); this.close2(); this.insertTable(r, c); }
        if (b.dataset.do === 'comment') { const t = g('text'); this.close2(); this.addComment(t); }
      });
      this.cmEl.addEventListener('click', e => { const r = e.target.closest('[data-res]'), d = e.target.closest('[data-del]'); if (r) this.resolve(r.dataset.res); if (d) this.delComment(d.dataset.del); });
    }
    renderRibbon() { this.tabsEl.innerHTML = TABS.map(t => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${window.I18N ? I18N.t('wd.tab.' + t.toLowerCase()) : t}</button>`).join(''); this.ribEl.innerHTML = localiseW(RIB[this.tab]); }
    load(setup) {
      this.doc.innerHTML = setup.html; this.steps = 0; this.keys = 0; this.closeDlg(); this.close2(); this.tab = 'Home'; this.renderRibbon(); this.saved = null;
      [this.hd, this.ft].forEach(h => { h.innerHTML = ''; h.hidden = true; });
      this.comments = (setup.comments || []).map(c => ({ resolved: false, author: 'Ben', ...c, anchor: ((this.doc.querySelector(`[data-c="${c.id}"]`) || {}).textContent || '').trim() })); this.renderComments();
      document.execCommand('defaultParagraphSeparator', false, 'p'); this.count(); this.rd.textContent = 'Ready';
    }
    focus() { this.doc.focus(); }
    flash(msg) { this.rd.textContent = msg; clearTimeout(this._t); this._t = setTimeout(() => (this.rd.textContent = 'Ready'), 1800); }
    done() { this.steps++; this.count(); this.onChange(this); }
    exec(cmd, val) { this.doc.focus(); document.execCommand(cmd, false, val); this.done(); }
    // ----- selection helpers
    inDoc(n) { return !!n && this.doc.contains(n); }
    saveSel() { const s = getSelection(); this.saved = s.rangeCount && this.inDoc(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; }
    restoreSel() { this.doc.focus(); const s = getSelection(); s.removeAllRanges(); if (this.saved) s.addRange(this.saved); else { const r = document.createRange(); r.selectNodeContents(this.doc); r.collapse(false); s.addRange(r); } }
    caretIn(node, atStart = true) { const r = document.createRange(); r.selectNodeContents(node); r.collapse(atStart); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    // ----- dialogs
    open2(html) { this.d2.innerHTML = `<div class="box" role="dialog">${localiseW(html)}</div>`; this.d2.hidden = false; const f = this.d2.querySelector('input,textarea'); if (f) f.focus(); }
    close2() { this.d2.hidden = true; this.d2.innerHTML = ''; }
    openDlg() { this.steps++; this.dlg.hidden = false; this.dlg.querySelector('.msg').textContent = ''; this.dlg.querySelector('.f').focus(); }
    closeDlg() { this.dlg.hidden = true; }
    replaceAll() {
      const f = this.dlg.querySelector('.f').value, r = this.dlg.querySelector('.r').value; if (!f) return;
      const re = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let n = 0;
      const w = document.createTreeWalker(this.doc, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(t => { t.nodeValue = t.nodeValue.replace(re, () => (n++, r)); });
      this.dlg.querySelector('.msg').textContent = `Word completed its search and made ${n} replacement${n === 1 ? '' : 's'}.`; this.done();
    }
    // ----- tables
    openTable() { this.saveSel(); this.steps++; this.open2('<h4>Insert Table</h4><label>Number of columns<input name="cols" type="number" min="1" max="8" value="2"></label><label>Number of rows<input name="rows" type="number" min="1" max="12" value="2"></label><div><button class="primary" data-do="table">OK</button> <button data-close>Cancel</button></div>'); }
    insertTable(rows, cols) {
      rows = Math.max(1, Math.min(12, rows || 2)); cols = Math.max(1, Math.min(8, cols || 2)); this.restoreSel();
      const id = 't' + Date.now(), html = `<table class="wd-t" data-t="${id}">${('<tr>' + '<td><br></td>'.repeat(cols) + '</tr>').repeat(rows)}</table><p><br></p>`;
      document.execCommand('insertHTML', false, html); const t = this.doc.querySelector(`[data-t="${id}"]`); if (t) this.caretIn(t.querySelector('td'));
      this.done();
    }
    cell() { const s = getSelection(), n = s.anchorNode; if (!this.inDoc(n)) return null; return (n.nodeType === 1 ? n : n.parentElement).closest('td'); }
    tabCell(back) {
      const td = this.cell(), tbl = td.closest('table'), cells = [...tbl.querySelectorAll('td')], i = cells.indexOf(td);
      if (back) return i > 0 ? this.caretIn(cells[i - 1]) : null;
      if (i === cells.length - 1) { const tr = td.parentElement.cloneNode(true); tr.querySelectorAll('td').forEach(c => (c.innerHTML = '<br>')); td.parentElement.after(tr); this.caretIn(tr.querySelector('td')); this.count(); this.onChange(this); }
      else this.caretIn(cells[i + 1]);
    }
    tableData() { const t = this.doc.querySelector('table'); return t ? [...t.rows].map(r => [...r.cells].map(c => c.textContent.trim())) : null; }
    // ----- header, footer, page number
    showHF(which) { const h = which === 'header' ? this.hd : this.ft; h.hidden = false; h.focus(); this.done(); }
    pageNumber() { this.ft.hidden = false; if (!this.ft.querySelector('[data-pn]')) { this.ft.insertAdjacentHTML('beforeend', '<span data-pn contenteditable="false">1</span>'); this.ft.style.textAlign = 'center'; } this.done(); }
    hf(which) { const h = which === 'header' ? this.hd : this.ft, c = h.cloneNode(true); c.querySelectorAll('[data-pn]').forEach(x => x.remove()); return { shown: !h.hidden, text: c.textContent.trim(), hasPn: !!h.querySelector('[data-pn]') }; }
    // ----- table of contents
    headings() { return [...this.doc.querySelectorAll('h1,h2')].filter(h => !h.closest('[data-toc]')).map(h => ({ lvl: h.tagName === 'H1' ? 1 : 2, text: h.textContent.trim() })); }
    tocEntries() { const t = this.doc.querySelector('[data-toc]'); return t ? [...t.querySelectorAll('p[data-lvl]')].map(p => ({ lvl: +p.dataset.lvl, text: p.textContent.trim() })) : null; }
    tocHtml() { return `<div class="toc" data-toc contenteditable="false"><p class="toch">Contents</p>${this.headings().map(h => `<p data-lvl="${h.lvl}">${E(h.text)}</p>`).join('')}</div>`; }
    insertToc() {
      if (!this.headings().length) { this.flash('Apply Heading 1 or 2 styles first. The table is built from headings.'); return; }
      if (this.doc.querySelector('[data-toc]')) return this.updateToc();
      const s = getSelection(); if (this.inDoc(s.anchorNode)) { this.saveSel(); this.restoreSel(); document.execCommand('insertHTML', false, this.tocHtml()); } else this.doc.insertAdjacentHTML('afterbegin', this.tocHtml());
      this.done();
    }
    updateToc() { const t = this.doc.querySelector('[data-toc]'); if (!t) return this.flash('Insert a table of contents first'); t.outerHTML = this.tocHtml(); this.done(); }
    // ----- comments
    words() { return (this.doc.innerText.match(/\S+/g) || []).length; }
    openComment() { this.saveSel(); if (!this.saved || this.saved.collapsed) return this.flash('Select the text you want to comment on first'); this.steps++; this.open2('<h4>New Comment</h4><label>Comment<textarea name="text" rows="3"></textarea></label><div><button class="primary" data-do="comment">Post</button> <button data-close>Cancel</button></div>'); }
    addComment(text) {
      const t = String(text).trim(); if (!t || !this.saved) return this.flash('Type a comment first'); const id = 'c' + Date.now(), span = document.createElement('span'); span.className = 'cm'; span.dataset.c = id;
      try { this.saved.surroundContents(span); } catch { return this.flash('Select text inside one paragraph'); }
      this.comments.push({ id, anchor: span.textContent.trim(), text: t, author: 'You', resolved: false }); this.renderComments(); this.done();
    }
    resolve(id) { const c = this.comments.find(x => x.id === id); if (c) { c.resolved = !c.resolved; const sp = this.doc.querySelector(`[data-c="${id}"]`); if (sp) sp.classList.toggle('res', c.resolved); this.renderComments(); this.done(); } }
    delComment(id) { const sp = this.doc.querySelector(`[data-c="${id}"]`); if (sp) sp.replaceWith(...sp.childNodes); this.comments = this.comments.filter(x => x.id !== id); this.renderComments(); this.done(); }
    renderComments() {
      this.cmEl.hidden = !this.comments.length;
      this.cmEl.innerHTML = this.comments.map(c => `<div class="cmc ${c.resolved ? 'res' : ''}"><b>${E(c.author)}</b><small>on "${E(c.anchor.slice(0, 40))}"</small><p>${E(c.text)}</p><div><button data-res="${c.id}">${c.resolved ? 'Reopen' : 'Resolve'}</button> <button data-del="${c.id}">Delete</button></div></div>`).join('');
    }
    count() { const n = this.words(); this.root.querySelector('.wc').textContent = `${n} word${n === 1 ? '' : 's'}`; }
    // helpers for lesson checks
    q(sel) { return [...this.doc.querySelectorAll(sel)]; }
    has(sel, text) { return this.q(sel).some(e => e.textContent.trim() === text); }
    text() { return this.doc.textContent; }
    count_of(str) { return this.text().split(str).length - 1; }
    align(text) { const el = this.q('p,h1,h2').find(e => e.textContent.trim() === text); if (!el) return ''; const a = getComputedStyle(el).textAlign; return a === 'start' ? 'left' : a; }
  }
  window.WordSim = WordSim;
})();
