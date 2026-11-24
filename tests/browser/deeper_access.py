import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3144', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3144'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/access/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.ac')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/access/'); pg.wait_for_selector('#path li'); print('access lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('join'); pg.click('[data-a=join]'); pg.select_option('[name=jp]', 'Customers'); pg.fill('[name=jpf]', 'CustomerID'); pg.select_option('[name=jc]', 'Orders'); pg.fill('[name=jcf]', 'CustomerID'); pg.fill('[name=jf]', 'Customers.Name,Orders.Total'); pg.fill('[name=jcrit]', 'Customers.Name'); pg.fill('[name=jv]', 'Ana'); pg.click('[data-do=join]'); done('join: orders from Ana'); print('  result rows:', pg.locator('.ds tr').count() - 1)
        lesson('join', 'unguided'); pg.click('[data-a=join]'); pg.select_option('[name=jp]', 'Customers'); pg.fill('[name=jpf]', 'CustomerID'); pg.select_option('[name=jc]', 'Orders'); pg.fill('[name=jcf]', 'CustomerID'); pg.fill('[name=jf]', 'Customers.Name,Orders.Total'); pg.fill('[name=jcrit]', 'Orders.Total'); pg.fill('[name=jv]', '>100'); pg.click('[data-do=join]'); done('join: totals over 100')
        lesson('validation'); pg.click('[data-a=rule]'); pg.select_option('[name=rt]', 'Orders'); pg.fill('[name=rf]', 'Total'); pg.select_option('[name=rr]', 'positive'); pg.click('[data-do=rule]'); pg.click('[data-a=form]'); pg.select_option('[name=ft]', 'Orders'); pg.wait_for_selector('[data-fld=Total]'); pg.fill('[data-fld=Total]', '-5'); pg.click('[data-do=form]'); print('  refused ->', pg.inner_text('.ac-err')[:50]); pg.fill('[data-fld=Total]', '40'); pg.click('[data-do=form]'); done('validation: positive rule then valid record')
        lesson('validation', 'unguided'); pg.click('[data-a=rule]'); pg.select_option('[name=rt]', 'Customers'); pg.fill('[name=rf]', 'Email'); pg.select_option('[name=rr]', 'required'); pg.click('[data-do=rule]'); pg.click('[data-a=form]'); pg.select_option('[name=ft]', 'Customers'); pg.wait_for_selector('[data-fld=Email]'); pg.fill('[data-fld=Email]', ''); pg.click('[data-do=form]'); print('  refused ->', pg.inner_text('.ac-err')[:50]); pg.fill('[data-fld=Email]', 'ana@x.com'); pg.click('[data-do=form]'); done('validation: required email')
        lesson('form'); pg.click('[data-a=form]'); pg.select_option('[name=ft]', 'Customers'); pg.wait_for_selector('[data-fld=Name]'); pg.fill('[data-fld=Name]', 'Dee'); pg.fill('[data-fld=Email]', 'dee@x.com'); pg.click('[data-do=form]'); done('form: add Dee')
        lesson('form', 'unguided'); pg.click('[data-a=form]'); pg.select_option('[name=ft]', 'Customers'); pg.wait_for_selector('[data-fld=Name]'); pg.fill('[data-fld=Name]', 'Eve'); pg.fill('[data-fld=Email]', 'eve@x.com'); pg.click('[data-do=form]'); pg.click('[data-a=form]'); pg.select_option('[name=ft]', 'Customers'); pg.wait_for_selector('[data-fld=Name]'); pg.fill('[data-fld=Name]', 'Fay'); pg.fill('[data-fld=Email]', 'fay@x.com'); pg.click('[data-do=form]'); done('form: Eve and Fay')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
