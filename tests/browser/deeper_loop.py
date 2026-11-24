import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3165', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3165'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/loop/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.lp')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/loop/'); pg.wait_for_selector('#path li'); print('loop lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('due-dates'); pg.fill('input[data-due="1.2"]', '2026-12-01'); pg.press('input[data-due="1.2"]', 'Tab'); done('due dates: send invites')
        lesson('due-dates', 'unguided'); pg.fill('input[data-due="1.1"]', '2026-11-28'); pg.press('input[data-due="1.1"]', 'Tab'); pg.fill('input[data-due="1.3"]', '2026-12-05'); pg.press('input[data-due="1.3"]', 'Tab'); done('due dates: venue and food')
        lesson('progress'); pg.check('input[data-chk="1.1"]'); pg.check('input[data-chk="1.2"]'); done('progress: two of three'); print('  progress shown:', pg.inner_text('.lprog'))
        lesson('progress', 'unguided'); pg.click('button[data-rm="1.1"]'); pg.check('input[data-chk="1.2"]'); pg.check('input[data-chk="1.3"]'); pg.check('input[data-chk="1.4"]'); done('progress: draft email removed, rest ticked')
        lesson('tidy'); pg.click('button[data-rm="1.2"]'); done('tidy: remove old venue quote')
        lesson('tidy', 'unguided'); pg.click('button[data-rm="1.1"]'); pg.click('button[data-rm="1.2"]'); done('tidy: finished items removed'); print('  items left:', pg.locator('.li').all_inner_texts())
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
