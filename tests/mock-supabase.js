// A small stand-in for Supabase (Auth + REST + the three functions) so the browser code can be tested without the internet.
// It follows Supabase's documented endpoints. It is NOT the real service: real error wording and edge cases may differ.
// Usage: node tests/mock-supabase.js <port> [--confirm] [--ttl=seconds]
const http = require('http'), crypto = require('crypto');
const ANON = 'anon-test-key';
function start(port, opts = {}) {
  const ttl = opts.ttl || 3600, confirmMode = !!opts.confirm;
  const users = new Map(), access = new Map(), refresh = new Map(); let progress = [], attempts = [], mail = [];
  const rid = () => crypto.randomBytes(12).toString('hex');
  const userObj = u => ({ id: u.id, email: u.email, user_metadata: u.meta, identities: [{ id: u.id }] });
  const session = u => { const a = 'at_' + rid(), r = 'rt_' + rid(); access.set(a, { uid: u.id, exp: Date.now() + ttl * 1000 }); refresh.set(r, u.id); return { access_token: a, token_type: 'bearer', expires_in: ttl, refresh_token: r, user: userObj(u) }; };
  const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
  const who = req => { const t = access.get((req.headers.authorization || '').replace('Bearer ', '')); if (!t) return { err: 'bad' }; if (t.exp < Date.now()) return { err: 'expired' }; return { u: [...users.values()].find(x => x.id === t.uid) }; };
  const jwtErr = (res, e) => (e === 'expired' ? send(res, 401, { code: 'PGRST303', message: 'JWT expired' }) : send(res, 401, { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' }));
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info, prefer', 'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS' }); return res.end(); }
    let raw = ''; req.on('data', c => (raw += c)); req.on('end', () => {
      let b = {}; try { b = raw ? JSON.parse(raw) : {}; } catch {}
      const url = new URL(req.url, 'http://x'), p = url.pathname, m = req.method;
      // test helpers (not part of Supabase)
      if (p === '/__mail') return send(res, 200, mail);
      if (p === '/__db') return send(res, 200, { users: users.size, progress, attempts: attempts.length });
      if (p === '/__confirm') { const u = users.get(b.email); u.confirmed = true; return send(res, 200, session(u)); }
      if (p === '/__recovery') { const u = users.get(b.email); return send(res, 200, session(u)); }
      if (req.headers.apikey !== ANON) return send(res, 401, { message: 'Invalid API key' });
      // Auth
      if (p === '/auth/v1/signup' && m === 'POST') {
        const email = String(b.email || '').toLowerCase();
        if (!/^[^\s@]+@[^\s@]+$/.test(email)) return send(res, 422, { code: 422, error_code: 'validation_failed', msg: 'Unable to validate email address: invalid format' });
        if (String(b.password || '').length < 6) return send(res, 422, { code: 422, error_code: 'weak_password', msg: 'Password should be at least 6 characters.' });
        if (users.has(email)) return confirmMode ? send(res, 200, { id: rid(), email, identities: [], user_metadata: {} }) : send(res, 422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
        const u = { id: crypto.randomUUID(), email, pass: b.password, meta: b.data || {}, confirmed: !confirmMode }; users.set(email, u);
        if (confirmMode) { mail.push({ type: 'signup', email }); return send(res, 200, userObj(u)); }
        return send(res, 200, session(u));
      }
      if (p === '/auth/v1/token' && m === 'POST') {
        if (url.searchParams.get('grant_type') === 'password') {
          const u = users.get(String(b.email || '').toLowerCase());
          if (!u || u.pass !== b.password) return send(res, 400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
          if (!u.confirmed) return send(res, 400, { code: 400, error_code: 'email_not_confirmed', msg: 'Email not confirmed' });
          // Test hook: an account whose email starts with 'banned' is treated as suspended or banned by an administrator.
          if (u.email.startsWith('banned')) return send(res, 400, { code: 400, error_code: 'user_banned', msg: 'User is banned' });
          return send(res, 200, session(u));
        }
        if (url.searchParams.get('grant_type') === 'refresh_token') {
          const uid = refresh.get(b.refresh_token); if (!uid) return send(res, 400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' });
          refresh.delete(b.refresh_token); return send(res, 200, session([...users.values()].find(x => x.id === uid)));
        }
      }
      if (p === '/auth/v1/user') {
        const w = who(req); if (w.err) return jwtErr(res, w.err);
        if (m === 'GET') return send(res, 200, userObj(w.u));
        if (m === 'PUT') { if (String(b.password || '').length < 6) return send(res, 422, { code: 422, error_code: 'weak_password', msg: 'Password should be at least 6 characters.' }); w.u.pass = b.password; return send(res, 200, userObj(w.u)); }
      }
      if (p === '/auth/v1/logout' && m === 'POST') { const w = who(req); if (w.err) return jwtErr(res, w.err); for (const [k, v] of refresh) if (v === w.u.id) refresh.delete(k); return send(res, 204); }
      if (p === '/auth/v1/recover' && m === 'POST') { const email = String(b.email || '').toLowerCase(); if (users.has(email)) mail.push({ type: 'recovery', email, redirect: url.searchParams.get('redirect_to') }); return send(res, 200, {}); }
      if (p === '/auth/v1/resend' && m === 'POST') { mail.push({ type: 'resend', email: b.email }); return send(res, 200, {}); }
      // REST (Row Level Security: only the signed-in user's own rows)
      if (p === '/rest/v1/training_progress' && m === 'GET') { const w = who(req); return send(res, 200, w.u ? progress.filter(r => r.user_id === w.u.id).map(({ user_id, ...r }) => r) : []); }
      if (p === '/rest/v1/training_attempts' && m === 'GET') { const w = who(req); const lim = +url.searchParams.get('limit') || 1000; return send(res, 200, w.u ? attempts.filter(r => r.user_id === w.u.id).sort((a, c) => c.id - a.id).slice(0, lim).map(({ user_id, id, ...r }) => r) : []); }
      if (p === '/rest/v1/rpc/training_ping') return send(res, 200, 1);
      if (p === '/rest/v1/rpc/training_save_progress' && m === 'POST') {
        const w = who(req); if (w.err || !w.u) return w.err === 'expired' ? jwtErr(res, 'expired') : send(res, 401, { code: '42501', message: 'permission denied for function training_save_progress' });
        const ok = /^[a-z]{2,20}$/.test(b.p_tool) && /^[\w-]{1,40}$/.test(b.p_lesson) && ['why', 'guided', 'unguided', 'challenge'].includes(b.p_stage) && int(b.p_score, 0, 100) && int(b.p_seconds, 0, 86400) && int(b.p_steps, 0, 10000);
        if (!ok) return send(res, 400, { code: '23514', message: 'new row for relation "attempts" violates check constraint' });
        if (attempts.filter(a => a.user_id === w.u.id && a.t > Date.now() - 60000).length >= 30) return send(res, 400, { code: 'P0001', message: 'too many saves, slow down' });
        attempts.push({ id: attempts.length + 1, user_id: w.u.id, tool: b.p_tool, lesson: b.p_lesson, stage: b.p_stage, score: b.p_score, seconds: b.p_seconds, steps: b.p_steps, created: new Date().toISOString(), t: Date.now() });
        const ex = progress.find(r => r.user_id === w.u.id && r.tool === b.p_tool && r.lesson === b.p_lesson && r.stage === b.p_stage);
        if (ex) { ex.best = Math.max(ex.best, b.p_score); ex.updated = new Date().toISOString(); } else progress.push({ user_id: w.u.id, tool: b.p_tool, lesson: b.p_lesson, stage: b.p_stage, best: b.p_score, updated: new Date().toISOString() });
        return send(res, 204);
      }
      if (p === '/rest/v1/rpc/training_delete_account' && m === 'POST') {
        const w = who(req); if (w.err || !w.u) return send(res, 401, { code: '42501', message: 'permission denied for function training_delete_account' });
        users.delete(w.u.email); progress = progress.filter(r => r.user_id !== w.u.id); attempts = attempts.filter(r => r.user_id !== w.u.id); return send(res, 204);
      }
      send(res, 404, { message: 'not found' });
    });
  });
  return new Promise(r => server.listen(port, () => r(server)));
}
module.exports = start;
if (require.main === module) {
  const a = process.argv.slice(2), ttl = (a.find(x => x.startsWith('--ttl=')) || '').split('=')[1];
  start(+a[0], { confirm: a.includes('--confirm'), ttl: ttl ? +ttl : 0 }).then(() => console.log('mock-supabase listening on ' + a[0]));
}
