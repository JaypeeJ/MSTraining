// Run with: npm test   (starts a temporary server and database, then checks everything)
const os = require('os'), fs = require('fs'), path = require('path'), assert = require('assert');
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-'));
const server = require('./server'), Sheet = require('../public/assets/js/sheet.js'), LESSONS = require('../public/excel/lessons.js');

(async () => {
  await new Promise(r => server.listen(0, r)); const base = 'http://localhost:' + server.address().port;
  let cookie = '';
  const call = async (p, body, ck = cookie) => {
    const r = await fetch(base + p, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Cookie: ck }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    return { s: r.status, d: await r.json().catch(() => ({})), h: r.headers };
  };
  const ok = (n) => console.log('  ok -', n);

  assert.equal((await call('/api/progress', null, '')).s, 401); ok('progress requires login');
  assert.equal((await call('/api/register', { name: 'Ana', email: 'bad', password: 'password1' })).s, 400); ok('rejects bad email');
  assert.equal((await call('/api/register', { name: 'Ana', email: 'a@x.com', password: 'short' })).s, 400); ok('rejects short password');
  let r = await call('/api/register', { name: 'Ana', email: 'A@x.com', password: 'password1' }); assert.equal(r.s, 201); ok('registers (email lowercased)');
  assert.ok(/HttpOnly/.test(r.h.get('set-cookie'))); ok('session cookie is HttpOnly');
  assert.equal((await call('/api/register', { name: 'Ana', email: 'a@x.com', password: 'password1' })).s, 409); ok('rejects duplicate email');
  assert.equal((await call('/api/me')).d.user.name, 'Ana'); ok('session works');
  const ana = cookie;
  const row = new (require('node:sqlite').DatabaseSync)(path.join(process.env.DATA_DIR, 'training.db')).prepare('SELECT pass FROM users').get();
  assert.ok(!row.pass.includes('password1') && row.pass.includes(':')); ok('password stored hashed');
  assert.equal((await call('/api/progress', { tool: 'excel', lesson: 'sum', stage: 'guided', score: 80, seconds: 20, steps: 2 })).s, 200);
  await call('/api/progress', { tool: 'excel', lesson: 'sum', stage: 'guided', score: 60, seconds: 30, steps: 3 });
  r = await call('/api/progress'); assert.equal(r.d.progress[0].best, 80); assert.equal(r.d.attempts.length, 2); ok('progress keeps best score, logs attempts');
  assert.equal((await call('/api/progress', { tool: 'excel', lesson: 'sum', stage: 'hack', score: 999, seconds: 1, steps: 1 })).s, 400); ok('validates progress input');
  assert.equal((await call('/api/progress', { tool: 'excel', lesson: 'sum', stage: 'challenge', score: 85, seconds: 40, steps: 3 })).s, 200); r = await call('/api/progress'); assert.ok(r.d.progress.some(p => p.stage === 'challenge' && p.best === 85)); ok('the timed speed-run stage is accepted and stored');
  await call('/api/register', { name: 'Ben', email: 'b@x.com', password: 'password2' });
  assert.equal((await call('/api/progress')).d.progress.length, 0); ok('users cannot see each other\'s progress');
  await call('/api/logout', {}); assert.equal((await call('/api/me', null, ana)).s, 200);
  assert.equal((await call('/api/me', null, '')).s, 401);
  r = await call('/api/login', { email: 'a@x.com', password: 'wrong' }); assert.equal(r.s, 401); ok('rejects wrong password');
  r = await call('/api/login', { email: 'a@x.com', password: 'password1' }); assert.equal(r.s, 200); ok('login works');
  await call('/api/logout', {}, cookie); assert.equal((await call('/api/me', null, cookie)).s, 401); ok('logout invalidates session');
  assert.equal((await fetch(base + '/')).status, 200);
  const raw = await new Promise(res => { const c = require('net').connect(server.address().port, () => c.write('GET /%2e%2e/server/server.js HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')); let d = ''; c.on('data', x => (d += x)); c.on('end', () => res(d)); });
  assert.ok(!raw.includes('createServer') && !/^HTTP\/1.1 200/.test(raw)); ok('static pages served, no path traversal');

  // Local mode: account deletion removes everything
  r = await call('/api/register', { name: 'Zed', email: 'z@x.com', password: 'password3' }); const zck = cookie;
  await call('/api/progress', { tool: 'excel', lesson: 'zz-test', stage: 'why', score: 100, seconds: 1, steps: 0 }, zck);
  const dbx = new (require('node:sqlite').DatabaseSync)(path.join(process.env.DATA_DIR, 'training.db'));
  assert.equal(dbx.prepare('SELECT COUNT(*) c FROM progress WHERE lesson=?').get('zz-test').c, 1);
  assert.equal((await call('/api/delete-account', {}, zck)).s, 200); assert.equal((await call('/api/me', null, zck)).s, 401);
  assert.equal((await call('/api/login', { email: 'z@x.com', password: 'password3' }, '')).s, 401);
  assert.equal(dbx.prepare('SELECT COUNT(*) c FROM progress WHERE lesson=?').get('zz-test').c, 0); assert.equal(dbx.prepare("SELECT COUNT(*) c FROM attempts WHERE lesson='zz-test'").get().c, 0); ok('local mode: deleting an account removes the user, sessions, progress and attempts');
  // Supabase schema safety rules (text checks on supabase/schema.sql)
  const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8').toLowerCase();
  assert.equal((sql.match(/enable row level security/g) || []).length, 2); assert.ok(!/create policy[^;]*for (insert|update|delete|all)/.test(sql)); assert.ok(/for select to authenticated using \(auth\.uid\(\) = user_id\)/.test(sql));
  assert.ok(/revoke all on function public\.training_save_progress[^;]*from public, anon/.test(sql) && /grant execute on function public\.training_save_progress[^;]*to authenticated/.test(sql));
  assert.ok(/security definer set search_path/.test(sql) && /greatest\(public\.training_progress\.best, excluded\.best\)/.test(sql) && /too many saves/.test(sql) && /on delete cascade/.test(sql)); ok('schema.sql: RLS on, read-only policies, writes only via guarded functions, best score kept');
  // Keep-alive function
  const ka = require('../api/keepalive.js'), fres = () => { const o = {}; o.status = c => { o.code = c; return o; }; o.json = b => { o.body = b; return o; }; return o; };
  const realFetch = global.fetch; let seen; global.fetch = async (u, init) => { seen = { u, init }; return { ok: true, status: 200 }; };
  process.env.SUPABASE_URL = 'https://abc.supabase.co/'; process.env.SUPABASE_ANON_KEY = 'k';
  let ko = fres(); await ka({ headers: {} }, ko); assert.equal(ko.code, 200); assert.equal(seen.u, 'https://abc.supabase.co/rest/v1/rpc/training_ping'); assert.equal(seen.init.headers.apikey, 'k');
  process.env.CRON_SECRET = 's'; ko = fres(); await ka({ headers: {} }, ko); assert.equal(ko.code, 401); ko = fres(); await ka({ headers: { authorization: 'Bearer s' } }, ko); assert.equal(ko.code, 200);
  global.fetch = async () => { throw new Error('down'); }; ko = fres(); await ka({ headers: { authorization: 'Bearer s' } }, ko); assert.equal(ko.code, 502);
  delete process.env.SUPABASE_URL; global.fetch = async u => { seen = { u }; return { ok: true, status: 200 }; }; ko = fres(); await ka({ headers: { authorization: 'Bearer s' } }, ko); assert.equal(ko.code, 200); assert.match(seen.u, /^https:\/\/[a-z]{20}\.supabase\.co\/rest\/v1\/rpc\/training_ping$/);
  global.fetch = realFetch; delete process.env.CRON_SECRET; delete process.env.SUPABASE_ANON_KEY; ok('keep-alive: pings the database, checks the cron secret, reports failures');
  // Learning aids: every lesson has a goal, a key idea and two common mistakes
  const XT = require('../public/assets/js/lesson-extras.js'); let nx = 0;
  for (const d of fs.readdirSync(path.join(__dirname, '..', 'public'))) { let ls; try { ls = require('../public/' + d + '/lessons.js'); } catch { continue; } for (const l of ls) { const e = XT[d + '/' + l.id]; nx++; assert.ok(e, d + '/' + l.id + ' needs learning aids'); assert.ok(e.goal.length > 10 && e.goal.length < 140 && e.key.length > 10 && e.key.length < 160, d + '/' + l.id + ': goal and key idea should be short'); assert.equal(e.mistakes.length, 2); assert.ok(e.mistakes.every(m => m.length > 8 && m.length < 140), d + '/' + l.id + ' mistakes'); assert.ok(![e.goal, e.key, ...e.mistakes].some(x => /<\/?[a-z]/i.test(x)), d + '/' + l.id + ' must be plain text, no HTML tags'); } }
  assert.equal(nx, Object.keys(XT).length); ok(`learning aids: all ${nx} lessons have a goal, key idea and two mistakes, and none are orphaned`);
  // Simulator: replay each lesson's intended solution, and confirm unsolved state fails
  const type = (s, ref, txt) => { s.sel = { a: { c: 'ABCDEFGH'.indexOf(ref[0]), r: +ref.slice(1) - 1 }, f: { c: 'ABCDEFGH'.indexOf(ref[0]), r: +ref.slice(1) - 1 } }; s.commit(txt); };
  const fillTo = (s, from, to) => { const c = 'ABCDEFGH'.indexOf(from[0]); s.sel = { a: { c, r: +from.slice(1) - 1 }, f: { c, r: +to.slice(1) - 1 } }; s.fillDown(); };
  const fresh = (g) => { const s = new Sheet(null); s.load(g.setup); return s; };
  const L = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  for (const st of ['guided', 'unguided']) for (const l of LESSONS) assert.ok(!l[st].check(fresh(l[st])), l.id + ' must not pass untouched');
  let s = fresh(L['enter-data'].guided); type(s, 'A1', 'Apples'); type(s, 'B1', '12'); assert.ok(L['enter-data'].guided.check(s));
  s = fresh(L['enter-data'].unguided); type(s, 'A2', 'Rent'); type(s, 'B2', '950'); assert.ok(L['enter-data'].unguided.check(s));
  s = fresh(L.formulas.guided); type(s, 'B3', '=B1*B2'); assert.ok(L.formulas.guided.check(s));
  s = fresh(L.formulas.guided); type(s, 'B3', '120'); assert.ok(!L.formulas.guided.check(s)); ok('typing the answer instead of a formula fails');
  s = fresh(L.formulas.unguided); type(s, 'B3', '=B1-B2'); assert.ok(L.formulas.unguided.check(s));
  s = fresh(L.sum.guided); s.sel = { a: { c: 1, r: 4 }, f: { c: 1, r: 4 } }; s.autoSum(); assert.equal(s.pending, '=SUM(B1:B4)'); ok('AutoSum proposes the right range');
  type(s, 'B5', '=SUM(B1:B4)'); assert.ok(L.sum.guided.check(s)); assert.equal(s.v('B5'), 355);
  s = fresh(L.sum.unguided); type(s, 'C6', '=SUM(C1:C5)'); assert.ok(L.sum.unguided.check(s));
  s = fresh(L.relative.guided); type(s, 'C2', '=A2*B2'); fillTo(s, 'C2', 'C4'); assert.ok(L.relative.guided.check(s)); assert.equal(s.v('C4'), 24); assert.equal(s.r('C3'), '=A3*B3');
  s = fresh(L.relative.unguided); type(s, 'C2', '=A2-B2'); fillTo(s, 'C2', 'C5'); assert.ok(L.relative.unguided.check(s));
  s = fresh(L.absolute.guided); type(s, 'C4', '=B4*$B$1'); fillTo(s, 'C4', 'C6'); assert.ok(L.absolute.guided.check(s)); assert.equal(s.v('C5'), 25); assert.equal(s.r('C6'), '=B6*$B$1');
  s = fresh(L.absolute.guided); type(s, 'C4', '=B4*B1'); fillTo(s, 'C4', 'C6'); assert.ok(!L.absolute.guided.check(s)); ok('relative reference without $ fails the absolute lesson');
  s = fresh(L.absolute.unguided); type(s, 'C4', '=$B$1*B4'); fillTo(s, 'C4', 'C6'); assert.ok(L.absolute.unguided.check(s));
  s = fresh(L.format.guided); s.sel = { a: { c: 0, r: 0 }, f: { c: 1, r: 0 } }; s.toggle('bold', true); s.sel = { a: { c: 1, r: 1 }, f: { c: 1, r: 2 } }; s.toggle('fmt', 'cur'); assert.ok(L.format.guided.check(s)); assert.equal(s.show('B2'), '$3.50'); assert.equal(s.v('B2'), 3.5);
  s = fresh(L.format.unguided); s.sel = { a: { c: 0, r: 0 }, f: { c: 1, r: 0 } }; s.toggle('bold', true); s.sel = { a: { c: 1, r: 1 }, f: { c: 1, r: 2 } }; s.toggle('fmt', 'pct'); assert.ok(L.format.unguided.check(s));
  ok('all 6 lessons solvable; wrong approaches rejected');
  // PowerPoint model: replay each lesson solution
  const SL = require('../public/assets/js/slides.js'), PL = Object.fromEntries(require('../public/powerpoint/lessons.js').map(l => [l.id, l]));
  const ps = g => { const x = new SL(null); x.load(g.setup); return x; };
  for (const st of ['guided', 'unguided']) for (const l of Object.values(PL)) assert.ok(!l[st].check(ps(l[st])), l.id + ' must not pass untouched');
  let p1 = ps(PL['new-slide'].guided); p1.newSlide(); p1.slides[1].title = 'Agenda'; p1.slides[1].body = 'Goals'; assert.ok(PL['new-slide'].guided.check(p1));
  p1 = ps(PL['new-slide'].unguided); p1.newSlide(); p1.slides[1].title = 'Budget'; p1.slides[1].body = 'Hiring'; assert.ok(PL['new-slide'].unguided.check(p1));
  p1 = ps(PL.reorder.guided); p1.move(2, 1); assert.ok(PL.reorder.guided.check(p1)); assert.equal(p1.steps, 1);
  p1 = ps(PL.reorder.unguided); p1.move(3, 1); p1.move(3, 2); assert.ok(PL.reorder.unguided.check(p1));
  p1 = ps(PL['duplicate-delete'].guided); p1.sel = 1; p1.duplicate(); p1.sel = 3; p1.remove(); assert.ok(PL['duplicate-delete'].guided.check(p1));
  p1 = ps(PL['duplicate-delete'].unguided); p1.sel = 3; p1.duplicate(); p1.sel = 2; p1.remove(); assert.ok(PL['duplicate-delete'].unguided.check(p1));
  p1 = ps(PL.master.guided); p1.setMaster(true); p1.setMasterColor('green'); p1.setMaster(false); assert.ok(PL.master.guided.check(p1)); assert.equal(p1.steps, 3);
  p1 = ps(PL.master.guided); for (let i = 0; i < 3; i++) { p1.sel = i; p1.setSlideColor('green'); }
  assert.ok(!PL.master.guided.check(p1) && PL.master.guided.warn(p1)); ok('PowerPoint: lessons solvable, per-slide color override rejected with a warning');
  p1 = ps(PL.master.unguided); p1.setMaster(true); p1.setMasterColor('blue'); p1.setMaster(false); assert.ok(PL.master.unguided.check(p1));
  // Phase 3 models: replay each lesson solution
  const OL = require('../public/assets/js/outlook.js'), TM = require('../public/assets/js/teams.js'), { OneDriveSim: OD, SharePointSim: SP } = require('../public/assets/js/files.js');
  const byId = ls => Object.fromEntries(ls.map(l => [l.id, l]));
  const mk = (Sim, g) => { const x = new Sim(null); x.load(g.setup); return x; };
  // OneNote: links, sharing and page management (new lessons)
  const ONL = byId(require('../public/onenote/lessons.js')), ONS = require('../public/assets/js/onenote.js');
  for (const st of ['guided', 'unguided']) for (const l of ['links', 'sharing', 'pages']) { const x = new ONS(null); x.load(ONL[l][st].setup); assert.ok(!ONL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let on = mk(ONS, ONL.links.guided); on.linkPage(0, 0, 1, 0); assert.ok(ONL.links.guided.check(on)); assert.equal(on.steps, 1);
  on = mk(ONS, ONL.links.guided); on.sections[0].pages[0].html += '<p>Total 40,000.</p>'; assert.ok(!ONL.links.guided.check(on) && ONL.links.guided.warn(on)); ok('OneNote: copying the budget figures instead of linking is rejected with a warning');
  on = mk(ONS, ONL.links.unguided); on.linkPage(0, 0, 1, 0); assert.ok(ONL.links.unguided.check(on)); on = mk(ONS, ONL.links.unguided); on.linkPage(0, 0, 0, 0); assert.ok(!ONL.links.unguided.check(on)); ok('OneNote: a page cannot link to itself');
  on = mk(ONS, ONL.sharing.guided); on.sharePage(0, 0, 'ana@contoso.com'); assert.ok(ONL.sharing.guided.check(on)); on = mk(ONS, ONL.sharing.guided); on.sharePage(0, 1, 'ana@contoso.com'); assert.ok(!ONL.sharing.guided.check(on)); ok('OneNote: sharing the wrong page is rejected');
  on = mk(ONS, ONL.sharing.unguided); on.sharePage(0, 1, 'ben@contoso.com'); assert.ok(ONL.sharing.unguided.check(on)); on = mk(ONS, ONL.sharing.unguided); on.sharePage(0, 1, '  '); assert.equal(on.sections[0].pages[1].shared, undefined); ok('OneNote: an empty share is refused');
  on = mk(ONS, ONL.pages.guided); on.renamePage(0, 0, 'Client call 12 Nov'); assert.ok(ONL.pages.guided.check(on)); on = mk(ONS, ONL.pages.guided); on.renamePage(0, 0, '   '); assert.equal(on.sections[0].pages[0].title, 'Untitled page'); ok('OneNote: a page cannot be renamed to an empty title');
  on = mk(ONS, ONL.pages.unguided); on.deletePage(0, 0); assert.ok(ONL.pages.unguided.check(on)); on = mk(ONS, ONL.pages.unguided); on.deletePage(0, 1); assert.ok(!ONL.pages.unguided.check(on)); ok('OneNote: deleting the wrong page is rejected');
  on = mk(ONS, { setup: { sections: [{ name: 'Only', pages: [{ title: 'Last', html: '' }] }], cur: [0, 0] } }); on.deletePage(0, 0); assert.equal(on.sections[0].pages.length, 1); ok('OneNote: a section cannot be left with no pages');
  ok('OneNote: all 3 new lessons solvable; wrong approaches rejected');
  // OneDrive: share links, sync and search (new lessons)
  const ODL = byId(require('../public/onedrive/lessons.js')), FS2 = require('../public/assets/js/files.js');
  for (const st of ['guided', 'unguided']) for (const l of ['links', 'sync', 'search']) { const x = new FS2.OneDriveSim(null); x.load(ODL[l][st].setup); assert.ok(!ODL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let od = mk(FS2.OneDriveSim, ODL.links.guided); od.makeLink('f1', 'view'); od.setExpiry('f1', '2026-12-31'); assert.ok(ODL.links.guided.check(od)); assert.equal(od.steps, 2);
  od = mk(FS2.OneDriveSim, ODL.links.guided); od.makeLink('f1', 'edit'); od.setExpiry('f1', '2026-12-31'); assert.ok(!ODL.links.guided.check(od)); ok('OneDrive: an edit link where a view link was asked for is rejected');
  od = mk(FS2.OneDriveSim, ODL.links.unguided); od.makeLink('f1', 'edit'); assert.ok(!ODL.links.unguided.check(od) && ODL.links.unguided.warn(od)); od.setExpiry('f1', '2027-01-15'); assert.ok(ODL.links.unguided.check(od)); ok('OneDrive: a link without an expiry is warned about, and accepted once it expires');
  od = mk(FS2.OneDriveSim, ODL.sync.guided); od.setSync('f1', 'device'); assert.ok(ODL.sync.guided.check(od)); od = mk(FS2.OneDriveSim, ODL.sync.guided); od.setSync('f2', 'device'); assert.ok(!ODL.sync.guided.check(od)); ok('OneDrive: keeping the wrong file on the device is rejected');
  od = mk(FS2.OneDriveSim, ODL.sync.unguided); od.setSync('f1', 'device'); od.setSync('f2', 'device'); assert.ok(ODL.sync.unguided.check(od)); od.setSync('f2', 'online'); assert.ok(!ODL.sync.unguided.check(od)); ok('OneDrive: toggling keep-on-device back off works');
  od = mk(FS2.OneDriveSim, ODL.search.guided); od.search('budget'); od.opened = od.hits.length ? od.get(od.hits[0]).name : null; assert.ok(ODL.search.guided.check(od)); od = mk(FS2.OneDriveSim, ODL.search.guided); od.search('agenda'); assert.ok(!ODL.search.guided.check(od)); ok('OneDrive: a search that finds the wrong file is rejected');
  od = mk(FS2.OneDriveSim, ODL.search.unguided); od.search('presentation'); od.opened = od.get(od.hits[0]).name; assert.ok(ODL.search.unguided.check(od)); od.search('q'); assert.ok(ODL.search.unguided.warn(od)); ok('OneDrive: an over-broad search is flagged');
  od = mk(FS2.OneDriveSim, { setup: { items: [{ id: 'f1', name: 'a', type: 'file', parent: 'r' }] } }); assert.deepEqual(od.search('   '), []); ok('OneDrive: an empty search returns nothing');
  // SharePoint: check-out, approval and views (new lessons)
  const SPL = byId(require('../public/sharepoint/lessons.js')), SPF = require('../public/assets/js/files.js');
  for (const st of ['guided', 'unguided']) for (const l of ['checkout', 'approval', 'views']) { const x = new SPF.SharePointSim(null); x.load(SPL[l][st].setup); assert.ok(!SPL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let sp = mk(SPF.SharePointSim, SPL.checkout.guided); sp.user = 'Ana'; sp.checkOut('d1', 'Ana'); sp.checkIn('d1', 'Ana'); assert.ok(SPL.checkout.guided.check(sp)); assert.equal(sp.get('d1').versions.length, 2);
  sp = mk(SPF.SharePointSim, SPL.checkout.guided); sp.checkOut('d1', 'Ana'); assert.ok(!SPL.checkout.guided.check(sp)); ok('SharePoint: a document left checked out is not finished');
  sp = mk(SPF.SharePointSim, SPL.checkout.unguided); sp.checkOut('d1', 'Ana'); sp.checkOut('d1', 'Ben'); assert.equal(sp.get('d1').checkedOut, 'Ana'); assert.ok(SPL.checkout.unguided.check(sp)); ok('SharePoint: a second person cannot check out a locked document');
  sp = mk(SPF.SharePointSim, SPL.checkout.guided); sp.checkOut('d1', 'Ana'); sp.checkIn('d1', 'Ben'); assert.equal(sp.get('d1').checkedOut, 'Ana'); ok('SharePoint: only the person holding a document can check it in');
  sp = mk(SPF.SharePointSim, SPL.approval.guided); sp.submitForReview('d1'); sp.approve('d1', 'Ana', ['Ana']); assert.ok(SPL.approval.guided.check(sp)); assert.equal(sp.steps, 2);
  sp = mk(SPF.SharePointSim, SPL.approval.guided); sp.approve('d1', 'Ana', ['Ana']); assert.equal(sp.get('d1').meta.status, 'Draft'); ok('SharePoint: approval before review is refused');
  sp = mk(SPF.SharePointSim, SPL.approval.guided); sp.submitForReview('d1'); sp.approve('d1', 'Cy', ['Ana']); assert.ok(!SPL.approval.guided.check(sp)); ok('SharePoint: a non-approver cannot approve');
  sp = mk(SPF.SharePointSim, SPL.approval.unguided); sp.approve('d1', 'Ana', ['Ana']); assert.ok(SPL.approval.unguided.check(sp)); sp = mk(SPF.SharePointSim, SPL.approval.unguided); sp.approve('d1', 'Ana', ['Ana']); sp.approve('d2', 'Ana', ['Ana']); assert.ok(!SPL.approval.unguided.check(sp)); ok('SharePoint: approving a second document that was not asked for is rejected');
  sp = mk(SPF.SharePointSim, SPL.views.guided); sp.filterView('status', 'Approved'); assert.ok(SPL.views.guided.check(sp)); sp = mk(SPF.SharePointSim, SPL.views.guided); sp.filterView('status', 'Draft'); assert.ok(!SPL.views.guided.check(sp)); ok('SharePoint: a view filtered on the wrong status is rejected');
  sp = mk(SPF.SharePointSim, SPL.views.unguided); sp.filterView('status', 'In review'); assert.ok(SPL.views.unguided.check(sp)); sp.filterView('status', ''); assert.equal(sp.visibleItems().length, 3); ok('SharePoint: clearing the view shows every document again');
  // Access: join queries, validation rules and forms (new lessons)
  const ACL = byId(require('../public/access/lessons.js')), ACM = require('../public/assets/js/access.js');
  for (const st of ['guided', 'unguided']) for (const l of ['join', 'validation', 'form']) { const x = new ACM(null); x.load(ACL[l][st].setup); assert.ok(!ACL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let ac = mk(ACM, ACL.join.guided); ac.runJoin({ parent: 'Customers', parentField: 'CustomerID', child: 'Orders', childField: 'CustomerID', fields: ['Customers.Name', 'Orders.Total'], crit: { 'Customers.Name': 'ana' } }); assert.ok(ACL.join.guided.check(ac)); assert.equal(ac.steps, 1);
  ac = mk(ACM, ACL.join.guided); ac.runJoin({ parent: 'Customers', parentField: 'CustomerID', child: 'Orders', childField: 'CustomerID', fields: ['Orders.Total'], crit: {} }); assert.ok(!ACL.join.guided.check(ac)); ok('Access: a join that leaves out the customer name is rejected');
  ac = mk(ACM, ACL.join.unguided); ac.runJoin({ parent: 'Customers', parentField: 'CustomerID', child: 'Orders', childField: 'CustomerID', fields: ['Customers.Name', 'Orders.Total'], crit: { 'Orders.Total': '>100' } }); assert.ok(ACL.join.unguided.check(ac)); ac = mk(ACM, ACL.join.unguided); ac.runJoin({ parent: 'Customers', parentField: 'CustomerID', child: 'Orders', childField: 'CustomerID', fields: ['Customers.Name', 'Orders.Total'], crit: {} }); assert.ok(!ACL.join.unguided.check(ac)); ok('Access: a join without the total criteria returns too many rows and is rejected');
  ac = mk(ACM, ACL.validation.guided); ac.addRule('Orders', 'Total', 'positive'); ac.addRecord('Orders', { OrderID: 2, Total: -5 }); ac.addRecord('Orders', { OrderID: 3, Total: 40 }); assert.ok(ACL.validation.guided.check(ac)); assert.equal(ac.tables.Orders.rows.length, 2);
  ac = mk(ACM, ACL.validation.guided); ac.addRecord('Orders', { OrderID: 2, Total: -5 }); assert.equal(ac.tables.Orders.rows.length, 2); assert.ok(!ACL.validation.guided.check(ac)); ok('Access: without the rule, a negative total is saved and the lesson is not passed');
  ac = mk(ACM, ACL.validation.unguided); ac.addRule('Customers', 'Email', 'required'); ac.addRecord('Customers', { CustomerID: 2, Email: '' }); ac.addRecord('Customers', { CustomerID: 3, Email: 'ana@x.com' }); assert.ok(ACL.validation.unguided.check(ac)); ok('Access: a blank required field is refused, a valid one is saved');
  ac = mk(ACM, ACL.validation.unguided); ac.addRule('Customers', 'Email', 'unique'); assert.deepEqual(ac.checkRecord('Customers', { Email: 'cy@x.com' }), ['Email must be unique']); assert.deepEqual(ac.checkRecord('Customers', { Email: 'fresh@x.com' }), []); ok('Access: a unique rule catches a duplicate key');
  ac = mk(ACM, ACL.form.guided); ac.addRecord('Customers', { CustomerID: 2, Name: 'Dee', Email: 'dee@x.com' }); assert.ok(ACL.form.guided.check(ac)); assert.equal(ac.steps, 1);
  ac = mk(ACM, ACL.form.guided); ac.addRecord('Customers', { CustomerID: 2, Name: 'Dee', Email: 'dee@x.com' }); ac.addRecord('Customers', { CustomerID: 3, Name: 'Dee', Email: 'dee@x.com' }); assert.ok(!ACL.form.guided.check(ac)); ok('Access: adding a duplicate record is not a finished form entry');
  ac = mk(ACM, ACL.form.unguided); ac.addRecord('Customers', { CustomerID: 2, Name: 'Eve', Email: 'eve@x.com' }); ac.addRecord('Customers', { CustomerID: 3, Name: 'Fay', Email: 'fay@x.com' }); assert.ok(ACL.form.unguided.check(ac));
  // Project: lag, constraints and baseline (new lessons)
  const PJL = byId(require('../public/project/lessons.js')), PJM = require('../public/assets/js/project.js');
  for (const st of ['guided', 'unguided']) for (const l of ['lag', 'constraints', 'baseline']) { const x = new PJM(null); x.load(PJL[l][st].setup); assert.ok(!PJL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let prj = mk(PJM, PJL.lag.guided); prj.setLag(3, 2, 1); assert.ok(PJL.lag.guided.check(prj)); assert.equal(prj.steps, 1);
  prj = mk(PJM, PJL.lag.guided); prj.setDur(2, 2); assert.ok(!PJL.lag.guided.check(prj)); ok('Project: a longer task instead of lag is rejected, and the finish stays wrong');
  prj = mk(PJM, PJL.lag.unguided); prj.setLag(3, 2, 2); assert.ok(PJL.lag.unguided.check(prj)); prj = mk(PJM, PJL.lag.unguided); prj.addTask(); prj.setLag(3, 2, 2); assert.ok(!PJL.lag.unguided.check(prj) && PJL.lag.unguided.warn(prj)); ok('Project: adding a waiting task is warned about');
  prj = mk(PJM, PJL.lag.guided); prj.setLag(3, 2, 500); assert.equal((prj.get(3).lag || {})[2], undefined); ok('Project: lag beyond 60 days is refused');
  prj = mk(PJM, PJL.constraints.guided); prj.setNotBefore(2, 6); assert.ok(PJL.constraints.guided.check(prj)); assert.equal(prj.finish(), 9);
  prj = mk(PJM, PJL.constraints.guided); prj.setNotBefore(2, 5); assert.ok(!PJL.constraints.guided.check(prj)); ok('Project: a constraint on the wrong day is rejected');
  prj = mk(PJM, PJL.constraints.unguided); prj.setNotBefore(2, 4); assert.ok(PJL.constraints.unguided.check(prj)); prj = mk(PJM, PJL.constraints.unguided); prj.setNotBefore(2, -2); assert.equal(prj.get(2).notBefore, undefined); ok('Project: a negative constraint day is refused');
  prj = mk(PJM, PJL.baseline.guided); prj.saveBaseline(); prj.setDur(1, 5); assert.ok(PJL.baseline.guided.check(prj)); prj = mk(PJM, PJL.baseline.guided); prj.setDur(1, 5); assert.ok(!PJL.baseline.guided.check(prj)); ok('Project: slippage needs a saved baseline to show');
  prj = mk(PJM, PJL.baseline.unguided); prj.saveBaseline(); prj.setDur(2, 4); assert.deepEqual(prj.slips().map(x => x.name).sort(), ['Release', 'Test']); assert.ok(PJL.baseline.unguided.check(prj)); prj = mk(PJM, PJL.baseline.unguided); prj.saveBaseline(); prj.setDur(1, 4); assert.ok(!PJL.baseline.unguided.check(prj) && PJL.baseline.unguided.warn(prj)); ok('Project: changing the first task makes Build the slipped one, and is warned about');
  {
  // Project: resources, clash resolution and fixed dates (new lessons)
  const PJNL = byId(require('../public/project/lessons.js')), PJNM = require('../public/assets/js/project.js');
  for (const st of ['guided', 'unguided']) for (const l of ['resources', 'workload', 'calendar']) { const x = new PJNM(null); x.load(PJNL[l][st].setup); assert.ok(!PJNL[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let pj = mk(PJNM, PJNL.resources.guided); pj.assign(2, 'Ana'); pj.assign(3, 'Ana'); pj.assign(4, 'Ana'); pj.get(4).notBefore = 8; assert.ok(PJNL.resources.guided.check(pj));
  pj = mk(PJNM, PJNL.resources.guided); pj.assign(2, 'Ana'); pj.assign(3, 'Ana'); pj.assign(4, 'Ana'); assert.ok(!PJNL.resources.guided.check(pj)); assert.equal(pj.overlaps().length, 1); ok('Project: a clash left in place is rejected');
  pj = mk(PJNM, PJNL.resources.unguided); pj.assign(1, 'Ben'); pj.assign(2, 'Cy'); pj.assign(3, 'Cy'); pj.assign(4, 'Ben'); assert.ok(PJNL.resources.unguided.check(pj));
  pj = mk(PJNM, PJNL.resources.unguided); pj.assign(1, 'Ben'); pj.assign(2, 'Ben'); pj.assign(3, 'Cy'); pj.assign(4, 'Cy'); assert.ok(!PJNL.resources.unguided.check(pj)); ok('Project: putting two overlapping tasks on one person is rejected');
  pj = mk(PJNM, PJNL.resources.guided); pj.assign(2, 'Ana'); pj.assign(3, 'Ana'); assert.equal(pj.overlaps().length, 0); ok('Project: tasks that do not overlap in time do not clash');
  pj = mk(PJNM, PJNL.workload.guided); pj.get(3).resource = 'Cy'; assert.ok(PJNL.workload.guided.check(pj)); pj = mk(PJNM, PJNL.workload.guided); pj.get(3).notBefore = 7; assert.ok(!PJNL.workload.guided.check(pj)); ok('Project: moving Report later pushes the finish past day 10 and is rejected');
  pj = mk(PJNM, PJNL.workload.unguided); pj.get(3).notBefore = 7; assert.ok(PJNL.workload.unguided.check(pj)); pj = mk(PJNM, PJNL.workload.unguided); pj.get(2).notBefore = 9; assert.ok(!PJNL.workload.unguided.check(pj)); ok('Project: moving the critical Build task is rejected');
  pj = mk(PJNM, PJNL.calendar.guided); pj.get(2).notBefore = 5; assert.ok(PJNL.calendar.guided.check(pj)); pj = mk(PJNM, PJNL.calendar.guided); pj.get(2).notBefore = 3; assert.ok(!PJNL.calendar.guided.check(pj)); ok('Project: a delivery that can start before its date is rejected');
  pj = mk(PJNM, PJNL.calendar.unguided); pj.get(2).notBefore = 6; assert.ok(PJNL.calendar.unguided.check(pj));
  pj = new PJNM(null); pj.load(PJNL.resources.guided.setup); pj.delayTask(3, 'x'); assert.equal(pj.get(3).notBefore, undefined); pj.delayTask(3, 2.5); assert.equal(pj.get(3).notBefore, undefined); ok('Project: a delay must be a whole number of days');
  ok('Project: all 3 new lessons solvable; wrong approaches rejected');
  }
  {
    // Visio: swimlanes, orphan checks and shape data (new lessons)
    const VSL = byId(require('../public/visio/lessons.js')), VSM = require('../public/assets/js/canvas.js');
    for (const st of ['guided', 'unguided']) for (const l of ['lanes', 'orphans', 'shape-data']) { const x = new VSM.VisioSim(null); x.load(VSL[l][st].setup); assert.strictEqual(VSL[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let vi = mk(VSM.VisioSim, VSL.lanes.guided); vi.setData(vi.byText('Receive order').id, 'owner', 'Warehouse'); vi.setData(vi.byText('Pack order').id, 'owner', 'Warehouse'); vi.setData(vi.byText('Send invoice').id, 'owner', 'Finance'); assert.strictEqual(VSL.lanes.guided.check(vi), true);
    vi = mk(VSM.VisioSim, VSL.lanes.guided); vi.setData(vi.byText('Receive order').id, 'owner', 'Warehouse'); vi.setData(vi.byText('Pack order').id, 'owner', 'Warehouse'); vi.setData(vi.byText('Send invoice').id, 'owner', 'Warehouse'); assert.strictEqual(VSL.lanes.guided.check(vi), false); ok('Visio: putting the invoice step in Warehouse instead of Finance is rejected');
    vi = mk(VSM.VisioSim, VSL.lanes.unguided); vi.setData(vi.byText('Approve refund').id, 'owner', 'Manager'); vi.setData(vi.byText('Issue refund').id, 'owner', 'Finance'); assert.strictEqual(VSL.lanes.unguided.check(vi), true);
    vi = mk(VSM.VisioSim, VSL.lanes.unguided); vi.setData(vi.byText('Approve refund').id, 'owner', 'Finance'); vi.setData(vi.byText('Issue refund').id, 'owner', 'Finance'); assert.strictEqual(VSL.lanes.unguided.check(vi), false); ok('Visio: the approval given to Finance instead of the manager is rejected');
    vi = mk(VSM.VisioSim, VSL.lanes.guided); vi.setData(vi.byText('Receive order').id, 'owner', 'Warehouse'); assert.deepStrictEqual(vi.lanes()['Warehouse'], ['Receive order']); ok('Visio: lanes group steps by owner, with unassigned steps kept apart');
    vi = mk(VSM.VisioSim, VSL.orphans.guided); assert.deepStrictEqual(vi.orphans(), ['Notify customer']); vi.connect(vi.byText('Ship order').id, vi.byText('Notify customer').id); assert.strictEqual(VSL.orphans.guided.check(vi), true); assert.deepStrictEqual(vi.orphans(), []);
    vi = mk(VSM.VisioSim, VSL.orphans.guided); vi.connect(vi.byText('Notify customer').id, vi.byText('Ship order').id); assert.strictEqual(VSL.orphans.guided.check(vi), false); ok('Visio: connecting the wrong way round leaves the step connected to the wrong neighbour and is rejected');
    vi = mk(VSM.VisioSim, VSL.orphans.unguided); vi.connect(vi.byText('Close ticket').id, vi.byText('Archive file').id); assert.strictEqual(VSL.orphans.unguided.check(vi), true);
    vi = mk(VSM.VisioSim, VSL.orphans.unguided); vi.connect(vi.byText('Fix issue').id, vi.byText('Archive file').id); assert.strictEqual(VSL.orphans.unguided.check(vi), false); ok('Visio: an archive step connected to the wrong step is rejected');
    vi = mk(VSM.VisioSim, VSL['shape-data'].guided); vi.setData(vi.byText('Review').id, 'time', '2 days'); assert.strictEqual(VSL['shape-data'].guided.check(vi), true);
    vi = mk(VSM.VisioSim, VSL['shape-data'].guided); vi.setData(vi.byText('Review').id, 'time', '2 days'); vi.byText('Review').text = 'Review (2 days)'; assert.strictEqual(VSL['shape-data'].guided.check(vi), false); ok('Visio: putting the time into the label as well as shape data is rejected');
    vi = mk(VSM.VisioSim, VSL['shape-data'].unguided); vi.setData(vi.byText('Print').id, 'cost', '£40'); vi.setData(vi.byText('Print').id, 'system', 'Printer 2'); assert.strictEqual(VSL['shape-data'].unguided.check(vi), true);
    vi = mk(VSM.VisioSim, VSL['shape-data'].unguided); vi.setData(vi.byText('Print').id, 'cost', '£40'); assert.strictEqual(VSL['shape-data'].unguided.check(vi), false); ok('Visio: recording only one of the two values is rejected');
    vi = new VSM.VisioSim(null); vi.load(VSL.lanes.guided.setup); vi.setData(vi.byText('Receive order').id, '   ', 'x'); assert.equal((vi.byText('Receive order').data || {})['   '], undefined); ok('Visio: a shape data name cannot be blank');
    ok('Visio: all 3 new lessons solvable; wrong approaches rejected');
  }
  {
    // Publisher: pages, print check and page numbers (new lessons)
    const PBL = byId(require('../public/publisher/lessons.js')), PBM = require('../public/assets/js/canvas.js');
    for (const st of ['guided', 'unguided']) for (const l of ['pages', 'print-check', 'page-numbers']) { const x = new PBM.PublisherSim(null); x.load(PBL[l][st].setup); assert.strictEqual(PBL[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let pb = mk(PBM.PublisherSim, PBL.pages.guided); pb.addPage(); pb.moveToPage(pb.byText('Prices').id, 2); assert.strictEqual(PBL.pages.guided.check(pb), true);
    pb = mk(PBM.PublisherSim, PBL.pages.guided); pb.addPage(); pb.moveToPage(pb.byText('Our menu').id, 2); assert.strictEqual(PBL.pages.guided.check(pb), false); ok('Publisher: moving the wrong box to page 2 is rejected');
    pb = mk(PBM.PublisherSim, PBL.pages.guided); pb.addPage(); pb.moveToPage(pb.byText('Prices').id, 7); assert.equal(pb.byText('Prices').page, 1); ok('Publisher: a page that does not exist is refused');
    pb = mk(PBM.PublisherSim, PBL.pages.unguided); pb.addPage(); pb.moveToPage(pb.byText('Contact us').id, 3); assert.strictEqual(PBL.pages.unguided.check(pb), true);
    pb = new PBM.PublisherSim(null); pb.load(PBL.pages.guided.setup); pb.moveToPage(pb.byText('Prices').id, 1.5); assert.equal(pb.byText('Prices').page, 1); ok('Publisher: a page number must be a whole number');
    pb = mk(PBM.PublisherSim, PBL['print-check'].guided); assert.deepStrictEqual(pb.overflows().length, 1); pb.byText('Summer headline in the window of the high street shop front for the sale').text = 'Summer sale'; assert.strictEqual(PBL['print-check'].guided.check(pb), true); ok('Publisher: a long headline is flagged for print, and fixed by shortening');
    pb = mk(PBM.PublisherSim, PBL['print-check'].guided); pb.byText('Summer headline in the window of the high street shop front for the sale').text = 'Summer headline in the window of the high street shop front for the sale (smaller)'; assert.strictEqual(PBL['print-check'].guided.check(pb), false); ok('Publisher: adding words does not fix an overflow');
    pb = mk(PBM.PublisherSim, PBL['print-check'].unguided); pb.byText('Our new spring collection arrives this weekend in store').text = 'New spring range'; assert.strictEqual(PBL['print-check'].unguided.check(pb), false); pb.byText('Free parking is available for all customers visiting the shop').text = 'Free parking'; assert.strictEqual(PBL['print-check'].unguided.check(pb), true); ok('Publisher: the print check needs every overflowing box fixed');
    pb = mk(PBM.PublisherSim, PBL['page-numbers'].guided); pb.setMaster(true); pb.add('text', 300, 200); pb.objs[pb.objs.length - 1].text = 'Page'; pb.setMaster(false); assert.strictEqual(PBL['page-numbers'].guided.check(pb), true);
    pb = mk(PBM.PublisherSim, PBL['page-numbers'].guided); pb.add('text', 300, 200); pb.objs[pb.objs.length - 1].text = 'Page'; pb.objs[pb.objs.length - 1].page = 1; assert.strictEqual(PBL['page-numbers'].guided.check(pb), false); ok('Publisher: typing the page label on one page is rejected');
    pb = mk(PBM.PublisherSim, PBL['page-numbers'].unguided); pb.setMaster(true); pb.add('text', 300, 200); pb.objs[pb.objs.length - 1].text = 'Confidential'; pb.setMaster(false); assert.strictEqual(PBL['page-numbers'].unguided.check(pb), true);
    ok('Publisher: all 3 new lessons solvable; wrong approaches rejected');
  }
  {
    // Forms: branching, quizzes and results (new lessons)
    const FML = byId(require('../public/forms/lessons.js')), FMM = require('../public/assets/js/steps.js');
    for (const st of ['guided', 'unguided']) for (const l of ['branching', 'quiz', 'results']) { const x = new FMM.FormsSim(null); x.load(FML[l][st].setup); assert.strictEqual(FML[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let fm = mk(FMM.FormsSim, FML.branching.guided); fm.branch(2, 1, 'Yes'); assert.strictEqual(FML.branching.guided.check(fm), true);
    fm = mk(FMM.FormsSim, FML.branching.guided); fm.branch(2, 1, 'No'); assert.strictEqual(FML.branching.guided.check(fm), false); ok('Forms: a follow-up set to appear for No instead of Yes is rejected');
    fm = mk(FMM.FormsSim, FML.branching.guided); fm.branch(2, 1, 'Maybe'); assert.equal(fm.get(2).showIf, undefined); ok('Forms: a branch on an answer the question does not offer is refused');
    fm = mk(FMM.FormsSim, FML.branching.unguided); fm.branch(2, 1, 'Yes'); assert.strictEqual(FML.branching.unguided.check(fm), true); fm.branch(3, 1, 'Yes'); assert.strictEqual(FML.branching.unguided.check(fm), false); ok('Forms: making the always-visible question conditional too is rejected');
    fm = mk(FMM.FormsSim, FML.branching.guided); fm.branch(1, 1, 'Yes'); assert.equal(fm.get(1).showIf, undefined); ok('Forms: a question cannot depend on itself');
    fm = mk(FMM.FormsSim, FML.quiz.guided); fm.setPoints(1, 'Outlook', 2); assert.strictEqual(FML.quiz.guided.check(fm), true); assert.equal(fm.score({ 1: 'Outlook' }), 2);
    fm = mk(FMM.FormsSim, FML.quiz.guided); fm.setPoints(1, 'Excel', 2); assert.strictEqual(FML.quiz.guided.check(fm), false); ok('Forms: the wrong answer marked correct is rejected');
    fm = mk(FMM.FormsSim, FML.quiz.guided); fm.setPoints(1, 'Outlook', 2.5); assert.equal(fm.get(1).points, undefined); ok('Forms: fractional points are refused');
    fm = mk(FMM.FormsSim, FML.quiz.unguided); fm.setPoints(1, '.xlsx', 3); fm.setPoints(2, 'Portable Document Format', 1); assert.strictEqual(FML.quiz.unguided.check(fm), true); assert.equal(fm.score({ 1: '.xlsx', 2: 'Portable Document Format' }), 4); assert.equal(fm.score({ 1: '.xlsx', 2: 'Personal Data File' }), 3);
    fm = mk(FMM.FormsSim, FML.quiz.unguided); fm.setPoints(1, '.xlsx', 3); fm.setPoints(2, 'Portable Document Format', 2); assert.strictEqual(FML.quiz.unguided.check(fm), false); ok('Forms: the wrong point value on the second question is rejected');
    fm = mk(FMM.FormsSim, FML.results.guided); fm.setSummary('Most use Excel'); assert.strictEqual(FML.results.guided.check(fm), true); assert.deepStrictEqual(fm.tally(1, fm.responses), { Yes: 3, No: 1 });
    fm = mk(FMM.FormsSim, FML.results.guided); fm.setSummary('Exactly 75% use Excel'); assert.strictEqual(FML.results.guided.check(fm), false); ok('Forms: a precise percentage from four responses is not the lesson\'s summary');
    fm = mk(FMM.FormsSim, FML.results.unguided); fm.setSummary('Most would attend'); assert.strictEqual(FML.results.unguided.check(fm), false); fm.setSummary('No clear majority yet'); assert.strictEqual(FML.results.unguided.check(fm), true); ok('Forms: a claimed majority when the counts are tied is rejected');
    fm = mk(FMM.FormsSim, FML.results.guided); fm.setSummary('   '); assert.equal(fm.steps, 0); ok('Forms: an empty summary is refused');
    ok('Forms: all 3 new lessons solvable; wrong approaches rejected');
  }
  {
    // Power Automate: loops, error handling and approvals (new lessons)
    const PAL2 = byId(require('../public/powerautomate/lessons.js')), PAM = require('../public/assets/js/steps.js');
    for (const st of ['guided', 'unguided']) for (const l of ['loops', 'error-handling', 'approvals']) { const x = new PAM.PowerAutomateSim(null); x.load(PAL2[l][st].setup); assert.strictEqual(PAL2[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let pa = mk(PAM.PowerAutomateSim, PAL2.loops.guided); pa.items.push({ id: 9, type: 'email', to: 'ana@x.com', subject: 'Reminder', loop: true }); assert.strictEqual(PAL2.loops.guided.check(pa), true);
    pa = mk(PAM.PowerAutomateSim, PAL2.loops.guided); pa.items.push({ id: 9, type: 'email', to: '', subject: 'Reminder', loop: true }); assert.strictEqual(PAL2.loops.guided.check(pa), false); ok('Power Automate: a loop with no address does nothing and is rejected');
    pa = mk(PAM.PowerAutomateSim, PAL2.loops.guided); pa.items.push({ id: 9, type: 'email', to: 'ana@x.com', subject: 'Reminder' }); assert.strictEqual(PAL2.loops.guided.check(pa), false); ok('Power Automate: an email outside the loop does not count as a loop');
    assert.strictEqual(new PAM.PowerAutomateSim(null).applyEach([], { to: 'a@x.com' }).ran, 0); ok('Power Automate: an empty list runs nothing');
    assert.strictEqual(new PAM.PowerAutomateSim(null).applyEach(['a', 'b', 'c'], { to: 'x@x.com' }).ran, 3); ok('Power Automate: apply to each runs once per item');
    pa = mk(PAM.PowerAutomateSim, PAL2['error-handling'].guided); pa.items[1].onFail = [{ type: 'email', to: 'support@x.com', subject: 'Failed' }]; assert.strictEqual(PAL2['error-handling'].guided.check(pa), true);
    pa = mk(PAM.PowerAutomateSim, PAL2['error-handling'].guided); pa.items[1].onFail = [{ type: 'email', to: 'manager@x.com', subject: 'Failed' }]; assert.strictEqual(PAL2['error-handling'].guided.check(pa), false); ok('Power Automate: the failure sent to the wrong person is rejected');
    pa = mk(PAM.PowerAutomateSim, PAL2['error-handling'].unguided); pa.items[1].onFail = [{ type: 'email', to: 'manager@x.com', subject: 'Task failed' }]; assert.strictEqual(PAL2['error-handling'].unguided.check(pa), true);
    pa = mk(PAM.PowerAutomateSim, PAL2['error-handling'].unguided); pa.items[1].onFail = [{ type: 'email', to: 'manager@x.com' }]; pa.items[1].onSuccessStops = true; assert.strictEqual(PAL2['error-handling'].unguided.check(pa), false); ok('Power Automate: a flow that stops on success is rejected');
    assert.strictEqual(new PAM.PowerAutomateSim(null).simulateWithHandler(true, false).completed, false); assert.strictEqual(new PAM.PowerAutomateSim(null).simulateWithHandler(true, true).completed, true); ok('Power Automate: without a handler a failed step stops the flow');
    pa = mk(PAM.PowerAutomateSim, PAL2.approvals.guided); pa.items.splice(1, 0, { id: 8, type: 'approval', approver: 'Finance lead', details: 'Office chairs, £480' }); assert.strictEqual(PAL2.approvals.guided.check(pa), true);
    pa = mk(PAM.PowerAutomateSim, PAL2.approvals.guided); pa.items.push({ id: 8, type: 'approval', approver: 'Finance lead', details: 'Office chairs, £480' }); assert.strictEqual(PAL2.approvals.guided.check(pa), false); ok('Power Automate: an approval placed after the purchase is rejected');
    pa = mk(PAM.PowerAutomateSim, PAL2.approvals.unguided); pa.items.splice(1, 0, { id: 8, type: 'approval', approver: 'Manager', details: 'Laptop stand, £60' }); assert.strictEqual(PAL2.approvals.unguided.check(pa), true);
    pa = mk(PAM.PowerAutomateSim, PAL2.approvals.unguided); pa.items.splice(1, 0, { id: 8, type: 'approval', approver: 'Buyer', details: 'Laptop stand, £60' }); assert.strictEqual(PAL2.approvals.unguided.check(pa), false); ok('Power Automate: an approval sent to the buyer instead of the manager is rejected');
  }
  {
    // Planner: checklists, labels and workload (new lessons)
    const PLL2 = byId(require('../public/planner/lessons.js')), PLM = require('../public/assets/js/planner.js');
    for (const st of ['guided', 'unguided']) for (const l of ['checklists', 'labels-filter', 'workload']) { const x = new PLM(null); x.load(PLL2[l][st].setup); assert.strictEqual(PLL2[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let pl = mk(PLM, PLL2.checklists.guided); pl.addCheck(1, 'Draft the email'); pl.addCheck(1, 'Send to the list'); pl.toggleCheck(1, 0); assert.strictEqual(PLL2.checklists.guided.check(pl), true);
    pl = mk(PLM, PLL2.checklists.guided); pl.addCheck(1, 'Draft the email'); pl.addCheck(1, 'Send to the list'); pl.toggleCheck(1, 1); assert.strictEqual(PLL2.checklists.guided.check(pl), false); ok('Planner: ticking the wrong checklist item is rejected');
    pl = mk(PLM, PLL2.checklists.unguided); pl.toggleCheck(1, 0); pl.toggleCheck(1, 1); pl.move(1, 'Done'); assert.strictEqual(PLL2.checklists.unguided.check(pl), true);
    pl = mk(PLM, PLL2.checklists.unguided); pl.toggleCheck(1, 0); pl.toggleCheck(1, 1); assert.strictEqual(PLL2.checklists.unguided.check(pl), false); ok('Planner: a finished checklist that is not moved to Done is rejected');
    pl = new PLM(null); pl.load(PLL2.checklists.guided.setup); pl.addCheck(1, '   '); assert.equal((pl.get(1).checks || []).length, 0); ok('Planner: a blank checklist item is refused');
    pl = mk(PLM, PLL2['labels-filter'].guided); pl.addLabel(1, 'client'); assert.strictEqual(PLL2['labels-filter'].guided.check(pl), true);
    pl = mk(PLM, PLL2['labels-filter'].guided); pl.addLabel(2, 'client'); assert.strictEqual(PLL2['labels-filter'].guided.check(pl), false); ok('Planner: labelling the wrong task is rejected');
    pl = mk(PLM, PLL2['labels-filter'].unguided); pl.applyFilter({ overdue: true }); assert.strictEqual(PLL2['labels-filter'].unguided.check(pl), true);
    pl = mk(PLM, PLL2['labels-filter'].unguided); pl.applyFilter({ who: 'Ana' }); assert.strictEqual(PLL2['labels-filter'].unguided.check(pl), false); ok('Planner: the wrong filter is rejected for the overdue lesson');
    pl = mk(PLM, PLL2.workload.guided); pl.update(1, { assignee: 'Cy' }); assert.strictEqual(PLL2.workload.guided.check(pl), true);
    pl = mk(PLM, PLL2.workload.guided); pl.update(2, { assignee: 'Cy' }); assert.strictEqual(PLL2.workload.guided.check(pl), false); ok('Planner: reassigning the wrong task is rejected');
    pl = mk(PLM, PLL2.workload.unguided); pl.update(1, { assignee: 'Cy' }); assert.strictEqual(PLL2.workload.unguided.check(pl), true);
    pl = mk(PLM, PLL2.workload.unguided); pl.update(1, { assignee: 'Ben' }); assert.strictEqual(PLL2.workload.unguided.check(pl), false); ok('Planner: giving the task to someone who is not the less busy person is rejected');
  }
  {
    // Loop: due dates, progress and tidying shared components (new lessons)
    const LPL = byId(require('../public/loop/lessons.js')), LPM = require('../public/assets/js/loop.js');
    for (const st of ['guided', 'unguided']) for (const l of ['due-dates', 'progress', 'tidy']) { const x = new LPM(null); x.load(LPL[l][st].setup); assert.strictEqual(LPL[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let lp = mk(LPM, LPL['due-dates'].guided); lp.setDue(1, 2, '2026-12-01'); assert.strictEqual(LPL['due-dates'].guided.check(lp), true);
    lp = mk(LPM, LPL['due-dates'].guided); lp.setDue(1, 1, '2026-12-01'); assert.strictEqual(LPL['due-dates'].guided.check(lp), false); ok('Loop: a due date on the wrong item is rejected');
    lp = mk(LPM, LPL['due-dates'].guided); lp.setDue(1, 2, 'next week'); assert.strictEqual(LPL['due-dates'].guided.check(lp), false); ok('Loop: a date that is not a real date is refused');
    lp = mk(LPM, LPL['due-dates'].unguided); lp.setDue(1, 1, '2026-11-28'); lp.setDue(1, 3, '2026-12-05'); assert.strictEqual(LPL['due-dates'].unguided.check(lp), true);
    lp = mk(LPM, LPL['due-dates'].unguided); lp.setDue(1, 1, '2026-11-28'); lp.setDue(1, 2, '2026-12-05'); assert.strictEqual(LPL['due-dates'].unguided.check(lp), false); ok('Loop: a date on Send invites, which should have none, is rejected');
    lp = mk(LPM, LPL.progress.guided); lp.toggle(1, 1); lp.toggle(1, 2); assert.strictEqual(LPL.progress.guided.check(lp), true); assert.deepStrictEqual(lp.progress(1), { done: 2, total: 3, pct: 67 });
    lp = mk(LPM, LPL.progress.guided); lp.toggle(1, 1); assert.strictEqual(LPL.progress.guided.check(lp), false); ok('Loop: progress with only one item ticked is not two of three');
    lp = mk(LPM, LPL.progress.unguided); lp.removeItem(1, 1); lp.toggle(1, 2); lp.toggle(1, 3); lp.toggle(1, 4); assert.strictEqual(LPL.progress.unguided.check(lp), true);
    lp = mk(LPM, LPL.progress.unguided); lp.toggle(1, 2); lp.toggle(1, 3); lp.toggle(1, 4); assert.strictEqual(LPL.progress.unguided.check(lp), false); ok('Loop: keeping the item that no longer applies stops progress reaching 100%');
    lp = mk(LPM, LPL.tidy.guided); lp.removeItem(1, 2); assert.strictEqual(LPL.tidy.guided.check(lp), true);
    lp = mk(LPM, LPL.tidy.guided); lp.removeItem(1, 1); assert.strictEqual(LPL.tidy.guided.check(lp), false); ok('Loop: removing the wrong item is rejected');
    lp = mk(LPM, LPL.tidy.unguided); lp.removeItem(1, 1); lp.removeItem(1, 2); assert.strictEqual(LPL.tidy.unguided.check(lp), true);
    lp = mk(LPM, LPL.tidy.unguided); lp.removeItem(1, 3); assert.strictEqual(LPL.tidy.unguided.check(lp), false); ok('Loop: removing the item that is not finished is rejected');
  }
  {
    // Power BI: page filters, table totals and status colour (new lessons)
    const PBL2 = byId(require('../public/powerbi/lessons.js')), PBM2 = require('../public/assets/js/powerbi.js');
    for (const st of ['guided', 'unguided']) for (const l of ['page-filter', 'table-totals', 'status-colour']) { const x = new PBM2(null); x.load(PBL2[l][st].setup); assert.strictEqual(PBL2[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let pb = mk(PBM2, PBL2['page-filter'].guided); pb.setPageFilter('Region', 'North'); assert.strictEqual(PBL2['page-filter'].guided.check(pb), true);
    pb = mk(PBM2, PBL2['page-filter'].guided); pb.setPageFilter('Region', 'South'); assert.strictEqual(PBL2['page-filter'].guided.check(pb), false); ok('Power BI: a page filter on the wrong region is rejected');
    pb = mk(PBM2, PBL2['page-filter'].unguided); pb.setPageFilter('Product', 'Pens'); assert.strictEqual(PBL2['page-filter'].unguided.check(pb), true);
    pb = mk(PBM2, PBL2['page-filter'].unguided); pb.setPageFilter('Region', 'North'); assert.strictEqual(PBL2['page-filter'].unguided.check(pb), false); ok('Power BI: filtering on Region instead of Product is rejected');
    pb = mk(PBM2, PBL2['page-filter'].guided); pb.setPageFilter('Region', 'North'); pb.setPageFilter(null, null); assert.equal(pb.pageFilter, null); ok('Power BI: clearing the page filter shows every region again');
    pb = mk(PBM2, PBL2['table-totals'].guided); pb.visuals.push({ id: 9, type: 'table', field: 'Region', value: 'Amount' }); assert.strictEqual(PBL2['table-totals'].guided.check(pb), true);
    pb = mk(PBM2, PBL2['table-totals'].guided); pb.visuals.push({ id: 9, type: 'table', field: 'Region', value: 'Units' }); assert.strictEqual(PBL2['table-totals'].guided.check(pb), false); ok('Power BI: a table summing Units instead of Amount is rejected, even with a total row');
    pb = mk(PBM2, PBL2['table-totals'].unguided); pb.visuals.push({ id: 9, type: 'table', field: 'Product', value: 'Units' }); assert.strictEqual(PBL2['table-totals'].unguided.check(pb), true);
    pb = mk(PBM2, PBL2['table-totals'].unguided); pb.visuals.push({ id: 9, type: 'table', field: 'Region', value: 'Units' }); assert.strictEqual(PBL2['table-totals'].unguided.check(pb), false); ok('Power BI: grouping the units table by Region instead of Product is rejected');
    assert.strictEqual(new PBM2(null).tableData(99).length, 0); ok('Power BI: a table with no fields shows nothing');
    pb = mk(PBM2, PBL2['status-colour'].guided); pb.recordStatus('north', 550, 500); assert.strictEqual(PBL2['status-colour'].guided.check(pb), true);
    pb = mk(PBM2, PBL2['status-colour'].guided); pb.recordStatus('north', 480, 500); assert.strictEqual(PBL2['status-colour'].guided.check(pb), false); ok('Power BI: a below-target total recorded as on track is rejected');
    pb = mk(PBM2, PBL2['status-colour'].unguided); pb.recordStatus('south', 400, 200); pb.recordStatus('west', 70, 200); pb.recordStatus('blank', '', 200); assert.strictEqual(PBL2['status-colour'].unguided.check(pb), true);
    pb = mk(PBM2, PBL2['status-colour'].unguided); pb.recordStatus('south', 400, 200); pb.recordStatus('west', 70, 200); pb.recordStatus('blank', '', 200); pb.statuses.blank = 'below'; assert.strictEqual(PBL2['status-colour'].unguided.check(pb), false); ok('Power BI: a missing value marked below instead of unknown is rejected');
    assert.strictEqual(new PBM2(null).status(null, 100), 'unknown'); assert.strictEqual(new PBM2(null).status(99.5, 100), 'below'); assert.strictEqual(new PBM2(null).status(100, 100), 'on track'); ok('Power BI: the status boundary: exactly on target is on track, just under is below');
  }
  {
    // Power Apps: galleries, collections and patch (new lessons)
    const PPL = byId(require('../public/powerapps/lessons.js')), PPM = require('../public/assets/js/powerapps.js');
    for (const st of ['guided', 'unguided']) for (const l of ['gallery', 'collect', 'patch']) { const x = new PPM(null); x.load(PPL[l][st].setup); assert.strictEqual(PPL[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let pp = mk(PPM, PPL.gallery.guided); pp.controls.push({ id: 9, name: 'Gallery1', type: 'Gallery', props: { Items: 'Filter(Tasks, owner, "Ana")' } }); assert.strictEqual(PPL.gallery.guided.check(pp), true);
    pp = mk(PPM, PPL.gallery.guided); pp.controls.push({ id: 9, name: 'Gallery1', type: 'Gallery', props: { Items: 'Filter(Tasks, owner, "Ben")' } }); assert.strictEqual(PPL.gallery.guided.check(pp), false); ok('Power Apps: a gallery filtered on the wrong person is rejected');
    pp = mk(PPM, PPL.gallery.guided); pp.controls.push({ id: 9, name: 'Gallery1', type: 'Gallery', props: { Items: 'Tasks' } }); assert.strictEqual(PPL.gallery.guided.check(pp), false); ok('Power Apps: a gallery with no filter, showing every task, is rejected');
    pp = mk(PPM, PPL.gallery.unguided); pp.controls.push({ id: 9, name: 'Gallery1', type: 'Gallery', props: { Items: 'Filter(Tasks, owner, "yes")' } }); assert.strictEqual(PPL.gallery.unguided.check(pp), false); ok('Power Apps: filtering on the wrong field is rejected');
    assert.strictEqual(new PPM(null).filterRows('Nope', 'owner', 'Ana'), null); ok('Power Apps: filtering a table that does not exist returns nothing, not an error');
    pp = mk(PPM, PPL.collect.guided); pp.collect('Picked', { id: 2, title: 'Review deck' }); assert.strictEqual(PPL.collect.guided.check(pp), true);
    pp = mk(PPM, PPL.collect.guided); pp.collect('Picked', { id: 1, title: 'Write brief' }); assert.strictEqual(PPL.collect.guided.check(pp), false); ok('Power Apps: collecting the wrong task is rejected');
    pp = mk(PPM, PPL.collect.guided); pp.collect('Picked', { id: 2, title: 'Review deck' }); pp.collect('Picked', { id: 2, title: 'Review deck' }); assert.strictEqual(PPL.collect.guided.check(pp), false); ok('Power Apps: collecting the same record twice is rejected');
    pp = mk(PPM, PPL.collect.unguided); pp.collect('Picked', { id: 1, title: 'Write brief' }); pp.collect('Picked', { id: 3, title: 'Book room' }); assert.strictEqual(PPL.collect.unguided.check(pp), true);
    pp = mk(PPM, PPL.collect.unguided); pp.collect('Picked', { id: 1, title: 'Write brief' }); pp.collect('Picked', { id: 2, title: 'Review deck' }); assert.strictEqual(PPL.collect.unguided.check(pp), false); ok('Power Apps: collecting a task that was not asked for is rejected');
    pp = mk(PPM, PPL.patch.guided); pp.patch('Tasks', 'id', 1, { done: 'yes' }); assert.strictEqual(PPL.patch.guided.check(pp), true);
    pp = mk(PPM, PPL.patch.guided); pp.patch('Tasks', 'id', 2, { done: 'yes' }); assert.strictEqual(PPL.patch.guided.check(pp), false); ok('Power Apps: patching the wrong record is rejected');
    pp = mk(PPM, PPL.patch.unguided); pp.patch('Tasks', 'id', 2, { done: 'yes' }); assert.strictEqual(PPL.patch.unguided.check(pp), true);
    pp = mk(PPM, PPL.patch.unguided); pp.patch('Tasks', 'id', 2, { done: 'yes', title: 'Changed' }); assert.strictEqual(PPL.patch.unguided.check(pp), false); ok('Power Apps: a patch that also changes the title is rejected');
    pp = mk(PPM, PPL.patch.unguided); const before = JSON.stringify(pp.tables); pp.patch('Tasks', 'id', 99, { done: 'yes' }); assert.strictEqual(JSON.stringify(pp.tables), before); ok('Power Apps: patching a record that does not exist changes nothing');
  }
  {
    // Copilot: checking sources, formats and sensitive details (new lessons)
    const CPL = byId(require('../public/copilot/lessons.js')), CPM = require('../public/assets/js/copilot.js');
    for (const st of ['guided', 'unguided']) for (const l of ['check-sources', 'format', 'sensitive']) { const x = new CPM(null); x.load(CPL[l][st].setup); assert.strictEqual(CPL[l][st].check(x), false, l + ' ' + st + ' must be false when untouched'); }
    let cp = mk(CPM, CPL['check-sources'].guided); cp.attach('Q3-report.docx'); cp.send('Summarise this file for the team'); assert.strictEqual(CPL['check-sources'].guided.check(cp), true);
    cp = mk(CPM, CPL['check-sources'].guided); cp.send('Summarise this file for the team'); assert.strictEqual(CPL['check-sources'].guided.check(cp), false); ok('Copilot: a summary asked without attaching the file is rejected');
    cp = mk(CPM, CPL['check-sources'].unguided); cp.attach('Budget.xlsx'); cp.send('Summarise this file for the team'); assert.strictEqual(CPL['check-sources'].unguided.check(cp), true);
    assert.strictEqual(new CPM(null).sourced('Revenue doubled last year.', 'Q3-report.docx'), false); ok('Copilot: a reply with an invented claim is not sourced from the file');
    cp = mk(CPM, CPL.format.guided); cp.attach('Meeting-notes.docx'); cp.send('List the action items as a numbered list'); assert.strictEqual(CPL.format.guided.check(cp), true);
    cp = mk(CPM, CPL.format.guided); cp.attach('Meeting-notes.docx'); cp.send('Tell me about the meeting'); assert.strictEqual(CPL.format.guided.check(cp), false); ok('Copilot: a prompt that does not name a list format is rejected');
    cp = mk(CPM, CPL.format.unguided); cp.attach('Q3-report.docx'); cp.send('Summarise Q3 in three short bullet points'); assert.strictEqual(CPL.format.unguided.check(cp), true);
    cp = mk(CPM, CPL.format.unguided); cp.attach('Q3-report.docx'); cp.send('Summarise Q3 in bullet points'); assert.strictEqual(CPL.format.unguided.check(cp), false); ok('Copilot: asking for bullets without the number is rejected');
    cp = mk(CPM, CPL.sensitive.guided); cp.send('Write a refund letter for card [card number]'); assert.strictEqual(CPL.sensitive.guided.check(cp), true);
    cp = mk(CPM, CPL.sensitive.guided); cp.send('Write a refund letter for card 4111 1111 1111 1111'); assert.strictEqual(CPL.sensitive.guided.check(cp), false); ok('Copilot: a card number left in the refund prompt is rejected');
    cp = mk(CPM, CPL.sensitive.unguided); cp.send('Write a short welcome note for the employee [employee ID]'); assert.strictEqual(CPL.sensitive.unguided.check(cp), true);
    cp = mk(CPM, CPL.sensitive.unguided); cp.send('Write a welcome note for employee 123-45-6789'); assert.strictEqual(CPL.sensitive.unguided.check(cp), false); ok('Copilot: a national ID number in the welcome prompt is rejected');
    assert.deepStrictEqual(new CPM(null).sensitive('draft a thank you note'), []); assert.ok(new CPM(null).sensitive('the password is hunter2').includes('a password')); ok('Copilot: a clean prompt passes and a password is flagged');
  }
  // Language: every language's keys exist in English, and every marked page key is defined in English
  {
    const fsx = require('fs'), pth = require('path');
    global.window = {}; for (const f of fsx.readdirSync(pth.join(__dirname, '..', 'public', 'assets', 'i18n'))) require('../public/assets/i18n/' + f);
    const en = Object.keys(window.I18N_MESSAGES.en);
    for (const lang of Object.keys(window.I18N_MESSAGES)) { const missing = Object.keys(window.I18N_MESSAGES[lang]).filter(k => !en.includes(k)); assert.deepStrictEqual(missing, [], lang + ' uses keys English does not define'); }
    const used = new Set(); const walk = d => fsx.readdirSync(d, { withFileTypes: true }).forEach(e => { const f = pth.join(d, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith('.html')) { for (const m of fsx.readFileSync(f, 'utf8').matchAll(/data-i18n(?:-attr)?="([^"]+)"/g)) m[1].split(',').forEach(p => used.add(p.includes(':') ? p.split(':')[1].trim() : p.trim())); } });
    walk(pth.join(__dirname, '..', 'public'));
    const undefinedKeys = [...used].filter(k => !en.includes(k)); assert.deepStrictEqual(undefinedKeys, [], 'pages use keys that English does not define');
    for (const lang of Object.keys(window.I18N_MESSAGES)) { const tiny = Object.entries(window.I18N_MESSAGES[lang]).filter(([k, v]) => String(v).length < 2 && !/^[^A-Za-z0-9]+$/.test(v)).map(([k]) => k); assert.deepStrictEqual(tiny, [], lang + ' has values too short to be words'); }
    ok(`language: ${Object.keys(window.I18N_MESSAGES).length} languages, ${en.length} English keys, ${used.size} keys used on pages, none undefined`);
    delete global.window;
  }
  // Excel: French function names and semicolons (converter is used by the formula path)
  {
    const FNM = require('../public/assets/js/formula-names.js');
    assert.strictEqual(FNM.toInternal('=SOMME(A1;A4)'), '=SUM(A1,A4)'); ok('French formulas: SOMME with semicolons becomes SUM with commas');
    assert.strictEqual(FNM.toInternal('=SOMME.SI(B1:B4;">5";C1:C4)'), '=SUMIF(B1:B4,">5",C1:C4)'); ok('French formulas: SOMME.SI keeps its full name and a quoted criterion is untouched');
    assert.strictEqual(FNM.toInternal('=SI(A1>5;"oui; ok";"non")'), '=IF(A1>5,"oui; ok","non")'); ok('French formulas: a semicolon inside quoted text is not a separator');
    assert.strictEqual(FNM.toInternal('=RECHERCHEV(A2;B1:C9;2;FAUX)'), '=VLOOKUP(A2,B1:C9,2,FALSE)'); ok('French formulas: RECHERCHEV and FAUX convert');
    assert.strictEqual(FNM.toDisplay('=SUM(A1,A4)'), '=SOMME(A1;A4)'); ok('English formulas show French names and semicolons in a French sheet');
    assert.strictEqual(FNM.toDisplay(FNM.toInternal('=MOYENNE(B1:B5)')), '=MOYENNE(B1:B5)'); ok('French names survive a round trip');
    assert.strictEqual(FNM.toInternal('=SUM(B1:B4)'), '=SUM(B1:B4)'); ok('English formulas are unchanged by the converter');
    // the sheet calculates a French formula to the same value as the English one
    global.FormulaNames = FNM; const sh = new Sheet(null); sh.load({ B1: 40, B2: 3, B3: '=SOMME(B1;B2)', B4: '=SUM(B1,B2)' }); delete global.FormulaNames;
    assert.strictEqual(sh.v('B3'), 43); assert.strictEqual(sh.v('B4'), 43); ok('French and English formulas give the same value in the sheet');
  }
  // Lesson translations: a French layer may change wording, but never the steps, quiz options, checks or scoring
  {
    const fsx = require('fs'), pth = require('path');
    const dir = pth.join(__dirname, '..', 'public', 'assets', 'lessons-fr');
    for (const f of fsx.readdirSync(dir)) {
      global.window = {}; require(pth.join(dir, f));
      const tool = f.replace('.fr.js', ''), tl = require('../public/' + tool + '/lessons.js'), table = window.LESSON_FR[tool] || {};
      for (const id of Object.keys(table)) {
        const L = tl.find(x => x.id === id); assert.ok(L, tool + '/' + id + ' translated but not in English');
        const t = table[id];
        for (const st of ['guided', 'unguided']) if (t[st] && Array.isArray(t[st].steps)) assert.strictEqual(t[st].steps.length, L[st].steps.length, tool + '/' + id + ' ' + st + ' has a different number of steps');
        if (t.quiz) assert.strictEqual(t.quiz.opts.length, L.quiz.opts.length, tool + '/' + id + ' quiz options differ in number');
        for (const [field, html] of [['why', t.why], ['real', t.real]].concat(['guided', 'unguided'].map(st => [st + '.task', t[st] && t[st].task]))) {
          if (typeof html !== 'string') continue;
          assert.ok(!/<[a-z]+ </.test(html) && (html.match(/<b>/g) || []).length === (html.match(/<\/b>/g) || []).length && (html.match(/<p>/g) || []).length === (html.match(/<\/p>/g) || []).length, tool + '/' + id + ' ' + field + ' has malformed markup');
        }
      }
      delete global.window;
    }
    ok('lesson translations: step counts and quiz option counts match the English lessons');
  }
  // Teams: reactions, file sharing and meetings (new lessons)
  const TMS = require('../public/assets/js/teams.js'), TML = byId(require('../public/teams/lessons.js'));
  for (const st of ['guided', 'unguided']) for (const l of ['reactions', 'share-file', 'meeting']) { const x = new TMS(null); x.load(TML[l][st].setup); assert.ok(!TML[l][st].check(x), l + ' ' + st + ' must not pass untouched'); }
  let tm = mk(TMS, TML.reactions.guided); tm.react('p1', '👍'); assert.ok(TML.reactions.guided.check(tm)); tm.react('p1', '👍'); assert.ok(!TML.reactions.guided.check(tm)); ok('Teams: a reaction can be removed by reacting again');
  tm = mk(TMS, TML.reactions.guided); tm.post('thanks'); assert.ok(!TML.reactions.guided.check(tm)); ok('Teams: replying instead of reacting is rejected');
  tm = mk(TMS, TML.reactions.unguided); tm.react('p1', '❓'); tm.react('p2', '✅'); assert.ok(TML.reactions.unguided.check(tm)); tm = mk(TMS, TML.reactions.unguided); tm.react('p1', '✅'); tm.react('p2', '✅'); assert.ok(!TML.reactions.unguided.check(tm)); ok('Teams: the wrong reaction on a post is rejected');
  tm = mk(TMS, TML['share-file'].guided); tm.channel = 'Projects'; tm.shareFile('budget.xlsx'); tm.tab = 'Files'; assert.ok(TML['share-file'].guided.check(tm)); tm = mk(TMS, TML['share-file'].guided); tm.channel = 'General'; tm.shareFile('budget.xlsx'); tm.tab = 'Files'; assert.ok(!TML['share-file'].guided.check(tm)); ok('Teams: a file shared in the wrong channel is rejected');
  tm = mk(TMS, TML['share-file'].unguided); tm.channel = 'General'; tm.shareFile('agenda.docx'); tm.post('Please read before Monday'); assert.ok(TML['share-file'].unguided.check(tm)); tm = mk(TMS, TML['share-file'].unguided); tm.channel = 'General'; tm.shareFile('agenda.docx'); assert.ok(!TML['share-file'].unguided.check(tm)); ok('Teams: a file without the requested message is rejected');
  tm = mk(TMS, TML.meeting.guided); tm.channel = 'Projects'; tm.inviteMeeting('Sprint review', ['Ana', 'Ben']); assert.ok(TML.meeting.guided.check(tm)); tm = mk(TMS, TML.meeting.guided); tm.channel = 'General'; tm.inviteMeeting('Sprint review', ['Ana', 'Ben']); assert.ok(!TML.meeting.guided.check(tm)); ok('Teams: a meeting started in the wrong channel is rejected');
  tm = mk(TMS, TML.meeting.unguided); tm.channel = 'General'; tm.inviteMeeting('Budget decision', ['Cy']); assert.ok(TML.meeting.unguided.check(tm)); tm = mk(TMS, TML.meeting.unguided); tm.channel = 'General'; tm.inviteMeeting('Budget decision', ['Cy', 'Ana']); assert.ok(!TML.meeting.unguided.check(tm)); ok('Teams: inviting too many people is rejected');
  tm = mk(TMS, TML.meeting.guided); tm.inviteMeeting('   ', ['Ana']); assert.equal(tm.meetings.length, 0); ok('Teams: a meeting needs a title');
  ok('Teams: all new lessons solvable; wrong approaches rejected');

  const O = byId(require('../public/outlook/lessons.js')), T = byId(require('../public/teams/lessons.js')), D = byId(require('../public/onedrive/lessons.js')), H = byId(require('../public/sharepoint/lessons.js'));
  const untouched = (Sim, ls) => { for (const st of ['guided', 'unguided']) for (const l of Object.values(ls)) { const x = new Sim(null); x.load(l[st].setup); assert.ok(!l[st].check(x), l.id + ' ' + st + ' must not pass untouched'); } };
  untouched(OL, O); untouched(TM, T); untouched(OD, D); untouched(SP, H);
  let o = mk(OL, O.compose.guided); o.compose(); o.send({ to: 'ben@contoso.com', cc: 'ana@contoso.com', bcc: '', subject: 'Budget approval needed', body: 'Please approve.' }); assert.ok(O.compose.guided.check(o)); assert.equal(o.steps, 2);
  o = mk(OL, O.compose.unguided); o.compose(); o.send({ to: 'ana@contoso.com', cc: '', bcc: 'ben@contoso.com; cy@contoso.com', subject: 'Launch date', body: 'Friday' }); assert.ok(O.compose.unguided.check(o));
  o = mk(OL, O.reply.guided); o.sel = 'm1'; o.reply(false); assert.equal(o.draft.to, 'ana@contoso.com'); o.send({ ...o.draft, body: 'Yes!' }); assert.ok(O.reply.guided.check(o));
  o = mk(OL, O.reply.guided); o.sel = 'm1'; o.reply(true); o.send({ ...o.draft, body: 'Yes!' }); assert.ok(!O.reply.guided.check(o) && O.reply.guided.warn(o)); ok('Outlook: Reply All to Ana-only task is rejected with a warning');
  o = mk(OL, O.reply.unguided); o.sel = 'm1'; o.reply(true); assert.ok(!o.draft.to.includes('me@')); o.send({ ...o.draft, body: 'Option B.' }); assert.ok(O.reply.unguided.check(o));
  o = mk(OL, O['search-flag'].guided); o.q = 'from:ben hasattachments:yes subject:invoice'; assert.deepEqual(o.visible().map(m => m.id), ['m2']); o.sel = 'm2'; o.flag(); assert.ok(O['search-flag'].guided.check(o));
  o = mk(OL, O['search-flag'].unguided); o.q = 'from:cy subject:invoice'; o.sel = 'm5'; o.flag(); assert.ok(O['search-flag'].unguided.check(o));
  let m = mk(TM, T.channels.guided); m.channel = 'Projects'; m.post('Design review moved to Thursday'); assert.ok(T.channels.guided.check(m));
  m = mk(TM, T.channels.guided); m.post('Design review moved to Thursday'); assert.ok(!T.channels.guided.check(m)); ok('Teams: right message in the wrong channel is rejected');
  m = mk(TM, T.channels.unguided); m.channel = 'Social'; m.post('Pizza on Friday!'); assert.ok(T.channels.unguided.check(m));
  m = mk(TM, T.mention.guided); m.post('@Ana Can you review the deck?'); assert.ok(!T.mention.guided.check(m) && T.mention.guided.warn(m)); ok('Teams: hand-typed @name is rejected with a warning');
  m = mk(TM, T.mention.guided); m.pending.push('Ana'); m.post('@Ana Can you review the deck?'); assert.ok(T.mention.guided.check(m));
  m = mk(TM, T.mention.unguided); m.pending.push('Ben'); m.post('@Ben Please approve the budget'); assert.ok(T.mention.unguided.check(m));
  m = mk(TM, T.threads.guided); m.startReply('p5'); m.post('I do, sending now.'); assert.ok(T.threads.guided.check(m));
  m = mk(TM, T.threads.guided); m.post('I do, sending now.'); assert.ok(!T.threads.guided.check(m));
  m = mk(TM, T.threads.unguided); m.startReply('p6'); m.post('Almost.'); assert.ok(T.threads.unguided.check(m));
  let d = mk(OD, D.organize.guided); d.newFolder('Invoices'); const inv = d.find('Invoices').id; d.move('f1', inv); d.move('f2', inv); assert.ok(D.organize.guided.check(d)); assert.equal(d.steps, 3);
  d = mk(OD, D.organize.unguided); d.newFolder('Reports'); const rp = d.find('Reports').id; ['f1', 'f2', 'f3'].forEach(i => d.move(i, rp)); assert.ok(D.organize.unguided.check(d));
  d = mk(OD, D.share.guided); d.share('f1', 'Ana', 'view'); assert.ok(D.share.guided.check(d));
  d = mk(OD, D.share.guided); d.share('f1', 'Anyone with the link', 'view'); assert.ok(!D.share.guided.check(d) && D.share.guided.warn(d));
  d = mk(OD, D.share.unguided); d.share('f1', 'Ben', 'edit'); assert.ok(D.share.unguided.check(d));
  d = mk(OD, D.recover.guided); d.restore('f2'); assert.ok(D.recover.guided.check(d));
  d = mk(OD, D.recover.unguided); d.restoreVersion('f1', 2); assert.ok(D.recover.unguided.check(d)); ok('OneDrive: all 3 lessons solvable; over-sharing rejected');
  let s2 = mk(SP, H.metadata.guided); s2.upload('campaign-brief.docx'); s2.setMeta(s2.find('campaign-brief.docx').id, 'status', 'Approved'); assert.ok(H.metadata.guided.check(s2));
  s2 = mk(SP, H.metadata.unguided); s2.upload('budget-q4.xlsx'); s2.setMeta(s2.find('budget-q4.xlsx').id, 'status', 'In review'); assert.ok(H.metadata.unguided.check(s2));
  s2 = mk(SP, H.versions.guided); s2.restoreVersion('f1', 2); assert.ok(H.versions.guided.check(s2));
  s2 = mk(SP, H.versions.unguided); s2.restoreVersion('f1', 1); assert.ok(H.versions.unguided.check(s2));
  s2 = mk(SP, H.permissions.guided); s2.share('d1', 'Marketing group', 'view'); assert.ok(H.permissions.guided.check(s2));
  s2 = mk(SP, H.permissions.guided); s2.share('d2', 'Marketing group', 'view'); assert.ok(!H.permissions.guided.check(s2)); 
  s2 = mk(SP, H.permissions.guided); s2.share('d1', 'Everyone', 'edit'); assert.ok(!H.permissions.guided.check(s2) && H.permissions.guided.warn(s2));
  s2 = mk(SP, H.permissions.unguided); s2.share('d2', 'Ana', 'edit'); assert.ok(H.permissions.unguided.check(s2)); ok('SharePoint: all 3 lessons solvable; wrong scope rejected');
  // Deeper Excel: engine features and the 8 new lessons
  s = new Sheet(null); s.load({ A1: 'Ana', A2: 5, A3: '', B1: '=IF(1=1,5,1/0)', B2: '="Pass"', B3: '=A1&" "&A2', B4: '=IF(A2>=5,"yes","no")', B5: '=IF(AND(A2>1,A2<9),1,0)', B6: '=OR(A2=1,A2=5)', B7: '=ROUND(2.567,1)', B8: '=A1="ana"', B9: '=COUNTIF(A1:A3,"<>Ana")', B10: '=SUMIF(A1:A3,">1")', B11: '=A1+1', B12: '=1+TRUE' });
  assert.equal(s.v('B1'), 5); assert.equal(s.v('B2'), 'Pass'); assert.equal(s.v('B3'), 'Ana 5'); assert.equal(s.v('B4'), 'yes'); assert.equal(s.v('B5'), 1); assert.equal(s.v('B6'), true);
  assert.equal(s.v('B7'), 2.6); assert.equal(s.v('B8'), true); assert.equal(s.v('B9'), 2); assert.equal(s.v('B10'), 5); assert.equal(s.v('B11'), '#VALUE!'); assert.equal(s.v('B12'), 2);
  assert.equal(s.shift('=IF(A1="A1",B2,0)', 0, 3), '=IF(A4="A1",B5,0)'); ok('engine: IF is lazy, comparisons, text, AND/OR, COUNTIF/SUMIF, errors, strings keep case and are not shifted');
  s = new Sheet(null); s.load(L.nav.guided.setup); assert.equal(s.regionOf(0, 0).r2, 99); s.jump(0, 1, false); assert.equal(s.at(), 'A100'); s.jump(0, 1, false); assert.equal(s.at(), 'A104'); s.jump(1, 0, false); assert.equal(s.at(), 'J104');
  s.setSel({ c: 0, r: 0 }, { c: 0, r: 0 }); s.jump(1, 0, true); s.jump(0, 1, true); assert.equal(s.selText(), 'A1:C100'); s.setSel({ c: 1, r: 4 }, { c: 1, r: 4 }); s.selectRegion(); assert.equal(s.selText(), 'A1:C100'); ok('engine: Ctrl+Arrow jumps and extends, Ctrl+A selects the data block');
  s = fresh(L.nav.guided); s.jump(0, 1, false); assert.ok(L.nav.guided.check(s)); assert.equal(s.steps, 1);
  s = fresh(L.nav.guided); for (let i = 0; i < 99; i++) s.move(0, 1, false); assert.ok(L.nav.guided.check(s)); assert.equal(s.steps, 99); ok('nav: holding the arrow key is correct but costs 99 steps');
  s = fresh(L.nav.unguided); s.setSel({ c: 1, r: 1 }, { c: 1, r: 1 }); s.jump(0, 1, true); assert.ok(L.nav.unguided.check(s)); assert.equal(s.steps, 2);
  s = fresh(L['if-logic'].guided); type(s, 'C2', '=IF(B2>=50,"Pass","Fail")'); fillTo(s, 'C2', 'C5'); assert.ok(L['if-logic'].guided.check(s));
  s = fresh(L['if-logic'].guided); type(s, 'C2', '=IF(B2>50,"Pass","Fail")'); fillTo(s, 'C2', 'C5'); assert.ok(!L['if-logic'].guided.check(s)); ok('if-logic: off-by-one boundary (> instead of >=) is rejected');
  s = fresh(L['if-logic'].guided); ['Pass', 'Fail', 'Pass', 'Pass'].forEach((x, k) => type(s, 'C' + (k + 2), x)); assert.ok(!L['if-logic'].guided.check(s) && L['if-logic'].guided.warn(s));
  s = fresh(L['if-logic'].unguided); type(s, 'C2', '=IF(B2>1000,B2*0.1,0)'); fillTo(s, 'C2', 'C5'); assert.ok(L['if-logic'].unguided.check(s));
  s = fresh(L.sumif.guided); type(s, 'F2', '=SUMIF(A2:A9,"North",C2:C9)'); type(s, 'F3', '=COUNTIF(A2:A9,"North")'); assert.ok(L.sumif.guided.check(s));
  s = fresh(L.sumif.guided); type(s, 'F2', '=SUM(C2:C9)'); type(s, 'F3', '=COUNTIF(A2:A9,"North")'); assert.ok(!L.sumif.guided.check(s));
  s = fresh(L.sumif.unguided); type(s, 'F2', '=SUMIF(C2:C9,">100")'); type(s, 'F3', '=COUNTIF(C2:C9,">100")'); assert.ok(L.sumif.unguided.check(s));
  s = fresh(L.lookup.guided); type(s, 'C2', '=VLOOKUP(A2,$E$2:$F$5,2,FALSE)'); fillTo(s, 'C2', 'C6'); assert.ok(L.lookup.guided.check(s));
  s = fresh(L.lookup.guided); type(s, 'C2', '=VLOOKUP(A2,$E$2:$F$5,2)'); fillTo(s, 'C2', 'C6'); assert.ok(!L.lookup.guided.check(s) && L.lookup.guided.warn(s)); ok('lookup: approximate VLOOKUP on an unsorted list gives wrong prices and is rejected with a warning');
  s = fresh(L.lookup.guided); type(s, 'C2', '=VLOOKUP(A2,E2:F5,2,FALSE)'); fillTo(s, 'C2', 'C6'); assert.ok(!L.lookup.guided.check(s)); ok('lookup: unlocked table slides when filled down and fails');
  s = fresh(L.lookup.unguided); type(s, 'B2', '=XLOOKUP(A2,$E$2:$E$4,$F$2:$F$4,"Not found")'); fillTo(s, 'B2', 'B5'); assert.ok(L.lookup.unguided.check(s));
  s = fresh(L['sort-filter'].guided); s.sel = { a: { c: 2, r: 1 }, f: { c: 2, r: 1 } }; s.sortBy(true); s.toggleFilter(); s.setFilter(0, ['North']); assert.ok(L['sort-filter'].guided.check(s)); assert.equal(s.hiddenRows().size, 5);
  s = fresh(L['sort-filter'].guided); s.sel = { a: { c: 2, r: 1 }, f: { c: 2, r: 1 } }; s.toggleFilter(); s.setFilter(0, ['North']); assert.ok(!L['sort-filter'].guided.check(s)); ok('sort-filter: filter alone without sorting is rejected');
  s = fresh(L['sort-filter'].unguided); s.sel = { a: { c: 2, r: 1 }, f: { c: 2, r: 1 } }; s.sortBy(false); s.toggleFilter(); s.setFilter(0, ['Ana']); assert.ok(L['sort-filter'].unguided.check(s)); assert.equal(s.cells.A2.raw, 'Cy'); assert.equal(s.r('B2'), 'Pens'); assert.equal(s.r('C2'), '30'); ok('sort keeps each row together');
  s = fresh(L['cond-format'].guided); s.sel = { a: { c: 1, r: 1 }, f: { c: 1, r: 7 } }; s.addCF('>', 70); type(s, 'B3', '80'); assert.ok(L['cond-format'].guided.check(s)); assert.ok(s.cfHit('B3', 80) && !s.cfHit('B5', 58) && !s.cfHit('B1', 5));
  s = fresh(L['cond-format'].unguided); s.sel = { a: { c: 1, r: 1 }, f: { c: 1, r: 7 } }; s.addCF('<', 60); assert.ok(L['cond-format'].unguided.check(s));
  s = fresh(L['cond-format'].unguided); s.sel = { a: { c: 1, r: 1 }, f: { c: 1, r: 1 } }; s.addCF('<', 60); assert.ok(!L['cond-format'].unguided.check(s)); ok('cond-format: rule on the wrong range is rejected');
  s = fresh(L.chart.guided); s.insertChart('column'); s.chart.title = 'Sales by Month'; assert.ok(L.chart.guided.check(s)); assert.deepEqual(s.chartData().cats, ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']); assert.equal(s.chartData().series[0].vals[5], 210);
  s = fresh(L.chart.guided); s.insertChart('column'); assert.ok(!L.chart.guided.check(s)); ok('chart: default "Chart Title" is rejected');
  s = fresh(L.chart.unguided); s.insertChart('column'); s.chart.title = 'Weekly visitors'; assert.ok(!L.chart.unguided.check(s) && L.chart.unguided.warn(s)); s.insertChart('line'); assert.ok(L.chart.unguided.check(s)); ok('chart: column for a trend rejected with a warning, line accepted');
  s = fresh(L.pivot.guided); s.insertPivot(); s.setPivot('rows', 'Region'); s.setPivot('values', 'Sales'); assert.ok(L.pivot.guided.check(s)); assert.deepEqual(s.pivotRows(), [['East', 210], ['North', 500], ['South', 400], ['Grand Total', 1110]]); assert.equal(s.steps, 3);
  s = fresh(L.pivot.unguided); s.insertPivot(); s.setPivot('rows', 'Product'); s.setPivot('values', 'Sales'); s.setPivot('agg', 'count'); assert.ok(L.pivot.unguided.check(s)); assert.deepEqual(s.pivotRows(), [['Books', 3], ['Pens', 5], ['Grand Total', 8]]);
  s = fresh(L.pivot.unguided); s.insertPivot(); s.setPivot('rows', 'Product'); s.setPivot('values', 'Sales'); assert.ok(!L.pivot.unguided.check(s)); ok('pivot: Sum instead of Count is rejected');
  s = fresh(L.chart.guided); s.insertChart('column'); s.undoLast(); assert.equal(s.chart, null); ok('undo removes charts and pivots too');
  ok('Deeper Excel: all 8 new lessons solvable, wrong approaches rejected');
  // Phase 4: Access, Project, Visio, Publisher
  const AC = require('../public/assets/js/access.js'), PJ = require('../public/assets/js/project.js'), { VisioSim: VI, PublisherSim: PB } = require('../public/assets/js/canvas.js');
  const AL = byId(require('../public/access/lessons.js')), PR = byId(require('../public/project/lessons.js')), VL = byId(require('../public/visio/lessons.js')), BL = byId(require('../public/publisher/lessons.js'));
  untouched(AC, AL); untouched(PJ, PR); untouched(VI, VL); untouched(PB, BL);
  let a = mk(AC, AL.tables.guided); a.createTable('Customers', [{ name: 'CustomerID', type: 'AutoNumber', pk: true }, { name: 'Name', type: 'Short Text' }, { name: 'Email', type: 'Short Text' }, { name: 'Joined', type: 'Date/Time' }]); assert.ok(AL.tables.guided.check(a)); assert.equal(a.steps, 1);
  a = mk(AC, AL.tables.guided); a.createTable('Customers', [{ name: 'Name', type: 'Short Text' }, { name: 'Email', type: 'Short Text' }]); assert.ok(!AL.tables.guided.check(a) && AL.tables.guided.warn(a)); ok('Access: table without a primary key is rejected with a warning');
  a = mk(AC, AL.tables.unguided); a.createTable('Products', [{ name: 'ProductID', type: 'AutoNumber', pk: true }, { name: 'ProductName', type: 'Short Text' }, { name: 'Price', type: 'Short Text' }, { name: 'InStock', type: 'Yes/No' }]); assert.ok(!AL.tables.unguided.check(a)); ok('Access: wrong data type (text for Price) is rejected');
  a = mk(AC, AL.relationships.guided); a.relate('Customers.CustomerID', 'Orders.CustomerID', true); assert.ok(AL.relationships.guided.check(a));
  a = mk(AC, AL.relationships.guided); a.relate('Customers.CustomerID', 'Orders.CustomerID', false); assert.ok(!AL.relationships.guided.check(a) && AL.relationships.guided.warn(a));
  a = mk(AC, AL.relationships.guided); a.relate('Orders.CustomerID', 'Customers.CustomerID', true); assert.equal(a.rels.length, 0); ok('Access: relationship from a non-key field is refused');
  a = mk(AC, AL.relationships.unguided); a.relate('Authors.AuthorID', 'Books.AuthorID', true); assert.ok(AL.relationships.unguided.check(a));
  a = mk(AC, AL.query.guided); a.runQuery({ table: 'Customers', fields: ['Name', 'City'], crit: { City: 'london' }, sort: { field: 'Name', dir: 'asc' } }); assert.ok(AL.query.guided.check(a)); assert.deepEqual(a.last.rows, [['Ana', 'London'], ['Cy', 'London'], ['Eve', 'London']]);
  a = mk(AC, AL.query.guided); a.runQuery({ table: 'Customers', fields: ['Name', 'City'], crit: { City: 'London' }, sort: null }); assert.ok(!AL.query.guided.check(a)); ok('Access: correct criteria without the requested sort is rejected');
  a.saveQuery('LondonCustomers'); assert.ok(a.queries.LondonCustomers);
  a = mk(AC, AL.query.unguided); a.runQuery({ table: 'Orders', fields: ['OrderID', 'Total'], crit: { Total: '>100' }, sort: { field: 'Total', dir: 'desc' } }); assert.ok(AL.query.unguided.check(a)); assert.deepEqual(a.last.rows, [[5, 300], [2, 250], [3, 120]]);
  let pj = mk(PJ, PR['link-tasks'].guided); pj.sel = [1, 2, 3, 4]; pj.link(); assert.ok(PR['link-tasks'].guided.check(pj)); assert.equal(pj.finish(), 11); assert.equal(pj.steps, 1);
  pj = mk(PJ, PR['link-tasks'].unguided); pj.setPred(2, '1'); pj.setPred(3, '2'); pj.setPred(4, '2'); pj.setPred(5, '3,4'); assert.ok(PR['link-tasks'].unguided.check(pj)); assert.equal(pj.steps, 4);
  pj.setPred(1, '5'); assert.deepEqual(pj.get(1).pred, []); ok('Project: a link that would create a loop is refused');
  pj = mk(PJ, PR['critical-path'].guided); assert.equal(pj.finish(), 12); assert.equal(pj.info(2).slack, 2); assert.ok(pj.info(3).crit); pj.setDur(2, 1); assert.equal(pj.finish(), 12); assert.ok(!PR['critical-path'].guided.check(pj) && PR['critical-path'].guided.warn(pj)); ok('Project: shortening a task with slack does not move the finish');
  pj.setDur(3, 5); assert.ok(PR['critical-path'].guided.check(pj)); assert.equal(pj.finish(), 10);
  pj = mk(PJ, PR['critical-path'].unguided); assert.equal(pj.finish(), 16); pj.setDur(3, 6); assert.ok(PR['critical-path'].unguided.check(pj));
  pj = mk(PJ, PR.milestone.guided); pj.addTask(); pj.setName(3, 'Launch'); pj.setDur(3, 0); pj.setPred(3, '2'); assert.ok(PR.milestone.guided.check(pj)); assert.equal(pj.steps, 4);
  pj = mk(PJ, PR.milestone.unguided); pj.addTask(); pj.setName(4, 'Go-live'); pj.setDur(4, 0); pj.setPred(4, '3'); assert.ok(PR.milestone.unguided.check(pj));
  pj.setDur(4, -2); pj.setDur(4, 'x'); assert.equal(pj.get(4).dur, 0); ok('Project: invalid durations are refused');
  const place = (v, k, x, y, txt) => { v.add(k, x, y); v.setText(v.sel[0], txt); };
  let v = mk(VI, VL.shapes.guided); place(v, 'start', 100, 50, 'Start'); place(v, 'process', 300, 50, 'Pack order'); place(v, 'decision', 450, 150, 'Shipped?'); assert.ok(VL.shapes.guided.check(v)); assert.equal(v.steps, 6);
  v = mk(VI, VL.shapes.guided); place(v, 'start', 100, 50, 'Start'); place(v, 'process', 300, 50, 'Pack order'); place(v, 'process', 450, 150, 'Shipped?'); assert.ok(!VL.shapes.guided.check(v)); ok('Visio: a decision drawn as a process box is rejected');
  v = mk(VI, VL.shapes.unguided); place(v, 'process', 100, 50, 'Review request'); place(v, 'decision', 300, 50, 'Valid?'); place(v, 'start', 450, 150, 'End'); assert.ok(VL.shapes.unguided.check(v));
  v = mk(VI, VL.connect.guided); v.connect('a', 'b'); v.connect('b', 'c'); assert.ok(VL.connect.guided.check(v)); v.objs[1].y += 100; assert.ok(VL.connect.guided.check(v)); ok('Visio: connectors stay glued after a shape moves');
  v = mk(VI, VL.connect.guided); v.connect('b', 'a'); v.connect('b', 'c'); assert.ok(!VL.connect.guided.check(v)); ok('Visio: connectors in the wrong direction are rejected');
  v = mk(VI, VL.connect.unguided); v.connect('a', 'b'); v.connect('b', 'c'); v.connect('c', 'd'); assert.ok(VL.connect.unguided.check(v));
  v = mk(VI, VL.decision.guided); v.connect('d', 's'); v.connect('d', 'b'); v.setText(v.conns[0].id, 'Yes'); v.setText(v.conns[1].id, 'No'); assert.ok(VL.decision.guided.check(v)); assert.equal(v.steps, 4);
  v = mk(VI, VL.decision.guided); v.connect('d', 's'); v.connect('d', 'b'); v.setText(v.conns[0].id, 'Yes'); assert.ok(!VL.decision.guided.check(v)); ok('Visio: an unlabelled decision branch is rejected');
  v = mk(VI, VL.decision.unguided); v.connect('d', 'p'); v.connect('d', 'r'); v.setText(v.conns[0].id, 'yes'); v.setText(v.conns[1].id, 'No'); assert.ok(VL.decision.unguided.check(v));
  let pb = mk(PB, BL['text-boxes'].guided); place(pb, 'text', 150, 80, 'Summer Sale'); place(pb, 'text', 150, 200, 'Everything 20% off'); assert.ok(BL['text-boxes'].guided.check(pb));
  pb = mk(PB, BL['text-boxes'].unguided); place(pb, 'text', 150, 80, 'Open Day'); place(pb, 'text', 150, 200, 'Saturday 10am'); assert.ok(BL['text-boxes'].unguided.check(pb));
  pb = mk(PB, BL.align.guided); pb.selectAll(); pb.align('left'); pb.distribute('v'); assert.ok(BL.align.guided.check(pb)); assert.equal(pb.steps, 2);
  pb = mk(PB, BL.align.guided); pb.selectAll(); pb.align('left'); assert.ok(!BL.align.guided.check(pb)); ok('Publisher: aligned but unevenly spaced is rejected');
  pb = mk(PB, BL.align.unguided); pb.selectAll(); pb.align('middle'); pb.distribute('h'); assert.ok(BL.align.unguided.check(pb));
  pb = mk(PB, BL.master.guided); pb.setMaster(true); pb.add('picture', 300, 100); pb.setMaster(false); assert.ok(BL.master.guided.check(pb)); assert.equal(pb.steps, 3);
  pb = mk(PB, BL.master.guided); pb.add('picture', 300, 100); assert.ok(!BL.master.guided.check(pb) && BL.master.guided.warn(pb)); ok('Publisher: a logo on one page instead of the master is rejected');
  pb = mk(PB, BL.master.unguided); pb.setMaster(true); place(pb, 'text', 300, 300, 'Confidential'); pb.setMaster(false); assert.ok(BL.master.unguided.check(pb)); assert.equal(pb.visible().filter(o => o.page === 'm').length, 1);
  ok('Phase 4: all 12 lessons solvable; wrong approaches rejected');
  // Phase 5a: Forms, Power Automate, Planner, Loop
  const { FormsSim: FS, PowerAutomateSim: PAS } = require('../public/assets/js/steps.js'), PLS = require('../public/assets/js/planner.js'), LPS = require('../public/assets/js/loop.js');
  const FL = byId(require('../public/forms/lessons.js')), PAL = byId(require('../public/powerautomate/lessons.js')), PLL = byId(require('../public/planner/lessons.js')), LLL = byId(require('../public/loop/lessons.js'));
  untouched(FS, FL); untouched(PAS, PAL); untouched(PLS, PLL); untouched(LPS, LLL);
  let fm = mk(FS, FL['build-form'].guided); fm.meta = 'Event feedback'; fm.add('choice'); fm.set(1, 'text', 'Which session did you attend?'); fm.set(1, 'options', 'Morning\nAfternoon'); fm.setStep(1, 'required', true); assert.ok(FL['build-form'].guided.check(fm));
  fm = mk(FS, FL['build-form'].guided); fm.meta = 'Event feedback'; fm.add('choice'); fm.set(1, 'text', 'Which session did you attend?'); fm.set(1, 'options', 'Morning\nAfternoon'); assert.ok(!FL['build-form'].guided.check(fm)); ok('Forms: question left optional is rejected');
  fm = mk(FS, FL['build-form'].unguided); fm.meta = 'Lunch order'; fm.add('choice'); fm.set(1, 'text', 'Pick a meal'); fm.set(1, 'options', ' Veg\nChicken\n\nFish '); fm.setStep(1, 'required', true); assert.ok(FL['build-form'].unguided.check(fm));
  fm = mk(FS, FL['question-types'].guided); fm.add('rating'); fm.set(1, 'text', 'How satisfied are you?'); fm.add('text'); fm.set(2, 'text', 'Any other comments?'); fm.setStep(2, 'long', true); assert.ok(FL['question-types'].guided.check(fm));
  fm = mk(FS, FL['question-types'].guided); fm.add('text'); fm.set(1, 'text', 'How satisfied are you?'); assert.ok(!FL['question-types'].guided.check(fm) && FL['question-types'].guided.warn(fm)); ok('Forms: a rating asked as free text is rejected with a warning');
  fm = mk(FS, FL['question-types'].unguided); fm.add('rating'); fm.set(1, 'text', 'Rate the speaker'); fm.setStep(1, 'levels', '10'); fm.add('text'); fm.set(2, 'text', 'What should we improve?'); fm.setStep(2, 'long', true); assert.ok(FL['question-types'].unguided.check(fm));
  fm = mk(FS, FL.settings.guided); fm.setSetting('onePerPerson', true); fm.setSetting('closeDate', '2026-12-31'); assert.ok(FL.settings.guided.check(fm)); assert.equal(fm.steps, 2);
  fm = mk(FS, FL.settings.unguided); fm.setSetting('orgOnly', false); fm.setSetting('onePerPerson', true); fm.setSetting('closeDate', '2027-01-31'); assert.ok(FL.settings.unguided.check(fm));
  let pa = mk(PAS, PAL['trigger-action'].guided); pa.add('trigger'); pa.setStep(1, 'event', 'When a new response is submitted'); pa.add('email'); pa.set(2, 'to', 'Manager@contoso.com'); pa.set(2, 'subject', 'New response'); assert.ok(PAL['trigger-action'].guided.check(pa)); pa.add('trigger'); assert.equal(pa.items.filter(i => i.type === 'trigger').length, 1); ok('Flow: a second trigger is refused');
  pa = mk(PAS, PAL['trigger-action'].unguided); pa.add('trigger'); pa.setStep(1, 'event', 'Recurrence'); pa.add('teams'); pa.set(2, 'channel', 'General'); pa.set(2, 'message', 'Daily stand-up'); assert.ok(PAL['trigger-action'].unguided.check(pa));
  pa = mk(PAS, PAL.condition.guided); pa.add('condition'); pa.setStep(2, 'op', '>'); pa.set(2, 'value', '1000'); pa.setStep(2, 'yes', 'Start approval'); pa.setStep(2, 'no', 'Send an email'); assert.ok(PAL.condition.guided.check(pa)); pa.testFlow({ Amount: '1000', Status: '' }); assert.equal(pa.run.path, 'no'); pa.testFlow({ Amount: '1500', Status: '' }); assert.equal(pa.run.path, 'yes'); ok('Flow: a condition on 1000 takes the No path, 1500 takes Yes');
  pa = mk(PAS, PAL.condition.guided); pa.add('condition'); pa.set(2, 'value', '1000'); pa.setStep(2, 'yes', 'Start approval'); pa.setStep(2, 'no', 'Send an email'); assert.ok(!PAL.condition.guided.check(pa)); ok('Flow: condition left on "equals" is rejected');
  pa = mk(PAS, PAL.condition.unguided); pa.add('condition'); pa.setStep(2, 'field', 'Status'); pa.set(2, 'value', 'Urgent'); pa.setStep(2, 'yes', 'Post a message in Teams'); pa.setStep(2, 'no', 'Create a task in Planner'); assert.ok(PAL.condition.unguided.check(pa));
  pa = mk(PAS, PAL['test-and-fix'].guided); pa.testFlow({ Amount: '', Status: '' }); assert.ok(!pa.run.ok && /To is required/.test(pa.run.error)); pa.set(2, 'to', 'a@b.com'); assert.equal(pa.run, null); assert.ok(!PAL['test-and-fix'].guided.check(pa)); pa.testFlow({ Amount: '', Status: '' }); assert.ok(PAL['test-and-fix'].guided.check(pa)); ok('Flow: a failed test names the missing field; editing clears the old result');
  pa = mk(PAS, PAL['test-and-fix'].unguided); pa.testFlow({ Amount: '1500', Status: '' }); assert.ok(!pa.run.ok); pa.set(3, 'to', 'a@b.com'); pa.testFlow({ Amount: '1500', Status: '' }); assert.ok(PAL['test-and-fix'].unguided.check(pa));
  pa = mk(PAS, PAL['test-and-fix'].unguided); pa.set(3, 'to', 'a@b.com'); pa.testFlow({ Amount: '900', Status: '' }); assert.ok(!PAL['test-and-fix'].unguided.check(pa)); ok('Flow: testing the wrong path does not pass');
  pa = mk(PAS, { setup: { items: [] } }); pa.testFlow({}); assert.ok(/trigger/.test(pa.run.error)); pa = mk(PAS, { setup: { items: [{ type: 'trigger', event: 'Recurrence' }, { type: 'condition', field: 'Amount', op: '>', value: '', yes: 'Do nothing', no: 'Do nothing' }] } }); pa.testFlow({ Amount: '5' }); assert.ok(/Value is required/.test(pa.run.error));
  let pl = mk(PLS, PLL['add-assign'].guided); pl.add('To do', 'Write brief'); pl.update(1, { assignee: 'Ana' }); assert.ok(PLL['add-assign'].guided.check(pl)); assert.equal(pl.steps, 2);
  pl = mk(PLS, PLL['add-assign'].guided); pl.add('Doing', 'Write brief'); pl.update(1, { assignee: 'Ana' }); assert.ok(!PLL['add-assign'].guided.check(pl));
  pl = mk(PLS, PLL['add-assign'].unguided); pl.add('Doing', 'Book catering'); pl.update(1, { assignee: 'Ben' }); assert.ok(PLL['add-assign'].unguided.check(pl));
  pl = mk(PLS, PLL.progress.guided); pl.update(1, { progress: 'Completed', bucket: 'Done' }); assert.ok(PLL.progress.guided.check(pl)); assert.equal(pl.steps, 1);
  pl = mk(PLS, PLL.progress.guided); pl.move(1, 'Done'); assert.ok(!PLL.progress.guided.check(pl)); ok('Planner: moving a card to Done without marking it Completed is rejected');
  pl = mk(PLS, PLL.progress.unguided); pl.update(2, { progress: 'In progress', bucket: 'Doing' }); assert.ok(PLL.progress.unguided.check(pl));
  pl = mk(PLS, PLL['priority-due'].guided); pl.update(1, { priority: 'Urgent', due: '2026-11-15' }); assert.ok(PLL['priority-due'].guided.check(pl)); pl.update(2, { priority: 'Urgent' }); assert.ok(!PLL['priority-due'].guided.check(pl) && PLL['priority-due'].guided.warn(pl)); ok('Planner: marking everything Urgent is rejected with a warning');
  pl = mk(PLS, PLL['priority-due'].unguided); pl.update(1, { priority: 'Important', due: '2026-12-01', assignee: 'Ben' }); assert.ok(PLL['priority-due'].unguided.check(pl));
  let lp = mk(LPS, LLL.component.guided); lp.addComp(); lp.comps[0].title = 'Launch tasks'; lp.addItem(1, 'Draft email'); lp.addItem(1, 'Review deck'); assert.ok(LLL.component.guided.check(lp));
  lp = mk(LPS, LLL.component.unguided); lp.addComp(); lp.comps[0].title = 'Event checklist'; ['Book venue', 'Send invites', 'Order food'].forEach(x => lp.addItem(1, x)); assert.ok(LLL.component.unguided.check(lp));
  lp = mk(LPS, LLL['live-sync'].guided); lp.share(1); lp.toggle(1, 1, 'chat'); assert.ok(LLL['live-sync'].guided.check(lp)); assert.equal(lp.steps, 2);
  lp = mk(LPS, LLL['live-sync'].guided); lp.share(1); lp.toggle(1, 1, 'page'); assert.ok(!LLL['live-sync'].guided.check(lp)); ok('Loop: ticking from the page instead of the chat copy is rejected');
  lp = mk(LPS, LLL['live-sync'].unguided); lp.share(1); lp.addItem(1, 'Budget review', 'chat'); assert.ok(LLL['live-sync'].unguided.check(lp));
  lp = mk(LPS, LLL.assign.guided); lp.assign(1, 2, 'Ben'); lp.toggle(1, 1); assert.ok(LLL.assign.guided.check(lp));
  lp = mk(LPS, LLL.assign.unguided); lp.assign(1, 1, 'Ana'); lp.assign(1, 2, 'Cy'); assert.ok(LLL.assign.unguided.check(lp));
  ok('Phase 5a: all 12 lessons solvable; wrong approaches rejected');
  // Phase 5b: Power BI, Power Apps, Copilot
  const PBI = require('../public/assets/js/powerbi.js'), PAP = require('../public/assets/js/powerapps.js'), CPL = require('../public/assets/js/copilot.js');
  const BIL = byId(require('../public/powerbi/lessons.js')), PAPL = byId(require('../public/powerapps/lessons.js')), CPLL = byId(require('../public/copilot/lessons.js'));
  untouched(PBI, BIL); untouched(PAP, PAPL); untouched(CPL, CPLL);
  let bi = mk(PBI, BIL.bar.guided); bi.addVisual('bar'); bi.setCfg(1, 'field', 'Region'); bi.setCfg(1, 'value', 'Amount'); assert.ok(BIL.bar.guided.check(bi)); assert.equal(bi.steps, 3); assert.deepEqual(bi.barData(1), [['East', 250], ['North', 550], ['South', 400], ['West', 200]]);
  bi = mk(PBI, BIL.bar.guided); bi.addVisual('bar'); bi.setCfg(1, 'field', 'Region'); bi.setCfg(1, 'value', 'Amount'); bi.setCfg(1, 'agg', 'average'); assert.ok(!BIL.bar.guided.check(bi)); ok('Power BI: right fields with the wrong aggregation are rejected');
  bi = mk(PBI, BIL.bar.unguided); bi.addVisual('bar'); bi.setCfg(1, 'field', 'Product'); bi.setCfg(1, 'value', 'Units'); bi.setCfg(1, 'agg', 'average'); assert.ok(BIL.bar.unguided.check(bi)); assert.equal(bi.steps, 4);
  bi = mk(PBI, BIL.slicer.guided); bi.addVisual('slicer'); bi.setCfg(2, 'field', 'Product'); bi.toggleSlice(2, 'Pens'); assert.ok(BIL.slicer.guided.check(bi)); assert.deepEqual(bi.barData(1), [['East', 190], ['North', 420], ['South', 310], ['West', 70]]);
  bi.toggleSlice(2, 'Books'); assert.ok(!BIL.slicer.guided.check(bi)); bi.toggleSlice(2, 'Books'); bi.toggleSlice(2, 'Pens'); assert.ok(!BIL.slicer.guided.check(bi)); ok('Power BI: slicer must hold exactly the requested value; clearing it restores the full picture');
  bi = mk(PBI, BIL.slicer.unguided); assert.equal(bi.cardValue(1), 107); bi.addVisual('slicer'); bi.setCfg(2, 'field', 'Region'); bi.toggleSlice(2, 'North'); assert.ok(BIL.slicer.unguided.check(bi)); assert.equal(bi.cardValue(1), 41);
  bi = mk(PBI, BIL.measure.guided); assert.equal(bi.addMeasure('Total Units', 'SUM(Sales[Region])'), false); assert.equal(bi.addMeasure('', 'SUM(Sales[Units])'), false); assert.equal(bi.addMeasure('X', 'SUM(Sales[Units]'), false); assert.equal(bi.steps, 0); ok('Power BI: invalid measures are refused');
  assert.equal(bi.addMeasure('Total Units', ' sum( Sales[Units] ) '), true); bi.addVisual('card'); bi.setCfg(1, 'measure', 'Total Units'); assert.ok(BIL.measure.guided.check(bi)); assert.equal(bi.steps, 3);
  bi = mk(PBI, BIL.measure.unguided); bi.addMeasure('Average Order', 'AVERAGE(Sales[Amount])'); bi.addVisual('card'); bi.setCfg(1, 'measure', 'Average Order'); assert.ok(BIL.measure.unguided.check(bi));
  let pp = mk(PAP, PAPL.controls.guided); pp.addControl('Label'); pp.setProp(1, 'Text', '"Welcome to the app"'); assert.ok(PAPL.controls.guided.check(pp)); assert.equal(pp.steps, 2);
  pp = mk(PAP, PAPL.controls.guided); pp.addControl('Label'); pp.setProp(1, 'Text', 'Welcome to the app'); assert.ok(!PAPL.controls.guided.check(pp) && PAPL.controls.guided.warn(pp)); ok('Power Apps: unquoted text is an error and is rejected with a warning');
  pp = mk(PAP, PAPL.controls.unguided); pp.addControl('Button'); pp.setProp(1, 'Text', '"Submit"'); assert.ok(PAPL.controls.unguided.check(pp));
  pp = mk(PAP, PAPL.formulas.guided); pp.setProp(2, 'Text', '"Hello, " & TextInput1.Text'); assert.ok(PAPL.formulas.guided.check(pp));
  pp = mk(PAP, PAPL.formulas.guided); pp.setProp(2, 'Text', '"Hello, Ana"'); assert.ok(!PAPL.formulas.guided.check(pp)); ok('Power Apps: a hard-coded name instead of a live reference is rejected');
  pp = mk(PAP, PAPL.formulas.guided); pp.setProp(2, 'Text', 'TextInput1.Text & "Hello"'); assert.ok(!PAPL.formulas.guided.check(pp));
  pp = mk(PAP, PAPL.formulas.unguided); pp.setProp(3, 'Text', '"Full name: " & TextInput1.Text & " " & TextInput2.Text'); assert.ok(PAPL.formulas.unguided.check(pp));
  pp = mk(PAP, PAPL.button.guided); pp.setProp(1, 'OnSelect', 'Notify("Saved!")'); assert.ok(PAPL.button.guided.check(pp));
  pp = mk(PAP, PAPL.button.guided); pp.setProp(1, 'OnSelect', 'Notify(Saved!)'); assert.ok(!PAPL.button.guided.check(pp));
  pp = mk(PAP, PAPL.button.guided); pp.setProp(1, 'Text', 'Notify("Saved!")'); assert.ok(!PAPL.button.guided.check(pp)); ok('Power Apps: the action put in Text instead of OnSelect is rejected');
  pp = mk(PAP, PAPL.button.unguided); pp.setProp(2, 'OnSelect', 'Notify("Thanks, " & TextInput1.Text & "!")'); assert.ok(PAPL.button.unguided.check(pp));
  pp = mk(PAP, PAPL.button.guided); pp.setProp(1, 'OnSelect', 'Set(x, "hi"); Notify(x & "!")'); assert.equal(pp.simulatePress('Button1'), 'hi!'); pp.setProp(1, 'Text', 'Button1.Text'); assert.equal(pp.evalProp('Button1', 'Text'), '#Error'); pp.setProp(1, 'OnSelect', 'Notify("Saved!")'); pp.press(1); assert.equal(pp.notice, 'Saved!'); ok('Power Apps: Set, chaining, circular references and live Play press behave');
  let cp = mk(CPL, CPLL.anatomy.guided); cp.send('Draft an email to my manager about moving the team meeting in 3 short sentences'); assert.ok(CPLL.anatomy.guided.check(cp)); assert.equal(cp.steps, 1); assert.equal(cp.lastAI().split('\n')[0], 'Hello manager,');
  cp = mk(CPL, CPLL.anatomy.guided); cp.send('Write something about the meeting'); assert.ok(!CPLL.anatomy.guided.check(cp)); assert.ok(/audience, format/.test(CPLL.anatomy.guided.warn(cp))); cp.send('Email'); assert.ok(/What would you like me to do/.test(cp.lastAI())); ok('Copilot: a vague prompt is rejected and the missing parts are named');
  cp = mk(CPL, CPLL.anatomy.unguided); cp.send('Write a customer announcement about a delivery delay in 3 sentences'); assert.ok(!CPLL.anatomy.unguided.check(cp) && /tone/.test(CPLL.anatomy.unguided.warn(cp))); cp.send('Write a friendly customer announcement about a delivery delay in 3 sentences'); assert.ok(CPLL.anatomy.unguided.check(cp)); assert.equal(cp.lastAI().split('\n')[0], 'Hi customer!'); assert.equal(cp.lastAI().split('\n')[1].split('. ').length, 3);
  cp = mk(CPL, CPLL.grounding.guided); cp.attach('Q3-report.docx'); cp.send('Summarize the Q3 report in 3 bullet points for the executive team'); assert.ok(CPLL.grounding.guided.check(cp)); assert.equal(cp.steps, 2); assert.equal(cp.pending.length, 0);
  cp = mk(CPL, CPLL.grounding.guided); cp.send('Summarize the Q3 report in 3 bullet points for the executive team'); assert.ok(/can't see a file/.test(cp.lastAI())); assert.ok(!CPLL.grounding.guided.check(cp) && CPLL.grounding.guided.warn(cp)); ok('Copilot: summarizing without attaching the file is rejected with a warning');
  cp = mk(CPL, CPLL.grounding.unguided); cp.attach('Meeting-notes.docx'); cp.send('List the action items from the meeting notes as a numbered list'); assert.ok(CPLL.grounding.unguided.check(cp));
  cp = mk(CPL, CPLL.iterate.guided); cp.send('Make it shorter and friendlier'); assert.ok(CPLL.iterate.guided.check(cp)); assert.ok(cp.words(cp.lastAI()) < cp.words(cp.ais()[0]));
  cp = mk(CPL, CPLL.iterate.guided); cp.send('Draft a new email to my manager about the budget'); assert.ok(!CPLL.iterate.guided.check(cp)); ok('Copilot: starting over instead of refining is rejected');
  cp = mk(CPL, CPLL.iterate.unguided); cp.send('Make it formal and use bullet points'); assert.ok(CPLL.iterate.unguided.check(cp)); assert.ok(cp.lastAI().startsWith('Dear colleague,'));
  ok('Phase 5b: all 9 lessons solvable; wrong approaches rejected');
  // Deeper PowerPoint: layouts, transitions, animations, notes and show, sections
  const PP2 = byId(require('../public/powerpoint/lessons.js')); const SL2 = require('../public/assets/js/slides.js'); const ps2 = g => { const x = new SL2(null); x.load(g.setup); return x; };
  let q1 = ps2(PP2.layouts.guided); q1.sel = 1; q1.setLayout('two'); q1.slides[1].body = 'Cheaper'; q1.slides[1].body2 = 'Faster'; assert.ok(PP2.layouts.guided.check(q1));
  q1 = ps2(PP2.layouts.guided); q1.sel = 1; q1.setLayout('content'); q1.slides[1].body = 'Cheaper'; q1.slides[1].body2 = 'Faster'; assert.ok(!PP2.layouts.guided.check(q1)); ok('PowerPoint: right text in the wrong layout is rejected');
  q1 = ps2(PP2.layouts.unguided); q1.sel = 1; q1.setLayout('section'); q1.slides[1].body = 'Q3 numbers'; assert.ok(PP2.layouts.unguided.check(q1));
  q1 = ps2(PP2.transitions.guided); q1.setTransition('Fade'); q1.applyTransitionAll(); assert.ok(PP2.transitions.guided.check(q1)); assert.equal(q1.steps, 2);
  q1 = ps2(PP2.transitions.guided); q1.setTransition('Fade'); assert.ok(!PP2.transitions.guided.check(q1)); ok('PowerPoint: one slide only is not the whole deck');
  q1 = ps2(PP2.transitions.guided); q1.setTransition('Fade'); q1.sel = 1; q1.setTransition('Push'); q1.sel = 2; q1.setTransition('Wipe'); assert.ok(PP2.transitions.guided.warn(q1)); ok('PowerPoint: a different transition on every slide triggers the consistency warning');
  q1 = ps2(PP2.transitions.unguided); q1.sel = 1; q1.setTransition('Push'); q1.applyTransitionAll(); assert.ok(!PP2.transitions.unguided.check(q1)); q1.sel = 0; q1.setTransition('None'); assert.ok(PP2.transitions.unguided.check(q1)); assert.equal(q1.steps, 3);
  q1 = ps2(PP2.animations.guided); q1.sel = 1; q1.setAnim('Fade'); q1.setAnimPara(); assert.ok(PP2.animations.guided.check(q1)); assert.equal(q1.steps, 2);
  q1 = ps2(PP2.animations.guided); q1.sel = 1; q1.setAnim('Fade'); assert.ok(!PP2.animations.guided.check(q1)); ok('PowerPoint: an effect without "one by one" is rejected');
  q1 = ps2(PP2.animations.guided); q1.sel = 0; q1.setAnimPara(); assert.equal(q1.steps, 0); q1.setAnim('Fade'); q1.sel = 1; q1.setAnim('Fade'); assert.ok(PP2.animations.guided.warn(q1)); ok('PowerPoint: animating several slides triggers the restraint warning');
  q1 = ps2(PP2.animations.unguided); q1.sel = 2; q1.setAnim('Fly In'); assert.ok(PP2.animations.unguided.check(q1)); q1.setAnimPara(); assert.ok(!PP2.animations.unguided.check(q1));
  q1 = ps2(PP2['notes-show'].guided); q1.sel = 1; q1.slides[1].notes = 'Mention the 8% growth'; q1.startShow('current'); assert.ok(PP2['notes-show'].guided.check(q1)); assert.deepEqual(q1.lastShow, { from: 1 });
  q1 = ps2(PP2['notes-show'].guided); q1.sel = 1; q1.slides[1].notes = 'Mention the 8% growth'; q1.startShow('begin'); assert.ok(!PP2['notes-show'].guided.check(q1)); ok('PowerPoint: starting the show from the wrong place is rejected');
  q1 = ps2(PP2['notes-show'].unguided); q1.sel = 2; q1.slides[2].notes = 'Thank the team'; q1.startShow('begin'); assert.ok(PP2['notes-show'].unguided.check(q1));
  q1 = ps2(PP2.animations.guided); q1.sel = 1; q1.setAnim('Fade'); q1.setAnimPara(); q1.startShow('current'); q1.showStep(1); assert.equal(q1.show.rev, 1); q1.showStep(1); q1.showStep(1); assert.equal(q1.show.idx, 1); q1.showStep(1); assert.equal(q1.show.idx, 2); q1.showStep(-1); assert.equal(q1.show.idx, 1); assert.equal(q1.show.rev, 0); q1.showStep(1); q1.showStep(1); q1.showStep(1); q1.showStep(1); assert.equal(q1.show.idx, 2); q1.showStep(1); assert.equal(q1.show, null); ok('PowerPoint: slide show reveals bullets one by one, then moves on');
  q1 = ps2(PP2.sections.guided); q1.addSection('Intro'); q1.sel = 3; q1.addSection('Results'); assert.ok(PP2.sections.guided.check(q1)); assert.deepEqual(q1.sections(), [{ name: 'Intro', index: 0 }, { name: 'Results', index: 3 }]); assert.equal(q1.steps, 2);
  q1 = ps2(PP2.sections.guided); q1.addSection('Intro'); q1.sel = 2; q1.addSection('Results'); assert.ok(!PP2.sections.guided.check(q1)); q1.addSection('   '); assert.equal(q1.steps, 2); ok('PowerPoint: a section on the wrong slide is rejected, and empty names are refused');
  q1 = ps2(PP2.sections.unguided); q1.addSection('Plan'); q1.sel = 2; q1.addSection('Delivery'); assert.ok(PP2.sections.unguided.check(q1));
  ok('Deeper PowerPoint: all 5 new lessons solvable; wrong approaches rejected');
  // Deeper Outlook: attachments, triage, rules, calendar
  const OL2 = byId(require('../public/outlook/lessons.js')), OLS = require('../public/assets/js/outlook.js'); const mo = g => { const x = new OLS(null); x.load(g.setup); return x; };
  for (const st of ['guided', 'unguided']) for (const l of Object.values(OL2)) assert.ok(!l[st].check(mo(l[st])), l.id + ' ' + st + ' must not pass untouched');
  let ol = mo(OL2.attachments.guided); ol.compose(); ol.attach('budget.xlsx'); ol.send({ to: 'ben@contoso.com', cc: '', bcc: '', subject: 'Budget', body: 'Please see the attached budget' }); assert.ok(OL2.attachments.guided.check(ol)); assert.equal(ol.steps, 3);
  ol = mo(OL2.attachments.guided); ol.compose(); ol.send({ to: 'ben@contoso.com', cc: '', bcc: '', subject: 'Budget', body: 'Please see the attached budget', attach: [] }); assert.ok(!OL2.attachments.guided.check(ol) && OL2.attachments.guided.warn(ol)); ok('Outlook: "see the attached" with no file is rejected with a warning');
  ol = mo(OL2.attachments.unguided); ol.compose(); ol.attach('agenda.docx'); ol.attach('agenda.docx'); ol.attach('photo.jpg'); assert.deepEqual(ol.draft.attach, ['agenda.docx', 'photo.jpg']); ol.send({ to: 'ana@contoso.com', cc: '', bcc: '', subject: 'Meeting prep', body: 'Files for tomorrow' }); assert.ok(OL2.attachments.unguided.check(ol)); assert.equal(ol.steps, 4); assert.equal(ol.sent()[0].attach.length, 2);
  ol = mo(OL2.attachments.guided); ol.msgs.push({ id: 'x', folder: 'inbox', from: 'a@b.c', to: [], cc: [], subject: 's', body: '', attach: [] }, { id: 'y', folder: 'inbox', from: 'a@b.c', to: [], cc: [], subject: 's2', body: '', attach: ['f.txt'] }); ol.q = 'hasattachments:yes'; assert.deepEqual(ol.visible().map(m => m.id), ['y']); ok('Outlook: search treats an empty attachment list as no attachment');
  ol = mo(OL2.triage.guided); [['m1', 'deleted'], ['m4', 'deleted'], ['m2', 'archive'], ['m5', 'archive']].forEach(([id, f]) => { ol.sel = id; ol.move(f); }); ol.sel = 'm3'; ol.flag(); assert.ok(OL2.triage.guided.check(ol)); assert.equal(ol.steps, 5);
  ol = mo(OL2.triage.guided); [['m1', 'deleted'], ['m4', 'deleted'], ['m2', 'archive'], ['m5', 'archive'], ['m3', 'archive']].forEach(([id, f]) => { ol.sel = id; ol.move(f); }); assert.ok(!OL2.triage.guided.check(ol)); ok('Outlook: archiving the message that needs a reply is rejected');
  ol = mo(OL2.triage.unguided); [['m2', 'deleted'], ['m4', 'deleted'], ['m6', 'deleted'], ['m1', 'archive'], ['m5', 'archive']].forEach(([id, f]) => { ol.sel = id; ol.move(f); }); ol.sel = 'm3'; ol.flag(); assert.ok(OL2.triage.unguided.check(ol));
  ol = mo(OL2.rules.guided); ol.addRule({ field: 'from', text: 'news@shop.com', action: 'move', folder: 'Newsletters' }); ol.receive(); assert.ok(OL2.rules.guided.check(ol)); assert.equal(ol.steps, 2); assert.deepEqual(ol.incoming, []);
  ol = mo(OL2.rules.guided); ol.receive(); ol.addRule({ field: 'from', text: 'news@shop.com', action: 'move', folder: 'Newsletters' }); assert.ok(!OL2.rules.guided.check(ol)); ok('Outlook: a rule made after the mail arrived does not move it');
  ol = mo(OL2.rules.guided); ol.addRule({ field: 'from', text: 'o', action: 'move', folder: 'Newsletters' }); ol.receive(); assert.ok(!OL2.rules.guided.check(ol) && OL2.rules.guided.warn(ol)); ok('Outlook: an over-broad rule that moves the lunch message is rejected with a warning');
  ol = mo(OL2.rules.guided); ol.addRule({ field: 'from', text: '  ', action: 'move', folder: 'Newsletters' }); assert.equal(ol.rules.length, 0); ol.addFolder('inbox'); ol.addFolder('Newsletters'); ol.addFolder(''); assert.deepEqual(ol.folders, ['Newsletters']); ok('Outlook: empty rules and duplicate folder names are refused');
  ol = mo(OL2.rules.unguided); ol.addFolder('Invoices'); ol.addRule({ field: 'subject', text: 'invoice', action: 'move', folder: 'Invoices' }); ol.receive(); assert.ok(OL2.rules.unguided.check(ol)); assert.equal(ol.steps, 3);
  ol = mo(OL2.rules.guided); ol.msgs.push({ id: 'z', folder: 'inbox', from: 'news@shop.com', to: [], cc: [], subject: 'Old', body: '' }); ol.addRule({ field: 'from', text: 'news@shop.com', action: 'move', folder: 'Newsletters', runNow: true }); assert.equal(ol.get('z').folder, 'Newsletters'); ol.addRule({ field: 'subject', text: 'lunch', action: 'flag' }); ol.receive(); assert.equal(ol.get('n3').flagged, true); ok('Outlook: "run now" sorts existing mail; flag rules mark new mail');
  ol = mo(OL2.calendar.guided); ol.createMeeting({ title: 'Project sync', attendees: ['ana', 'ben'], day: 2, start: 14, dur: 30 }); assert.ok(OL2.calendar.guided.check(ol)); assert.equal(ol.steps, 1); assert.deepEqual(ol.conflicts(ol.lastMeeting()), []);
  ol = mo(OL2.calendar.guided); ol.createMeeting({ title: 'Project sync', attendees: ['ana', 'ben'], day: 0, start: 10, dur: 30 }); assert.ok(!OL2.calendar.guided.check(ol)); assert.deepEqual(ol.conflicts(ol.lastMeeting()), ['ana']); ok('Outlook: a meeting that clashes with Ana is rejected and the assistant names her');
  ol = mo(OL2.calendar.guided); assert.equal(ol.createMeeting({ title: ' ', attendees: ['ana'], day: 2, start: 14, dur: 30 }), false); assert.equal(ol.createMeeting({ title: 'x', attendees: [], day: 2, start: 14, dur: 30 }), false); assert.equal(ol.steps, 0);
  const free = (g, who, dur) => { const o = mo(g), out = []; for (let d = 0; d < 5; d++) for (let h = 9; h + dur / 60 <= 17; h += 0.5) { if (!o.conflicts({ id: 'n', day: d, start: h, end: h + dur / 60, attendees: who }).length) out.push([d, h]); } return out; };
  assert.deepEqual(free(OL2.calendar.guided, ['ana', 'ben'], 30), [[2, 14]]); assert.deepEqual(free(OL2.calendar.unguided, ['ana', 'ben', 'cy'], 60), [[2, 16]]); ok('Outlook: each calendar puzzle has exactly one correct slot (Wed 14:00 for 30 minutes; Wed 16:00 for an hour)');
  ol = mo(OL2.calendar.unguided); ol.createMeeting({ title: 'Planning', attendees: ['cy', 'ana', 'ben'], day: 2, start: 16, dur: 60 }); assert.ok(OL2.calendar.unguided.check(ol));
  ok('Deeper Outlook: all 4 new lessons solvable; wrong approaches rejected');
  // formula safety + errors
  s = new Sheet(null); s.load({ A1: '=alert(1)', A2: '=1/0', A3: '=A3', A4: '=1+', B1: '=(2+3)*4', B2: '=AVERAGE(1,2,3)' });
  assert.equal(s.v('A1'), '#ERR!'); assert.equal(s.v('A2'), '#DIV/0!'); assert.equal(s.v('A3'), '#CIRC!'); assert.equal(s.v('A4'), '#ERR!'); assert.equal(s.v('B1'), 20); assert.equal(s.v('B2'), 2);
  ok('formula engine blocks code injection, reports errors'); 
  console.log('\nAll tests passed.'); server.close(); process.exit(0);
})().catch(e => { console.error('\nFAILED:', e.message, e.stack.split('\n')[1]); process.exit(1); });
