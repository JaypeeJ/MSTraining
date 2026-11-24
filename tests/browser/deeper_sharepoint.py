import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3141', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3141'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/sharepoint/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.fs')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/sharepoint/'); pg.wait_for_selector('#path li'); print('sharepoint lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('checkout'); pg.click('.fr:has-text("policy.docx")'); pg.click('[data-a=out]'); pg.click('[data-a=in]'); done('checkout: out and back in'); print('  lock badge gone after check-in:', pg.locator('small:has-text("🔒")').count() == 0)
        lesson('checkout', 'unguided'); pg.click('.fr:has-text("plan.docx")'); pg.click('[data-a=out]'); done('checkout: plan.docx held by Ana'); print('  checked out to:', pg.locator('small:has-text("🔒")').inner_text())
        lesson('approval'); pg.click('.fr:has-text("pricing.docx")'); pg.click('[data-a=review]'); pg.click('.fr:has-text("pricing.docx")'); pg.click('[data-a=approve]'); pg.select_option('[name=ap]', 'Ana'); pg.click('[data-do=approve]'); done('approval: review then approve')
        lesson('approval', 'unguided'); pg.click('.fr:has-text("brief.docx")'); pg.click('[data-a=approve]'); pg.select_option('[name=ap]', 'Ana'); pg.click('[data-do=approve]'); done('approval: brief.docx')
        lesson('views'); pg.select_option('.fs-view', 'Approved'); done('views: filter to Approved'); print('  rows in view:', pg.locator('.fr[data-id]').count())
        lesson('views', 'unguided'); pg.select_option('.fs-view', 'In review'); done('views: filter to In review'); print('  rows in view:', pg.locator('.fr[data-id]').count())
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
