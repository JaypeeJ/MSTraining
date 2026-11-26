// Teams-style channel simulator. Model works without a browser (for tests).
(function () {
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  // English labels in the markup are swapped for their translation when drawn; the logic keeps its English keys.
  const TM_WORDS = { "Attach a file": "tm.attachFile", "Cancel": "tm.cancel", "Files": "tm.files", "Invite": "tm.invite", "Meeting title": "tm.meetingTitle", "No files shared in this channel yet": "tm.noFilesYet", "No files.": "tm.noFiles", "No posts yet": "tm.noPosts", "Posts": "tm.posts", "Send": "tm.send", "Start a meeting": "tm.startMeeting", "Start meeting": "tm.startMeetingBtn", "↩ Reply": "tm.reply", "👍 React": "tm.react", "📅 Meet": "tm.meet", "Start a new post": "tm.newPost", "Message": "tm.message", "Attach file": "tm.attachFileT", "Reply": "tm.replyPh", "Cancel reply": "tm.cancelReply", "Give the meeting a title": "tm.needTitle", "Files in #": "tm.filesIn", "shared by": "tm.sharedBy", "Replying to": "tm.replyingTo", "Activity": "tm.tab.activity", "Chat": "tm.tab.chat", "Product Team - Microsoft Teams": "tm.windowTitle" };
  const localiseT = html => (window.I18N ? String(html).replace(/>([^<>]+)</g, (m, w) => { const k = w.trim(); return TM_WORDS[k] ? '>' + I18N.t(TM_WORDS[k]) + '<' : m; }).replace(/(placeholder|title|aria-label)="([^"]+)"/g, (m, a, v) => (TM_WORDS[v] ? a + '="' + I18N.t(TM_WORDS[v]) + '"' : m)) : String(html));
  class TeamsSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    reset() { this.channels = ['General']; this.people = []; this.posts = []; this.channel = 'General'; this.replying = null; this.pending = []; this.nid = 100; this.files = []; this.tab = 'Chat'; this.meetings = []; }
    load(setup) { this.reset(); this.channels = setup.channels; this.people = setup.people; this.posts = JSON.parse(JSON.stringify(setup.posts || [])); this.files = JSON.parse(JSON.stringify(setup.files || [])); this.channel = this.channels[0]; this.tab = 'Chat'; this.meetings = []; this.replying = null; this.pending = []; this.steps = 0; this.keys = 0; if (this.root) this.input.value = ''; this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    mine() { return this.posts.filter(p => p.author === 'You'); }
    post(text) {
      const t = String(text).trim(); if (!t) return;
      const mentions = this.pending.filter(n => t.includes('@' + n));
      this.op(() => { this.posts.push({ id: 'p' + this.nid++, channel: this.channel, author: 'You', text: t, mentions, replyTo: this.replying }); this.pending = []; this.replying = null; });
    }
    startReply(id) { this.op(() => { this.replying = id; }); }
    react(id, emoji) { const p = this.posts.find(x => x.id === id); if (!p) return; this.op(() => { p.reactions = p.reactions || {}; const who = p.reactions[emoji] = p.reactions[emoji] || []; const i = who.indexOf('You'); if (i < 0) who.push('You'); else who.splice(i, 1); if (!who.length) delete p.reactions[emoji]; }); }
    shareFile(name) { if (!name) return; this.op(() => { this.posts.push({ id: 'p' + this.nid++, channel: this.channel, author: 'You', text: '', file: name, mentions: [], replyTo: null }); }); }
    inviteMeeting(title, attendees) { const t = String(title || '').trim(); if (!t) return this.flash('Give the meeting a title'); this.op(() => { this.meetings.push({ title: t, attendees: [...attendees], channel: this.channel }); this.posts.push({ id: 'p' + this.nid++, channel: this.channel, author: 'You', text: 'Meeting: ' + t, mentions: [...attendees], replyTo: null, meeting: t }); }); }
    flash(m) { if (this.app) this.app.flash && this.app.flash(m); }
    pick(name) { const v = this.input.value.replace(/@\w*$/, '@' + name + ' '); this.input.value = v; this.op(() => { if (!this.pending.includes(name)) this.pending.push(name); }); this.input.focus(); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Product Team - Microsoft Teams', color: '#5b5fc7', tabs: ['Activity', 'Chat', 'Teams', 'Calendar', 'Files'], on: 2, tip: 'Enter sends a message',
        body: `<div class="tm"><div class="tm-ch"><h4>Product Team</h4><div class="tm-list"></div></div><div class="tm-main"><div class="tm-head"></div><div class="tm-feed"></div><div class="tm-comp"><div class="tm-ctx"></div><div class="tm-pop" hidden></div><div class="tm-row"><input class="tm-in" placeholder="Start a new post" aria-label="Message"><button class="tm-att" title="Attach file">📎</button><button class="tm-meet" title="Start a meeting">📅 Meet</button><button class="tm-send">Send</button></div></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.input = $('.tm-in'); this.pop = $('.tm-pop');
      $('.tm-list').addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c) { this.channel = c.dataset.c; this.replying = null; this.render(); } });
      $('.tm-feed').addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (r) this.startReply(r.dataset.r); });
      $('.tm-ctx').addEventListener('click', e => { if (e.target.closest('[data-x]')) { this.replying = null; this.render(); } });
      $('.tm-send').addEventListener('click', () => this.sendInput());
      $('.tm-att').addEventListener('click', () => this.openAttach()); $('.tm-meet').addEventListener('click', () => this.openMeet());
      $('.tm-feed').addEventListener('click', e => { const r = e.target.closest('[data-react]'); if (r && r.dataset.react) this.react(r.dataset.id, r.dataset.react); });
      this.app.addEventListener('click', e => { const tb = e.target.closest('[data-tmtab]'); if (tb) this.op(() => { this.tab = tb.dataset.tmtab; }); });
      this.app.querySelector('.app-dlg').addEventListener('click', e => this.dlgClick(e));
      this.pop.addEventListener('mousedown', e => { const p = e.target.closest('[data-p]'); if (p) { e.preventDefault(); this.pick(p.dataset.p); } });
      this.input.addEventListener('input', () => this.suggest());
      this.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!this.pop.hidden) { const f = this.pop.querySelector('[data-p]'); if (f) return this.pick(f.dataset.p); } this.sendInput(); } });
    }
    openAttach() { this.app.dialog(localiseT(`<h4>Attach a file</h4>${this.files.map(f => `<button class="pick" data-tmf="${f}">📄 ${f}</button>`).join('') || '<p>No files.</p>'}<div><button data-close>Cancel</button></div>`)); }
    openMeet() { this.app.dialog(localiseT(`<h4>Start a meeting</h4><label>Meeting title<input name="mt"></label><fieldset><legend>Invite</legend>${this.people.map(p => `<label class="chk"><input type="checkbox" name="mi" value="${p}"> ${p}</label>`).join('')}</fieldset><div><button class="primary" data-tmmeet>Start meeting</button> <button data-close>Cancel</button></div>`)); }
    dlgClick(e) {
      if (e.target.closest('[data-close]')) return; const f = e.target.closest('[data-tmf]'); if (f) { this.app.close(); return this.shareFile(f.dataset.tmf); }
      if (e.target.closest('[data-tmmeet]')) { const d = this.app.querySelector('.app-dlg'), title = d.querySelector('[name=mt]').value, who = [...d.querySelectorAll('[name=mi]:checked')].map(x => x.value); this.app.close(); this.inviteMeeting(title, who); }
    }
    suggest() {
      const m = this.input.value.match(/@(\w*)$/); if (!m) { this.pop.hidden = true; return; }
      const l = this.people.filter(p => p.toLowerCase().startsWith(m[1].toLowerCase()));
      this.pop.innerHTML = l.map(p => `<div data-p="${p}">${p}</div>`).join(''); this.pop.hidden = !l.length;
    }
    sendInput() { const v = this.input.value; if (!v.trim()) return; this.input.value = ''; this.pop.hidden = true; this.post(v); }
    focus() { if (this.input) this.input.focus(); }
    render() {
      if (!this.root) return;
      this.app.querySelector('.tm-list').innerHTML = this.channels.map(c => `<div class="chn ${c === this.channel ? 'on' : ''}" data-c="${c}"># ${c}</div>`).join('');
      this.app.querySelector('.tm-head').innerHTML = `<b># ${E(this.channel)}</b> <span class="tmtabs"><button class="${this.tab === 'Chat' ? 'on' : ''}" data-tmtab="Chat">Posts</button><button class="${this.tab === 'Files' ? 'on' : ''}" data-tmtab="Files">Files</button></span>`;
      const mine = this.posts.filter(p => p.channel === this.channel), top = mine.filter(p => !p.replyTo);
      this.app.querySelector('.tm-feed').innerHTML = top.map(p => `<div class="post"><b>${E(p.author)}</b><p>${E(p.text)}</p>${mine.filter(r => r.replyTo === p.id).map(r => `<div class="rep"><b>${E(r.author)}</b><p>${E(r.text)}</p></div>`).join('')}<button class="lnk" data-r="${p.id}">↩ Reply</button></div>`).join('') || '<p class="empty">No posts yet</p>';
      const par = this.posts.find(p => p.id === this.replying);
      this.app.querySelector('.tm-ctx').innerHTML = par ? `Replying to ${E(par.author)}: ${E(par.text.slice(0, 40))} <button data-x aria-label="Cancel reply">✕</button>` : '';
      this.input.placeholder = par ? 'Reply' : 'Start a new post';
      const f = this.app.querySelector('.tm-feed'); f.scrollTop = f.scrollHeight;
      this.renderFeed(mine);
    }
  }
  TeamsSim.prototype.renderFeed = function (mine) {
    const feed = this.app.querySelector('.tm-feed'), files = this.posts.filter(p => p.channel === this.channel && p.file);
    if (this.tab === 'Files') { feed.innerHTML = `<h4>Files in #${E(this.channel)}</h4>` + (files.length ? files.map(p => `<div class="fl">📄 ${E(p.file)} <small>shared by ${E(p.author)}</small></div>`).join('') : '<p class="empty">No files shared in this channel yet</p>'); return; }
    const top = mine.filter(p => !p.replyTo);
    feed.innerHTML = top.map(p => {
      const rx = Object.entries(p.reactions || {}).map(([e, w]) => `<span class="rxn">${e} ${w.length}</span>`).join('');
      return `<div class="post"><b>${E(p.author)}</b>${p.file ? `<p>📎 <b>${E(p.file)}</b></p>` : ''}${p.text ? `<p>${E(p.text)}</p>` : ''}${rx ? `<div class="rxns">${rx}</div>` : ''}${mine.filter(r => r.replyTo === p.id).map(r => `<div class="rep"><b>${E(r.author)}</b><p>${E(r.text)}</p></div>`).join('')}<div class="pacts"><button class="lnk" data-r="${p.id}">↩ Reply</button> <button class="lnk" data-react="👍" data-id="${p.id}">👍 React</button> <button class="lnk" data-react="✅" data-id="${p.id}">✅</button> <button class="lnk" data-react="❓" data-id="${p.id}">❓</button></div></div>`;
    }).join('') || '<p class="empty">No posts yet</p>';
  };
  if (typeof module !== 'undefined') module.exports = TeamsSim; else window.TeamsSim = TeamsSim;
})();
