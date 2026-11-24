import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3159', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3159'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/powerautomate/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.sb')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/powerautomate/'); pg.wait_for_selector('#path li'); print('power automate lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('loops'); pg.click('[data-add=loop]'); pg.fill('textarea[data-k=list]', 'ana@x.com\nben@x.com\ncy@x.com'); pg.press('textarea[data-k=list]', 'Tab'); pg.click('[data-add=email]'); pg.fill('input[data-k=to]', 'ana@x.com'); pg.fill('input[data-k=subject]', 'Reminder'); pg.press('input[data-k=subject]', 'Tab'); time.sleep(0.5); print('  cards on page: ', pg.evaluate("[...document.querySelectorAll('.sc .sch b')].map(b=>b.textContent)")); done('loops: reminder for each address')
        lesson('loops', 'unguided'); pg.click('[data-add=loop]'); pg.fill('textarea[data-k=list]', '101\n102\n103\n104'); pg.press('textarea[data-k=list]', 'Tab'); pg.click('[data-add=planner]'); pg.fill('input[data-k=plan]', 'Ops'); pg.fill('input[data-k=title]', 'Order'); pg.press('input[data-k=title]', 'Tab'); done('loops: task for each order')
        lesson('error-handling'); pg.click('[data-onfail="2"]'); pg.fill('input[data-errto="2"]', 'support@x.com'); pg.press('input[data-errto="2"]', 'Tab'); done('error handling: notify support')
        lesson('error-handling', 'unguided'); pg.click('[data-onfail="2"]'); pg.fill('input[data-errto="2"]', 'manager@x.com'); pg.press('input[data-errto="2"]', 'Tab'); done('error handling: notify manager')
        lesson('approvals'); pg.click('[data-add=approval]'); pg.fill('input[data-k=approver]', 'Finance lead'); pg.fill('input[data-k=details]', 'Office chairs, £480'); pg.press('input[data-k=details]', 'Tab'); pg.locator('.sc', has_text='Start approval').locator('[data-up]').click(); done('approvals: finance approval before the purchase')
        lesson('approvals', 'unguided'); pg.click('[data-add=approval]'); pg.fill('input[data-k=approver]', 'Manager'); pg.fill('input[data-k=details]', 'Laptop stand, £60'); pg.press('input[data-k=details]', 'Tab'); pg.locator('.sc', has_text='Start approval').locator('[data-up]').click(); done('approvals: manager approval before the purchase')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
