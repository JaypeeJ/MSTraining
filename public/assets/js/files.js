// OneDrive / SharePoint simulator (one file-manager model, two skins). Model works without a browser.
(function () {
  // Translator hook: the shared shell translates visible text; the file engine's labels are registered in window.UI_WORDS.
  const AppUI_localise = html => (typeof window !== 'undefined' && window.AppUI_localise ? window.AppUI_localise(html) : String(html));
  if (typeof window !== 'undefined') window.UI_WORDS = Object.assign(window.UI_WORDS || {}, { "+ New folder": "fs.newFolder", "⇧ Upload": "fs.upload", "Move to": "fs.moveTo", "Share": "fs.share", "Version history": "fs.version", "🔗 Get link": "fs.getLink", "⟳ Keep on device": "fs.keepDevice", "⇩ Check out": "fs.checkOut", "⇧ Check in": "fs.checkIn", "Submit for review": "fs.submitReview", "Approve": "fs.approve", "Delete": "fs.delete", "Recycle bin": "fs.recycle", "Restore": "fs.restore", "Back to files": "fs.backFiles", "Name": "fs.name", "Sharing": "fs.sharing", "Status": "fs.status", "Cancel": "fs.cancel", "Close": "fs.close", "Create": "fs.create", "Create link": "fs.createLink", "Destination": "fs.destination", "Folder name": "fs.folderName", "Move": "fs.move", "Expires": "fs.expires", "Permission": "fs.permission", "Private": "fs.private", "Who can use the link": "fs.whoLink", "Anyone with the link can view": "fs.anyView", "Anyone with the link can edit": "fs.anyEdit", "Can view": "fs.canView", "Can edit": "fs.canEdit", "Share with": "fs.shareWith", "Upload files": "fs.uploadFiles", "This folder is empty": "fs.emptyFolder", "No files on your computer.": "fs.noLocal", "No matches": "fs.noMatches", "Approver": "fs.approver", "Current": "fs.current", "All documents": "fs.allDocs", "Search OneDrive": "fs.searchOD", "Search files": "fs.searchFiles", "Filter this view by status": "fs.filterStatus", "Has a link": "fs.hasLink", "Kept on this device": "fs.keptDevice", "Checked out by": "fs.checkedBy" });

  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const WHO = ['Ana', 'Ben', 'Marketing group', 'Everyone', 'Anyone with the link'];
  class FileSim {
    constructor(root, o = {}, cfg = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.cfg = cfg; this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    reset() { this.user = 'Ana'; this.approvers = ['Ana']; this.items = []; this.local = []; this.cur = 'r'; this.view = 'files'; this.sel = null; this.nid = 100; }
    load(setup) {
      this.reset(); this.items = JSON.parse(JSON.stringify(setup.items)).map(i => {
        i.shared = i.shared || []; i.meta = i.meta || {};
        if (i.type === 'file') i.versions = i.versions ? i.versions.map((n, k) => ({ v: k + 1, note: n })) : [{ v: 1, note: 'Uploaded' }];
        return i;
      });
      this.local = setup.local || []; this.steps = 0; this.keys = 0; if (this.root) this.app.close(); this.render();
    }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    find(name) { return this.items.find(i => i.name === name && !i.deleted); }
    get(id) { return this.items.find(i => i.id === id); }
    flash(m) { if (this.app) this.app.flash(m); }
    folders() { return this.items.filter(i => i.type === 'folder' && !i.deleted); }
    newFolder(name) { const n = name.trim(); if (!n) return; this.op(() => { this.items.push({ id: 'n' + this.nid++, name: n, type: 'folder', parent: this.cur, shared: [], meta: {} }); }); }
    upload(name) { this.op(() => { this.items.push({ id: 'n' + this.nid++, name, type: 'file', parent: this.cur, shared: [], meta: { status: '' }, versions: [{ v: 1, note: 'Uploaded' }] }); }); }
    move(id, to) { const i = this.get(id); if (!i || id === to || i.parent === to) return; this.op(() => { i.parent = to; }); }
    share(id, who, role) { const i = this.get(id); this.op(() => { i.shared = i.shared.filter(s => s.who !== who); i.shared.push({ who, role }); }); }
    remove(id) { const i = this.get(id); if (i) this.op(() => { i.deleted = true; this.sel = null; }); }
    restore(id) { const i = this.get(id); if (i) this.op(() => { i.deleted = false; this.sel = null; }); }
    restoreVersion(id, v) { const i = this.get(id); this.op(() => { i.versions.push({ v: i.versions.length + 1, note: `Restored from version ${v}`, from: v }); }); }
    // share links: a link has its own access level and can expire; anyone with it can use it
    makeLink(id, access) { const i = this.get(id); if (!i) return this.flash('Select a file or folder first'); if (access !== 'view' && access !== 'edit') return; this.op(() => { i.link = { access, expires: i.link && i.link.expires }; }); }
    setExpiry(id, date) { const i = this.get(id); if (!i || !i.link) return this.flash('Create a link first'); this.op(() => { i.link.expires = date; }); }
    // sync: which items are kept on this device (the rest are online-only until opened)
    setSync(id, mode) { const i = this.get(id); if (!i) return; this.op(() => { i.sync = mode; }); }
    // search every folder by name, ignoring deleted items
    search(q) { const t = String(q || '').trim().toLowerCase(); this.hits = t ? this.items.filter(i => !i.deleted && i.name.toLowerCase().includes(t)).map(i => i.id) : []; this.searchTerm = t; this.lastMatchCount = this.hits.length; this.render(); return this.hits; }
    setMeta(id, k, val) { const i = this.get(id); this.op(() => { i.meta[k] = val; }); }
    // check-out: one person holds a document for editing; others can read but not check it out too
    checkOut(id, who) { const i = this.get(id); if (!i || i.type !== 'file') return this.flash('Select a document to check out'); if (i.checkedOut && i.checkedOut !== who) return this.flash('Checked out by ' + i.checkedOut); this.op(() => { i.checkedOut = who; }); }
    checkIn(id, who) { const i = this.get(id); if (!i || !i.checkedOut) return this.flash('This document is not checked out'); if (i.checkedOut !== who) return this.flash('Only ' + i.checkedOut + ' can check it in'); this.op(() => { i.checkedOut = null; i.versions.push({ v: i.versions.length + 1, note: 'Checked in by ' + who }); }); }
    // approval: a document moves through Draft, In review, Approved; only an approver approves
    submitForReview(id) { const i = this.get(id); if (!i) return; if (i.checkedOut) return this.flash('Check in the document before you submit it'); this.op(() => { i.meta.status = 'In review'; }); }
    approve(id, who, approvers) { const i = this.get(id); if (!i) return; if (i.meta.status !== 'In review') return this.flash('Submit it for review first'); if (!(approvers || []).includes(who)) return this.flash(who + ' is not an approver'); this.op(() => { i.meta.status = 'Approved'; i.meta.approvedBy = who; }); }
    // filtered view: show only items whose metadata column matches a value
    filterView(column, value) { this.viewFilter = column && value ? { column, value } : null; this.render(); return this.visibleItems(); }
    visibleItems() { const f = this.viewFilter; return this.items.filter(i => !i.deleted && (!f || (f.column === 'status' ? i.meta.status : i.meta[f.column]) === f.value)).map(i => i.id); }
    build() {
      const sp = this.cfg.sp;
      this.app = AppUI.shell(this.root, { name: this.cfg.name, color: this.cfg.color, tabs: sp ? ['Home', 'Documents', 'Pages'] : ['Files', 'Shared', 'Recycle bin'], on: 0, tip: 'Drag a file onto a folder to move it. Delete key removes the selected item.', ribbon: '', body: '<div class="fs"><div class="fs-bc"></div><div class="fs-tb"></div><div class="fs-list"></div></div>' });
      const $ = s => this.app.querySelector(s); this.tb = $('.fs-tb'); this.list = $('.fs-list'); this.dlgEl = $('.app-dlg');
      this.tb.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.a); });
      $('.fs-bc').addEventListener('click', e => { const c = e.target.closest('[data-id]'); if (c) { this.cur = c.dataset.id; this.view = 'files'; this.sel = null; this.render(); } });
      this.app.querySelector('.fs-bc').addEventListener('input', e => { if (e.target.classList.contains('fs-search')) { this.search(e.target.value); } });
      this.app.querySelector('.fs-bc').addEventListener('change', e => { if (e.target.classList.contains('fs-view')) { const v = e.target.value; this.op(() => { this.viewFilter = v ? { column: 'status', value: v } : null; }); } });
      this.app.querySelector('.fs-bc').addEventListener('click', e => { const h = e.target.closest('.fs-hit'); if (h) this.openHit(h.dataset.id); });
      this.list.addEventListener('click', e => { const r = e.target.closest('[data-id]'); if (r && !e.target.closest('select')) { this.sel = r.dataset.id; this.list.querySelectorAll('.fr[data-id]').forEach(x => x.classList.toggle('on', x.dataset.id === this.sel)); this.list.focus(); } });
      this.list.addEventListener('dblclick', e => { const r = e.target.closest('[data-id]'); const i = r && this.get(r.dataset.id); if (i && i.type === 'folder' && this.view === 'files') { this.cur = i.id; this.sel = null; this.render(); } });
      this.list.addEventListener('change', e => { const s = e.target.closest('select[data-st]'); if (s) this.setMeta(s.dataset.st, 'status', s.value); });
      let from = null;
      this.list.addEventListener('dragstart', e => { const r = e.target.closest('[data-id]'); if (r) { from = r.dataset.id; e.dataTransfer.setData('text/plain', from); } });
      this.list.addEventListener('dragover', e => e.preventDefault());
      this.list.addEventListener('drop', e => { e.preventDefault(); const r = e.target.closest('[data-id]'), t = r && this.get(r.dataset.id); if (t && t.type === 'folder' && from) this.move(from, t.id); from = null; });
      this.list.addEventListener('keydown', e => { if (e.key === 'Delete' && this.view === 'files' && this.sel) { e.preventDefault(); this.keys++; this.remove(this.sel); } });
      this.dlgEl.addEventListener('click', e => this.dlgClick(e));
      this.dlgEl.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.name === 'n') { const b = this.dlgEl.querySelector('[data-do]'); if (b) b.click(); } });
    }
    need() { if (!this.sel) { this.flash('Select a file or folder first'); return null; } return this.get(this.sel); }
    act(a) {
      const i = a === 'new' || a === 'up' || a === 'bin' || a === 'back' ? null : this.need();
      if (a === 'new') { this.steps++; this.app.dialog('<h4>New folder</h4><label>Folder name<input name="n" maxlength="40"></label><div><button class="primary" data-do="folder">Create</button> <button data-close>Cancel</button></div>'); }
      else if (a === 'up') { this.steps++; this.app.dialog(`<h4>Upload files</h4>${this.local.map(f => `<button class="pick" data-do="upload" data-n="${E(f)}">📄 ${E(f)}</button>`).join('') || '<p>No files on your computer.</p>'}<div><button data-close>Cancel</button></div>`); }
      else if (a === 'bin') { this.steps++; this.view = 'recycle'; this.sel = null; this.render(); this.onChange(this); }
      else if (a === 'back') { this.view = 'files'; this.sel = null; this.render(); }
      else if (!i) return;
      else if (a === 'restore') this.restore(i.id);
      else if (a === 'del') this.remove(i.id);
      else if (a === 'move') { this.steps++; this.app.dialog(`<h4>Move "${E(i.name)}" to</h4><label>Destination<select name="to"><option value="r">${E(this.cfg.sp ? 'Documents' : 'My files')}</option>${this.folders().filter(f => f.id !== i.id).map(f => `<option value="${f.id}">${E(f.name)}</option>`).join('')}</select></label><div><button class="primary" data-do="move">Move</button> <button data-close>Cancel</button></div>`); }
      else if (a === 'share') { this.steps++; this.app.dialog(`<h4>Share "${E(i.name)}"</h4><label>Share with<select name="who">${WHO.map(w => `<option>${w}</option>`).join('')}</select></label><label>Permission<select name="role"><option value="view">Can view</option><option value="edit">Can edit</option></select></label><div><button class="primary" data-do="share">Share</button> <button data-close>Cancel</button></div>`); }
      else if (a === 'link') { this.steps++; this.app.dialog(`<h4>Get a link to "${E(i.name)}"</h4><label>Who can use the link<select name="la"><option value="view">Anyone with the link can view</option><option value="edit">Anyone with the link can edit</option></select></label><label>Expires<input type="date" name="le"></label><div><button class="primary" data-do="link">Create link</button> <button data-close>Cancel</button></div>`); }
      else if (a === 'sync') { this.steps++; this.setSync(i.id, i.sync === 'device' ? 'online' : 'device'); }
      else if (a === 'out') { this.checkOut(i.id, this.user); }
      else if (a === 'in') { this.checkIn(i.id, this.user); }
      else if (a === 'review') { this.submitForReview(i.id); }
      else if (a === 'approve') { this.steps++; this.approveDlg(i); }
      else if (a === 'ver') {
        if (i.type !== 'file') return this.flash('Select a file'); this.steps++; const cur = i.versions.length;
        this.app.dialog(`<h4>Version history: ${E(i.name)}</h4>${[...i.versions].reverse().map(v => `<div class="ver"><span>${v.v === cur ? '<b>Current</b> ' : ''}Version ${v.v}: ${E(v.note)}</span>${v.v === cur ? '' : `<button data-do="ver" data-v="${v.v}">Restore</button>`}</div>`).join('')}<div><button data-close>Close</button></div>`);
      }
    }
    approveDlg(i) { this.app.dialog(`<h4>Approve "${E(i.name)}"</h4><label>Approver<select name="ap">${(this.approvers || ['Ana']).map(a => `<option>${E(a)}</option>`).join('')}</select></label><div><button class="primary" data-do="approve">Approve</button> <button data-close>Cancel</button></div>`); }
    dlgClick(e) {
      const b = e.target.closest('[data-do]'); if (!b) return; const g = n => { const x = this.dlgEl.querySelector('[name=' + n + ']'); return x ? x.value : ''; }, d = b.dataset.do;
      if (d === 'folder') { const n = g('n'); this.app.close(); this.newFolder(n); }
      else if (d === 'upload') { this.app.close(); this.upload(b.dataset.n); }
      else if (d === 'move') { const to = g('to'); this.app.close(); this.move(this.sel, to); }
      else if (d === 'share') { const w = g('who'), r = g('role'); this.app.close(); this.share(this.sel, w, r); }
      else if (d === 'ver') { const v = +b.dataset.v; this.app.close(); this.restoreVersion(this.sel, v); }
      else if (d === 'approve') { const who = g('ap'); this.app.close(); this.approve(this.sel, who, this.approvers || ['Ana']); }
      else if (d === 'link') { const acc = g('la'), exp = g('le'); this.app.close(); this.makeLink(this.sel, acc); if (exp) this.setExpiry(this.sel, exp); }
    }
    openHit(id) { const i = this.get(id); if (!i) return; this.op(() => { this.opened = i.name; this.cur = i.parent; this.view = 'files'; this.sel = i.id; this.hits = []; this.searchTerm = ''; }); }
    renderSearch() {
      const bc = this.app.querySelector('.fs-bc'), t = this.searchTerm || '';
      const hits = (this.hits || []).map(id => this.get(id)).filter(Boolean);
      const box = `<input class="fs-search" type="search" placeholder="Search OneDrive" aria-label="Search files" value="${E(t)}">`;
      const list = t ? `<div class="fs-results" role="list">${hits.length ? hits.map(i => `<button class="fs-hit" role="listitem" data-id="${i.id}">📄 ${E(i.name)}</button>`).join('') : '<span class="muted">No matches</span>'}</div>` : '';
      const crumbs = this.view === 'recycle' ? '<b>Recycle bin</b>' : `<span data-id="r">${this.cfg.sp ? 'Documents' : 'My files'}</span>`;
      const vf = this.cfg.sp ? `<select class="fs-view" aria-label="Filter this view by status"><option value="">All documents</option>${['Draft', 'In review', 'Approved'].map(v => `<option ${this.viewFilter && this.viewFilter.value === v ? 'selected' : ''}>${v}</option>`).join('')}</select>` : '';
      bc.innerHTML = `<div class="fs-row"><span class="fs-crumbs">${crumbs}</span>${vf}${box}</div>${list}`;
    }
    focus() { if (this.list) this.list.focus(); }
    render() {
      if (!this.root) return; const sp = this.cfg.sp, rec = this.view === 'recycle';
      const path = []; let c = this.cur; while (c !== 'r') { const f = this.get(c); path.unshift(f); c = f.parent; }
      this.renderSearch(); this.app.querySelector('.fs-crumbs').innerHTML = rec ? '<b>Recycle bin</b>' : `<span data-id="r">${sp ? 'Documents' : 'My files'}</span>` + path.map(f => ` › <span data-id="${f.id}">${E(f.name)}</span>`).join('');
      const spb = this.cfg.sp ? '<button data-a="out">⇩ Check out</button><button data-a="in">⇧ Check in</button><button data-a="review">Submit for review</button><button data-a="approve">Approve</button>' : '';
      this.tb.innerHTML = AppUI_localise(rec ? '<button data-a="restore">Restore</button><button data-a="back">Back to files</button>' : '<button data-a="new">+ New folder</button><button data-a="up">⇧ Upload</button><button data-a="move">Move to</button><button data-a="share">Share</button><button data-a="ver">Version history</button><button data-a="link">🔗 Get link</button><button data-a="sync">⟳ Keep on device</button>' + spb + '<button data-a="del">Delete</button><button data-a="bin">Recycle bin</button>');
      const vf = this.viewFilter, valueOf = i => (vf && vf.column === 'status' ? i.meta.status : (i.meta || {})[vf && vf.column]);
      const rows = this.items.filter(i => rec ? i.deleted : (!i.deleted && (vf ? valueOf(i) === vf.value : i.parent === this.cur)));
      this.list.innerHTML = `<div class="fr head"><span>Name</span><span>Sharing</span>${sp ? '<span>Status</span>' : ''}</div>` + (rows.map(i => `<div class="fr ${i.id === this.sel ? 'on' : ''}" data-id="${i.id}" draggable="${!rec}"><span>${i.type === 'folder' ? '📁' : '📄'} ${E(i.name)}${i.sync === 'device' ? ' <small title="Kept on this device">✓</small>' : ''}${i.link ? ' <small title="Has a link">🔗</small>' : ''}${i.checkedOut ? ' <small title="Checked out by ' + E(i.checkedOut) + '">🔒 ' + E(i.checkedOut) + '</small>' : ''}</span><span>${i.shared.length ? i.shared.map(s => E(s.who) + ' (' + s.role + ')').join(', ') : '<small>Private</small>'}</span>${sp ? `<span>${i.type === 'file' ? `<select data-st="${i.id}" aria-label="Status of ${E(i.name)}">${['', 'Draft', 'In review', 'Approved'].map(o => `<option ${i.meta.status === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : ''}</span>` : ''}</div>`).join('') || '<p class="empty">This folder is empty</p>');
      this.list.classList.toggle('sp', !!sp); this.app.querySelector('.rd').textContent = `${rows.length} item${rows.length === 1 ? '' : 's'}`;
    }
  }
  class OneDriveSim extends FileSim { constructor(r, o) { super(r, o, { name: 'My files - OneDrive', color: '#0364b8' }); } }
  class SharePointSim extends FileSim { constructor(r, o) { super(r, o, { name: 'Marketing Site - Documents - SharePoint', color: '#03787c', sp: true }); } }
  if (typeof module !== 'undefined') module.exports = { FileSim, OneDriveSim, SharePointSim }; else Object.assign(window, { OneDriveSim, SharePointSim });
})();
