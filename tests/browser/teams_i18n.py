import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3189', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3189'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/teams/lesson.html?id=channels#guided'); pg.reload(); pg.wait_for_selector('.tm')
        print('tabs:', pg.locator('.app-tabs button').all_inner_texts())
        print('tab keys stay English:', pg.evaluate("[...document.querySelectorAll('.app-tabs button')].map(b=>b.dataset.tab)"))
        raw=pg.evaluate("[...document.querySelectorAll('button,label,h4,h3,span,b,input')].map(e=>e.textContent+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('title')||'')).filter(t=>/\\b(tm|ol|wd|pp|xl|tab)\\.[a-z]/.test(t)).slice(0,5)")
        print('raw keys showing on screen:', raw or 'none')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
