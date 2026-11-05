import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3112', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3112'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.wait_for_selector('.tool.open'); print('tools open:', pg.locator('.tool.open h3').all_inner_texts())
    for t in ['excel','word','powerpoint']:
      pg.goto(f'{B}/{t}/'); pg.wait_for_selector('#path li'); print(t,'lesson list:', pg.locator('#path li').count())
    done = lambda: pg.wait_for_selector('.done', timeout=5000)
    sel = lambda js: pg.evaluate("t=>{const d=document.querySelector('.doc');const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const i=n.nodeValue.indexOf(t);if(i>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+t.length);const s=getSelection();s.removeAllRanges();s.addRange(r);return true}}return false}", js)
    # Word 1: bold via ribbon
    pg.goto(B+'/word/lesson.html?id=select-format#guided'); pg.wait_for_selector('.doc'); sel('important'); pg.click('button[data-c=bold]'); done(); print('word select-format:', pg.inner_text('.done h3'))
    # Word 2: styles; first warn on manual bold
    pg.goto(B+'/word/lesson.html?id=styles#guided'); pg.wait_for_selector('.doc')
    sel('Summary'); pg.click('button[data-c=bold]'); print('warn shown:', pg.inner_text('#warn')[:40]); pg.click('button[data-c=undo]')
    for text,style in [('Quarterly Report','h1'),('Summary','h2'),('Next steps','h2')]:
      sel(text); pg.click(f'button[data-s={style}]')
    done(); print('word styles:', pg.inner_text('.done h3'))
    # Word 3: bullets
    pg.goto(B+'/word/lesson.html?id=lists#guided'); pg.wait_for_selector('.doc')
    pg.evaluate("()=>{const ps=document.querySelectorAll('.doc p');const r=document.createRange();r.setStart(ps[1].firstChild,0);r.setEnd(ps[3].firstChild,5);const s=getSelection();s.removeAllRanges();s.addRange(r)}")
    pg.click('button[data-c=insertUnorderedList]'); done(); print('word lists:', pg.inner_text('.done h3'))
    # Word 4: find/replace by keyboard
    pg.goto(B+'/word/lesson.html?id=find-replace#guided'); pg.wait_for_selector('.doc'); pg.click('.doc'); pg.keyboard.press('Control+h')
    pg.fill('.wd-dialog .f','Q3'); pg.fill('.wd-dialog .r','Q4'); pg.click('.wd-dialog .all'); done(); print('word find-replace:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p:nth-of-type(1)'))
    # PowerPoint: new slide via Ctrl+M, type into placeholders
    pg.goto(B+'/powerpoint/lesson.html?id=new-slide#guided'); pg.wait_for_selector('.pp-thumbs'); pg.focus('.pp-thumbs'); pg.keyboard.press('Control+m')
    pg.click('.ph.t'); pg.keyboard.type('Agenda'); pg.click('.ph.b'); pg.keyboard.type('Goals'); done(); print('ppt new-slide:', pg.inner_text('.done h3'))
    # PowerPoint: drag reorder
    pg.goto(B+'/powerpoint/lesson.html?id=reorder#guided'); pg.wait_for_selector('.th'); pg.drag_and_drop('.th[data-i="2"]','.th[data-i="1"]'); done(); print('ppt reorder (drag):', pg.inner_text('.done h3'))
    pg.goto(B+'/powerpoint/lesson.html?id=reorder#guided'); pg.reload(); pg.wait_for_selector('.th'); pg.click('.th[data-i="2"]'); pg.keyboard.press('Control+ArrowUp'); done(); print('ppt reorder (Ctrl+Up):', pg.inner_text('.done h3'), pg.inner_text('.done p'))
    # PowerPoint: duplicate + delete with keys
    pg.goto(B+'/powerpoint/lesson.html?id=duplicate-delete#guided'); pg.wait_for_selector('.th'); pg.click('.th[data-i="1"]'); pg.keyboard.press('Control+d'); pg.click('.th[data-i="3"]'); pg.keyboard.press('Delete'); done(); print('ppt dup/delete:', pg.inner_text('.done h3'))
    # PowerPoint: master
    pg.goto(B+'/powerpoint/lesson.html?id=master#guided'); pg.wait_for_selector('.th'); pg.click('button[data-tab=View]'); pg.click('button[data-a=master]'); pg.click('button[data-a=mcolor][data-c=green]'); pg.screenshot(path='/tmp/master.png'); pg.click('button[data-a=closem]'); done(); print('ppt master:', pg.inner_text('.done h3'))
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1, '| first:', pg.locator('table.list tr:nth-child(2) td:nth-child(2)').inner_text())
    pg.goto(B+'/word/lesson.html?id=styles#guided'); pg.wait_for_selector('.doc'); pg.screenshot(path='/tmp/word.png')
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
