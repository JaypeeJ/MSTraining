import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3132', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3132'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/outlook/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.app')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        msg = lambda i: pg.click(f'.msg[data-id={i}]')
        pg.goto(B + '/outlook/'); pg.wait_for_selector('#path li'); print('outlook lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        # attachments
        lesson('attachments'); pg.click('[data-a=new]'); pg.fill('[name=to]', 'ben@contoso.com'); pg.fill('[name=subject]', 'Budget'); pg.fill('[name=body]', 'Please see the attached budget'); pg.select_option('[name=att]', 'budget.xlsx'); pg.click('[data-attach]'); print('  chip shown:', pg.inner_text('.att-chips')); pg.click('[data-send]'); done('attachments: one file')
        lesson('attachments'); pg.click('[data-a=new]'); pg.fill('[name=to]', 'ben@contoso.com'); pg.fill('[name=subject]', 'Budget'); pg.fill('[name=body]', 'Please see the attached budget'); pg.click('[data-send]')
        print('  forgot-the-file banner shown and dialog still open:', pg.locator('.att-warn').is_visible(), pg.locator('.app-dlg:not([hidden])').count() == 1); pg.click('[data-send]'); pg.wait_for_selector('#warn:not(:empty)'); print('  sent anyway ->', pg.inner_text('#warn')[:60])
        lesson('attachments', 'unguided'); pg.click('[data-a=new]'); pg.fill('[name=to]', 'ana@contoso.com'); pg.fill('[name=subject]', 'Meeting prep'); pg.fill('[name=body]', 'Files for tomorrow')
        pg.select_option('[name=att]', 'agenda.docx'); pg.click('[data-attach]'); pg.select_option('[name=att]', 'photo.jpg'); pg.click('[data-attach]'); pg.click('[data-send]'); done('attachments: two files')
        # triage
        lesson('triage'); msg('m1'); pg.keyboard.press('Delete'); msg('m4'); pg.click('[data-a=del]'); msg('m2'); pg.click('[data-a=arch]'); msg('m5'); pg.click('[data-a=arch]'); msg('m3'); pg.click('[data-a=flag]'); done('triage (Delete key and buttons)'); pg.screenshot(path='/tmp/ol_triage.png')
        lesson('triage', 'unguided')
        for i, a in [('m2', 'del'), ('m4', 'del'), ('m6', 'del'), ('m1', 'arch'), ('m5', 'arch')]: msg(i); pg.click(f'[data-a={a}]')
        msg('m3'); pg.click('[data-a=flag]'); done('triage: second inbox')
        # rules
        lesson('rules'); pg.click('[data-a=rules]'); pg.fill('[name=rt]', 'news@shop.com'); pg.select_option('[name=rd]', 'Newsletters'); pg.click('[data-do=rule]'); pg.click('[data-a=recv]'); done('rules: from the shop to Newsletters')
        pg.click('.fo:has-text("Newsletters")'); print('  Newsletters folder now holds:', pg.inner_text('.ol-list').replace('\n', ' | '))
        lesson('rules'); pg.click('[data-a=rules]'); pg.fill('[name=rt]', 'o'); pg.select_option('[name=rd]', 'Newsletters'); pg.click('[data-do=rule]'); pg.click('[data-a=recv]'); print('  over-broad rule ->', pg.inner_text('#warn')[:60])
        lesson('rules', 'unguided'); pg.click('[data-a=folder]'); pg.fill('[name=fn]', 'Invoices'); pg.click('[data-do=folder]'); pg.click('[data-a=rules]'); pg.select_option('[name=rf]', 'subject'); pg.fill('[name=rt]', 'invoice'); pg.select_option('[name=rd]', 'Invoices'); pg.click('[data-do=rule]'); pg.click('[data-a=recv]'); done('rules: new folder, subject rule')
        # calendar
        lesson('calendar'); pg.click('[data-a=vcal]'); pg.click('[data-a=meet]'); pg.fill('[name=mt]', 'Project sync'); pg.check('input[name=ma][value=ana]'); pg.check('input[name=ma][value=ben]')
        pg.select_option('[name=md]', '0'); pg.select_option('[name=ms]', '10'); print('  Monday 10:00 ->', pg.inner_text('.sa .verdict'))
        pg.select_option('[name=md]', '2'); pg.select_option('[name=ms]', '14'); print('  Wednesday 14:00 ->', pg.inner_text('.sa .verdict')); pg.screenshot(path='/tmp/ol_assistant.png'); pg.click('[data-do=meet]'); done('calendar: Project sync'); print('  green meeting block on the calendar:', pg.locator('.cal-t td.mtg').first.inner_text()); pg.screenshot(path='/tmp/ol_calendar.png')
        lesson('calendar', 'unguided'); pg.click('[data-a=vcal]'); pg.click('[data-a=meet]'); pg.fill('[name=mt]', 'Planning')
        for who in ['ana', 'ben', 'cy']: pg.check(f'input[name=ma][value={who}]')
        pg.select_option('[name=md]', '2'); pg.select_option('[name=ms]', '16'); pg.select_option('[name=ml]', '60'); print('  Wednesday 16:00 for an hour ->', pg.inner_text('.sa .verdict')); pg.click('[data-do=meet]'); done('calendar: Planning, three people')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
