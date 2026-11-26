import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3191', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3191'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        for path,label in [('/onedrive/lesson.html?id=share#guided','OneDrive'),('/sharepoint/lesson.html?id=checkout#guided','SharePoint')]:
            pg.goto(B + path); pg.reload(); pg.wait_for_selector('.app-tabs')
            print(label, 'tabs:', pg.locator('.app-tabs button').all_inner_texts())
            print(label, 'toolbar:', pg.locator('.fs-tb button').all_inner_texts()[:4])
            pg.click('.fs-tb button:has-text("Partager"), .fs-tb button:has-text("Share")') if pg.locator('.fs-tb button:has-text("Partager")').count() else None
            pg.wait_for_timeout(150)
            raw=pg.evaluate("[...document.querySelectorAll('button,label,h4,h3,span,b,input,div')].map(e=>e.textContent+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('title')||'')).filter(t=>/\\b(fs|tab|on|tm|ol|wd|pp|xl)\\.[a-z]/.test(t)).slice(0,5)")
            print(label, 'raw keys showing on screen:', raw or 'none')
            if pg.locator('.app-dlg [data-close]').count(): pg.click('.app-dlg [data-close]')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
