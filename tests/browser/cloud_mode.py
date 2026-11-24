# Cloud mode (Supabase) browser tests, run against tests/mock-supabase.js. Run from the project root.
import subprocess, time, os, tempfile, json, urllib.request
from playwright.sync_api import sync_playwright
ANON = 'anon-test-key'
procs = []
def spawn(cmd, env=None):
    p = subprocess.Popen(cmd, env=dict(os.environ, **(env or {})), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); procs.append(p); return p
def stack(mport, sport, *flags):
    spawn(['node', 'tests/mock-supabase.js', str(mport), *flags])
    spawn(['node', '--no-warnings', 'server/server.js'], {'PORT': str(sport), 'DATA_DIR': tempfile.mkdtemp(), 'SUPABASE_URL': f'http://localhost:{mport}', 'SUPABASE_ANON_KEY': ANON, 'CSP_CONNECT': f'http://localhost:{mport}'})
def get(url): return json.load(urllib.request.urlopen(url))
def post(url, body): return json.load(urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json'})))
try:
    stack(3201, 3202); stack(3203, 3204, '--confirm'); stack(3205, 3206, '--ttl=3'); time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        def page(base):
            pg = b.new_context().new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and not any(c in m.text for c in ('status of 400', 'status of 401', 'status of 422')) else None); return pg
        A, MA = 'http://localhost:3202', 'http://localhost:3201'
        # ---- A: normal sign-up, saving, isolation
        pg = page(A); pg.goto(A + '/register.html'); pg.fill('input[name=name]', 'Test User'); pg.fill('input[name=email]', 'a@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn')
        pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('.tool.open'); print('A1 registered and on dashboard, name shown:', pg.inner_text('[data-user]'))
        print('A2 session stored in browser:', pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('wb.session')))"))
        def enter_data(extra=0):
            pg.goto(A + '/excel/lesson.html?id=enter-data#guided'); pg.reload(); pg.wait_for_selector('.xl-grid td')
            for i in range(extra): pg.click(f'td[data-ref=D{i+3}]'); pg.keyboard.type('x'); pg.keyboard.press('Enter')
            pg.click('td[data-ref=A1]'); pg.keyboard.type('Apples'); pg.keyboard.press('Tab'); pg.keyboard.type('12'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done'); return pg.inner_text('.done h3')
        print('A3 lesson completed:', enter_data()); db = get(MA + '/__db'); print('   saved in database: progress rows', len(db['progress']), '| attempts', db['attempts'], '| best', db['progress'][0]['best'])
        print('A4 second, worse attempt:', enter_data(3)); db = get(MA + '/__db'); print('   best score kept:', db['progress'][0]['best'], '| attempts', db['attempts'])
        pg.goto(A + '/dashboard.html'); pg.wait_for_selector('table.list'); print('A5 history rows on dashboard:', pg.locator('table.list tr').count() - 1)
        pg.goto(A + '/excel/lesson.html?id=enter-data#challenge'); pg.reload(); pg.click('#go'); pg.click('td[data-ref=A2]'); pg.keyboard.type('Rent'); pg.keyboard.press('Tab'); pg.keyboard.type('950'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done')
        print('A5b speed run saved to the database as stage:', sorted({r['stage'] for r in get(MA + '/__db')['progress']}))
        pg.click('[data-logout]'); pg.wait_for_url(A + '/'); print('A6 logged out, session cleared:', pg.evaluate("localStorage.getItem('wb.session')") is None)
        pg.goto(A + '/login.html'); pg.fill('input[name=email]', 'a@x.com'); pg.fill('input[name=password]', 'wrongpass1'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('A7 wrong password ->', pg.inner_text('.msg'))
        pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); print('A8 login ok')
        pg2 = page(A); pg2.goto(A + '/register.html'); pg2.fill('input[name=name]', 'Other'); pg2.fill('input[name=email]', 'b@x.com'); pg2.fill('input[name=password]', 'password2'); pg2.click('button.btn'); pg2.wait_for_url('**/dashboard.html'); pg2.wait_for_selector('#recent')
        print('A9 second user sees none of the first user\'s data:', 'Nothing yet' in pg2.inner_text('#recent'))
        pg2.goto(A + '/register.html'); pg2.evaluate("localStorage.clear()"); pg2.goto(A + '/register.html'); pg2.fill('input[name=name]', 'Dup'); pg2.fill('input[name=email]', 'b@x.com'); pg2.fill('input[name=password]', 'password2'); pg2.click('button.btn'); pg2.locator('.msg:not(:empty)').wait_for(); print('A10 duplicate email ->', pg2.inner_text('.msg'))
        pg2.fill('input[name=email]', 'c@x.com'); pg2.fill('input[name=password]', 'short'); pg2.click('button.btn'); time.sleep(0.5); print('A11 short password blocked by the form, no account created (users in database):', get(MA + '/__db')['users'])
        # ---- B: email confirmation, password reset, deleting the account
        B_, MB = 'http://localhost:3204', 'http://localhost:3203'
        pg = page(B_); pg.goto(B_ + '/register.html'); pg.fill('input[name=name]', 'Confirm Me'); pg.fill('input[name=email]', 'c@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B1 register ->', pg.inner_text('.msg'), '| still on register page:', 'register' in pg.url)
        pg.click('button.btn'); pg.locator('.msg', has_text='already').wait_for(); print('B2 same email again ->', pg.inner_text('.msg'))
        pg.goto(B_ + '/login.html'); pg.fill('input[name=email]', 'c@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B3 login before confirming ->', pg.inner_text('.msg'))
        pg.click('[data-resend]'); pg.locator('.msg', has_text='new link').wait_for(); print('B4 resend ->', pg.inner_text('.msg'))
        s = post(MB + '/__confirm', {'email': 'c@x.com'}); pg.goto(f"{B_}/#access_token={s['access_token']}&refresh_token={s['refresh_token']}&expires_in=3600&token_type=bearer&type=signup"); pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('[data-user]'); print('B5 confirmation link signs in, name:', pg.inner_text('[data-user]'), '| token removed from address bar:', 'access_token' not in pg.url)
        pg.click('[data-logout]'); pg.wait_for_url(B_ + '/'); pg.goto(B_ + '/forgot.html'); pg.fill('input[name=email]', 'c@x.com'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B6 forgot password ->', pg.inner_text('.msg')); print('   reset email asked to return to:', [m for m in get(MB + '/__mail') if m['type'] == 'recovery'][0]['redirect'])
        r = post(MB + '/__recovery', {'email': 'c@x.com'}); pg.goto(f"{B_}/reset.html#access_token={r['access_token']}&refresh_token={r['refresh_token']}&expires_in=3600&token_type=bearer&type=recovery"); pg.wait_for_selector('input[name=password2]')
        pg.fill('input[name=password]', 'newpass123'); pg.fill('input[name=password2]', 'different1'); pg.click('button.btn'); print('B7 mismatch ->', pg.inner_text('.msg'))
        pg.fill('input[name=password2]', 'newpass123'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); print('B8 new password saved, on dashboard')
        pg.click('[data-logout]'); pg.wait_for_url(B_ + '/'); pg.goto(B_ + '/login.html'); pg.fill('input[name=email]', 'c@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B9 old password rejected ->', pg.inner_text('.msg'))
        pg.fill('input[name=password]', 'newpass123'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); print('B10 new password works')
        pg.goto(B_ + '/reset.html'); pg.evaluate("localStorage.clear()"); pg.goto(B_ + '/reset.html'); pg.fill('input[name=password]', 'abcdefgh1'); pg.fill('input[name=password2]', 'abcdefgh1'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B11 reset page without a valid link ->', pg.inner_text('.msg'))
        pg.goto(B_ + '/login.html'); pg.fill('input[name=email]', 'c@x.com'); pg.fill('input[name=password]', 'newpass123'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B_ + '/account.html'); pg.wait_for_selector('[data-email]'); print('B12 account page shows email:', pg.inner_text('[data-email]')); pg.fill('input[name=word]', 'delete'); pg.click('button.danger'); print('B13 wrong confirmation word ->', pg.inner_text('.msg'))
        pg.fill('input[name=word]', 'DELETE'); pg.click('button.danger'); pg.wait_for_url('**deleted=1'); print('B14 account deleted; users left in database:', get(MB + '/__db')['users'])
        pg.goto(B_ + '/login.html'); pg.fill('input[name=email]', 'c@x.com'); pg.fill('input[name=password]', 'newpass123'); pg.click('button.btn'); pg.locator('.msg:not(:empty)').wait_for(); print('B15 login after deletion ->', pg.inner_text('.msg'))
        # ---- C: token refresh and a dead session
        C_ = 'http://localhost:3206'; pg = page(C_); pg.goto(C_ + '/register.html'); pg.fill('input[name=name]', 'Timer'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        first = pg.evaluate("JSON.parse(localStorage.getItem('wb.session')).access_token"); time.sleep(4); pg.goto(C_ + '/dashboard.html'); pg.wait_for_selector('.tool.open'); second = pg.evaluate("JSON.parse(localStorage.getItem('wb.session')).access_token")
        print('C1 expired access token was refreshed automatically:', first != second, '| still on dashboard:', 'dashboard' in pg.url)
        pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('wb.session'));s.refresh_token='rt_bad';s.expires_at=0;localStorage.setItem('wb.session',JSON.stringify(s))})()"); pg.goto(C_ + '/dashboard.html'); pg.wait_for_url('**/login.html'); print('C2 dead session sent back to the login page:', pg.evaluate("localStorage.getItem('wb.session')") is None)
        print('console/page errors:', errs or 'none'); b.close()
finally:
    for p in procs: p.terminate()
