'use strict'
// Exact reduced fractions prevent roundoff or near-zero pivots in the elimination log.
const Algebra=(()=>{
 function gcd(a,b){while(b)[a,b]=[b,a%b];return a<0n?-a:a||1n}
 function q(n,d=1n){
  if(!d)throw Error('分母不能为零。')
  const g=gcd(n,d)*(d<0n?-1n:1n)
  n/=g;d/=g
  if(String(n).length>180||String(d).length>180)throw Error('中间数过大。试试撤回或换一组小整数。')
  return {n,d}
 }
 const add=(a,b)=>q(a.n*b.d+a.d*b.n,a.d*b.d),mul=(a,b)=>q(a.n*b.n,a.d*b.d),neg=a=>q(-a.n,a.d),inv=a=>q(a.d,a.n)
 const parse=x=>{
  const str=String(x).trim().replace('−','-')
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?\d+)?$/.test(str)||str.length>20)throw Error('每个数请写成整数、小数或分数，例如 2、-0.5、1/3。')
  const [top,bot='1']=str.split('/'),digits=top.split('.')[1]?.length||0
  return q(BigInt(top.replace('.','')),BigInt(bot)*(10n**BigInt(digits)))
 }
 function matrix(s){
  const a=s.trim().split(/\n|;|；/).map(r=>r.trim().split(/[,\s，]+/).map(parse))
  if(!a.length||a.length>5||a[0].length>8||!a.every(r=>r.length===a[0].length))throw Error('请输入行长相同的矩阵，最多 5 行、8 列。')
  return a
 }
 function det(a){
  if(!a.length)return q(1n)
  return a[0].reduce((s,x,i)=>x.n?add(s,mul(i%2?neg(x):x,det(a.slice(1).map(r=>r.filter((_,j)=>j!==i))))):s,q(0n))
 }
 function op(a,{axis='R',kind,i,j,k}){
  if(kind!=='scale'&&i===j)throw Error('请选不同的两行或两列。')
  if(kind==='scale'&&!k.n)throw Error('倍乘的系数不能为零。')
  if(kind==='add'&&!k.n)throw Error('加零倍不会改变元素，请选非零系数。')
  return a.map((r,u)=>r.map((x,v)=>{
   const t=axis==='R'?u:v,other=h=>axis==='R'?a[h][v]:a[u][h]
   if(kind==='swap'&&t===j)return other(i)
   if(t!==i)return x
   return kind==='swap'?other(j):kind==='scale'?mul(x,k):add(x,mul(other(j),k))
  }))
 }
 function next(a,limit=a[0].length){
  for(let c=0,i=0;c<limit&&i<a.length;c++){
   let j=a.findIndex((r,ridx)=>ridx>=i&&r[c].n)
   if(j===-1)continue
   if(j!==i)return {kind:'swap',i,j,axis:'R'}
   if(a[i][c].n!==a[i][c].d)return {kind:'scale',i,k:inv(a[i][c]),axis:'R'}
   j=a.findIndex((r,u)=>u!==i&&r[c].n)
   if(j!==-1)return {kind:'add',i:j,j:i,k:neg(a[j][c]),axis:'R'}
   i++
  }
  return null
 }
 function tex(x){
  if(x.d===1n)return String(x.n)
  return (x.n<0n?'-':'')+'\\frac{'+String(x.n<0n?-x.n:x.n)+'}{'+String(x.d)+'}'
 }
 function title({kind,i,j,k,axis}){
  const a=axis+'_{'+(i+1)+'}',b=axis+'_{'+(j+1)+'}'
  if(kind==='swap')return a+'\\leftrightarrow '+b
  if(kind==='scale')return a+'\\gets '+tex(k)+a
  return a+'\\gets '+a+(k.n>0n?'+':'-')+(k.n===k.d||-k.n===k.d?'':tex(k.n>0n?k:neg(k)))+b
 }
 return {q,add,neg,mul,inv,parse,matrix,det,op,next,tex,title}
})()
function matrixDesk(id){
 const X=Algebra,desk=$('#desk'),samples=[
  ['方程组','1 2 -1 2\n2 5 1 9\n-1 -1 2 1','system'],
  ['行列式','2 1 -1\n4 3 0\n-2 1 3','free'],
  ['求逆','2 1 1 0\n1 2 0 1','inv'],
  ['秩与主元','1 2 1 0\n2 4 2 0\n1 0 0 1','free'],
  ['无解','1 1 2\n2 2 5','system'],
  ['两行入门','1 2 3\n2 5 8','system']
 ]
 let history=[],mode='free',cut=0,time,index=id==='3.1'?0:1
 desk.innerHTML=`<div class="preset">${samples.map(([name],i)=>`<button type="button" data-sample="${i}">${name}</button>`).join('')}</div>
 <details class="editMat"><summary>输入矩阵或查看初值 ${icons('plus',16)}</summary>
 <textarea aria-label="矩阵元素" id="matInput" rows="4" spellcheck="false"></textarea>
 <div class="mline"><select aria-label="矩阵类别" id="matMode"><option value="free">普通矩阵</option><option value="system">末列为常数列</option><option value="inv">右半为单位阵</option></select><button id="matLoad" class="outline">使用此矩阵</button></div></details>
 <div class="mintro"></div><div id="matShow"></div>
 <div class="mline playback"><button id="matPrev" class="outline">${icons('rotate-ccw',16)}撤回</button><button class="primary" id="matNext">单步消元 ${icons('arrow-right',16)}</button><button class="outline" id="matAuto">连续演示</button><button class="plain" id="matReset">重置</button></div>
 <div class="mline manual-heading"><strong>自己做一步</strong><button id="matFill" class="tag">填入下一步建议</button></div>
 <div class="mline manual"><select id="matAxis" aria-label="行或列"><option value="R">行操作</option><option value="C">列操作</option></select>
 <select id="matOp" aria-label="初等变换"><option value="add">倍加</option><option value="swap">交换</option><option value="scale">倍乘</option></select>
 <select aria-label="目标" id="matTarget"></select><span id="matArrow">←</span><input aria-label="系数" type="text" size="4" id="matK" value="-2" maxlength="20"><select id="matFrom" aria-label="来源"></select><button id="matApply" class="outline">执行</button></div>
 <div role="alert" id="matWarn"></div><div id="matHint" role="status"></div>
 <details><summary>变换记录 ${icons('plus',16)}</summary><div id="matHistory"></div></details>`
 const axis=$('#matAxis'),kind=$('#matOp'),from=$('#matFrom'),target=$('#matTarget'),k=$('#matK')
 const last=()=>history[history.length-1].matrix
 function stop(){clearInterval(time);time=null;$('#matAuto').textContent='连续演示'}
 function safe(fn){
  try{$('#matWarn').textContent='';fn()}catch(e){stop();$('#matWarn').textContent=e.message}
 }
 function load(i){
  stop()
  if(i!==undefined){$('#matInput').value=samples[i][1];$('#matMode').value=samples[i][2]}
  const a=X.matrix($('#matInput').value),m=$('#matMode').value,n=a[0].length
  if(m==='system'&&n<2)throw Error('至少需要一列系数和一列常数。')
  if(m==='inv'&&(n!==2*a.length||a.some((r,u)=>r.slice(a.length).some((x,v)=>x.n!==BigInt(u===v?1:0)||x.d!==1n))))throw Error('请在右半部补上与左方阵同阶的单位阵。')
  history=[{matrix:a}];mode=m;cut=m==='system'?n-1:m==='inv'?a.length:0
  axis.value='R';kind.value='add';k.value='-2';axis.options[1].disabled=m!=='free'
  $('#desk .editMat').open=false
  $$('[data-sample]').forEach((b,j)=>b.classList.toggle('chosen',i===j))
  $('.mintro').innerHTML=md(i===5?'把 $x+2y=3$ 和 $2x+5y=8$ 写成两行。先把第二行的 2 消掉，看看末列的 8 会变成几。':m==='free'?'普通矩阵可做行、列变换。自动消元只用行操作。':m==='system'?'每行代表一个等式，竖线右边是常数。左右两边要一起改变，所以这里只能做整行操作。':'求逆时仅用行操作。若左半化为单位阵，右半就是逆矩阵。')
  updateAxis();show()
 }
 function updateAxis(){
  const n=axis.value==='R'?last().length:last()[0].length
  from.innerHTML=target.innerHTML=seq(n,i=>`<option value="${i}">${axis.value}${i+1}</option>`)
  target.value=n>1?'1':'0';updateHint()
 }
 function updateHint(){
  const op={axis:axis.value,kind:kind.value,i:+target.value,j:+from.value}
  k.hidden=op.kind==='swap';from.hidden=op.kind==='scale'
  $('#matArrow').textContent=op.kind==='swap'?'↔':op.kind==='scale'?'×':'加'
  try{
   op.k=X.parse(k.hidden?'1':k.value)
   const a=X.op(last(),op),row=op.axis==='R',unit=row?'行':'列'
   const changed=row?a[op.i]:a.map(r=>r[op.i])
   const words=op.kind==='swap'?`第 ${op.i+1} ${unit}与第 ${op.j+1} ${unit}互换`:`只改第 ${op.i+1} ${unit}`
   const preview=changed.map((x,i)=>(i?(row&&i===cut?'\\mid ':',\\,'):'')+X.tex(x)).join('')
   $('#matHint').innerHTML='预览 · '+words+' '+md('$'+X.title(op)+'$')+'<br>新的第 '+(op.i+1)+' '+unit+'为 '+md('$('+preview+')$')
  }catch(e){$('#matHint').textContent=e.message}
 }
 function display(a,op,after){
  const n=a[0].length,head='c'.repeat(cut)+(cut?'|':'')+'c'.repeat(n-cut)
  const rows=a.map((r,i)=>r.map((x,j)=>{
   const t=op?.axis==='R'?i:j
   return op&&(t===op.i||op.kind==='swap'&&t===op.j)?'\\colorbox{'+(after?'#bcebdd':'#ffe4c3')+'}{$\\color{#193537}'+X.tex(x)+'$}':X.tex(x)
  }).join('&'))
  return '\\left[\\begin{array}{'+head+'}'+rows.join('\\\\[2pt]')+'\\end{array}\\right]'
 }
 function elementUpdate(before,after,op){
  if(!op)return ''
  const {i,j,k,kind,axis}=op,isRow=axis==='R',count=isRow?after[0].length:after.length
  const cell=(a,v,n)=>isRow?a[v][n]:a[n][v]
  const label=(v,n)=>'a_{'+(isRow?v+1:n+1)+','+(isRow?n+1:v+1)+'}'
  const fmt=x=>x.n<0n?'('+X.tex(x)+')':X.tex(x)
  const line=(v,n)=>{
   const old=cell(before,v,n),nw=cell(after,v,n),title=label(v,n)
   let eq
   if(kind==='swap')eq=label(v===i?j:i,n)
   if(kind==='scale')eq=fmt(k)+'\\times '+fmt(old)
   if(kind==='add'){
    const sign=k.n>0n?'+':'-',factor=X.tex(k.n>0n?k:X.neg(k))
    eq=X.tex(old)+sign+factor+'\\times '+fmt(cell(before,j,n))
   }
   return `<div>${typeset(title+"'="+eq+'='+X.tex(nw),false)}</div>`
  }
  return `<div class="element-log"><div class="cell-caption">${isRow?'逐列计算这一行':'逐行计算这一列'} <small>带撇号的元素表示更新后的值</small></div>
   <div class="cell-grid">${seq(count,n=>line(i,n)+(kind==='swap'?line(j,n):''))}</div></div>`
 }
 function nextExplanation(a,op){
  if(op.kind==='swap')return `这一列在第 ${op.i+1} 行是零，先和第 ${op.j+1} 行交换，把非零数换上来。`
  if(op.kind==='scale')return `把第 ${op.i+1} 行的每个数都乘 $${X.tex(op.k)}$，让这一行的第一个非零数变为 1。`
  const column=a[op.j].findIndex(x=>x.n)
  const entry=a[op.i][column]
  return `用第 ${op.j+1} 行的 1（主元），把第 ${op.i+1} 行第 ${column+1} 列消成 0。因为 $${X.tex(entry)}+(${X.tex(op.k)})\\times 1=0$。`
 }
 function describeSolutions(a,cut){
  const rows=a.filter(row=>row.slice(0,cut).some(x=>x.n)),pivots=rows.map(row=>row.findIndex(x=>x.n))
  const free=Array.from({length:cut},(_,i)=>i).filter(i=>!pivots.includes(i))
  const coords=Array.from({length:cut},(_,i)=>{
   const pivot=pivots.indexOf(i)
   if(pivot<0)return 't_{'+(free.indexOf(i)+1)+'}'
   const row=rows[pivot]
   let rhs=row[cut].n?X.tex(row[cut]):''
   free.forEach((j,k)=>{
    const b=X.neg(row[j])
    if(!b.n)return
    const positive=b.n>0n,abs=positive?b:X.neg(b)
    rhs+=(positive?(rhs?'+':''):'-')+(abs.n===abs.d?'':X.tex(abs))+'t_{'+(k+1)+'}'
   })
   return rhs||'0'
  })
  return '令非主元列对应的未知数为独立实参数，得到 $$x='+M(...coords.map(v=>[v]))+'$$'
 }
 function show(){
  const a=last(),op=history.at(-1).op,p=history.at(-2)?.matrix,next=X.next(a,cut||a[0].length)
  let note='',info=''
  if(!cut&&a.length===a[0].length){
   info='当前行列式 $'+X.tex(X.det(a))+'$'
   if(op)info='行列式 $'+X.tex(X.det(p))+'\\longrightarrow '+X.tex(X.det(a))+'$。'+(op.kind==='swap'?'交换变号。':op.kind==='add'?'倍加不改值。':'倍乘使行列式乘以 $'+X.tex(op.k)+'$。')
  }
  if(next)note='下一步建议 $'+X.title(next)+'$。'+nextExplanation(a,next)
  else{
   let r=a.filter(row=>row.slice(0,cut||row.length).some(x=>x.n)).length
   if(mode==='inv')note=r===cut?'左侧是单位阵，右侧即所求逆阵。':'左侧无法化为单位阵，原矩阵不可逆。'
   if(mode==='system')note=a.some(row=>row[cut].n&&!row.slice(0,cut).some(x=>x.n))?'出现矛盾行，方程组无解。':r===cut?'唯一解 $x='+M(...a.slice(0,cut).map(row=>[X.tex(row[cut])]))+'$。':'有无穷多解，自由变量数为 $'+(cut-r)+'$。'+describeSolutions(a,cut)
   if(mode==='free')note=`已是行最简形，主元有 ${r} 个，秩为 ${r}。`
   stop()
  }
  const before=op?`<div><small>变换前</small>${typeset(display(p,op,false),true)}</div>`:''
  const action=op?`<div class="operation">${md('$'+X.title(op)+'$')}</div>`:''
  $('#matShow').innerHTML=`<div class="mstep">第 ${history.length-1} 步　${md(info)}</div>${action}<div class="matPair">${before}<div><small>${op?'变换后':'起始矩阵'}</small>${typeset(display(a,op,true),true)}</div></div><div role="status">${md(note)}</div>${elementUpdate(p,a,op)}`
  $('#matPrev').disabled=!op
  $('#matNext').disabled=$('#matAuto').disabled=!next
  $('#matFill').disabled=!next
  updateHint()
  $('#matHistory').innerHTML=history.slice(1).map(({op,matrix},i)=>`<details><summary>${i+1}. ${md('$'+X.title(op)+'$')}${icons('plus',14)}</summary>${typeset(display(matrix,op,true),true)}</details>`).join('')||'暂无变换'
 }
 function apply(op){
  if(!op){stop();return}
  if(history.length>150)throw Error('本轮已经记录 150 步，请重置或换一组数据。')
  const m=X.op(last(),op)
  if(!cut&&m.length===m[0].length)X.det(m)
  history.push({matrix:m,op});show()
 }
 function next(){
  if(!desk.isConnected){stop();return}
  safe(()=>apply(X.next(last(),cut||last()[0].length)))
 }
 axis.onchange=updateAxis
 $('#matFill').onclick=()=>safe(()=>{
  stop()
  const op=X.next(last(),cut||last()[0].length)
  if(!op)return
  axis.value='R';kind.value=op.kind;updateAxis()
  target.value=String(op.i)
  if(op.j!==undefined)from.value=String(op.j)
  if(op.k)k.value=String(op.k.n)+(op.k.d===1n?'':'/'+op.k.d)
  updateHint()
  $('#matHint').scrollIntoView({block:'nearest'})
 })
 from.onchange=target.onchange=kind.onchange=k.oninput=updateHint
 $('#matApply').onclick=()=>safe(()=>{stop();apply({axis:axis.value,kind:kind.value,i:+target.value,j:+from.value,k:X.parse(k.hidden?'1':k.value)})})
 $('#matPrev').onclick=()=>safe(()=>{stop();if(history.length>1)history.pop();show()})
 $('#matReset').onclick=()=>safe(()=>{stop();history.length=1;show()})
 $('#matNext').onclick=()=>{stop();next()}
 $('#matAuto').onclick=()=>{if(time)return stop();time=setInterval(next,1600);$('#matAuto').textContent='暂停';next()}
 $('#matLoad').onclick=()=>safe(()=>load())
 $$('[data-sample]').forEach((b,i)=>b.onclick=()=>safe(()=>load(i)))
 safe(()=>load(index))
}
