import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3166', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3166'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/powerbi/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.bi')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/powerbi/'); pg.wait_for_selector('#path li'); print('power bi lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('page-filter'); pg.select_option('[data-pf=field]', 'Region'); pg.select_option('[data-pf=value]', 'North'); done('page filter: North'); print('  bars:', pg.locator('.bb span').all_inner_texts())
        lesson('page-filter', 'unguided'); pg.select_option('[data-pf=field]', 'Product'); pg.select_option('[data-pf=value]', 'Pens'); done('page filter: Pens')
        lesson('table-totals'); pg.click('[data-add=table]'); pg.select_option('select[data-cfg=field]', 'Region'); pg.select_option('select[data-cfg=value]', 'Amount'); done('table: amount by region'); print('  table rows:', pg.locator('.bi-t tr').count())
        lesson('table-totals', 'unguided'); pg.click('[data-add=table]'); pg.select_option('select[data-cfg=field]', 'Product'); pg.select_option('select[data-cfg=value]', 'Units'); done('table: units by product')
        lesson('status-colour'); pg.click('[data-add=card]'); pg.select_option('select[data-cfg=value]', 'Amount'); pg.select_option('select[data-cfg=agg]', 'sum'); pg.click('.bv'); pg.fill('[data-st=key]', 'north'); pg.fill('[data-st=target]', '500'); pg.click('[data-st=save]'); pg.wait_for_selector('.stv'); print('  status on page:', pg.inner_text('.stv')); done('status: north on track')
        lesson('status-colour', 'unguided'); pg.fill('[data-st=key]', 'south'); pg.fill('[data-st=value]', '400'); pg.fill('[data-st=target]', '200'); pg.click('[data-st=save]'); pg.locator('.stv').nth(0).wait_for(timeout=5000); pg.fill('[data-st=key]', 'west'); pg.fill('[data-st=value]', '70'); pg.fill('[data-st=target]', '200'); pg.click('[data-st=save]'); pg.locator('.stv').nth(1).wait_for(timeout=5000); pg.fill('[data-st=key]', 'blank'); pg.fill('[data-st=value]', ''); pg.press('[data-st=value]', 'Control+a'); pg.press('[data-st=value]', 'Delete'); pg.fill('[data-st=target]', '200'); pg.click('[data-st=save]'); pg.wait_for_timeout(400); print('  statuses:', pg.locator('.stv').all_inner_texts(), '| live:', pg.inner_text('#live')); print('  done shown before wait:', pg.locator('.done').count()); done('status: south, west and blank recorded')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
