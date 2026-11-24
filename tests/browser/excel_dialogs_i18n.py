import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3184', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3184'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/excel/lesson.html?id=cond-format#unguided'); pg.reload(); pg.wait_for_selector('.xl-tabs')
        pg.click('[data-act=cf]'); pg.wait_for_selector('.app-dlg:not([hidden]) h4')
        print('CF dialog title:', pg.inner_text('.app-dlg h4'))
        print('CF options:', pg.locator('.app-dlg select[name=op] option').all_inner_texts())
        print('option values unchanged:', pg.evaluate("[...document.querySelectorAll('.app-dlg select[name=op] option')].map(o=>o.value)"))
        pg.click('.app-dlg [data-close]')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
