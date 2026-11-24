import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3186', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3186'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/word/lesson.html?id=styles#guided'); pg.reload(); pg.wait_for_selector('[data-tab]')
        print('tabs:', pg.locator('[data-tab]').all_inner_texts())
        print('tab keys stay English:', pg.evaluate("[...document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab)"))
        print('bold tooltip:', pg.get_attribute('[data-c=bold]', 'title'))
        print('title bar:', pg.inner_text('.wd-title, .app-title b, .wd b').strip()[:40] if pg.locator('.wd-title, .app-title b').count() else 'n/a')
        pg.click('[data-tab="Insert"]'); pg.click('[data-ins="table"], [data-act="table"], button:has-text("Tableau")') if pg.locator('button:has-text("Tableau")').count() else None
        raw=pg.evaluate("[...document.querySelectorAll('[data-tab],[title],button,label,h4,h3,span')].map(e=>e.textContent+' '+(e.getAttribute('title')||'')).filter(t=>/\\bwd\\.[a-z]/.test(t)).slice(0,5)")
        print('raw keys showing on screen:', raw or 'none')
        print('errors:', errs or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
