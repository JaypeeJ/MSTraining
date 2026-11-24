// Copilot-style practice assistant. It follows simple, deterministic rules; it is NOT the real Copilot. Model works without a browser.
(function () {
  const Base = typeof module !== 'undefined' ? require('./base.js') : window.SimBase;
  const E = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const FILES = { 'Q3-report.docx': ['Revenue grew 8% to $4.2M.', 'Customer churn fell to 2.1%.', 'Two new regions launch in Q4.'], 'Budget.xlsx': ['The marketing budget is $120k.', 'Hiring is frozen until March.', 'Travel is 15% under plan.'], 'Meeting-notes.docx': ['Ana will send the revised budget by Friday.', 'Ben will book the venue.', 'Cy will review the contract.'] };
  const GOAL = /\b(write|draft|summari[sz]e|create|list|explain|rewrite|plan|prepare|compare)\b/i, AUD = /\b(managers?|boss|customers?|clients?|team|executives?|board|colleagues?|stakeholders|students|staff)\b/i;
  const FMT = /\b(bullets?|points?|table|numbered|paragraph|one page|\d+ (?:short )?sentences?|(?:one|two|three|four) (?:short )?sentences?|\d+ words?|short|brief)\b/i, TONE = /\b(formal|friendly|professional|casual|polite|warm|concise|upbeat)\b/i;
  const words = s => (String(s).match(/\S+/g) || []).length, NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5 };
  const features = p => ({ goal: GOAL.test(p), context: /\b(about|regarding|because|so that|for our|for my)\b/i.test(p) || words(p) >= 12, audience: AUD.test(p), format: FMT.test(p), tone: TONE.test(p) });
  const count = p => { const m = p.match(/\b(\d+|one|two|three|four|five)\s+(?:short\s+)?(?:sentences?|bullets?|points?)/i); return m ? (NUMW[m[1].toLowerCase()] || +m[1]) : 0; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function refine(last, p) {
    const lines = last.split('\n'), hasG = /^(Hi|Hello|Dear)\b/.test(lines[0]); let g = hasG ? lines[0] : '', body = (hasG ? lines.slice(1) : lines).join(' ').replace(/•\s*/g, '').replace(/\s+/g, ' ').trim(), s = body.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (/\b(shorter|shorten|concise|brief)\b/i.test(p)) s = s.slice(0, 2);
    if (/\b(friendlier|friendly|warmer)\b/i.test(p)) { g = 'Hi there!'; s = s.map((x, i) => (i === s.length - 1 ? x.replace(/\.$/, '!') : x)); }
    if (/\bformal\b/i.test(p)) g = 'Dear colleague,';
    const out = /\bbullet/i.test(p) ? s.map(x => '• ' + x).join('\n') : s.join(' ');
    return g ? g + '\n' + out : out;
  }
  function reply(p, files, last) {
    const f = features(p);
    if (last && /\b(shorter|shorten|concise|brief|friendlier|friendly|warmer|formal|bullets?)\b/i.test(p) && !GOAL.test(p)) return refine(last, p);
    if (!f.goal) return 'What would you like me to do? Try starting with a verb such as draft, summarize or list.';
    if (/\b(summari[sz]e|action items?)\b/i.test(p)) {
      if (!files.length) return "I can't see a file to work from. Add the file with + Add content, or paste the text, and I'll use it.";
      let l = FILES[files[0]].slice(0, count(p) || 9); return /numbered|action items?/i.test(p) ? l.map((x, i) => `${i + 1}. ${x}`).join('\n') : /bullet|point/i.test(p) ? l.map(x => '• ' + x).join('\n') : l.join(' ');
    }
    const am = p.match(AUD), aud = am ? am[1].toLowerCase() : 'all', tone = (p.match(TONE) || [''])[0].toLowerCase();
    const g = tone === 'formal' || tone === 'professional' ? `Dear ${aud},` : /friendly|warm|upbeat/.test(tone) ? `Hi ${aud}!` : `Hello ${aud},`;
    const topic = ((p.match(/\babout ([^,.]+)/i) || [])[1] || 'this').replace(/\s+in\s+(?:\d+|one|two|three|four).*$/i, '').trim();
    let s = [`I'm writing about ${topic}.`, 'Here is the key point you need to know.', 'Please tell me if anything is unclear or if you would like to talk it through.', 'Thank you for your time.'];
    s = s.slice(0, count(p) || (tone === 'concise' ? 2 : 4));
    return g + '\n' + (/\bbullets?\b/i.test(p) ? s.map(x => '• ' + x).join('\n') : s.join(' '));
  }
  class CopilotSim extends Base {
    reset() { this.msgs = []; this.pending = []; }
    load(setup) { this.reset(); this.msgs = JSON.parse(JSON.stringify(setup.msgs || [])).map(m => ({ files: [], ...m })); this.steps = 0; this.keys = 0; if (this.root) { this.app.close(); this.inp.value = ''; } this.render(); }
    // grounding: does a sentence in a reply come from the file it was asked about?
    sourced(reply, file) { const src = FILES[file]; if (!src) return false; const r = String(reply || '').toLowerCase(); return src.some(x => r.includes(x.toLowerCase().replace(/\.$/, ''))); }
    // sensitive data: details that should not be pasted into an AI prompt (card numbers, ids, passwords, health notes)
    sensitive(prompt) { const p = String(prompt || ''); const hits = []; if (/\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/.test(p)) hits.push('a card number'); if (/\b\d{3}-\d{2}-\d{4}\b/.test(p)) hits.push('a national ID number'); if (/password|passcode|pin\s*[:=]/i.test(p)) hits.push('a password'); if (/\b(diagnos|medical record|patient|prescription)\w*/i.test(p)) hits.push('health information'); return hits; }
    features(p) { return features(p); } words(t) { return words(t); }
    users() { return this.msgs.filter(m => m.role === 'user'); } ais() { return this.msgs.filter(m => m.role === 'ai').map(m => m.text); }
    lastUser() { const u = this.users(); return u[u.length - 1]; } lastAI() { const a = this.ais(); return a[a.length - 1]; }
    attach(n) { if (!this.pending.includes(n)) this.op(() => { this.pending.push(n); }); }
    send(text) { const t = text.trim(); if (!t) return this.flash('Type a prompt first'); this.op(() => { const last = this.lastAI(); this.msgs.push({ role: 'user', text: t, files: [...this.pending] }); this.msgs.push({ role: 'ai', text: reply(t, this.pending, last), files: [] }); this.pending = []; }); }
    build() {
      this.app = AppUI.shell(this.root, { name: 'Copilot (practice assistant)', color: '#4f52b2', tabs: ['Chat', 'Notebooks', 'Agents'], on: 0, tip: 'Practice assistant: it follows simple rules. The real Copilot is different and its answers vary.', body: '<div class="cp"><div class="cp-log" aria-live="polite"></div><div class="cp-chips"></div><div class="cp-row"><textarea class="cp-in" rows="3" placeholder="Ask Copilot..." aria-label="Prompt"></textarea><div class="cp-btns"><button data-add>+ Add content</button><button data-send class="primary">Send</button></div></div></div>' });
      const $ = s => this.app.querySelector(s), dlg = $('.app-dlg'); this.log = $('.cp-log'); this.chips = $('.cp-chips'); this.inp = $('.cp-in'); this.fe = this.inp;
      $('[data-send]').addEventListener('click', () => { const v = this.inp.value; this.inp.value = ''; this.send(v); });
      this.inp.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('[data-send]').click(); } });
      $('[data-add]').addEventListener('click', () => this.app.dialog(`<h4>Add content</h4>${Object.keys(FILES).map(f => `<button class="pick" data-file="${E(f)}">📄 ${E(f)}</button>`).join('')}<div><button data-close>Cancel</button></div>`));
      dlg.addEventListener('click', e => { const f = e.target.closest('[data-file]'); if (f) { const n = f.dataset.file; this.app.close(); this.attach(n); } });
    }
    render() {
      if (!this.root) return;
      this.log.innerHTML = this.msgs.map(m => `<div class="cm ${m.role}"><b>${m.role === 'user' ? 'You' : 'Copilot'}</b>${m.files && m.files.length ? `<div class="muted">📎 ${m.files.map(E).join(', ')}</div>` : ''}<p>${E(m.text).replace(/\n/g, '<br>')}</p></div>`).join('') || '<p class="muted">Ask Copilot for something. Say what you want, why, who it is for, and the format.</p>';
      this.chips.innerHTML = this.pending.map(f => `<span class="chip">📎 ${E(f)}</span>`).join(''); this.log.scrollTop = this.log.scrollHeight;
      this.app.querySelector('.rd').textContent = `${this.users().length} message${this.users().length === 1 ? '' : 's'} sent`;
    }
  }
  if (typeof module !== 'undefined') module.exports = CopilotSim; else window.CopilotSim = CopilotSim;
})();
