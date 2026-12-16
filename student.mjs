import {openAccess,request} from './access.mjs'
import {papers,title} from './lib/papers.mjs'
import {finals,isFinal} from './lib/final.mjs'
import {finalQuestion} from './lib/fe-view.mjs'
const $=id=>document.getElementById(id),box=$('activity')
const params=new URLSearchParams(location.search)
const mode=params.get('mode')==='final'?'final':'student'
const stages=['Diagnosis','Warm-up','Practice','Final Challenge']
const chapters=['q1-limits','q2-differentiation','q3-integration','q4-series']
const topics=['Limits','Differentiation','Integration','Power Series']
let auth,rows=[],id=isFinal(params.get('set'))?params.get('set'):'fe26-1',i=0
if(mode==='final'){
 $('title').textContent='Final Exam · Diagnosis & Nubo'
 $('intro').textContent='Enter your registration number for Final Exam preparation. Your first answer for each part is saved separately from assessment scores.'
}
for(const k of Object.keys(papers))$('sets').add(new Option(title(k),k))
for(const k of Object.keys(finals))$('session').add(new Option(title(k),k))
function add(root,tag,text,action){
 const el=document.createElement(tag)
 el.textContent=text
 if(action)el.onclick=action
 root.append(el)
 return el
}
const part=()=>finals[id][i][0]
const find=(level)=>rows.find(r=>r.id===id&&r.part===part()&&r.stage===stages[level])
function show(history){
 $('history').hidden=!history
 $('learn').hidden=history
 $('error').textContent=''
 scrollTo(0,0)
}
function records(){
 show(true)
 for(const [root,filter] of [['attempts',r=>r.stage==='Assessment'],['baseline',r=>r.stage==='Diagnosis'],['games',r=>r.reward]]){
  const el=$(root)
  el.replaceChildren()
  const list=rows.filter(filter).reverse()
  if(!list.length)add(el,'p','No records yet.')
  for(const r of list){
   const line=[new Date(r.time).toLocaleString(),title(r.id),r.part,r.stage,r.score+'/'+r.max,r.reward].filter(Boolean).join(' · ')
   add(el,'p',line).className='record'
  }
 }
}
$('open').onsubmit=async e=>{
 e.preventDefault()
 $('entry').inert=true
 try{
  ;({auth,rows}=await openAccess($('number').value))
  $('number').value=''
  $('entry').hidden=true
  $('workspace').hidden=false
  if(mode==='student')records()
  else{
   const index=finals[id].findIndex(q=>q[0]===params.get('part'))
   choose(Math.max(0,index))
   if(index>=0&&find(0))present([1,2,3].find(n=>!find(n))||1)
  }
 }catch(e){$('error').textContent=e.message}
 finally{$('entry').inert=false}
}
$('choose').onsubmit=e=>{
 e.preventDefault()
 try{sessionStorage.setItem('ns.open.'+$('sets').value,JSON.stringify({reg:auth.reg,expires:Date.now()+60000}))}catch{}
 location.href='quiz.html?access=student&set='+encodeURIComponent($('sets').value)
}
$('records').onclick=records
$('exit').onclick=()=>location.reload()
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
$('prepare').onclick=()=>choose(i)
$('session').onchange=()=>{id=$('session').value;choose(0)}
$('part').onchange=()=>choose(Number($('part').value))
$('back').onclick=()=>choose(i-1)
$('next').onclick=()=>choose(i+1)
function choose(n){
 i=n
 show(false)
 $('session').value=id
 $('part').replaceChildren(...finals[id].map(([label],index)=>new Option(label,index)))
 $('part').value=String(i)
 $('back').disabled=!i
 $('next').disabled=i===finals[id].length-1
 if(find(0))feedback(find(0))
 else present(0)
}
$('review').onclick=()=>{
 box.replaceChildren()
 add(box,'h2','Review · Diagnosis')
 finals[id].forEach(([label],index)=>{
  const r=rows.find(a=>a.id===id&&a.part===label&&a.stage==='Diagnosis')
  const status=r?'Answer '+ 'ABCD'[r.answer]+' · '+r.score+'/'+r.max:'Not answered'
  add(box,'button',label+' · '+status,()=>choose(index))
 })
}
function header(level){
 box.replaceChildren()
 const div=add(box,'div','')
 div.className='stage'
 const img=add(div,'img','')
 img.src=level===1||level===2?'nubo-study.png':'nubo-test.png'
 img.alt='Nubo'
 add(div,'h2',part()+' · '+stages[level]+' · '+topics[Number(part()[0])-1])
}
function feedback(row,detail){
 const level=stages.indexOf(row.stage)
 header(level)
 add(box,'p',(level?row.reward:'Baseline')+' · '+row.score+'/'+row.max).className='record'
 add(box,'p','Your answer · '+ 'ABCD'[row.answer]+' · '+finals[id][i][4][row.answer])
 if(detail)add(box,'p',(row.score?'Correct. ':'Answer '+ 'ABCD'[detail.correct]+'. ')+detail.why)
 else add(box,'p',row.score?'Correct':'Needs practice')
 add(box,'p','Practise the same exam part with less help at each stage. Your first diagnosis stays unchanged.')
 const buttons=add(box,'div','')
 buttons.className='row'
 const next=[1,2,3].find(n=>!find(n))||1
 add(buttons,'button','Start Practice · '+part(),()=>present(next)).className='primary'
 for(const n of [1,2,3])add(buttons,'button',stages[n]+(find(n)?' ✓':''),()=>present(n))
 if(i<finals[id].length-1)add(box,'button','Next · '+finals[id][i+1][0]+' →',()=>choose(i+1))
}
function present(level){
 header(level)
 const exam=finals[id],choices=exam[i][4]
 const [prompt,formula]=finalQuestion(exam,id==='fe25-1',i)
 if(level===1||level===2){
  const link=add(box,'a','Open topic notes ↗')
  link.href='NumSphere_Final_Exam_Notes/'+chapters[Number(part()[0])-1]+'.html?set='+id
  link.target='_blank';link.rel='noopener'
 }
 if(level===1)add(box,'p','Warm-up · Compare two choices from the original question.')
 if(level===2)add(box,'p','Practice · Try all four choices with your notes.')
 if(level===3)add(box,'p','Final Challenge · Solve the original part on your own.')
 add(box,'p',prompt)
 const math=add(box,'div','')
 math.id='formula';math.className='formula';math.innerHTML=formula
 const grid=add(box,'div','');grid.className='grid'
 let answer=null,attempt=crypto.randomUUID()
 const submit=add(box,'button','Submit answer')
 submit.className='primary';submit.disabled=true
 const base=find(0)
 // During warm-up compare the submitted baseline choice with the correct one.
 const indices=level===1?base.pair:[0,1,2,3]
 for(const n of indices){
  const button=add(grid,'button','ABCD'[n]+' · '+choices[n].replaceAll(' | ','\n'),()=>{
   answer=n
   for(const b of grid.children)b.setAttribute('aria-pressed',String(b===button))
   submit.disabled=false
  })
 }
 submit.onclick=async()=>{
  $('workspace').inert=true
  $('error').textContent=''
  try{
   const {row,detail}=await request({...auth,mode,id,action:'answer',index:i,answer,attempt,level})
   if(!rows.some(r=>r.receipt===row.receipt))rows.push(row)
   feedback(row,detail)
  }catch(e){$('error').textContent=e.message}
  finally{$('workspace').inert=false}
 }
}
