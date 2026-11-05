import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3118', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3118'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':1000}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.wait_for_selector('.tool.open'); print('dashboard tools open:', pg.locator('.tool.open').count(), '| soon:', pg.locator('.tool.soon').count())
    for t in ['forms','powerautomate','planner','loop']: pg.goto(f'{B}/{t}/'); pg.wait_for_selector('#path li'); print(t,'list:', pg.locator('#path li').count())
    def lesson(tool, id, stage='guided'): pg.goto(f'{B}/{tool}/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.app')
    def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
    # ---- Forms
    lesson('forms','build-form'); pg.fill('.sb-name','Event feedback'); pg.click('[data-add=choice]'); pg.fill('input[data-k=text]','Which session did you attend?'); pg.fill('textarea[data-k=options]','Morning\nAfternoon'); pg.check('input[data-k=required]'); done('forms build'); pg.screenshot(path='/tmp/forms.png')
    lesson('forms','question-types'); pg.click('[data-add=rating]'); pg.fill('input[data-id="1"][data-k=text]','How satisfied are you?'); pg.click('[data-add=text]'); pg.fill('input[data-id="2"][data-k=text]','Any other comments?'); pg.check('input[data-id="2"][data-k=long]'); done('forms question types')
    lesson('forms','question-types'); pg.click('[data-add=text]'); pg.fill('input[data-id="1"][data-k=text]','How satisfied are you?'); print('  warn:', pg.inner_text('#warn')[:45])
    lesson('forms','settings'); pg.check('input[data-s=onePerPerson]'); pg.fill('input[data-s=closeDate]','2026-12-31'); done('forms settings')
    lesson('forms','settings','unguided'); pg.uncheck('input[data-s=orgOnly]'); pg.check('input[data-s=onePerPerson]'); pg.fill('input[data-s=closeDate]','2027-01-31'); done('forms settings public')
    # ---- Power Automate
    lesson('powerautomate','trigger-action'); pg.click('[data-add=trigger]'); pg.select_option('select[data-k=event]','When a new response is submitted'); pg.click('[data-add=email]'); pg.fill('input[data-k=to]','manager@contoso.com'); pg.fill('input[data-k=subject]','New response'); done('flow trigger+action')
    lesson('powerautomate','condition'); pg.click('[data-add=condition]'); pg.select_option('select[data-k=op]','>'); pg.fill('input[data-k=value]','1000'); pg.select_option('select[data-k=yes]','Start approval'); pg.select_option('select[data-k=no]','Send an email'); done('flow condition'); pg.screenshot(path='/tmp/flow.png')
    lesson('powerautomate','test-and-fix'); pg.click('[data-test]'); print('  error shown:', pg.inner_text('.sx .bad')); pg.fill('input[data-k=to]','a@b.com'); pg.click('[data-test]'); done('flow test and fix')
    lesson('powerautomate','test-and-fix','unguided'); pg.fill('[data-in=Amount]','1500'); pg.click('[data-test]'); print('  error:', pg.inner_text('.sx .bad')); pg.fill('input[data-k=to]','a@b.com'); pg.click('[data-test]'); done('flow test yes-path'); print('  result:', pg.inner_text('.sx .ok'))
    # ---- Planner
    lesson('planner','add-assign'); pg.fill('input[data-add="To do"]','Write brief'); pg.press('input[data-add="To do"]','Enter'); pg.click('.pcard'); pg.select_option('[name=as]','Ana'); pg.click('[data-save]'); done('planner add+assign')
    lesson('planner','progress'); pg.click('.pcard:has-text("Draft email")'); pg.select_option('[name=pr]','Completed'); pg.select_option('[name=bk]','Done'); pg.click('[data-save]'); done('planner progress'); pg.screenshot(path='/tmp/planner.png')
    lesson('planner','progress','unguided'); pg.drag_and_drop('.pcard:has-text("Review deck")','.pcol[data-b="Doing"]'); pg.click('.pcard:has-text("Review deck")'); pg.select_option('[name=pr]','In progress'); pg.click('[data-save]'); done('planner drag + status')
    lesson('planner','priority-due'); pg.click('.pcard:has-text("Launch page")'); pg.select_option('[name=pi]','Urgent'); pg.fill('[name=du]','2026-11-15'); pg.click('[data-save]'); done('planner priority + due')
    # ---- Loop
    lesson('loop','component'); pg.click('[data-a=add]'); pg.fill('[data-title="1"]','Launch tasks'); pg.fill('[data-ctx=page] .la','Draft email'); pg.press('[data-ctx=page] .la','Enter'); pg.fill('[data-ctx=page] .la','Review deck'); pg.press('[data-ctx=page] .la','Enter'); done('loop component')
    lesson('loop','live-sync'); pg.click('[data-share="1"]'); print('  chat panel shows list:', pg.locator('[data-ctx=chat] .lc').count()); pg.check('[data-ctx=chat] input[data-chk="1.1"]'); done('loop live sync'); print('  page also ticked:', pg.locator('[data-ctx=page] input[data-chk="1.1"]').is_checked()); pg.screenshot(path='/tmp/loop.png')
    lesson('loop','live-sync'); pg.click('[data-share="1"]'); pg.check('[data-ctx=page] input[data-chk="1.1"]'); print('  ticking on the page instead -> done shown:', pg.locator('.done').count()>0)
    lesson('loop','assign'); pg.select_option('[data-ctx=page] select[data-who="1.2"]','Ben'); pg.check('[data-ctx=page] input[data-chk="1.1"]'); done('loop assign')
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1)
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
