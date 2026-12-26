'use strict'
// Exact rationals keep repeated elimination and comparisons free of rounding error.
const $=id=>document.getElementById(id),tex=String.raw
function gcd(a,b){return b?gcd(b,a%b):a<0n?-a:a}
function q(n,d=1n){
 n=BigInt(n);d=BigInt(d)
 if(!d)throw Error('分母不能为零。')
 const g=gcd(n,d)*(d<0n?-1n:1n)
 return [n/g,d/g]
}
const mul=([a,b],[c,d])=>q(a*c,b*d),add=([a,b],[c,d])=>q(a*d+b*c,b*d)
const div=([a,b],[c,d])=>q(a*d,b*c)
const negative=([a,b])=>[-a,b],equal=([a,b],[c,d])=>a===c&&b===d
const f=([a,b])=>b===1n?String(a):(a<0n?'-':'')+tex`\frac{${a<0n?-a:a}}{${b}}`
const m=(s,displayMode=false)=>katex.renderToString(s,{displayMode,throwOnError:true,strict:'ignore'})
const parse=v=>{
 const match=v.trim().match(/^([+-]?\d{1,6})(?:\s*[/／]\s*([+-]?\d{1,6}))?$/)
 if(!match)throw Error('请输入整数或分数。分子、分母各不超过六位，用斜杠分隔。')
 return q(match[1],match[2]??1)
}
function matrix(A,k){
 const spec='c'.repeat(k)+(k<A[0].length?'|'+ 'c'.repeat(A[0].length-k):'')
 return tex`\left[\begin{array}{${spec}}${A.map(row=>row.map(f).join('&')).join('\\\\[3pt]')}\end{array}\right]`
}
function perform(A,{i,j,type,k}){
 if(type==='swap')return A.map((row,t)=>t===i?A[j]:t===j?A[i]:row)
 return A.map((row,t)=>i!==t?row:row.map((v,u)=>type==='scale'?mul(v,k):add(v,mul(k,A[j][u]))))
}
// Establish each pivot and clear above and below it before moving right.
function suggest(A,width){
 let r=0
 for(let col=0;col<width&&r<A.length;col++){
  const row=A.findIndex((a,i)=>i>=r&&a[col][0]!==0n)
  if(row<0)continue
  if(row!==r)return {type:'swap',i:r,j:row,why:'当前主元为零，先把下方有非零元素的行换上来。'}
  if(!equal(A[r][col],q(1)))return {type:'scale',i:r,k:div(q(1),A[r][col]),why:'用主元的倒数乘这一整行，使主元变成 1。'}
  const other=A.findIndex((a,i)=>i!==r&&a[col][0]!==0n)
  if(other>=0)return {type:'add',i:other,j:r,k:negative(A[other][col]),why:`用第 ${r+1} 行的主元，把第 ${other+1} 行第 ${col+1} 列消成 0。`}
  r++
 }
 return null
}
function notation({type,i,j,k}){
 const ri='R_'+(i+1),rj='R_'+(j+1)
 if(type==='swap')return ri+'\\leftrightarrow '+rj
 const coeff=f(k)
 return ri+'\\gets '+(type==='scale'?coeff+ri:ri+(k[0]>0n?'+':'')+coeff+rj)
}
function trail(A,width){
 let ops=[],o
 while((o=suggest(A,width))){
  A=perform(A,o);ops.push({o,A})
  if(ops.length>32)throw Error('消元次数异常')
 }
 return ops
}
const pick=()=>Math.floor(Math.random()*7)-3,nonzero=()=>pick()||1
function question(mode){
 if(mode===3){
  const a=[nonzero(),nonzero()],v=[pick(),pick()]
  if(!v[0]&&!v[1])v[0]=1
  const p=a[0]*v[0]+a[1]*v[1],t=a[0]**2+a[1]**2
  return {a,v,p,t,alpha:q(p,t),projection:a.map(n=>q(n*p,t))}
 }
 const width=mode===1?3:2,n=mode===2?2:3
 const A=Array.from({length:n},()=>Array.from({length:width},pick))
 if(mode!==1){
  A[0][0]=nonzero()
  while(A[0][0]*A[1][1]===A[1][0]*A[0][1])A[1][1]++
 }else{
  A[0][0]=nonzero()
  if(Math.random()<.55)A[2]=A[0].map((x,j)=>x+A[1][j])
 }
 if(mode===0){
  const x=pick(),y=pick()
  for(const row of A)row.push(row[0]*x+row[1]*y)
 }
 if(mode===2){A[0].push(1,0);A[1].push(0,1)}
 const initial=A.map(row=>row.map(x=>q(x)))
 if(!suggest(initial,width))return question(mode)
 return {width,initial}
}
const topics=['解方程组','求矩阵的秩','求逆矩阵','正交投影']
let mode=0,task,records=[],hints=0
const now=()=>records.at(-1)?.A??task.initial
function notice(text,flag=''){$('notice').innerHTML=text;$('notice').className=flag}
function projectionGraphic({a,v,p,t},show){
 const scale=28,point=([x,y])=>[185+x*scale,130-y*scale]
 const [x,y]=point(v),[u,w]=point(a),[h,k]=point(a.map(n=>n*p/t))
 return `<svg viewBox="0 0 370 260" role="img" aria-label="橙色向量 v，绿色方向 a，投影结果用虚线显示">
 <g stroke="var(--sub)" opacity=".45"><path d="M10 130H360M185 8V252"/></g>
 <path stroke="var(--green)" opacity=".45" d="M${185-6*a[0]*scale} ${130+6*a[1]*scale}L${185+6*a[0]*scale} ${130-6*a[1]*scale}"/>
 ${[[x,y,'warm','v'],[u,w,'green','a']].map(([X,Y,c,l])=>`<g fill="var(--${c})"><path d="M185 130 L${X} ${Y}" stroke="var(--${c})" stroke-width="3"/><path d="M0 0L-10 -5L-10 5Z" transform="translate(${X} ${Y}) rotate(${Math.atan2(Y-130,X-185)*180/Math.PI})"/><text x="${X+8}" y="${Y+(l==='v'?-8:18)}" font-size="17">${l}</text></g>`).join('')}
 ${show?`<path stroke="var(--ink)" stroke-dasharray="5 4" stroke-width="2" d="M${x} ${y}L${h} ${k}"/><circle cx="${h}" cy="${k}" r="5" fill="var(--green)" stroke="var(--panel)"/>`:''}
 <circle cx="185" cy="130" r="3" fill="var(--ink)"/></svg>`
}
function result(A){
 if(mode===0)return '前两行给出唯一解，末行是恒等式。'+m(`x=${f(A[0][2])},\\quad y=${f(A[1][2])}`,true)
 if(mode===1)return '每个非零行对应一个主元，所以秩为 '+m(String(A.filter(r=>r.some(x=>x[0])).length))+'。'
 return '左侧化为单位矩阵，右侧就是逆矩阵。'+m('A^{-1}='+matrix(A.map(r=>r.slice(2)),2),true)
}
function showBoard(){
 const A=now(),done=!suggest(A,task.width)
 $('undo').disabled=!records.length
 $('board').innerHTML=m(matrix(A,task.width),true)
 $('board').firstElementChild.classList.add('fresh')
 $('history').innerHTML=records.length?`<details><summary>回看原题和 ${records.length} 次变换</summary>${m(matrix(task.initial,task.width),true)}${records.map(({o,A},i)=>`<div class="entry"><b>第 ${i+1} 步</b>${m(notation(o))}${m(matrix(A,task.width),true)}</div>`).join('')}</details>`:''
 $('guide').innerHTML='';hints=0
 $('entry').hidden=done
 $('hint').disabled=done
 if(!done)preview()
 if(done)notice('完成。'+result(A),'good')
 else notice('R 表示行，箭头左边是要改的行。倍数可填整数或分数，分数用斜杠输入。'+(records.length?'':'不知从哪儿开始？点“填入建议”，核对后再执行。'))
}
function next(){
 const last=task
 do{task=question(mode)}while(last&&String(last.initial??[last.v,last.a])===String(task.initial??[task.v,task.a]))
 records=[];hints=0
 document.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)))
 $('ref').href='index.html#learn/'+['3.3','3.2','3.1','5.1'][mode]
 $('guide').innerHTML=$('history').innerHTML=''
 $('undo').hidden=mode===3
 $('hint').disabled=$('entry').hidden=false
 if(mode===3){
  $('prompt').innerHTML='已知 '+m(`v=(${task.v}),\\ a=(${task.a})`)+'，求向量 v 在方向 a 上的正交投影 '+m('\\alpha a')+'。'
  $('mode').textContent='从向量端点向直线作垂线'
  $('title').textContent='计算投影系数'
  $('board').innerHTML=projectionGraphic(task,false)
  $('entry').innerHTML=' <label>系数 α<input name="alpha" required autocomplete="off" placeholder="整数或分数"></label><button type="submit">核对答案</button>'
  notice('求的是有符号的倍数。负号意味着投影与 a 方向相反。')
  return
 }
 $('prompt').innerHTML=['矩阵的前两列对应未知数 x、y，最后一列为常数。将左边化到最简形，读出方程组的解。','用初等行变换化为行最简形。每一行的首个非零数都是 1，且它所在列的其余位置都是 0。','从 '+m('[A\\mid I]')+' 开始，每次改变整行。将左侧化成单位矩阵，观察右侧得到什么。'][mode]
 $('mode').textContent=['增广矩阵','行化简','矩阵与单位阵'][mode]
 $('title').textContent='做一次行变换'
 const rows=task.initial.map((_,i)=>`<option value="${i}">第 ${i+1} 行</option>`).join('')
 $('entry').innerHTML=`<label>操作<select id="op"><option value="add">加上另一行的倍数</option><option value="scale">整行乘非零数</option><option value="swap">交换两行</option></select></label>
 <label>目标行<select id="target">${rows}</select></label>
 <label id="other">另一行<select id="source">${rows}</select></label>
 <label id="multi">倍数<input id="factor" value="-1" autocomplete="off" maxlength="15"></label>
 <div id="preview"></div><button type="button" id="fill">填入建议</button><button type="submit">执行变换</button>`
 $('target').selectedIndex=1
 $('fill').onclick=()=>{
  const op=suggest(now(),task.width)
  if(!op)return
  $('op').value=op.type
  $('target').value=String(op.i)
  $('source').value=String(op.j??0)
  if(op.k)$('factor').value=op.k[1]===1n?String(op.k[0]):op.k.join('/')
  preview()
  notice('已填入，还没有执行。'+op.why)
 }
 showBoard()
}
function selected(){
 const type=$('op').value,i=+$('target').value,j=+$('source').value
 if(type!=='scale'&&i===j)throw Error('请选两行不同的行。')
 const k=type==='swap'?q(1):parse($('factor').value)
 if(!k[0])throw Error(type==='add'?'加上零倍不会改变矩阵。':'整行乘以 0 会丢失信息，请使用非零倍数。')
 return {type,i,j,k}
}
function preview(){
 if(mode===3)return
 $('other').hidden=$('op').value==='scale'
 $('multi').hidden=$('op').value==='swap'
 try{
  const o=selected(),row=perform(now(),o)[o.i]
  $('preview').innerHTML=m(notation(o),true)+'预览第 '+(o.i+1)+' 行'+m(matrix([row],task.width),true)
 }
 catch(e){$('preview').textContent=e.message}
}
function guide(all){
 let lines=[]
 if(mode===3){
  const {a,v,p,t,alpha,projection}=task
  lines=['垂足满足 '+m('(v-\\alpha a)\\cdot a=0')+'，展开得到 '+m('v\\cdot a=\\alpha(a\\cdot a)')+'。',
   '计算分子。'+m(`v\\cdot a=(${v[0]})(${a[0]})+(${v[1]})(${a[1]})=${p}`,true),
   '方向向量非零。'+m(`a\\cdot a=(${a[0]})^2+(${a[1]})^2=${t}`,true),
   '两边同除以长度的平方。'+m(`\\alpha=\\frac{${p}}{${t}}=${f(alpha)}`,true),
   '将系数乘回方向向量。'+m(`\\alpha a=\\left(${projection.map(f).join(',')}\\right)`,true)]
 }else{
  const path=trail(all?task.initial:now(),task.width)
  lines=path.map(({o,A})=>o.why+m(notation(o),true)+m(matrix(A,task.width),true))
  if(path.length)lines.push(result(path.at(-1).A))
 }
 hints=all?lines.length:Math.min(lines.length,hints+1)
 $('guide').innerHTML=(all?'从原题开始':'从当前状态开始')+lines.slice(0,hints).map((v,i)=>`<div class="entry"><b>${i+1}</b>${v}</div>`).join('')
 if(mode===3&&hints===lines.length)$('board').innerHTML=projectionGraphic(task,true)
 $('hint').disabled=hints===lines.length
 if(!all)$('guide').lastElementChild?.scrollIntoView({block:'nearest'})
}
$('entry').oninput=preview
$('entry').onsubmit=e=>{
 e.preventDefault()
 try{
  if(mode===3){
   const correct=equal(parse(e.target.elements.alpha.value),task.alpha)
   notice(correct?'正确，绿色圆点就是垂足。'+m(`\\alpha a=\\left(${task.projection.map(f).join(',')}\\right)`,true):'再试一次。检查点积的正负，以及分母是不是方向向量长度的平方。',correct?'good':'bad')
   if(correct)$('board').innerHTML=projectionGraphic(task,true)
  }else{
   const o=selected(),A=perform(now(),o)
   if(A.flat(2).some(x=>String(x).length>15))throw Error('数字过长，试试先约分或撤回一步。')
   if(records.length>=60)throw Error('本轮已记录 60 步，可撤回或查看完整推导。')
   records.push({A,o});showBoard()
   if(innerWidth<760)$('board').scrollIntoView({block:'nearest'})
  }
 }catch(err){notice(err.message,'bad')}
}
$('refresh').onclick=next
$('undo').onclick=()=>{records.pop();showBoard()}
$('hint').onclick=()=>guide(false)
$('solve').onclick=()=>guide(true)
document.querySelector('nav').innerHTML=topics.map((name,i)=>`<button data-mode="${i}">${name}</button>`).join('')
document.querySelector('nav').onclick=e=>{if(e.target.dataset.mode!==undefined){mode=Number(e.target.dataset.mode);next()}}
next()
