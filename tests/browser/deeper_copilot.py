import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3175', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3175'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/copilot/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.cp')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def attach(f): pg.click('[data-add]'); pg.click(f'[data-file="{f}"]')
        def ask(text): pg.fill('[aria-label="Prompt"]', text); pg.click('[data-send]')
        pg.goto(B + '/copilot/'); pg.wait_for_selector('#path li'); print('copilot lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('check-sources'); attach('Q3-report.docx'); ask('Summarise this file for the team'); done('check sources: Q3 summary')
        lesson('check-sources', 'unguided'); attach('Budget.xlsx'); ask('Summarise this file for the team'); done('check sources: budget summary')
        lesson('format'); attach('Meeting-notes.docx'); ask('List the action items as a numbered list'); done('format: numbered action items')
        lesson('format', 'unguided'); attach('Q3-report.docx'); ask('Summarise Q3 in three short bullet points'); done('format: three bullets')
        lesson('sensitive'); ask('Write a refund letter for card [card number]'); done('sensitive: placeholder used')
        lesson('sensitive', 'unguided'); ask('Write a short welcome note for the employee [employee ID]'); done('sensitive: placeholders only')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
