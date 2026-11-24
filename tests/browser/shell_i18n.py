import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3181', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3181'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        print('dashboard heading:', pg.inner_text('h1'))
        pg.goto(B + '/excel/lesson.html?id=absolute#why'); pg.reload(); pg.wait_for_selector('.goal')
        print('goal heading:', pg.inner_text('.goal h4'), '| key idea heading:', pg.inner_text('.keyidea h4'))
        print('stage tab:', pg.locator('#stages a').first.inner_text())
        pg.goto(B + '/excel/lesson.html?id=absolute#unguided'); pg.reload(); pg.wait_for_selector('#live')
        print('steps line:', pg.inner_text('#live'), '| reset button:', pg.inner_text('#reset'))
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
