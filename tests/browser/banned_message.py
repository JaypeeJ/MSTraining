# Suspended or banned accounts: the sign-in page must say so, in the visitor's language. Run from the project root.
import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
ANON = 'anon-test-key'
procs = []
def spawn(cmd, env=None):
    p = subprocess.Popen(cmd, env=dict(os.environ, **(env or {})), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); procs.append(p); return p
try:
    spawn(['node', 'tests/mock-supabase.js', '3301'])
    spawn(['node', '--no-warnings', 'server/server.js'], {'PORT': '3302', 'DATA_DIR': tempfile.mkdtemp(), 'SUPABASE_URL': 'http://localhost:3301', 'SUPABASE_ANON_KEY': ANON, 'CSP_CONNECT': 'http://localhost:3301'})
    time.sleep(2.5)
    B = 'http://localhost:3302'
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        def page(locale='en-US'):
            ctx = b.new_context(locale=locale); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); return pg
        # create the account (the mock treats emails starting with 'banned' as suspended or banned after the password is checked)
        pg = page(); pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'Banned Test'); pg.fill('input[name=email]', 'banned1@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn')
        pg.wait_for_url('**/dashboard.html', timeout=8000); print('account created')
        # a fresh visitor signs in with the right password
        pg = page(); pg.goto(B + '/login.html'); pg.wait_for_selector('h1')
        pg.fill('input[name=email]', 'banned1@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn')
        pg.wait_for_selector('.msg:not(:empty)', timeout=8000)
        print('English message:', pg.inner_text('.msg'))
        # the same account with a wrong password gets the ordinary message, not the suspended one
        pg = page(); pg.goto(B + '/login.html'); pg.wait_for_selector('h1')
        pg.fill('input[name=email]', 'banned1@x.com'); pg.fill('input[name=password]', 'wrongpass'); pg.click('button.btn')
        pg.wait_for_selector('.msg:not(:empty)', timeout=8000)
        print('wrong password message:', pg.inner_text('.msg'))
        # a French visitor sees the French message
        pg = page('fr-FR'); pg.goto(B + '/login.html'); pg.wait_for_selector('h1')
        pg.fill('input[name=email]', 'banned1@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn')
        pg.wait_for_selector('.msg:not(:empty)', timeout=8000)
        print('French message:', pg.inner_text('.msg'))
        print('page errors:', errs or 'none')
        b.close()
finally:
    for p in procs: p.terminate()
