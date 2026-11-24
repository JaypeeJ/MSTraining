import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3185', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3185'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/excel/lesson.html?id=formulas#unguided'); pg.reload(); pg.wait_for_selector('.xl-tabs')
        pg.click('[data-ref=B3]'); pg.keyboard.type('=SOMME(B1;B2)'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        print('B3 shows:', pg.evaluate("(document.querySelector('[data-ref=B3]')||{}).textContent"))
        pg.click('[data-ref=B4]'); pg.keyboard.type('=SUM(B1,B2)'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        print('B4 shows (English form):', pg.evaluate("(document.querySelector('[data-ref=B4]')||{}).textContent"))
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
