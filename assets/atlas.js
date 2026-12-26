'use strict'
// Independent 3-D scenes; all points are generated in world coordinates before projection.
const Atlas=(()=>{
 const e=[[1,0,0],[0,1,0],[0,0,1]],zero=[0,0,0],shade='#384f53'
 const sum=arr=>arr.reduce(plus,zero),comb=(base,x)=>sum(base.map((v,i)=>times(x[i],v)))
 const unit=v=>times(1/Math.hypot(...v),v)
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const colors=[green,orange,blue,purple]
 const yRange=(name,start=0,n=2,step=.25)=>[name,-n,n,step,start]
 const texList=arr=>arr.map(x=>fmt(x)).join(', ')
 const ortho=n=>{
  const u=unit(cross(n,Math.abs(n[2])>.85?e[0]:e[2]))
  return [u,cross(n,u)]
 }
 function scene(az,el,size=3.8){
  const o=[240,166],s=150/size,f=v=>plus(o,times(s,project(v,az,el).slice(0,2)))
  let bg='',planeArt='',vectors='',texts=''
  for(let i=0;i<3;i++){
   const t=times(.88*size,e[i])
   bg+=line(f(times(-1,t)),f(t),'#91a6ab',1.2,'4 4')
   const [x,y]=f(t)
   bg+=label([x+(x>240?10:-9),y-5],'xyz'[i],grey,15)
  }
  function segment(a,b,color=shade,w=2,dash=''){
   vectors+=line(f(a),f(b),color,w,dash)
  }
  function point(p,name,color=blue,dx=10,dy=-13){
   let [x,y]=f(p)
   vectors+=disc([x,y],color,6)
   if(name)texts+=label([Math.max(16,Math.min(464,x+dx)),Math.max(16,Math.min(324,y+dy))],name,color,18)
  }
  function vector(p,name,color=green,a=zero){
   vectors+=arrow(f(a),f(p),color,name)
  }
  function plane(u,v,p=zero,color=green,width=2.3){
   const g=(x,y)=>f(plus(p,plus(times(width*x,u),times(width*y,v))))
   planeArt+=poly([g(-1,-1),g(1,-1),g(1,1),g(-1,1)],color+'22',color,1.3)
   for(let i=-.8;i<=.81;i+=.2)planeArt+=line(g(i,-1),g(i,1),color+'55',.9)+line(g(-1,i),g(1,i),color+'55',.9)
  }
  function subspace(basis,color){
   if(!basis.length){vectors+=disc(o,color,5);return}
   if(basis.length===1)return segment(times(-2.85,basis[0]),times(2.85,basis[0]),color,3)
   if(basis.length===2)return plane(...basis,zero,color)
   for(let a of [-1.6,1.6])for(let b of [-1.6,1.6])for(let i=0;i<3;i++){
    const p=plus(times(a,basis[(i+1)%3]),times(b,basis[(i+2)%3]))
    segment(minus(p,times(1.6,basis[i])),plus(p,times(1.6,basis[i])),color,1.6)
   }
  }
  function face(points,color,alpha='26'){planeArt+=poly(points.map(f),color+alpha,color,1.4)}
  function render(caption){
   return `<svg viewBox="0 0 480 334" aria-label="${caption}" role="img">${bg}${planeArt}${disc(o,shade,3.6)}${vectors}${texts}</svg>`
  }
  return {point,vector,segment,plane,subspace,face,render}
 }
 const tag=(name,c)=>`<span><b style="--key:${c}"></b>${name}</span>`
 const pane=(title,svg,legend)=>`<section class="spacepane"><header>${title}</header>${svg}<footer>${legend}</footer></section>`
 const u=[[1,0,0],[0,.8,.6],[0,-.6,.8]],v=[[.6,0,.8],[0,1,0],[-.8,0,.6]]
 const subnames=['原点','直线','平面','整个三维空间']
 function spaces([r,a,b,c,h],az,el){
  const s=scene(az,el),t=scene(az,el)
  const coef=[a,b,c],lam=[1.5,1,.5].map((x,i)=>i<r?x:0)
  const x=comb(u,coef),p=comb(u,coef.map((w,i)=>i<r?w:0)),q=minus(x,p)
  const y=comb(v,coef.map((w,i)=>lam[i]*w)),right=r<3?plus(y,times(h,v[r])):y
  const A=e.map((_,i)=>e.map((_,j)=>sum(u.map((row,k)=>times(lam[k]*row[j],v[k])))[i]))
  s.subspace(u.slice(0,r),green);s.subspace(u.slice(r),orange)
  t.subspace(v.slice(0,r),green);t.subspace(v.slice(r),orange)
  if(Math.hypot(...p)>.001&&Math.hypot(...q)>.001){
   s.segment(zero,p,green,3);s.segment(p,x,orange,2.6,'5 4')
   s.point(p,'p',green,-10,21)
  }
  s.vector(x,'',blue)
  s.point(x,'x',blue)
  const reachable=r===3||h===0
  t.vector(y,'',blue);t.point(y,reachable?'Ax = b':'Ax',blue,-13,-14)
  if(!reachable){t.segment(y,right,purple,2.7,'6 4');t.point(right,'b',purple,16,14)}
  const status=reachable?`有解 · ${3-r} 个自由变量`:'无解 · 目标离开列空间'
  const charts=pane('输入空间',s.render('行空间与零空间'),tag('行空间 · '+subnames[r],green)+tag('零空间 · '+subnames[3-r],orange))+pane('输出空间',t.render('列空间与左零空间'),tag('列空间 · '+subnames[r],green)+tag('左零空间 · '+subnames[3-r],orange))
  let text=String.raw`**${status}**　输入写作 $x=p+q$，其中 $p=${vec(p)}$ 属于行空间，$q=${vec(q)}$ 属于零空间。矩阵抹掉 $q$，所以 $Ax=Ap$。
$$A=${M(...A)},\qquad x=${M(...x.map(w=>[w]))}$$
$$Ax=${M(...y.map(w=>[w]))},\qquad b=${M(...right.map(w=>[w]))}$$
${reachable?r===3?'此时秩为 3，列空间占满整个输出空间，左零空间只有原点，无法向外偏移。':'目标落在列空间中。将输入加上任意零空间向量，输出仍是同一个目标。':'紫色虚线是左零空间中的分量，长度为 $'+fmt(Math.abs(h))+'$。它垂直于所有列，所以任何输入都到不了这个目标。'}`
  return [charts,text]
 }
 function solve([s,t,k,h],az,el){
  const y=s?-t/s:0,x=k?(h-y)/k:0
  const extent=Math.max(3.9,Math.hypot(x,y)*1.25)
  const g=scene(az,el,extent),P=[0,0,t],N=unit([k,1,0]),center=times(h/Math.hypot(1,k),N)
  const span=.6*extent
  g.plane(e[0],e[1],zero,green,span)
  g.plane(e[0],unit([0,1,s]),P,orange,span)
  g.plane(unit([1,-k,0]),e[2],center,blue,span)
  const r=s&&k?3:2
  let summary='',detail=''
  if(!s&&t){
   summary='无解'
   detail='前两张平面平行且不同。第二式与第一式相减，得到 $0='+fmt(t)+'$ 的矛盾。'
  }else if(!s){
   summary='无穷多解 · 一条直线'
   const d=unit([1,-k,0])
   g.segment(minus(center,times(span,d)),plus(center,times(span,d)),purple,4)
   detail=`前两张平面重合。取 $x=w$，交线为 $(w,${h}-(${k})w,0)^T$，其中 $w$ 可以任取实数。`
  }else if(k){
   summary='唯一解 · 一个点'
   g.segment([-span,y,0],[span,y,0],shade,1.8,'5 6')
   g.point([x,y,0],'P',purple,16,-9)
   detail=String.raw`由第二式得 $y=-\frac{${fmt(t)}}{${fmt(s)}}=${fmt(y)}$，第三式确定 $x=\frac{${fmt(h)}- (${fmt(y)})}{${fmt(k)}}=${fmt(x)}$。紫色点 $P=${vec([x,y,0])}$。`
  }else if(y===h){
   summary='无穷多解 · 一条直线'
   g.segment([-span,y,0],[span,y,0],purple,4)
   detail=`第二式与第三式都要求 $y=${fmt(y)}$，因此 $x$ 任意。交线平行于横轴。`
  }else{
   summary='无解'
   g.segment([-span,y,0],[span,y,0],shade,2,'5 4')
   detail=`前两张平面的交线要求 $y=${fmt(y)}$，第三式却要求 $y=${h}$，二者不相容。`
  }
  return [pane('三条约束的交集',g.render('三平面公共点或交线'),tag('第一式',green)+tag('第二式',orange)+tag('第三式',blue)+tag('公共解',purple)),
   String.raw`**${summary}**
$$\begin{cases}z=0\\z=sy+t\\kx+y=h\end{cases}\qquad
[A\mid b]=\left[\begin{array}{ccc|c}0&0&1&0\\0&${fmt(-s)}&1&${t}\\${k}&1&0&${h}\end{array}\right]$$
${detail}

$r(A)=${r},\ r([A\mid b])=${summary==='无解'?r+1:r}$。画面只显示各平面的一部分，真实平面会无限延伸。`]
 }
 function projection([x,y,z,a,b,d],az,el){
  const n=[a,b,1],N=unit(n),w=[x,y,z],top=dot(n,w)-d,bottom=dot(n,n),p=minus(w,times(top/bottom,n))
  const center=times(d/bottom,n),delta=minus(p,center),q=minus(w,p)
  const g=scene(az,el,Math.max(4,Math.hypot(...w)*1.2,Math.hypot(...p)*1.2))
  g.plane(...ortho(N),center,green,Math.max(2.25,Math.hypot(...delta)))
  g.vector(plus(center,times(1.55,N)),'n',orange,center)
  g.segment(p,w,purple,3,'5 4')
  g.segment(center,p,green,2.2);g.point(p,'H',green,10,18);g.point(w,'P',blue,-12,-12)
  if(Math.hypot(...q)>.4&&Math.hypot(...delta)>.4){
   const t=times(.23,unit(q)),u=times(-.23,unit(delta))
   const a=plus(p,t),b=plus(p,u),c=plus(a,u)
   g.segment(a,c,shade,1.6);g.segment(c,b,shade,1.6)
  }
  return [pane('从点到平面的最短距离',g.render('法向量、投影点与垂距'),tag('平面与垂足 H',green)+tag('法向方向',orange)+tag('目标 P',blue)),
   String.raw`**垂距约为 ${fmt(Math.abs(top)/Math.sqrt(bottom))}**　平面满足 $ax+by+z=d$，法向量 $n=${vec(n)}$，目标 $P=${vec(w)}$。
$$H=P-\frac{n^TP-d}{n^Tn}n=P-\frac{${fmt(top)}}{${fmt(bottom)}}n$$
$$H\approx ${vec(p)},\qquad \|P-H\|=\frac{${fmt(Math.abs(top))}}{\sqrt{${fmt(bottom)}}}$$
${top===0?'目标已经在面上，所以投影点与目标重合。':'从目标沿法向退回平面，垂足满足 $n^TH=d$。面上的其他点都会增加一段垂直于残差的位移，距离由勾股定理变长。'}`]
 }
 function volume([s,t,h],az,el){
  const u=[2,0,0],v=[1,2,0],w=[s,t,h]
  const o=times(-.5,sum([u,v,w])),points=Array.from({length:8},(_,i)=>sum([o,...[u,v,w].filter((_,j)=>i&(1<<j))]))
  const g=scene(az,el,3.9),faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
  faces.forEach((face,i)=>g.face(face.map(j=>points[j]),i<2?green:i<4?blue:orange,i<2?'32':'13'))
  g.vector(points[1],'u',green,o);g.vector(points[2],'v',orange,o);g.vector(points[4],'w',blue,o)
  const foot=plus(o,[s,t,0]);g.segment(foot,points[4],purple,2.8,'5 4')
  g.point(foot,'',purple)
  return [pane('平行六面体 · 为便于观察已居中',g.render('三条边与沿底面法向的高'),tag('底面',green)+tag('第三条边',blue)+tag('高',purple)),String.raw`**体积为 ${fmt(4*Math.abs(h))}**　固定底面两条边 $u=(2,0,0)^T$ 与 $v=(1,2,0)^T$，只改变第三条边 $w=${vec(w)}$。
$$\det[u,v,w]=\begin{vmatrix}2&1&${s}\\0&2&${t}\\0&0&${h}\end{vmatrix}=${fmt(4*h)}$$
底面积为 $4$，高为 $${fmt(Math.abs(h))}$。${!h?'体积消失，三根向量共面，秩降为 2。':h<0?'第三条边穿过底面，行列式为负，体积仍取正值。':'向水平方向剪切不会改变高度，也就不会改变体积。'}`]
 }
 const tabs=[
  ['spaces','四个基本子空间','拖动任一张图，两边会一起转动。先保留秩 2，只改变第三个输入系数，再让目标偏离输出平面。',[['矩阵的秩',0,3,1,2],yRange('$u_1$ 系数',1.5,1.5,.5),yRange('$u_2$ 系数',-1,1.5,.5),yRange('$u_3$ 系数',1.5,1.5,.5),yRange('目标偏移',0,1.5,.5)],spaces,
  [['压到平面',[2,1.5,-1,1.5,0]],['无解目标',[2,1,.5,0,1.5]],['压到直线',[1,1,.5,1,0]],['满秩',[3,1,1,1,0]]],['3.2','4.4','4.5','5.1','6.4']],
  ['planes','三个平面的交','每条方程给一张无限平面。试着让三张平面交于一点、共用一条直线，或根本没有公共点。',[yRange('$s$ · 第二式斜率',1,1,1),yRange('$t$ · 截距',-.5,1,.5),yRange('$k$ · 第三式系数',1,1,1),yRange('$h$ · 右端',1,1,.5)],solve,
  [['交于一点',[1,-.5,1,1]],['共用直线',[1,-.5,0,.5]],['两面重合',[0,0,1,1]],['相互矛盾',[0,1,1,0]]],['2.1','3.3','4.5']],
  ['projection','点到平面的投影','改变点的位置与平面的法向量。紫色虚线垂直于平面，量出的是最短距离。',[yRange('$P_x$',1),yRange('$P_y$',1),yRange('$P_z$',2),yRange('系数 $a$',-.5,1),yRange('系数 $b$',.5,1),yRange('右端 $d$',0,1)],projection,
  [['倾斜平面',[1,1,2,-.5,.5,0]],['水平平面',[-1,1,2,0,0,.5]],['点在面上',[1,1,1,.5,-.5,1]]],['4.4','5.1','6.4']],
  ['volume','行列式与体积','向左右推移顶面，观察体积变不变。再把高度调成负数，比较方向和体积。',[yRange('$w_x$',.5,1.5),yRange('$w_y$',.25,1.5),yRange('有向高度',2,2.5)],volume,
  [['保持直立',[0,0,2]],['斜切',[1,.5,2]],['压扁',[1,1,0]],['翻转',[1,.5,-2]]],['1.1','1.4','4.2']]
 ]
 const promote=(route='spaces')=>`<a class="extra-link" href="#atlas/${route}">${icons('layers',22)}<div><strong>空间图册 · ${tabs.find(x=>x[0]===route)[1]}</strong><small>${{spaces:'对照输入与输出，看清行空间、列空间和两个零空间。',planes:'旋转三张平面，找出方程组的公共解。',projection:'改变法向量，在三维中追踪垂足和残差。',volume:'移动顶面，让有向体积从正数变成负数。'}[route]}</small></div>${icons('arrow-right')}</a>`
 function open(route='spaces'){
  const [id,title,intro,controls,draw,presets,refs]=tabs.find(t=>t[0]===route)||tabs[0]
  main.innerHTML=`<div class="atlas-head"><h1>空间图册</h1><nav>${tabs.map(([k,t])=>`<a class="${k===id?'here':''}" href="#atlas/${k}">${t}</a>`).join('')}</nav></div>
  <section class="panel atlas" data-view="${id}"><h2>${title}</h2><p>${intro}</p>
  <div class="preset">${presets.map(([name],i)=>`<button type="button" data-preset="${i}">${name}</button>`).join('')}<button class="plain" id="atlasReset">${icons('rotate-ccw',15)}重置视角</button></div>
  <div class="atlas-observe" role="status"></div>
  <div class="twin" tabindex="0" role="group" aria-label="空间图。拖动或按方向键旋转"></div>
  <div class="atlas-view"><span>拖动或按方向键旋转，数值保持不变</span><button class="tag" id="atlasTurn">转过 90°</button></div>
  <div class="adjust">${controls.map(([name,x,y,step,val],i)=>`<label><span><span>${md(name)}</span><output>${val}</output></span><input aria-label="${esc(name.replaceAll('$',''))}" type="range" name="atlas${i}" min="${x}" max="${y}" step="${step}" value="${val}"></label>`).join('')}</div>
  <div class="atlas-answer" aria-live="polite"></div>
  ${id==='spaces'?explainSpaces():''}
  <div class="tags">${refs.map(topicLink).join('')}</div></section>`
  const homeView=id==='spaces'?[-2.3,.23]:id==='projection'?[.72,.74]:id==='planes'?[1.82,.55]:[-.73,.57]
  let box=$('.twin'),inputs=$$('.adjust input'),drag,az=homeView[0],el=homeView[1]
  function update(){
   const values=inputs.map(t=>{t.previousElementSibling.querySelector('output').value=t.value;return +t.value})
   if(id==='spaces'){
    inputs[4].disabled=values[0]===3
    if(inputs[4].disabled){
     inputs[4].value=0
     values[4]=0
     inputs[4].previousElementSibling.querySelector('output').value='不可偏移'
    }
   }
   const [charts,text]=draw(values,az,el)
   box.innerHTML=charts
   if(!drag){
    $('.atlas-answer').innerHTML=prose(text)
    const [a,b,c,d,h]=values
    const note=id==='spaces'?
     (a===3?'任意目标都能到达。试把秩降为 2，再改变目标偏移。':h?'目标 b 离开列空间，任何输入都到不了它。':a===0?'所有输入都变成零。':'调第三个输入系数，看输入 x 移动，输出 Ax 却不动。') :
     id==='planes'?'只找三张平面共同经过的地方。两两相交还不足以保证有公共解。':
     id==='projection'?(d*a+h*b+c===values[5]?'蓝点就在面上，垂足与它重合。':'从蓝点沿紫色虚线落到面上的 H，得到最短距离。'):
     '先只改前两个滑块，观察底面积和高。再改有向高度，看体积和符号分别怎么变。'
    $('.atlas-observe').innerHTML='<strong>'+esc(text.split('**')[1])+'</strong>　'+note
   }
   $$('[data-preset]').forEach((b,i)=>b.classList.toggle('chosen',values.every((x,j)=>x===presets[i][1][j])))
  }
  function reset(){[az,el]=homeView;update()}
  box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,az,el]}
  box.onpointermove=e=>{
   if(!drag)return
   az=drag[2]-(e.clientX-drag[0])*.011
   el=Math.min(1.45,Math.max(-1.45,drag[3]+(e.clientY-drag[1])*.009));update()
  }
  box.onpointerup=box.onpointercancel=()=>drag=null
  $('#atlasReset').onclick=reset
  $('#atlasTurn').onclick=()=>{az+=Math.PI/2;update()}
  box.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault()
   az+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.16
   el=Math.max(-1.45,Math.min(1.45,el+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.12))
   update()
  }
  inputs.forEach(x=>x.oninput=update)
  $$('[data-preset]').forEach((b,i)=>b.onclick=()=>{presets[i][1].forEach((val,j)=>inputs[j].value=val);reset()})
  update()
 }
 function explainSpaces(){
  return `<details open><summary>为什么有四个空间？${icons('plus',16)}</summary>${prose(String.raw`对实矩阵 $A\in\mathbb R^{m\times n}$，在输入空间有
$$\mathbb R^n=\operatorname{Im}(A^T)\oplus\ker A.$$
把每个行向量竖起来，它们张成**行空间**。解 $Ax=0$ 要求输入垂直于每一行，所以**零空间**正是行空间的正交补。若秩为 $r$，两者的维数为 $r$ 与 $n-r$。

在输出空间有
$$\mathbb R^m=\operatorname{Im}(A)\oplus\ker A^T.$$
所有能到达的输出构成**列空间**。与每一列都正交的向量组成**左零空间**，对应 $A^Ty=0$。维数分别为 $r$ 与 $m-r$。只有目标的左零空间分量为零，方程才有解。`)}</details>
  <details><summary>这幅图使用了哪些坐标？${icons('plus',16)}</summary>${prose(String.raw`在固定的标准坐标系中，取两组标准正交基，按列排为
$$U=${M(...e.map((_,i)=>u.map(w=>w[i])))},\quad V=${M(...e.map((_,i)=>v.map(w=>w[i])))}.$$
输入为 $x=\sum c_i u_i$。选秩 $r$ 后，映射把前 $r$ 根 $u_i$ 依次送到 $1.5v_1,v_2,0.5v_3$ 中对应的向量，其余方向送到零。亦即 $A=\sum_{i=1}^r\sigma_i v_i u_i^T$。两张图中每个空间都是过原点的无限集合，画出的平面片和线段只代表方向。若 $r<3$，目标可沿 $v_{r+1}$ 偏离实际的像 $Ax$。`)}</details>`
 }
 return {open,promote,tabs}
})()
