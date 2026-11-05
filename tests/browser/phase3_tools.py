import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3113', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3113'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':900}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.wait_for_selector('.tool.open'); print('dashboard tools:', pg.locator('.tool.open h3').all_inner_texts(), '| soon:', pg.locator('.tool.soon').count())
    def lesson(tool, id): pg.goto(f'{B}/{tool}/lesson.html?id={id}#guided'); pg.reload(); pg.wait_for_selector('.app')
    def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0:1][0])
    for t in ['outlook','teams','onenote','onedrive','sharepoint']:
      pg.goto(f'{B}/{t}/'); pg.wait_for_selector('#path li'); print(t,'list:', pg.locator('#path li').count())
    # ---- Outlook
    lesson('outlook','compose'); pg.keyboard.press('Control+Shift+M'); pg.wait_for_selector('.app-dlg [name=to]')
    pg.fill('[name=to]','ben@contoso.com'); pg.fill('[name=cc]','ana@contoso.com'); pg.fill('[name=subject]','Budget approval needed'); pg.fill('[name=body]','Please approve.'); pg.keyboard.press('Control+Enter'); done('outlook compose (shortcuts)')
    lesson('outlook','reply'); pg.click('.msg'); pg.keyboard.press('Control+r'); pg.wait_for_selector('.app-dlg [name=to]'); print('  reply To box:', pg.input_value('[name=to]'), '| Cc:', repr(pg.input_value('[name=cc]')))
    pg.fill('[name=body]','Yes!'); pg.click('[data-send]'); done('outlook reply')
    lesson('outlook','search-flag'); pg.fill('.ol-q','from:ben hasattachments:yes subject:invoice'); pg.press('.ol-q','Enter'); print('  results:', pg.locator('.msg').count()); pg.click('.msg'); pg.click('[data-a=flag]'); done('outlook search+flag'); pg.screenshot(path='/tmp/outlook.png')
    # ---- Teams
    lesson('teams','channels'); pg.click('.chn:has-text("Projects")'); pg.fill('.tm-in','Design review moved to Thursday'); pg.press('.tm-in','Enter'); done('teams channel')
    lesson('teams','mention'); pg.click('.tm-in'); pg.keyboard.type('@'); pg.click('.tm-pop [data-p=Ana]'); pg.keyboard.type('Can you review the deck?'); pg.keyboard.press('Enter'); done('teams mention')
    lesson('teams','mention'); pg.click('.tm-in'); pg.keyboard.type('@Ana review the deck'); pg.click('.tm-send'); print('  warn:', pg.inner_text('#warn')[:45])
    lesson('teams','threads'); pg.click('.post:has-text("Who has the Q4") [data-r]'); pg.fill('.tm-in','I do, sending now.'); pg.press('.tm-in','Enter'); done('teams thread'); pg.screenshot(path='/tmp/teams.png')
    # ---- OneNote
    lesson('onenote','structure'); pg.click('[data-a=sec]'); pg.fill('.app-dlg [name=n]','Projects'); pg.click('[data-ok]'); pg.click('.on-title'); pg.keyboard.type('Kickoff notes'); done('onenote sections/pages')
    lesson('onenote','tags')
    for i,t in [(1,'todo'),(2,'todo'),(3,'todo'),(4,'important')]: pg.click(f'.on-body p:nth-child({i})'); pg.click(f'[data-t={t}]')
    done('onenote tags')
    lesson('onenote','search'); pg.fill('.on-q','warranty'); pg.click('.pgi:has-text("Laptop purchase")'); done('onenote search'); pg.screenshot(path='/tmp/onenote.png')
    # ---- OneDrive
    lesson('onedrive','organize'); pg.click('[data-a=new]'); pg.fill('.app-dlg [name=n]','Invoices'); pg.click('[data-do=folder]')
    pg.drag_and_drop('.fr:has-text("invoice-1.pdf")','.fr:has-text("Invoices")'); pg.drag_and_drop('.fr:has-text("invoice-2.pdf")','.fr:has-text("Invoices")'); done('onedrive organize (drag)')
    pg.dblclick('.fr:has-text("Invoices")'); print('  opened folder, breadcrumb:', pg.inner_text('.fs-bc').replace('\n',' '), '| rows:', pg.locator('.fr[data-id]').count())
    lesson('onedrive','share'); pg.click('.fr:has-text("budget.xlsx")'); pg.click('[data-a=share]'); pg.select_option('.app-dlg [name=who]','Ana'); pg.select_option('.app-dlg [name=role]','view'); pg.click('[data-do=share]'); done('onedrive share')
    lesson('onedrive','recover'); pg.click('[data-a=bin]'); pg.click('.fr:has-text("thesis.docx")'); pg.click('[data-a=restore]'); done('onedrive recycle bin')
    lesson('onedrive','recover'); pg.goto(f'{B}/onedrive/lesson.html?id=recover#unguided'); pg.reload(); pg.wait_for_selector('.app'); pg.click('.fr:has-text("budget.xlsx")'); pg.click('[data-a=ver]'); pg.click('button[data-v="2"]'); done('onedrive version restore')
    lesson('onedrive','organize'); pg.click('.fr:has-text("photo.jpg")'); pg.keyboard.press('Delete'); print('  Delete key rows left:', pg.locator('.fr[data-id]').count()); pg.screenshot(path='/tmp/onedrive.png')
    # ---- SharePoint
    lesson('sharepoint','metadata'); pg.click('[data-a=up]'); pg.click('.pick:has-text("campaign-brief.docx")'); pg.select_option('select[data-st]','Approved'); done('sharepoint metadata')
    lesson('sharepoint','versions'); pg.click('.fr:has-text("policy.docx")'); pg.click('[data-a=ver]'); pg.click('button[data-v="2"]'); done('sharepoint versions')
    lesson('sharepoint','permissions'); pg.click('.fr:has-text("Brand")'); pg.click('[data-a=share]'); pg.select_option('.app-dlg [name=who]','Marketing group'); pg.click('[data-do=share]'); done('sharepoint permissions'); pg.screenshot(path='/tmp/sp.png')
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1, '| sample:', pg.locator('table.list tr:nth-child(2) td:nth-child(2)').inner_text())
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
