// Word-style simulator: a real editable page with a ribbon, styles, lists, and Find and Replace.
(function () {
  class WordSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.build(); }
    build() {
      this.root.innerHTML = `<div class="wd">
        <div class="wd-title"><b>Document1 - Word</b></div>
        <div class="wd-tabs">${['File', 'Home', 'Insert', 'Draw', 'Design', 'Layout', 'References', 'Review', 'View'].map(t => `<button class="${t === 'Home' ? 'on' : ''}" data-tab="${t}">${t}</button>`).join('')}</div>
        <div class="wd-ribbon">
          <div class="grp"><button data-c="undo" title="Undo (Ctrl+Z)">Undo</button></div>
          <div class="grp"><button data-c="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-c="italic" title="Italic (Ctrl+I)"><i>I</i></button><button data-c="underline" title="Underline (Ctrl+U)"><u>U</u></button></div>
          <div class="grp"><button data-c="insertUnorderedList" title="Bullets">• Bullets</button><button data-c="insertOrderedList" title="Numbering">1. Numbering</button></div>
          <div class="grp"><button data-c="justifyLeft">Left</button><button data-c="justifyCenter">Center</button><button data-c="justifyRight">Right</button></div>
          <div class="grp styles"><button data-s="p">Normal</button><button data-s="h1">Heading 1</button><button data-s="h2">Heading 2</button></div>
          <div class="grp"><button data-act="replace" title="Replace (Ctrl+H)">Replace</button></div>
        </div>
        <div class="wd-page"><div class="doc" contenteditable="true" spellcheck="false" aria-label="Document"></div></div>
        <div class="wd-status"><span class="rd">Ready</span><span class="wc"></span></div>
        <div class="wd-dialog" role="dialog" aria-label="Find and Replace" hidden><h4>Find and Replace</h4>
          <label>Find what <input class="f"></label><label>Replace with <input class="r"></label>
          <div><button class="all">Replace All</button> <button class="x">Close</button></div><p class="msg" role="status"></p></div></div>`;
      const $ = s => this.root.querySelector(s);
      this.doc = $('.doc'); this.dlg = $('.wd-dialog'); this.rd = $('.rd');
      const rib = $('.wd-ribbon');
      rib.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
      rib.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.s) this.exec('formatBlock', '<' + b.dataset.s + '>'); else if (b.dataset.c) this.exec(b.dataset.c); else if (b.dataset.act === 'replace') this.openDlg();
      });
      $('.wd-tabs').addEventListener('click', e => { const t = e.target.dataset.tab; if (t && t !== 'Home') this.flash(`The ${t} tab isn't needed in this lesson`); });
      this.doc.addEventListener('input', () => { this.count(); this.onChange(this); });
      this.doc.addEventListener('keydown', e => {
        const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey;
        if (m && k === 'h') { e.preventDefault(); this.keys++; this.openDlg(); }
        else if (m && k.length === 1 && 'biuz'.includes(k)) { this.keys++; this.steps++; }
      });
      $('.all').addEventListener('click', () => this.replaceAll());
      $('.x').addEventListener('click', () => this.closeDlg());
      this.dlg.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeDlg(); if (e.key === 'Enter') { e.preventDefault(); this.replaceAll(); } });
    }
    load(setup) {
      this.doc.innerHTML = setup.html; this.steps = 0; this.keys = 0; this.closeDlg();
      document.execCommand('defaultParagraphSeparator', false, 'p'); this.count(); this.rd.textContent = 'Ready';
    }
    focus() { this.doc.focus(); }
    flash(msg) { this.rd.textContent = msg; clearTimeout(this._t); this._t = setTimeout(() => (this.rd.textContent = 'Ready'), 1800); }
    exec(cmd, val) { this.doc.focus(); document.execCommand(cmd, false, val); this.steps++; this.count(); this.onChange(this); }
    openDlg() { this.steps++; this.dlg.hidden = false; this.dlg.querySelector('.msg').textContent = ''; this.dlg.querySelector('.f').focus(); }
    closeDlg() { this.dlg.hidden = true; }
    replaceAll() {
      const f = this.dlg.querySelector('.f').value, r = this.dlg.querySelector('.r').value; if (!f) return;
      const re = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); let n = 0;
      const w = document.createTreeWalker(this.doc, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(t => { t.nodeValue = t.nodeValue.replace(re, () => (n++, r)); });
      this.steps++; this.dlg.querySelector('.msg').textContent = `Word completed its search and made ${n} replacement${n === 1 ? '' : 's'}.`; this.count(); this.onChange(this);
    }
    count() { const n = (this.doc.innerText.match(/\S+/g) || []).length; this.root.querySelector('.wc').textContent = `${n} word${n === 1 ? '' : 's'}`; }
    // helpers for lesson checks
    q(sel) { return [...this.doc.querySelectorAll(sel)]; }
    has(sel, text) { return this.q(sel).some(e => e.textContent.trim() === text); }
    text() { return this.doc.textContent; }
    count_of(str) { return this.text().split(str).length - 1; }
  }
  window.WordSim = WordSim;
})();
