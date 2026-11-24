import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3150', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3150'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/project/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.pj')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def res(id, who): pg.fill(f'input[data-id="{id}"][data-k="resource"]', who); pg.press(f'input[data-id="{id}"][data-k="resource"]', 'Tab')
        def nb(id, day): pg.fill(f'input[data-id="{id}"][data-k="notbefore"]', str(day)); pg.press(f'input[data-id="{id}"][data-k="notbefore"]', 'Tab')
        pg.goto(B + '/project/'); pg.wait_for_selector('#path li'); print('project lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('resources'); res(2, 'Ana'); res(3, 'Ana'); res(4, 'Ana'); print('  clash shown:', pg.inner_text('.clashes')[:70]); nb(4, 8); done('resources: move Test clear of Build'); print('  clash line:', pg.inner_text('.clashes'))
        lesson('resources', 'unguided'); res(1, 'Ben'); res(2, 'Cy'); res(3, 'Cy'); res(4, 'Ben'); done('resources: valid split')
        lesson('workload'); res(3, 'Cy'); done('workload: reassign Report to Cy')
        lesson('workload', 'unguided'); nb(3, 7); done('workload: move Demo')
        lesson('calendar'); nb(2, 5); done('calendar: delivery on day 5'); print('  install starts:', pg.locator('.pt tr[data-id="3"] td').nth(6).inner_text())
        lesson('calendar', 'unguided'); nb(2, 6); done('calendar: venue from day 6')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
