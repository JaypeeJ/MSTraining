import subprocess, time, os, tempfile
from playwright.sync_api import sync_playwright
env = dict(os.environ, PORT='3131', DATA_DIR=tempfile.mkdtemp())
srv = subprocess.Popen(['node', '--no-warnings', 'server/server.js'], env=env, stdout=subprocess.DEVNULL); time.sleep(1.5)
B = 'http://localhost:3131'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'status of 401' not in m.text else None)
        pg.goto(B + '/register.html'); pg.fill('input[name=name]', 'T'); pg.fill('input[name=email]', 't@x.com'); pg.fill('input[name=password]', 'password1'); pg.click('button.btn'); pg.wait_for_url('**/dashboard.html')
        def lesson(id, stage='guided'): pg.goto(f'{B}/powerpoint/lesson.html?id={id}#{stage}'); pg.reload(); pg.wait_for_selector('.th')
        def done(name): pg.wait_for_selector('.done', timeout=5000); print(f'{name}:', pg.inner_text('.done h3'), '|', pg.inner_text('.done p').split(',')[0])
        tab = lambda t: pg.click(f'.pp-tabs [data-tab="{t}"]'); thumb = lambda i: pg.click(f'.th[data-i="{i}"]')
        pg.goto(B + '/powerpoint/'); pg.wait_for_selector('#path li'); print('powerpoint lessons listed:', pg.locator('#path li:not(.grp)').count(), '| groups:', pg.locator('#path li.grp h2').all_inner_texts())
        lesson('layouts'); thumb(1); pg.select_option('select[data-a=layout]', 'two'); pg.click('.cols [data-f=body]'); pg.keyboard.type('Cheaper'); pg.click('.cols [data-f=body2]'); pg.keyboard.type('Faster'); done('layouts: Two Content'); pg.screenshot(path='/tmp/ppt_two.png')
        lesson('layouts', 'unguided'); thumb(1); pg.select_option('select[data-a=layout]', 'section'); pg.click('[data-f=body]'); pg.keyboard.type('Q3 numbers'); done('layouts: Section Header')
        lesson('transitions'); tab('Transitions'); pg.click('[data-a=trans][data-c=Fade]'); pg.click('[data-a=transall]'); done('transitions: Fade + Apply To All')
        lesson('transitions'); tab('Transitions'); pg.click('[data-a=trans][data-c=Fade]'); thumb(1); pg.click('[data-a=trans][data-c=Push]'); thumb(2); pg.click('[data-a=trans][data-c=Wipe]'); print('  many transitions ->', pg.inner_text('#warn')[:55])
        lesson('transitions', 'unguided'); tab('Transitions'); thumb(1); pg.click('[data-a=trans][data-c=Push]'); thumb(2); pg.click('[data-a=trans][data-c=Push]'); thumb(3); pg.click('[data-a=trans][data-c=Push]'); done('transitions: Push on slides 2 to 4')
        lesson('animations'); thumb(1); tab('Animations'); pg.click('[data-a=anim][data-c=Fade]'); pg.click('[data-a=animpara]'); done('animations: Fade, one by one')
        tab('Slide Show'); pg.click('[data-a=showc]'); print('  show badge:', pg.inner_text('.sh-badge').strip() if pg.locator('.sh-badge').count() else 'none'); print('  bullets before click:', repr(pg.inner_text('.sh-slide .ph.b').strip()))
        pg.keyboard.press('ArrowRight'); print('  after one click:', repr(pg.inner_text('.sh-slide .ph.b').strip())); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); print('  after three clicks:', pg.inner_text('.sh-slide .ph.b').replace('\n', ' / ')); pg.screenshot(path='/tmp/ppt_show.png'); pg.keyboard.press('Escape'); print('  Esc leaves the show:', pg.locator('.pp-show').is_hidden())
        lesson('animations', 'unguided'); thumb(2); tab('Animations'); pg.click('[data-a=anim][data-c="Fly In"]'); done('animations: Fly In all at once')
        lesson('notes-show'); thumb(1); pg.fill('[data-notes]', 'Mention the 8% growth'); tab('Slide Show'); pg.click('[data-a=showc]'); done('notes + show from current slide'); print('  show opened on:', pg.inner_text('.sh-bar span'))
        lesson('notes-show', 'unguided'); thumb(2); pg.fill('[data-notes]', 'Thank the team'); tab('Slide Show'); pg.click('[data-a=showb]'); done('notes + show from beginning'); print('  show opened on:', pg.inner_text('.sh-bar span'))
        lesson('notes-show'); thumb(1); pg.focus('.pp-thumbs'); pg.keyboard.press('Shift+F5'); print('  Shift+F5 starts from the current slide:', pg.inner_text('.sh-bar span')); pg.keyboard.press('Escape'); pg.keyboard.press('F5'); print('  F5 starts from the beginning:', pg.inner_text('.sh-bar span'))
        lesson('sections'); pg.fill('[data-secname]', 'Intro'); pg.click('[data-a=sec]'); thumb(3); pg.fill('[data-secname]', 'Results'); pg.click('[data-a=sec]'); done('sections: Intro and Results'); print('  section headers shown:', pg.locator('.sec-h').all_inner_texts()); pg.screenshot(path='/tmp/ppt_sections.png')
        lesson('sections', 'unguided'); pg.fill('[data-secname]', 'Plan'); pg.click('[data-a=sec]'); thumb(2); pg.fill('[data-secname]', 'Delivery'); pg.click('[data-a=sec]'); done('sections: Plan and Delivery')
        print('real errors:', errs or 'none'); b.close()
finally:
    srv.terminate()
