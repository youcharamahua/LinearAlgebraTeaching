'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const katex=require('../vendor/katex.min.js')
const sandbox=vm.createContext({CH:{},HW:{},LAB:{}})
for(const fn of ['data/course.js','data/insights.js','data/work.js','data/coaching.js','assets/geometry.js','assets/matrix.js','assets/labs.js','assets/atlas.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',fn),'utf8'),sandbox,{filename:fn})
}
const {CH,HW,LAB}=sandbox
const {Algebra:X,FORMULAS,COACH,COMPARE}=vm.runInContext('({Algebra,FORMULAS,COACH,COMPARE})',sandbox)
assert.equal(Object.keys(COACH).length,30)
assert.equal(Object.keys(COMPARE).length,28)
let mathCount=0,terms=0,scenes=0,links=0,problems=0
const combos=[{}, {'\\binom':'{C_{#1}^{#2}}'}]
function scan(v,source){
 if(typeof v==='object'){for(const val of Object.values(v))scan(val,source);return}
 if(typeof v!=='string')return
 const rest=v.replace(/(\${1,2})([^$]+?)\1/g,(_,delim,eq)=>{
  for(const macros of combos){
   try{katex.renderToString(eq.trim(),{throwOnError:true,displayMode:delim.length===2,strict:'ignore',trust:false,macros})}
   catch(err){console.error('Bad TeX in',source,eq,err.message);process.exitCode=1}
  }
  assert(!eq.includes('/'),source+' slash used in math '+eq)
  mathCount++
  return ''
 })
 assert(!rest.includes('$'),source+' unmatched token '+rest)
}
assert.equal(Object.keys(LAB).length,30)
assert.equal(FORMULAS.length,60)
for(const [id,title,eq,use] of FORMULAS)scan(['$$'+eq+'$$',use],id+' '+title)
for(const [c,lessons] of Object.entries(CH)){
 assert.equal(lessons.length,[0,5,5,3,5,7,5][c])
 lessons.forEach((l,i)=>{
  const id=c+'.'+(i+1)
  const coach=COACH[id]
  assert(coach.example&&coach.hints.length===2&&coach.hints.every(Boolean),id)
  for(const ref of coach.refs)assert(ref==='start'||(LAB[ref]&&Number(ref)<Number(id)),id+' prerequisite '+ref)
  scan(coach,id+' introduction and hints')
  scan(l,id)
  assert(l.insight?.title&&l.insight?.reason)
  for(const link of l.insight.links)assert(LAB[link],link)
  assert.equal(l.quiz[1].length,3)
  assert(l.quiz[1][l.quiz[2]]&&l.quiz[3])
  assert(Object.keys(l.terms).length>=5)
  for (const [term,def] of Object.entries(l.terms))assert(def,id+' '+term)
  assert(HW[c].filter(t=>t.refs[0]===id).length>=4)
  terms+=Object.keys(l.terms).length
  const lab=LAB[id]
  assert(lab)
  scan(lab,id)
  if(!lab.matrix){
   const defaults=lab.controls.map(x=>x[4])
   const [label,contrast,explanation]=COMPARE[id]
   assert(label&&explanation&&contrast.length===defaults.length,id)
   assert(contrast.some((v,j)=>v!==defaults[j]),id)
   contrast.forEach((v,j)=>{
    const [,lo,hi,step]=lab.controls[j]
    assert(v>=lo&&v<=hi&&Number.isInteger((v-lo)/step),id+' invalid comparison value')
   })
   const [art,words]=lab.draw(contrast,()=>{},-.58,.63,id)
   assert(!/NaN|undefined|Infinity/.test(art+words),id)
   scan(words,id+' comparison')
   const cases=[defaults,...[1,2].map(j=>lab.controls.map(x=>x[j])),lab.controls.map(x=>Math.max(x[1],Math.min(x[2],0)))]
   lab.controls.forEach(([_,min,max,step],idx)=>{
    for(let x=min;x<=max;x+=step*Math.max(1,Math.ceil((max-min)/step/12))){
     const values=defaults.slice();values[idx]=x;cases.push(values)
    }
   })
   for(const v of cases){
    const [svg,txt]=lab.draw(v,()=>{},-.58,.63,id)
    assert(!/NaN|undefined|Infinity/.test(svg+txt),id+' invalid coordinates')
    scan(txt,id+' interactive result');scenes++
   }
  }
 })
 for(let i=0;i<HW[c].length;i++){
  const t=HW[c][i],id=c+'-'+t.n
  assert.equal(t.n,i+1);assert(t.question&&t.idea&&t.law&&t.answer&&t.check&&t.steps.length>=2)
  scan(t,id)
  for(const ref of t.refs){assert(LAB[ref],id+' unknown link '+ref);links++}
  problems++
 }
}
const {tabs}=vm.runInContext('Atlas',sandbox)
assert.equal(tabs.length,4)
let atlasChecks=0
for(const [key,title,desc,sliders,draw,presets,refs] of tabs){
 for(const ref of refs)assert(LAB[ref],ref)
 const cases=presets.map(x=>x[1])
 for(let j=0;j<32;j++)cases.push(sliders.map(([_,lo,hi,step],i)=>lo+step*((j*(i+1)+Math.floor(j/3))%(1+Math.round((hi-lo)/step)))))
 for(const values of cases){
  const [chart,result]=draw(values,-.73,.55)
  assert(!/NaN|Infinity|undefined/.test(chart+result),key)
  scan(result,key)
  atlasChecks++
 }
}
const reduced=a=>a.map(row=>row.map(X.tex).join(',')).join(';')
assert.equal(X.tex(X.parse('-0.125')),'-\\frac{1}{8}')
assert.equal(X.tex(X.parse('3/-9')),'-\\frac{1}{3}')
for(const sample of ['1/0','NaN','1e3','', '<1>'])assert.throws(()=>X.parse(sample))
assert.throws(()=>X.matrix('1 2\n1'))
const target=X.matrix('1 2 3;4 5 6;7 8 11')
for(const axis of ['R','C']){
 for(const kind of ['swap','scale','add']){
  const k=X.parse('3/7'),changed=X.op(target,{i:0,j:2,k,kind,axis})
  const revert=kind==='scale'?X.inv(k):X.neg(k)
  assert.equal(reduced(X.op(changed,{i:0,j:2,k:revert,kind,axis})),reduced(target))
  const d=X.det(target)
  assert.equal(X.tex(X.det(changed)),X.tex(kind==='scale'?X.mul(k,d):kind==='swap'?X.neg(d):d))
 }
}
function eliminate(a,k){
 let n=0
 for(let op;(op=X.next(a,k));){
  a=X.op(a,op);assert(++n<80)
 }
 return a
}
assert.equal(reduced(eliminate(X.matrix('1 2 -1 2;2 5 1 9;-1 -1 2 1'),3)),'1,0,0,-1;0,1,0,2;0,0,1,1')
assert.equal(reduced(eliminate(X.matrix('2 1 1 0;1 2 0 1'),2)),'1,0,\\frac{2}{3},-\\frac{1}{3};0,1,-\\frac{1}{3},\\frac{2}{3}')
let count=0
for(let a=-3;a<=3;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)for(let d=-3;d<=3;d++){
 const M=X.matrix(a+' '+b+' 1 0;'+c+' '+d+' 0 1'),D=a*d-b*c
 const R=eliminate(M,2)
 if(D){
  const v=[d,-b,-c,a].map(x=>X.tex(X.q(BigInt(x),BigInt(D))))
  assert.equal(reduced(R),'1,0,'+v.slice(0,2).join(',')+';0,1,'+v.slice(2).join(','))
 }else assert.equal(R[1][0].n+R[1][1].n,0n)
 count++
}
console.log({problems,terms,mathCount,links,scenes,atlasChecks,matrices:count})
