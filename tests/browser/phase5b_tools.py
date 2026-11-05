import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3119', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3119'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':1000}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.wait_for_selector('.tool.open'); print('dashboard tools open:', pg.locator('.tool.open').count(), '| coming soon:', pg.locator('.tool.soon').count())
    for t in ['powerbi','powerapps','copilot']: pg.goto(f'{B}/{t}/'); pg.wait_for_selector('#path li'); print(t,'list:', pg.locator('#path li').count())
    def lesson(tool, id, stage='guided'): pg.goto(f'{B}/{tool}/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.app')
    def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
    # ---- Power BI
    lesson('powerbi','bar'); pg.click('[data-add=bar]'); pg.select_option('select[data-cfg=field]','Region'); pg.select_option('select[data-cfg=value]','Amount'); done('powerbi bar chart'); pg.screenshot(path='/tmp/powerbi.png')
    lesson('powerbi','slicer'); pg.click('[data-add=slicer]'); pg.select_option('select[data-cfg=field]','Product'); pg.click('.sl:has-text("Pens")'); done('powerbi slicer'); print('  bars now:', pg.locator('.bb').count(), '| first:', pg.locator('.bb').first.inner_text().replace('\n',' '))
    lesson('powerbi','slicer','unguided'); pg.click('[data-add=slicer]'); pg.select_option('select[data-cfg=field]','Region'); pg.click('.sl:has-text("North")'); done('powerbi slicer + card'); print('  card shows:', pg.locator('.big').first.inner_text())
    lesson('powerbi','measure'); pg.click('[data-a=meas]'); pg.fill('[name=mn]','Total Units'); pg.fill('[name=mf]','SUM(Sales[Region])'); pg.click('[data-do=meas]'); print('  bad formula -> dialog still open:', pg.locator('.app-dlg:not([hidden])').count()==1, '|', pg.inner_text('.rd'))
    pg.fill('[name=mf]','SUM(Sales[Units])'); pg.click('[data-do=meas]'); pg.click('[data-add=card]'); pg.select_option('select[data-cfg=measure]','Total Units'); done('powerbi measure')
    # ---- Power Apps
    lesson('powerapps','controls'); pg.click('[data-ins=Label]'); pg.fill('[data-fx]','Welcome to the app'); pg.press('[data-fx]','Enter'); print('  unquoted ->', pg.inner_text('#warn')[:48]); pg.fill('[data-fx]','"Welcome to the app"'); pg.press('[data-fx]','Enter'); done('powerapps label')
    lesson('powerapps','formulas'); pg.click('.pc[data-c="2"]'); pg.fill('[data-fx]','"Hello, " & TextInput1.Text'); pg.press('[data-fx]','Enter'); done('powerapps formula')
    pg.click('[data-play]'); pg.fill('input[data-in=TextInput1]','Ana'); print('  Play mode, typed Ana -> label:', pg.inner_text('[data-t="2"]')); pg.screenshot(path='/tmp/powerapps.png')
    lesson('powerapps','button'); pg.click('.pc[data-c="1"]'); pg.select_option('[data-prop]','OnSelect'); pg.fill('[data-fx]','Notify("Saved!")'); pg.press('[data-fx]','Enter'); done('powerapps button')
    pg.click('[data-play]'); pg.click('.pc[data-c="1"] button'); print('  Play mode, pressed -> banner:', pg.inner_text('.pa-note'))
    lesson('powerapps','button','unguided'); pg.click('.pc[data-c="2"]'); pg.select_option('[data-prop]','OnSelect'); pg.fill('[data-fx]','Notify("Thanks, " & TextInput1.Text & "!")'); pg.press('[data-fx]','Enter'); done('powerapps button + input')
    # ---- Copilot
    lesson('copilot','anatomy'); pg.fill('.cp-in','Write something about the meeting'); pg.click('[data-send]'); print('  vague ->', pg.inner_text('#warn')[:60]); pg.fill('.cp-in','Draft an email to my manager about moving the team meeting in 3 short sentences'); pg.click('[data-send]'); done('copilot anatomy'); print('  reply:', pg.locator('.cm.ai').last.inner_text().replace('\n',' / ')[:80]); pg.screenshot(path='/tmp/copilot.png')
    lesson('copilot','grounding'); pg.fill('.cp-in','Summarize the Q3 report in 3 bullet points for the executive team'); pg.click('[data-send]'); print('  no file ->', pg.inner_text('#warn')[:55])
    pg.click('[data-add]'); pg.click('[data-file="Q3-report.docx"]'); pg.fill('.cp-in','Summarize the Q3 report in 3 bullet points for the executive team'); pg.click('[data-send]'); done('copilot grounding')
    lesson('copilot','grounding','unguided'); pg.click('[data-add]'); pg.click('[data-file="Meeting-notes.docx"]'); pg.fill('.cp-in','List the action items from the meeting notes as a numbered list'); pg.keyboard.press('Control+Enter'); done('copilot action items (Ctrl+Enter)')
    lesson('copilot','iterate'); pg.fill('.cp-in','Make it shorter and friendlier'); pg.click('[data-send]'); done('copilot refine'); print('  refined reply:', pg.locator('.cm.ai').last.inner_text().replace('\n',' / ')[:90])
    lesson('copilot','iterate','unguided'); pg.fill('.cp-in','Make it formal and use bullet points'); pg.click('[data-send]'); done('copilot formal + bullets')
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1)
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
