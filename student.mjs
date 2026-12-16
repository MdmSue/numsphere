import {openAccess,request} from './access.mjs'
import {papers,title} from './lib/papers.mjs'
import {finals,isFinal} from './lib/final.mjs'
import {finalQuestion} from './lib/fe-view.mjs'
const $=id=>document.getElementById(id),box=$('activity')
const params=new URLSearchParams(location.search)
const mode=params.get('mode')==='final'?'final':'student'
import {sizes,topics,topicOf,stages,stars,progress} from './lib/nubo.mjs'
let playing=false,activeLevel=1,slot=0,roundData
const planets=['Aqua','Solaris','Aurora','Violet']
const planetIndex=t=>topics.indexOf(t)
const gameRowsFor=k=>rows.filter(r=>r.bank==='galaxy1'&&r.id===k)
const gameRows=()=>gameRowsFor(id)
const missions=level=>Array.from({length:sizes[level]},(_,n)=>n)
const solved=(index,level,n)=>gameRows().some(r=>r.part===finals[id][index][0]&&r.stage===stages[level]&&r.slot===n&&r.score>0)
const pending=(index,level)=>missions(level).find(n=>!solved(index,level,n))
const remaining=index=>[1,2,3].find(level=>pending(index,level)!==undefined)
function guide(root,text,pose='study'){
 const panel=add(root,'div','')
 panel.className='nuboGuide'
 const img=add(panel,'img','')
 img.src='nubo-'+pose+'.png'
 img.alt='Nubo'
 const speech=add(panel,'div','')
 add(speech,'strong','NUBO  ✦  MISSION CONTROL')
 const line=add(speech,'p',text)
 line.setAttribute('aria-live','polite')
 return line
}
function globe(root,t){
 const icon=add(root,'span','')
 icon.className='globe world'+planetIndex(t)
 icon.setAttribute('aria-hidden','true')
}
function galaxy(root){
 const banner=add(root,'div','')
 banner.className='galaxy'
 const total=topics.reduce((n,t)=>n+progress(gameRows(),id,t).stars,0)
 add(banner,'small','NUMSPHERE   /   DBM30243                         ★ '+total+' STARS')
 add(banner,'h2','Nubo Galaxy')
 const cleared=new Set(gameRows().filter(r=>r.score).map(r=>[r.part,r.stage,r.slot].join('/'))).size
 const voice=guide(banner,cleared===144?'All 144 missions cleared! Pick a planet to fly again.':cleared+' of 144 missions cleared. Pick a planet and I’ll guide you through the next one.')
 const orbit=add(banner,'div','')
 orbit.className='orbit'
 topics.forEach((t,j)=>{
  const nav=add(orbit,'button','',()=>{
   voice.textContent='Next stop, '+planets[j]+'! Let’s explore '+t.name+'.'
   const card=$('planet'+j)
   card.focus({preventScroll:true})
   card.scrollIntoView({block:'center'})
  })
  globe(nav,t)
  add(nav,'span',planets[j])
  add(nav,'small',t.name)
 })
}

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
  if(progress(gameRowsFor(k),k,t).mastered)add($('badges'),'p','🏅 '+t.name+' · '+title(k))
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
 box.classList.remove('flight')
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
function renderMission(root,formula){
 root.className='formula'
 const match=formula.match(/^lim \((x → [^)]+)\) (.+)$/)
 if(!match){root.textContent=formula;return}
 const limit=add(root,'span','lim')
 limit.className='lim'
 add(limit,'small',match[1])
 add(root,'span',match[2])
}
function header(level){
 box.replaceChildren()
 box.classList.toggle('flight',level>0)
 if(level){
  add(box,'h2',planets[planetIndex(topicOf(part()))]+' · '+topicOf(part()).name+' · '+part())
  add(box,'small',stages[level]+'   /   Mission '+(slot+1)+' of '+sizes[level])
  return
 }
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
 if(level){
  guide(box,row.score?(row.stars===3?'You turned a miss into a hit!':'Mission cleared! Let’s chart our next stop.'):'We earned a star for trying. Let’s follow the solution and try again.',row.score?'test':'study')
  renderMission(add(box,'p',''),roundData.formula)
 }
 add(box,'p',(level?stages[level]:'Baseline')+' · '+row.score+'/'+row.max).className='record'
 add(box,'p','Your answer · '+ 'ABCD'[row.answer]+' · '+(level?roundData.choices:finals[id][i][4])[row.answer])
 if(detail)add(box,'p',(row.score?'Correct. ':'Answer '+ 'ABCD'[detail.correct]+(level?' · '+roundData.choices[detail.correct]:'')+'. ')+detail.why)
 else add(box,'p',row.score?'Correct':'Needs practice')
 if(level){
  add(box,'p','★'.repeat(stars(row))+' · '+row.reward).className='reward'
  const stat=progress(gameRows(),id,topicOf(part()))
  add(box,'p',summary(stat))
  if(stat.mastered)add(box,'p','🏅 '+topicOf(part()).name+' mastery')
  const group=parts(topicOf(part()))
  const next=[...group.filter(n=>n>i),...group.filter(n=>n<i)].find(n=>pending(n,level)!==undefined)
  const again=()=>startGame(i,level,slot)
  if(!row.score)add(box,'button','Try again',again).className='primary'
  const other=missions(level).find(n=>n!==slot&&!solved(i,level,n))
  if(other!==undefined)add(box,'button','Mission '+(other+1)+' →',()=>startGame(i,level,other)).className='primary'
  else if(next!==undefined)add(box,'button','Next · '+finals[id][next][0]+' →',()=>startGame(next,level)).className='primary'
  else if(level<3&&row.score)add(box,'button',stages[level+1]+' →',()=>startGame(group[0],level+1)).className='primary'
  if(row.score)add(box,'button','Replay',again)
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
 galaxy(root)
 add(root,'p','Earn a star for trying, another for a correct answer and an extra star for improving. Practice scores are separate from your diagnosis.')
 const cards=add(root,'div','')
 cards.className='topicCards'
 for(const t of topics){
  const card=add(cards,'article','')
  const stat=progress(gameRows(),id,t)
  const group=parts(t)
  card.id='planet'+planetIndex(t)
  card.tabIndex=-1
  globe(card,t)
  add(card,'small',planets[planetIndex(t)].toUpperCase())
  add(card,'h3',t.name+(stat.mastered?' 🏅':''))
  add(card,'p',summary(stat)).className='record'
  for(const level of [1,2,3]){
   const attempts=stat.attempts.filter(r=>r.stage===stages[level])
   const done=new Set(attempts.filter(r=>r.score).map(r=>r.part+'/'+r.slot))
   const n=group.find(n=>pending(n,level)!==undefined)??group[0]
   const button=add(card,'button',stages[level]+' · '+done.size+'/'+(group.length*sizes[level])+' cleared →',()=>startGame(n,level))
   button.className='stageChoice'
   const bar=add(card,'progress','')
   bar.max=group.length*sizes[level];bar.value=done.size
   bar.setAttribute('aria-label',stages[level]+' missions cleared')
   if(attempts.length)add(card,'small',attempts.filter(r=>r.score).length+' correct in '+attempts.length+' attempts')
  }
  const selector=add(card,'select','')
  selector.setAttribute('aria-label',t.name+' part')
  for(const n of group)selector.add(new Option(finals[id][n][0],n))
  const suggested=group.find(n=>rows.some(r=>r.id===id&&r.part===finals[id][n][0]&&r.stage===stages[0]&&!r.score)&&!stat.attempts.some(r=>r.part===finals[id][n][0]&&r.score))??group.find(n=>remaining(n))??group[0]
  selector.value=String(suggested)
  add(card,'button','Start Practice →',()=>startGame(Number(selector.value))).className='primary'
 }
}
function startGame(index,level,number){
 i=index
 playing=true
 show(false)
 $('session').value=id
 $('part').replaceChildren(...parts(topicOf(part())).map(n=>new Option(finals[id][n][0],n)))
 $('part').value=String(i)
 activeLevel=level||remaining(i)||1
 slot=number??pending(i,activeLevel)??0
 present(activeLevel)
}
async function present(level){
 const game=level>0
 $('review').hidden=game
 $('back').disabled=!i||game&&topicOf(finals[id][i-1][0])!==topicOf(part())
 $('next').disabled=i===finals[id].length-1||game&&topicOf(finals[id][i+1][0])!==topicOf(part())
 header(level)
 let prompt,formula,choices,hintUsed=false
 if(game){
  const voice=guide(box,[
   '', 'Let’s get our bearings. Pick the right answer to light up this star.',
   'Choose your route. My hint and the topic notes are here if you need them.',
   'Final approach! Work through the steps first. Ask me for a hint if you get stuck.'
  ][level],level===3?'test':'study')
  const buttons=add(box,'div','')
  buttons.className='row'
  for(const n of [1,2,3])add(buttons,'button',stages[n]+(pending(i,n)===undefined?' ✓':''),()=>startGame(i,n)).className=n===level?'primary':''
  const path=add(box,'div','')
  path.className='starRoute'
  for(const n of missions(level)){
   const cleared=solved(i,level,n)
   const step=add(path,'button',(cleared?'★ ':'☆ ')+(n+1),()=>startGame(i,level,n))
   step.className=(cleared?'lit ':'')+(n===slot?'current':'')
   step.setAttribute('aria-label','Mission '+(n+1)+(cleared?', cleared':''))
  }
  $('workspace').inert=true
  try{
   roundData=await request({...auth,id,action:'round',index:i,level,slot})
   ;({prompt,formula,choices}=roundData)
   const help=add(box,'details','')
   add(help,'summary','Ask Nubo for a hint')
   add(help,'p',roundData.hint)
   help.ontoggle=()=>{if(help.open){hintUsed=true;voice.textContent=roundData.hint}}
   if(level!==3){
    const link=add(box,'a','Open topic notes ↗')
    link.href='NumSphere_Final_Exam_Notes/'+topicOf(part()).chapter+'.html?set='+id
    link.target='_blank';link.rel='noopener'
   }
  }catch(e){
   add(box,'p',e.message)
   add(box,'button','Retry',()=>startGame(i,level,slot))
   return
  }finally{$('workspace').inert=false}
 }else{
  choices=finals[id][i][4]
  ;[prompt,formula]=finalQuestion(finals[id],id==='fe25-1',i)
 }
 const indices=[0,1,2,3]
 add(box,'p',prompt)
 const math=add(box,'div','')
 math.id='formula';math.className='formula';if(game)renderMission(math,formula);else math.innerHTML=formula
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
   const {row,detail}=await request({...auth,mode,id,action:'answer',index:i,answer,attempt,level,slot,hintUsed})
   if(!rows.some(r=>r.receipt===row.receipt))rows.push(row)
   feedback(row,detail)
   if(level)box.scrollIntoView({block:'start'})
  }catch(e){$('error').textContent=e.message}
  finally{$('workspace').inert=false}
 }
}
