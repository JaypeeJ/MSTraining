// Outlook-style simulator: mail (compose, attachments, reply, search, flag, folders, rules) and a calendar with a scheduling assistant.
// The model works without a browser (for tests).
(function () {
  const ME = 'me@contoso.com', E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const addrs = s => String(s || '').split(/[;,]/).map(x => x.trim().toLowerCase()).filter(Boolean);
  const nm = a => a.split('@')[0].replace(/^./, c => c.toUpperCase());
  const hasAtt = m => (Array.isArray(m.attach) ? m.attach.length > 0 : !!m.attach);
  const BUILTIN = { inbox: 'Inbox', sent: 'Sent Items', archive: 'Archive', deleted: 'Deleted Items' }, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const fmt = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`, SLOTS = Array.from({ length: 16 }, (_, i) => 9 + i / 2);
  // English labels in the markup are swapped for their translation when drawn; the logic keeps its English keys.
  const OL_WORDS = { 'New Email': 'ol.newEmail', 'Delete': 'ol.delete', 'Archive': 'ol.archive', 'Reply': 'ol.reply', 'Reply All': 'ol.replyAll', 'Flag': 'ol.flag', 'New Folder': 'ol.newFolder', 'Rules': 'ol.rules', 'Send/Receive': 'ol.sendReceive', 'Calendar': 'ol.calendar', 'New Meeting': 'ol.newMeeting', 'Mail': 'ol.mail', 'Cancel': 'ol.cancel', 'Create': 'ol.create', 'Create rule': 'ol.createRule', 'Attendees': 'ol.attendees', 'Day': 'ol.day', 'Length': 'ol.length', 'Start': 'ol.start', 'Title': 'ol.title', 'Text': 'ol.text', 'Message': 'ol.message', 'Folder': 'ol.folder', 'Folder name': 'ol.folderName', 'Discard': 'ol.discard', 'Send': 'ol.send', 'Attach file': 'ol.attachFile', 'Attach a file': 'ol.attachAFile', 'New message': 'ol.newMessage', 'New folder': 'ol.newFolderTitle', 'New meeting': 'ol.newMeetingTitle', 'Send invitation': 'ol.sendInvite', 'Nothing here': 'ol.nothingHere', 'Select an item to read': 'ol.selectItem', 'Do this': 'ol.doThis', 'When a message': 'ol.whenMessage', 'is from': 'ol.isFrom', 'has this in the subject': 'ol.hasSubject', 'Move it to a folder': 'ol.moveTo', 'Flag it': 'ol.flagIt', 'Delete it': 'ol.deleteIt', 'Also run it on the Inbox now': 'ol.alsoRun', '30 minutes': 'ol.min30', '1 hour': 'ol.hour1', 'Flagged for follow up': 'ol.flaggedFollow', 'Inbox': 'ol.inbox', 'Read': 'ol.read' };
  const localiseO = html => (window.I18N ? String(html).replace(/>([^<>]+)</g, (m, w) => (OL_WORDS[w.trim()] ? '>' + I18N.t(OL_WORDS[w.trim()]) + '<' : m)).replace(/(<label[^>]*>)([^<]+?)(<input|<select|<textarea)/g, (m, a, w, b) => (OL_WORDS[w.trim()] ? a + I18N.t(OL_WORDS[w.trim()]) + ' ' + b : m)) : String(html));
  const RIB = {
    mail: '<div class="grp"><button data-a="new">✉ New Email</button></div><div class="grp"><button data-a="del">Delete</button><button data-a="arch">Archive</button></div><div class="grp"><button data-a="reply">Reply</button><button data-a="all">Reply All</button></div><div class="grp"><button data-a="flag">🚩 Flag</button></div><div class="grp"><button data-a="folder">New Folder</button><button data-a="rules">Rules</button><button data-a="recv">Send/Receive</button></div><div class="grp"><button data-a="vcal">📅 Calendar</button></div>',
    calendar: '<div class="grp"><button data-a="meet">📅 New Meeting</button></div><div class="grp"><button data-a="vmail">✉ Mail</button></div>',
  };
  class OutlookSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    reset() { this.msgs = []; this.folder = 'inbox'; this.sel = null; this.q = ''; this.draft = null; this.nid = 100; this.folders = []; this.rules = []; this.incoming = []; this.files = ['budget.xlsx', 'agenda.docx', 'photo.jpg']; this.view = 'mail'; this.events = []; this.busy = {}; this.other = false; this._warned = false; }
    load(setup) {
      this.reset(); this.msgs = JSON.parse(JSON.stringify(setup.msgs || [])); this.folders = (setup.folders || []).slice(); this.incoming = JSON.parse(JSON.stringify(setup.incoming || []));
      if (setup.files) this.files = setup.files.slice(); this.events = JSON.parse(JSON.stringify(setup.events || [])); this.busy = JSON.parse(JSON.stringify(setup.busy || {})); this.steps = 0; this.keys = 0;
      if (this.root) { this.search.value = ''; this.app.close(); this._rv = null; } this.render();
    }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    flash(m) { if (this.app) this.app.flash(m); }
    sent() { return this.msgs.filter(m => m.folder === 'sent'); }
    flagged() { return this.msgs.filter(m => m.flagged).map(m => m.id); }
    get(id) { return this.msgs.find(m => m.id === id); }
    inFolder(f) { return this.msgs.filter(m => m.folder === f).map(m => m.id); }
    visible() {
      const toks = this.q.toLowerCase().split(/\s+/).filter(Boolean);
      return this.msgs.filter(m => m.folder === this.folder && toks.every(t => {
        const [k, v] = t.includes(':') ? t.split(/:(.*)/) : [null, t];
        if (k === 'from') return m.from.includes(v); if (k === 'subject') return m.subject.toLowerCase().includes(v);
        if (k === 'hasattachments') return v === 'yes' ? hasAtt(m) : !hasAtt(m);
        return (m.subject + ' ' + m.body + ' ' + m.from).toLowerCase().includes(t);
      }));
    }
    // ----- mail
    blank() { return { to: '', cc: '', bcc: '', subject: '', body: '', attach: [] }; }
    compose(d) { this.op(() => { this.draft = d || this.blank(); this._warned = false; }); }
    reply(all) {
      const m = this.get(this.sel); if (!m) return this.flash('Select a message first');
      const to = all ? [...new Set([m.from, ...m.to.filter(a => a !== ME)])] : [m.from], cc = all ? m.cc.filter(a => a !== ME) : [];
      this.compose({ to: to.join('; '), cc: cc.join('; '), bcc: '', subject: /^re:/i.test(m.subject) ? m.subject : 'RE: ' + m.subject, body: '', attach: [] });
    }
    attach(name) { if (!this.draft) return this.flash('Open a message first'); if (this.draft.attach.includes(name)) return; this.op(() => { this.draft.attach.push(name); }); if (this.root) this.chips(); }
    send(d) {
      const to = addrs(d.to), cc = addrs(d.cc), bcc = addrs(d.bcc);
      if (!to.length && !bcc.length) { this.flash('Add at least one recipient'); return false; }
      this.op(() => { this.msgs.push({ id: 's' + this.nid++, folder: 'sent', from: ME, to, cc, bcc, subject: d.subject, body: d.body, attach: (d.attach || (this.draft && this.draft.attach) || []).slice(), read: true }); this.draft = null; });
      return true;
    }
    move(folder) { const m = this.get(this.sel); if (!m) return this.flash('Select a message first'); this.op(() => { m.folder = folder; this.sel = null; }); }
    flag() { const m = this.get(this.sel); if (!m) return this.flash('Select a message first'); this.op(() => { m.flagged = !m.flagged; }); }
    // ----- folders, rules, delivery
    addFolder(name) {
      const n = String(name || '').trim(); if (!n) return this.flash('Type a folder name');
      if (Object.values(BUILTIN).some(x => x.toLowerCase() === n.toLowerCase()) || this.folders.some(f => f.toLowerCase() === n.toLowerCase())) return this.flash('A folder with that name already exists');
      this.op(() => { this.folders.push(n); });
    }
    matches(m, r) { const t = r.text.toLowerCase(); return r.field === 'from' ? m.from.toLowerCase().includes(t) : m.subject.toLowerCase().includes(t); }
    applyRules(m) { for (const r of this.rules) { if (!this.matches(m, r)) continue; if (r.action === 'flag') m.flagged = true; else if (r.action === 'delete') { m.folder = 'deleted'; return; } else { m.folder = r.folder || 'archive'; return; } } }
    addRule(r) {
      const text = String(r.text || '').trim(); if (!text) return this.flash('Type the text the rule should look for');
      this.op(() => { const rule = { field: r.field, text, action: r.action, folder: r.action === 'move' ? r.folder || 'archive' : '' }; this.rules.push(rule); if (r.runNow) this.msgs.filter(m => m.folder === 'inbox').forEach(m => this.applyRules(m)); });
    }
    receive() {
      if (!this.incoming.length) return this.flash('No new mail');
      this.op(() => { const inc = this.incoming; this.incoming = []; inc.forEach(m => { Object.assign(m, { folder: 'inbox', read: false, to: m.to || [ME], cc: m.cc || [], body: m.body || 'Hello' }); this.msgs.push(m); this.applyRules(m); }); });
    }
    // ----- calendar
    overlap(a, b) { return a.day === b.day && a.start < b.end && a.end > b.start; }
    people() { return Object.keys(this.busy); }
    conflicts(ev) {
      const out = []; if (this.events.some(x => x.id !== ev.id && this.overlap(x, ev))) out.push('me');
      (ev.attendees || []).forEach(p => { if ((this.busy[p] || []).some(b => this.overlap(b, ev))) out.push(p); }); return out;
    }
    createMeeting(m) {
      const title = String(m.title || '').trim(); if (!title) { this.flash('Give the meeting a title'); return false; } if (!m.attendees || !m.attendees.length) { this.flash('Choose at least one attendee'); return false; }
      this.op(() => { this.events.push({ id: 'e' + this.nid++, title, day: m.day, start: m.start, end: m.start + m.dur / 60, attendees: [...m.attendees].sort(), invited: true }); }); return true;
    }
    lastMeeting() { const l = this.events.filter(e => e.invited); return l[l.length - 1]; }
    // ----- DOM
    build() {
      this.app = AppUI.shell(this.root, { name: 'Inbox - Outlook', color: '#0f6cbd', tabs: ['File', 'Home', 'View', 'Help'], on: 1, tip: 'Ctrl+Shift+M new, Ctrl+R reply, Ctrl+Shift+R reply all, Delete', ribbon: RIB.mail,
        body: `<div class="ol"><div class="ol-f"></div><div class="ol-m"><input class="ol-q" placeholder="Search (press Enter)" aria-label="Search"><div class="ol-list" tabindex="0" aria-label="Message list"></div></div><div class="ol-r"></div></div><div class="cal" hidden></div>` });
      const $ = s => this.app.querySelector(s), dlg = $('.app-dlg'); this.search = $('.ol-q'); this.list = $('.ol-list'); this.ol = $('.ol'); this.calEl = $('.cal'); this.rib = $('.app-ribbon');
      this.rib.addEventListener('click', e => {
        const a = (e.target.closest('button') || {}).dataset; if (!a) return;
        ({ new: () => this.compose(), del: () => this.move('deleted'), arch: () => this.move('archive'), reply: () => this.reply(false), all: () => this.reply(true), flag: () => this.flag(),
          folder: () => this.openFolder(), rules: () => this.openRules(), recv: () => this.receive(), vcal: () => { this.view = 'calendar'; this.render(); }, vmail: () => { this.view = 'mail'; this.render(); }, meet: () => this.openMeeting() })[a.a]();
      });
      $('.ol-f').addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { this.folder = f.dataset.f; this.sel = null; this.render(); } });
      this.list.addEventListener('click', e => { const m = e.target.closest('[data-id]'); if (m) { this.sel = m.dataset.id; const x = this.get(this.sel); if (x) x.read = true; this.render(); this.list.focus(); } });
      this.search.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = this.search.value; this.op(() => { this.q = v; }); } });
      this.app.addEventListener('keydown', e => {
        const k = e.key.toLowerCase(), m = e.ctrlKey || e.metaKey, tag = e.target.tagName;
        if (this.other) return;
        if (this.draft) { if (m && e.key === 'Enter') { e.preventDefault(); this.keys++; this.submit(); } return; }
        if (tag === 'INPUT' || this.view !== 'mail') return;
        if (m && e.shiftKey && k === 'm') { e.preventDefault(); this.keys++; this.compose(); }
        else if (m && e.shiftKey && k === 'r') { e.preventDefault(); this.keys++; this.reply(true); }
        else if (m && k === 'r') { e.preventDefault(); this.keys++; this.reply(false); }
        else if (e.key === 'Delete') { e.preventDefault(); this.keys++; this.move('deleted'); }
      });
      dlg.addEventListener('click', e => {
        if (e.target.closest('[data-send]')) return this.submit(); if (e.target.closest('[data-discard]')) { this.draft = null; this.app.close(); return; }
        if (e.target.closest('[data-close]')) { this.other = false; return; }
        if (e.target.closest('[data-attach]')) return this.attach(dlg.querySelector('[name=att]').value);
        const b = e.target.closest('[data-do]'); if (!b) return; const g = n => dlg.querySelector('[name=' + n + ']'), v = n => (g(n) ? g(n).value : '');
        if (b.dataset.do === 'folder') { const n = v('fn'); if (!n.trim()) return this.flash('Type a folder name'); this.other = false; this.app.close(); this.addFolder(n); }
        if (b.dataset.do === 'rule') { const r = { field: v('rf'), text: v('rt'), action: v('ra'), folder: v('rd'), runNow: g('rn').checked }; if (!r.text.trim()) return this.flash('Type the text the rule should look for'); this.other = false; this.app.close(); this.addRule(r); }
        if (b.dataset.do === 'meet') { const m = this.meetValues(); if (!m.title.trim()) return this.flash('Give the meeting a title'); if (!m.attendees.length) return this.flash('Choose at least one attendee'); this.other = false; this.app.close(); this.createMeeting(m); }
      });
      dlg.addEventListener('change', e => { if (e.target.closest('.meet')) this.assist(); });
    }
    openOther(html) { this.other = true; this.app.dialog(localiseO(html)); }
    openFolder() { this.steps++; this.openOther('<h4>New folder</h4><label>Folder name<input name="fn" maxlength="30"></label><div><button class="primary" data-do="folder">Create</button> <button data-close>Cancel</button></div>'); }
    openRules() {
      this.steps++; const opts = [...this.folders, 'archive'].map(f => `<option value="${E(f)}">${E(BUILTIN[f] || f)}</option>`).join('');
      this.openOther(`<h4>Create rule</h4><label>When a message<select name="rf"><option value="from">is from</option><option value="subject">has this in the subject</option></select></label><label>Text<input name="rt" placeholder="for example news@shop.com"></label><label>Do this<select name="ra"><option value="move">Move it to a folder</option><option value="flag">Flag it</option><option value="delete">Delete it</option></select></label><label>Folder<select name="rd">${opts}</select></label><label class="chk"><input type="checkbox" name="rn"> Also run it on the Inbox now</label><div><button class="primary" data-do="rule">Create rule</button> <button data-close>Cancel</button></div>`);
    }
    openMeeting() {
      this.steps++; const t = SLOTS.map(h => `<option value="${h}">${fmt(h)}</option>`).join('');
      this.openOther(`<div class="meet"><h4>New meeting</h4><label>Title<input name="mt"></label><fieldset><legend>Attendees</legend>${this.people().map(p => `<label class="chk"><input type="checkbox" name="ma" value="${p}"> ${nm(p)}</label>`).join('')}</fieldset><div class="row3"><label>Day<select name="md">${DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></label><label>Start<select name="ms">${t}</select></label><label>Length<select name="ml"><option value="30">30 minutes</option><option value="60">1 hour</option></select></label></div><div class="sa" aria-live="polite"></div><div><button class="primary" data-do="meet">Send invitation</button> <button data-close>Cancel</button></div></div>`); this.assist();
    }
    meetValues() { const d = this.app.querySelector('.app-dlg'), v = n => d.querySelector('[name=' + n + ']').value; return { title: v('mt'), attendees: [...d.querySelectorAll('[name=ma]:checked')].map(x => x.value).sort(), day: +v('md'), start: +v('ms'), dur: +v('ml') }; }
    assist() {
      const m = this.meetValues(), ev = { id: 'new', day: m.day, start: m.start, end: m.start + m.dur / 60, attendees: m.attendees }, c = this.conflicts(ev);
      const line = (label, blocks, bad) => `<div class="${bad ? 'bad' : 'ok'}"><b>${label}</b> ${blocks.length ? 'busy ' + blocks.map(b => fmt(b.start) + '-' + fmt(b.end)).join(', ') : 'free all day'} ${bad ? '✗ conflict' : '✓'}</div>`;
      const mine = this.events.filter(x => x.day === m.day).sort((a, b) => a.start - b.start);
      this.app.querySelector('.sa').innerHTML = `<b>Scheduling Assistant: ${DAYS[m.day]} ${fmt(m.start)}-${fmt(ev.end)}</b>` + line('You', mine, c.includes('me')) + m.attendees.map(p => line(nm(p), (this.busy[p] || []).filter(b => b.day === m.day).sort((a, b) => a.start - b.start), c.includes(p))).join('') + `<p class="verdict">${m.attendees.length ? (c.length ? 'Conflict: ' + c.map(x => (x === 'me' ? 'You' : nm(x))).join(', ') : 'Everyone is free at this time.') : 'Choose attendees to check their availability.'}</p>`;
    }
    chips() { const c = this.app.querySelector('.att-chips'); if (c && this.draft) c.innerHTML = this.draft.attach.map(f => `<span class="chip">📎 ${E(f)}</span>`).join(''); }
    submit() {
      const g = n => this.app.querySelector('.app-dlg [name=' + n + ']').value, d = { to: g('to'), cc: g('cc'), bcc: g('bcc'), subject: g('subject'), body: g('body'), attach: this.draft.attach.slice() };
      if (/attach/i.test(d.body) && !d.attach.length && !this._warned) { this._warned = true; const w = this.app.querySelector('.att-warn'); if (w) w.hidden = false; return; }
      this.send(d);
    }
    focus() { if (this.list) this.list.focus(); }
    renderCal() {
      const cover = (d, t) => this.events.find(e => e.day === d && e.start <= t && e.end > t);
      this.calEl.innerHTML = `<table class="cal-t"><tr><th></th>${DAYS.map(d => `<th>${d}</th>`).join('')}</tr>${SLOTS.map(t => `<tr><th>${t % 1 ? '' : fmt(t)}</th>${DAYS.map((d, i) => { const e = cover(i, t); return `<td class="${e ? (e.invited ? 'mtg' : 'busy') : ''}">${e && e.start === t ? E(e.title) : ''}</td>`; }).join('')}</tr>`).join('')}</table>`;
    }
    render() {
      if (!this.root) return;
      const dlgEl = this.app.querySelector('.app-dlg'), open = !dlgEl.hidden; if (!open) this.other = false;
      if (this._rv !== this.view) { this.rib.innerHTML = localiseO(RIB[this.view]); this._rv = this.view; }
      this.ol.hidden = this.view !== 'mail'; this.calEl.hidden = this.view !== 'calendar'; this.app.querySelector('.app-title b').textContent = (this.view === 'mail' ? 'Inbox' : 'Calendar') + ' - Outlook';
      const F = { ...BUILTIN }; this.folders.forEach(f => (F[f] = f));
      this.app.querySelector('.ol-f').innerHTML = Object.entries(F).map(([k, v]) => `<div class="fo ${k === this.folder ? 'on' : ''}" data-f="${E(k)}">${E(v)}${k === 'inbox' ? ` <small>${this.msgs.filter(m => m.folder === 'inbox' && !m.read).length || ''}</small>` : ''}</div>`).join('');
      const vis = this.visible();
      this.list.innerHTML = vis.length ? vis.map(m => `<div class="msg ${m.id === this.sel ? 'on' : ''} ${m.read ? '' : 'unread'}" data-id="${m.id}"><b>${E(nm(m.folder === 'sent' ? m.to[0] || m.bcc[0] || '' : m.from))}</b><span>${E(m.subject)}</span><i>${hasAtt(m) ? '📎' : ''}${m.flagged ? '🚩' : ''}</i></div>`).join('') : '<p class="empty">Nothing here</p>';
      const s = this.get(this.sel), att = s && hasAtt(s) ? `<p class="meta">📎 ${Array.isArray(s.attach) ? s.attach.map(E).join(', ') : 'Attachment'}</p>` : '';
      this.app.querySelector('.ol-r').innerHTML = s ? `<h3>${E(s.subject)}</h3><p class="meta">From: ${E(s.from)}<br>To: ${E(s.to.join('; '))}${s.cc && s.cc.length ? '<br>Cc: ' + E(s.cc.join('; ')) : ''}</p>${att}<p>${E(s.body)}</p>${s.flagged ? '<p class="meta">🚩 Flagged for follow up</p>' : ''}` : '<p class="empty">Select an item to read</p>';
      this.app.querySelector('.rd').textContent = this.view === 'calendar' ? `${this.events.filter(e => e.invited).length} meeting(s) scheduled` : `${vis.length} item${vis.length === 1 ? '' : 's'}${this.q ? ' (filtered)' : ''}`;
      if (this.view === 'calendar') this.renderCal();
      if (this.draft && !open) {
        const d = this.draft, f = (n, l) => `<label>${l}<input name="${n}" value="${E(d[n])}"></label>`;
        this.app.dialog(localiseO(`<h4>New message</h4>${f('to', 'To')}${f('cc', 'Cc')}${f('bcc', 'Bcc')}${f('subject', 'Subject')}<label>Message<textarea name="body" rows="4">${E(d.body)}</textarea></label><div class="att"><label>Attach a file<select name="att">${this.files.map(x => `<option>${E(x)}</option>`).join('')}</select></label><button type="button" data-attach>Attach file</button></div><div class="att-chips"></div><p class="att-warn" hidden>Your message mentions an attachment, but no file is attached. Click Send again to send it anyway.</p><div><button class="primary" data-send>Send</button> <button data-discard>Discard</button></div>`));
        this.app.querySelector('[name=to]').focus(); this.chips();
      } else if (!this.draft && open && !this.other) this.app.close();
    }
  }
  if (typeof module !== 'undefined') module.exports = OutlookSim; else window.OutlookSim = OutlookSim;
})();
