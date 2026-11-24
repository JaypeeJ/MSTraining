# Appearance and learning aids: themes, dashboard layout, lesson aids, contrast, phone width, skip link.
import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3140', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3140'
CONTRAST = """([sel]) => { const el = document.querySelector(sel); if (!el) return null;
  const parse = c => c.match(/[\\d.]+/g).map(Number), lum = ([r,g,b]) => { const f = v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4) }; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b) };
  let bg = null, n = el; while (n) { const c = getComputedStyle(n).backgroundColor, p = parse(c); if (p.length < 4 || p[3] > 0.99) { bg = p.slice(0,3); break; } n = n.parentElement; } if (!bg) bg = [255,255,255];
  const fg = parse(getComputedStyle(el).color).slice(0,3), a = lum(fg), b = lum(bg); return Math.round((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)*100)/100; }"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []
        def new(scheme='light', w=1280):
            ctx = b.new_context(color_scheme=scheme, viewport={'width': w, 'height': 900}); pg = ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None); return pg
        theme = lambda pg: pg.evaluate("document.documentElement.dataset.theme")
        pg = new('dark'); pg.goto(B + '/'); print('1 device prefers dark ->', theme(pg)); pg.click('.theme-toggle'); print('  after toggle ->', theme(pg), '| button says:', pg.inner_text('.theme-toggle')); pg.reload(); print('  remembered after reload ->', theme(pg))
        pg2 = new('light'); pg2.goto(B + '/'); print('  device prefers light ->', theme(pg2), '| toggle label:', pg2.get_attribute('.theme-toggle', 'aria-label'))
        pg2.keyboard.press('Tab'); print('2 first Tab lands on:', pg2.evaluate("document.activeElement.textContent")); pg2.keyboard.press('Enter'); print('  skip link jumps to content:', pg2.evaluate("location.hash"))
        pg = new('light'); pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'Test'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('.cat')
        print('3 dashboard categories:', pg.locator('.cath span').all_inner_texts(), '| tool cards:', pg.locator('.tool.open').count(), '| ring shows:', pg.inner_text('.ring'))
        pg.goto(B + '/excel/lesson.html?id=absolute#why'); pg.wait_for_selector('.goal')
        print('4 goal:', pg.inner_text('.goal p')); print('  key idea:', pg.inner_text('.keyidea p')); print('  mistakes shown:', pg.locator('.mistakes li').count(), '| chips:', pg.locator('.mchip').all_inner_texts()); pg.screenshot(path='/tmp/why_light.png')
        pg.goto(B + '/excel/lesson.html?id=enter-data#unguided'); pg.reload(); pg.wait_for_selector('.xl-grid td'); pg.click('td[data-ref=A2]'); pg.keyboard.type('Rent'); pg.keyboard.press('Tab'); pg.keyboard.type('950'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done')
        print('  recap after practice:', pg.inner_text('.recap')); pg.screenshot(path='/tmp/done_light.png')
        pg.goto(B + '/excel/lesson.html?id=if-logic#why'); pg.wait_for_selector('.mistakes'); print('  a mistake containing > is shown as text:', pg.locator('.mistakes li').first.inner_text())
        pg.goto(B + '/dashboard.html'); pg.wait_for_selector('.tool.open'); print('  excel card now:', pg.locator('.tool.open', has_text='Excel').inner_text().replace('\n', ' ')); pg.screenshot(path='/tmp/dash_light.png', full_page=True)
        low = []
        for scheme in ['light', 'dark']:
            q = new(scheme); q.goto(B + '/login.html'); q.fill('input[name=email]', 't@x.com'); q.fill('input[name=password]', 'password1'); q.click('button.btn'); q.wait_for_url('**/dashboard.html'); q.wait_for_selector('.cat')
            pages = {'dashboard': ('/dashboard.html', ['body', '.muted', '.btn', '.nextcard h3', '.nextcard p', '.cath small', '.tool p', '.tool h3', '.sum span', '.theme-toggle', 'a.brand']),
                     'lesson': ('/excel/lesson.html?id=absolute#why', ['.read', '.goal p', '.keyidea p', '.mistakes li', '.mchip', '.stages a.on', '.stages a:not(.on)', '.quiz label', '.btn', '.crumb']),
                     'landing': ('/', ['.lead', '.trust li', '.tools19 span', '.steps4 li', '.legal p', '.btn.ghost', '.hero h1'])}
            for name, (path, sels) in pages.items():
                q.goto(B + path); q.wait_for_timeout(400)
                for s in sels:
                    r = q.evaluate(CONTRAST, [s])
                    if r is not None and r < 4.5: low.append(f'{scheme} {name} {s} = {r}')
            if scheme == 'dark': q.goto(B + '/dashboard.html'); q.wait_for_selector('.cat'); q.screenshot(path='/tmp/dash_dark.png', full_page=True); q.goto(B + '/excel/lesson.html?id=absolute#why'); q.wait_for_selector('.goal'); q.screenshot(path='/tmp/why_dark.png')
        print('5 text pairs below 4.5:1 contrast:', low or 'none')
        m = new('light', 390); m.goto(B + '/login.html'); m.fill('input[name=email]', 't@x.com'); m.fill('input[name=password]', 'password1'); m.click('button.btn'); m.wait_for_url('**/dashboard.html'); m.wait_for_selector('.cat'); wide = []
        for path in ['/', '/login.html', '/register.html', '/forgot.html', '/privacy.html', '/dashboard.html', '/account.html', '/excel/', '/word/', '/excel/lesson.html?id=lookup#why', '/outlook/lesson.html?id=rules#why']:
            m.goto(B + path); m.wait_for_timeout(350); sw = m.evaluate("document.documentElement.scrollWidth")
            if sw > 391: wide.append(f'{path} ({sw}px)')
        print('6 pages that scroll sideways at 390px:', wide or 'none'); m.goto(B + '/dashboard.html'); m.wait_for_selector('.cat'); m.screenshot(path='/tmp/dash_phone.png', full_page=True)
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
