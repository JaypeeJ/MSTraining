import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3158', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3158'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/forms/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.sb')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/forms/'); pg.wait_for_selector('#path li'); print('forms lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('branching'); pg.select_option('select[data-branch="2"]', '1|Yes'); done('branching: Excel follow-up')
        lesson('branching', 'unguided'); pg.select_option('select[data-branch="2"]', '1|Yes'); done('branching: project follow-up')
        lesson('quiz'); pg.select_option('select[data-quiz="1"]', 'Outlook'); pg.fill('input[data-qpts="1"]', '2'); pg.press('input[data-qpts="1"]', 'Tab'); done('quiz: Outlook for 2 points')
        lesson('quiz', 'unguided'); pg.select_option('select[data-quiz="1"]', '.xlsx'); pg.fill('input[data-qpts="1"]', '3'); pg.press('input[data-qpts="1"]', 'Tab'); pg.select_option('select[data-quiz="2"]', 'Portable Document Format'); pg.fill('input[data-qpts="2"]', '1'); pg.press('input[data-qpts="2"]', 'Tab'); done('quiz: two questions')
        lesson('results'); print('  tally shown:', pg.inner_text('.results').replace('\n', ' | ')[:80]); pg.fill('[data-summary]', 'Most use Excel'); pg.click('[data-savesum]'); done('results: most use Excel')
        lesson('results', 'unguided'); pg.fill('[data-summary]', 'No clear majority yet'); pg.click('[data-savesum]'); done('results: no clear majority')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
