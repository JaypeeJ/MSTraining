// Outlook-style mail simulator. Model works without a browser (for tests).
(function () {
  const ME = 'me@contoso.com', E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const addrs = s => String(s || '').split(/[;,]/).map(x => x.trim().toLowerCase()).filter(Boolean);
  const nm = a => a.split('@')[0].replace(/^./, c => c.toUpperCase());
  class OutlookSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    reset() { this.msgs = []; this.folder = 'inbox'; this.sel = null; this.q = ''; this.draft = null; this.nid = 100; }
    load(setup) { this.reset(); this.msgs = JSON.parse(JSON.stringify(setup.msgs || [])); this.steps = 0; this.keys = 0; if (this.root) { this.search.value = ''; this.app.close(); } this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    flash(m) { if (this.app) this.app.flash(m); }
    sent() { return this.msgs.filter(m => m.folder === 'sent'); }
    flagged() { return this.msgs.filter(m => m.flagged).map(m => m.id); }
    get(id) { return this.msgs.find(m => m.id === id); }
    visible() {
      const toks = this.q.toLowerCase().split(/\s+/).filter(Boolean);
      return this.msgs.filter(m => m.folder === this.folder && toks.every(t => {
        const [k, v] = t.includes(':') ? t.split(/:(.*)/) : [null, t];
        if (k === 'from') return m.from.includes(v); if (k === 'subject') return m.subject.toLowerCase().includes(v);
        if (k === 'hasattachments') return v === 'yes' ? !!m.attach : !m.attach;
        return (m.subject + ' ' + m.body + ' ' + m.from).toLowerCase().includes(t);
      }));
    }
    compose(d) { this.op(() => { this.draft = d || { to: '', cc: '', bcc: '', subject: '', body: '' }; }); }
    reply(all) {
      const m = this.get(this.sel); if (!m) return this.flash('Select a message first');
      const to = all ? [...new Set([m.from, ...m.to.filter(a => a !== ME)])] : [m.from], cc = all ? m.cc.filter(a => a !== ME) : [];
      this.compose({ to: to.join('; '), cc: cc.join('; '), bcc: '', subject: /^re:/i.test(m.subject) ? m.subject : 'RE: ' + m.subject, body: '' });
    }
    send(d) {
      const to = addrs(d.to), cc = addrs(d.cc), bcc = addrs(d.bcc);
      if (!to.length && !bcc.length) { this.flash('Add at least one recipient'); return false; }
      this.op(() => { this.msgs.push({ id: 's' + this.nid++, folder: 'sent', from: ME, to, cc, bcc, subject: d.subject, body: d.body, read: true }); this.draft = null; });
      return true;
    }
    move(folder) { const m = this.get(this.sel); if (!m) return this.flash('Select a message first'); this.op(() => { m.folder = folder; this.sel = null; }); }
    flag() { const m = this.get(this.sel); if (!m) return this.flash('Select a message first'); this.op(() => { m.flagged = !m.flagged; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Inbox - Outlook', color: '#0f6cbd', tabs: ['File', 'Home', 'View', 'Help'], on: 1, tip: 'Ctrl+Shift+M new, Ctrl+R reply, Ctrl+Shift+R reply all, Delete',
        ribbon: `<div class="grp"><button data-a="new">✉ New Email</button></div><div class="grp"><button data-a="del">Delete</button><button data-a="arch">Archive</button></div><div class="grp"><button data-a="reply">Reply</button><button data-a="all">Reply All</button></div><div class="grp"><button data-a="flag">🚩 Flag</button></div>`,
        body: `<div class="ol"><div class="ol-f"></div><div class="ol-m"><input class="ol-q" placeholder="Search (press Enter)" aria-label="Search"><div class="ol-list" tabindex="0" aria-label="Message list"></div></div><div class="ol-r"></div></div>` });
      const $ = s => this.app.querySelector(s); this.search = $('.ol-q'); this.list = $('.ol-list');
      $('.app-ribbon').addEventListener('click', e => { const a = (e.target.closest('button') || {}).dataset; if (!a) return; ({ new: () => this.compose(), del: () => this.move('deleted'), arch: () => this.move('archive'), reply: () => this.reply(false), all: () => this.reply(true), flag: () => this.flag() })[a.a](); });
      $('.ol-f').addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { this.folder = f.dataset.f; this.sel = null; this.render(); } });
      this.list.addEventListener('click', e => { const m = e.target.closest('[data-id]'); if (m) { this.sel = m.dataset.id; const x = this.get(this.sel); if (x) x.read = true; this.render(); this.list.focus(); } });
      this.search.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = this.search.value; this.op(() => { this.q = v; }); } });
      this.app.addEventListener('keydown', e => {
        const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey, tag = e.target.tagName;
        if (this.draft) { if (m && e.key === 'Enter') { e.preventDefault(); this.keys++; this.submit(); } return; }
        if (tag === 'INPUT') return;
        if (m && e.shiftKey && k === 'm') { e.preventDefault(); this.keys++; this.compose(); }
        else if (m && e.shiftKey && k === 'r') { e.preventDefault(); this.keys++; this.reply(true); }
        else if (m && k === 'r') { e.preventDefault(); this.keys++; this.reply(false); }
        else if (e.key === 'Delete') { e.preventDefault(); this.keys++; this.move('deleted'); }
      });
      this.app.querySelector('.app-dlg').addEventListener('click', e => { if (e.target.closest('[data-send]')) this.submit(); if (e.target.closest('[data-discard]')) { this.draft = null; this.app.close(); } });
    }
    submit() { const g = n => this.app.querySelector('.app-dlg [name=' + n + ']').value; this.send({ to: g('to'), cc: g('cc'), bcc: g('bcc'), subject: g('subject'), body: g('body') }); }
    focus() { if (this.list) this.list.focus(); }
    render() {
      if (!this.root) return;
      const F = { inbox: 'Inbox', sent: 'Sent Items', archive: 'Archive', deleted: 'Deleted Items' };
      this.app.querySelector('.ol-f').innerHTML = Object.entries(F).map(([k, v]) => `<div class="fo ${k === this.folder ? 'on' : ''}" data-f="${k}">${v}${k === 'inbox' ? ` <small>${this.msgs.filter(m => m.folder === 'inbox' && !m.read).length || ''}</small>` : ''}</div>`).join('');
      const vis = this.visible();
      this.list.innerHTML = vis.length ? vis.map(m => `<div class="msg ${m.id === this.sel ? 'on' : ''} ${m.read ? '' : 'unread'}" data-id="${m.id}"><b>${E(nm(m.folder === 'sent' ? m.to[0] || m.bcc[0] || '' : m.from))}</b><span>${E(m.subject)}</span><i>${m.attach ? '📎' : ''}${m.flagged ? '🚩' : ''}</i></div>`).join('') : '<p class="empty">Nothing here</p>';
      const s = this.get(this.sel);
      this.app.querySelector('.ol-r').innerHTML = s ? `<h3>${E(s.subject)}</h3><p class="meta">From: ${E(s.from)}<br>To: ${E(s.to.join('; '))}${s.cc && s.cc.length ? '<br>Cc: ' + E(s.cc.join('; ')) : ''}</p><p>${E(s.body)}</p>${s.flagged ? '<p class="meta">🚩 Flagged for follow up</p>' : ''}` : '<p class="empty">Select an item to read</p>';
      this.app.querySelector('.rd').textContent = `${vis.length} item${vis.length === 1 ? '' : 's'}${this.q ? ' (filtered)' : ''}`;
      const open = !this.app.querySelector('.app-dlg').hidden;
      if (this.draft && !open) {
        const d = this.draft, f = (n, l) => `<label>${l}<input name="${n}" value="${E(d[n])}"></label>`;
        this.app.dialog(`<h4>New message</h4>${f('to', 'To')}${f('cc', 'Cc')}${f('bcc', 'Bcc')}${f('subject', 'Subject')}<label>Message<textarea name="body" rows="5">${E(d.body)}</textarea></label><div><button class="primary" data-send>Send</button> <button data-discard>Discard</button></div>`);
        this.app.querySelector('[name=to]').focus();
      } else if (!this.draft && open) this.app.close();
    }
  }
  if (typeof module !== 'undefined') module.exports = OutlookSim; else window.OutlookSim = OutlookSim;
})();
