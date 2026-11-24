import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3136', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3136'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/onenote/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.onx')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/onenote/'); pg.wait_for_selector('#path li'); print('onenote lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('links'); pg.click('.pgi:has-text("Plan")'); pg.click('[data-a=link]'); pg.select_option('[name=lt]', '1,0'); pg.click('[data-link]'); done('links: plan to budget'); print('  link shown on page:', pg.inner_text('.on-link'))
        lesson('links', 'unguided'); pg.click('.pgi:has-text("Meeting notes")'); pg.click('[data-a=link]'); pg.select_option('[name=lt]', '1,0'); pg.click('[data-link]'); done('links: meeting notes to agenda')
        lesson('sharing'); pg.click('.pgi:has-text("Decisions")'); pg.click('[data-a=share]'); pg.fill('[name=sw]', 'ana@contoso.com'); pg.click('[data-share]'); done('sharing: one page'); print('  sharing shown:', pg.inner_text('.on-share'))
        lesson('sharing', 'unguided'); pg.click('.pgi:has-text("Launch plan")'); pg.click('[data-a=share]'); pg.fill('[name=sw]', 'ben@contoso.com'); pg.click('[data-share]'); done('sharing: launch plan')
        lesson('pages'); pg.click('.pgi:has-text("Untitled page")', button='right'); pg.fill('[name=nt]', 'Client call 12 Nov'); pg.click('[data-rename]'); done('pages: rename'); print('  list now:', pg.locator('.on-pages .pgi').all_inner_texts())
        lesson('pages', 'unguided'); pg.click('.pgi:has-text("Old draft")', button='right'); pg.click('[data-delpage]'); done('pages: delete old draft'); print('  list now:', pg.locator('.on-pages .pgi').all_inner_texts())
        pg.screenshot(path='/tmp/onenote_links.png')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
