// Teams-style channel simulator. Model works without a browser (for tests).
(function () {
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  class TeamsSim {
    constructor(root, o = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    reset() { this.channels = ['General']; this.people = []; this.posts = []; this.channel = 'General'; this.replying = null; this.pending = []; this.nid = 100; }
    load(setup) { this.reset(); this.channels = setup.channels; this.people = setup.people; this.posts = JSON.parse(JSON.stringify(setup.posts || [])); this.channel = this.channels[0]; this.steps = 0; this.keys = 0; if (this.root) this.input.value = ''; this.render(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    mine() { return this.posts.filter(p => p.author === 'You'); }
    post(text) {
      const t = String(text).trim(); if (!t) return;
      const mentions = this.pending.filter(n => t.includes('@' + n));
      this.op(() => { this.posts.push({ id: 'p' + this.nid++, channel: this.channel, author: 'You', text: t, mentions, replyTo: this.replying }); this.pending = []; this.replying = null; });
    }
    startReply(id) { this.op(() => { this.replying = id; }); }
    pick(name) { const v = this.input.value.replace(/@\w*$/, '@' + name + ' '); this.input.value = v; this.op(() => { if (!this.pending.includes(name)) this.pending.push(name); }); this.input.focus(); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Product Team - Microsoft Teams', color: '#5b5fc7', tabs: ['Activity', 'Chat', 'Teams', 'Calendar', 'Files'], on: 2, tip: 'Enter sends a message',
        body: `<div class="tm"><div class="tm-ch"><h4>Product Team</h4><div class="tm-list"></div></div><div class="tm-main"><div class="tm-head"></div><div class="tm-feed"></div><div class="tm-comp"><div class="tm-ctx"></div><div class="tm-pop" hidden></div><div class="tm-row"><input class="tm-in" placeholder="Start a new post" aria-label="Message"><button class="tm-send">Send</button></div></div></div></div>` });
      const $ = s => this.app.querySelector(s); this.input = $('.tm-in'); this.pop = $('.tm-pop');
      $('.tm-list').addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c) { this.channel = c.dataset.c; this.replying = null; this.render(); } });
      $('.tm-feed').addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (r) this.startReply(r.dataset.r); });
      $('.tm-ctx').addEventListener('click', e => { if (e.target.closest('[data-x]')) { this.replying = null; this.render(); } });
      $('.tm-send').addEventListener('click', () => this.sendInput());
      this.pop.addEventListener('mousedown', e => { const p = e.target.closest('[data-p]'); if (p) { e.preventDefault(); this.pick(p.dataset.p); } });
      this.input.addEventListener('input', () => this.suggest());
      this.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!this.pop.hidden) { const f = this.pop.querySelector('[data-p]'); if (f) return this.pick(f.dataset.p); } this.sendInput(); } });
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
      this.app.querySelector('.tm-head').innerHTML = `<b># ${E(this.channel)}</b> <span class="tabs2">Posts &nbsp; Files</span>`;
      const mine = this.posts.filter(p => p.channel === this.channel), top = mine.filter(p => !p.replyTo);
      this.app.querySelector('.tm-feed').innerHTML = top.map(p => `<div class="post"><b>${E(p.author)}</b><p>${E(p.text)}</p>${mine.filter(r => r.replyTo === p.id).map(r => `<div class="rep"><b>${E(r.author)}</b><p>${E(r.text)}</p></div>`).join('')}<button class="lnk" data-r="${p.id}">↩ Reply</button></div>`).join('') || '<p class="empty">No posts yet</p>';
      const par = this.posts.find(p => p.id === this.replying);
      this.app.querySelector('.tm-ctx').innerHTML = par ? `Replying to ${E(par.author)}: ${E(par.text.slice(0, 40))} <button data-x aria-label="Cancel reply">✕</button>` : '';
      this.input.placeholder = par ? 'Reply' : 'Start a new post';
      const f = this.app.querySelector('.tm-feed'); f.scrollTop = f.scrollHeight;
    }
  }
  if (typeof module !== 'undefined') module.exports = TeamsSim; else window.TeamsSim = TeamsSim;
})();
