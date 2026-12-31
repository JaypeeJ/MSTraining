// Vercel cron job (runs once a day, see vercel.json). Makes one tiny database call so a free Supabase project is not paused for inactivity.
// Needs two environment variables in Vercel: SUPABASE_URL and SUPABASE_ANON_KEY. CRON_SECRET is optional but recommended.
module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false, error: 'unauthorized' });
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'SUPABASE_URL and SUPABASE_ANON_KEY are not set' });
  try {
    const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/training_ping', { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: '{}' });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status });
  } catch (e) { return res.status(502).json({ ok: false, error: 'could not reach Supabase' }); }
};
