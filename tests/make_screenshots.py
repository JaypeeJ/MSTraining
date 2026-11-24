# Regenerates the landing-page screenshots from the running app (local mode). Run from the project root: python3 tests/make_screenshots.py
import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3190', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3190'; OUT = 'public/assets/img/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000})
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'Demo'); pg.fill('input[name=email]', 'demo@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(tool, id): pg.goto(f'{B}/{tool}/lesson.html?id={id}#guided'); pg.reload(); pg.wait_for_selector('.app, .xl')
        def cc(fx, fy): bb = pg.locator('.cv').bounding_box(); pg.mouse.click(bb['x'] + fx * bb['width'] / 600, bb['y'] + fy * bb['height'] / 360)
        lesson('excel', 'chart'); pg.click('td[data-ref=A1]'); pg.click('.xl-tabs [data-tab=Insert]'); pg.click('[data-act=col]'); pg.fill('.ch-title', 'Sales by Month'); pg.locator('.xl').screenshot(path=OUT + 'excel-chart.png')
        lesson('visio', 'decision'); pg.click('[data-tool=connect]'); cc(295, 80); cc(125, 258); cc(295, 80); cc(465, 258); pg.click('[data-tool=select]'); cc(210, 170); pg.keyboard.type('Yes'); pg.keyboard.press('Enter'); cc(380, 170); pg.keyboard.type('No'); pg.keyboard.press('Enter'); pg.click('.cv-box', position={'x': 5, 'y': 5}); pg.locator('.app').screenshot(path=OUT + 'visio-decision.png')
        lesson('powerbi', 'slicer'); pg.click('[data-add=slicer]'); pg.select_option('select[data-cfg=field]', 'Product'); pg.click('.sl:has-text("Pens")'); pg.locator('.app').screenshot(path=OUT + 'powerbi-slicer.png')
        b.close()
finally:
    srv.terminate()
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(OUT + f) // 1024, 'KB')
