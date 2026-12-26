'use strict'
// Orthographic projection. Geometry is recomputed from vectors for each view.
const surfaces=[{name:'双曲抛物面',f:(x,y)=>.48*(x*x-y*y)},{name:'椭圆抛物面',f:(x,y)=>.37*(x*x+y*y)-1.3},{name:'抛物柱面',f:(x,y)=>.54*y*y-.72}]
function project([x,y,z],az,el){
 const c=Math.cos(az),s=Math.sin(az)
 return [x*c-y*s,(x*s+y*c)*Math.sin(el)-z*Math.cos(el),(x*s+y*c)*Math.cos(el)+z*Math.sin(el)]
}
function mountain(canvas,surface=surfaces[0]){
 const c=canvas.getContext('2d')
 let az=.60,el=.45,drag
 function draw(){
  const {width:w,height:h}=canvas.getBoundingClientRect(),ratio=devicePixelRatio
  canvas.width=w*ratio;canvas.height=h*ratio;c.scale(ratio,ratio)
  const unit=Math.min(w/6.1,h/5.45),lines=34,points=[]
  function pos(x,y,z){const [u,v,d]=project([x,y,z],az,el);return [w*.5+u*unit,h*.49+v*unit,d,z]}
  function shape(ps,fill,stroke,weight=.7){
   c.beginPath();for(let [x,y] of ps)c.lineTo(x,y)
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()
  }
  for(let i=0;i<=lines;i++){
   let arr=[],x=4*i/lines-2
   for(let j=0;j<=lines;j++){let y=4*j/lines-2;arr.push(pos(x,y,surface.f(x,y)))}points.push(arr)
  }
  const faces=[],ink=dark()?'#b1ebdb':'#006353'
  for(let i=0;i<lines;i++)for(let j=0;j<lines;j++)faces.push([points[i][j],points[i+1][j],points[i+1][j+1],points[i][j+1]])
  for(let k=0;k<3;k++){
   let f=t=>pos(...[0,1,2].map(i=>i===k?t:0)),a=f(-2.55),b=f(2.55)
   shape([a,b],null,ink,1.05)
   c.fillStyle=ink;c.font='italic 16px Georgia';c.fillText('xyz'[k],b[0]+6,b[1]+4)
  }
  faces.sort((a,b)=>a[0][2]-b[0][2])
  for(let ps of faces){
   const t=ps[0][3],l=58+13*t-2*ps[0][2]
   shape(ps,`hsla(${165-10*t},56%,${l}%,.81)`,'#004e4b99',.69)
  }
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag)return;az=drag[2]-(e.clientX-drag[0])*.012;el=Math.min(1.4,Math.max(-.25,drag[3]+(e.clientY-drag[1])*.009));draw()}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.title='拖动旋转 · '+surface.name
 if(window.meshSize)window.meshSize.disconnect()
 window.meshSize=new ResizeObserver(draw);window.meshSize.observe(canvas);draw()
}
const green='#007569',orange='#c15419',blue='#345dba',grey='#657985',purple='#7a43a1'
const rgb=[green,orange,blue,purple]
const pt=a=>a.map(v=>Number(v.toFixed(2))).join(',')
const plus=(a,b)=>a.map((x,i)=>x+b[i]), times=(s,a)=>a.map(x=>x*s), minus=(a,b)=>plus(a,times(-1,b))
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fmt=x=>Math.abs(x)<1e-8?'0':String(+x.toFixed(4))
const line=([x,y],[u,v],color=grey,w=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round"/>`
const poly=(arr,fill,edge='none',w=1)=>`<polygon points="${arr.map(pt).join(' ')}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`
const label=([x,y],txt,color=grey,size=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="600" paint-order="stroke" stroke="#f6faf9" stroke-width="3">${txt}</text>`
const disc=([x,y],color,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="2"/>`
function arrow(o,p,color,name='',handle=false){
 const [x,y]=minus(p,o),l=Math.hypot(x,y)
 if(l<1)return handle?disc(p,color,7):''
 const d=Math.min(11,l*.45),v=[x/l,y/l],af=minus(p,times(d,v)),n=times(.46*d,[-v[1],v[0]])
 return line(o,af,color,3)+poly([p,plus(af,n),minus(af,n)],color,color)+(handle?disc(p,color,7):'')+(name?label(plus(p,[x<0?-14:14,y<0?-7:16]),name,color,17):'')
}
function art(i){
 const [bg,ink,hot]=[['#d9eee8',green,orange],['#e7ebff','#435eab','#b44381'],['#feedd6','#b75c20','#037965'],['#e5eff8','#1c6b94','#c4583a'],['#ece5f6','#703e95','#aa6116'],['#e1efdf','#3c7451','#386ab0']][i-1]
 let body='',o=[86,104]
 const wire=(p,q)=>line(p,q,ink+'66',.9)
 if(i===1||i===6){
  let a=[112,-11],b=i===1?[38,-64]:[57,-42],f=(x,y)=>plus(o,plus(times(x,a),times(y,b)))
  body=poly([o,f(1,0),f(1,1),f(0,1)],ink+'25',ink,1.4)+seq(7,j=>wire(f(j/6,0),f(j/6,1))+wire(f(0,j/6),f(1,j/6)))
  if(i===6){let t=[-4,-47];body+=seq(4,j=>{let p=f(j%2,j>>1);return wire(p,plus(p,t))})+poly([o,f(1,0),f(1,1),f(0,1)].map(p=>plus(p,t)),hot+'29',hot,1.4)}
  body+=arrow(o,f(1,0),ink)+arrow(o,f(0,1),hot)+disc(o,ink)
 }else if(i===2||i===3){
  body=seq(2,j=>`<path d="M${(j?231:89)} 26h${j?10:-10}v91h${j?-10:10}" fill="none" stroke="${ink}" stroke-width="3"/>`)+seq(12,k=>{
   let x=105+k%4*37,y=44+Math.floor(k/4)*27
   if(i===2)return `<rect x="${x-11}" y="${y-10}" width="23" height="19" rx="3" fill="${k===6||k===10?hot:ink}" opacity="${.28+(k*7%13)/18}"/>`
   return label([x,y+6],k%4<Math.floor(k/4)?'0':k%4===Math.floor(k/4)?'1':'∗',k%4===Math.floor(k/4)?hot:ink,20)
  })
 }else if(i===4){
  o=[158,90];body=poly([[56,82],[149,40],[256,76],[157,119]],ink+'20',ink)+arrow(o,[154,16],hot)+arrow(o,[223,80],ink)+arrow(o,[124,61],ink)+line(o,[103,112],ink,1,'4 3')+disc(o,hot)
 }else{
  body=`<g transform="rotate(-21 160 74)">${seq(5,j=>`<ellipse cx="160" cy="74" rx="${18+j*19}" ry="${8+j*8}" fill="${ink}0e" stroke="${ink}" stroke-width="1.35"/>`)}${arrow([160,74],[268,74],ink)}${arrow([160,74],[160,22],hot)}</g>`
 }
 return `<div class="thumb" style="--thumb:${bg};--ink:${ink}"><svg viewBox="0 0 320 144" aria-hidden="true">${body}</svg></div>`
}
