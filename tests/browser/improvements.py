# Tests for: landing page, shuffled quiz, smarter dashboard (continue / review / totals), scores on lists, timed speed run.
import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3120', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3120'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/'); print('1 landing page tools listed:', pg.locator('.tools19 li').count(), '| screenshots loaded:', pg.evaluate("[...document.images].filter(i=>i.complete&&i.naturalWidth>0).length"), 'of', pg.locator('img').count(), '| trademark note present:', 'not affiliated' in pg.inner_text('.legal'))
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'Test'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html'); pg.wait_for_selector('.nextcard')
        print('2 first visit:', pg.inner_text('.nextcard h3'), '| button goes to:', pg.get_attribute('.nextcard a', 'href'), '| summary:', pg.inner_text('#summary').replace('\n', ' '))
        # shuffled quiz
        firsts = set()
        for i in range(10): pg.goto(B + '/excel/lesson.html?id=enter-data#why'); pg.reload(); pg.wait_for_selector('.quiz label'); firsts.add(pg.locator('.quiz label').first.inner_text().strip())
        print('3 first quiz option varies between loads:', len(firsts) > 1, f'({len(firsts)} different)')
        pg.click('.quiz label:has-text("most likely reason") >> nth=0') if False else None
        pg.locator('.quiz label', has_text='treating it as text').locator('input').check(); pg.click('.quiz button.btn'); pg.wait_for_selector('.fb.good'); print('   correct answer accepted wherever it is shown')
        pg.locator('.quiz label').nth(0).locator('input').check()
        # guided with extra steps -> weak score
        pg.goto(B + '/excel/lesson.html?id=enter-data#guided'); pg.reload(); pg.wait_for_selector('.xl-grid td')
        for i in range(3): pg.click(f'td[data-ref=D{i+3}]'); pg.keyboard.type('x'); pg.keyboard.press('Enter')
        pg.click('td[data-ref=A1]'); pg.keyboard.type('Apples'); pg.keyboard.press('Tab'); pg.keyboard.type('12'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done'); print('4 guided with 3 extra steps:', pg.inner_text('.done h3'), '|', pg.inner_text('.done .muted'))
        pg.goto(B + '/dashboard.html'); pg.wait_for_selector('.review a'); print('5 dashboard review list:', pg.inner_text('.review a').replace('\n', ' '), '| link:', pg.get_attribute('.review a', 'href')); print('  continue card:', pg.inner_text('.nextcard h3'), '|', pg.inner_text('.nextcard p'))
        # unguided perfect, then speed run
        pg.goto(B + '/excel/lesson.html?id=enter-data#unguided'); pg.reload(); pg.wait_for_selector('.xl-grid td'); pg.click('td[data-ref=A2]'); pg.keyboard.type('Rent'); pg.keyboard.press('Tab'); pg.keyboard.type('950'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done'); print('6 on your own:', pg.inner_text('.done h3'), '| speed-run button offered:', pg.locator('.done a:has-text("speed run")').count() == 1)
        pg.click('.done a:has-text("speed run")'); pg.wait_for_selector('#cover'); print('7 speed run waits for you to press Start (cover shown):', pg.locator('#cover').is_visible(), '|', pg.inner_text('#clock'))
        pg.click('#go'); pg.wait_for_selector('#cover', state='detached'); time.sleep(1.3); print('   clock running:', pg.inner_text('#clock'))
        pg.click('td[data-ref=A2]'); pg.keyboard.type('Rent'); pg.keyboard.press('Tab'); pg.keyboard.type('950'); pg.keyboard.press('Enter'); pg.wait_for_selector('.done'); print('   result:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p:nth-of-type(1)'), '| scoring note:', pg.inner_text('.done .muted')[:60])
        print('   speed run tab ticked:', pg.locator('#stages a[href="#challenge"] .tick').count() == 1)
        pg.goto(B + '/dashboard.html'); pg.wait_for_selector('.nextcard'); print('8 summary:', pg.inner_text('#summary').replace('\n', ' '), '(speed runs do not count toward the 210 steps)'); print('  continue now:', pg.inner_text('.nextcard h3'))
        pg.goto(B + '/excel/'); pg.wait_for_selector('.scores'); print('9 lesson list shows scores:', pg.locator('.scores').first.inner_text())
        pg.goto(B + '/excel/lesson.html?id=enter-data#challenge'); pg.reload(); pg.wait_for_selector('#cover'); pg.click('#go'); pg.click('#reset'); print('10 restart the clock works without an error')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
