'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)]
const names=['','行列式','矩阵及其运算','矩阵的初等变换与线性方程组','向量组的线性相关性','相似矩阵及二次型','线性空间与线性变换']
const counts=[0,5,5,3,5,7,5]
const number=n=>'第'+['','一','二','三','四','五','六'][n]+'章'
const no=n=>String(n).padStart(2,'0')
const chText=n=>number(n)+(n===6?' · 选学':'')
const groups=['全部章节','行列式与矩阵','方程与向量','变换与空间']
const area=n=>Math.ceil(n/2)
const pad=no
const secNo=(n,i)=>n+'.'+i
const chapters=names.map((_,n)=>n).slice(1)
const lessons=Object.entries(CH).flatMap(([n,array])=>array.map((lesson,i)=>({...lesson,id:n+'.'+(i+1),ch:+n,code:secNo(+n,i+1),url:'#learn/'+n+'.'+(i+1)})))
const mainLessons=lessons
const tasks=Object.entries(HW).flatMap(([c,list])=>list.map(t=>({...t,ch:+c,id:c+'-'+t.n,url:'#task/'+c+'-'+t.n})))
const byID=(id)=>lessons.find(s=>s.id===id)
const labs=lessons.filter(l=>LAB[l.id])
const terms=lessons.flatMap(l=>Object.entries(l.terms).map(([term,def])=>({term,def,l})))
const icons=(name,size=19)=>`<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[name]||''}</svg>`
const button=(act,ic,title,style='',text=false)=>`<button type="button" title="${title}" aria-label="${title}" data-act="${act}" class="${style}">${icons(ic)}${text?'<span>'+title+'</span>':''}</button>`
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const parser=markdownit({html:false,breaks:true,linkify:false})
const errors=[]
// Keep fractions in the SVG coordinate system so they scale with chart zoom.
function stackPlotFractions(root){
 for(const label of root.querySelectorAll('svg text')){
  const text=label.textContent
  if(label.children.length||!text.includes('/'))continue
  const matches=[...text.matchAll(/(\d+|a)\s*\/\s*(\d+|x|\(2y²\))/g)]
  if(!matches.length)continue
  label.setAttribute('aria-label',text.replace(/(\d+|a)\s*\/\s*(\d+|x|\(2y²\))/g,'$2 分之 $1'))
  label.replaceChildren()
  let pos=0
  for(const m of matches){
   const top=m[1],bottom=m[2].replace(/[()]/g,''),width=Math.max(top.length,bottom.length)+.5
   label.append(text.slice(pos,m.index))
   const span=(value,x,y,w)=>{
    const node=document.createElementNS(label.namespaceURI,'tspan')
    node.setAttribute('font-size','76%')
    node.setAttribute('dx',x*.62+'em')
    node.setAttribute('dy',y+'em')
    if(w){
     node.setAttribute('textLength',w*.62+'em')
     node.setAttribute('lengthAdjust','spacingAndGlyphs')
    }
    node.textContent=value
    label.append(node)
   }
   span(top,(width-top.length)/2,-.91,top.length)
   span('─'.repeat(Math.ceil(width)),-(width+top.length)/2,.8,width)
   span(bottom,-(width+bottom.length)/2,.83,bottom.length)
   span('\u200b',(width-bottom.length)/2,-.72)
   pos=m.index+m[0].length
  }
  label.append(text.slice(pos))
 }
}
// Let KaTeX parse the arguments, including grouped and nested expressions.
function typeset(expr,displayMode){
 const macros=state.comboC?{'\\binom':'{C_{#1}^{#2}}','\\tbinom':'{\\textstyle C_{#1}^{#2}}','\\dbinom':'{\\displaystyle C_{#1}^{#2}}'}:{}
 return katex.renderToString(expr.trim(),{displayMode,macros,throwOnError:true,trust:false,strict:'ignore',output:'htmlAndMathml'})
}
function combinationPicker(){
 return `<div class="combo-pick" role="group" aria-label="组合数写法">
 <span>组合数</span>
 <button type="button" data-combo="brackets" aria-pressed="${!state.comboC}" aria-label="组合数使用括号写法" title="括号写法，上方为总数，下方为选取数">
 <svg viewBox="0 0 32 30" aria-hidden="true"><path d="M10 3Q2 15 10 27M22 3Q30 15 22 27" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="16" y="12" text-anchor="middle">n</text><text x="16" y="25" text-anchor="middle">k</text></svg></button>
 <button type="button" data-combo="C" aria-pressed="${!!state.comboC}" aria-label="组合数使用 C 写法" title="C 写法，下标为总数，上标为选取数">
 <svg viewBox="0 0 32 30" aria-hidden="true"><text x="3" y="22" font-size="21">C</text><text x="20" y="12">k</text><text x="19" y="26">n</text></svg></button>
 </div>`
}
function setCombination(useC){
 if(!!state.comboC===useC)return
 state.comboC=useC
 persist()
 $$('[data-combo]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.combo==='C')===useC)))
 // The original TeX lives in the MathML annotation. Leave inputs and open steps intact.
 for(const node of $$('annotation[encoding="application/x-tex"]')){
  const expr=node.textContent
  if(!/\\[dt]?binom(?![A-Za-z])/.test(expr))continue
  const display=node.closest('.katex-display')
  const old=display||node.closest('.katex')
  const template=document.createElement('template')
  template.innerHTML=typeset(expr,!!display)
  const updated=template.content.firstElementChild
  old.replaceWith(updated)
  if(updated.clientWidth&&updated.scrollWidth>updated.clientWidth+3){
   updated.classList.add('long-equation')
   updated.title='点击放大公式'
  }
 }
 notify(useC?'已切换到 C 写法，n 在下，k 在上':'已切换到括号写法，n 在上，k 在下')
}
function md(x,block=false){
  const math=[]
  const raw=String(x??'').replace(/(\${1,2})([^$]+?)\1/g,(_,token,expr)=>{
    let d=token.length===2, html=''
    try{html=typeset(expr,d)}
    catch(e){errors.push([expr,e.message]);html=`<code class="error">${esc(expr)}</code>`}
    return '∯'+(math.push(html)-1)+'∯'
  })
  const out=block?parser.render(raw):parser.renderInline(raw)
  return out.replace(/∯(\d+)∯/g,(str,i)=>math[i]??str)
}
const prose=(s)=>`<div class="prose">${md(s,true)}</div>`
const taskGroups=Object.keys(HW).map(Number)
const stateKey='linear-notebook-7e-v1'
let state={learned:[],done:[],review:[],stars:[],notes:{},last:'',quiz:{},layout:'grid',large:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(stateKey)||'{}'))}catch{}
let active='',arg='',current=null,openChapter=0,group=0,taskFilter='all',tagFilter='',termCh=0,flashMode=false,flashIndex=0
const side=$('#sidebar'),topbar=$('#top'),main=$('#content'),overlay=$('#overlay')
let toastTimer
function notify(msg){let el=$('#toast');el.textContent=msg;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),2400)}
function persist(){try{localStorage.setItem(stateKey,JSON.stringify(state))}catch{notify('浏览器未允许保存，记录仅在本次页面中有效')}}
function toggle(key,x){if(state[key].includes(x))state[key]=state[key].filter(y=>y!==x);else state[key].push(x);persist()}
const dark=()=>document.documentElement.classList.contains('dark')
const learned=()=>mainLessons.filter(l=>state.learned.includes(l.id)).length
const topicLink=(id)=>{let l=byID(id);return l?`<a class="tag" href="${l.url}">${l.code} ${esc(l.title)} ${icons('arrow-up-right',14)}</a>`:''}
const quickLinks=[['home','layout-grid','学习总览'],['work','notebook-pen','同步练习'],['practice','shuffle','无限练习'],['atlas','layers','空间图册'],['labs','flask-conical','互动实验'],['terms','book-a','公式与术语'],['saved','bookmark','收藏与笔记']]
function sidebar(){
 const percent=Math.round(100*learned()/mainLessons.length)||0, scroll=$('.sidebody')?.scrollTop||0
 const here=active==='formula'?'terms':active==='task'?'work':active==='lab'?'labs':active
 side.innerHTML=`<div class="brand"><a href="#home"><img alt="" src="assets/mark.svg" width="35" height="35">线代手记</a>${button('toggle','panel-left-close','收起侧栏','bare')}</div>
 <div class="sidebody"><nav class="quick">${quickLinks.map(([h,i,t])=>`<a href="${h==='practice'?'practice.html':'#'+h}" class="${here===h?'active':''}">${icons(i,19)} ${t} ${h==='work'?'<small>'+tasks.length+'</small>':''}</a>`).join('')}</nav>
 <div class="toc-label">章节目录${button('collapse','list-tree','折叠章节','bare')}</div>
 <nav class="tree">${chapters.map(n=>`<button data-ch="${n}" aria-expanded="${openChapter===n}" class="${active==='learn'&&current?.ch===n?'in':''}"><em>${no(n)}</em><span>${n===3?'初等变换与线性方程组':esc(names[n])}</span>${icons('chevron-right',14)}</button>
 ${openChapter===n?`<div class="children">${lessons.filter(l=>l.ch===n).map(l=>`<a class="${l===current?'on':''}" href="${l.url}">${state.learned.includes(l.id)?icons('check',14):'<b></b>'}<span>${l.title}</span></a>`).join('')}</div>`:''}`).join('')}</nav></div>
 <div class="progress"><div><strong>学习进度</strong><b>${percent}%</b></div><meter value="${percent}" min="0" max="100" aria-label="学习进度"></meter><small>已完成 ${learned()} / ${mainLessons.length} 节</small></div>`
 $('.sidebody').scrollTop=scroll
 if(active==='learn')$('.children .on')?.scrollIntoView({block:'nearest'})
 else if(!openChapter)$('.sidebody').scrollTop=0
}
function header(){
 topbar.innerHTML=`${button('toggle','panel-left','切换侧栏','bare expandmenu')}
 <button class="searchbar" data-act="search">${icons('search',18)}<span>搜索知识点、公式或题号</span><kbd>Ctrl K</kbd></button>
 <div class="tools">${combinationPicker()}<button data-act="reader" class="source">${icons('book-open',18)}<span>章节对照</span></button><i></i>
 ${button('theme',dark()?'sun':'moon',dark()?'浅色模式':'深色模式','bare')}
 ${active==='learn'||active==='task'?button('font','a-large-small','切换字号','bare'):''}</div>`
}
function intro(name,desc,extra=''){return `<div class="screen-title"><div><h1>${name}</h1><p>${desc}</p></div>${extra}</div>`}
function chapterCards(){
 return `<div class="cards ${state.layout}">${chapters.filter(n=>!group||area(n)===group).map(n=>{
  let all=mainLessons.filter(l=>l.ch===n), next=all.find(l=>!state.learned.includes(l.id))||all[0],hw=HW[n]?.length, num=all.filter(l=>state.learned.includes(l.id)).length
  return `<a class="chapter" href="#learn/${next?.id||n+'.1'}">${art(n)}<span class="number">${chText(n)}</span>
  <div class="c-info"><strong>${esc(names[n])}</strong><small>${icons('book-open',15)}${counts[n]} 节${all.length>counts[n]?' + 附录':''}${hw?`<i></i>${icons('notebook-pen',14)}${hw} 道习题`:''}${num?`<i></i>已学 ${num} 节`:''}</small></div>
  <span class="enter">${icons('arrow-up-right',18)}</span></a>`
 }).join('')}</div>`
}
function home(){
 let last=byID(state.last),target=last||lessons[0]
 if(last&&state.learned.includes(last.id))target=mainLessons.slice(mainLessons.indexOf(last)+1).find(l=>!state.learned.includes(l.id))||mainLessons.find(l=>!state.learned.includes(l.id))||last
 const enter=last||state.startStep===3
 const reviewing=last&&state.quiz[target.id]===false
 main.innerHTML=`<section class="hero">
 <div class="paper"></div><canvas id="bell" aria-label="可拖动旋转的曲面和三个坐标轴"></canvas>
 <div class="hero-body"><div class="edition"><b></b> 同济大学 <i></i> 第七版同步</div>
 <h1>线性代数</h1>
 <p>${enter?(reviewing?'再试一次 ':target.ch===6?'选学 ':'接着学 ')+target.code+'　'+esc(target.title):'从数方格开始，分三步算出第一个行列式。'}</p>
 <div class="actions"><a class="primary" href="${enter?target.url+(reviewing?'/quiz':''):'#start'}">${reviewing?'重做自测':enter?'继续学习':state.startStep?'继续第一课':'零基础第一课'} ${icons('arrow-right',18)}</a>
 <a class="outline" href="${enter?'#start':target.url}">${enter?'入门回顾':'直达 1.1'}</a></div></div>
 <button class="change" data-act="surface" title="切换二次曲面" aria-label="切换二次曲面">${icons('rotate-cw',17)}</button></section>
 <section class="collection"><div class="collection-head"><h2>章节导览</h2><div class="layouts">${button('grid','layout-grid','网格视图',state.layout==='grid'?'selected':'')+button('list','list','列表视图',state.layout==='list'?'selected':'')}</div></div>
 <div class="group">${groups.map((s,i)=>`<button data-group="${i}" class="${i===group?'selected':''}">${s}</button>`).join('')}</div>
 <div id="gallery">${chapterCards()}</div></section>
 ${Atlas.promote()}
 <a class="extra-link" href="#lab/3.1">${icons('layers',22)}<div><strong>矩阵工作台 · 试一次高斯消元</strong><small>输入小矩阵，选择行或列操作，对照变换前后的公式。</small></div>${icons('arrow-right')}</a>
 <div class="credits">依同济大学数学科学学院编《工程数学 线性代数》第七版目录组织。独立编写，非官方配套。<a target="_blank" rel="noopener" href="https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=630508ea938b7cc2960ef14b">出版社书目</a> · <a href="https://github.com/youcharamahua/LinearAlgebraTeaching" target="_blank" rel="noopener">GitHub</a></div>`
 surfaceIndex=0
 mountain($('#bell'))
}
function crumb(items){
 return `<nav class="crumb"><a href="#home">学习总览</a>${items.map(([url,s])=>icons('chevron-right',14)+(url?`<a href="${url}">${esc(s)}</a>`:`<span>${esc(s)}</span>`)).join('')}</nav>`
}
function handy(l){
 return `<div class="handy"><button data-act="reader" class="plain">${icons('book-open',16)} 章节对照</button>${button('star','bookmark',state.stars.includes(l.url)?'已收藏':'收藏',state.stars.includes(l.url)?'bare starred':'bare')+button('note','square-pen',state.notes[l.url]?'查看笔记':'写笔记',state.notes[l.url]?'bare starred':'bare')}</div>`
}
function quiz(l){
 const [q,options]=l.quiz
 return `<section class="quiz" id="quiz" data-ref="${l.id}"><div class="subhead">${icons('circle-help',20)} 随堂自测</div>
 ${prose(q)}<div class="choices">${options.map((s,i)=>`<button data-choice="${i}"><b>${'ABCD'[i]}</b><span>${md(s)}</span></button>`).join('')}</div>
 <div class="feedback" aria-live="polite"></div></section>`
}
function quizChoose(b){
 const q=b.closest('.quiz'),l=byID(q.dataset.ref), answer=l.quiz[2],yes=+b.dataset.choice===answer
 q.querySelectorAll('.choices button').forEach(t=>t.classList.remove('bad'))
 b.classList.add(yes?'good':'bad')
 if(yes)q.querySelectorAll('.choices button').forEach(t=>t.disabled=true)
 const hint=COACH[l.id].hints[+b.dataset.choice-(+b.dataset.choice>answer?1:0)]
 const task=tasks.find(t=>t.refs[0]===l.id)
 const next=lessons[lessons.indexOf(l)+1]
 const revisit=overlay.open?`<a class="tag" href="${l.url}">回看小例子</a>`:'<button class="tag" data-jump="primer">回看小例子</button>'
 const proceed=overlay.open?button('random','shuffle','下一题','plain',true):
 `<a class="tag" href="${task.url}">练一题 · ${task.id}</a><button class="tag" data-act="complete-next">${state.learned.includes(l.id)?'':'学完并'}${next?'进入 '+next.code+(next.ch===6?'（选学）':''):'返回总览'}</button>`
 q.querySelector('.feedback').innerHTML=(yes?'<strong>答对了</strong>'+md(l.quiz[3]):'<strong class="wrong">再想想，直接改选即可</strong>'+md(hint)+`<details><summary>查看完整解释 ${icons('plus',15)}</summary>${prose(l.quiz[3])}</details>`)+`<div class="row">${yes?proceed:revisit}${button('retry','rotate-ccw','重新作答','plain',true)}</div>`
 q.querySelector('.feedback').scrollIntoView({block:'nearest'})
 state.quiz[l.id]=yes;persist()
}
function smallTask(t){
 return `<a href="${t.url}" class="item"><span class="seq">${t.ch} · ${pad(t.n)}</span><div><strong>${esc(t.title)}</strong><small>${t.tags.map(x=>md(x)).join('　')}</small></div>${state.done.includes(t.id)?icons('circle-check'):state.review.includes(t.id)?icons('rotate-ccw'):icons('chevron-right',17)}</a>`
}
const shortLesson=l=>`<a class="item" href="${l.url}"><b class="seq">${l.code}</b><div>${l.title}<small>${names[l.ch]}</small></div>${icons('chevron-right',17)}</a>`
function pager(arr,cur,task=false){
 let i=arr.indexOf(cur),prev=arr[i-1],next=arr[i+1],done=state[task?'done':'learned'].includes(cur.id)
 return `<div class="pager"><div class="finish"><button class="${done?'outline':'primary'}" data-act="finish">${icons(done?'circle-check':'check')} ${task?(done?'已掌握':'标记已掌握'):(done?'已学完':'标记学完')}</button>${task?button('review','rotate-ccw',state.review.includes(cur.id)?'取消再练':'稍后再练','outline',true):''}</div><div class="directions">
 ${prev?`<a href="${prev.url}">${icons('arrow-left',17)}${task?'上一题':'上一节'}<small>${prev.title}</small></a>`:'<span></span>'}
 ${next?`<a href="${next.url}">${task?'下一题':'下一节'}${icons('arrow-right',17)}<small>${next.title}</small></a>`:'<a href="#home">返回总览</a>'}</div></div>`
}
const atlasFor=id=>({'1.1':'volume','1.4':'volume','2.1':'planes','3.2':'spaces','3.3':'planes','4.1':'spaces','4.2':'volume','4.3':'spaces','4.4':'spaces','4.5':'planes','5.1':'projection','5.4':'projection','6.4':'spaces','6.5':'spaces'})[id]
function renderLearn(l){
 let related=tasks.filter(t=>t.refs.includes(l.id)).sort((a,b)=>Number(b.refs[0]===l.id)-Number(a.refs[0]===l.id)),parts=l.parts,otherLab=labs.find(x=>x.ch===l.ch)
 const coach=COACH[l.id]
 let toc=parts.map(([h],i)=>['s'+i,h])
 const atlasView=atlasFor(l.id)
 const labAfter=l.id==='1.1'?1:0
 if(LAB[l.id])toc.splice(labAfter+1,0,['experiment','互动实验'])
 toc.unshift(['primer','先看小例子'])
 toc.push(['example','算一算'],['quiz','随堂自测'],['insight','再推一步'],['gloss','本节术语'])
 if(related.length)toc.push(['attached','关联习题'])
 main.innerHTML=crumb([[null,chText(l.ch)+' · '+names[l.ch]],[null,l.title]])+`
 <div class="reading"><article><div class="chapter-meta"><span>${l.code}</span>${handy(l)}</div>
 <h1>${esc(l.title)}</h1><div class="lead">${md(l.lead)}</div>
 <section id="primer">${prose(coach.example)}
 <div class="prereq">${coach.refs.map(id=>id==='start'?'<a href="#start">零基础第一课 · 在方格纸上试试</a>':`<a href="#learn/${id}">复习 ${id} ${esc(byID(id).title)}</a>`).join('')}</div>
 <nav class="lesson-links" aria-label="本节快捷导航">${[['experiment','动手试'],['example','看例题'],['quiz',state.quiz[l.id]===false?'再做自测':'做自测'],['attached','练习']].map(([k,title])=>`<button data-jump="${k}">${title}</button>`).join('')}</nav></section>

 ${parts.map(([h,x],i)=>`<section class="lesson-block" id="s${i}"><h2>${md(h)}</h2>${prose(x)}</section>${i===labAfter?labBlock(l.id):''}`).join('')}
 <section class="example" id="example"><div class="subhead">${icons('pencil-line')} 算一算</div>${prose(l.example)}</section>
 <section class="tip"><div class="subhead">${icons('lightbulb')} 容易忽略的地方</div>${prose(l.tip)}</section>
 ${quiz(l)}
 <section id="insight"><h2>再推一步 · ${esc(l.insight.title)}</h2>${prose(l.insight.use+'\n\n$$'+l.insight.eq+'$$\n\n'+l.insight.reason)}
 ${l.id==='1.1'?`<details><summary>学过 5.1 后，回看二阶公式里的底和高 ${icons('plus',16)}</summary>${prose(String.raw`把 $u=(a,c)^T$ 逆时针转 $90^\circ$ 得到 $(-c,a)^T$。若 $u\ne0$，用它的单位方向与 $v=(b,d)^T$ 做内积，得到有向高 $\frac{ad-bc}{\sqrt{a^2+c^2}}$。乘回底长就得到 $ad-bc$。若 $u=0$，两边都为零。`)}</details>`:''}
 <div class="tags">${l.insight.links.map(topicLink).join('')}</div></section>
 <section id="gloss"><h2>本节术语</h2>${Object.entries(l.terms).map(([t,d])=>`<details><summary>${md(t)}${icons('plus',16)}</summary>${prose(d)}</details>`).join('')}</section>
 ${!LAB[l.id]&&otherLab?`<a class="extra-link" href="#lab/${otherLab.id}">${icons('flask-conical')}本章实验 · ${LAB[otherLab.id].title}${icons('arrow-right')}</a>`:''}
 ${atlasView?Atlas.promote(atlasView):''}
 ${related.length?`<section id="attached"><h2>关联习题 <small>${related.length}</small></h2>${related.map(smallTask).join('')}</section>`:''}
 ${pager(lessons,l)}</article>
 <aside class="outline-nav"><b>本节导航</b>${toc.map(([id,h])=>`<button data-jump="${id}">${md(h)}</button>`).join('')}${button('note','square-pen','写学习笔记','outline',true)}</aside></div>`
 runLab()

}
const starter=chapters.map(c=>CH[c].map((_,i)=>HW[c]?.find(t=>t.refs[0]===c+'.'+(i+1))?.n))
function work(){
 const filtered=tasks.filter(t=>(!Number(arg)||t.ch===Number(arg))&&(taskFilter==='all'||(taskFilter==='starter'?starter[t.ch-1]?.includes(t.n):taskFilter==='todo'?!state.done.includes(t.id):state[taskFilter].includes(t.id)))&&(!tagFilter||t.tags.includes(tagFilter)))
 const select=`<div class="row"><button class="outline" data-act="draw-task">${icons('shuffle')} 抽一题</button><select aria-label="习题状态" id="task-filter">${[['all','全部状态'],['starter','每节首题'],['todo','未掌握'],['done','已掌握'],['review','稍后再练']].map(([x,t])=>`<option value="${x}" ${taskFilter===x?'selected':''}>${t}</option>`).join('')}</select></div>`
 main.innerHTML=intro('同步练习',`本站原创 ${tasks.length} 题，已掌握 ${state.done.length} 题。先试着解题，卡住时逐步打开提示。`,select)+`
 <div class="practice-more"><button data-act="random" class="tag">${icons('circle-help',16)} 随机自测</button><a class="tag" href="practice.html">无限练习 · 每次生成新题 ${icons('arrow-up-right',16)}</a></div>
 <div class="filters">${[0,...taskGroups].map(i=>`<a href="#work/${i}" class="${i===(+arg||0)?'selected':''}">${i?number(i):'全部'} <small>${i?HW[i]?.length:tasks.length}</small></a>`).join('')}</div>
 ${tagFilter?`<button class="tag" data-act="clear-tag">${md(tagFilter)}${icons('x')}</button>`:''}
 ${filtered.length?taskGroups.map(n=>{
  let q=filtered.filter(t=>t.ch===n)
  return q.length?`<section class="panel"><h2>${number(n)}　${names[n]}</h2>${q.map(smallTask).join('')}</section>`:''
 }).join(''):empty('没有符合当前筛选条件的题目。','work','查看全部习题')}`
 const draw=$('[data-act=draw-task]')
 draw.disabled=!filtered.length
 draw.onclick=()=>goto(filtered[Math.floor(Math.random()*filtered.length)].url)
 $('#task-filter').onchange=e=>{taskFilter=e.target.value;work()}
}
function renderTask(t){
 const parts=[['从哪里入手',t.idea],['用到的知识和公式',t.law],...t.steps.map((x,i)=>['第 '+(i+1)+' 步',x]),['答案',t.answer],['结果核对',t.check]]
 main.innerHTML=crumb([['#work','同步练习'],['#work/'+t.ch,number(t.ch)],['','第 '+t.n+' 题']])+`
 <div class="reading"><article class="exercise"><div class="chapter-meta"><span>${number(t.ch)} · 第 ${t.n} 题</span>${handy(t)}</div>
 <h1>${esc(t.title)}</h1><div class="tags">${t.tags.map(x=>`<button class="tag" data-tag="${esc(x)}">${md(x)}</button>`).join('')}</div>
 <div class="paperframe"><div class="subhead">原创练习</div>${prose(t.question)}${t.promptDiagram||""}</div>
 <div class="row solve">
 <div class="derivation"><span aria-live="polite">本题有 ${t.steps.length} 步推导</span><progress aria-label="推导进度" value="0" max="${t.steps.length}"></progress></div>
 <button class="plain" data-act="back-step" hidden>上一步</button><button class="primary" data-act="step">${icons('lightbulb')} 给我提示</button><button class="outline" data-act="solve">查看完整解答</button></div>
 <div id="solution">${parts.map(([h,v],i)=>`<section hidden class="step ${i===parts.length-2?'answer':i===parts.length-1?'verify':''}"><h3>${h}</h3>${prose(v)}${i===parts.length-2&&t.diagram?t.diagram:""}</section>`).join('')}</div>
 <div id="links"><h2>回到相关知识</h2><div class="tags">${t.refs.map(topicLink).join('')}<a class="tag" href="#lab/${t.refs[0]}">${icons('flask-conical',15)} ${esc(LAB[t.refs[0]].title)}</a></div></div>
 ${pager(tasks,t,true)}</article>
 <aside class="outline-nav"><b>${number(t.ch)} · 题号</b><div class="numbers">${HW[t.ch].map(x=>`<a href="#task/${t.ch}-${x.n}" class="${t.n===x.n?'now':state.done.includes(t.ch+'-'+x.n)?'done':''}">${x.n}</a>`).join('')}</div>${button('note','square-pen','写解题笔记','outline',true)}</aside></div>`
 stackPlotFractions(main)
}
function reveal(all=false,back=false){
 const steps=$$('#solution .step'),total=steps.length,shown=total-$$('#solution .step[hidden]').length
 // Idea and rule precede the derivation. Answer and verification open as a pair.
 const count=back ? (shown===total?total-2:Math.max(0,shown-1))
    : all ? (shown===total?0:total)
    : shown>=total-2 ? total : shown+1
 steps.forEach((s,i)=>s.hidden=i>=count)
 const bar=$('.solve'),detail=$('#solution')
 if(!count)detail.before(bar)
 else detail.after(bar)
 const n=total-4,done=Math.max(0,Math.min(n,count-2))
 $('.derivation progress').value=done
 $('.derivation span').textContent=!count?`本题有 ${n} 步推导`:count===total?'已展开答案与核对':count<=2?(count===1?'解题思路':'所用公式')+' · 共 '+n+' 步':`已读到第 ${done} 步，共 ${n} 步`
 const next=$('[data-act="step"]')
 next.hidden=count===total
 next.innerHTML=icons('lightbulb')+(!count?'给我提示':count===1?'看所用公式':count>=total-2?'查看答案与核对':`看第 ${done+1} 步`)
 $('[data-act="back-step"]').hidden=!count
 $('[data-act="solve"]').textContent=count===total?'收起讲解':'查看完整解答'
 for(const section of steps.slice(shown,count)){
  for(const el of section.querySelectorAll('.katex-display, .prose .katex:not(.katex-display>.katex)')){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+3){el.classList.add('long-equation');el.title='点击放大公式'}
  }
 }
 const anchor=count===0?bar:steps[back?count-1:shown]
 const rect=anchor.getBoundingClientRect()
 if(rect.top<80||rect.bottom>innerHeight-80||bar.getBoundingClientRect().bottom>innerHeight&&!all)
  anchor.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:count?'start':'center'})
}
const empty=(s,h='home',b='返回总览')=>`<div class="empty">${icons('notebook-text',34)}<p>${s}</p><a class="outline" href="#${h}">${b} ${icons('arrow-right')}</a></div>`
function labHome(){
 main.innerHTML=intro('互动实验',`${labs.length} 个可以动手的数学实验。先预测，再调参数，看看直觉准不准。另有四个可旋转的空间图景。`)+Atlas.promote()+
 chapters.map(n=>{
  let rows=labs.filter(l=>l.ch===n)
  return !rows.length?'':`<section class="panel lab-chapter">${art(n)}<div><h2>${chText(n)} ${names[n]}</h2>
  ${rows.map(l=>`<a href="#lab/${l.id}" class="item"><span class="seq">${l.code}</span><div>${md(LAB[l.id].title)}</div>${icons('play',16)}</a>`).join('')}</div></section>`
 }).join('')
}
function labPage(l){
 const atlasView=atlasFor(l.id)
 const next=labs[(labs.indexOf(l)+1)%labs.length]
 main.innerHTML=crumb([['#labs','互动实验'],['',l.code+' '+l.title]])+`<div class="medium">${labBlock(l.id)}
 ${atlasView?Atlas.promote(atlasView):''}
 <div class="directions"><a href="${l.url}">${icons('book-open')} 回到讲义<small>${l.title}</small></a><a href="#lab/${next.id}">下一个实验 ${icons('arrow-right')}<small>${md(LAB[next.id].title)}</small></a></div></div>`
 runLab()
}
function termsHome(){
 main.innerHTML=intro('公式与术语',`${terms.length} 条分节释义。可以按章节筛选，也可以遮住解释，用卡片回想定义。`,button('flash',flashMode?'list':'layers',flashMode?'列表阅读':'记忆卡片','outline',true))+`
 <div class="modes"><a class="on" href="#terms">术语词典</a><a href="#formula">公式速览</a></div>
 <div class="term-tools"><label>${icons('search')}<input id="term-q" type="search" placeholder="输入术语或定义" aria-label="搜索术语"></label><select id="term-ch" aria-label="按章节筛选"><option value="0">全书</option>${chapters.map(n=>`<option value="${n}" ${termCh===n?'selected':''}>${chText(n)}</option>`).join('')}</select></div><div id="definitions"></div>`
 $('#term-ch').onchange=e=>{termCh=+e.target.value;flashIndex=0;termResults()}
 $('#term-q').oninput=()=>{flashIndex=0;termResults()}
 termResults()
}
const norm=s=>s.toLowerCase().replace(/\s+/g,'')
function termResults(){
 const list=terms.filter(t=>(!termCh||termCh===t.l.ch)&&norm(t.term+t.def).includes(norm($('#term-q').value)))
 const panel=$('#definitions')
 if(!list.length){panel.innerHTML=empty('没有匹配的术语，请换个词或章节再试。');return}
 if(flashMode){
  flashIndex=(flashIndex+list.length)%list.length
  const {term,def,l}=list[flashIndex]
  panel.innerHTML=`<div class="panel flash"><small>${flashIndex+1} / ${list.length}</small><h2>${md(term)}</h2><button class="primary" data-act="flip">查看释义</button><div hidden class="definition">${prose(def)}${topicLink(l.id)}</div></div><div class="row center">${button('prev-card','arrow-left','上一张','outline',true)}${button('mix-card','shuffle','随机','outline',true)}${button('next-card','arrow-right','下一张','outline',true)}</div>`
 }else panel.innerHTML=`<div class="panel terms">${list.map(({term,def,l})=>`<details><summary>${md(term)}<small>${l.code} · ${l.title}</small>${icons('plus',17)}</summary><div class="def" data-idx="${terms.findIndex(z=>z.l===l&&z.term===term)}"></div></details>`).join('')}</div>`
 $$('.terms details').forEach(t=>t.ontoggle=()=>{
  let p=t.querySelector('.def'),d=terms[p.dataset.idx];if(t.open&&!p.innerHTML)p.innerHTML=prose(d.def)+topicLink(d.l.id)
 })
}
function saved(){
 let list=[...lessons,...tasks].filter(x=>state.stars.includes(x.url)||state.notes[x.url])
 let mistakes=lessons.filter(l=>state.quiz[l.id]===false)
 main.innerHTML=intro('收藏与笔记','记录保存在当前浏览器，可随时回到对应的章节或习题。')+
 (mistakes.length?`<section class="panel"><h2>待复习的随堂自测</h2>${mistakes.map(l=>shortLesson({...l,url:l.url+'/quiz'})).join('')}</section>`:'')+
 (list.length?list.map(x=>`<section class="panel saved">${x.n?smallTask(x):shortLesson(x)}${state.notes[x.url]?prose(state.notes[x.url]):''}${state.stars.includes(x.url)?'<small>已收藏</small>':''}</section>`).join(''):empty('在讲义或习题里点收藏图标，或者写下你的第一篇笔记。','learn/1.1','阅读讲义'))
}
const searchItems=[
 ['#start','零基础第一课 · 在方格纸上算面积','入门','行列式 向量 坐标 读图 转置 数方格','book-open'],
 ...Atlas.tabs.map(([key,title,desc])=>['#atlas/'+key,title,'空间图册',desc+(key==='spaces'?'行空间 列空间 左零空间 核 零空间 正交补':''),'layers']),
 ...lessons.map(l=>[l.url,l.code+' '+l.title,names[l.ch],l.lead+COACH[l.id].example+JSON.stringify(l.parts)+JSON.stringify(l.insight)+l.example,'book-open']),
 ...tasks.map(t=>[t.url,number(t.ch)+' 第'+t.n+'题 · '+t.title,t.tags.join('、'),t.id+' '+t.ch+'.'+t.n+' '+t.law+t.idea+t.question,'notebook-pen']),
 ...FORMULAS.map(([id,name,eq,use],i)=>['#formula/'+i,name,'公式 · '+id+' '+byID(id).title,eq+use,'sigma']),
 ...terms.map((t,i)=>[t.l.url+'/t'+i,t.term,t.l.code+' '+t.l.title,t.def,'book-a']),
 ...labs.map(l=>['#lab/'+l.id,LAB[l.id].title,'实验 · '+l.title,LAB[l.id].intro,'flask-conical'])
]
function searchResult(){
 let value=norm($('#query').value),list=$('#results')
 let hit=searchItems.map(([url,title,desc,text,ic])=>{
  const label=norm(title)
  let score=!value?Number(!url.startsWith('#learn')):label===value?10:label.includes(value)?8:norm(desc).includes(value)?5:norm(text).includes(value)?2:0
  if(url.startsWith('#learn')&&url.slice(7)===value)score=12
  if(url.startsWith('#task')&&[url.slice(6),'第'+url.split('-')[1]+'题',url.split('-')[1]].includes(value))score=11
  return {score,html:()=>`<a class="item" href="${url}">${icons(ic)}<div>${md(title)}<small>${md(desc)}</small></div>${icons('arrow-up-right',16)}</a>`}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 list.innerHTML=value?(hit.length?`<small>找到 ${hit.length} 条${hit.length>60?'，显示前 60 条':''}</small>`+hit.slice(0,60).map(x=>x.html()).join(''):'<p>没找到相关内容。可以试试“正交投影”或“3-4”。</p>'):'<small>快速前往</small>'+['左零空间','正交投影','基变换','特征向量','第一章 第3题','3-4','高斯消元'].map(x=>`<button class="tag" data-query="${x}">${x}</button>`).join('')
}
function pop(html,mode='normal'){
 overlay.className=mode;overlay.innerHTML=html
 if(!overlay.open)overlay.showModal()
 overlay.scrollTop=0
}
const closeBtn=()=>button('close','x','关闭','bare')
function search(){
 pop(`<div class="searchline">${icons('search',21)}<input type="search" id="query" placeholder="搜索概念、公式或题号，例如 3-4" aria-label="全站搜索">${closeBtn()}</div><div id="results"></div>`,'searchbox')
 $('#query').focus();$('#query').oninput=searchResult;searchResult()
}
let zoom=1,bookURL=''
function reader(){
 const l=current?.refs?byID(current.refs[0]):current
 pop(`<div class="dialog-title"><strong>第七版 · 章节对照</strong>${closeBtn()}</div><div class="prose">
 <p>同济大学数学科学学院编《工程数学 线性代数》第七版，高等教育出版社，ISBN 978-7-04-059293-1。</p>
 <p>${l?chText(l.ch)+' · '+names[l.ch]+'　'+topicLink(l.id):'前五章为主线，第六章为选学。'}</p>
 <p>六章 30 节的标题和顺序已与<a href="https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=630508ea938b7cc2960ef14b" target="_blank" rel="noopener">高教社公开目录</a>及<a href="https://www.yuntaigo.com/book.action?recordid=bmxob3premM5Nzg3MDQwNTkyOTMx" target="_blank" rel="noopener">新华书店书目</a>核对。讲解、实验、题目和编号均由本站独立设计，未逐页核对原书正文及课后题。建议按章、节标题对照阅读。</p>
 <p>选择你有权使用的本地 PDF，文件只在本浏览器中打开。</p>
 <input type="file" id="bookfile" aria-label="选择本地教材" accept="application/pdf,.pdf">
 <p><label>PDF 实际页序 <input id="offset" type="number" min="1" max="9999" value="1"></label></p></div>
 <a class="primary" id="booklink" target="_blank" rel="noopener" hidden>打开对应页</a>`)
 function refresh(){
   let page=Math.min(9999,Math.max(1,Math.floor(Number($('#offset').value)||1)))
   const link=$('#booklink')
   link.hidden=!bookURL
   link.href=bookURL+'#page='+page
   link.textContent='打开 PDF 第 '+page+' 页'
 }
 $('#bookfile').onchange=e=>{
   const file=e.target.files[0]
   if(!file)return
   if(bookURL)URL.revokeObjectURL(bookURL)
   bookURL=URL.createObjectURL(file)
   refresh()
 }
 $('#offset').oninput=refresh
 refresh()
}
function resizeScan(){
 const el=$('.imagewrap img,.imagewrap svg')
 el.style.width=el.tagName==='svg'?`max(${100*zoom}%,${520*zoom}px)`:Math.round(100*zoom)+'%'
}
function note(){
 pop(`<div class="dialog-title"><strong>${icons('square-pen')} ${esc(current.title)}</strong>${closeBtn()}</div><textarea placeholder="记录你的想法，支持 Markdown 和 $公式$" id="memo" aria-label="学习笔记"></textarea><div id="preview"></div><div class="footnote"><small>笔记保存在本浏览器</small><button class="primary" data-act="save">保存笔记</button></div>`)
 let t=$('#memo');t.value=state.notes[current.url]||''
 t.oninput=()=>$('#preview').innerHTML=prose(t.value)
 t.oninput();t.focus()
}
function formulaHome(){
  const item=FORMULAS[Number(arg)], currentCh=item?byID(item[0]).ch:0
  main.innerHTML=intro('公式与术语',`${FORMULAS.length} 条常用公式，先看使用条件，再回到教材对应的小节。`)+
   `<div class="modes"><a href="#terms">术语词典</a><a class="on" href="#formula">公式速览</a></div>
   <div class="term-tools"><label>${icons('search')}<input id="form-q" type="search" placeholder="查公式、题型或适用条件" aria-label="搜索公式"></label>
   <select id="form-ch" aria-label="按章节筛选"><option value="0">全书</option>${chapters.map(n=>`<option value="${n}" ${currentCh===n?'selected':''}>${chText(n)}</option>`).join('')}</select></div><div class="form-list"></div>`
  function render(){
    const q=norm($('#form-q').value),n=Number($('#form-ch').value)
    $('.form-list').innerHTML=FORMULAS.map(([id,name,eq,use],i)=>{
      const l=byID(id)
      if((n&&l.ch!==n)||!norm([id,name,eq,use,l.title].join(' ')).includes(q))return ''
      return `<section class="panel form-row" id="f-${i}"><h2>${esc(name)}</h2>${md('$$'+eq+'$$')}<p>${md(use)}</p>${topicLink(id)}</section>`
    }).join('')||empty('没有匹配的公式。可换个关键词或章节再试。')
  }
  render()
  $('#form-q').oninput=render
  $('#form-ch').onchange=render
}
let recentQuiz=''
function randomQuiz(){
 const pool=mainLessons.filter(l=>l.id!==recentQuiz)
 const l=pool[Math.floor(Math.random()*pool.length)];recentQuiz=l.id
 pop(`<div class="dialog-title"><strong>随机练习 · ${chText(l.ch)}</strong>${closeBtn()}</div>${quiz(l)}<div class="footnote">${topicLink(l.id)}${button('random','shuffle','换一道','plain',true)}</div>`,'random')
}
function route(){
 if(window.meshSize)window.meshSize.disconnect()
 if(overlay.open)overlay.close()
 document.body.classList.remove('show-side')
 ;[active,arg]=location.hash.slice(1).split('/')
 active=active||'home';current=null
 if(active==='learn'||active==='lab')current=byID(arg)
 if(active==='task')current=tasks.find(t=>t.id===arg)
 if(!current&&['learn','lab','task'].includes(active))active='home'
 if(active==='learn'){
  openChapter=current.ch
  state.last=current.id;persist()
 }else openChapter=0
 document.body.classList.toggle('large',state.large)
 header();sidebar()
 switch(active){
 case 'start':firstLesson();break
 case 'learn':renderLearn(current);break
 case 'work':work();break
 case 'task':renderTask(current);break
 case 'terms':termsHome();break
 case 'formula':formulaHome();break
 case 'saved':saved();break
 case 'lab':labPage(current);break
 case 'labs':labHome();break
 case 'atlas':Atlas.open(arg);break
 default:home()
 }
 main.focus({preventScroll:true});window.scrollTo(0,0)
 if(active==='learn'||active==='task'){
   const where=location.hash
   document.fonts.ready.then(()=>{
    if(location.hash!==where)return
    for(const el of main.querySelectorAll('.katex-display,.prose .katex:not(.katex-display>.katex)')){
     if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3){
       el.classList.add('long-equation');el.title='点击放大公式'
     }
    }
   })
 }
 if(active==='formula'&&arg!==undefined)$('#f-'+Number(arg))?.scrollIntoView({block:'center'})
 const fragment=location.hash.split('/')[2]
 if(active==='learn'&&fragment==='quiz')$('#quiz').scrollIntoView({block:'start'})
 if(active==='learn'&&fragment?.startsWith('t')){
  const t=terms[Number(fragment.slice(1))]
  if(t?.l===current){
   const el=$$('#gloss details')[Object.keys(current.terms).indexOf(t.term)]
   if(el){el.open=true;el.scrollIntoView({block:'center'})}
  }
 }
 document.title=(current?.title||(active==='formula'?'公式速览':active==='start'?'零基础第一课':'')||quickLinks.find(x=>x[0]===active)?.[2]||'线性代数')+' · 线代手记'
}
function goto(url){
 if(url===location.hash)route()
 else location.hash=url
}
let surfaceIndex=0
const surfaceValues=surfaces
function click(e){
 const b=e.target.closest('button,a')
 if(!b){
  const eq=e.target.closest('.long-equation')
  if(eq&&!overlay.open){
   pop(`<div class="dialog-title"><strong>查看公式</strong>${closeBtn()}</div><div class="bigeq">${eq.outerHTML}</div>`,'mathzoom')
   return
  }
  return}
 const d=b.dataset
 if(b.tagName==='A'){
  if(overlay.contains(b))overlay.close()
  let url=b.getAttribute('href')
  if(url==='#work'||(url?.startsWith('#work/')&&active!=='work')){taskFilter='all';tagFilter=''}
  if(url==='#terms')flashMode=false
  if(url==='#content'){e.preventDefault();main.focus();return}
  if(url===location.hash&&!e.ctrlKey&&!e.metaKey){e.preventDefault();route()}
  return
 }
 if(d.ch){openChapter=openChapter===+d.ch?0:+d.ch;sidebar();if(openChapter)document.querySelector('.children')?.scrollIntoView({block:'nearest'});return}
 if(d.combo){setCombination(d.combo==='C');return}
 if(d.choice!==undefined){quizChoose(b);return}
 if(d.tag){tagFilter=d.tag;taskFilter='all';goto('#work/0');return}
 if(d.jump){document.getElementById(d.jump).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}

 if(d.query){$('#query').value=d.query;searchResult();$('#query').focus();return}
 if(d.group!==undefined){
  group=+d.group;$$('[data-group]').forEach(x=>x.classList.toggle('selected',x===b))
  $('#gallery').innerHTML=chapterCards();return
 }
 let act=d.act
 switch(act){
 case 'grid':case 'list':
  state.layout=act;persist();$$('.layouts button').forEach(x=>x.classList.toggle('selected',x===b));$('#gallery').innerHTML=chapterCards();break
 case 'surface':{
  let val=surfaceValues[++surfaceIndex%3];mountain($('#bell'),val);notify('切换曲面 · '+surfaceValues[surfaceIndex%3].name+'');break
 }
 case 'toggle':document.body.classList.toggle(innerWidth<=960?'show-side':'hide-side');break
 case 'collapse':openChapter=0;sidebar();break
 case 'reader':zoom=1;reader();break
 case 'graph-zoom':{
  const svg=$('.graph svg').outerHTML
  zoom=1.25
  pop(`<div class="readbar"><strong>查看图表</strong>${button('out','zoom-out','缩小','bare')+button('in','zoom-in','放大','bare')+closeBtn()}</div><div class="imagewrap chart-zoom">${svg}</div>`,'reader crop')
  resizeScan();break
 }


 case 'in':zoom=Math.min(3,zoom+.25);resizeScan();break
 case 'out':zoom=Math.max(.5,zoom-.25);resizeScan();break
 case 'theme':{
  document.documentElement.classList.add('changing')
  document.documentElement.classList.toggle('dark')
  try{localStorage.setItem('algebra-theme',dark()?'dark':'light')}catch{}
  header()
  if($('#bell'))mountain($('#bell'),surfaceValues[surfaceIndex%3])
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('changing')))
  break
 }
 case 'font':state.large=!state.large;document.body.classList.toggle('large',state.large);persist();break
 case 'random':randomQuiz();break
 case 'complete-next':{
  if(!state.learned.includes(current.id))toggle('learned',current.id)
  goto(lessons[lessons.indexOf(current)+1]?.url||'#home');break
 }
 case 'retry':{
  let q=b.closest('.quiz');q.outerHTML=quiz(byID(q.dataset.ref));break
 }
 case 'star':toggle('stars',current.url);$('.handy').outerHTML=handy(current);notify(state.stars.includes(current.url)?'已加入收藏':'已取消收藏');break
 case 'note':note();break
 case 'save':state.notes[current.url]=$('#memo').value.trim();overlay.close();$('.handy').outerHTML=handy(current);notify('笔记已保存');persist();break
 case 'search':search();break
 case 'close':overlay.close();break
 case 'finish':case 'review':{
  let task=active==='task',key=act==='review'?'review':task?'done':'learned'
  if(task){let other=key==='done'?'review':'done';state[other]=state[other].filter(x=>x!==current.id)}
  toggle(key,current.id)
  $('.pager').outerHTML=pager(task?tasks:lessons,current,task);sidebar()
  notify(state[key].includes(current.id)?key==='review'?'已加入稍后再练':task?'已标记掌握':'已记录学习进度':'已取消标记')
  break
 }
 case 'back-step':reveal(false,true);break
 case 'step':reveal();break
 case 'solve':reveal(true);break
 case 'clear-tag':tagFilter='';work();break
 case 'flash':{
  const q=$('#term-q').value
  flashMode=!flashMode;flashIndex=0;termsHome();$('#term-q').value=q;termResults();break
 }
 case 'prev-card':case 'next-card':case 'mix-card':flashIndex+=act==='prev-card'?-1:act==='mix-card'?1+Math.floor(Math.random()*127):1;termResults();break
 case 'flip':$('.definition').hidden=false;b.hidden=true;break
 }
}
overlay.addEventListener('click',e=>{if(e.target===overlay){
 const r=overlay.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close()
}})
document.querySelector('.veil').onclick=()=>document.body.classList.remove('show-side')
document.addEventListener('keydown',e=>{
 const input=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
 if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(!input&&e.key==='/')){
   e.preventDefault();if(!overlay.open)search()
 }
 if(e.key==='Escape')document.body.classList.remove('show-side')
 if(overlay.open&&$('#query')&&e.key==='Enter')$('#results a')?.click()
})
document.addEventListener('click',click)
window.addEventListener('hashchange',route)
route()
