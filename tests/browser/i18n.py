import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3180', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3180'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        # 1) a new French visitor: French where it exists, English where it does not, and the page says so
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(B + '/'); pg.wait_for_selector('h1')
        print('new French visitor -> lang:', pg.evaluate('document.documentElement.lang'), '| landing title:', pg.inner_text('h1'))
        print('  key French lacks falls back to English:', pg.inner_text('.lead')[:36] if pg.locator('.lead').count() else 'lead not marked')
        print('  picker present:', pg.locator('select.lang-pick').count() == 1)
        pg.goto(B + '/login.html'); pg.wait_for_selector('h1')
        print('  login heading:', pg.inner_text('h1'), '| register uses French too:', end=' ')
        pg.goto(B + '/register.html'); pg.wait_for_selector('h1'); print(pg.inner_text('h1'))
        ctx.close()
        # 2) a visitor who chooses English keeps it on every page
        ctx2 = b.new_context(locale='fr-FR'); pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
        pg2.goto(B + '/'); pg2.wait_for_selector('select.lang-pick'); pg2.select_option('select.lang-pick', 'en'); pg2.wait_for_timeout(150)
        print('chose English -> landing:', pg2.inner_text('h1'))
        pg2.goto(B + '/login.html'); pg2.wait_for_selector('h1'); print('  login heading stays English:', pg2.inner_text('h1'))
        ctx2.close()
        print('errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
