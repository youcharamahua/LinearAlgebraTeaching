'use strict'
function firstLesson(){
 const steps=[
  {title:'读懂一根箭头',text:'方格纸上的出发点叫原点 $O$。从这里出发，向右为正，向上为正。一根箭头表示一次移动，叫作**向量**。先记左右，再记上下。',
   question:'绿箭头 $u$ 的移动怎样记？',options:['$(0,2)$','$(2,0)$','$(2,3)$'],ok:1,
   replies:['你写的是向上 2 格。先数绿箭头向右走了几格。','向右 2 格，上下没动，记作 $(2,0)$。橙箭头 $v$ 只向上 3 格，记作 $(0,3)$。','这是右上角的位置。只看绿箭头的尖端，它离底边有几格？']},
  {title:'把两根箭头写成两列',text:'每根箭头占一竖列，上面写向右几格，下面写向上几格。把 $u$ 放左列、$v$ 放右列，就得到两行两列的数表，叫**矩阵**。',
   question:'每个小方格面积为 1。阴影面积是多少？',options:['$5$','$10$','$6$'],ok:2,
   replies:['底加高得到两条边的总长。试着一行一行数方格。','这是四条边的总长。面积要数里面的小方格。','每行有 2 格，共 3 行，面积是 $2\\times3=6$。这次用数表也能算出面积。']},
  {title:'斜着画也能算面积',text:'让两条边倾斜。数表两侧的竖线表示要算一个数，叫**行列式**。先算左上乘右下，再减去右上乘左下。这个数的绝对值（去掉负号）就是平行四边形的面积。',
   question:'这次的行列式是多少？',options:['$5$','$6$','$7$'],ok:0,
   replies:['$2\\times3-1\\times1=5$。这里结果是正数，面积为 5 个小方格。','左上乘右下是 6，还要减去另一条对角线上两个数的积。','两条对角线都找对了。把第二个乘积从第一个中减掉。']}
 ]
 let step=Number.isInteger(state.startStep)?Math.max(0,Math.min(3,state.startStep)):0
 main.innerHTML=crumb([['','零基础第一课']])+`<article class="first-class medium"><div class="first-top"><strong>零基础第一课</strong><a href="#learn/1.1">直接进入 1.1 ${icons('arrow-right',15)}</a></div><div id="first-body"></div></article>`
 const body=$('#first-body')
 function diagram(u,v){
  const f=([x,y])=>[78+45*x,227-45*y],o=f([0,0]),end=f(plus(u,v))
  const svg=poly([o,f(u),end,f(v)],det2(u,v)<0?'#ffd6bf':'#c5ede3')+
   seq(7,i=>line(f([i-1,-.5]),f([i-1,4.8]),'#93b8b655')+line(f([-.7,i-1]),f([5.7,i-1]),'#93b8b655'))+
   line([46,227],[342,227])+line([78,258],[78,10])+label([60,249],'O')+label([337,250],'右')+label([55,23],'上')+
   seq(4,i=>label([123+i*45,250],i+1,grey,15)+label([59,187-45*i],i+1,grey,15))+
   line(f(u),end,orange,2,'5 4')+line(f(v),end,green,2,'5 4')+arrow(o,f(u),green,'u')+arrow(o,f(v),orange,'v')
  const entry=i=>String.raw`\color{#007569}${u[i]}&\color{#b84d11}${v[i]}`
  const env=step===1?'pmatrix':'vmatrix'
  const columns=typeset(String.raw`\begin{${env}}${entry(0)}\\${entry(1)}\end{${env}}`,false)
  return `<figure><svg viewBox="0 0 380 270" role="img" aria-label="方格纸，绿箭头向右 ${u[0]} 格向上 ${u[1]} 格，橙箭头向右 ${v[0]} 格向上 ${v[1]} 格">${svg}</svg>${step?`<figcaption>${columns}<span>${step===1?'左列 u，右列 v':'左上 × 右下 − 右上 × 左下'}</span></figcaption>`:''}</figure>`
 }
 function render(){
  const done=step===3,s=steps[Math.min(2,step)]
  const exercise=done?
    `<p>面积是 5，交换左右两列，图形会变小吗？试着对调箭头，再让它们落在一条直线上。</p>
     <div class="first-options">${['原图','交换两列','压到一条线'].map((name,i)=>`<button data-viewpoint="${i}">${name}</button>`).join('')}</div><div id="first-result" role="status"></div>
     <div class="first-next"><a class="primary" href="#learn/1.1">进入 1.1 · 行列式 ${icons('arrow-right',16)}</a><button class="plain" data-first="0">重做第一课</button></div>`:
    `${prose(s.text)}<p class="first-q">${md(s.question)}</p>
     <div class="first-options">${s.options.map((label,i)=>`<button data-try="${i}">${md(label)}</button>`).join('')}</div>
     <div id="first-result" role="status"></div><div class="first-next"><button data-first="${step+1}" class="primary" hidden>${step===2?'试试交换两列':'下一步'} ${icons('arrow-right',16)}</button>${step?`<button class="plain" data-first="${step-1}">上一步</button>`:''}</div>`
  body.innerHTML=`<div class="first-progress" role="progressbar" aria-label="第一课已完成步数" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${step}">${seq(3,i=>`<i class="${step>i?'past':step===i?'now':''}"></i>`)}</div>
   <h1 tabindex="-1">${done?'算出来了！再看一次方向':(step+1)+' · '+s.title}</h1>
   <div class="first-pair"><div id="first-figure">${step<2?diagram([2,0],[0,3]):diagram([2,1],[1,3])}</div><div>${exercise}</div></div>`
  if(done)compare(0)
 }
 function compare(i){
  const [u,v]=[[[2,1],[1,3]],[[1,3],[2,1]],[[2,1],[1,.5]]][i]
  $('#first-figure').innerHTML=diagram(u,v)
  $$('[data-viewpoint]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  $('#first-result').innerHTML=md(`$${u[0]}\\times ${v[1]}-${v[0]}\\times ${u[1]}=${det2(u,v)}$。`+['从绿箭头转向橙箭头，沿较小角逆时针转，结果为正，面积是 5。','两条边还是原来的两条边，方向顺序反了。行列式变号，面积仍是 5。','橙箭头只有绿箭头的一半长，两条边叠在一起，高为 0，面积也为 0。'][i])
 }
 body.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.first!==undefined){
   step=+b.dataset.first
   render()
   $('h1').focus({preventScroll:true})
   window.scrollTo(0,0)
  }else if(b.dataset.viewpoint!==undefined)compare(+b.dataset.viewpoint)
  else if(b.dataset.try!==undefined){
   const s=steps[step],i=+b.dataset.try,ok=i===s.ok
   $$('[data-try]').forEach(t=>{t.className=t===b?(ok?'right':'wrong'):'';t.disabled=ok})
   $('#first-result').innerHTML=`<strong>${ok?'答对了。':'再试试。'}</strong>${md(s.replies[i])}`
   if(ok){
    state.startStep=Math.max(step+1,state.startStep||0);persist()
    $('.first-next .primary').hidden=false
    $('.first-progress').setAttribute('aria-valuenow',step+1)
    $$('.first-progress i')[step].className='past'
   }
   $('.first-next').scrollIntoView({block:'nearest'})
  }
 }
 render()
}
