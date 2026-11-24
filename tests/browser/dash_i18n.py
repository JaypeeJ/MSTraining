import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3182', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3182'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('.cat')
        print('categories:', pg.locator('.cath span').all_inner_texts())
        print('first start button:', pg.locator('.nextcard .btn').inner_text(), '| card heading:', pg.locator('.nextcard h3').inner_text()[:40])
        print('card shows lesson counts in French:', pg.locator('.tool p').first.inner_text())
        print('recent section:', pg.locator('#recent').inner_text()[:60].replace(chr(10),' | '))
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
