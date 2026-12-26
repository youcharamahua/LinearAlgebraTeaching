'use strict'
const L=(id,title,intro,controls,draw,space=false)=>{LAB[id]={title,intro,controls,draw,space}}
// Values for the paired observation in each slider lab. Reset restores the reference case.
const COMPARE={
 '1.1':['让两列共线',[2,1,1,.5],'橙箭头只有绿箭头的一半长，高为零，面积消失。'],
 '1.2':['查看排列 1243',[2],'与 1234 相比只交换了最后两项。只出现 4 和 3 这一对逆序，所以这一项带负号。'],
 '1.3':['选中主对角线',[1],'列号依次是 1、2、3、4，不会出现逆序，乘积取正号。'],
 '1.5':['改选左上角',[1,1],'剩下的四个数按原顺序组成二阶行列式，算得 4。左上角乘数是正 1。'],
 '2.1':['让第二式右端为零',[2,0],'第二条直线变成 x = y。两数相等，和为 2，所以都等于 1。'],
 '2.2':['只把角度改成直角',[90,2],'先转到纵轴，横向拉伸就不起作用。先拉伸再旋转，长度会加倍。'],
 '2.3':['让两列都沿横轴',[2,0,1,0],'输出都落在横轴，蓝色目标在轴外，无法还原输入。'],
 '2.4':['让两列都在目标方向上',[2,1,1,.5],'一倍绿箭头和两倍橙箭头都能到达蓝色目标。分母为零，不能再套公式。'],
 '2.5':['把分界移到第一列',[1,1],'第一列乘第一个系数，其余三列另算，两部分相加仍得到原来的三项。'],
 '3.2':['把竖直偏移调到零',[0],'蓝箭头正好等于前两根之和。它只补了一个组合，没有提供新方向。'],
 '3.3':['令两个平面平行',[0,.5],'同一个点不能既满足 z = 0 又满足 z = 0.5。再把截距调成 0，看它们怎样重合。'],
 '4.1':['只保留第一项',[1.5,0],'第二项的系数为零，蓝箭头与第一项重合。改变第一个系数，只能沿这条直线移动。'],
 '4.2':['让两根箭头反向',[2,1,-2,-1],'两根箭头相加正好抵消。用到的两个系数都是 1，说明这组向量相关。'],
 '4.3':['让第三列离开平面',[1],'前两列的任何组合都在平面里，无法拼出第三列，需要保留全部三列。'],
 '4.4':['把平面抬高一格',[1.5,1,1],'把两个系数都调成零，端点会停在紫箭头的尖端。新平面不经过原点。'],
 '4.5':['让右端回到零',[1.5,1,0],'特解的平移量消失，蓝色端点现在落在过原点的齐次解平面上。'],
 '5.1':['让两根箭头垂直',[3,1,-1,3],'内积是 −3 + 3 = 0，投影落到原点，投影向量长度为零。'],
 '5.2':['沿纵轴输入',[90,2.5,-1.5],'橙箭头反向，仍在同一条直线上。负的伸缩倍数也能是特征值。'],
 '5.3':['沿横轴作用三次',[0,3],'每次都乘 2。三次后长度变成 8 倍，注意图面自动缩放。'],
 '5.4':['转到 45°',[45],'两根基向量都只伸缩，矩阵对角线外的两个数同时变为零。'],
 '5.5':['把末项系数改成 1',[1,.5,1],'原先沿纵轴向下弯，现在向上弯，整张图形成一个碗。'],
 '5.6':['把交叉项系数加倍',[1,2,1],'沿 x = y 取正，沿 x = −y 取负。原先平坦的方向现在向下弯。'],
 '5.7':['把 b 调到 2',[2,2,2],'沿 x = −y 取值为零。行列式也变成零，碗底出现平坦方向。'],
 '6.1':['让常数项为零',[0,1,.5],'曲线经过原点。任意两条满足此条件的曲线相加，仍经过原点。'],
 '6.2':['只保留一次项',[0,1,0],'要用第二套基拼出 t，先取 1 + t，再减去 1，所以第一项坐标为 −1。'],
 '6.3':['换成标准基',[1,0,0,1],'蓝色目标仍向右 2 格、向上 1 格。沿两条坐标轴的单位箭头分别取 2 和 1 即可。'],
 '6.4':['只改变常数项',[2,1,.5],'绿色曲线上移了 3 格，橙色导数图像保持不动。常数求导后为零。'],
 '6.5':['连续求导三次',[-1,1,.5,3],'二次项先变一次项，再变常数，最后消失。橙线与横轴重合。']
}
function labBlock(id){
 const l=LAB[id]
 return `<section id="experiment" class="lab-box" data-lab="${id}"><div class="lab-title">${icons('flask-conical')} 互动实验 · ${l.title}</div><p>${md(l.intro)}</p>${l.matrix?'<div id="desk"></div>':`<div class="lab-pair"><button id="reference" aria-pressed="true">初始值</button><button id="compare" aria-pressed="false">${COMPARE[id][0]}</button></div>
 <div class="graph"></div><div class="observation" role="status"></div><button data-act="graph-zoom" class="graph-zoom plain">${icons('zoom-in',15)} 放大图表</button>
 <div class="adjust">${l.controls.map(([name,x,y,step,v],i)=>`<label><span><span>${md(name)}</span><output>${v}</output></span><input type="range" name="param${i}" min="${x}" max="${y}" step="${step}" value="${v}"></label>`).join('')}</div>
 <div class="lab-result" aria-live="polite"></div><div class="lab-buttons">${button('reset-lab','rotate-ccw','重置','plain',true)}${l.space?'<span>拖动图面旋转视角</span>':''}</div>`}</section>`
}
function runLab(){
 const box=$('[data-lab]'),id=box.dataset.lab,l=LAB[id]
 if(l.matrix){matrixDesk(id);return}
 const g=$('.graph'),inputs=$$('.adjust input')
 const base=l.controls.map(t=>t[4]),[,contrast,observation]=COMPARE[id]
 const view=id==='3.3'?[1.82,.55]:[-1.09,.59]
 let az=view[0],el=view[1],handles,drag
 const xy=e=>{let q=g.querySelector('svg'),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(q.getScreenCTM().inverse());return [p.x,p.y]}
 function update(){
  const vals=inputs.map(t=>{t.previousElementSibling.querySelector('output').value=t.value;return +t.value})
  const matches=arr=>arr.every((x,i)=>x===vals[i])
  $('#reference').setAttribute('aria-pressed',String(matches(base)))
  $('#compare').setAttribute('aria-pressed',String(matches(contrast)))
  const result=matches(contrast)?observation:''
  if($('.observation').textContent!==result)$('.observation').textContent=result
  handles=[]
  const register=(p,change)=>handles.push([p,change])
  const [chart,txt]=l.draw(vals,register,az,el,id)
  g.innerHTML=`<svg viewBox="0 0 500 300" role="img" aria-label="${esc(l.title)}" style="font-family:system-ui,sans-serif">${chart}</svg>`
  g.style.touchAction=handles.length||l.space?'none':'pan-y'
  g.style.cursor=handles.length||l.space?'grab':'auto'
  $('.lab-result').innerHTML=md(txt,true)
 }
 g.onpointerdown=e=>{
  const p=xy(e),near=handles.find(([q])=>Math.hypot(...minus(p,q))<20)
  if(!near&&!l.space)return
  g.setPointerCapture(e.pointerId);drag={p,az,el,near}
 }
 g.onpointermove=e=>{
  if(!drag)return
  const p=xy(e)
  if(drag.near)drag.near[1](p,(i,v)=>{inputs[i].value=v})
  else {az=drag.az-(p[0]-drag.p[0])*.012;el=Math.max(-1.36,Math.min(1.4,drag.el+(p[1]-drag.p[1])*.01))}
  update()
 }
 g.onpointerup=g.onpointercancel=()=>drag=null
 inputs.forEach(t=>t.oninput=update)
 const set=arr=>{inputs.forEach((t,i)=>t.value=arr[i]);update()}
 $('#compare').onclick=()=>set(contrast)
 $('#reference').onclick=()=>set(base)
 $('[data-act=reset-lab]').onclick=()=>{[az,el]=view;set(base)}
 update()
}
const M=(...rows)=>String.raw`\begin{pmatrix}${rows.map(row=>row.map(v=>typeof v==='number'?fmt(v):v).join('&')).join('\\\\')}\end{pmatrix}`
const vec=a=>'('+a.map(fmt).join(',')+')^T',det2=(a,b)=>a[0]*b[1]-a[1]*b[0]
const slide=(name,val,range=3,step=.25)=>[name,-range,range,step,val]
function grid(scale=33){
 let o=[250,150],f=([x,y])=>plus(o,[x*scale,-y*scale])
 let body=seq(23,i=>{let x=i-11;return line(f([x,-11]),f([x,11]),'#d7e5e2')+line(f([-11,x]),f([11,x]),'#d7e5e2')})
 body+=line([0,150],[500,150],grey,1.3)+line([250,0],[250,300],grey,1.3)+label([482,139],'x')+label([265,21],'y')+label([239,168],'O',grey,13)+label(f([1,-.47]),'1',grey,13)+label(f([-.36,1]),'1',grey,13)
 function handle(reg,v,i,j){reg(f(v),([x,y],set)=>{set(i,(x-o[0])/scale);set(j,(o[1]-y)/scale)})}
 return {o,f,body,handle}
}
function planar(vals,reg,az,el,id){
 const [a,c,b,d]=vals,u=[a,c],v=[b,d],D=det2(u,v),{o,f,body,handle}=grid(30)
 let chart=body,text='',U=f(u),V=f(v)
 handle(reg,u,0,1);handle(reg,v,2,3)
 const diagonal=plus(u,v)
 if(id==='5.1'){
  if(dot(u,u)){
   const k=dot(u,v)/dot(u,u),p=times(k,u)
   chart+=line(f(times(-14,u)),f(times(14,u)),green,1.3,'5 4')+line(f(p),V,blue,2.3,'5 4')+arrow(o,f(p),blue,'p')
   text=String.raw`投影系数 $\frac{${fmt(dot(u,v))}}{${fmt(dot(u,u))}}\approx ${fmt(k)}$，蓝色垂足 $p\approx ${vec(p)}$。残差 $v-p$ 与 $u$ 正交，距离约为 $${fmt(Math.hypot(...minus(v,p)))}$。`
  }else text='方向 $u$ 为零，直线方向不确定，投影公式分母为零。'
 }else{
  chart+=poly([o,U,f(diagonal),V],D<0?'#faab8e69':'#64cbb676',green,1.2)
  if(id==='1.1'){
   text=String.raw`$\det ${M([a,b],[c,d])}=${a}\cdot(${d})-(${b})\cdot(${c})=${fmt(D)}$。面积 $${fmt(Math.abs(D))}$，${D===0?'两列相关，图形压扁。':D>0?'有向面积为正。':'方向翻转，有向面积为负。'}`
  }else if(id==='4.2'){
   text=D?`行列式为 $${fmt(D)}$，只有全部系数为零才能相消，两个向量无关。`:dot(u,u)?`两向量相关，$v\\approx ${fmt(dot(u,v)/dot(u,u))}u$（系数近似）。绿色方向就足以生成它们的全部组合。`:'含零向量，一定相关。'
  }else{
   const w=[2,1]
   chart+=arrow(o,f(w),blue,'w')
   let k1=det2(w,v),k2=det2(u,w)
   if(D){
    let s=k1/D,t=k2/D
    chart+=line(f(w),f(times(s,u)),blue,1.8,'5 4')+line(f(w),f(times(t,v)),blue,1.8,'5 4')
    text=String.raw`$P=${M([a,b],[c,d])},\ w=${vec(w)}$。${id==='2.4'?`$D=${fmt(D)},D_1=${fmt(k1)},D_2=${fmt(k2)}$。`:id==='2.3'?String.raw`$P^{-1}=\frac{1}{${fmt(D)}}${M([d,-b],[-c,a])}$。`:'两列组成一组基。'}由 $su+tv=w$ 得 $$${M(['s'],['t'])}=\begin{pmatrix}\frac{${fmt(k1)}}{${fmt(D)}}\\[4pt]\frac{${fmt(k2)}}{${fmt(D)}}\end{pmatrix}\approx ${M([s],[t])}.$$`
   }else text='两列无法构成基，矩阵不可逆。'+((!k1&&!k2&&(dot(u,u)||dot(v,v)))?'目标还在张成的直线上，有无穷多组系数。':'目标不在两列的张成空间中，无解。')
  }
 }
 chart+=arrow(o,U,green,'u',true)+arrow(o,V,orange,'v',true)
 return [chart,text]
}
for(let [id,name,desc,values] of [
 ['1.1','拖动两列，测有向面积','绿箭头是第一列，橙箭头是第二列。拖动圆点或调滑块，看它们落在同一直线上时面积会怎样。',[2,1,1,3]],
 ['2.3','逆变换还原输入','蓝色输出固定为 $(2,1)^T$。拖动两列，找能产生这个输出的输入。',[2,0,1,1.5]],
 ['2.4','把右端依次换进两列','拖动两列，比较替列行列式与原行列式。蓝色向量是右端。',[1,1,-1,2]],
 ['4.2','找一对线性相关的向量','拖动橙色向量，试着让两根箭头落在同一条直线上。',[2,1,-1,2]],
 ['5.1','把一个向量投到另一个方向','拖动绿色方向或橙色目标。蓝色虚线是从目标到投影点的残差。',[3,1,1,3]],
 ['6.3','移动基，保留同一根箭头','拖动绿色和橙色基向量。蓝色向量不动，观察它在新基下的坐标。',[1,0,1,2]]
])L(id,name,desc,values.map((v,i)=>slide(['绿 · 横 $u_1$','绿 · 纵 $u_2$','橙 · 横 $v_1$','橙 · 纵 $v_2$'][i],v)),planar)
function space(vals,reg,az,el,id){
 const [s,t,h]=vals
 const bounds=id==='3.3'?Math.max(3.35,Math.hypot(2,2,2*Math.abs(s)+Math.abs(t))):Math.hypot(2,2,2+Math.abs(h||0))
 const F=([x,y,z])=>plus([250,151],times(145/bounds,project([x,y,z],az,el).slice(0,2))),o=F([0,0,0])
 let body='',txt=''
 for(let i=0;i<3;i++){
  const a=[0,0,0];a[i]=3.2
  body+=line(F(times(-1,a)),F(a),grey,1.25,'4 4')+label(plus(F(a),[8,-6]),'xyz'[i],grey,16)
 }
 const u=[1,0,.5],v=[0,1,.5]
 function plane(u,v,k,pig=green){
  const f=(x,y)=>F(plus(plus(times(x,u),times(y,v)),[0,0,k]))
  body+=poly([f(-2,-2),f(2,-2),f(2,2),f(-2,2)],pig+'19',pig,1.15)
  for(let i=-2;i<=2;i+=.5)body+=line(f(i,-2),f(i,2),pig+'56')+line(f(-2,i),f(2,i),pig+'56')
 }
 if(id==='3.3'){
  plane([1,0,0],[0,1,0],0)
  plane([1,0,0],[0,1,s],t,orange)
  if(s!==0){
   let y=-t/s;body+=line(F([-4,y,0]),F([4,y,0]),blue,3.5)
   txt=String.raw`两平面相交，$z=0,\ y=-\frac{${t}}{${s}}$，$x$ 任意。${Math.abs(y)>2?'交线位于显示的平面片之外。':'蓝线是解集。'}`
  }else txt=t===0?'两平面重合，解有两个自由变量。':'两平面平行且不重合，方程组无解。'
 }else if(id==='3.2'||id==='4.3'){
  const w=[1,1,1+s]
  plane(u,v,0)
  body+=arrow(o,F(u),green,'u')+arrow(o,F(v),orange,'v')+arrow(o,F(w),blue,'w')+line(F([1,1,1]),F(w),purple,2,'4 4')
  txt=String.raw`$\det[u,v,w]=${fmt(s)}$。${s?'第三列离开原来的平面，三列无关，秩为 3。':'第三列恰为前两列之和，秩为 2。'}${id==='4.3'?(s?'全部三列组成极大无关组。':'可取 $u,v$ 作为极大无关组。'):''}`
 }else{
  const k=h||0,w=[s,t,.5*(s+t)+k],p=F([0,0,k]),a=F([s,0,s*.5+k]),b=F([0,t,t*.5+k])
  if(k)plane(u,v,0,grey)
  plane(u,v,k)
  body+=line(a,F(w),orange,1.8,'4 3')+line(b,F(w),green,1.8,'4 3')+arrow(p,a,green,'su')+arrow(p,b,orange,'tv')+arrow(o,F(w),blue,'w')+disc(F(w),blue)
  if(k)body+=arrow(o,p,purple,'p')
  txt=String.raw`$u=(1,0,\frac12)^T,\ v=(0,1,\frac12)^T$。$$w=${k?'(0,0,'+k+')^T+':''}su+tv=${vec(w)}$$${id==='4.1'?'第三分量始终等于前两分量之和的一半。':k?'彩色平面从灰色的齐次解空间平移而来，经过特解 $(0,0,'+k+')^T$，不再含原点。':'平面经过原点，对线性组合封闭。'}`
 }
 return [body,txt]
}
const st=[slide('系数 $s$',1.5,2),slide('系数 $t$',1,2)]
L('3.2','三列能否撑起体积','前两根向量固定。让蓝色箭头靠近绿色平面，观察秩何时下降。',[slide('竖直偏移',1,1.5)],space,true)
L('3.3','两个约束如何相交','绿色平面 $z=0$，橙色平面 $z=sy+t$。令斜率为零，再调截距。',[slide('斜率 $s$',1,1),slide('截距 $t$',.5,1.5)],space,true)
L('4.1','两根向量张成一张平面','分别改变两根向量的系数，蓝色端点能离开这张平面吗？',st,space,true)
L('4.3','何时需要第三根向量','把第三根向量推到面内再拉出，留意极大无关组的大小。',[slide('高度差',0,1.5)],space,true)
L('4.4','经过原点的平面与平移','调整高度，辨认线性子空间与平移后的仿射平面。',[...st,slide('平移高度',0,1.5)],space,true)
L('4.5','特解把整个核平移','观察 $2z-x-y=2h$ 的解。调 $s,t$ 选解，调 $h$ 改变右端。',[...st,slide('高度 $h$',1,1.5)],space,true)

