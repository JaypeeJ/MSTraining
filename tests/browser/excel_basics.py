import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3111', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:3111/register.html')
    pg.fill('input[name=name]','Test'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button')
    pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('.tool.open'); print('dashboard ok:', pg.inner_text('.tool.open h3'))
    pg.goto('http://localhost:3111/excel/lesson.html?id=relative#guided'); pg.wait_for_selector('.xl-grid td')
    g = lambda ref: pg.locator(f'td[data-ref={ref}]')
    g('C2').click(); pg.keyboard.type('=A2*B2'); pg.keyboard.press('Enter')
    g('C2').click(); g('C4').click(modifiers=['Shift']); pg.keyboard.press('Control+d')
    pg.wait_for_selector('.done'); print('guided done:', pg.inner_text('.done h3'), '| C4 shows', g('C4').inner_text())
    pg.goto('http://localhost:3111/excel/lesson.html?id=absolute#guided'); pg.wait_for_selector('.xl-grid td')
    g('C4').click(); pg.keyboard.type('=B4*B1'); pg.keyboard.press('F4'); pg.keyboard.press('Enter')
    print('F4 result:', g('C4').inner_text(), '| bar:', (g('C4').click(), pg.input_value('.fm'))[1])
    pg.goto('http://localhost:3111/excel/lesson.html?id=sum#guided'); pg.wait_for_selector('.xl-grid td')
    g('B5').click(); pg.keyboard.press('Alt+='); print('autosum editing:', pg.locator('td input').input_value()); pg.keyboard.press('Enter')
    pg.wait_for_selector('.done'); print('sum done:', pg.inner_text('.done h3'))
    pg.goto('http://localhost:3111/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1)
    pg.screenshot(path='/tmp/lesson.png'); pg.goto('http://localhost:3111/excel/lesson.html?id=format#guided'); pg.wait_for_selector('.xl-grid td'); pg.screenshot(path='/tmp/format.png')
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
