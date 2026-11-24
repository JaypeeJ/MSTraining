import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3130', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3130'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/word/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.doc')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        sel = lambda t: pg.evaluate("t=>{const d=document.querySelector('.doc');const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const i=n.nodeValue.indexOf(t);if(i>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+t.length);const s=getSelection();s.removeAllRanges();s.addRange(r);return true}}return false}", t)
        tab = lambda t: pg.click(f'.wd-tabs [data-tab={t}]')
        pg.goto(B + '/word/'); pg.wait_for_selector('#path li'); print('word lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        # alignment
        lesson('alignment'); pg.click('.doc p:nth-child(1)'); pg.click('button[data-c=justifyCenter]'); pg.click('.doc p:nth-child(2)'); pg.click('button[data-c=justifyRight]'); done('alignment (buttons)')
        lesson('alignment', 'unguided'); pg.click('.doc p:nth-child(1)'); pg.keyboard.press('Control+e'); pg.click('.doc p:nth-child(2)'); pg.click('button[data-c=justifyFull]'); done('alignment (Ctrl+E and Justify)')
        # tables
        lesson('tables'); pg.click('.doc p:nth-child(2)'); tab('Insert'); pg.click('[data-act=table]'); pg.fill('[name=cols]', '3'); pg.fill('[name=rows]', '2'); pg.click('[data-do=table]')
        for i, t in enumerate(['Name', 'Role', 'Email', 'Ana', 'Designer', 'ana@x.com']):
            pg.keyboard.type(t)
            if i < 5: pg.keyboard.press('Tab')
        done('tables (Tab moves between cells)'); pg.screenshot(path='/tmp/word_table.png')
        lesson('tables', 'unguided'); pg.click('.doc p:nth-child(2)'); tab('Insert'); pg.click('[data-act=table]'); pg.click('[data-do=table]')
        for i, t in enumerate(['Item', 'Price', 'Tea', '3', 'Coffee']): pg.keyboard.type(t); pg.keyboard.press('Tab')
        pg.keyboard.type('4'); done('tables (Tab in the last cell adds a row)'); print('   rows in table:', pg.locator('.doc table tr').count())
        # header and footer
        lesson('header-footer'); tab('Insert'); pg.click('[data-act=footer]'); pg.keyboard.type('Confidential'); pg.click('[data-act=pgnum]'); done('footer text + page number')
        lesson('header-footer'); tab('Insert'); pg.click('[data-act=footer]'); pg.keyboard.type('Page 1'); print('   typed digit warning:', pg.inner_text('#warn')[:50])
        lesson('header-footer', 'unguided'); tab('Insert'); pg.click('[data-act=header]'); pg.keyboard.type('Quarterly Report'); pg.click('[data-act=pgnum]'); done('header + page number'); pg.screenshot(path='/tmp/word_hf.png')
        # table of contents
        lesson('toc'); tab('References'); pg.click('[data-act=toc]'); done('table of contents inserted'); print('   entries:', pg.locator('[data-toc] p[data-lvl]').count())
        lesson('toc', 'unguided'); tab('References'); pg.click('[data-act=tocup]'); done('table of contents updated')
        lesson('toc', 'unguided'); pg.click('.doc h1 >> nth=1'); pg.keyboard.press('End'); pg.keyboard.type(' and budget'); tab('References'); pg.click('[data-act=tocup]'); print('   after renaming a heading, update still keeps it matched:', pg.inner_text('[data-toc]').replace('\n', ' | ')[:80])
        # comments
        lesson('comments'); sel('budget is 4,000'); tab('Review'); pg.click('[data-act=comment]'); pg.fill('[name=text]', 'Please confirm this figure'); pg.click('[data-do=comment]'); done('comment added'); print('   comment shown beside the page:', pg.inner_text('.cmc small'))
        lesson('comments'); sel('budget is 4,000'); pg.keyboard.type('x'); print('   editing text instead -> warn:', pg.inner_text('#warn')[:55])
        lesson('comments', 'unguided'); pg.click('.doc p'); pg.evaluate("()=>{const p=document.querySelector('.doc p');const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r)}"); pg.keyboard.type('Seven steps, about three weeks.'); pg.click('[data-res=c1]'); done('shorten then resolve'); pg.screenshot(path='/tmp/word_cm.png')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
