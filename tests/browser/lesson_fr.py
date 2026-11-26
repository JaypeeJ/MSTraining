import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3193', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3193'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        pg.goto(B + '/excel/lesson.html?id=absolute#why'); pg.reload(); pg.wait_for_selector('h1')
        print('French title:', pg.inner_text('h1'))
        print('French summary/why starts:', pg.inner_text('.read p')[:60])
        print('quiz question:', pg.inner_text('.quiz p, .quiz legend, .quiz b')[:70] if pg.locator('.quiz').count() else 'no quiz')
        pg.goto(B + '/excel/lesson.html?id=absolute#guided'); pg.reload(); pg.wait_for_selector('.task')
        print('guided task:', pg.inner_text('.task p')[:70])
        print('guided first step:', pg.locator('.task ol li').first.inner_text()[:60])
        print('errors:', errs or 'none')
        ctx.close()
        ctx2 = b.new_context(locale='en-US'); pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
        pg2.goto(B + '/register.html'); pg2.fill('input[name=name]', 'T'); pg2.fill('input[name=email]', 'e@x.com'); pg2.fill('input[name=password]', 'password1'); pg2.click('button.btn'); pg2.wait_for_url('**/dashboard.html')
        pg2.goto(B + '/excel/lesson.html?id=absolute#why'); pg2.wait_for_selector('h1')
        print('English title unchanged:', pg2.inner_text('h1'))
        ctx2.close(); b.close()
finally:
    srv.terminate()
