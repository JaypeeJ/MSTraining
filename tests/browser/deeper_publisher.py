import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3153', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3153'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/publisher/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.cv')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def shape(text): pg.locator('.cv g[data-o]', has_text=text).first.click(force=True)
        def move(n): pg.click(f'.cv-move [data-movepage="{n}"]')
        pg.goto(B + '/publisher/'); pg.wait_for_selector('#path li'); print('publisher lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('pages'); pg.click('[data-addpage]'); shape('Prices'); move(2); done('pages: prices to page 2'); print('  page 2 shows:', pg.locator('.cv g[data-o]').all_inner_texts())
        lesson('pages', 'unguided'); pg.click('[data-addpage]'); pg.click('[data-p="2"]'); shape('Contact us'); move(3); done('pages: contact to page 3')
        lesson('print-check'); print('  status:', pg.inner_text('.rd')[:70]); shape('Summer headline'); pg.dblclick('.cv g[data-o]:has-text("Summer headline")'); pg.keyboard.press('Control+a'); pg.keyboard.type('Summer sale'); pg.keyboard.press('Enter'); done('print: shorten headline'); print('  status after:', pg.inner_text('.rd'))
        lesson('print-check', 'unguided'); print('  status:', pg.inner_text('.rd')[:70])
        for box, short in [('spring collection', 'New spring range'), ('Free parking', 'Free parking')]:
            shape(box); pg.click('[data-edittext]'); pg.keyboard.press('Control+a'); pg.keyboard.type(short); pg.keyboard.press('Enter')
        done('print: check unguided, both boxes fixed'); print('  status after both fixes:', pg.inner_text('.rd'))
        lesson('page-numbers'); pg.click('[data-master]'); pg.click('[data-k=text]'); pg.locator('.cv').click(position={'x': 300, 'y': 200}); pg.keyboard.type('Page'); pg.keyboard.press('Enter'); pg.click('[data-master]'); done('page numbers: label on master')
        lesson('page-numbers', 'unguided'); pg.click('[data-master]'); pg.click('[data-k=text]'); pg.locator('.cv').click(position={'x': 300, 'y': 200}); pg.keyboard.type('Confidential'); pg.keyboard.press('Enter'); pg.click('[data-master]'); done('page numbers: confidential on master')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
