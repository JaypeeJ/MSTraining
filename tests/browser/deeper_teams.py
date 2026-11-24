import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3133', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3133'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/teams/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.tm')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        pg.goto(B + '/teams/'); pg.wait_for_selector('#path li'); print('teams lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('reactions'); pg.click('.post:has-text("Release is on Monday") [data-react="👍"]'); done('reactions: thumbs up')
        lesson('reactions', 'unguided'); pg.click('.post:has-text("Who owns the budget") [data-react="❓"]'); pg.click('.post:has-text("Deck is ready") [data-react="✅"]'); done('reactions: question and tick')
        lesson('share-file'); pg.click('#stages a[href="#guided"]'); pg.click('.chn:has-text("Projects")'); pg.click('.tm-att'); pg.click('[data-tmf="budget.xlsx"]'); pg.click('.tmtabs [data-tmtab="Files"]'); print('  Files tab shows:', pg.inner_text('.tm-feed').replace('\n', ' | ')[:80]); done('share file (attach, then Files tab)')
        lesson('share-file', 'unguided'); pg.click('.tm-att'); pg.click('[data-tmf="agenda.docx"]'); pg.fill('.tm-in', 'Please read before Monday'); pg.press('.tm-in', 'Enter'); done('share file with a message')
        lesson('meeting'); pg.click('.chn:has-text("Projects")'); pg.click('.tm-meet'); pg.fill('[name=mt]', 'Sprint review'); pg.check('[name=mi][value=Ana]'); pg.check('[name=mi][value=Ben]'); pg.click('[data-tmmeet]'); done('meeting in Projects')
        lesson('meeting', 'unguided'); pg.click('.chn:has-text("General")'); pg.click('.tm-meet'); pg.fill('[name=mt]', 'Budget decision'); pg.check('[name=mi][value=Cy]'); pg.click('[data-tmmeet]'); done('meeting with one person')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
