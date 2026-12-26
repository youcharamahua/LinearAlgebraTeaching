"""Exercise the offline site in an existing Chrome installation. Pass --screens to save README images."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
URL=(ROOT/'index.html').as_uri()
def run(browser,width,height,full=False):
    page=browser.new_page(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500)
    page.set_default_timeout(3500)
    failures=[]
    page.on('pageerror',lambda e: failures.append(str(e)))
    page.on('console',lambda msg: failures.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda req: failures.append('external '+req.url) if req.url.startswith(('http:','https:')) else None)
    page.goto(URL)
    def go(route):
        page.evaluate("""async route=>{
         if(location.hash==='#'+route)window.route()
         else await new Promise(resolve=>{window.addEventListener('hashchange',resolve,{once:true});location.hash=route})
         await document.fonts.ready
        }""",route)
    def snap(name):
        if '--screens' not in sys.argv:return
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(120)
        page.wait_for_function("!document.querySelector('#toast.on')")
        page.wait_for_timeout(200)
        page.screenshot(path=ROOT/'docs'/(name+'.png'))
    def layout(route):
        issue=page.evaluate("""()=>{
          const w=document.documentElement.clientWidth
          return [document.documentElement.scrollWidth-w,
            [...document.querySelectorAll('#content .error')].map(x=>x.textContent),
            [...document.querySelectorAll('#content button,#content input,#content select,#content .graph')].filter(el=>!el.hidden&&el.getBoundingClientRect().right>w+2).map(el=>el.outerHTML.slice(0,75))]
        }""")
        if issue[0]>1 or issue[1] or issue[2]:failures.append((route,issue))
    page.evaluate('document.fonts.ready')
    lessons=page.evaluate('lessons.map(x=>x.id)')
    exercises=page.evaluate('tasks.map(x=>x.id)')
    if width==1440:snap('home')
    layout('home')
    for route in ['work','terms','formula','labs','saved','work/4']:
        go(route);layout(route)
    for slug in ['spaces','planes','projection','volume']:
        go('atlas/'+slug)
        layout('atlas/'+slug)
        if width==1440 and slug=='spaces':snap('atlas')
        area=page.locator('.twin')
        area.scroll_into_view_if_needed()
        rect=area.bounding_box()
        initial=area.inner_html()
        page.mouse.move(rect['x']+30,rect['y']+60)
        page.mouse.down()
        page.mouse.move(rect['x']+58,rect['y']+75,steps=4)
        page.mouse.up()
        assert initial!=area.inner_html()
        page.locator('#atlasReset').click()
        for preset in page.locator('[data-preset]').all():
            preset.evaluate('(b)=>b.click()')
            layout('atlas/'+slug)
        page.evaluate("""()=>{for(const x of document.querySelectorAll('.adjust input')){x.value=x.min;x.dispatchEvent(new Event('input'))}}""")
        layout('atlas/'+slug+' min')
    for lesson in lessons:
        go('learn/'+lesson);layout('learn/'+lesson)
        go('lab/'+lesson);layout('lab/'+lesson)
        page.evaluate("""()=>{for(const x of document.querySelectorAll('.adjust input')){x.value=x.max;x.dispatchEvent(new Event('input'))}}""")
        layout('lab/'+lesson+' max')
        if lesson not in ['1.4','3.1']:
            page.locator('[data-act=reset-lab]').click()
    for id in (exercises if full else exercises[::7]):
        go('task/'+id)
        page.locator('[data-act=solve]').evaluate('(b)=>b.click()')
        assert page.locator('.step[hidden]').count()==0
        layout('task/'+id)
    go('learn/1.2')
    page.locator('[data-combo=C]').click()
    assert page.evaluate("state.comboC===true")
    page.locator('[data-combo=brackets]').click()
    page.locator('[data-act=finish]').click()
    page.reload()
    assert page.evaluate("state.learned.includes('1.2')")
    page.locator('[data-act=finish]').click()
    go('learn/5.1')
    page.locator('[data-choice="0"]').click()
    assert page.locator('.feedback .wrong').count()==1
    page.locator('[data-choice="1"]').click()
    assert page.locator('.choices .good').count()==1
    page.locator('#content .handy [data-act=note]').click()
    page.locator('#memo').fill('**投影** $x=2$')
    page.locator('[data-act=save]').click()
    go('saved')
    assert page.locator('.saved .katex').count()==1
    page.keyboard.press('Control+k')
    page.locator('#query').fill('3-4')
    page.keyboard.press('Enter')
    page.wait_for_url('**/#task/3-4' if URL.endswith('/') else '**index.html#task/3-4')
    page.locator('[data-act=step]').click()
    assert page.locator('#solution .step:not([hidden])').count()==1
    page.locator('[data-act=solve]').click()
    go('lab/3.1')
    page.locator('#matNext').click()
    if width==1440:snap('matrix')
    if width==390:snap('phone')
    page.locator('#matPrev').click()
    assert page.locator('.matPair>div').count()==1
    for i in range(5):
        page.locator('[data-sample="'+str(i)+'"]').click()
        page.evaluate("""()=>{for(let i=0;i<60&&!document.querySelector('#matNext').disabled;i++)document.querySelector('#matNext').click()}""")
        assert page.locator('#matNext').is_disabled()
        assert not page.locator('#matWarn').text_content()
        layout('matrix '+str(i))
    page.locator('.editMat summary').click()
    page.locator('#matInput').fill('1/2 2\n3 -1')
    page.locator('#matMode').select_option('free')
    page.locator('#matLoad').click()
    page.locator('#matAxis').select_option('C')
    page.locator('#matOp').select_option('swap')
    page.locator('#matApply').click()
    assert 'C_' in page.locator('.operation annotation').text_content()
    assert not page.locator('#matWarn').text_content()
    page.locator('#matInput').evaluate("(t)=>t.value='1 2 1 4\\n2 4 2 8'")
    page.locator('#matMode').evaluate("(el)=>el.value='system'")
    page.locator('#matLoad').evaluate('(b)=>b.click()')
    page.locator('#matNext').click()
    assert '无穷多解' in page.locator('#matShow').inner_text()
    assert len(page.locator('.cell-grid>div').all())==4
    assert 't_{1}' in page.locator('#matShow [role=status] annotation').last.text_content()
    go('lab/1.1')
    def drag(u,v):
        rect=page.locator('.graph svg').bounding_box()
        x,y=rect['x']+u*rect['width']/500,rect['y']+v*rect['height']/300
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+28,y+11,steps=5);page.mouse.up()
    if width==1440:snap('area')
    svg=page.locator('.graph').inner_html()
    drag(310,127.5)
    assert page.locator('.graph').inner_html()!=svg
    go('lab/4.5')
    if width==1440:snap('space')
    svg=page.locator('.graph').inner_html()
    drag(230,130)
    assert page.locator('.graph').inner_html()!=svg
    page.locator('[data-act=graph-zoom]').click()
    assert page.locator('.chart-zoom svg').count()==1
    page.keyboard.press('Escape')
    page.locator('[data-act=theme]').click()
    go('task/5-10');layout('dark')
    go('home');layout('dark home')
    page.locator('[data-act=reader]').click()
    assert '978-7-04-059293-1' in page.locator('#overlay').inner_text()
    errors=page.evaluate('errors')
    if errors:failures.extend(errors)
    print('Viewport',width,'lessons',len(lessons),'tasks',len(exercises if full else exercises[::7]),'failures',len(failures),failures[:12],flush=True)
    page.close()
    return len(failures)
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',headless=True)
        count=sum(run(b,w,h,w in [1440,390]) for w,h in [(1440,1080),(390,844),(320,700),(768,1024)])
        b.close()
        assert not count
