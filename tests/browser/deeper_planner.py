import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3162', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3162'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/planner/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.pl')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def open_card(title): pg.locator('.pcard', has_text=title).first.click()
        pg.goto(B + '/planner/'); pg.wait_for_selector('#path li'); print('planner lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('checklists'); open_card('Launch campaign'); pg.fill('[data-newcheck]', 'Draft the email'); pg.click('button[data-addcheck]'); pg.wait_for_selector('[data-tick="0"]'); pg.fill('[data-newcheck]', 'Send to the list'); pg.click('button[data-addcheck]'); pg.wait_for_selector('[data-tick="1"]'); pg.check('[data-tick="0"]'); pg.click('[data-save]'); done('checklists: first item ticked')
        lesson('checklists', 'unguided'); open_card('Website update'); pg.check('[data-tick="0"]'); pg.check('[data-tick="1"]'); pg.select_option('[name=bk]', 'Done'); pg.click('[data-save]'); done('checklists: both ticked and moved to Done')
        lesson('labels-filter'); open_card('Send invoice'); pg.fill('input[name=lb]', 'client'); pg.click('[data-save]'); pg.click('.pfilt button:has-text("Show all")'); pg.wait_for_timeout(200); done('labels: client label')
        lesson('labels-filter', 'unguided'); pg.click('.pfilt button[data-f="overdue"]'); done('labels: overdue filter'); print('  cards showing:', pg.locator('.pcard').all_inner_texts())
        lesson('workload'); pg.click('.pfilt button:has-text("Ben")'); print('  Ben cards:', pg.locator('.pcard').all_inner_texts()); open_card('Review deck'); pg.select_option('[name=as]', 'Cy'); pg.click('[data-save]'); done('workload: Review deck to Cy')
        lesson('workload', 'unguided'); open_card('Plan trip'); pg.select_option('[name=as]', 'Cy'); pg.click('[data-save]'); done('workload: Plan trip to Cy')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
