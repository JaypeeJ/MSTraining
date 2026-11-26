import subprocess, time, os, tempfile, sys
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3192', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3192'
LESSONS=[('access','join'),('project','resources'),('visio','lanes'),('publisher','pages'),('forms','branching'),('powerautomate','loops'),('planner','checklists'),('loop','due-dates'),('powerbi','page-filter'),('powerapps','gallery'),('copilot','check-sources')]
RAW=r"/\b(on|tab|tm|ol|wd|pp|xl|pv|fs|ui|ac|pj|vs|pb|fm|pa|pl|lp|bi|pw|cp|ui\.w)\.[a-z0-9]/"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); bad=[]; errs_all=[]
        ctx = b.new_context(locale='fr-FR'); pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs_all.append(str(e)))
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        for tool,lid in LESSONS:
            errs=[]
            pg.on('pageerror', lambda e, errs=errs: errs.append(str(e)))
            try:
                pg.goto(f'{B}/{tool}/lesson.html?id={lid}#guided'); pg.reload(); pg.wait_for_selector('.app-tabs, .task', timeout=8000)
                tabs=pg.locator('.app-tabs button').all_inner_texts()
                raw=pg.evaluate("[...document.querySelectorAll('button,label,h4,h3,span,b,input,div,option')].map(e=>e.textContent+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('title')||'')+' '+(e.getAttribute('aria-label')||'')).filter(t=>/\\b(on|tab|tm|ol|wd|pp|xl|pv|fs|ui|ac|pj|vs|pb|fm|pa|pl|lp|bi|pw|cp)\\.[a-z0-9]/.test(t)).slice(0,3)")
                print(f'{tool:14} {lid:12} tabs={tabs[:4]} raw={raw or "none"} errors={errs or "none"}')
                if raw or errs: bad.append(tool)
            except Exception as e:
                print(f'{tool:14} {lid:12} COULD NOT LOAD: {str(e)[:80]}'); bad.append(tool)
            pg.remove_listener('pageerror', pg.listeners('pageerror')[-1]) if False else None
        print('tools with a problem:', sorted(set(bad)) or 'none')
        ctx.close(); b.close()
finally:
    srv.terminate()
