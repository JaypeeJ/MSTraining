import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3190', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3190'
RAW = r"/\b(on|tab|tm|ol|wd|pp|xl|pv|mv|wb)\.[a-z]/"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/onenote/lesson.html?id=structure#guided'); pg.reload(); pg.wait_for_selector('.app-tabs')
        print('tabs:', pg.locator('.app-tabs button').all_inner_texts())
        print('tab keys stay English:', pg.evaluate("[...document.querySelectorAll('.app-tabs button')].map(b=>b.dataset.tab)"))
        pg.click('[data-a=sec]') if pg.locator('[data-a=sec]').count() else None
        pg.wait_for_timeout(200)
        if pg.locator('.app-dlg:not([hidden]) h4').count(): print('dialog title:', pg.inner_text('.app-dlg h4'))
        pg.click('.app-dlg [data-close]') if pg.locator('.app-dlg [data-close]').count() else None
        raw=pg.evaluate("[...document.querySelectorAll('button,label,h4,h3,span,b,input,div')].map(e=>e.textContent+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('title')||'')).filter(t=>/\\b(on|tab|tm|ol|wd|pp|xl|pv)\\.[a-z]/.test(t)).slice(0,5)")
        print('raw keys showing on screen:', raw or 'none')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
