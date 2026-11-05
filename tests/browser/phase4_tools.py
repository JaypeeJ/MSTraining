import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3115', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node','--no-warnings','server/server.js'], env=env); time.sleep(1.5)
B='http://localhost:3115'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1280,'height':1000}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(B+'/register.html'); pg.fill('input[name=name]','T'); pg.fill('input[name=email]','t@x.com'); pg.fill('input[name=password]','password1'); pg.click('button'); pg.wait_for_url('**/dashboard.html')
    pg.wait_for_selector('.tool.open'); print('dashboard tools:', pg.locator('.tool.open').count(), '| soon:', pg.locator('.tool.soon').count())
    for t in ['access','project','visio','publisher']: pg.goto(f'{B}/{t}/'); pg.wait_for_selector('#path li'); print(t,'list:', pg.locator('#path li').count())
    def lesson(tool, id, stage='guided'): pg.goto(f'{B}/{tool}/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.app')
    def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
    # ---- Access
    lesson('access','tables'); pg.click('[data-a=td]'); pg.fill('[name=tn]','Customers')
    for i,(n,t) in enumerate([('CustomerID','AutoNumber'),('Name','Short Text'),('Email','Short Text'),('Joined','Date/Time')]): pg.fill(f'[name=fn{i}]',n); pg.select_option(f'[name=ft{i}]',t)
    pg.check('[name=fp0]'); pg.click('[data-do=td]'); done('access table design')
    lesson('access','relationships'); pg.click('[data-a=rel]'); pg.select_option('[name=rp]','Customers.CustomerID'); pg.select_option('[name=rc]','Orders.CustomerID'); pg.click('[data-do=rel]'); print('  warn (not enforced):', pg.inner_text('#warn')[:40])
    lesson('access','relationships'); pg.click('[data-a=rel]'); pg.select_option('[name=rp]','Customers.CustomerID'); pg.select_option('[name=rc]','Orders.CustomerID'); pg.check('[name=re]'); pg.click('[data-do=rel]'); done('access relationship')
    lesson('access','query'); pg.click('[data-a=qd]'); pg.check('[name=qf][value=Name]'); pg.check('[name=qf][value=City]'); pg.fill('[name=qc][data-f=City]','London'); pg.select_option('[name=qs]','Name'); pg.click('[data-do=qd]'); done('access query'); print('  result rows:', pg.locator('.ds tr').count()-1); pg.screenshot(path='/tmp/access.png')
    lesson('access','query','unguided'); pg.click('[data-a=qd]'); pg.select_option('[name=qt]','Orders'); pg.check('[name=qf][value=OrderID]'); pg.check('[name=qf][value=Total]'); pg.fill('[name=qc][data-f=Total]','>100'); pg.select_option('[name=qs]','Total'); pg.select_option('[name=qd]','desc'); pg.click('[data-do=qd]'); done('access query 2 (table switch)')
    # ---- Project
    lesson('project','link-tasks'); pg.click('tr[data-id="1"] td:first-child'); pg.click('tr[data-id="4"] td:first-child', modifiers=['Shift']); pg.click('[data-a=link]'); done('project link (shift-select)'); print('  status:', pg.inner_text('.rd'))
    lesson('project','link-tasks','unguided')
    for i,v in [(2,'1'),(3,'2'),(4,'2'),(5,'3,4')]: pg.fill(f'input[data-id="{i}"][data-k=pred]',v); pg.keyboard.press('Tab')
    done('project predecessors typed')
    lesson('project','critical-path'); pg.click('[data-a=crit]'); print('  red bars:', pg.locator('.bar.crit').count()); pg.fill('input[data-id="3"][data-k=dur]','5'); pg.keyboard.press('Tab'); done('project critical path'); pg.screenshot(path='/tmp/project.png')
    lesson('project','milestone'); pg.click('[data-a=add]'); pg.fill('input[data-id="3"][data-k=name]','Launch'); pg.keyboard.press('Tab'); pg.fill('input[data-id="3"][data-k=dur]','0'); pg.keyboard.press('Tab'); pg.fill('input[data-id="3"][data-k=pred]','2'); pg.keyboard.press('Tab'); done('project milestone'); print('  diamonds:', pg.locator('.ms').count())
    # ---- Visio
    def cc(fx, fy): bb = pg.locator('.cv').bounding_box(); pg.mouse.click(bb['x']+fx*bb['width']/600, bb['y']+fy*bb['height']/360)
    def place(k, fx, fy, text): pg.click(f'[data-k={k}]'); cc(fx, fy); pg.keyboard.type(text); pg.keyboard.press('Enter')
    lesson('visio','shapes'); place('start',90,50,'Start'); place('process',300,50,'Pack order'); place('decision',480,200,'Shipped?'); done('visio shapes (type to label)')
    lesson('visio','connect'); pg.click('[data-tool=connect]'); cc(90,175); cc(295,175); cc(295,175); cc(500,175); done('visio connect')
    lesson('visio','decision'); pg.click('[data-tool=connect]'); cc(295,80); cc(125,258); cc(295,80); cc(465,258)
    pg.click('[data-tool=select]'); cc(210,170); pg.keyboard.type('Yes'); pg.keyboard.press('Enter'); cc(380,170); pg.keyboard.type('No'); pg.keyboard.press('Enter'); done('visio decision labels'); pg.screenshot(path='/tmp/visio.png')
    # ---- Publisher
    lesson('publisher','text-boxes'); place('text',150,80,'Summer Sale'); place('text',150,220,'Everything 20% off'); done('publisher text boxes')
    lesson('publisher','align'); pg.click('.cv-box'); pg.keyboard.press('Control+a'); pg.click('[data-al=left]'); pg.click('[data-dist=v]'); done('publisher align + distribute (Ctrl+A)')
    lesson('publisher','master'); pg.click('[data-master]'); pg.click('[data-k=picture]'); cc(300,150); pg.click('[data-master]'); done('publisher master page'); pg.click('[data-p="2"]'); print('  logo visible on page 2:', pg.locator('.cv g[data-o]').count()==1)
    lesson('publisher','master','unguided'); pg.click('[data-master]'); place('text',300,300,'Confidential'); pg.click('[data-master]'); done('publisher master text'); pg.screenshot(path='/tmp/publisher.png')
    pg.goto(B+'/dashboard.html'); pg.wait_for_selector('table.list'); print('history rows:', pg.locator('table.list tr').count()-1)
    print('real errors:', [x for x in errs if '401' not in x] or 'none'); b.close()
finally: srv.terminate()