const permutations=[]
function permutationsOf(head,tail){
 if(!tail.length)permutations.push(head)
 tail.forEach(v=>permutationsOf([...head,v],tail.filter(w=>w!==v)))
}
permutationsOf([],[1,2,3,4])
for(let id of ['1.2','1.3'])L(id,id==='1.2'?'逆序就是连线交叉':'逐个查看四阶的 24 项',id==='1.2'?'上排位置固定，下排按排列连线。数出有多少对线交叉。':'四行各选一个位置，每列也恰有一个。更换排列看展开项和符号。',[['排列序号',1,24,1,14]],([index])=>{
 const p=permutations[index-1],pairs=[]
 p.forEach((x,i)=>p.slice(i+1).forEach(y=>{if(x>y)pairs.push(x+','+y)}))
 const n=pairs.length,sign=n%2?'-':'+'
 let body=seq(4,i=>{
  if(id==='1.3')return seq(4,j=>label([129+80*j,57+62*i],'a'+'₁₂₃₄'[i]+'₁₂₃₄'[j],p[i]===j+1?rgb[i]:'#a2b1b1',p[i]===j+1?29:19))
  const x=92+i*105,q=92+(p[i]-1)*105
  return line([x,71],[q,223],rgb[i],3)+label([x,53],i+1,rgb[i],24)+label([q,260],p[i],rgb[i],24)
 })
 return [body,`排列 $${p.join('')}$ 的逆序数为 $${n}$，${n?'逆序对为 '+pairs.map(x=>'$('+x+')$').join('、'):'没有逆序'}。展开项为 $${sign}${p.map((x,i)=>'a_{'+(i+1)+x+'}').join('')} $。`]
})
L('1.5','定位余子式','调节行列号。划去灰线所在行列，观察剩下的四个数。',[['行号',1,3,1,1],['列号',1,3,1,2]],([i,j])=>{
 const a=[[1,3,-2],[2,0,4],[1,-1,3]],b=a.filter((_,r)=>r+1!==i).map(row=>row.filter((_,c)=>c+1!==j)),m=det2(...b),k=(i+j)%2?-1:1
 return [seq(3,r=>seq(3,c=>label([138+112*c,82+75*r],a[r][c],i===r+1&&j===c+1?orange:i===r+1||j===c+1?grey:green,29)))+line([78,75*i-2],[417,75*i-2],grey,2)+line([26+112*j,33],[26+112*j,260],grey,2),String.raw`$M_{${i}${j}}=\det ${M(...b)}=${m}$。棋盘格乘数为 $${k}$，代数余子式为 $${m*k}$，原元素乘它得到 $${a[i-1][j-1]*m*k}$。`]
})
L('2.1','把两个约束画成直线','改变 $x+y=b_1$ 与 $x-y=b_2$ 的常数项，看交点怎样移动。',[slide('$b_1$',2),slide('$b_2$',1)],([a,b])=>{
 const {body,f}=grid(),x=(a+b)/2,y=(a-b)/2
 return [body+line(f([-10,a+10]),f([10,a-10]),green,2.5)+line(f([-10,-10-b]),f([10,10-b]),orange,2.5)+disc(f([x,y]),blue,7)+label(plus(f([x,y]),[0,-17]),'('+x+','+y+')',blue),String.raw`把两式相加、相减，得 $x=\frac{b_1+b_2}2=${x},\ y=\frac{b_1-b_2}2=${y}$。`]
})
function arrows(vals,reg,az,el,id){
 const [theta,d,k]=vals,t=theta*Math.PI/180,u=[Math.cos(t),Math.sin(t)],{body,o,f}=grid(37)
 let a,b,q='',next='',art=body
 if(id==='2.2'){
  a=times(1.5,[d*u[0],u[1]]);b=times(1.5,[u[0],u[1]])
  const rev=[1.5*d*u[0],1.5*d*u[1]]
  art+=arrow(o,f(rev),purple,'BAe₁')+arrow(o,f(b),orange,'Be₁')
  q=`先旋转再拉伸得到 $ABe_1\\approx ${vec(times(2/3,a))}$。反过来 $BAe_1\\approx ${vec(times(2/3,rev))}$。图中各向量放大 1.5 倍。`
  return [art+arrow(o,f(a),green,'ABe₁'),q]
 }
 const A=id==='5.3'?[[2,1],[0,1]]:id==='5.4'?[[2,1],[1,2]]:[[d,0],[0,k]]
 a=A.map(row=>dot(row,u))
 if(id==='5.3')a=[Math.pow(2,d)*(u[0]+u[1])-u[1],u[1]]
 let z=id==='5.3'?Math.min(1,3/Math.hypot(...a)):1
 if(id==='5.4'){
  const v=[-u[1],u[0]],w=A.map(row=>dot(row,v))
  art+=arrow(o,f(v),blue,'v')+arrow(o,f(w),purple,'Av')
  q=String.raw`$A=${M(...A)}$。令 $Q=[u,v]$，$Q^TAQ\approx ${M([dot(u,a),dot(u,w)],[dot(v,a),dot(v,w)])}$。转到 $45^\circ$ 观察两个非对角元。`
 }else if(id==='5.3')q=String.raw`$A=${M(...A)}$，$A^{${d}}=${M([2**d,2**d-1],[0,1])}$。橙色箭头约为 $${vec(a)}$，图上两箭头同时缩放以适应画面。`
 else q=String.raw`$A=${M(...A)}$，$Au\approx ${vec(a)}$。${Math.abs(det2(u,a))<1e-8?'沿同一条直线，特征值为 $'+fmt(dot(u,a))+'$。':'两者不共线，当前方向不是特征方向。'}`
 reg(f(times(z,u)),([x,y],set)=>set(0,Math.atan2(o[1]-y,x-o[0])*180/Math.PI))
 return [art+line(f(times(-10,u)),f(times(10,u)),green,1.5,'6 5')+arrow(o,f(times(z,a)),orange,id==='5.3'?'Aᵏu':'Au')+arrow(o,f(times(z,u)),green,'u',true),q]
}
const angle=['角度（度）',-180,180,1,35]
L('2.2','交换旋转和拉伸的次序','以第一根标准基向量为输入。$A$ 水平拉伸，$B$ 逆时针旋转。比较紫色与绿色输出。',[angle,['水平倍数',.25,2.5,.25,2]],arrows)
L('5.2','追踪特征方向','拖动绿色单位向量。当橙色的像落在绿色虚线上时，读出伸缩因子。',[angle,slide('横轴倍数',2.5),slide('纵轴倍数',-1.5)],arrows)
L('5.3','连续变换与矩阵幂','拖动绿色输入或改变次数。特征方向 $(1,0)^T$ 被反复加倍，另一方向 $(-1,1)^T$ 保持不动。',[angle,['作用次数',0,4,1,1]],arrows)
L('5.4','转动一对正交基','绿色与蓝色是始终垂直的两根基，橙色与紫色是它们在对称矩阵下的像。',[angle],arrows)
L('2.5','块乘法如何拼接','同一个矩阵向量乘积可以在不同位置分块。拖动分界，查看每块对结果的贡献。',[['竖向分界列',1,3,1,2],['横向分界行',1,2,1,1]],([c,r])=>{
 const A=[[1,2,0,-1],[2,0,1,1],[0,1,2,0]],x=[1,2,-1,3],y=A.map(row=>dot(row.slice(0,c),x)),z=A.map(row=>dot(row.slice(c),x.slice(c)))
 return [seq(3,i=>seq(4,j=>label([77+j*58,92+i*68],A[i][j],rgb[2*(i>=r)+(j>=c)],25)))+line([48+c*58,45],[48+c*58,260])+line([34,49+68*r],[283,49+68*r])+label([310,157],'×',grey,26)+seq(4,j=>label([378,62+j*58],x[j],j<c?green:orange,25))+line([344,24+c*58],[425,24+c*58]),String.raw`按前 $${c}$ 列与其余列分开算，再逐行相加。$$Ax=${M(...y.map(v=>[v]))}+${M(...z.map(v=>[v]))}=${M(...plus(y,z).map(v=>[v]))}$$横向分界决定上面保留几行，改变分界不会改变乘积。`]
})
function quadratic([a,b,c],reg,az,el,id){
 const h=(x,y)=>a*x*x+2*b*x*y+c*y*y,D=a*c-b*b
 const zScale=1.8/Math.max(1,Math.abs(a)+Math.abs(c)+2*Math.abs(b))
 const f=(x,y)=>project([x,y,h(x,y)*zScale/2],az,el)
 const points=Array.from({length:25},(_,i)=>Array.from({length:25},(_,j)=>f(i/6-2,j/6-2)))
 const sizes=points.flat().map(p=>p[1]).concat([-2.8,2.8])
 const low=Math.min(...sizes),high=Math.max(...sizes),factor=265/(high-low)
 const pos=p=>plus([250,150],times(factor,[p[0],p[1]-(low+high)/2]))
 let art=seq(3,i=>{let t=[0,0,0];t[i]=2.8;return line(pos(project(times(-1,t),az,el)),pos(project(t,az,el)),grey,1.2)+label(plus(pos(project(t,az,el)),[7,-6]),'xyz'[i])})
 let cells=[]
 for(let i=0;i<24;i++)for(let j=0;j<24;j++)cells.push([points[i][j],points[i+1][j],points[i+1][j+1],points[i][j+1]])
 for(let p of cells.sort((a,b)=>a[0][2]-b[0][2])){
  const height=p.reduce((s,q)=>s-q[1]*Math.cos(el)+q[2]*Math.sin(el),0)/4,col=height>=0?green:orange
  art+=poly(p.map(pos),col+'58',col+'b3',.78)
 }
 const status=D<0?'不定':D>0?(a>0?'正定':'负定'):a+c>0?'半正定（有平坦方向）':a+c<0?'半负定（有平坦方向）':'零二次型'
 const m=(a+c)/2,r=Math.hypot((a-c)/2,b)
 const desc=id==='5.6'?(a?String.raw`配方得 $${a}(x+\frac{${b}}{${a}}y)^2+\frac{${fmt(D)}}{${a}}y^2$。`:'首个平方项系数为零，先换元或改选另一平方项。'):id==='5.7'?`顺序主子式为 $${a},${fmt(D)}$。`:`特征值约为 $${fmt(m+r)},${fmt(m-r)}$。`
 return [art,String.raw`$A=${M([a,b],[b,c])}$。${desc}当前为**${status}**。绿色表示非负，橙色表示负值。为便于比较，图面高度按系数自动缩放。`]
}
for(const [id,name,s] of [['5.5','旋转观察二次曲面',[1,.5,-1]],['5.6','从完全平方走向鞍面',[1,1,1]],['5.7','把碗底压出平坦方向',[2,.5,2]]])L(id,name,'拖动图面旋转。改变 $z=ax^2+2bxy+cy^2$ 的系数，找出从正定变为不定的临界点。',s.map((x,i)=>slide('abc'[i],x,2,.25)),quadratic,true)
function polynomial([a,b,c,k=1],reg,az,el,id){
 let {body,o,f}=grid()
 const functions=[x=>a+b*x+c*x*x,x=>b+2*c*x,x=>2*c,x=>0]
 const indexes=id==='6.1'?[0]:id==='6.2'?[0]:[0,k]
 let art=body
 for(const i of indexes){
  let arr=Array.from({length:241},(_,j)=>{let x=j/18-6.6667;return f([x,functions[i](x)])})
  art+=`<polyline fill="none" stroke="${i?orange:green}" stroke-width="3" points="${arr.map(pt).join(' ')}"/>`
 }
 art+=disc(f([0,a]),green)
 const result=[[a,b,c],[b,2*c,0],[2*c,0,0],[0,0,0]][k]
 let txt=id==='6.1'?(a===0?'当前满足 $p(0)=0$。这些多项式组成子空间。':'当前常数项非零。所有常数项固定为这个值的多项式不含零多项式。'):id==='6.2'?`在基 $(1,t,t^2)$ 下的坐标为 $${vec([a,b,c])}$。改成 $(1,1+t,t^2)$，同一曲线的坐标变成 $${vec([a-b,b,c])}$。`:String.raw`绿色为原多项式，橙色为 $${k}$ 次求导后的函数。$D^{${k}}${vec([a,b,c])}=${vec(result)}$。${k===1?'改变常数项，观察导数是否变化。':'次数越低，越早被送到零。'}`
 return [art,txt]
}
for(let [id,title,desc] of [['6.1','固定常数项的多项式集合','改变常数项，看看图像是否经过原点。'],['6.2','用三根基描述一条曲线','改变坐标，观察同一函数在两套基下的表示。'],['6.4','导数忽略了什么','保持斜率和二次项不变，只平移曲线。'],['6.5','连续求导的矩阵表示','反复作用求导矩阵，观察第几次输出一定变成零。']])L(id,title,'取 $p(t)=a+bt+ct^2$，图中横轴表示 $t$。'+desc,[slide('常数项 $a$',-1),slide('一次项 $b$',1),slide('二次项 $c$',.5),...id==='6.5'?[['求导次数',1,3,1,1]]:[]],polynomial)
for(let [id,title] of [['1.4','哪些操作改变行列式'],['3.1','矩阵工作台 · 逐步消元']])LAB[id]={title,intro:(id==='3.1'?'初次尝试可选“两行入门”，点“单步消元”看前后对照。':'试试交换两行，再撤回做一次倍加。比较行列式的变化。')+'R 代表行，C 代表列。输入时用空格分列、换行分行。',matrix:true}
