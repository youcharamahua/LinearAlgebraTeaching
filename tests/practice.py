"""Run from anywhere with Python Playwright and Chrome already available."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'practice.html').as_uri()
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome')
 for width in (390,1360):
  page=browser.new_page(viewport={'width':width,'height':910})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  page.set_default_timeout(3000)
  assert page.evaluate("""()=>{
    for(let i=0;i<500;i++){
      for(let t=0;t<4;t++){
        const z=question(t)
        if(t===3){
          const residual=z.projection.map((x,j)=>add(q(z.v[j]),negative(x)))
          if(!equal(residual.map((x,j)=>mul(x,q(z.a[j]))).reduce(add),q(0)))return false
          continue
        }
        const A=z.initial,B=trail(A,z.width).at(-1).A
        if(suggest(B,z.width))return false
        if(t===0&&A.some(r=>!equal(add(mul(r[0],B[0][2]),mul(r[1],B[1][2])),r[2])))return false
        if(t===2&&A.some((r,k)=>[0,1].some(j=>!equal(add(mul(r[0],B[0][j+2]),mul(r[1],B[1][j+2])),q(k===j?1:0)))))return false
        if(t===1){
          const [[a,b,c],[d,e,f],[g,h,i]]=A.map(r=>r.map(x=>Number(x[0])))
          const det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g)
          const rank=det?3:A.some(r=>A.some(s=>r.some((u,j)=>r.some((v,k)=>!equal(mul(u,s[k]),mul(v,s[j]))))))?2:1
          if(rank!==B.filter(r=>r.some(x=>x[0])).length)return false
        }
      }
    }
    return true
  }""")
  for i in range(4):
   page.click('[data-mode="'+str(i)+'"]')
   page.click('#refresh')
   page.click('#hint')
   assert page.locator('#guide .entry').count()==1
   page.click('#solve')
   if i==3:
    page.fill('[name=alpha]',page.evaluate("task.alpha.join('/')"))
    page.click('[type=submit]')
   else:
    page.click('#fill')
    assert page.evaluate("notation(selected())===notation(suggest(now(),task.width)) && records.length===0")
    page.click('[type=submit]')
    assert page.evaluate('records.length===1')
    page.click('#undo')
    page.select_option('#op','scale')
    page.fill('#factor','0')
    page.click('[type=submit]')
    assert page.locator('#notice.bad').count()
    page.fill('#factor','-3/5')
    page.click('[type=submit]')
    page.click('#undo')
    assert page.evaluate('records.length===0')
    page.evaluate("""()=>{for(const {o} of trail(now(),task.width)){
      $('op').value=o.type
      $('target').value=String(o.i)
      $('source').value=String(o.j??0)
      $('factor').value=o.k?o.k.join('/'):'1'
      preview()
      $('entry').requestSubmit()
    }}""")
   assert page.locator('#notice.good').count(),page.locator('#notice').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  print(width,'2000 cases passed')
 browser.close()
