import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3152', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3152'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/visio/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.cv')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        def shape(text): pg.locator('.cv g[data-o]', has_text=text).first.click(force=True)
        def add_data(k, v): pg.fill('.sdf [name=k]', k); pg.fill('.sdf [name=v]', v); pg.click('.sdf button')
        pg.goto(B + '/visio/'); pg.wait_for_selector('#path li'); print('visio lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('lanes'); shape('Receive order'); add_data('owner', 'Warehouse'); shape('Pack order'); add_data('owner', 'Warehouse'); shape('Send invoice'); add_data('owner', 'Finance'); done('lanes: three owners'); print('  panel shows:', pg.inner_text('.cv-data .sdr').strip())
        lesson('lanes', 'unguided'); shape('Approve refund'); add_data('owner', 'Manager'); shape('Issue refund'); add_data('owner', 'Finance'); done('lanes: refund owners')
        lesson('orphans'); print('  status before:', pg.inner_text('.rd')); shape('Notify customer'); pg.keyboard.press('Escape'); pg.click('[data-tool=connect]'); shape('Ship order'); shape('Notify customer'); done('orphans: connect Notify customer'); print('  status after:', pg.inner_text('.rd'))
        lesson('orphans', 'unguided'); pg.click('[data-tool=connect]'); shape('Close ticket'); shape('Archive file'); done('orphans: archive connected')
        lesson('shape-data'); shape('Review'); add_data('time', '2 days'); done('shape data: time'); print('  panel:', pg.inner_text('.cv-data').replace('\n', ' | ')[:80])
        lesson('shape-data', 'unguided'); shape('Print'); add_data('cost', '£40'); add_data('system', 'Printer 2'); done('shape data: cost and system')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
