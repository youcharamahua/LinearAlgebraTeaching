"""Run the beginner route offline using the local Chrome and Python Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()


def run(browser, width):
    phone = width < 500
    page = browser.new_page(viewport={'width': width, 'height': 740 if phone else 920},
                            is_mobile=phone, has_touch=phone, offline=True)
    page.set_default_timeout(5000)
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), page.url
        assert not page.evaluate('errors'), page.url

    def go(path):
        page.goto(URL + '#' + path)
        page.wait_for_function("path=>location.hash==='#'+path && active===path.split('/')[0] && (!path.includes('/') || arg===path.split('/')[1])", arg=path)

    page.goto(URL)
    page.click('.hero .primary')
    for step, answer in enumerate([1, 2, 0]):
        page.click(f'[data-try="{(answer+1)%3}"]')
        assert page.locator('.first-next .primary').is_hidden()
        page.click(f'[data-try="{answer}"]')
        assert page.evaluate('state.startStep') == step + 1
        layout()
        if step == 0:
            page.reload()
            assert '两列' in page.inner_text('h1')
        else:
            page.click('.first-next .primary')
    for idx, word in enumerate(['逆时针', '变号', '面积也为 0']):
        page.click(f'[data-viewpoint="{idx}"]')
        assert word in page.inner_text('#first-result')
        layout()
    page.click('.first-next .primary')
    page.wait_for_selector('#primer')
    assert page.evaluate('state.learned.length===0')
    if phone:
        page.click('[data-act=theme]')
        page.click('[data-combo=C]')
    for lesson in page.evaluate('lessons.map(l=>l.id)'):
        go('learn/' + lesson)
        check = page.evaluate("""()=>{
            const id=current.id, answer=current.quiz[2], hints=[]
            if(!LAB[id].matrix){
                $('#compare').click()
                if(!$('.observation').innerText || $('#compare').getAttribute('aria-pressed')!=='true')return false
                $('#reference').click()
                if($('.observation').innerText)return false
            }
            for(const b of $$('[data-choice]')){
                if(+b.dataset.choice===answer)continue
                b.click()
                if(!$('.feedback .wrong') || $('.feedback details').open)return false
                hints.push($('.feedback').innerText)
            }
            $$('[data-choice]')[answer].click()
            return hints[0]!==hints[1] && state.quiz[id] && !!$('.feedback [data-act=complete-next]')
                && $('.feedback a').hash==='#task/'+tasks.find(t=>t.refs[0]===id).id
        }""")
        assert check, lesson
        layout()
    page.click('[data-act=complete-next]')
    page.wait_for_selector('.hero')
    assert page.evaluate("state.learned.includes('6.5')")
    go('learn/3.1')
    page.click('[data-choice="0"]')
    go('saved')
    page.click('[href="#learn/3.1/quiz"]')
    page.wait_for_selector('#quiz')
    assert 40 <= page.locator('#quiz').bounding_box()['y'] < 250
    page.click('[data-sample="5"]')
    page.click('#matFill')
    assert page.locator('#matPrev').is_disabled()
    page.click('#matApply')
    assert page.locator('.cell-grid>div').count() == 3
    page.click('#matFill')
    page.click('#matApply')
    assert '唯一解' in page.inner_text('#matShow')
    layout()
    for view in ['spaces', 'volume', 'projection', 'planes']:
        go('atlas/' + view)
        chart = page.locator('.twin')
        before = chart.inner_html()
        chart.press('ArrowUp')
        assert before != chart.inner_html()
        page.click('#atlasTurn')
        assert page.locator('.atlas-observe strong').inner_text()
        layout()
    assert not problems, problems
    print(width, 'offline first lesson, 30 guided examples, 60 quiz hints, 28 comparisons, matrix and atlas passed')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for width in (320, 1360):
            run(browser, width)
        browser.close()
