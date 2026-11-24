// Zero-dependency server: Node >= 22.5 (built-in node:sqlite, crypto, http).
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const PROD = process.env.NODE_ENV === 'production';
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const PUB = path.join(__dirname, '..', 'public');
fs.mkdirSync(DATA, { recursive: true });

const db = new DatabaseSync(path.join(DATA, process.env.DB_FILE || 'training.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, pass TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS progress(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, tool TEXT NOT NULL, lesson TEXT NOT NULL, stage TEXT NOT NULL, best INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(user_id,tool,lesson,stage));
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, tool TEXT, lesson TEXT, stage TEXT, score INTEGER, seconds INTEGER, steps INTEGER, created INTEGER NOT NULL);`);

const q = {
  userByEmail: db.prepare('SELECT * FROM users WHERE email=?'),
  addUser: db.prepare('INSERT INTO users(name,email,pass,created) VALUES(?,?,?,?)'),
  addSession: db.prepare('INSERT INTO sessions VALUES(?,?,?)'),
  session: db.prepare('SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?'),
  delSession: db.prepare('DELETE FROM sessions WHERE token=?'),
  delUser: db.prepare('DELETE FROM users WHERE id=?'),
  purge: db.prepare('DELETE FROM sessions WHERE expires<=?'),
  progress: db.prepare('SELECT tool,lesson,stage,best,updated FROM progress WHERE user_id=?'),
  attempts: db.prepare('SELECT tool,lesson,stage,score,seconds,steps,created FROM attempts WHERE user_id=? ORDER BY id DESC LIMIT 20'),
  upsert: db.prepare(`INSERT INTO progress VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,tool,lesson,stage) DO UPDATE SET best=MAX(best,excluded.best), updated=excluded.updated`),
  addAttempt: db.prepare('INSERT INTO attempts(user_id,tool,lesson,stage,score,seconds,steps,created) VALUES(?,?,?,?,?,?,?,?)'),
};

// ---- helpers
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hashPw = pw => { const salt = crypto.randomBytes(16); return salt.toString('hex') + ':' + crypto.scryptSync(pw, salt, 64).toString('hex'); };
const checkPw = (pw, stored) => {
  const [s, h] = stored.split(':'); const a = Buffer.from(h, 'hex');
  const b = crypto.scryptSync(pw, Buffer.from(s, 'hex'), 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const send = (res, code, obj, headers = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(obj));
};
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(c => c[0]));
const clientIp = req => (process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress;
const hits = new Map();
const limited = (key, max, win) => { const n = Date.now(), a = (hits.get(key) || []).filter(t => n - t < win); a.push(n); hits.set(key, a); return a.length > max; };
setInterval(() => { const n = Date.now(); for (const [k, a] of hits) if (!a.some(t => n - t < 900000)) hits.delete(k); q.purge.run(n); }, 600000).unref();

const readBody = req => new Promise((ok, no) => {
  let d = ''; req.on('data', c => { d += c; if (d.length > 20000) { no(new Error('Request too large.')); req.destroy(); } });
  req.on('end', () => { try { ok(JSON.parse(d || '{}')); } catch { no(new Error('Invalid JSON.')); } });
});
const TWO_WEEKS = 14 * 86400;
const cookie = (v, age) => `sid=${v}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${PROD ? '; Secure' : ''}`;
const startSession = (res, uid, code, body) => {
  const tok = crypto.randomBytes(32).toString('hex');
  q.addSession.run(sha(tok), uid, Date.now() + TWO_WEEKS * 1000);
  send(res, code, body, { 'Set-Cookie': cookie(tok, TWO_WEEKS) });
};
const userOf = req => { const t = cookies(req).sid; return t ? q.session.get(sha(t), Date.now()) : null; };

// ---- API
const STAGES = ['why', 'guided', 'unguided', 'challenge'];
async function api(req, res, route) {
  if (req.method === 'POST' && !String(req.headers['content-type'] || '').includes('application/json'))
    return send(res, 415, { error: 'Unsupported request.' });
  const ip = clientIp(req);

  if (route === 'register' && req.method === 'POST') {
    if (limited('r' + ip, 10, 900000)) return send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const b = await readBody(req);
    const name = String(b.name || '').trim(), email = String(b.email || '').trim().toLowerCase(), pw = String(b.password || '');
    if (!name || name.length > 60) return send(res, 400, { error: 'Enter your name (up to 60 characters).' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return send(res, 400, { error: 'Enter a valid email address.' });
    if (pw.length < 8 || pw.length > 200) return send(res, 400, { error: 'Use a password of at least 8 characters.' });
    if (q.userByEmail.get(email)) return send(res, 409, { error: 'That email is already registered. Try logging in.' });
    const r = q.addUser.run(name, email, hashPw(pw), Date.now());
    return startSession(res, Number(r.lastInsertRowid), 201, { user: { name, email } });
  }
  if (route === 'login' && req.method === 'POST') {
    const b = await readBody(req); const email = String(b.email || '').trim().toLowerCase();
    if (limited('l' + ip, 15, 900000) || limited('e' + email, 10, 900000)) return send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    const u = q.userByEmail.get(email);
    if (!u || !checkPw(String(b.password || ''), u.pass)) return send(res, 401, { error: 'Email or password is incorrect.' });
    return startSession(res, u.id, 200, { user: { name: u.name, email: u.email } });
  }
  if (route === 'logout' && req.method === 'POST') {
    const t = cookies(req).sid; if (t) q.delSession.run(sha(t));
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
  }
  const user = userOf(req);
  if (!user) return send(res, 401, { error: 'Log in to continue.' });
  if (route === 'me') return send(res, 200, { user: { name: user.name, email: user.email } });
  if (route === 'delete-account' && req.method === 'POST') { q.delUser.run(user.id); return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) }); }
  if (route === 'progress' && req.method === 'GET')
    return send(res, 200, { progress: q.progress.all(user.id), attempts: q.attempts.all(user.id) });
  if (route === 'progress' && req.method === 'POST') {
    const b = await readBody(req); const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    if (!/^[a-z]{2,20}$/.test(b.tool) || !/^[\w-]{1,40}$/.test(b.lesson) || !STAGES.includes(b.stage) ||
        !int(b.score, 0, 100) || !int(b.seconds, 0, 86400) || !int(b.steps, 0, 10000))
      return send(res, 400, { error: 'Invalid progress data.' });
    const now = Date.now();
    q.upsert.run(user.id, b.tool, b.lesson, b.stage, b.score, now);
    q.addAttempt.run(user.id, b.tool, b.lesson, b.stage, b.score, b.seconds, b.steps, now);
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'Not found.' });
}

// ---- static files
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const SEC = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://*.supabase.co" + (process.env.CSP_CONNECT ? ' ' + process.env.CSP_CONNECT : '') + "; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  ...(PROD ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}),
};
function serve(req, res, url) {
  if (url.pathname === '/assets/js/config.js' && process.env.SUPABASE_URL) { // cloud mode for local testing: config comes from the environment
    res.writeHead(200, { 'Content-Type': MIME['.js'], 'Cache-Control': 'no-cache', ...SEC });
    return res.end('window.APP_CONFIG = ' + JSON.stringify({ supabaseUrl: process.env.SUPABASE_URL, supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '' }) + ';');
  }
  const p = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = path.join(PUB, p);
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Page not found'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...SEC });
  req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url.pathname.slice(5));
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    serve(req, res, url);
  } catch (e) {
    if (!res.headersSent) send(res, 400, { error: e.message || 'Request failed.' }); else res.end();
  }
});
if (require.main === module) server.listen(PORT, () => console.log(`Training site running on http://localhost:${PORT}`));
module.exports = server;
