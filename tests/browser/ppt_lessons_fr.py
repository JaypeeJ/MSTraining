import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3196', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3196'
IDS=['new-slide','reorder','duplicate-delete','master','layouts','transitions','animations','notes-show','sections']
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs=[]; bad=[]
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        for lid in IDS:
            pg.goto(f'{B}/powerpoint/lesson.html?id={lid}#why'); pg.reload(); pg.wait_for_selector('h1', timeout=8000)
            t=pg.inner_text('h1')
            print(f'{lid:12} {t}')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
