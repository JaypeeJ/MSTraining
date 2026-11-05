import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3114', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3114'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':1000}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.goto(B+'/excel/'); pg.wait_for_selector('#path li'); print('excel lessons:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
    def lesson(id, stage='guided'): pg.goto(f'{B}/excel/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.xl-grid td')
    def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
    td = lambda r: pg.locator(f'td[data-ref={r}]')
    def enter(ref, text): td(ref).click(); pg.keyboard.type(text); pg.keyboard.press('Enter')
    def fill(a, bb): td(a).click(); td(bb).click(modifiers=['Shift']); pg.keyboard.press('Control+d')
    # nav
    lesson('nav'); pg.keyboard.press('Control+ArrowDown'); done('nav guided (Ctrl+Down)'); print('  grid scrolled to reveal A100:', pg.evaluate("document.querySelector('.xl-wrap').scrollTop") > 500, '| active cell:', pg.inner_text('.nm') if False else pg.input_value('.nm'))
    lesson('nav','unguided'); td('B2').click(); pg.keyboard.press('Control+Shift+ArrowDown'); done('nav unguided (Ctrl+Shift+Down)')
    # if
    lesson('if-logic'); enter('C2','=IF(B2>=50,"Pass","Fail")'); fill('C2','C5'); done('if-logic'); print('  shows:', [td(f'C{i}').inner_text() for i in range(2,6)])
    lesson('if-logic','unguided'); enter('C2','=IF(B2>1000,B2*0.1,0)'); fill('C2','C5'); done('if-logic unguided')
    # sumif
    lesson('sumif'); enter('F2','=SUMIF(A2:A9,"North",C2:C9)'); enter('F3','=COUNTIF(A2:A9,"North")'); done('sumif/countif'); print('  F2, F3 =', td('F2').inner_text(), td('F3').inner_text())
    # lookup
    lesson('lookup'); enter('C2','=VLOOKUP(A2,E2:F5,2)'); fill('C2','C6'); print('  warn:', pg.inner_text('#warn')[:50], '| C2 shows', td('C2').inner_text())
    lesson('lookup'); enter('C2','=VLOOKUP(A2,$E$2:$F$5,2,FALSE)'); fill('C2','C6'); done('lookup VLOOKUP')
    lesson('lookup','unguided'); enter('B2','=XLOOKUP(A2,$E$2:$E$4,$F$2:$F$4,"Not found")'); fill('B2','B5'); done('lookup XLOOKUP'); print('  shows:', [td(f'B{i}').inner_text() for i in range(2,6)])
    # sort + filter
    lesson('sort-filter'); td('C2').click(); pg.click('.xl-tabs [data-tab=Data]'); pg.click('[data-act=sortd]'); pg.click('[data-act=filter]'); pg.click('.fbtn[data-fc="0"]')
    for cb in pg.locator('.app-dlg input[type=checkbox]').all():
        if cb.get_attribute('value') != 'North': cb.uncheck()
    pg.screenshot(path='/tmp/filter-dlg.png'); pg.click('[data-do=flt]'); done('sort+filter'); print('  status:', pg.inner_text('.st')); pg.screenshot(path='/tmp/filter.png')
    pg.keyboard.press('Control+Shift+l'); print('  Ctrl+Shift+L cleared filter, rows visible:', pg.locator('.xl-grid tr:visible').count()-1)
    lesson('sort-filter','unguided'); td('C2').click(); pg.click('.xl-tabs [data-tab=Data]'); pg.click('[data-act=sorta]'); pg.keyboard.press('Control+Shift+l'); pg.click('.fbtn[data-fc="0"]')
    for cb in pg.locator('.app-dlg input[type=checkbox]').all():
        if cb.get_attribute('value') != 'Ana': cb.uncheck()
    pg.click('[data-do=flt]'); done('sort+filter unguided (Ctrl+Shift+L)')
    # conditional formatting
    lesson('cond-format'); td('B2').click(); td('B8').click(modifiers=['Shift']); pg.click('[data-act=cf]'); pg.fill('.app-dlg [name=val]','70'); pg.click('[data-do=cf]')
    print('  cf cells highlighted:', pg.locator('td.cf').count()); enter('B3','80'); done('conditional formatting'); print('  B3 now highlighted:', 'cf' in td('B3').get_attribute('class')); pg.screenshot(path='/tmp/cf.png')
    # chart
    lesson('chart'); td('A1').click(); pg.click('.xl-tabs [data-tab=Insert]'); pg.click('[data-act=col]'); pg.fill('.ch-title','Sales by Month'); done('chart column'); pg.screenshot(path='/tmp/chart.png')
    lesson('chart','unguided'); td('A1').click(); pg.click('.xl-tabs [data-tab=Insert]'); pg.click('[data-act=col]'); pg.fill('.ch-title','Weekly visitors'); print('  warn:', pg.inner_text('#warn')[:50]); pg.click('[data-act=line]'); done('chart line')
    # pivot
    lesson('pivot'); td('A1').click(); pg.click('.xl-tabs [data-tab=Insert]'); pg.click('[data-act=pivot]'); pg.select_option('[data-pk=rows]','Region'); pg.select_option('[data-pk=values]','Sales'); done('pivot sum'); print('  pivot rows:', pg.locator('.pv-t tr').count()-1); pg.screenshot(path='/tmp/pivot.png')
    lesson('pivot','unguided'); td('A1').click(); pg.click('.xl-tabs [data-tab=Insert]'); pg.click('[data-act=pivot]'); pg.select_option('[data-pk=rows]','Product'); pg.select_option('[data-pk=values]','Sales'); pg.select_option('[data-pk=agg]','count'); done('pivot count')
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('dashboard Excel progress:', pg.locator('.tool.open').first.inner_text().replace('\n',' | '))
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
