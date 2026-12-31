// Vercel cron job (runs once a day, see vercel.json). Makes one tiny database call so a free Supabase project is not paused for inactivity.
// Uses the same public address and key as the site (public/assets/js/config.js). SUPABASE_URL and SUPABASE_ANON_KEY override them if set.
// CRON_SECRET is optional but recommended.
const fs = require('fs'), path = require('path');
const siteConfig = () => {
  try {
    const text = fs.readFileSync(path.join(__dirname, '..', 'public', 'assets', 'js', 'config.js'), 'utf8');
    const pick = name => (text.match(new RegExp(name + ": '([^']*)'")) || [])[1];
    return { url: pick('supabaseUrl'), key: pick('supabaseAnonKey') };
  } catch { return {}; }
};
module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false, error: 'unauthorized' });
  const env = process.env, site = env.SUPABASE_URL && env.SUPABASE_ANON_KEY ? { url: env.SUPABASE_URL, key: env.SUPABASE_ANON_KEY } : siteConfig();
  const { url, key } = site;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'no Supabase address or key found' });
  try {
    const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/training_ping', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: '{}' });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status });
  } catch (e) { return res.status(502).json({ ok: false, error: 'could not reach Supabase' }); }
};
