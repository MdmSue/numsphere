import {openAccess,request} from './access.mjs'
import {papers,title} from './lib/papers.mjs'
import {finals,isFinal} from './lib/final.mjs'
import {finalQuestion} from './lib/fe-view.mjs'
const $=id=>document.getElementById(id),box=$('activity')
const params=new URLSearchParams(location.search)
const mode=params.get('mode')==='final'?'final':'student'
import {topics,topicOf,stages,stars,progress} from './lib/nubo.mjs'
let playing=false,activeLevel=1
let auth,rows=[],id=isFinal(params.get('set'))?params.get('set'):'fe26-1',i=0
if(mode==='final'&&params.has('play')){
 $('title').textContent='Nubo Practice'
 $('intro').textContent='Enter your registration number to practise the selected Final Exam part. Your game progress is saved separately.'
 $('open').querySelector('button').textContent='Start Practice →'
}else if(mode==='final'){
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
 $('arcade').hidden=true
 $('history').hidden=!history
 $('learn').hidden=history
 $('error').textContent=''
 scrollTo(0,0)
}
function records(){
 show(true)
 $('badges').replaceChildren()
 for(const k of Object.keys(finals))for(const t of topics){
  if(progress(rows,k,t).mastered)add($('badges'),'p','🏅 '+t.name+' · '+title(k))
 }
 for(const [root,filter] of [['attempts',r=>r.stage==='Assessment'],['baseline',r=>r.stage==='Diagnosis'],['games',r=>r.reward]]){
  const el=$(root)
  el.replaceChildren()
  const list=rows.filter(filter).reverse()
  if(!list.length)add(el,'p','No records yet.')
  for(const r of list){
   const line=[new Date(r.time).toLocaleString(),title(r.id),r.reward&&topicOf(r.part)?.name,r.part,r.stage,r.score+'/'+r.max,r.reward,r.reward&&('★ '+stars(r))].filter(Boolean).join(' · ')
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
   if(index>=0&&params.has('play'))startGame(index)
   else choose(Math.max(0,index))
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
$('session').onchange=()=>{id=$('session').value;if(playing)startGame(i,activeLevel);else choose(0)}
$('part').onchange=()=>playing?startGame(Number($('part').value),activeLevel):choose(Number($('part').value))
$('back').onclick=()=>playing?startGame(i-1,activeLevel):choose(i-1)
$('next').onclick=()=>playing?startGame(i+1,activeLevel):choose(i+1)
function choose(n){
 playing=false
 $('review').hidden=false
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
 add(div,'h2',part()+' · '+stages[level]+' · '+topicOf(part()).name)
}
function feedback(row,detail){
 const level=stages.indexOf(row.stage)
 header(level)
 add(box,'p',(level?stages[level]:'Baseline')+' · '+row.score+'/'+row.max).className='record'
 add(box,'p','Your answer · '+ 'ABCD'[row.answer]+' · '+finals[id][i][4][row.answer])
 if(detail)add(box,'p',(row.score?'Correct. ':'Answer '+ 'ABCD'[detail.correct]+'. ')+detail.why)
 else add(box,'p',row.score?'Correct':'Needs practice')
 if(level){
  add(box,'p','★'.repeat(stars(row))+' · '+row.reward).className='reward'
  const stat=progress(rows,id,topicOf(part()))
  add(box,'p',summary(stat))
  if(stat.mastered)add(box,'p','🏅 '+topicOf(part()).name+' mastery')
  const next=parts(topicOf(part())).find(n=>n>i)
  if(next!==undefined)add(box,'button','Next · '+finals[id][next][0]+' →',()=>startGame(next,level)).className='primary'
  else if(level<3)add(box,'button',stages[level+1]+' →',()=>startGame(parts(topicOf(part()))[0],level+1)).className='primary'
  add(box,'button','Try again',()=>startGame(i,level))
  add(box,'button','Topic progress',arcade)
 }else{
  add(box,'button','Start Practice · '+part(),()=>startGame(i)).className='primary'
  if(i<finals[id].length-1)add(box,'button','Next · '+finals[id][i+1][0]+' →',()=>choose(i+1))
 }
}
const parts=t=>finals[id].flatMap(([label],n)=>topicOf(label)===t?[n]:[])
const summary=s=>s.attempts.length?s.attempts.length+' attempts · '+s.correct+' correct · '+Math.round(100*s.correct/s.attempts.length)+'% accuracy · ★ '+s.stars:'No attempts yet'
for(const k of Object.keys(finals))$('gameSet').add(new Option(title(k),k))
$('gameSet').onchange=()=>{id=$('gameSet').value; i=0;arcade()}
$('play').onclick=arcade
function arcade(){
 show(true)
 $('history').hidden=true
 $('arcade').hidden=false
 $('gameSet').value=id
 const root=$('topics')
 root.replaceChildren()
 add(root,'h2','Choose your topic')
 add(root,'p','Earn a star for trying, another for a correct answer and an extra star for improving. Practice scores are separate from your diagnosis.')
 const cards=add(root,'div','')
 cards.className='topicCards'
 for(const t of topics){
  const card=add(cards,'article','')
  const stat=progress(rows,id,t)
  const group=parts(t)
  add(card,'h3',t.name+(stat.mastered?' 🏅':''))
  add(card,'p',summary(stat)).className='record'
  for(const level of [1,2,3]){
   const attempts=stat.attempts.filter(r=>r.stage===stages[level])
   const done=new Set(attempts.map(r=>r.part))
   const n=group.find(n=>!done.has(finals[id][n][0]))??group[0]
   const button=add(card,'button',stages[level]+' · '+done.size+'/'+group.length+' parts →',()=>startGame(n,level))
   button.className='stageChoice'
   const bar=add(card,'progress','')
   bar.max=group.length;bar.value=done.size
   bar.setAttribute('aria-label',stages[level]+' parts attempted')
   if(attempts.length)add(card,'small',attempts.filter(r=>r.score).length+' correct in '+attempts.length+' attempts')
  }
  const selector=add(card,'select','')
  selector.setAttribute('aria-label',t.name+' part')
  for(const n of group)selector.add(new Option(finals[id][n][0],n))
  const suggested=group.find(n=>rows.some(r=>r.id===id&&r.part===finals[id][n][0]&&r.stage===stages[0]&&!r.score)&&!stat.attempts.some(r=>r.part===finals[id][n][0]&&r.score))??group.find(n=>!stat.attempts.some(r=>r.part===finals[id][n][0]))??group[0]
  selector.value=String(suggested)
  add(card,'button','Start Practice →',()=>startGame(Number(selector.value))).className='primary'
 }
}
function startGame(index,level){
 i=index
 playing=true
 show(false)
 $('session').value=id
 $('part').replaceChildren(...parts(topicOf(part())).map(n=>new Option(finals[id][n][0],n)))
 $('part').value=String(i)
 activeLevel=level||[1,2,3].find(n=>!find(n))||1
 present(activeLevel)
}
async function present(level){
 const game=level>0
 $('review').hidden=game
 $('back').disabled=!i||game&&topicOf(finals[id][i-1][0])!==topicOf(part())
 $('next').disabled=i===finals[id].length-1||game&&topicOf(finals[id][i+1][0])!==topicOf(part())
 header(level)
 const exam=finals[id],choices=exam[i][4]
 const [prompt,formula]=finalQuestion(exam,id==='fe25-1',i)
 let indices=[0,1,2,3],hintUsed=false
 if(game){
  const attempts=rows.filter(r=>r.id===id&&r.part===part()&&r.stage===stages[level])
  add(box,'small',part()+' · '+stages[level]+' · '+attempts.length+' attempts · '+attempts.filter(r=>r.score>0).length+' correct')
  const buttons=add(box,'div','')
  buttons.className='row'
  for(const n of [1,2,3])add(buttons,'button',stages[n]+(find(n)?' ✓':''),()=>startGame(i,n)).className=n===level?'primary':''
  const text=['','Compare two original choices.','Use the notes and choose from four answers.','Try the complete part unaided before opening a hint.']
  add(box,'p',text[level])
  $('workspace').inert=true
  try{
   const round=await request({...auth,id,action:'round',index:i,level})
   indices=round.indices
   const help=add(box,'details','')
   add(help,'summary','Hint · Show the first step')
   add(help,'p',round.hint)
   help.ontoggle=()=>{if(help.open)hintUsed=true}
   if(level!==3){
    const link=add(box,'a','Open topic notes ↗')
    link.href='NumSphere_Final_Exam_Notes/'+topicOf(part()).chapter+'.html?set='+id
    link.target='_blank';link.rel='noopener'
   }
  }catch(e){
   add(box,'p',e.message)
   add(box,'button','Retry',()=>startGame(i,level))
   return
  }finally{$('workspace').inert=false}
 }
 add(box,'p',prompt)
 const math=add(box,'div','')
 math.id='formula';math.className='formula';math.innerHTML=formula
 const grid=add(box,'div','');grid.className='grid'
 let answer=null,attempt=crypto.randomUUID()
 const submit=add(box,'button','Submit answer')
 submit.className='primary';submit.disabled=true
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
   const {row,detail}=await request({...auth,mode,id,action:'answer',index:i,answer,attempt,level,hintUsed})
   if(!rows.some(r=>r.receipt===row.receipt))rows.push(row)
   feedback(row,detail)
  }catch(e){$('error').textContent=e.message}
  finally{$('workspace').inert=false}
 }
}
