// Shared helpers: one api() used by every page. It talks to the local server (SQLite) or, when config.js has Supabase
// settings, straight to Supabase (login + database). In cloud mode Row Level Security in the database keeps each user's data private.
const CFG = window.APP_CONFIG || {};
const CLOUD = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const SKEY = 'wb.session';

async function legacyApi(path, body) {
  if (['forgot', 'reset', 'resend'].includes(path)) throw new Error('This feature needs the cloud (Supabase) setup.');
  const route = path === 'deleteAccount' ? 'delete-account' : path;
  const r = await fetch('/api/' + route, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  let d = {}; try { d = await r.json(); } catch {}
  if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
  return d;
}

// ---- cloud mode (Supabase REST: Auth at /auth/v1, database at /rest/v1)
const store = { get() { try { return JSON.parse(localStorage.getItem(SKEY)); } catch { return null; } }, set(s) { localStorage.setItem(SKEY, JSON.stringify(s)); }, clear() { localStorage.removeItem(SKEY); } };
// Sign-in and sign-up messages. Shown in the visitor's language when a translation exists, otherwise in English.
function msgT(key, fallback) { return window.I18N ? I18N.t(key) : fallback; }
function friendly(d, status) {
  const code = d.error_code || d.code || '', raw = d.msg || d.message || d.error_description || d.error || '';
  // A suspended or banned account cannot sign in. Supabase's wording for this is not confirmed here, so we match its code and the word 'banned'.
  // The message does not say which, because the learner page cannot see the administrator's reason.
  if (code === 'user_banned' || /banned/i.test(raw)) return msgT('auth.err.suspended', 'This account cannot sign in right now. Contact the site administrator.');
  if (code === 'email_not_confirmed' || /not confirmed/i.test(raw)) return msgT('auth.err.confirm', 'Please confirm your email first. Check your inbox for the link.');
  if (code === 'invalid_credentials' || /invalid login/i.test(raw)) return msgT('auth.err.invalid', 'Email or password is incorrect.');
  if (code === 'user_already_exists' || /already registered/i.test(raw)) return msgT('auth.err.exists', 'That email is already registered. Try logging in.');
  if (status === 429 || /rate.?limit/i.test(code)) return msgT('auth.err.rate', 'Too many attempts. Please wait a few minutes and try again.');
  if (code === 'weak_password') return raw || msgT('auth.err.weak', 'Choose a stronger password (at least 8 characters).');
  return raw || msgT('auth.err.generic', 'Something went wrong. Try again.');
}
async function sb(path, { method = 'GET', body, token, headers = {} } = {}) {
  const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + path, { method, headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + (token || CFG.supabaseAnonKey), 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); let d = {}; try { d = t ? JSON.parse(t) : {}; } catch {}
  if (!r.ok) { const e = new Error(friendly(d, r.status)); e.status = r.status; throw e; }
  return d;
}
const toSession = d => ({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (d.expires_in || 3600), user: d.user });
const meOf = u => ({ name: (u.user_metadata && u.user_metadata.name) || u.email, email: u.email });
let refreshing = null;
async function accessToken() {
  let s = store.get(); if (!s) return null;
  if (s.expires_at - 30 > Date.now() / 1000) return s.access_token;
  refreshing = refreshing || sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } }).then(d => { const n = toSession(d); store.set(n); return n.access_token; }).catch(() => { store.clear(); return null; }).finally(() => (refreshing = null));
  return refreshing;
}
// Links in confirmation and reset emails come back as  #access_token=...&type=signup|recovery
const ready = (async () => {
  if (!CLOUD) return;
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('error_description')) { sessionStorage.setItem('wb.flash', h.get('error_description').replace(/\+/g, ' ')); history.replaceState(null, '', location.pathname + location.search); return; }
  if (!h.get('access_token')) return;
  const base = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600 }, type = h.get('type');
  history.replaceState(null, '', location.pathname + location.search);
  try { const user = await sb('/auth/v1/user', { token: base.access_token }); store.set(toSession({ ...base, user })); } catch { return; }
  location.href = type === 'recovery' ? '/reset.html' : '/dashboard.html';
})();
async function cloudApi(path, body) {
  await ready;
  const authed = async () => { const t = await accessToken(); if (!t) throw new Error('Log in to continue.'); return t; };
  const rest = async (p, o = {}) => { const t = await authed(); try { return await sb(p, { ...o, token: t }); } catch (e) { if (e.status === 401) { store.clear(); throw new Error('Your session expired. Please log in again.'); } throw e; } };
  switch (path) {
    case 'register': {
      const d = await sb('/auth/v1/signup', { method: 'POST', body: { email: body.email.trim(), password: body.password, data: { name: body.name.trim() } } }), u = d.user || d;
      if (u.identities && u.identities.length === 0) throw new Error('That email is already registered. Try logging in.');
      if (d.access_token) { store.set(toSession(d)); return { user: meOf(d.user) }; }
      return { confirm: true };
    }
    case 'login': { const d = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: body.email.trim(), password: body.password } }); store.set(toSession(d)); return { user: meOf(d.user) }; }
    case 'logout': { const t = store.get(); if (t) { try { await sb('/auth/v1/logout?scope=local', { method: 'POST', token: t.access_token }); } catch {} } store.clear(); return { ok: true }; }
    case 'me': { await authed(); return { user: meOf(store.get().user) }; }
    case 'progress':
      if (body) { await rest('/rest/v1/rpc/training_save_progress', { method: 'POST', body: { p_tool: body.tool, p_lesson: body.lesson, p_stage: body.stage, p_score: body.score, p_seconds: body.seconds, p_steps: body.steps } }); return { ok: true }; }
      return { progress: await rest('/rest/v1/training_progress?select=tool,lesson,stage,best,updated'), attempts: await rest('/rest/v1/training_attempts?select=tool,lesson,stage,score,seconds,steps,created&order=created.desc&limit=20') };
    case 'forgot': await sb('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + '/reset.html'), { method: 'POST', body: { email: body.email.trim() } }); return { ok: true };
    case 'resend': await sb('/auth/v1/resend', { method: 'POST', body: { type: 'signup', email: (body.email || '').trim() } }); return { ok: true };
    case 'reset': { const t = await accessToken(); if (!t) throw new Error('This reset link is no longer valid. Please request a new one.'); await sb('/auth/v1/user', { method: 'PUT', token: t, body: { password: body.password } }); return { ok: true }; }
    case 'deleteAccount': await rest('/rest/v1/rpc/training_delete_account', { method: 'POST', body: {} }); store.clear(); return { ok: true };
    default: throw new Error('Not available.');
  }
}
async function api(path, body) { return CLOUD ? cloudApi(path, body) : legacyApi(path, body); }
async function currentUser() { try { return (await api('me')).user; } catch { return null; } }
async function requireLogin() {
  const u = await currentUser(); if (!u) { location.href = '/login.html'; return null; }
  document.querySelectorAll('[data-user]').forEach(e => (e.textContent = u.name));
  document.querySelectorAll('[data-email]').forEach(e => (e.textContent = u.email));
  document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', async () => { await api('logout', {}); location.href = '/'; }));
  return u;
}
document.querySelectorAll('form[data-auth]').forEach(f => {
  const kind = f.dataset.auth, msg = f.querySelector('.msg'), btn = f.querySelector('button.btn');
  if (kind === 'login' || kind === 'register') currentUser().then(u => { if (u) location.href = '/dashboard.html'; });
  ready.then(() => { const fl = sessionStorage.getItem('wb.flash'); if (fl) { msg.textContent = fl; sessionStorage.removeItem('wb.flash'); } });
  f.addEventListener('submit', async e => {
    e.preventDefault(); msg.className = 'msg'; msg.textContent = ''; btn.disabled = true; const data = Object.fromEntries(new FormData(f));
    try {
      if ((kind === 'register' || kind === 'reset') && String(data.password).length < 8) throw new Error('Use a password of at least 8 characters.');
      if (kind === 'reset' && data.password !== data.password2) throw new Error('The two passwords do not match.');
      const r = await api(kind, data);
      const note = kind === 'forgot' ? 'If that email has an account, a reset link is on its way. Check your inbox.' : r && r.confirm ? 'Almost done: check your email and click the link to confirm your account, then log in.' : '';
      if (note) { msg.className = 'msg ok'; msg.textContent = note; btn.disabled = false; return; }
      location.href = '/dashboard.html';
    } catch (err) { msg.textContent = err.message; btn.disabled = false; }
  });
  const rs = f.querySelector('[data-resend]');
  if (rs) rs.addEventListener('click', async () => { msg.className = 'msg'; msg.textContent = ''; try { await api('resend', { email: f.elements.email.value }); msg.className = 'msg ok'; msg.textContent = 'If that email is waiting for confirmation, we sent a new link.'; } catch (err) { msg.textContent = err.message; } });
});
