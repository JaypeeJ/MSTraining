import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3137', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3137'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/onedrive/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.fs')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/onedrive/'); pg.wait_for_selector('#path li'); print('onedrive lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('links'); pg.click('.fr:has-text("report.pdf")'); pg.click('[data-a=link]'); pg.select_option('[name=la]', 'view'); pg.fill('[name=le]', '2026-12-31'); pg.click('[data-do=link]'); done('links: view link with expiry'); print('  badge on file:', pg.locator('.fr:has-text("report.pdf") small[title="Has a link"]').count() == 1)
        lesson('links', 'unguided'); pg.click('.fr:has-text("draft.docx")'); pg.click('[data-a=link]'); pg.select_option('[name=la]', 'edit'); pg.click('[data-do=link]'); print('  no expiry ->', pg.inner_text('#warn')[:60]); pg.click('.fr:has-text("draft.docx")'); pg.click('[data-a=link]'); pg.select_option('[name=la]', 'edit'); pg.fill('[name=le]', '2027-01-15'); pg.click('[data-do=link]'); done('links: edit link with expiry')
        lesson('sync'); pg.click('.fr:has-text("trip-plan.docx")'); pg.click('[data-a=sync]'); done('sync: keep trip plan'); print('  tick shown:', pg.locator('.fr:has-text("trip-plan.docx") small[title="Kept on this device"]').count() == 1)
        lesson('sync', 'unguided'); pg.click('.fr:has-text("slides.pptx")'); pg.click('[data-a=sync]'); pg.click('.fr:has-text("notes.docx")'); pg.click('[data-a=sync]'); done('sync: two files kept')
        lesson('search'); pg.fill('.fs-search', 'budget'); pg.wait_for_selector('.fs-hit'); print('  results:', pg.locator('.fs-hit').all_inner_texts()); pg.click('.fs-hit'); done('search: budget-q3')
        lesson('search', 'unguided'); pg.fill('.fs-search', 'presentation'); pg.wait_for_selector('.fs-hit'); pg.click('.fs-hit'); done('search: Q4 presentation')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
