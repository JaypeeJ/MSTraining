import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3170', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3170'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/powerapps/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.pa')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def set_formula(text):
            pg.fill('[aria-label="Formula"]', text); pg.press('[aria-label="Formula"]', 'Enter')
        def tap_button(which=None):
            pg.click('[data-play]'); (pg.locator('.pb').nth(which) if which is not None else pg.locator('.pb').last).click(); pg.click('[data-play]')
        def select_prop(name):
            pg.select_option('select[aria-label="Property"]', name)
        pg.goto(B + '/powerapps/'); pg.wait_for_selector('#path li'); print('power apps lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('gallery'); pg.click('[data-ins="Gallery"]'); pg.wait_for_selector('.pa-gal', state='attached'); select_prop('Items'); set_formula('Filter(Tasks, owner, "Ana")'); pg.wait_for_selector('.pa-gal div:has-text("Write brief")'); print('  gallery rows:', pg.locator('.pa-gal div').all_inner_texts()); done('gallery: Ana tasks')
        lesson('gallery', 'unguided'); pg.click('[data-ins="Gallery"]'); select_prop('Items'); set_formula('Filter(Tasks, done, "yes")'); pg.wait_for_selector('.pa-gal div:has-text("Write brief")'); done('gallery: finished tasks')
        lesson('collect'); pg.click('[data-ins="Button"]'); select_prop('OnSelect'); set_formula('Collect(Picked, 2)'); tap_button(); done('collect: picked task')
        lesson('collect', 'unguided'); pg.click('[data-ins="Button"]'); select_prop('OnSelect'); set_formula('Collect(Picked, 1)'); tap_button(); pg.click('[data-ins="Button"]'); pg.locator('.pc').last.click(); select_prop('OnSelect');         lesson('patch'); pg.click('[data-ins="Button"]'); select_prop('OnSelect'); set_formula('Patch(Tasks, 1, "yes")'); tap_button(); done('patch: write brief done')
        lesson('patch', 'unguided'); pg.click('[data-ins="Button"]'); select_prop('OnSelect'); set_formula('Patch(Tasks, 2, "yes")'); tap_button(); done('patch: book room done')
        print('real errors:', errs or 'none')
        b.close()
finally:
    srv.terminate()
